// Rebuilds words/en.txt and words/fr.txt from FrequencyWords (https://github.com/hermitdave/FrequencyWords, CC BY-SA 4.0).
//   node tools/build-word-lists.js <dir>    <dir>: its content/2018 folder, with en/en_50k.txt and fr/fr_50k.txt
// Kept: words of two letters or more, lowercase letters only (no digit, apostrophe or hyphen), in the same order with the
// same counts. Dropped: a bare spelling at least 10 times rarer than an accented one ("etre", when "être" is the word).
const fs = require("fs"), path = require("path");
const dir = process.argv[2];
if (!dir) { console.error("usage: node tools/build-word-lists.js <FrequencyWords/content/2018>"); process.exit(1); }
const RARER = 10;
const bare = (w) => w.normalize("NFD").replace(/\p{M}/gu, "");
for (const lang of ["en", "fr"]) {
	const words = fs.readFileSync(path.join(dir, lang, `${lang}_50k.txt`), "utf8").split(/\r?\n/).map((l) => l.split(" ")).filter(([w]) => /^\p{Ll}{2,}$/u.test(w));
	const accented = new Map(); // bare spelling → count of its most common accented one
	for (const [w, n] of words) if (bare(w) !== w) accented.set(bare(w), Math.max(accented.get(bare(w)) || 0, Number(n)));
	const kept = words.filter(([w, n]) => (accented.get(w) || 0) < RARER * Number(n));
	fs.writeFileSync(path.join(__dirname, "..", "words", `${lang}.txt`), kept.map((x) => x.join(" ")).join("\n") + "\n");
	console.log(`${lang}: ${kept.length} words`);
}
