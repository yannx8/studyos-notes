// The store build must not rewrite or trash a user's files unasked. Run: node --test tools/test
const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const { load, main, root } = require("./load.js");

/** Drops one file from disk on a plugin holding `saved` settings; true if it starts watching for the copy. */
async function watchesDrop(saved) {
	const plugin = new (load())();
	let watching = false;
	plugin.app = { vault: { adapter: { basePath: "/vault", exists: async () => false }, on: () => { watching = true; return {}; }, offref() {} } };
	plugin.manifest = { dir: ".obsidian/plugins/studyos-notes" };
	plugin.loadData = async () => saved;
	await plugin.loadSettings();
	const real = global.setTimeout;
	global.setTimeout = () => 0;
	try { plugin.moveOriginals({ files: [{ name: "slides.pdf", size: 1, path: "/home/me/slides.pdf" }] }); }
	finally { global.setTimeout = real; }
	return watching;
}

test("dropped files keep their original unless the user turns it on", async () => {
	assert.strictEqual(await watchesDrop(null), false, "new user");
	assert.strictEqual(await watchesDrop({ moveDropped: true }), false, "settings saved by 1.1.4, where on was the default");
	assert.strictEqual(await watchesDrop({ moveDropped: false }), false, "turned off in 1.1.4");
	assert.strictEqual(await watchesDrop({ trashDropped: true }), true, "turned on");
});

/**
 * Drops `files` ({path, bytes}) on a plugin with the setting on, then has Obsidian create `created` ({name, bytes}) in the
 * vault all at once; the paths sent to the Recycle Bin.
 */
async function trashed(files, created, basePath = "/home/me/vault") {
	const bin = [], events = [], buf = (t) => new TextEncoder().encode(t).buffer;
	const plugin = new (load({ electron: { shell: { trashItem: async (p) => { bin.push(p); } } } }))();
	plugin.settings = { trashDropped: true };
	plugin.app = { vault: { adapter: { basePath }, on: (_, f) => { events.push(f); return {}; }, offref() {}, readBinary: async (f) => buf(f.bytes) } };
	const real = global.setTimeout;
	global.setTimeout = () => 0;
	try { plugin.moveOriginals({ files: files.map((f) => ({ name: f.path.split(/[\\/]/).pop(), path: f.path, size: f.bytes.length, arrayBuffer: async () => buf(f.bytes) })) }); }
	finally { global.setTimeout = real; }
	for (const f of events) await Promise.all(created.map((c) => f({ ...c, extension: c.name.split(".").pop() })));
	return bin;
}

test("Move dropped files: only an original whose bytes are in the vault goes to the Recycle Bin", async () => {
	const pdf = (path, bytes) => ({ path, bytes });
	assert.deepStrictEqual(await trashed([pdf("/home/me/a.pdf", "same")], [{ name: "a 1.pdf", bytes: "same" }]), ["/home/me/a.pdf"], "renamed copy");
	assert.deepStrictEqual(await trashed([pdf("/home/me/a.pdf", "AAAA")], [{ name: "synced.pdf", bytes: "BBBB" }]), [], "another file of the same type and size");
	assert.deepStrictEqual(await trashed([pdf("/home/me/a.pdf", "same")], [{ name: "a.pdf", bytes: "same" }, { name: "b.pdf", bytes: "same" }]), ["/home/me/a.pdf"], "two copies at once: one trash");
	assert.deepStrictEqual((await trashed([pdf("/home/me/a.pdf", "one"), pdf("/home/me/b.pdf", "three")], [{ name: "b.pdf", bytes: "three" }, { name: "a.pdf", bytes: "one" }])).sort(), ["/home/me/a.pdf", "/home/me/b.pdf"], "two files");
});

test("Move dropped files: a file dragged from the vault stays, one from a folder with a similar name does not", async () => {
	const drop = (path, base) => trashed([{ path, bytes: "x" }], [{ name: "a.pdf", bytes: "x" }], base);
	assert.deepStrictEqual(await drop("/home/me/vault/a.pdf"), []);
	assert.deepStrictEqual(await drop("C:\\Users\\Me\\Vault\\a.pdf", "c:\\users\\me\\vault"), []);
	assert.deepStrictEqual(await drop("/home/me/vault-backup/a.pdf"), ["/home/me/vault-backup/a.pdf"]);
});

test("no sync conflict merge and no side panel folding in the store build", () => {
	for (const gone of ["class SyncGuard", "mergeNotes(", "sync-conflict", "leftSplit.collapse", "00 System/Logs/Sync merges"])
		assert.ok(!main.includes(gone), gone);
});

test("the store build only talks to Gemini and Groq, and the source has no Hivi left", () => {
	for (const gone of ["anthropic", "claude-opus", "claude-sonnet"]) assert.ok(!main.toLowerCase().includes(gone + (gone === "anthropic" ? ".com" : "")), gone);
	for (const f of ["notes.src.js", "photos.src.js", "photos.store.js", "search.src.js", "README.md", "build.js"])
		assert.doesNotMatch(fs.readFileSync(path.join(root, f), "utf8"), /hivi|telegram-inbox|on Telegram/i, f);
	const hosts = new Set([...main.matchAll(/https:\/\/([a-z0-9.-]*(?:api|googleapis)[a-z0-9.-]*)/g)].map((m) => m[1]));
	assert.deepStrictEqual([...hosts].sort(), ["api.groq.com", "generativelanguage.googleapis.com"]);
});

test("no regex lookbehind: a syntax error on iOS before 16.4, where the plugin would not load", () => {
	assert.doesNotMatch(main, /\(\?<[!=]/);
});

test("main.js carries the attribution of the word lists, which ship inside it", () => {
	const head = main.slice(0, main.indexOf("const WORD_LISTS"));
	for (const t of ["Hermit Dave", "https://creativecommons.org/licenses/by-sa/4.0/", "Changed:", "Required Notice:"]) assert.ok(head.includes(t), t);
});

test("styles.css leaves tables and highlights outside class notes to the user's theme", () => {
	const css = fs.readFileSync(path.join(root, "styles.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
	assert.doesNotMatch(css, /var\(--p-white\)/, "--p-white exists only in the StudyOS theme: it needs a fallback");
	for (const [, selectors] of css.matchAll(/([^{}]+)\{/g))
		for (const sel of selectors.split(","))
			if (/(^|\s)(table|th|td|tr|mark|body)\b|cm-highlight/.test(sel)) assert.match(sel, /\.sn-styled/, sel.trim());
});

test("the README names the version in the manifest and lists what it changed", () => {
	const { version } = JSON.parse(fs.readFileSync(path.join(root, "manifest.json"), "utf8"));
	const readme = fs.readFileSync(path.join(root, "README.md"), "utf8");
	assert.ok(readme.includes(`**Current version: ${version}**`), "Current version line");
	assert.ok(readme.includes(`- **${version}** (`), "What's new entry");
});
