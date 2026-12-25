// The functions that rewrite a note's text, on small examples. Run: npm test
const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const { load, root } = require("./load.js");

const requests = []; // what the plugin sent, and what it is answered
const notices = [];
let answer = () => ({ status: 200, json: {} });
const c = load({
	names: ["renumberLines", "tidyMarkdown", "takeAiInstructions", "cleanNote", "fixTyping", "lineShortcut", "editTable", "tableAt", "toggleWrap", "Lexicon", "Phrases", "WORD_LISTS", "typoFix", "predict", "cleanMarkdown", "insertInSection", "testReader", "DEFAULTS", "SYMBOLS"],
	obsidian: { requestUrl: async (r) => { requests.push(r); return answer(r); }, Notice: class { constructor(t) { notices.push(t); } hide() {} } },
});
const lines = (t) => t.split("\n");

/** A CodeMirror view just real enough for the edits: a text, a selection, and dispatch. */
function view(text, from = 0, to = from) {
	const v = {
		text, focus() {},
		get state() {
			const all = v.text.split("\n"), starts = all.reduce((a, l) => a.concat(a[a.length - 1] + l.length + 1), [0]);
			return { selection: { main: { from, to } }, doc: { lines: all.length, sliceString: (a, b) => v.text.slice(Math.max(0, a), b), line: (n) => ({ text: all[n - 1], from: starts[n - 1], to: starts[n - 1] + all[n - 1].length }) } };
		},
		dispatch({ changes }) { for (const x of [].concat(changes).sort((a, b) => b.from - a.from)) v.text = v.text.slice(0, x.from) + (x.insert || "") + v.text.slice(x.to ?? x.from); },
	};
	return v;
}

test("renumberLines: parts, sections and subsections in order; code, properties and plain headings left alone", () => {
	const note = lines("---\ntype: lecture\n---\n## V. A\n### 9. a\n#### 1. deep\n### 9. b\n## Plain\n## I. B\n### 4. c\n```\n## I. code\n```");
	assert.deepStrictEqual(c.renumberLines(note, "roman-decimal"), lines("---\ntype: lecture\n---\n## I. A\n### 1. a\n#### 1.1 deep\n### 2. b\n## Plain\n## II. B\n### 1. c\n```\n## I. code\n```"));
	assert.deepStrictEqual(c.renumberLines(["## 2026. Results"], "decimal"), ["## 2026. Results"]);
});

test("tidyMarkdown: spacing only, never inside code", () => {
	assert.strictEqual(c.tidyMarkdown("##Title  \n* one\n\n\n\ntext\n```\n* kept  \n```\n"), "## Title\n- one\n\ntext\n```\n* kept  \n```\n");
	assert.strictEqual(c.tidyMarkdown("#tag\n"), "#tag\n");
});

test("@ai lines: any case, indented, with a colon; not in code, not a word that starts with @ai", () => {
	const { text, instructions } = c.takeAiInstructions("a\n@ai add a table\n  @AI: shorter\n```\n@ai code\n```\n@airbus fleet\n@ai");
	assert.deepStrictEqual(instructions, ["add a table", "shorter"]);
	assert.strictEqual(text, "a\n```\n@ai code\n```\n@airbus fleet\n@ai");
});

/** Format note on `text`; the requests it made and the note after. */
async function format(text, mode, reply) {
	requests.length = 0;
	answer = () => ({ status: 200, json: { candidates: [{ content: { parts: [{ text: reply }] } }] } });
	const ed = { text, getValue: () => ed.text, lastLine: () => 0, getLine: () => "", replaceRange: (t) => { ed.text = t; } };
	await c.cleanNote({ settings: { ...c.DEFAULTS, apiKey: "test" } }, ed, mode);
	return { sent: requests.map((r) => JSON.parse(r.body)), after: ed.text };
}

