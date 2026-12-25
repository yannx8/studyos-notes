// main.js (the store build) loaded in Node with stand-ins for Obsidian, CodeMirror and Electron.
const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "..", "..");
const main = fs.readFileSync(path.join(root, "main.js"), "utf8");

/**
 * The plugin class, or with `names` an object of those functions and classes from inside main.js.
 * obsidian / electron: what those modules offer in this test, over the stand-ins.
 */
function load({ names = [], obsidian = {}, electron = { shell: { trashItem: async () => {} } } } = {}) {
	const any = () => new Proxy(function () {}, { get: (t, k) => (k === "prototype" ? t.prototype : any()), apply: () => any(), construct: () => ({}) });
	const classes = { Plugin: class {}, Modal: class {}, PluginSettingTab: class {}, EditorSuggest: class {}, ...obsidian };
	const module = { exports: {} };
	const inside = new Function("require", "module", "exports", "window", "document", `${main}\nreturn { ${names.join(", ")} };`)(
		(name) => (name === "obsidian" ? new Proxy({}, { get: (_, k) => classes[k] || any() }) : name === "electron" ? electron : any()), module, module.exports, {}, {});
	return names.length ? { ...inside, Plugin: module.exports } : module.exports;
}

module.exports = { load, main, root };
