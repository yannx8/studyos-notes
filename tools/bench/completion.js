// Measures word completion on real lecture notes, held out: each note is "typed" again, key by key, with the
// course model built from the OTHER notes of its course (what a student has after a few weeks) or from nothing
// (the first lecture). Prints keystrokes saved, wrong suggestions and speed. Prose only (code, tables, math skipped).
//   node tools/bench/completion.js <folder> [--level more|balanced|fewer] [--json] [--src notes.src.js]
// <folder>: <course>/Lectures/*.md (the shape of a StudyOS vault: 02 Academics/Courses/Year/Semester/<course>/Lectures).
// Only totals are printed, never the text of a note.
const fs = require("fs"), path = require("path");
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const root = args.find((a, i) => !a.startsWith("--") && !["--level", "--src", "--words-from", "--tune", "--vault", "--recent"].includes(args[i - 1]));
if (!root) { console.error("usage: node tools/bench/completion.js <folder> [--level more] [--json]"); process.exit(1); }
const repo = path.join(__dirname, "..", "..");
const srcText = fs.readFileSync(path.join(repo, opt("--src", "notes.src.js")), "utf8");
const cut = (from, to) => { const a = srcText.indexOf(from), b = srcText.indexOf(to, a); if (a < 0 || b < 0) throw new Error(`marker ${from}`); return srcText.slice(a, b); };
const code = [cut("const NEAR_KEYS", "/**\n * Score of a correction"), cut("const TOKEN =", "/** The folder of a course")].join("\n");
const { Lexicon, Phrases, plainText, predict, PREDICT } = new Function(`${code}\nreturn { Lexicon, Phrases, plainText, predict, PREDICT };`)();
// Word lists: words/ of the repo, or --words-from <built main.js> (a release carries them inside).
const wf = opt("--words-from");
const lists = wf ? JSON.parse(/^const WORD_LISTS = (.*);$/m.exec(fs.readFileSync(wf, "utf8"))[1]) : null;
const read = (f) => (lists ? lists[f.slice(0, 2)] : fs.readFileSync(path.join(repo, "words", f), "utf8"));
const lex = new Lexicon({ en: read("en.txt"), fr: read("fr.txt") });

const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? (e.name.startsWith(".") ? [] : walk(path.join(d, e.name))) : [path.join(d, e.name)]));
const notes = walk(root).filter((f) => /\.md$/.test(f) && !/\.excalidraw\.md$/.test(f) && /[\\/]Lectures[\\/]/.test(f) && !/Materials|\(card\)/.test(f));
const courseOf = (f) => f.split(/[\\/]Lectures[\\/]/)[0];
const courses = new Map();
for (const f of notes) { const t = fs.readFileSync(f, "utf8"); if (!courses.has(courseOf(f))) courses.set(courseOf(f), []); courses.get(courseOf(f)).push({ f, text: plainText(t) }); }