test("Format note: the AI sees each @ai line where it stands, and none is left in the note", async () => {
	const { sent, after } = await format("---\ntype: lecture\n---\nfirst\n@ai add a table\nlast", "full", "first\n@ai add a table\n| t |\nlast");
	assert.strictEqual(sent[0].contents[0].parts[0].text, "first\n@ai add a table\nlast", "the instruction in place, no properties");
	assert.match(sent[0].systemInstruction.parts[0].text, /a line that starts with "@ai" is an instruction/);
	assert.strictEqual(after, "---\ntype: lecture\n---\nfirst\n| t |\nlast\n");
});

test("Tidy stays on the device unless an @ai line asks for the AI", async () => {
	assert.strictEqual((await format("a  \n```\n@ai in code\n```", "tidy", "x")).sent.length, 0);
	assert.strictEqual((await format("a\n  @AI: add a table", "tidy", "x")).sent.length, 1);
});

test("typing fixes and line-start shortcuts", () => {
	assert.deepStrictEqual(c.fixTyping("one,", "t"), { back: 0, insert: " t" });
	assert.deepStrictEqual(c.fixTyping("Done. next", " "), { back: 4, insert: "Next " });
	assert.deepStrictEqual(c.fixTyping("two ", " "), { back: 0, insert: "" });
	assert.strictEqual(c.fixTyping("f(a,", "b"), null);
	assert.strictEqual(c.fixTyping("$x, y,", "z"), null, "inside math");
	assert.deepStrictEqual(c.lineShortcut("def", ":"), { before: "> [!definition] ", after: "" });
	assert.deepStrictEqual(c.lineShortcut("  exo", ":", () => 2), { before: "  > [!exercise] Exercise 3", after: "\n  > " });
	assert.strictEqual(c.lineShortcut("word", ":"), null);
});

test("tables: rows and columns added and deleted, an escaped | stays in its cell", () => {
	const t = "| a | b |\n| --- | --- |\n| 1 \\| 2 | 3 |";
	const run = (op, row, col) => { const v = view(t), ok = c.editTable(v, c.tableAt(v.state.doc, 1), op, row, col); return ok && v.text; };
	assert.strictEqual(run("rowBelow", 1, 0), `${t}\n|  |  |`);
	assert.strictEqual(run("colRight", 0, 0), "| a |  | b |\n| --- | --- | --- |\n| 1 \\| 2 |  | 3 |");
	assert.strictEqual(run("delCol", 1, 1), "| a |\n| --- |\n| 1 \\| 2 |");
	assert.strictEqual(run("delRow", 1, 0), false, "the last row stays");
});

test("toggleWrap: marks go on and off, spaces stay outside", () => {
	const on = view("a word b", 1, 7); c.toggleWrap(on, "==");
	assert.strictEqual(on.text, "a ==word== b");
	const off = view("a ==word== b", 4, 8); c.toggleWrap(off, "==");
	assert.strictEqual(off.text, "a word b");
});

test("typo fixes: an obvious slip is fixed, a real or known word is not", () => {
	const lex = new c.Lexicon(c.WORD_LISTS);
	assert.strictEqual(c.typoFix("protocl", { lex, fr: 0 }), "protocol");
	assert.strictEqual(c.typoFix("Protocl", { lex, fr: 0 }), "Protocol");
	assert.strictEqual(c.typoFix("systeme", { lex, fr: 1 }), "système");
	for (const w of ["protocol", "système", "npm"]) assert.strictEqual(c.typoFix(w, { lex }), null, w);
	assert.strictEqual(c.typoFix("protocl", { lex, known: () => true }), null);
});

test("completion: the words of the course, nothing when unsure", () => {
	const m = new c.Phrases().add("Domain Name System. Domain Name System. Domain Name System. Domain Name System.");
	assert.strictEqual(c.predict([[m, 1]], "the Dom", { level: "more" }).insert, "Domain Name System");
	assert.strictEqual(c.predict([[m, 1]], "the xyz", { level: "more" }), null);
});

