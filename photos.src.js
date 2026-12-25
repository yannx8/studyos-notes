// ---------- photos → notes ----------
// 1. Capture: the photos are saved at once (works offline) and a job enters the queue.
// 2. Understand: when online, a vision model reads them with the courses, lectures and plans of the term,
//    and says where each part belongs: a section of an existing lecture, its end, or a new lecture.
// 3. Review: one screen shows each part, where it goes (changeable) and a preview. Insert puts it there,
//    with the photos folded under it, and the headings of the note fall back in order.

const SNAP_DIR = "_Attachments/Snaps";
const JOB_DIR = ".studyos/photo-jobs"; // one file per job: phone and PC never write the same file
const CALLOUTS = new Set(["definition", "theorem", "method", "example", "exercise", "solution", "important", "warning", "note", "question", "summary", "quiz", "info", "tip"]);

const RESULT_SCHEMA = {
	type: "object", additionalProperties: false,
	required: ["kind", "summary", "parts"],
	properties: {
		kind: { type: "string", enum: ["board", "notebook", "book", "slides", "other"] },
		sketches: {
			type: "array",
			items: {
				type: "object", additionalProperties: false,
				required: ["n", "photo", "box", "caption"],
				properties: { n: { type: "integer" }, photo: { type: "integer" }, box: { type: "array", items: { type: "number" } }, caption: { type: "string" } },
			},
		},
		summary: { type: "string" },
		parts: {
			type: "array",
			items: {
				type: "object", additionalProperties: false,
				required: ["course", "target", "lecture_path", "after_heading", "new_lecture_number", "new_lecture_title", "reason", "confidence", "markdown"],
				properties: {
					course: { type: "string" },
					target: { type: "string", enum: ["existing", "new", "none"] },
					lecture_path: { type: "string" },
					after_heading: { type: "string" },
					new_lecture_number: { type: "integer" },
					new_lecture_title: { type: "string" },
					reason: { type: "string" },
					confidence: { type: "number" },
					markdown: { type: "string" },
				},
			},
		},
	},
};

function systemPrompt() {
	return `You turn photos of a class (a teacher's board, a student's notebook, a book or slides) into clean study notes in Obsidian Markdown, and you decide where they belong in the student's notes.

READ
- Read everything written, in order (left to right, top to bottom; a board can have columns). Several photos can overlap: merge them, never repeat a line.
- Keep the language of each page (the student writes in English and in French): never translate. Keep names, notation and code as they are.
- Keep the student's own words and meaning exactly. Fix only obvious spelling slips; write full sentences only where the photo has them; never add facts that are not in the photos.
- What you cannot read: write ==[?]== in its place.
- A sketch or diagram (drawn on paper or on the board): do not redraw it. Put the marker [[SKETCH n]] (n = 1, 2…) on its own line where it belongs, followed by one line saying what it shows, and list it in "sketches" with its photo (0-based) and its box [ymin, xmin, ymax, xmax] in 0-1000 of that photo. The app shows the cropped drawing there.
- Margin marks become callouts: "?" → "> [!question]", "!" or a boxed line → "> [!important]", "Def:" → "> [!definition]", "Ex:" → "> [!exercise]", "??" → "> [!question] Not clear".

WRITE (the student's note format)
- Headings follow the plan: ## part, ### section, #### subsection, ##### sub-subsection. Start each heading with "1. " as its number (the app renumbers them). Never write a "# " title.
- Blocks are callouts: "> [!definition] Term" then "> meaning"; "> [!theorem] Name"; "> [!method] Name" with "> 1. step" lines; "> [!example] Example"; "> [!exercise] Exercise · short title" then the statement; "> [!solution]- Solution" (folded) for a correction; "> [!important] Remember"; "> [!warning] Exam"; "> [!note] Note"; "> [!question] Not clear yet".
- Lists with "- " or "1. ". Tables in Markdown. Code in fenced blocks.
- Symbols as Unicode in text: Σ, ε, δ, →, ⇒, ∈, ∪, ∩, ∅, ≤, ≥, ≠, x², q₀, L₁. Use $…$ only for real formulas (fractions, sums, integrals, matrices).

PLACE (you get the courses of the term with their chapters and lectures; each lecture has its plan and last lines)
- Find the course from the content (and from the class the photos were taken in, when given: that is strong evidence, unless the content clearly belongs elsewhere, e.g. a friend's notebook of another course).
- If the content continues or fills a lecture that exists, target "existing": lecture_path = its path exactly as given, after_heading = the heading of that lecture it goes under, copied exactly (or "" for the end of the lecture). Do not repeat a heading that already exists there: continue under it.
- If it is a topic no lecture covers yet, target "new": new_lecture_title in the words of the chapter (use the chapter list when it matches; new_lecture_number = that chapter's number, else 0), lecture_path "".
- Content of two different lectures or courses: one part each, in reading order.
- confidence: 0 to 1, how sure you are of the place. reason: one short sentence the student will read.
- course: the course name exactly as given.
- Not class content (a screenshot of an app or a chat, a selfie, a random picture): one part with target "none", confidence 0, the reason in a few words, markdown "".`;
}

