// ---------- quick search (Ctrl+Shift+K) ----------
// One window over everything StudyOS knows: courses, lectures, materials (slides, TD, TP, past papers,
// corrections), assignments, exams, projects and labs, other notes. The query is read as intent words
// ("tp", "lab", "td", "exam", "corrigé"…), a course ("api", "compiler"), a number ("3") and the rest,
// matched fuzzily on titles and plainly in the notes' text. A preview of the selected result is drawn
// beside the list (under it on a phone).
const QS = require("obsidian");

const QS_NORM = (s) => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/\s+/g, " ").trim();
const QS_FRONT = /^---\r?\n[\s\S]*?\n---\r?\n/;
const QS_ALNUM = /[\p{L}\p{N}]/u;
/** Where the query word `w` is in `text`, else -1. One of 2 or 3 letters ("is", "td") counts only as a whole word: it is inside too many others. */
const QS_FIND = (text, w) => {
	for (let i = text.indexOf(w); i >= 0; i = text.indexOf(w, i + 1))
		if (w.length > 3 || !(QS_ALNUM.test(text[i - 1] || "") || QS_ALNUM.test(text[i + w.length] || ""))) return i;
	return -1;
};
/** The lines around position `at` of QS_NORM(raw), as written: with their capitals and accents. */
const QS_SNIPPET = (raw, at) => {
	let n = 0, i = 0, space = true;
	for (; i < raw.length && n < at; i++) {
		const c = raw[i], blank = /\s/.test(c);
		n += blank ? (space ? 0 : 1) : c < "\x80" ? 1 : c.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().length;
		space = blank;
	}
	const from = Math.max(0, i - 50), text = raw.slice(from, i + 90).replace(/\s+/g, " ").trim();
	return `${from ? "…" : ""}${text}${i + 90 < raw.length ? "…" : ""}`;
};
const QS_FILTERS = [["all", "All"], ["lecture", "Lectures"], ["material", "Materials"], ["work", "Assignments & projects"], ["exam", "Exams"], ["course", "Courses"], ["note", "Notes"]];
// Query words that say what kind of thing is wanted (French and English). kind: a material kind; group: a filter.
const QS_INTENT = [
	[/^(tp|tps|labs?|practicals?|pratiques?|manip)$/, { kind: "Practical (TP)", type: "lab" }],
	[/^(td|tds|tutorials?|tutos?|dirige?s?)$/, { kind: "Tutorial (TD)" }],
	[/^(cm|cours|lectures?|slides?|chapitres?|chapters?|lecons?)$/, { kind: "Lecture", type: "lecture" }],
	[/^(exams?|examens?|cc|sujets?|epreuves?|partiels?|quiz)$/, { kind: "Past paper", type: "exam" }],
	[/^(corriges?|corrections?|solutions?)$/, { kind: "Correction" }],
	[/^(exercises?|exercices?|series?|worksheets?)$/, { kind: "Exercises" }],
	[/^(assignments?|devoirs?|homeworks?|hw|rendus?)$/, { type: "assignment" }],
	[/^(projects?|projets?)$/, { type: "project" }],
	[/^(books?|livres?|manuals?)$/, { kind: "Book" }],
];
const QS_ICON = { course: "graduation-cap", lecture: "notebook-pen", material: "file-text", assignment: "file-check", exam: "flag", project: "folder-kanban", lab: "flask-conical", "class-note": "notebook", note: "file", image: "image", pdf: "file-text" };
// Study records outrank loose files when the match is equal.
const TYPE_WEIGHT = { course: 6, lecture: 5, material: 4, assignment: 4, exam: 4, project: 3, lab: 3, "class-note": 2 };
const QS_GROUP = { course: "course", lecture: "lecture", "class-note": "lecture", material: "material", assignment: "work", project: "work", lab: "work", exam: "exam" };

class QuickSearch extends QS.Modal {
	constructor(app) {
		super(app);
		this.filter = "all";
		this.sel = 0;
		this.results = [];
		this.comp = new QS.Component();
	}

