// The store build must not rewrite or trash a user's files unasked. Run: node --test tools/test
const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");

const main = fs.readFileSync(path.join(__dirname, "..", "..", "main.js"), "utf8");

/** main.js loaded with stand-ins for Obsidian, CodeMirror and Electron: returns the plugin class. */
function loadPlugin() {
	const any = () => new Proxy(function () {}, { get: (t, k) => (k === "prototype" ? t.prototype : any()), apply: () => any(), construct: () => ({}) });
	const obsidian = new Proxy({}, { get: (_, k) => ({ Plugin: class {}, Modal: class {}, PluginSettingTab: class {}, EditorSuggest: class {} })[k] || any() });
	const module = { exports: {} };
	new Function("require", "module", "exports", "window", "document", main)(
		(name) => (name === "obsidian" ? obsidian : name === "electron" ? { shell: { trashItem: async () => {} } } : any()), module, module.exports, {}, {});
	return module.exports;
}

/** Drops one file from disk on a plugin holding `saved` settings; true if it starts watching for the copy. */
async function watchesDrop(saved) {
	const plugin = new (loadPlugin())();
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

test("no sync conflict merge and no side panel folding in the store build", () => {
	for (const gone of ["class SyncGuard", "mergeNotes(", "sync-conflict", "leftSplit.collapse", "00 System/Logs/Sync merges"])
		assert.ok(!main.includes(gone), gone);
});

test("the store build only talks to Gemini and Groq, and the source has no Hivi left", () => {
	for (const gone of ["anthropic", "claude-opus", "claude-sonnet"]) assert.ok(!main.toLowerCase().includes(gone + (gone === "anthropic" ? ".com" : "")), gone);
	const root = path.join(__dirname, "..", "..");
	for (const f of ["notes.src.js", "photos.src.js", "photos.store.js", "search.src.js", "README.md", "build.js"])
		assert.doesNotMatch(fs.readFileSync(path.join(root, f), "utf8"), /hivi|telegram-inbox|on Telegram/i, f);
	const hosts = new Set([...main.matchAll(/https:\/\/([a-z0-9.-]*(?:api|googleapis)[a-z0-9.-]*)/g)].map((m) => m[1]));
	assert.deepStrictEqual([...hosts].sort(), ["api.groq.com", "generativelanguage.googleapis.com"]);
});

test("the README names the version in the manifest and lists what it changed", () => {
	const root = path.join(__dirname, "..", "..");
	const { version } = JSON.parse(fs.readFileSync(path.join(root, "manifest.json"), "utf8"));
	const readme = fs.readFileSync(path.join(root, "README.md"), "utf8");
	assert.ok(readme.includes(`**Current version: ${version}**`), "Current version line");
	assert.ok(readme.includes(`- **${version}** (`), "What's new entry");
});