/** What the model gets to place the photos: the term's courses, their chapters, and each lecture's plan and last lines. */
async function placeContext(app, core, job) {
	const term = core.activeTerm(app);
	const courses = core.termCourses(app, term).map((c) => c.file || c).filter(Boolean);
	const fm = (f) => (app.metadataCache.getFileCache(f) || {}).frontmatter || {};
	const out = [];
	const sessionCourse = job.session && job.session.course;
	if (job.session) out.push(`The photos were taken on ${job.taken || "?"}, during the class: ${job.session.course} (${job.session.type || "class"}) ${job.session.date} ${job.session.start}–${job.session.end || ""}.`);
	else out.push(`The photos were taken on ${job.taken || "an unknown date"}, outside any class of the timetable.`);
	if (job.hint) out.push(`The student says: ${job.hint}`);
	for (const c of courses) {
		const name = core.courseName(app, c);
		const chapters = await core.courseChapters(app, c);
		out.push(`\n## Course: ${name}`);
		if (chapters.length) out.push(`Chapters: ${chapters.map((x) => `${x.number}. ${x.title}`).join(" | ")}`);
		const lectures = core.courseLectures(app, c);
		if (!lectures.length) out.push("No lecture yet.");
		const near = sessionCourse && core.courseKey(sessionCourse) === core.courseKey(name);
		for (const l of lectures) {
			const text = await app.vault.cachedRead(l);
			const body = text.replace(/^---\r?\n[\s\S]*?\n---\r?\n/, "").replace(/```dataviewjs[\s\S]*?```/g, "").trim();
			const plan = body.split("\n").filter((x) => /^#{2,5}\s/.test(x));
			out.push(`\n### Lecture path: ${l.path}\nNumber ${fm(l).number} · ${fm(l).title || l.basename}`);
			out.push(plan.length ? `Plan:\n${plan.join("\n")}` : "Plan: (no heading yet)");
			out.push(near && body.length < 6000 ? `Full text:\n${body}` : `Last lines:\n${body.slice(-500)}`);
		}
	}
	return out.join("\n");
}

/** Only what a note may contain: no title, no properties, no widget, known callouts. */
function cleanMarkdown(md, heading) {
	let t = String(md || "").replace(/^﻿/, "").replace(/^---\r?\n[\s\S]*?\n---\r?\n/, "");
	t = t.replace(/```dataviewjs[\s\S]*?```/g, "");
	let lines = t.split("\n").filter((l) => !/^#\s/.test(l));
	lines = lines.map((l) => l.replace(/^((?:>\s*)+)\[!([\w-]+)\]/, (m, q, type) => (CALLOUTS.has(type.toLowerCase()) ? m : `${q}[!note]`)));
	while (lines.length && !lines[0].trim()) lines.shift();
	if (heading && lines.length && headingText(lines[0]) && headingText(lines[0]) === headingText(heading)) lines.shift();
	while (lines.length && !lines[0].trim()) lines.shift();
	while (lines.length && !lines[lines.length - 1].trim()) lines.pop();
	return lines.join("\n");
}

/** A heading's words without its #s and number: "### 2. Language" → "language". */
function headingText(line) {
	const m = /^#{1,6}[ \t]+(.*)$/.exec(String(line || "").trim());
	if (!m) return "";
	return m[1].replace(/^(\d+(?:\.(?:\d+|[a-z]+))*\.?|[IVXLCDM]+\.|[a-z]+\))\s+/, "").trim().toLowerCase();
}

/** The note with the block at the end of the section under `heading` (before the next heading of its level or
 * above, or the next class line), or at the end of the note. Returns { text, line } (line = where the block starts). */
function insertInSection(text, heading, block) {
	const lines = text.replace(/\s*$/, "").split("\n");
	let end = lines.length;
	const want = headingText(heading);
	const idx = want ? lines.findIndex((l) => headingText(l) === want) : -1;
	if (idx >= 0) {
		const level = /^(#+)/.exec(lines[idx].trim())[1].length;
		for (let i = idx + 1; i < lines.length; i++) {
			const h = /^(#{1,6})[ \t]/.exec(lines[i]);
			if ((h && h[1].length <= level) || /^> \[!date\]/.test(lines[i])) { end = i; break; }
		}
	}
	while (end > 0 && !lines[end - 1].trim()) end--;
	const add = ["", ...block.split("\n"), ""];
	lines.splice(end, 0, ...add);
	return { text: `${lines.join("\n").replace(/\n{3,}/g, "\n\n").replace(/\s*$/, "")}\n`, line: end + 1, found: idx >= 0 };
}

const sourceBlock = (names) => `> [!photo]- Source photos\n> ${names.map((n) => `![[${n}|260]]`).join(" ")}`;

// ---- Paper and typed notes side by side (§8, §9) ----
const PAGES = ".studyos/pages.json", UNDO = ".studyos/undo", DONE = ".studyos/photo-done";
/** A page's fingerprint: the same photo sent twice is recognised and changes nothing. */
const pageHash = (b64) => { let h = 2166136261; for (let i = 0; i < b64.length; i += 7) h = Math.imul(h ^ b64.charCodeAt(i), 16777619) >>> 0; return `${h.toString(36)}-${b64.length.toString(36)}`; };
async function readJson(app, p, empty) { try { return JSON.parse(await app.vault.adapter.read(p)); } catch (e) { return empty; } }
async function writeJson(app, p, data) {
	const dir = p.split("/").slice(0, -1).join("/");
	if (dir && !(await app.vault.adapter.exists(dir))) await app.vault.adapter.mkdir(dir);
	await app.vault.adapter.write(p, JSON.stringify(data, null, 1));
}

/** The drawing cut out of its page photo (box in 0-1000 of the photo), saved next to it. Returns the image's name. */
async function cropSketch(app, photo, box, dir, label) {
	const blob = new Blob([await app.vault.readBinary(photo)]);
	const bmp = await createImageBitmap(blob);
	try {
	const [y0, x0, y1, x1] = box.map((v) => Math.min(1000, Math.max(0, Number(v) || 0)) / 1000);
	const pad = 0.02, sx = Math.max(0, x0 - pad) * bmp.width, sy = Math.max(0, y0 - pad) * bmp.height;
	const w = Math.min(bmp.width - sx, (x1 - x0 + 2 * pad) * bmp.width), h = Math.min(bmp.height - sy, (y1 - y0 + 2 * pad) * bmp.height);
	if (!(w >= 20 && h >= 20)) return null;
	const c = document.createElement("canvas");
	c.width = Math.round(w); c.height = Math.round(h);
	c.getContext("2d").drawImage(bmp, sx, sy, w, h, 0, 0, c.width, c.height);
	const out = await new Promise((r) => c.toBlob(r, "image/jpeg", 0.85));
	if (!out) return null;
	const name = `${freeName(app, dir, `${photo.basename} sketch ${label}`, "jpg")}.jpg`;
	await app.vault.createBinary(`${dir}/${name}`, await out.arrayBuffer());
	return name;
	} finally { bmp.close(); } // a photo is tens of MB once decoded
}

const MERGE_PROMPT = `You merge content read from a student's paper notebook into their typed lecture note. You get the note and the new content. Return JSON only: {"markdown":"what to add","already":true|false}
Rules: never repeat or rewrite what the note already says (the typed text is the student's and stays as it is). Keep only what is new. When the paper adds details to an idea the note already has, write just those details as sub-points starting "(notebook) ". When the paper contradicts the note, put it in a "> [!question] To check" callout quoting both. Keep the new content's format, headings, callouts and [[SKETCH n]] markers. "already" = true when nothing is new (markdown "").`;
/** Only what the page adds to the note (typed text never rewritten): { markdown, already }. */
async function mergeNew(s, noteText, markdown) {
	const { text } = await askAi(s, {
		systemInstruction: { parts: [{ text: MERGE_PROMPT }] },
		contents: [{ role: "user", parts: [{ text: `THE NOTE:\n${noteText.slice(0, 14000)}\n\nNEW CONTENT FROM THE NOTEBOOK:\n${markdown}` }] }],
		generationConfig: { responseMimeType: "application/json" },
	}, "medium", "writing");
	const r = JSON.parse(String(text).replace(/^```(?:json)?\s*|\s*```$/g, ""));
	return { markdown: String(r.markdown || ""), already: !!r.already || !String(r.markdown || "").trim() };
}

// @vault-start
async function callClaude(s, images, context) {
	const model = s.photoModel || "claude-opus-5-5";
	const fallback = model === "claude-opus-5-5" || model === "claude-sonnet-5-5";
	const headers = { "content-type": "application/json", "x-api-key": s.apiKey, "anthropic-version": "2026-10-21" };
	if (fallback) headers["anthropic-beta"] = "server-side-fallback-2026-07-01";
	const body = {
		model, max_tokens: 16000, system: systemPrompt(),
		output_config: { effort: "medium", format: { type: "json_schema", schema: RESULT_SCHEMA } },
		messages: [{ role: "user", content: [...images.map((data) => ({ type: "image", source: { type: "base64", media_type: "image/jpeg", data } })), { type: "text", text: context }] }],
	};
	if (fallback) body.fallbacks = "default";
	const r = await requestUrl({ url: "https://api.anthropic.com/v1/messages", method: "POST", headers, body: JSON.stringify(body), throw: false });
	if (r.status !== 200) throw httpError(r);
	const j = r.json;
	if (j.stop_reason === "refusal") throw Object.assign(new Error("The model declined to read these photos."), { final: true });
	if (j.stop_reason === "max_tokens") throw new Error("The answer was cut (too much on the photos): try fewer photos at once.");
	const block = (j.content || []).find((b) => b.type === "text");
	if (!block) throw new Error("Empty answer.");
	return JSON.parse(block.text);
}

// @vault-end

async function callAi(s, images, context) {
	const { text } = await askAi(s, {
		systemInstruction: { parts: [{ text: `${systemPrompt()}\n\nAnswer with JSON only, of this shape: ${JSON.stringify(RESULT_SCHEMA)}` }] },
		contents: [{ role: "user", parts: [...images.map((data) => ({ inline_data: { mime_type: "image/jpeg", data } })), { text: context }] }],
		generationConfig: { responseMimeType: "application/json" },
	}, s.photoEffort || "low");
	return JSON.parse(text.replace(/^```(?:json)?\s*|\s*```$/g, ""));
}

/**
 * Every Gemini call of the plugin. Tries the default model first; when it is busy (high demand, quota: 429/5xx)
 * it moves on to the fallback models in order. A fallback that does not exist or refuses the request is skipped too.
 * Returns { text, model } so the caller can say which model answered.
 */
/** The main Gemini model: the one chosen, or with Latest (auto) the one found today (Gemini 4 Hydrogen until then). */
const geminiMain = (s) => (s.geminiModel === "auto" ? (s.geminiLatest && s.geminiLatest.model) || "gemini-4-hydrogen" : s.geminiModel || DEFAULTS.geminiModel);

/** An answer the AI did not finish is never used: half a note must not replace the whole one. */
const cutError = (long) => new Error(long ? "the answer was cut, too long for the model: try with a shorter note, or fewer photos" : "the AI stopped before the end of its answer");

async function gemini(s, body, effort) {
	const models = [geminiMain(s), ...String(s.geminiFallbacks ?? DEFAULTS.geminiFallbacks).split(",").map((m) => m.trim()).filter(Boolean)];
	let err;
	for (const [i, model] of [...new Set(models)].entries()) {
		const req = { ...body, generationConfig: { ...body.generationConfig, thinkingConfig: { thinkingLevel: effort } } };
		const r = await requestUrl({ url: `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, method: "POST", headers: { "content-type": "application/json", "x-goog-api-key": s.apiKey }, body: JSON.stringify(req), throw: false });
		if (r.status === 200) {
			const answer = (r.json.candidates || [])[0] || {};
			const text = ((answer.content || {}).parts || []).filter((p) => !p.thought).map((p) => p.text || "").join("");
			if (answer.finishReason && answer.finishReason !== "STOP") throw cutError(answer.finishReason === "MAX_TOKENS");
			if (!text) throw new Error("Empty answer.");
			return { text, model };
		}
		err = httpError(r);
		const busy = r.status === 429 || r.status >= 500;
		if (!busy && !(i > 0 && [400, 404].includes(r.status))) throw err;
	}
	throw Object.assign(new Error(`all models busy (${err.message})`), { final: false });
}

const GROQ = "https://api.groq.com/openai/v1";
// Reasoning models on Groq take their effort differently; JSON mode needs Qwen's reasoning hidden.
const groqReasoning = (model, effort) =>
	/gpt-oss/.test(model) ? { reasoning_effort: effort || "low", include_reasoning: false }
	: /qwen3/.test(model) ? { reasoning_effort: effort || "low", reasoning_format: "hidden" }
	: {};

/**
 * Groq (console.groq.com), OpenAI-compatible. Takes the same Gemini-shaped body as gemini(), so every caller
 * works with both providers. Images go to the vision model (Groq reads up to 3 per request, images only);
 * text goes to the text model, then its fallbacks when busy. Returns { text, model }.
 */
/** A PDF or text attachment as its text (Obsidian's pdf.js), trimmed for Groq's free tier; "" when it has none (scanned). */
async function fileText(p) {
	const bytes = Uint8Array.from(atob(p.inline_data.data), (ch) => ch.charCodeAt(0));
	if (/^text\//.test(p.inline_data.mime_type)) return new TextDecoder().decode(bytes);
	if (p.inline_data.mime_type !== "application/pdf") return "";
	const pdfjs = await loadPdfJs();
	const doc = await pdfjs.getDocument({ data: bytes }).promise;
	let out = "";
	for (let i = 1; i <= doc.numPages && out.length < 18000; i++) out += (await (await doc.getPage(i)).getTextContent()).items.map((x) => x.str).join(" ") + "\n";
	return out.replace(/[ \t]+/g, " ").trim().slice(0, 18000);
}

async function groq(s, body, effort) {
	const system = ((body.systemInstruction || {}).parts || []).map((p) => p.text || "").join("\n");
	let parts = (body.contents || []).flatMap((c) => c.parts || []);
	// Groq reads text and photos: a PDF or text file becomes its text; a scanned PDF is Gemini's (askAi tries it when a key is set).
	if (parts.some((p) => p.inline_data && !/^image\//.test(p.inline_data.mime_type))) {
		const read = await Promise.all(parts.map(async (p) => (p.inline_data && !/^image\//.test(p.inline_data.mime_type) ? { text: await fileText(p).catch(() => "") } : p)));
		if (read.some((p, i) => parts[i].inline_data && !/^image\//.test(parts[i].inline_data.mime_type) && p.text.replace(/\s+/g, "").length < 200)) {
			throw Object.assign(new Error("Groq cannot read a scanned PDF (images, no text): send photos of its pages instead."), { final: true });
		}
		parts = read.map((p, i) => (parts[i].inline_data && !/^image\//.test(parts[i].inline_data.mime_type) ? { text: `File content (extracted text):\n${p.text}` } : p));
	}
	const images = parts.filter((p) => p.inline_data);
	if (images.length > 3) throw Object.assign(new Error(`Groq reads at most 3 photos at once (this has ${images.length}): send them in smaller batches, or switch the provider to Gemini.`), { final: true });
	const content = images.length
		? parts.map((p) => (p.inline_data ? { type: "image_url", image_url: { url: `data:${p.inline_data.mime_type};base64,${p.inline_data.data}` } } : { type: "text", text: p.text || "" }))
		: parts.map((p) => p.text || "").join("\n");
	const json = (body.generationConfig || {}).responseMimeType === "application/json";
	const models = images.length
		? [s.groqVisionModel || DEFAULTS.groqVisionModel]
		: [s.groqModel || DEFAULTS.groqModel, ...String(s.groqFallbacks ?? DEFAULTS.groqFallbacks).split(",").map((m) => m.trim()).filter(Boolean)];
	let err;
	for (const [i, model] of [...new Set(models)].entries()) {
		const req = Object.assign({ model, messages: [...(system ? [{ role: "system", content: system }] : []), { role: "user", content }] }, json ? { response_format: { type: "json_object" } } : {}, groqReasoning(model, effort));
		const r = await requestUrl({ url: `${GROQ}/chat/completions`, method: "POST", headers: { "content-type": "application/json", authorization: `Bearer ${s.groqKey}` }, body: JSON.stringify(req), throw: false });
		if (r.status === 200) {
			const answer = (r.json.choices || [])[0] || {}, text = (answer.message || {}).content || "";
			if (answer.finish_reason && answer.finish_reason !== "stop") throw cutError(answer.finish_reason === "length");
			if (!text) throw new Error("Empty answer.");
			return { text, model };
		}
		err = httpError(r);
		const busy = r.status === 429 || r.status >= 500;
		if (!busy && !(i > 0 && [400, 404].includes(r.status))) throw err;
	}
	throw Object.assign(new Error(`all models busy (${err.message})`), { final: false });
}

// AI per task: chat goes to Groq first, photos/files and long writing to
// Gemini first; each falls back to the other provider. The routes live in these settings (aiRoutes).
const AI_AUTO = { chat: ["groq", "gemini"], files: ["gemini", "groq"], writing: ["gemini", "groq"] };
function aiOrder(s, task) {
	const pick = (s.aiRoutes || {})[task] || "auto";
	const auto = AI_AUTO[task] || AI_AUTO.chat;
	return (pick === "auto" ? auto : [pick, ...auto.filter((p) => p !== pick)]).filter((p) => (p === "groq" ? s.groqKey : s.apiKey));
}
/**
 * Every AI call of the plugin. The task is guessed (attachments = files, effort "high" = writing, else chat) unless
 * given; the first provider that answers wins. Returns { text, model, provider }.
 */
async function askAi(s, body, effort, task) {
	const parts = (body.contents || []).flatMap((c) => c.parts || []);
	task = task || (parts.some((p) => p.inline_data) ? "files" : effort === "high" ? "writing" : "chat");
	const order = aiOrder(s, task);
	if (!order.length) throw Object.assign(new Error("no AI key yet: add a Gemini or Groq key in Settings › StudyOS Notes"), { final: true });
	let err;
	for (const provider of order) {
		try {
			const r = await (provider === "groq" ? groq(s, body, effort) : gemini(s, body, effort));
			return Object.assign(r, { provider });
		} catch (e) {
			// "Try later" (a quota) says more than "cannot do this": the photos then wait instead of failing for good.
			if (!err || (err.final && !e.final)) err = e;
			console.warn(`[StudyOS Notes] ${provider} failed (${e.message})${order.length > 1 ? ", trying the other provider" : ""}`);
		}
	}
	throw err;
}
/** A provider's key (Gemini unless said otherwise). */
const keyOf = (s, provider) => (provider === "groq" ? s.groqKey : provider === "gemini" ? s.apiKey : s.apiKey || s.groqKey);
/** True when some provider can do text work (Format note, scanned timetables). */
const aiReady = (s) => !!(s.apiKey || s.groqKey);

/** The models a key can use, for the settings dropdowns: [{ id, label }]. Text models only (no audio, no guards). */
async function listModels(s, provider) {
	if (provider === "groq") {
		const r = await requestUrl({ url: `${GROQ}/models`, headers: { authorization: `Bearer ${s.groqKey}` }, throw: false });
		if (r.status !== 200) throw httpError(r);
		return (r.json.data || []).filter((m) => m.active !== false && !/whisper|guard|tts|orpheus|playai|safeguard/i.test(m.id)).map((m) => ({ id: m.id, label: `${m.id}${m.owned_by ? ` · ${m.owned_by}` : ""}` })).sort((a, b) => a.id.localeCompare(b.id));
	}
	const r = await requestUrl({ url: "https://generativelanguage.googleapis.com/v1beta/models?pageSize=200", headers: { "x-goog-api-key": s.apiKey }, throw: false });
	if (r.status !== 200) throw httpError(r);
	return (r.json.models || []).filter((m) => (m.supportedGenerationMethods || []).includes("generateContent") && /gemini/.test(m.name)).map((m) => { const id = m.name.replace(/^models\//, ""); return { id, label: m.displayName && m.displayName !== id ? `${id} · ${m.displayName}` : id }; });
}

function httpError(r) {
	let msg = `HTTP ${r.status}`;
	try { const j = r.json; msg = (j.error && (j.error.message || j.error.type)) || msg; } catch (e) { /* not JSON */ }
	// 400/401/403/404: retrying will not help (key, model, request). 408/429/5xx: later.
	return Object.assign(new Error(msg), { final: [400, 401, 403, 404].includes(r.status) });
}

/** A one-word request: does the key work with this model? */
async function testReader(s, provider = s.provider) {
	if (provider === "groq") {
		if (!s.groqKey) throw new Error("no Groq API key");
		const models = [s.groqModel || DEFAULTS.groqModel];
		models.push(s.groqVisionModel || DEFAULTS.groqVisionModel); // @vault-line
		for (const model of models) {
			const r = await requestUrl({ url: `${GROQ}/chat/completions`, method: "POST", headers: { "content-type": "application/json", authorization: `Bearer ${s.groqKey}` }, body: JSON.stringify(Object.assign({ model, max_completion_tokens: 64, messages: [{ role: "user", content: "Say OK." }] }, groqReasoning(model, "low"))), throw: false });
			if (r.status !== 200) throw new Error(`${model}: ${httpError(r).message}`);
		}
		return;
	}
	if (!s.apiKey) throw new Error("no API key");
	if (provider === "gemini") {
		const r = await requestUrl({ url: `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(geminiMain(s))}:generateContent`, method: "POST", headers: { "content-type": "application/json", "x-goog-api-key": s.apiKey }, body: JSON.stringify({ contents: [{ parts: [{ text: "Say OK." }] }] }), throw: false });
		if (r.status !== 200) throw httpError(r);
		return;
	}
	// @vault-start
	const r = await requestUrl({ url: "https://api.anthropic.com/v1/messages", method: "POST", headers: { "content-type": "application/json", "x-api-key": s.apiKey, "anthropic-version": "2026-10-21" }, body: JSON.stringify({ model: s.photoModel, max_tokens: 16, output_config: { effort: "low" }, messages: [{ role: "user", content: "Say OK." }] }), throw: false });
	if (r.status !== 200) throw httpError(r);
	// @vault-end
}

// @vault-start
class Photos {
	constructor(plugin) { this.plugin = plugin; this.app = plugin.app; this.busy = false; }
	get s() { return this.plugin.settings; }
	get jobs() { return (this.cache = this.cache || []); }
	/** This device, for the jobs it owns (kept on the device, not synced). */
	get device() {
		let id = this.app.loadLocalStorage && this.app.loadLocalStorage("studyos-notes-device");
		if (!id) { id = `${this.app.isMobile ? "phone" : "pc"}-${Math.random().toString(36).slice(2, 8)}`; if (this.app.saveLocalStorage) this.app.saveLocalStorage("studyos-notes-device", id); }
		return id;
	}
	async loadJobs() {
		const a = this.app.vault.adapter;
		const list = [];
		if (await a.exists(JOB_DIR)) for (const p of (await a.list(JOB_DIR)).files.filter((x) => x.endsWith(".json"))) {
			try { list.push(JSON.parse(await a.read(p))); } catch (e) { /* half-synced file: next time */ }
		}
		this.cache = list.sort((x, y) => x.created - y.created);
		return this.cache;
	}
	async saveJob(job) {
		const a = this.app.vault.adapter;
		if (!(await a.exists(JOB_DIR))) await a.mkdir(JOB_DIR);
		await a.write(`${JOB_DIR}/${job.id}.json`, JSON.stringify(job, null, 1));
		if (!this.jobs.includes(job)) this.jobs.push(job);
	}
	core() {
		const w = window.__studyos;
		return w && w.mod && w.mod.core ? w.mod.core : null;
	}
	/** StudyOS's code, loaded the way its widgets load it (works before any widget has been opened). */
	async loadCore() {
		if (this.core()) return this.core();
		const P = "00 System/scripts/studyos/studyos.js";
		const f = this.app.vault.getAbstractFileByPath(P);
		if (!f) return null;
		const src = await this.app.vault.read(f);
		const m = { exports: {} };
		new Function("require", "module", "exports", src)(() => undefined, m, m.exports);
		window.__studyos = { key: f.stat.mtime, mod: m.exports };
		return m.exports.core;
	}

	pick(camera) {
		return new Promise((resolve) => {
			const input = document.createElement("input");
			input.type = "file"; input.accept = "image/*"; input.multiple = true;
			if (camera) input.setAttribute("capture", "environment");
			input.style.display = "none";
			let done = false;
			const finish = (l) => { if (done) return; done = true; input.remove(); resolve(l); };
			input.addEventListener("change", () => finish(Array.from(input.files || [])));
			input.addEventListener("cancel", () => finish([]));
			document.body.appendChild(input);
			input.click();
		});
	}

	/** Photos → saved now → queued. Nothing here needs the network. */
	async capture(opts = {}) {
		const files = opts.files || await this.pick(opts.camera === undefined ? this.app.isMobile : opts.camera);
		if (!files.length) return;
		const core = await this.loadCore();
		await ensureFolder(this.app, SNAP_DIR);
		const saved = [];
		let taken = "";
		for (const f of files) {
			const raw = await f.arrayBuffer();
			const when = (core && core.exifDate(raw)) || (f.lastModified ? window.moment(f.lastModified).format("YYYY-MM-DD HH:mm") : "");
			taken = taken || when;
			const out = core ? await core.compressPhoto(f, raw, 1568) : { buf: raw, ext: "jpg" };
			const base = `${(when || window.moment().format("YYYY-MM-DD HH:mm")).replace(/[: ]/g, (c) => (c === ":" ? "" : " "))} snap`;
			const name = freeName(this.app, SNAP_DIR, base, out.ext);
			saved.push((await this.app.vault.createBinary(`${SNAP_DIR}/${name}.${out.ext}`, out.buf)).path);
		}
		let session = opts.session || null;
		if (!session && core) { try { session = core.classContext(await core.today(this.app)) || await core.sessionAt(this.app, taken); } catch (e) { session = null; } }
		let id = Date.now();
		while (this.jobs.some((j) => j.id === `${id}`)) id++;
		const job = { id: `${id}`, device: this.device, photos: saved, taken, session: session ? { course: session.course, type: session.type, date: session.date, start: session.start, end: session.end, room: session.room, teacher: session.teacher } : null, status: "queued", tries: 0, created: Date.now() };
		await this.saveJob(job);
		new Notice(`${saved.length} photo${saved.length > 1 ? "s" : ""} saved. ${keyOf(this.s) ? "Reading them…" : "Add an API key in Settings > StudyOS Notes to read them."}`, 5000);
		this.process();
		return job;
	}

	/** Reads every queued job that is due. Network errors wait and retry; key or model errors stop and say so. */
	async process() {
		if (this.busy) return;
		this.busy = true;
		try {
			await this.loadJobs();
			if (!keyOf(this.s)) return;
			// Only the device that took the photos reads them (no double reading); a job left for a day is anyone's.
			// A confident reading that waited for its note to be free is placed now.
			for (const job of this.jobs.filter((j) => j.status === "ready" && j.autoWait && !this.app.isMobile)) {
				const r = await this.insert(job, autoChoices(job), true).catch((e) => ({ error: e.message }));
				if (!r.error) continue;
				// It will not work by itself: over to you, instead of trying again every 5 minutes.
				job.autoWait = false; job.error = r.error;
				await this.saveJob(job);
				this.announce(job);
			}
			for (const job of this.jobs.filter((j) => j.status === "queued" && (!j.next || j.next <= Date.now()) && (!j.device || j.device === this.device || Date.now() - j.created > 864e5))) {
				try {
					const core = await this.loadCore();
					if (!core) throw Object.assign(new Error("StudyOS is not in this vault."), { final: true });
					const images = [];
					for (const p of job.photos) { const f = this.app.vault.getAbstractFileByPath(p); if (f) images.push(arrayBufferToBase64(await this.app.vault.readBinary(f))); }
					if (!images.length) throw Object.assign(new Error("The photos are gone."), { final: true });
					// The same pages sent again: nothing to read or change, say where they already are.
					job.hashes = images.map(pageHash);
					const pages = await readJson(this.app, PAGES, {});
					if (job.hashes.every((h) => pages[h])) {
						await writeJson(this.app, `${DONE}/${job.id}.json`, { duplicate: true, placed: [...new Set(job.hashes.flatMap((h) => pages[h].notes || []))].map((note) => ({ note, heading: "" })), source: job.source || "" });
						await this.drop(job);
						continue;
					}
					const context = await placeContext(this.app, core, job);
					// "claude" is the saved default from when the key field took a Claude key; it takes a Gemini key now, which must not go to Anthropic.
					const res = await (this.s.provider === "claude" && /^sk-ant-/.test(this.s.apiKey) ? callClaude : callAi)(this.s, images, context);
					if (!res || !Array.isArray(res.parts) || !res.parts.length) throw new Error("Nothing readable in the answer.");
					job.result = res; job.status = "ready"; job.error = ""; job.placed = [];
					// Sure of every place (and on the PC, where merges run): placed without asking; else the Review.
					const sure = res.parts.every((p) => p.target === "none" || (Number(p.confidence) || 0) >= 0.8);
					if (sure && !this.app.isMobile) {
						const r = await this.insert(job, autoChoices(job), true).catch((e) => ({ error: e.message }));
						if (r && r.placed) continue;
						if (r && r.waiting) job.autoWait = true;
					}
					this.announce(job);
				} catch (e) {
					job.error = e.message || String(e);
					// No connection is not a failed reading: the job waits for the network without using up its tries.
					const offline = navigator.onLine === false || /network|fetch|net::|ENOTFOUND|EAI_AGAIN|ECONN|timed? ?out|offline/i.test(job.error);
					if (!offline) job.tries = (job.tries || 0) + 1;
					if (e.final || job.tries >= 6) job.status = "failed";
					else job.next = Date.now() + (offline ? 5 : Math.min(30, 2 ** job.tries)) * 60 * 1000;
				}
				await this.saveJob(job);
			}
		} finally { this.busy = false; this.refresh(); }
	}

	announce(job) {
		const frag = document.createDocumentFragment();
		frag.createSpan({ text: `Photos read: ${job.result.summary || "ready to place"}. ` });
		const b = frag.createEl("button", { text: "Review" });
		b.addEventListener("click", () => this.review(job));
		new Notice(frag, 15000);
	}

	refresh() {
		const n = this.jobs.filter((j) => j.status === "ready" || j.status === "failed").length;
		const q = this.jobs.filter((j) => j.status === "queued").length;
		if (this.plugin.photoStatus) this.plugin.photoStatus.setText(n ? `Photos: ${n} to review` : q ? `Photos: ${q} waiting` : "");
	}

	/** The next job waiting for you, or a list when there are several. */
	async reviewNext() {
		await this.loadJobs();
		const list = this.jobs.filter((j) => j.status === "ready" || j.status === "failed" || j.status === "queued");
		if (!list.length) return new Notice("No photo waiting.");
		this.review(list.find((j) => j.status === "ready") || list[0]);
	}

	review(job) { new ReviewModal(this, job).open(); }

	async drop(job) {
		this.cache = this.jobs.filter((j) => j !== job);
		const p = `${JOB_DIR}/${job.id}.json`;
		if (await this.app.vault.adapter.exists(p)) await this.app.vault.adapter.remove(p);
		this.refresh();
	}

	/** This part is in its note: if a later one fails, trying again does not put it there twice. */
	async markPlaced(job, k) { job.placed = [...(job.placed || []), k]; await this.saveJob(job); }

	/** Puts every part where it was decided, moves the photos into the course, renumbers, opens the first place. */
	/**
	 * Puts the parts into their lectures. Paper never rewrites typed text: for an existing lecture, only what the page
	 * adds goes in (an AI merge against the whole note). `auto` (no review): waits while the note is open or was edited
	 * in the last 2 minutes, so a merge never races the student or a sync. A copy of each note is kept for undo.
	 * Returns { waiting } or { placed: [{ note, heading }], already }.
	 */
	async insert(job, choices, auto) {
		const core = await this.loadCore();
		if (auto) {
			const busy = choices.filter((ch) => !ch.skip && ch.target === "existing").map((ch) => this.app.vault.getAbstractFileByPath(ch.path)).find((f) => f && (Date.now() - f.stat.mtime < 120000 || (this.app.workspace.getActiveFile() || {}).path === f.path));
			if (busy) return { waiting: true, note: busy.basename };
		}
		const placed = [];
		let already = 0;
		const undo = await readJson(this.app, `${UNDO}/index.json`, []);
		let first = null;
		const usedPhotos = new Set();
		for (const [k, ch] of choices.entries()) {
			if (ch.skip || (job.placed || []).includes(k)) continue;
			let file;
			if (ch.target === "existing" && !this.app.vault.getAbstractFileByPath(ch.path)) ch.target = "new";
			if (ch.target === "new") {
				const course = core.findCourse(this.app, ch.course);
				if (!course) throw new Error(`No course "${ch.course}" this term.`);
				const used = new Set(core.courseLectures(this.app, course.file).map((f) => Number(((this.app.metadataCache.getFileCache(f) || {}).frontmatter || {}).number)));
				let n = Number(ch.number) || 0;
				if (!n || used.has(n)) n = Math.max(0, ...[...used].filter(Number.isFinite)) + 1;
				const s = job.session && core.courseKey(job.session.course) === core.courseKey(ch.course) ? job.session : null;
				file = await core.createLecture(this.app, course.file, n, ch.title || `Lecture ${n}`, s, core.activeTerm(this.app));
			} else {
				file = this.app.vault.getAbstractFileByPath(ch.path);
				if (!file) throw new Error(`Lecture not found: ${ch.path}`);
			}
			// The photos go to <Course>/Photos (notebook pages and the board) once their course is known.
			const course = courseOf(this.app, core, file);
			const dir = course ? `${core.courseRoot(course)}/Photos`.replace(/^\/+/, "") : SNAP_DIR;
			const names = [];
			for (let i = 0; i < job.photos.length; i++) {
				const f = this.app.vault.getAbstractFileByPath(job.photos[i]);
				if (!f) continue;
				if (!usedPhotos.has(f.path) && f.path.startsWith(SNAP_DIR) && dir !== SNAP_DIR) {
					await ensureFolder(this.app, dir);
					await this.app.fileManager.renameFile(f, `${dir}/${freeName(this.app, dir, f.basename, f.extension)}.${f.extension}`);
					job.photos[i] = f.path; // renameFile moves the same TFile
				}
				usedPhotos.add(f.path);
				names.push(f.name);
			}
			// Only what the page adds to a lecture that already has content.
			let md = ch.markdown;
			if (ch.target === "existing") {
				try {
					const m = await mergeNew(this.s, await this.app.vault.read(file), md);
					if (m.already) { already++; await this.markPlaced(job, k); continue; }
					md = m.markdown;
				} catch (e) { console.warn("[StudyOS Notes] merge skipped, inserting as read:", e.message); }
			}
			// Sketches: the drawing cropped from its page, in place of its marker.
			for (const sk of [].concat((job.result && job.result.sketches) || [])) {
				const marker = new RegExp(`\\[\\[SKETCH ${Number(sk.n)}\\]\\]`, "g");
				if (md.search(marker) < 0) continue;
				const photo = this.app.vault.getAbstractFileByPath(job.photos[Number(sk.photo) || 0]);
				const name = photo && Array.isArray(sk.box) && sk.box.length === 4 ? await cropSketch(this.app, photo, sk.box, dir, sk.n).catch(() => null) : null;
				const shown = name ? `![[${name}|420]]` : `> [!note] Sketch: ${String(sk.caption || "see the page photo").replace(/\s+/g, " ")}`;
				md = md.replace(marker, () => shown); // a function: "$1" in a caption is text
			}
			md = md.replace(/\[\[SKETCH \d+\]\]/g, "> [!note] Sketch: see the page photo");
			const pageLink = names.length ? `\n\n*From the notebook: ${names.map((n, i) => `[[${n}|page${names.length > 1 ? ` ${i + 1}` : ""}]]`).join(", ")}*` : "";
			const block = `${cleanMarkdown(md, ch.heading)}${pageLink}\n\n${sourceBlock(names)}`;
			// A copy before the change, for "undo" (from the board) within the next 10 minutes.
			const ts = Date.now();
			const copy = `${UNDO}/${ts}-${file.basename}.md`;
			await writeJson(this.app, `${UNDO}/.keep`, {});
			await this.app.vault.adapter.write(copy, await this.app.vault.read(file));
			undo.unshift({ at: ts, note: file.path, copy, job: job.id });
			await writeJson(this.app, `${UNDO}/index.json`, undo); // now: a later part may fail
			let at = 0;
			await this.app.vault.process(file, (text) => {
				const r = insertInSection(text, ch.target === "new" ? "" : ch.heading, block);
				at = r.line;
				return renumberLines(r.text.split("\n")).join("\n");
			});
			await this.markPlaced(job, k);
			placed.push({ note: file.path, heading: String(ch.heading || "").replace(/^#+\s*/, "") });
			if (!first) first = { file, at };
		}
		await writeJson(this.app, `${UNDO}/index.json`, undo.slice(0, 30));
		for (const old of undo.slice(30)) if (old.copy) await this.app.vault.adapter.remove(old.copy).catch(() => {});
		// Each page is recorded once: sent again, it changes nothing.
		const pages = await readJson(this.app, PAGES, {});
		for (const h of job.hashes || []) pages[h] = { at: Date.now(), notes: placed.map((p) => p.note) };
		await writeJson(this.app, PAGES, pages);
		await this.drop(job);
		if (first && !auto) {
			const leaf = this.app.workspace.getLeaf(false);
			await leaf.openFile(first.file, { eState: { line: first.at } });
		}
		if (!auto) new Notice(placed.length ? "Inserted. Check the ==[?]== parts against the photos." : "Already in your notes: nothing new on these pages.", 6000);
		return { placed, already };
	}
}

/** The AI's parts as insert() choices, unchanged (the automatic path, no Review). */
function autoChoices(job) {
	return (job.result.parts || []).map((part) => ({ course: part.course, target: part.target === "new" ? "new" : "existing", path: part.lecture_path, heading: part.after_heading, number: part.new_lecture_number, title: part.new_lecture_title, markdown: part.markdown, skip: part.target === "none" || !String(part.markdown || "").trim() }));
}

function courseOf(app, core, lecture) {
	const fm = (app.metadataCache.getFileCache(lecture) || {}).frontmatter || {};
	return core.linkTarget(app, fm.course, lecture.path);
}

class ReviewModal extends Modal {
	constructor(photos, job) { super(photos.app); this.photos = photos; this.job = job; }
	async onOpen() {
		const { contentEl, job } = this;
		this.modalEl.addClass("sn-review");
		this.titleEl.setText("Photos → notes");
		const strip = contentEl.createDiv({ cls: "sn-review-photos" });
		for (const p of job.photos) {
			const f = this.app.vault.getAbstractFileByPath(p);
			if (f) strip.createEl("img", { attr: { src: this.app.vault.getResourcePath(f) } });
		}
		if (job.status !== "ready") {
			contentEl.createDiv({ cls: "sn-review-state", text: job.status === "queued" ? `Waiting to be read${job.error ? ` (last try: ${job.error})` : ""}.` : `Could not be read: ${job.error}` });
			const row = contentEl.createDiv({ cls: "sn-review-actions" });
			row.createEl("button", { text: "Try again", cls: "mod-cta" }).addEventListener("click", async () => { job.status = "queued"; job.next = 0; job.tries = 0; job.device = this.photos.device; await this.photos.saveJob(job); this.close(); this.photos.process(); });
			row.createEl("button", { text: "Delete" }).addEventListener("click", async () => { await this.photos.drop(job); this.close(); });
			return;
		}
		const core = await this.photos.loadCore();
		const res = job.result;
		contentEl.createDiv({ cls: "sn-review-summary", text: `${res.kind ? `${res.kind[0].toUpperCase()}${res.kind.slice(1)} · ` : ""}${res.summary || ""}` });
		const term = core.activeTerm(this.app);
		const courses = core.termCourses(this.app, term).map((c) => c.file || c);
		this.choices = [];
		for (const [k, part] of res.parts.entries()) {
			const ch = { course: part.course, target: part.target === "new" ? "new" : "existing", path: part.lecture_path, heading: part.after_heading, number: part.new_lecture_number, title: part.new_lecture_title, markdown: part.markdown, skip: part.target === "none" || !String(part.markdown || "").trim() };
			if ((job.placed || []).includes(k)) { this.choices.push(ch); continue; } // already in its note
			if (part.target === "none") { contentEl.createDiv({ cls: "sn-review-state", text: `Not class notes: ${part.reason || "nothing to put in a lecture"}. Left out.` }); this.choices.push(ch); continue; }
			if (ch.target === "existing" && !this.app.vault.getAbstractFileByPath(ch.path)) ch.target = "new";
			this.choices.push(ch);
			const box = contentEl.createDiv({ cls: "sn-review-part" });
			const where = box.createDiv({ cls: "sn-review-where" });
			const course = core.findCourse(this.app, ch.course);
			const lectures = course ? core.courseLectures(this.app, course.file) : [];
			const fm = (f) => (this.app.metadataCache.getFileCache(f) || {}).frontmatter || {};
			// Where: the lecture (or a new one), then the section in it.
			const lec = where.createEl("select");
			for (const l of lectures) lec.createEl("option", { value: l.path, text: `${core.courseName(this.app, course.file)} · ${fm(l).number} · ${fm(l).title || l.basename}` });
			lec.createEl("option", { value: "__new", text: `New lecture: ${ch.title || "…"}` });
			for (const c of courses) if (!course || c !== course.file) lec.createEl("option", { value: `__course:${core.courseName(this.app, c)}`, text: `New lecture in ${core.courseName(this.app, c)}` });
			lec.value = ch.target === "new" ? "__new" : ch.path;
			const sec = where.createEl("select");
			const title = where.createEl("input", { type: "text", value: ch.title || "", attr: { placeholder: "Title of the new lecture" } });
			const fillSections = async () => {
				sec.empty();
				const f = this.app.vault.getAbstractFileByPath(ch.path);
				sec.toggle(ch.target === "existing");
				title.toggle(ch.target === "new");
				if (!f || ch.target !== "existing") return refresh();
				const heads = (await this.app.vault.cachedRead(f)).split("\n").filter((l) => /^#{2,5}\s/.test(l));
				sec.createEl("option", { value: "", text: "At the end of the lecture" });
				for (const h of heads) sec.createEl("option", { value: h, text: `Under ${h.replace(/^#+\s*/, "  ".repeat(h.indexOf(" ") - 2))}` });
				const match = heads.find((h) => headingText(h) === headingText(ch.heading));
				sec.value = match || "";
				ch.heading = sec.value;
				refresh();
			};
			// The text as it goes in depends on the section (its heading is not repeated); your own edit is kept.
			let refresh = () => {};
			lec.addEventListener("change", () => {
				if (lec.value === "__new") { ch.target = "new"; }
				else if (lec.value.startsWith("__course:")) { ch.target = "new"; ch.course = lec.value.slice(9); }
				else { ch.target = "existing"; ch.path = lec.value; ch.heading = ""; }
				fillSections();
			});
			sec.addEventListener("change", () => { ch.heading = sec.value; refresh(); });
			title.addEventListener("input", () => { ch.title = title.value; });
			await fillSections();
			const why = box.createDiv({ cls: "sn-review-why" });
			why.setText(`${Math.round((Number(part.confidence) || 0) * 100)}% sure · ${part.reason || ""}`);
			if ((Number(part.confidence) || 0) < 0.6) why.addClass("is-unsure");
			// What: a preview; Edit shows the text.
			const prev = box.createDiv({ cls: "sn-review-preview markdown-rendered" });
			const edit = box.createEl("textarea", { cls: "sn-review-edit" });
			edit.value = cleanMarkdown(ch.markdown, ch.heading);
			edit.hide();
			const render = () => { prev.empty(); MarkdownRenderer.render(this.app, edit.value, prev, "", this.photos.plugin); };
			render();
			let edited = false;
			refresh = () => { if (!edited) { edit.value = cleanMarkdown(part.markdown, ch.target === "existing" ? ch.heading : ""); render(); } };
			const tools = box.createDiv({ cls: "sn-review-tools" });
			const tEdit = tools.createEl("button", { text: "Edit" });
			tEdit.addEventListener("click", () => { const on = edit.isShown(); edit.toggle(!on); prev.toggle(on); tEdit.setText(on ? "Edit" : "Preview"); if (on) render(); });
			edit.addEventListener("input", () => { edited = true; ch.markdown = edit.value; });
			const tSkip = tools.createEl("button", { text: "Leave out" });
			tSkip.addEventListener("click", () => { ch.skip = !ch.skip; box.toggleClass("is-skipped", ch.skip); tSkip.setText(ch.skip ? "Put back" : "Leave out"); });
		}
		const row = contentEl.createDiv({ cls: "sn-review-actions" });
		const go = row.createEl("button", { text: "Insert", cls: "mod-cta" });
		go.addEventListener("click", async () => {
			go.disabled = true;
			try { await this.photos.insert(job, this.choices); this.close(); }
			catch (e) { go.disabled = false; new Notice(e.message || String(e), 8000); }
		});
		row.createEl("button", { text: "Read again" }).addEventListener("click", async () => { job.status = "queued"; job.next = 0; job.tries = 0; job.result = null; job.device = this.photos.device; await this.photos.saveJob(job); this.close(); this.photos.process(); });
		row.createEl("button", { text: "Later" }).addEventListener("click", () => this.close());
		row.createEl("button", { text: "Delete", cls: "mod-warning" }).addEventListener("click", async () => { await this.photos.drop(job); this.close(); });
	}
	onClose() { this.contentEl.empty(); }
}
// @vault-end