	async onOpen() {
		this.modalEl.addClass("sos-qs-modal");
		const root = this.contentEl.createDiv("sos-qs");
		const bar = root.createDiv("sos-qs-bar");
		QS.setIcon(bar.createSpan("sos-qs-glass"), "search");
		this.input = bar.createEl("input", { type: "search", attr: { placeholder: "Search lectures, TD, TP, exams, assignments…  e.g. “tp api 2”", "aria-label": "Search StudyOS", role: "combobox", "aria-autocomplete": "list", "aria-expanded": "true", "aria-controls": "sos-qs-list" } });
		this.chips = root.createDiv("sos-qs-chips");
		const body = root.createDiv("sos-qs-body");
		this.list = body.createDiv("sos-qs-list");
		this.list.setAttrs({ role: "listbox", id: "sos-qs-list", "aria-label": "Results" });
		this.preview = body.createDiv("sos-qs-preview");
		const foot = root.createDiv("sos-qs-foot");
		foot.setText("↑↓ move · Enter open · Ctrl+Enter new tab · Tab next filter · Esc close");
		// Outside a StudyOS vault: one line under the results about where courses and exams come ready-made.
		if (typeof CORE_URL === "string" && !this.app.vault.getAbstractFileByPath("02 Academics")) {
			const more = root.createDiv({ cls: "sos-qs-more", text: "Courses, exams and assignments come ready-made in StudyOS Core (not on sale yet). " });
			more.createEl("a", { text: "About StudyOS Core", href: CORE_URL });
		}
		this.drawChips();
		this.input.addEventListener("input", () => { this.sel = 0; this.run(); });
		this.input.addEventListener("keydown", (ev) => this.key(ev));
		this.input.focus();
		this.list.createDiv({ cls: "sos-qs-empty", text: "Reading the vault…" });
		await this.index();
		if (this.list.isConnected) this.run(); // else closed while the vault was read
	}

	onClose() { clearTimeout(this.pt); this.comp.unload(); this.contentEl.empty(); }

	drawChips() {
		this.chips.empty();
		for (const [id, label] of QS_FILTERS) {
			const c = this.chips.createEl("button", { cls: `sos-qs-chip${this.filter === id ? " is-on" : ""}`, text: label, attr: { "aria-pressed": String(this.filter === id) } });
			c.addEventListener("click", () => { this.filter = id; this.sel = 0; this.drawChips(); this.run(); this.input.focus(); });
		}
	}

	key(ev) {
		if (ev.isComposing) return; // Enter that ends a composed word (Japanese, some accents)
		const n = this.results.length;
		if (ev.key === "ArrowDown" && n) { ev.preventDefault(); this.select((this.sel + 1) % n); }
		else if (ev.key === "ArrowUp" && n) { ev.preventDefault(); this.select((this.sel - 1 + n) % n); }
		else if (ev.key === "Enter" && n) { ev.preventDefault(); this.openResult(this.results[this.sel], ev.ctrlKey || ev.metaKey); }
		else if (ev.key === "Tab") {
			ev.preventDefault();
			const i = QS_FILTERS.findIndex((f) => f[0] === this.filter);
			this.filter = QS_FILTERS[(i + (ev.shiftKey ? QS_FILTERS.length - 1 : 1)) % QS_FILTERS.length][0];
			this.sel = 0;
			this.drawChips();
			this.run();
		}
	}

