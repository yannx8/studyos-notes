// Quick search must open when asked: `new QuickSearch(app).open()` is Obsidian's Modal.open, so the class must not
// override `open`. Run: node --test tools/test
const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");

class Modal {
	constructor(app) { this.app = app; this.opened = false; }
	open() { this.opened = true; }
	close() { this.closed = true; }
}
const stub = { Modal, Component: class {}, MarkdownRenderer: {}, setIcon() {} };
const src = fs.readFileSync(path.join(__dirname, "..", "..", "search.src.js"), "utf8");
const QuickSearch = new Function("require", "window", `${src}\nreturn QuickSearch;`)(() => stub, {});

test("Ctrl+Shift+K: the command's QuickSearch.open() reaches Modal.open", () => {
	const qs = new QuickSearch({});
	qs.open();
	assert.strictEqual(qs.opened, true, "QuickSearch.open() did not open the modal");
	assert.strictEqual(Object.hasOwn(QuickSearch.prototype, "open"), false, "QuickSearch must not define its own open()");
});

test("choosing a result closes the window and opens its note", () => {
	const opened = [];
	const app = { workspace: { getLeaf: (how) => ({ openFile: (f) => opened.push([how, f]) }) } };
	const qs = new QuickSearch(app);
	qs.target = (x) => x.file;
	qs.openResult({ x: { type: "lecture", file: "note.md" } }, true);
	assert.strictEqual(qs.closed, true);
	assert.deepStrictEqual(opened, [["tab", "note.md"]]);
});

/** Titles found for `q` in a vault of {path, fm (properties), text}, best first. */
async function find(notes, q, eol = "\n") {
	stub.prepareFuzzySearch = () => () => null;
	const files = notes.map((n) => ({ path: n.path, extension: "md", basename: n.path.split("/").pop().replace(/\.md$/, ""), note: n }));
	const qs = new QuickSearch({
		vault: { getMarkdownFiles: () => files, getFiles: () => files, cachedRead: async (f) => ["---", `type: ${(f.note.fm || {}).type || "note"}`, "secretprop: 1", "---", f.note.text || ""].join(eol) },
		metadataCache: { getFileCache: (f) => ({ frontmatter: f.note.fm }) },
		workspace: { getLastOpenFiles: () => [] },
	});
	qs.input = { value: q };
	qs.drawList = () => {};
	await qs.index();
	qs.run();
	return qs.results.map((r) => r.x.title);
}

const plain = [
	{ path: "Exercises.md", text: "Some work" }, { path: "Projet compilateur.md", text: "A parser" }, { path: "Chapter 3.md", text: "Trees" },
	{ path: "Diary.md", text: "The quiz went well, no success in td" }, { path: "Recipes.md", text: "Flour" },
];
const study = [
	{ path: "Information Systems.md", fm: { type: "course" } }, { path: "L1.md", fm: { type: "lecture", course_name: "Information Systems", title: "ERP" }, text: "What an ERP is" },
	{ path: "TD1.md", fm: { type: "material", kind: "Exercises", course_name: "Information Systems", title: "Sheet 1" } },
	{ path: "Loose.md", text: "Recursion is a function calling itself" }, { path: "Exercises to redo.md", text: "" }, { path: "Log.md", text: "did the exercises" },
];

test("Quick search: a word like exercises or projects finds plain notes", async () => {
	assert.deepStrictEqual(await find(plain, "exercises"), ["Exercises"]);
	assert.deepStrictEqual(await find(plain, "projects"), ["Projet compilateur"]);
	assert.deepStrictEqual(await find(plain, "chapter 3"), ["Chapter 3"]);
	assert.deepStrictEqual(await find(plain, "quiz"), ["Diary"], "in the text, when no title has it");
	assert.deepStrictEqual(await find(plain, "cc"), [], "not inside another word (success)");
});

test("Quick search: the kind asked for stays first, and text mentions do not add noise", async () => {
	assert.deepStrictEqual(await find(study, "exercises"), ["Sheet 1", "Exercises to redo"]);
});

test("Quick search: a course's initials do not hide the notes of other courses", async () => {
	assert.deepStrictEqual(await find(study, "is recursion"), ["Loose"]);
	assert.deepStrictEqual((await find(study, "is")).slice(0, 3).sort(), ["ERP", "Information Systems", "Sheet 1"], "the course first");
});

test("Quick search: properties are not searched as text, with Windows line ends too", async () => {
	for (const eol of ["\n", "\r\n"]) assert.deepStrictEqual(await find(plain, "secretprop", eol), []);
});

test("Quick search: the excerpt keeps capitals and accents, and deep text is found", async () => {
	const snippet = new Function("require", "window", `${src}\nreturn (raw, w) => QS_SNIPPET(raw, QS_NORM(raw).indexOf(w));`)(() => stub, {});
	assert.strictEqual(snippet("  L’Été\n\n à  Douala", "douala"), "L’Été à Douala");
	assert.match(snippet(`${"é ".repeat(200)}Théorème de Pythagore ${"x ".repeat(200)}`, "theoreme"), /^… ?(é )+Théorème de Pythagore .*…$/);
	assert.deepStrictEqual(await find([{ path: "Long.md", text: `${"word ".repeat(20000)} needle` }], "needle"), ["Long"]);
});