test("markdown read from a photo: no title, properties or unknown callout; put at the end of its section", () => {
	for (const nl of ["\n", "\r\n"]) assert.strictEqual(c.cleanMarkdown(["---", "a: 1", "---", "# Title", "> [!weird] x", "text"].join(nl), "").replace(/\r/g, ""), "> [!note] x\ntext");
	const r = c.insertInSection("## I. A\none\n## II. B\ntwo\n", "## 1. a", "new");
	assert.strictEqual(r.text, "## I. A\none\n\nnew\n\n## II. B\ntwo\n");
	assert.strictEqual(c.insertInSection("## I. A\none\n", "## Nowhere", "new").text, "## I. A\none\n\nnew\n");
});

test("Test button: the store build checks the text model only, the one Format note uses", async () => {
	requests.length = 0;
	answer = () => ({ status: 200, json: {} });
	await c.testReader({ ...c.DEFAULTS, groqKey: "test" }, "groq");
	assert.deepStrictEqual(requests.map((r) => JSON.parse(r.body).model), [c.DEFAULTS.groqModel]);
});

test("a symbol listed in two groups answers to the names of both", () => {
	const plugin = new c.Plugin();
	plugin.symbols = c.SYMBOLS;
	const list = plugin.symbolList(), words = (ch) => list.filter((x) => x.c === ch).map((x) => x.words);
	assert.strictEqual(new Set(list.map((x) => x.c)).size, list.length, "each once");
	for (const [ch, names] of [["×", ["cartesian", "multiply", "fois"]], ["⊥", ["bot", "perpendicular"]], ["Ω", ["Omega", "ohm"]]])
		for (const n of names) assert.ok(words(ch)[0].includes(n), `${ch} ${n}`);
});

test("settings: writes never overlap, the last value wins, a key in progress survives an outside change", async () => {
	const plugin = new c.Plugin(), disk = { data: {} };
	let busy = 0;
	const slow = async (f) => { assert.strictEqual(++busy, 1, "two writes at once"); await new Promise((r) => setTimeout(r, 2)); f(); busy--; };
	plugin.manifest = { dir: "p" };
	plugin.app = { vault: { adapter: { exists: async () => false, read: async () => disk.secrets, write: (_, t) => slow(() => { disk.secrets = t; }) } } };
	plugin.loadData = async () => disk.data;
	plugin.saveData = (d) => slow(() => { disk.data = structuredClone(d); });
	plugin.settings = { ...c.DEFAULTS };
	const all = [];
	for (const k of ["a", "ab", "abc"]) { plugin.settings.groqKey = k; all.push(plugin.save()); }
	await Promise.all(all);
	assert.strictEqual(JSON.parse(disk.secrets).groqKey, "abc");
	assert.ok(!("groqKey" in disk.data), "not in the synced file");
	plugin.settings.groqKey = "abcd";
	plugin.saveSoon();
	await plugin.onExternalSettingsChange();
	assert.strictEqual(plugin.settings.groqKey, "abcd");
	plugin.settings.groqKey = "";
	await plugin.save();
	await plugin.loadSettings();
	assert.strictEqual(plugin.settings.groqKey, "", "a cleared key stays cleared");
});

test("sync merge (vault build): both sides kept, Windows line ends do not double the lines", () => {
	const { mergeNotes } = new Function(`${fs.readFileSync(path.join(root, "sync.src.js"), "utf8")}\nreturn { mergeNotes };`)();
	const parse = (t) => Object.fromEntries(t.split("\n").map((l) => l.split(": "))), dump = (o) => Object.entries(o).map((e) => e.join(": ")).join("\n");
	const merge = (a, b) => mergeNotes(a, b, parse, dump);
	const phone = "---\ntype: lecture\n---\none\nfrom the phone\ntwo\n", pc = "---\ntype: lecture\n---\none\ntwo\nfrom the pc\n";
	const both = "---\ntype: lecture\n---\none\nfrom the phone\ntwo\nfrom the pc\n";
	assert.strictEqual(merge(phone, pc), both);
	assert.strictEqual(merge(phone, pc.replace(/\n/g, "\r\n")), both);
});