	// Every searchable file once per opening: its type, title, course, kind, number and (notes) text.
	async index() {
		const mc = this.app.metadataCache;
		const items = [];
		const linked = new Set(); // files a material card points at: found through their card
		for (const f of this.app.vault.getMarkdownFiles()) {
			if (/^(\.|00 System\/Backups|\.trash)/.test(f.path)) continue;
			const fm = (mc.getFileCache(f) || {}).frontmatter || {};
			const type = String([].concat(fm.type || "note")[0] || "note").trim().toLowerCase() || "note";
			if (type === "material") { const m = /\[\[([^|\]]+)/.exec(String(fm.file || "")); if (m) linked.add(m[1]); }
			items.push({ file: f, type, title: String(fm.title || f.basename), course: String(fm.course_name || (type === "course" ? f.basename : "")), kind: String(fm.kind || ""), number: fm.number != null ? String(Number(fm.number)) : "", status: String(fm.status || ""), text: "" });
		}
		for (const f of this.app.vault.getFiles()) {
			if (f.extension === "md" || linked.has(f.path) || /^(\.|00 System\/|_Attachments\/Snaps)/.test(f.path)) continue;
			if (!/^(pdf|png|jpe?g|webp|pptx?|docx?)$/i.test(f.extension)) continue;
			items.push({ file: f, type: /^(png|jpe?g|webp)$/i.test(f.extension) ? "image" : "pdf", title: f.basename, course: "", kind: "", number: "", status: "", text: "" });
		}
		// Text of the notes (not materials), for words that are not in a title.
		await Promise.all(items.filter((x) => x.file.extension === "md" && x.type !== "material").map(async (x) => {
			x.raw = (await this.app.vault.cachedRead(x.file).catch(() => "")).replace(QS_FRONT, "").slice(0, 300000);
			x.text = QS_NORM(x.raw);
		}));
		for (const x of items) {
			x.hay = QS_NORM(`${x.title} ${x.kind} ${x.course}`);
			x.titleWords = QS_NORM(x.title).split(/[^\p{L}\p{N}]+/u);
		}
		this.items = items;
		this.courses = [...new Set(items.filter((x) => x.type === "course").map((x) => x.title))];
		const recent = this.app.workspace.getLastOpenFiles();
		this.recent = new Map(recent.map((p, i) => [p, recent.length - i]));
	}

	// Splits the query into intent words, a course, numbers and the rest. asWords: the intent words as typed, with what each matches; courseWord: the course as typed.
	parse(q) {
		const words = QS_NORM(q).split(" ").filter(Boolean);
		const intents = [], asWords = [], numbers = [], rest = [];
		let course = null, courseWord = "";
		for (const w of words) {
			const hit = QS_INTENT.find(([re]) => re.test(w));
			if (hit) { intents.push(hit[1]); asWords.push({ w, re: hit[0] }); continue; }
			if (/^\d{1,2}$/.test(w)) { numbers.push(String(Number(w))); continue; }
			const c = w.length >= 2 && this.courses.find((name) => { const n = QS_NORM(name); const initials = n.split(" ").filter((x) => x.length > 2 || /^[a-z]{2,}$/.test(x)).map((x) => x[0]).join(""); return initials === w || n.split(" ").some((x) => x.length >= 3 && x.startsWith(w) && w.length >= 3); });
			if (c && !course) { course = c; courseWord = w; continue; }
			rest.push(w);
		}
		return { words, intents, asWords, numbers, course, courseWord, rest };
	}

	run() {
		if (!this.items) return;
		const q = this.input.value.trim();
		const p = this.parse(q);
		const fuzzy = p.rest.length ? QS.prepareFuzzySearch(p.rest.join(" ")) : null;
		const out = [], textOnly = [];
		for (const x of this.items) {
			const group = QS_GROUP[x.type] || "note";
			if (this.filter !== "all" && group !== this.filter && !(this.filter === "exam" && /past paper|correction/i.test(x.kind))) continue;
			let score = (this.recent.get(x.file.path) || 0) * 0.5;
			if (!q) { if (!this.recent.has(x.file.path)) continue; out.push({ x, score, snippet: "" }); continue; }
			// "exercises" or "is" (Information Systems) can also be plain words: a note of another kind or course stays,
			// lower in the list, when it has the word itself.
			const asTyped = [];
			let inText = false;
			if (p.intents.length) {
				const ok = p.intents.some((i) => (i.kind && x.kind === i.kind) || (i.type && x.type === i.type));
				if (ok) score += 40;
				else if (!p.rest.length) {
					if (p.asWords.every(({ re }) => x.titleWords.some((t) => re.test(t)))) score += 10;
					else { asTyped.push(...p.asWords.map(({ w }) => w)); inText = true; }
				}
			}
			if (p.course) {
				if (QS_NORM(x.course) === QS_NORM(p.course) || (x.type === "course" && x.title === p.course)) score += 25;
				else asTyped.push(p.courseWord);
			}
			if (p.numbers.length) {
				const ok = p.numbers.some((n) => x.number === n || new RegExp(`(^|\\D)0?${n}(\\D|$)`).test(x.title));
				if (!ok) continue;
				score += 30;
			}
			if (p.course && x.type === "course") score += 15;
			score += TYPE_WEIGHT[x.type] || 0;
			let snippet = "";
			if (fuzzy) {
				// Words found as typed rank first; a fuzzy match counts only when it is nearly contiguous
				// (a typo), not letters scattered across a long title.
				const exact = p.rest.every((w) => x.hay.includes(w));
				const m = exact ? null : fuzzy(x.hay);
				if (exact) score += 70;
				else if (m && m.matches.length <= p.rest.length + 1) score += 50 + m.score * 4;
				else if (x.text && p.rest.every((w) => x.text.includes(w))) {
					score += 15;
					snippet = [x.raw, x.text.indexOf(p.rest[0])];
				} else continue;
			}
			let at = -1;
			if (!asTyped.every((w) => QS_FIND(x.hay, w) >= 0 || (at = QS_FIND(x.text, w)) >= 0)) continue;
			if (at >= 0 && !p.rest.length) snippet = [x.raw, at];
			(inText ? textOnly : out).push({ x, score, snippet });
		}
		// A kind of thing ("exam") found only inside other notes' text: shown when there is nothing better.
		const found = out.length ? out : textOnly;
		found.sort((a, b) => b.score - a.score);
		this.results = found.slice(0, 60);
		this.sel = Math.min(this.sel, Math.max(0, this.results.length - 1));
		this.drawList(q, p);
	}

	drawList(q, p) {
		this.list.empty();
		if (!this.results.length) {
			this.list.createDiv({ cls: "sos-qs-empty", text: !q ? "Start typing: a course, “td 3”, “lab api”, “exam compiler”…" : `Nothing for “${q}”${this.filter !== "all" ? " in this filter: press Tab for the next one, or pick All" : ""}.` });
			this.preview.empty();
			this.rows = [];
			this.input.removeAttribute("aria-activedescendant");
			return;
		}
		if (!q) this.list.createDiv({ cls: "sos-qs-label", text: "Opened recently" });
		else if (p.intents.length || p.course || p.numbers.length) this.list.createDiv({ cls: "sos-qs-label", text: `Understood: ${[p.intents.map((i) => i.kind || i.type).join(" or "), p.course, p.numbers.length ? `number ${p.numbers.join(", ")}` : "", p.rest.join(" ")].filter(Boolean).join(" · ")}` });
		this.rows = this.results.map(({ x, snippet }, i) => {
			const row = this.list.createDiv({ cls: `sos-qs-row${i === this.sel ? " is-on" : ""}`, attr: { role: "option", id: `sos-qs-opt-${i}`, "aria-selected": String(i === this.sel) } });
			QS.setIcon(row.createSpan("sos-qs-icon"), QS_ICON[x.type] || "file");
			const txt = row.createDiv("sos-qs-text");
			txt.createDiv({ cls: "sos-qs-title", text: x.title });
			const type = x.type === "material" ? x.kind || "Material" : x.type === "note" ? x.file.parent?.path || "Note" : x.type[0].toUpperCase() + x.type.slice(1).replace("-", " ");
			txt.createDiv({ cls: "sos-qs-meta", text: [type, x.course, x.status && x.type !== "course" ? x.status : ""].filter(Boolean).join(" · ") });
			if (snippet) txt.createDiv({ cls: "sos-qs-snippet", text: QS_SNIPPET(...snippet) });
			row.addEventListener("mousemove", () => { if (this.sel !== i) this.select(i); });
			row.addEventListener("click", (ev) => this.openResult(this.results[i], ev.ctrlKey || ev.metaKey));
			return row;
		});
		if (this.rows[this.sel]) this.input.setAttr("aria-activedescendant", this.rows[this.sel].id);
		this.showPreview();
	}

	select(i) {
		if (this.rows[this.sel]) { this.rows[this.sel].removeClass("is-on"); this.rows[this.sel].setAttr("aria-selected", "false"); }
		this.sel = i;
		this.rows[i].addClass("is-on");
		this.rows[i].setAttr("aria-selected", "true");
		this.input.setAttr("aria-activedescendant", this.rows[i].id);
		this.rows[i].scrollIntoView({ block: "nearest" });
		this.showPreview();
	}

	// The file a result stands for: a material card stands for the PDF or slides it points at.
	target(x) {
		if (x.type !== "material") return x.file;
		const m = /\[\[([^|\]]+)/.exec(String(((this.app.metadataCache.getFileCache(x.file) || {}).frontmatter || {}).file || ""));
		return (m && this.app.vault.getAbstractFileByPath(m[1])) || x.file;
	}

	showPreview() {
		clearTimeout(this.pt);
		this.pt = setTimeout(async () => {
			const r = this.results[this.sel];
			if (!r) return;
			const f = this.target(r.x);
			this.preview.empty();
			const head = this.preview.createDiv("sos-qs-phead");
			head.createDiv({ cls: "sos-qs-ptitle", text: r.x.title });
			head.createDiv({ cls: "sos-qs-meta", text: f.path });
			const box = this.preview.createDiv("sos-qs-pbody markdown-rendered");
			try {
				if (f.extension === "md") {
					const raw = await this.app.vault.cachedRead(f);
					if (!box.isConnected) return; // closed, or another result chosen meanwhile
					const txt = raw.replace(QS_FRONT, "").replace(/```dataviewjs[\s\S]*?```/g, "").slice(0, 5000);
					await QS.MarkdownRenderer.render(this.app, txt || "_Empty note._", box, f.path, this.comp);
				} else if (/^(png|jpe?g|webp|pdf)$/i.test(f.extension)) {
					await QS.MarkdownRenderer.render(this.app, `![[${f.path}]]`, box, f.path, this.comp);
				} else box.createDiv({ cls: "sos-qs-empty", text: `${f.extension.toUpperCase()} file: press Enter to open it.` });
			} catch (e) {
				box.createDiv({ cls: "sos-qs-empty", text: `No preview: ${e.message}. Enter still opens it.` });
			}
		}, 120);
	}

	/** Open a result (not `open`: that is Obsidian's Modal.open, which shows this window). */
	openResult(r, newTab) {
		if (!r) return;
		this.close();
		const core = window.__studyos && window.__studyos.mod && window.__studyos.mod.core;
		if (r.x.type === "material" && core && core.runEndpoint && !newTab) return core.runEndpoint(this.app, "openMaterial", { card: r.x.file });
		this.app.workspace.getLeaf(newTab ? "tab" : false).openFile(this.target(r.x));
	}
}
