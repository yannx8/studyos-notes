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