const level = opt("--level", "more");
// --tune share=0.45,lex=0.1 overrides the thresholds of that level, to try values.
for (const kv of (opt("--tune", "") || "").split(",").filter(Boolean)) { const [k, v] = kv.split("="); PREDICT[level][k] = Number(v); }
// --vault 0.3: the other courses' words as a weak extra model; --recent 0.5: the last 120 words of the note as an extra model.
const vaultW = Number(opt("--vault", 0)), recentW = Number(opt("--recent", 0));
const lines = (text) => text.split("\n").map((l) => l.replace(/^\s*(?:[-*+]|\d+[.)]|>+)\s+/, "").replace(/^#+\s+/, "").replace(/[*_`=~]{1,3}/g, "")).filter((l) => /\p{L}{3}/u.test(l) && !/^\s*\|/.test(l) && !/^\s*\.\s*$/.test(l));

function typeNote(text, course, vault) {
	const r = { diag: { hit: 0, wrong: 0, knownNotOffered: 0, unknown: 0 }, saved: 0, tabs: 0, shown: 0, wrong: 0, words: 0, ms: [] };
	const doc = new Phrases();
	let seen = "", recentLines = [], recent = new Phrases();
	for (const line of lines(text)) {
		let i = 0, cutAt = -1, wrongAt = -1, cur = new Phrases();
		while (i < line.length) {
			const left = line.slice(0, i + 1);
			const m = /[\p{L}\p{N}'’_.-]*$/u.exec(left)[0], at = left.length - m.length;
			if (at !== cutAt) { cur = new Phrases().add(line.slice(0, at)); cutAt = at; }
			const models = [[doc, 2], [cur, 2]]; if (course) models.push([course, 1]);
			if (vault && vaultW) models.push([vault, vaultW]);
			if (recentW) models.push([recent, recentW]);
			const t0 = process.hrtime.bigint();
			const g = predict(models, left, { level, lex, fr: lex.frShare(`${seen} ${left}`.slice(-400)) });
			r.ms.push(Number(process.hrtime.bigint() - t0) / 1e6);
			// Why a word of 5+ letters has no right suggestion once its 3 first letters are typed (a hit or a miss, per word).
			const w3 = /^[\p{L}]{5,}/u.exec(line.slice(at));
			if (w3 && m.length === 3 && at === left.length - 3) {
				const w = w3[0].toLowerCase(), good = g && w.startsWith(left.slice(at).toLowerCase()) && (g.insert.toLowerCase().startsWith(w) || w.startsWith(g.insert.toLowerCase().split(/\s/)[0]));
				const known = lex.has(w) || (course && course.count.has(w)) || doc.count.has(w) || cur.count.has(w);
				r.diag[good ? "hit" : g ? "wrong" : known ? "knownNotOffered" : "unknown"]++;
			}
			let step = 1;
			if (g) {
				r.shown++;
				const rest = line.slice(left.length), first = /^\S+\s?/.exec(g.ghost)[0];
				if (rest.startsWith(g.ghost) && g.ghost.length >= 3) { r.saved += g.ghost.length - 1; r.tabs++; step = 1 + g.ghost.length; }
				else if (rest.startsWith(first) && first.length >= 3) { r.saved += first.length - 1; r.tabs++; step = 1 + first.length; }
				else if (!rest.startsWith(first.trimEnd()) && wrongAt !== at) { r.wrong++; wrongAt = at; }
			}
			i += step;
		}
		doc.add(line); seen += ` ${line}`; recentLines.push(line); while (recentLines.join(" ").split(/\s+/).length > 120 && recentLines.length > 1) recentLines.shift(); recent = new Phrases(); for (const l of recentLines) recent.add(l); r.words += (line.match(/\p{L}+/gu) || []).length;
		r.base = (r.base || 0) + line.length;
	}
	return r;
}

const vaults = new Map();
for (const [c] of courses) { const m = new Phrases(); for (const [c2, l2] of courses) if (c2 !== c) for (const x of l2) m.add(x.text); vaults.set(c, m); }
const total = { diag: { hit: 0, wrong: 0, knownNotOffered: 0, unknown: 0 }, base: 0, saved: 0, tabs: 0, shown: 0, wrong: 0, words: 0, ms: [] }, cold = { ...total, diag: { hit: 0, wrong: 0, knownNotOffered: 0, unknown: 0 }, ms: [] };
for (const [c, list] of courses) {
	for (const n of list) {
		const others = list.filter((x) => x !== n);
		const warmModel = others.length ? new Phrases().add(others.map((x) => x.text).join("\n . \n")) : null;
		for (const [t, model] of [[total, warmModel], [cold, null]]) {
			if (t === total && !warmModel) continue;
			const vm = courses.size > 1 ? vaults.get(c) : null, r = typeNote(n.text, model, vm);
			for (const k of ["base", "saved", "tabs", "shown", "wrong", "words"]) t[k] += r[k] || 0;
			t.ms.push(...r.ms); for (const k in r.diag) t.diag[k] += r.diag[k];
		}
	}
}
const q = (a, p) => (a.length ? a.sort((x, y) => x - y)[Math.min(a.length - 1, Math.floor(a.length * p))] : 0);
const rep = (t) => ({ keystrokesSavedPct: +(100 * t.saved / (t.base || 1)).toFixed(1), tabsPer100Words: +(100 * t.tabs / (t.words || 1)).toFixed(1), wordsWithWrongGhostPer100: +(100 * t.wrong / (t.words || 1)).toFixed(1), msP50: +q(t.ms, 0.5).toFixed(2), msP95: +q(t.ms, 0.95).toFixed(2), msMax: +Math.max(0, ...t.ms).toFixed(1), words: t.words, chars: t.base, longWordsAt3Letters: t.diag });
const out = { level, notes: notes.length, courses: courses.size, withCourseHistory: rep(total), firstLecture: rep(cold) };
console.log(args.includes("--json") ? JSON.stringify(out) : JSON.stringify(out, null, 2));
