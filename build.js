// Rebuilds main.js (with words/en.txt and fr.txt inside, since a release ships only main.js).
//   node build.js          the store build: no filesystem access outside the vault, no eval, no StudyOS-vault bridge.
//   node build.js --vault  the full build for the StudyOS vault (Photos → notes, timetable import): dist-vault/main.js
// Code that only the vault needs sits between "// @vault-start" and "// @vault-end" (or on a line ending "// @vault-line").
const fs = require("fs");
const vault = process.argv.includes("--vault");
const read = (f) => fs.readFileSync(`${__dirname}/${f}`, "utf8");
const strip = (src) => {
	if (vault) return src.replace(/^[ \t]*\/\/ @vault-(start|end)\r?\n/gm, "").replace(/ \/\/ @vault-line/g, "");
	return src.replace(/^[ \t]*\/\/ @vault-start[\s\S]*?^[ \t]*\/\/ @vault-end\r?\n/gm, "").split("\n").filter((l) => !l.includes("// @vault-line")).join("\n");
};
const words = `const WORD_LISTS = ${JSON.stringify({ en: read("words/en.txt"), fr: read("words/fr.txt") })};`;
// The lists have their own licence and main.js ships alone, so it carries their attribution.
const notice = `/*! StudyOS Notes. Required Notice: Copyright (c) 2026 Y-Labs (https://github.com/yannx8/studyos-notes)
 * Licensed under the PolyForm Noncommercial License 1.0.0: https://polyformproject.org/licenses/noncommercial/1.0.0
 * Except WORD_LISTS below: words from FrequencyWords by Hermit Dave (https://github.com/hermitdave/FrequencyWords), counted in
 * OpenSubtitles 2018 (http://opus.nlpl.eu/OpenSubtitles2018.php), under CC BY-SA 4.0: https://creativecommons.org/licenses/by-sa/4.0/
 * Changed: lowercase letter-only words of two letters or more; bare spellings far rarer than an accented one dropped. */`;
const sym = read("symbols.js").replace("module.exports =", "const SYMBOLS =");
const parts = [strip(read("notes.src.js")), strip(read("photos.src.js")), vault ? "" : read("photos.store.js"), vault ? strip(read("sync.src.js")) : "", strip(read("search.src.js"))];
const out = vault ? `${__dirname}/dist-vault` : __dirname;
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(`${out}/main.js`, `// Built from symbols.js + notes.src.js + photos.src.js + ${vault ? "sync.src.js" : "photos.store.js"} + search.src.js (run: node build.js${vault ? " --vault" : ""})\n${notice}\n${words}\n${sym}\n${parts.join("\n")}`);
