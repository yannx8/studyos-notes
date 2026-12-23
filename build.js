// Rebuilds main.js (with words/en.txt and fr.txt inside, since a release ships only main.js).
//   node build.js          the store build: no filesystem access outside the vault, no eval, no StudyOS-vault bridge.
//   node build.js --vault  the full build for the StudyOS vault (Photos → notes, Hivi, timetable import): dist-vault/main.js
// Code that only the vault needs sits between "// @vault-start" and "// @vault-end" (or on a line ending "// @vault-line").
const fs = require("fs");
const vault = process.argv.includes("--vault");
const read = (f) => fs.readFileSync(`${__dirname}/${f}`, "utf8");
const strip = (src) => {
	if (vault) return src.replace(/^[ \t]*\/\/ @vault-(start|end)\r?\n/gm, "").replace(/ \/\/ @vault-line/g, "");
	return src.replace(/^[ \t]*\/\/ @vault-start[\s\S]*?^[ \t]*\/\/ @vault-end\r?\n/gm, "").split("\n").filter((l) => !l.includes("// @vault-line")).join("\n");
};
const words = `const WORD_LISTS = ${JSON.stringify({ en: read("words/en.txt"), fr: read("words/fr.txt") })};`;
const sym = read("symbols.js").replace("module.exports =", "const SYMBOLS =");
const parts = [strip(read("notes.src.js")), strip(read("photos.src.js")), vault ? "" : read("photos.store.js"), vault ? strip(read("sync.src.js")) : "", strip(read("search.src.js"))];
const out = vault ? `${__dirname}/dist-vault` : __dirname;
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(`${out}/main.js`, `// Built from symbols.js + notes.src.js + photos.src.js + sync.src.js + search.src.js (run: node build.js${vault ? " --vault" : ""})\n${words}\n${sym}\n${parts.join("\n")}`);
