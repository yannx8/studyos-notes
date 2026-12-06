// Rebuilds main.js (with words/en.txt and fr.txt inside, since a release ships only main.js) from symbols.js, notes.src.js, photos.src.js, sync.src.js and search.src.js (Obsidian loads one file).
const fs = require("fs");
const read = (f) => fs.readFileSync(`${__dirname}/${f}`, "utf8");
const words = `const WORD_LISTS = ${JSON.stringify({ en: read("words/en.txt"), fr: read("words/fr.txt") })};`;
const sym = read("symbols.js").replace("module.exports =", "const SYMBOLS =");
fs.writeFileSync(`${__dirname}/main.js`, `// Built from symbols.js + notes.src.js + photos.src.js + sync.src.js + search.src.js (run: node build.js)\n${words}\n${sym}\n${read("notes.src.js")}\n${read("photos.src.js")}\n${read("sync.src.js")}\n${read("search.src.js")}`);
