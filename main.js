// Built from symbols.js + notes.src.js + photos.src.js + sync.src.js + search.src.js (run: node build.js)
// [character, "name aliases…"]: \name in a note suggests the character. Names in English (with common alternatives).
const SYMBOLS = [
	["Greek", [
		["α", "alpha"], ["β", "beta"], ["γ", "gamma"], ["δ", "delta"], ["ε", "epsilon empty-word"], ["ϵ", "varepsilon epsilon2"], ["ζ", "zeta"], ["η", "eta"],
		["θ", "theta"], ["ϑ", "vartheta"], ["ι", "iota"], ["κ", "kappa"], ["λ", "lambda"], ["μ", "mu micro"], ["ν", "nu"], ["ξ", "xi"], ["ο", "omicron"],
		["π", "pi"], ["ρ", "rho"], ["σ", "sigma"], ["ς", "varsigma"], ["τ", "tau"], ["υ", "upsilon"], ["φ", "phi"], ["ϕ", "varphi"], ["χ", "chi"], ["ψ", "psi"], ["ω", "omega"],
		["Α", "Alpha"], ["Β", "Beta"], ["Γ", "Gamma"], ["Δ", "Delta"], ["Ε", "Epsilon"], ["Ζ", "Zeta"], ["Η", "Eta"], ["Θ", "Theta"], ["Ι", "Iota"], ["Κ", "Kappa"],
		["Λ", "Lambda"], ["Μ", "Mu"], ["Ν", "Nu"], ["Ξ", "Xi"], ["Ο", "Omicron"], ["Π", "Pi product"], ["Ρ", "Rho"], ["Σ", "Sigma alphabet"], ["Τ", "Tau"], ["Υ", "Upsilon"],
		["Φ", "Phi"], ["Χ", "Chi"], ["Ψ", "Psi"], ["Ω", "Omega ohm"],
	]],
	["Arrows", [
		["→", "to right arrow rightarrow transition"], ["←", "left arrow leftarrow gets"], ["↑", "up arrow uparrow"], ["↓", "down arrow downarrow"],
		["↔", "leftright both arrow"], ["⇒", "implies Rightarrow then derives"], ["⇐", "impliedby Leftarrow"], ["⇔", "iff equivalent Leftrightarrow"],
		["⟶", "longrightarrow long arrow"], ["⟹", "Longrightarrow long implies"], ["↦", "mapsto maps"], ["↗", "nearrow increases"], ["↘", "searrow decreases"],
		["⇄", "rightleftarrows exchange"], ["⇌", "equilibrium rightleftharpoons"], ["↺", "loop cycle circlearrow"], ["↪", "hookrightarrow injection"], ["↠", "twoheadrightarrow surjection"],
		["⇑", "Uparrow"], ["⇓", "Downarrow"], ["⤳", "leadsto"],
	]],
	["Logic", [
		["∀", "forall for all every quantifier"], ["∃", "exists there is quantifier"], ["∃!", "exists-unique unique"], ["∄", "nexists no"], ["¬", "not neg lnot negation"], ["∧", "and wedge land conjunction"], ["∨", "or vee lor disjunction"],
		["⊕", "xor oplus exclusive-or"], ["⊻", "veebar xor exclusive-or exclusive-disjunction"], ["⊤", "top true"], ["⊥", "bot false perp bottom"], ["⊢", "vdash turnstile proves yields"], ["⊬", "nvdash not-proves"], ["⊣", "dashv"], ["⊨", "models vDash entails"], ["⊭", "nmodels not-entails"],
		["∴", "therefore"], ["∵", "because since"], ["≡", "equiv identical congruent logically-equivalent"], ["≢", "nequiv not-equivalent"], ["⇏", "nimplies not-implies"], ["↮", "niff not-iff"], ["⊼", "nand"], ["⊽", "nor"], ["□", "box square necessarily qed"], ["◇", "diamond possibly"], ["∎", "qed end-of-proof"],
		["̅", "bar overline negation-bar complement-bar"],
	]],
	["Sets", [
		["∈", "in element belongs"], ["∉", "notin not-in"], ["∋", "ni contains owns"], ["⊂", "subset"], ["⊃", "supset"], ["⊆", "subseteq"], ["⊇", "supseteq"],
		["⊄", "nsubset not-subset"], ["⊊", "subsetneq proper-subset"], ["∪", "cup union"], ["∩", "cap intersection inter"], ["∖", "setminus minus difference"], ["∅", "emptyset empty null-set varnothing"],
		["ℕ", "N naturals natural"], ["ℤ", "Z integers"], ["ℚ", "Q rationals"], ["ℝ", "R reals real"], ["ℂ", "C complex"], ["℘", "powerset wp"], ["⋃", "bigcup big-union"], ["⋂", "bigcap big-intersection"],
		["×", "times cartesian product cross"], ["∁", "complement"], ["ℵ", "aleph"],
		["⊈", "nsubseteq not-subseteq"], ["⊉", "nsupseteq"], ["⊋", "supsetneq proper-superset"], ["⊖", "symdiff symmetric-difference ominus"], ["⊎", "uplus disjoint-union multiset"], ["ℙ", "P primes probability"], ["⊓", "sqcap meet"], ["⊔", "sqcup join"],
	]],
	["Relations", [
		["≤", "le leq less-equal"], ["≥", "ge geq greater-equal"], ["≠", "ne neq not-equal different"], ["≈", "approx about"], ["≅", "cong isomorphic"], ["∼", "sim similar tilde"],
		["≃", "simeq"], ["∝", "propto proportional"], ["≪", "ll much-less"], ["≫", "gg much-greater"], ["≺", "prec precedes"], ["≻", "succ succeeds"], ["≐", "doteq"],
		["≔", "coloneq define assign"], ["≜", "triangleq defined-as"], ["∣", "mid divides such-that"], ["∤", "nmid not-divides"], ["∥", "parallel"], ["⊥", "perp perpendicular orthogonal"],
		["⪯", "preceq"], ["≮", "nless"], ["≯", "ngtr"],
	]],
	["Operators", [
		["±", "pm plus-minus"], ["∓", "mp minus-plus"], ["×", "times multiply"], ["÷", "div divide"], ["·", "cdot dot middot"], ["∘", "circ compose"], ["∗", "ast star kleene"],
		["√", "sqrt root"], ["∛", "cbrt cube-root"], ["∑", "sum"], ["∏", "prod product"], ["∐", "coprod"], ["∫", "int integral"], ["∬", "iint double-integral"], ["∮", "oint contour"],
		["∂", "partial derivative"], ["∇", "nabla gradient del"], ["∞", "infty infinity"], ["′", "prime"], ["″", "dprime second"], ["‰", "permille"], ["⌊", "lfloor floor"], ["⌋", "rfloor"],
		["⌈", "lceil ceil"], ["⌉", "rceil"], ["‖", "norm Vert"], ["⊗", "otimes tensor"], ["⊙", "odot"], ["∆", "increment change"], ["⟨", "langle left-angle"], ["⟩", "rangle right-angle"],
		["∠", "angle"], ["°", "degree deg"], ["%", "percent"], ["!", "factorial"],
	]],
	["Superscript and subscript", [
		["⁰", "sup0 ^0"], ["¹", "sup1 ^1"], ["²", "sup2 squared ^2"], ["³", "sup3 cubed ^3"], ["⁴", "sup4"], ["⁵", "sup5"], ["⁶", "sup6"], ["⁷", "sup7"], ["⁸", "sup8"], ["⁹", "sup9"],
		["⁺", "sup+ supplus"], ["⁻", "sup- supminus inverse"], ["⁼", "sup="], ["⁽", "sup("], ["⁾", "sup)"], ["ⁿ", "supn ^n"], ["ⁱ", "supi"], ["ᵏ", "supk"], ["ˣ", "supx"], ["ᵀ", "supT transpose"], ["*", "supstar kleene-star"],
		["₀", "sub0 _0"], ["₁", "sub1 _1"], ["₂", "sub2 _2"], ["₃", "sub3"], ["₄", "sub4"], ["₅", "sub5"], ["₆", "sub6"], ["₇", "sub7"], ["₈", "sub8"], ["₉", "sub9"],
		["₊", "sub+"], ["₋", "sub-"], ["ₙ", "subn"], ["ᵢ", "subi"], ["ⱼ", "subj"], ["ₖ", "subk"], ["ₓ", "subx"], ["ₘ", "subm"],
	]],
	["Fractions", [["½", "half 1/2"], ["⅓", "third 1/3"], ["⅔", "two-thirds 2/3"], ["¼", "quarter 1/4"], ["¾", "three-quarters 3/4"], ["⅕", "fifth 1/5"], ["⅛", "eighth 1/8"]]],
	["Shapes and marks", [
		["•", "bullet"], ["◦", "circle-bullet"], ["…", "dots ellipsis ldots"], ["⋯", "cdots"], ["⋮", "vdots"], ["⋱", "ddots"], ["—", "emdash dash"], ["–", "endash range"],
		["✓", "check yes tick ok"], ["✗", "cross no wrong"], ["★", "star important"], ["☐", "checkbox todo"], ["☑", "checked done"], ["△", "triangle"], ["▲", "triangle-filled"],
		["○", "circle"], ["●", "dot-filled"], ["■", "square-filled"], ["◆", "diamond-filled"], ["♦", "lozenge"], ["⚠", "warning caution"], ["❗", "exclamation"], ["❓", "question"],
		["§", "section"], ["¶", "paragraph pilcrow"], ["†", "dagger"], ["‡", "ddagger"], ["©", "copyright"], ["®", "registered"], ["™", "trademark tm"],
	]],
	["Units and money", [
		["€", "euro"], ["£", "pound"], ["$", "dollar"], ["¥", "yen"], ["₣", "franc fcfa"], ["℃", "celsius"], ["℉", "fahrenheit"], ["µ", "micro mu-unit"], ["Ω", "ohm"], ["Å", "angstrom"], ["ℏ", "hbar planck"],
	]],
];

// StudyOS Notes: fast class notes.
//   /      insert a block (definition, exercise, table, drawing…)
//   \name  insert a symbol (\sigma → σ, \in → ∈); \ alone: the ones of this note, your recent ones, the likely ones
//   ## + space   a numbered part; ### a section, #### a subsection… (I. / 1. / 1.1 / 1.1.1, style in settings). Numbers stay in order.
//   hover a table  a bar adds or removes rows and columns
//   -> => <= >= != <->   become → ⇒ ≤ ≥ ≠ ↔ (Ctrl+Z gives the plain text back); x^2 → x², q_0 → q₀, x^{n+1} → xⁿ⁺¹, a_{word} → a<sub>word</sub>
//   select text  a small bar: bold, highlight, italic, strike, code, scripts and singleton sets
const { Plugin, EditorSuggest, Modal, Notice, PluginSettingTab, Setting, setIcon, editorInfoField, requestUrl, arrayBufferToBase64, MarkdownRenderer, parseYaml, stringifyYaml, loadPdfJs } = require("obsidian");
const { EditorView, ViewPlugin, keymap, showTooltip, Decoration, WidgetType } = require("@codemirror/view");
const { StateField, StateEffect, Prec } = require("@codemirror/state");
const { syntaxTree } = require("@codemirror/language");
const { isolateHistory } = require("@codemirror/commands");

// AI keys are this device's: kept in secrets.local.json beside data.json, which Git and Syncthing leave alone
// (.gitignore, and the .stignore rule this plugin adds), while data.json (preferences) syncs. A key found in
// data.json (older versions put it there) is copied here and left in place, so a device that has not opened
// Obsidian yet does not lose it; Settings › "Keep the keys on each device only" removes them from data.json.
const SECRET_FIELDS = ["apiKey", "groqKey"];
const SECRETS_FILE = "secrets.local.json";
const STIGNORE_RULE = ".obsidian/plugins/studyos-notes/secrets.local.json";
/** Settings as used: preferences from data.json, keys from this device (else, until migrated, from data.json). */
const mergeSecrets = (data, local) => {
	const out = { ...data };
	for (const k of SECRET_FIELDS) if (local && local[k]) out[k] = local[k];
	return out;
};
/** What goes where on save: keys to this device; data.json keeps a key only while it still holds one (legacy) and the student has not chosen device-only keys. */
const splitSecrets = (settings, dataOnDisk) => {
	const data = { ...settings }, local = {};
	for (const k of SECRET_FIELDS) {
		local[k] = settings[k] || "";
		if (settings.keysDeviceOnly || !(dataOnDisk && dataOnDisk[k])) delete data[k];
	}
	return { data, local };
};
const DEFAULTS = { moveDropped: true, arrows: true, scripts: true, numbering: true, shortcuts: true, fixes: true, ghost: true, phrases: true, sensitivity: "more", courseWords: true, autocorrect: true, toolbar: true, style: "roman-decimal", provider: "claude", apiKey: "", photoModel: "claude-opus-5-5", geminiModel: "gemini-4-hydrogen", geminiFallbacks: "gemini-3.8-flash, gemini-flash-latest", formatEffort: "high", photoEffort: "low", groqKey: "", groqModel: "openai/gpt-oss-120b", groqVisionModel: "qwen/qwen3.8-27b", groqFallbacks: "openai/gpt-oss-20b" };

// ---------- helpers ----------

/** Inside code, math or the properties: no shortcut there (math keeps its LaTeX). */
function inCode(state, pos) {
	for (let n = syntaxTree(state).resolveInner(pos, -1); n; n = n.parent) if (/code|math|frontmatter/i.test(n.name)) return true;
	return false;
}

const ROMAN = [[1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"], [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]];
const roman = (n) => ROMAN.reduce((s, [v, r]) => { while (n >= v) { s += r; n -= v; } return s; }, "");
const letter = (n) => String.fromCharCode(96 + Math.min(Math.max(n, 1), 26));
const lroman = (n) => roman(Math.max(n, 1)).toLowerCase();

// Numbering styles. c = counters of ## … ######, L = level (0 for ##). Settings > StudyOS Notes picks one.
const STYLES = {
	"roman-decimal": { label: "I. · 1. · 1.1 · 1.1.1", fmt: (c, L) => (L === 0 ? `${roman(c[0])}.` : L === 1 ? `${c[1]}.` : c.slice(1, L + 1).join(".")) },
	decimal: { label: "1. · 1.1 · 1.1.1 · 1.1.1.1", fmt: (c, L) => (L === 0 ? `${c[0]}.` : c.slice(0, L + 1).join(".")) },
	"roman-letter": { label: "I. · 1. · 1.a · 1.a.i", fmt: (c, L) => [`${roman(c[0])}.`, `${c[1]}.`, `${c[1]}.${letter(c[2])}`, `${c[1]}.${letter(c[2])}.${lroman(c[3])}`, `${c[1]}.${letter(c[2])}.${lroman(c[3])}.${c[4]}`][L] },
	classic: { label: "I. · 1. · a) · i)", fmt: (c, L) => [`${roman(c[0])}.`, `${c[1]}.`, `${letter(c[2])})`, `${lroman(c[3])})`, `${c[4]})`][L] },
};
let STYLE = "roman-decimal";
const setStyle = (s) => { STYLE = STYLES[s] ? s : "roman-decimal"; };

// A heading counts as numbered when it starts with a number of any style: I.  1.  1.2  1.2.3  1.a  a)  ii)
// Up to two digits and Roman numerals up to XXXIX, so "## 2026. Results" or "## CD. players" keep their text.
const NUMBERED = /^(#{2,6}[ \t]+)(\d{1,2}(?:\.(?:\d{1,2}|[a-z]{1,4}))+\.?|\d{1,2}\.|X{0,3}(?:IX|IV|V?I{0,3})\.|[a-z]{1,4}\))(?=[ \t]|$)/;

/** Numbered headings in order, in the chosen style (I. / 1. / 1.1 / 1.1.1 …).
 * A heading without a number is left alone (and starts a new count below it). */
function renumberLines(lines, style) {
	const fmt = STYLES[style || STYLE].fmt;
	const out = lines.slice();
	const count = [0, 0, 0, 0, 0];
	let fence = false, front = lines[0] === "---";
	for (let i = 0; i < lines.length; i++) {
		const l = lines[i];
		if (front) { if (i > 0 && l === "---") front = false; continue; }
		if (/^\s*(```|~~~)/.test(l)) { fence = !fence; continue; }
		if (fence) continue;
		const h = /^(#{1,6})[ \t]/.exec(l);
		if (!h) continue;
		const level = h[1].length - 2; // ## = 0 … ###### = 4
		if (level < 0) { count.fill(0); continue; }
		for (let k = level + 1; k < 5; k++) count[k] = 0;
		const m = NUMBERED.exec(l);
		if (!m || m[2] === ".") continue;
		// A skipped level (#### right under ##) counts as its first one, never as 0.
		for (let k = 0; k < level; k++) if (!count[k]) count[k] = 1;
		count[level]++;
		out[i] = m[1] + fmt(count, level) + l.slice(m[0].length);
	}
	return out;
}

/** The changes that put every numbered heading of the view back in order (one undo step with the edit that called it). */
function renumberChanges(doc, lines) {
	const fixed = renumberLines(lines);
	const changes = [];
	for (let i = 0; i < lines.length; i++) if (fixed[i] !== lines[i]) { const l = doc.line(i + 1); changes.push({ from: l.from, to: l.to, insert: fixed[i] }); }
	return changes;
}

function renumberEditor(editor) {
	const view = editor.cm;
	const lines = view.state.doc.toString().split("\n");
	const changes = renumberChanges(view.state.doc, lines);
	if (changes.length) view.dispatch({ changes });
	return changes.length;
}

/** Puts a block at the cursor: on its own line, after a blank line when the line above has text. Cursor between before and after. */
function put(editor, pos, before, after = "") {
	let text = editor.getLine(pos.line);
	// A line of spaces only (inside a list): the block takes its indent instead of leaving the spaces behind.
	const indentOnly = /^[ \t]+$/.test(text) ? text : "";
	if (indentOnly) {
		editor.replaceRange("", { line: pos.line, ch: 0 }, { line: pos.line, ch: text.length });
		pos = { line: pos.line, ch: 0 };
		text = "";
	}
	const left = indentOnly || text.slice(0, pos.ch);
	const quote = /^\s*(>\s*)*$/.test(left) ? left : null; // empty line, or an empty line inside a callout
	let at = pos, lead = "";
	const block = /^(>|\$\$|```|\||#)/.test(before);
	if (quote === null) { at = { line: pos.line, ch: text.length }; lead = block ? "\n\n" : "\n"; }
	else if (block && !quote.includes(">") && pos.line > 0 && editor.getLine(pos.line - 1).trim() && !/^\s*[-*+]\s|^\s*\d+[.)]\s/.test(before)) lead = "\n";
	// Smart indent: in a list item or indented line, every line of the block lines up
	// with that content so it stays nested (headings stay at the margin).
	const li = /^(\s*)(?:(?:[-*+]|\d+[.)])\s+(?:\[.\]\s+)?)?/.exec(text)[0];
	const pad = /^#/.test(before) ? "" : quote !== null ? left : li.replace(/\S/g, " ");
	const ind = (t) => t.replace(/\n/g, "\n" + pad);
	if (quote === null || indentOnly) before = pad + before;
	before = ind(before); after = ind(after);
	const start = editor.posToOffset(at);
	editor.replaceRange(lead + before + after, at);
	editor.setCursor(editor.offsetToPos(start + lead.length + before.length));
}

function folderOf(file, sub) {
	const root = file.parent && file.parent.name === "Lectures" ? file.parent.parent : file.parent;
	return `${root && root.path !== "/" ? `${root.path}/` : ""}${sub}`;
}
async function ensureFolder(app, path) {
	if (!app.vault.getAbstractFileByPath(path)) await app.vault.createFolder(path).catch(() => {});
}
function freeName(app, folder, base, ext) {
	let name = base;
	for (let n = 2; app.vault.getAbstractFileByPath(`${folder}/${name}.${ext}`); n++) name = `${base} ${n}`;
	return name;
}

// ---------- the / menu ----------

/** A numbered heading at the cursor; the numbers of the note fall back in order. */
function heading(ed, p, hashes) {
	put(ed, p, `${hashes} 1. `);
	renumberEditor(ed);
	const line = ed.getCursor().line;
	ed.setCursor({ line, ch: ed.getLine(line).length });
}

const callout = (type, title, body = true) => [`> [!${type}] ${title}`, body ? "\n> " : ""];
// [label, hint, icon, search words, action]
const BLOCKS = [
	["Part", () => STYLES[STYLE].label.split(" · ")[0], "heading-2", "heading title chapter h2 partie titre chapitre", (ed, p) => heading(ed, p, "##")],
	["Section", () => STYLES[STYLE].label.split(" · ")[1], "heading-3", "heading subtitle h3 sous-titre titre", (ed, p) => heading(ed, p, "###")],
	["Subsection", () => STYLES[STYLE].label.split(" · ")[2], "heading-4", "heading h4 sous-section titre", (ed, p) => heading(ed, p, "####")],
	["Sub-subsection", () => STYLES[STYLE].label.split(" · ")[3], "heading-5", "heading h5 sous-sous-section", (ed, p) => heading(ed, p, "#####")],
	["Definition", "the term, Enter, its meaning", "book-a", "def meaning term définition definition terme", (ed, p) => put(ed, p, "> [!definition] ")],
	["Example", "", "lightbulb", "eg instance exemple ex", (ed, p) => put(ed, p, ...callout("example", "Example"))],
	["Important", "key point to remember", "star", "key remember highlight important retenir", (ed, p) => put(ed, p, ...callout("important", "Remember"))],
	["Exam tip", "trap, likely question", "triangle-alert", "warning exam trap examen piège astuce", (ed, p) => put(ed, p, ...callout("warning", "Exam"))],
	["Exercise", "numbered by itself", "pencil-line", "exercise problem td practice exercice", (ed, p) => {
		const n = ed.getValue().split("\n").slice(0, p.line).filter((l) => /^>\s*\[!exercise\]/.test(l)).length + 1;
		put(ed, p, ...callout("exercise", `Exercise ${n}`));
	}],
	["Solution", "folded: try first, then open", "check-check", "correction answer solution corrigé réponse", (ed, p) => put(ed, p, "> [!solution]- Solution", "")],
	["Theorem", "property, rule, law", "sigma", "property rule law proposition lemma théorème propriété règle loi lemme", (ed, p) => put(ed, p, "> [!theorem] ")],
	["Method", "steps, algorithm", "list-ordered", "steps algorithm procedure how méthode étapes algorithme", (ed, p) => put(ed, p, "> [!method] ", "\n> 1. ")],
	["Summary", "after class, in your own words", "scroll-text", "summary recap key ideas resume résumé", (ed, p) => put(ed, p, ...callout("summary", "Summary"))],
	["Self-test", "questions for the review, folded", "circle-help", "quiz test questions review autotest révision", (ed, p) => put(ed, p, "> [!quiz]- Self-test\n> - Q: ")],
	["Note", "remark, aside", "info", "remark aside info remarque nb", (ed, p) => put(ed, p, ...callout("note", "Note"))],
	["Not clear", "to ask the teacher", "circle-help", "question ask unclear flou demander pascompris", (ed, p) => put(ed, p, ...callout("question", "Not clear yet"))],
	["Table", "pick the size", "table", "grid array columns rows tableau", (ed, p, pl) => new TableModal(pl.app, ed, p).open()],
	["Add row", "below the cursor (or hover the table)", "arrow-down-to-line", "table row line ligne", (ed) => tableCommand(ed, "rowBelow")],
	["Add column", "right of the cursor (or hover the table)", "arrow-right-to-line", "table column col colonne", (ed) => tableCommand(ed, "colRight")],
	["Formula", "LaTeX block", "square-function", "math equation latex formule équation", (ed, p) => put(ed, p, "$$\n", "\n$$")],
	["Bullet list", "", "list", "bullets list liste puces", (ed, p) => put(ed, p, "- ")],
	["Numbered list", "", "list-ordered", "ordered numbers list liste numérotée", (ed, p) => put(ed, p, "1. ")],
	["Lettered list", "a) b) c)", "list-tree", "letters alphabet list liste lettres", (ed, p) => put(ed, p, "a) ")],
	["Code", "", "code", "program snippet programme", (ed, p) => put(ed, p, "```\n", "\n```")],
	["Drawing", "Excalidraw, opens beside", "pen-tool", "draw sketch excalidraw diagram figure dessin schéma", (ed, p, pl) => pl.drawing(ed, p)],
	["Mind map", "Canvas, opens beside", "layout-dashboard", "canvas map carte mentale", (ed, p, pl) => pl.canvas(ed, p)],
	["Class now", "a dated class marker (make-up class, no timetable)", "calendar-plus", "class date session today now marker cours séance maintenant", (ed, p, pl) => pl.classNow()],
	["Attach", "a photo or a file from this device, at the cursor", "paperclip", "attach photo file image picture upload gallery joindre fichier", (ed, p, pl) => pl.attach()],
	["Board photo", "read, placed in the right lecture", "camera", "photo picture snap image tableau-photo", (ed, p, pl) => pl.photos.capture()],
	["Divider", "", "minus", "line separator hr séparateur trait", (ed, p) => put(ed, p, "---\n")],
];

// Accents don't matter in a search: /theoreme finds théorème.
const fold = (t) => t.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

function score(words, q) {
	if (!q) return 1;
	q = fold(q);
	let best = 0;
	for (const w of words) {
		const lw = fold(w);
		if (lw === q) best = Math.max(best, 4);
		else if (lw.startsWith(q)) best = Math.max(best, 3);
		else if (lw.includes(q)) best = Math.max(best, 1);
	}
	return best;
}

/** The blocks for a query: the label before its search words, then the blocks this device uses most. */
function rankBlocks(q, usage = {}) {
	const out = [];
	for (const b of BLOCKS) {
		const label = score([b[0]], q), base = Math.max(label && label + 0.5, score(b[3].split(" "), q));
		if (!base) continue;
		const u = usage[b[0]];
		out.push({ b, s: base + (u ? Math.min(Math.log2(1 + u.n), 4) / 10 : 0) });
	}
	return out.sort((a, b) => b.s - a.s).map((x) => x.b);
}

class SlashSuggest extends EditorSuggest {
	constructor(plugin) { super(plugin.app); this.plugin = plugin; this.limit = 30; }
	onTrigger(cursor, editor) {
		const left = editor.getLine(cursor.line).slice(0, cursor.ch);
		const m = /(?:^|[\s>])\/([\w-]{0,20})$/.exec(left);
		if (!m || inCode(editor.cm.state, editor.posToOffset(cursor))) return null;
		return { start: { line: cursor.line, ch: cursor.ch - m[1].length - 1 }, end: cursor, query: m[1] };
	}
	getSuggestions(ctx) { return rankBlocks(ctx.query, this.plugin.usage("blocks")); }
	renderSuggestion(b, el) {
		el.addClass("sn-item");
		setIcon(el.createSpan({ cls: "sn-icon" }), b[2]);
		el.createSpan({ cls: "sn-label", text: b[0] });
		const hint = typeof b[1] === "function" ? b[1]() : b[1];
		if (hint) el.createSpan({ cls: "sn-hint", text: hint });
	}
	selectSuggestion(b) {
		const { editor, start, end } = this.context;
		editor.replaceRange("", start, end);
		this.plugin.remember(b[0], "blocks");
		Promise.resolve(b[4](editor, start, this.plugin)).catch((e) => new Notice(e.message || String(e)));
	}
}

// ---------- \ symbols ----------

// Likely in class before any history: arrows, relations, sets, logic, the Greek of math and CS.
const LIKELY = "→⇒≤≥≠≈∈∉⊆∪∩∅∀∃¬∧∨εΣδλαβπθμσΔ∞±×÷√∑²³₀₁✓";

class SymbolSuggest extends EditorSuggest {
	constructor(plugin) {
		super(plugin.app);
		this.plugin = plugin;
		this.limit = 14;
		this.all = [];
		for (const [, list] of plugin.symbols) for (const [c, names] of list) if (!this.all.some((x) => x.c === c)) this.all.push({ c, words: names.split(" ") });
	}
	onTrigger(cursor, editor) {
		const left = editor.getLine(cursor.line).slice(0, cursor.ch);
		const m = /\\([A-Za-z0-9^_+\-/=()]{0,20})$/.exec(left);
		if (!m || inCode(editor.cm.state, editor.posToOffset(cursor))) return null;
		return { start: { line: cursor.line, ch: cursor.ch - m[1].length - 1 }, end: cursor, query: m[1] };
	}
	/** Ranked: the name you typed, then the symbols already in this note, the ones you use (often, lately), the likely ones. */
	getSuggestions(ctx) {
		const q = ctx.query;
		const text = ctx.editor.getValue();
		const usage = this.plugin.usage();
		const now = Date.now();
		const out = [];
		for (const x of this.all) {
			let s = 0;
			if (q) {
				s = score(x.words, q) * 10;
				if (x.words[0] === q) s = 60; // exact case: \Sigma → Σ before σ
				if (!s) continue;
			}
			const u = usage[x.c];
			const here = text.includes(x.c) ? 4 : 0;
			const used = u ? Math.log2(1 + u.n) * 2 + (now - u.t < 3 * 864e5 ? 3 : 0) : 0;
			const k = LIKELY.indexOf(x.c), likely = k < 0 ? 0 : 1 + (LIKELY.length - k) / LIKELY.length; // earlier in the list = more likely
			if (!q && !here && !used && !likely) continue;
			out.push({ ...x, s: s + here + used + likely, here, used });
		}
		return out.sort((a, b) => b.s - a.s);
	}
	renderSuggestion(x, el) {
		el.addClass("sn-item");
		el.createSpan({ cls: "sn-char", text: /^\p{M}/u.test(x.c) ? "◌" + x.c : x.c }); // combining marks (bar) need a base to be visible
		el.createSpan({ cls: "sn-label", text: `\\${x.words[0]}` });
		const tag = x.used ? "recent" : x.here ? "in this note" : x.words.slice(1, 3).join(", ");
		if (tag) el.createSpan({ cls: "sn-hint", text: tag });
	}
	selectSuggestion(x) {
		const { editor, start, end } = this.context;
		editor.replaceRange(x.c, start, end);
		editor.setCursor({ line: start.line, ch: start.ch + x.c.length });
		this.plugin.remember(x.c);
	}
}

// ---------- tables ----------

class TableModal extends Modal {
	constructor(app, editor, pos) { super(app); this.editor = editor; this.pos = pos; }
	onOpen() {
		this.modalEl.addClass("sn-table-modal");
		this.titleEl.setText("Table");
		const label = this.contentEl.createDiv({ cls: "sn-table-size", text: "3 columns × 3 rows", attr: { "aria-live": "polite" } });
		const grid = this.contentEl.createDiv({ cls: "sn-table-grid" });
		const C = 8, R = 10;
		let pick = [3, 3];
		const cells = [];
		const show = () => {
			for (const c of cells) c.el.toggleClass("is-on", c.x <= pick[0] && c.y <= pick[1]);
			label.setText(`${pick[0]} column${pick[0] > 1 ? "s" : ""} × ${pick[1]} row${pick[1] > 1 ? "s" : ""} (plus the header)`);
		};
		for (let y = 1; y <= R; y++) for (let x = 1; x <= C; x++) {
			const el = grid.createDiv({ cls: "sn-cell" });
			cells.push({ el, x, y });
			el.addEventListener("mouseenter", () => { pick = [x, y]; show(); });
			el.addEventListener("click", () => this.insert(x, y));
		}
		this.contentEl.createDiv({ cls: "sn-table-help", text: "Arrows then Enter, or click. In the table: Tab next cell, Shift+Tab back. Hover the table for a bar that adds or removes rows and columns." });
		this.scope.register([], "ArrowRight", () => { pick[0] = Math.min(C, pick[0] + 1); show(); return false; });
		this.scope.register([], "ArrowLeft", () => { pick[0] = Math.max(1, pick[0] - 1); show(); return false; });
		this.scope.register([], "ArrowDown", () => { pick[1] = Math.min(R, pick[1] + 1); show(); return false; });
		this.scope.register([], "ArrowUp", () => { pick[1] = Math.max(1, pick[1] - 1); show(); return false; });
		this.scope.register([], "Enter", () => { this.insert(pick[0], pick[1]); return false; });
		show();
	}
	insert(cols, rows) {
		this.close();
		const row = `|${"   |".repeat(cols)}`;
		const text = [row, `|${" --- |".repeat(cols)}`, ...Array(rows).fill(row)].join("\n");
		put(this.editor, this.pos, "| ", text.slice(2) + "\n");
		this.editor.focus();
	}
	onClose() { this.contentEl.empty(); }
}

// ---------- tables: rows and columns after the table is made ----------

const cellsOf = (line) => {
	let t = line.trim();
	if (t.startsWith("|")) t = t.slice(1);
	if (t.endsWith("|") && !t.endsWith("\\|")) t = t.slice(0, -1);
	return t.split(/(?<!\\)\|/).map((x) => x.trim());
};
const rowOf = (cells) => `| ${cells.join(" | ")} |`;
const isTableLine = (l) => /^\s*\|/.test(l);

/** The table around a line: its first and last line numbers (1-based), or null. */
function tableAt(doc, lineNo) {
	if (lineNo < 1 || lineNo > doc.lines || !isTableLine(doc.line(lineNo).text)) return null;
	let a = lineNo, b = lineNo;
	while (a > 1 && isTableLine(doc.line(a - 1).text)) a--;
	while (b < doc.lines && isTableLine(doc.line(b + 1).text)) b++;
	return b - a >= 1 ? { a, b } : null;
}

/** row: 0 = header, 1… = body rows. col: 0-based. op: rowBelow, rowAbove, colRight, colLeft, delRow, delCol. */
function editTable(view, t, op, row, col) {
	const doc = view.state.doc;
	const rows = [];
	for (let n = t.a; n <= t.b; n++) rows.push(cellsOf(doc.line(n).text));
	const cols = rows[0].length;
	row = Math.max(0, Math.min(row, rows.length - 2));
	col = Math.max(0, Math.min(col, cols - 1));
	const blank = () => Array(cols).fill("");
	const line = row === 0 ? 0 : row + 1; // the separator is rows[1]
	if (op === "rowBelow") rows.splice(row === 0 ? 2 : line + 1, 0, blank());
	else if (op === "rowAbove") rows.splice(row === 0 ? 2 : line, 0, blank());
	else if (op === "colRight" || op === "colLeft") rows.forEach((r, i) => r.splice(op === "colRight" ? col + 1 : col, 0, i === 1 ? "---" : ""));
	else if (op === "delRow") { if (row === 0 || rows.length <= 3) return false; rows.splice(line, 1); }
	else if (op === "delCol") { if (cols <= 1) return false; rows.forEach((r) => r.splice(col, 1)); }
	const from = doc.line(t.a).from, to = doc.line(t.b).to;
	view.dispatch({ changes: { from, to, insert: rows.map(rowOf).join("\n") }, userEvent: "input" });
	return true;
}

const TABLE_OPS = [["rowAbove", "arrow-up-to-line", "Row above"], ["rowBelow", "arrow-down-to-line", "Row below"], ["colLeft", "arrow-left-to-line", "Column left"], ["colRight", "arrow-right-to-line", "Column right"], ["delRow", "trash", "Delete row"], ["delCol", "trash-2", "Delete column"]];

/** Hover a table: a small bar above it adds or removes the row / column under the mouse. */
function tableBar() {
	return ViewPlugin.fromClass(class {
		constructor(view) {
			this.view = view;
			this.at = null;
			this.bar = document.body.createDiv({ cls: "sn-table-bar" });
			this.bar.hide();
			for (const [op, icon, title] of TABLE_OPS) {
				const b = this.bar.createEl("button", { attr: { "aria-label": title } });
				setIcon(b, icon);
				if (op.startsWith("del")) b.addClass("is-del");
				b.addEventListener("mousedown", (e) => { e.preventDefault(); this.run(op); });
			}
			this.label = this.bar.createSpan({ cls: "sn-table-where" });
			this.over = (e) => this.hover(e);
			this.hide = () => this.bar.hide();
			view.dom.addEventListener("mouseover", this.over);
			view.scrollDOM.addEventListener("scroll", this.hide, { passive: true });
			this.bar.addEventListener("mouseenter", () => clearTimeout(this.timer));
			this.bar.addEventListener("mouseleave", () => this.later());
		}
		later() { clearTimeout(this.timer); this.timer = setTimeout(this.hide, 500); }
		hover(e) {
			const widget = e.target.closest && e.target.closest(".cm-table-widget");
			const cell = e.target.closest && e.target.closest("td, th");
			if (!widget || !cell) return this.later();
			clearTimeout(this.timer);
			const tr = cell.parentElement;
			this.at = { widget, row: tr.parentElement.tagName === "THEAD" ? 0 : (tr.parentElement.tagName === "TBODY" ? [...tr.parentElement.children].indexOf(tr) + 1 : tr.rowIndex), col: [...tr.children].filter((c) => /^T[DH]$/.test(c.tagName)).indexOf(cell) };
			this.label.setText(this.at.row === 0 ? `header · column ${this.at.col + 1}` : `row ${this.at.row} · column ${this.at.col + 1}`);
			const r = widget.getBoundingClientRect();
			this.bar.show();
			this.bar.style.top = `${Math.max(4, r.top - this.bar.offsetHeight - 4)}px`;
			this.bar.style.left = `${Math.max(4, r.left)}px`;
		}
		run(op) {
			if (!this.at) return;
			let pos;
			try { pos = this.view.posAtDOM(this.at.widget); } catch (e) { return; }
			const doc = this.view.state.doc;
			let n = doc.lineAt(pos).number;
			if (!isTableLine(doc.line(n).text) && n < doc.lines) n++;
			const t = tableAt(doc, n);
			if (!t || !editTable(this.view, t, op, this.at.row, this.at.col)) new Notice(op === "delRow" ? "A table keeps its header and one row." : "A table keeps one column.");
			this.bar.hide();
		}
		destroy() {
			this.view.dom.removeEventListener("mouseover", this.over);
			this.view.scrollDOM.removeEventListener("scroll", this.hide);
			clearTimeout(this.timer);
			this.bar.remove();
		}
	});
}

/** The same from the keyboard, for the table under the cursor (source mode, or the line of a table). */
function tableCommand(editor, op) {
	const view = editor.cm;
	const pos = view.state.selection.main.head;
	const line = view.state.doc.lineAt(pos);
	const t = tableAt(view.state.doc, line.number);
	if (!t) return new Notice("Put the cursor in a table, or hover the table for its bar.");
	const k = line.number - t.a;
	const row = k < 2 ? 0 : k - 1;
	const col = Math.max(0, line.text.slice(0, pos - line.from).split("|").length - 2);
	editTable(view, t, op, row, col);
}

// ---------- typing: arrows, x^2, q_0, numbered headings, lettered lists ----------

const AUTO = [ // [typed, text before, replacement of both]
	[">", "<-", "↔"], [">", "≤", "⇔"], [">", "-", "→"], [">", "=", "⇒"],
	["=", "<", "≤"], ["=", ">", "≥"], ["=", "!", "≠"],
];
const SUP = { 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹", n: "ⁿ" };
const SUB = { 0: "₀", 1: "₁", 2: "₂", 3: "₃", 4: "₄", 5: "₅", 6: "₆", 7: "₇", 8: "₈", 9: "₉" };
const SUP_CHARS = new Set(Object.values(SUP)), SUB_CHARS = new Set(Object.values(SUB));

// "def:" at the start of a line becomes a definition, and so on (accents and case don't matter, "def :" too).
const SHORTCUTS = [ // [words, callout title line, what follows]
	["def definition", "> [!definition] "],
	["ex eg exemple example", "> [!example] "],
	["thm th prop theorem theoreme propriete", "> [!theorem] "],
	["note nb rem remarque", "> [!note] "],
	["exam tip piege trap", "> [!warning] "],
	["meth method methode algo", "> [!method] ", "\n> 1. "],
	["exo exercise exercice", (n) => `> [!exercise] Exercise ${n}`, "\n> "],
	["sol solution corrige", "> [!solution]- Solution", "\n> "],
	["sum summary resume recap", "> [!summary] Summary", "\n> "],
];
const SHORTCUT_OF = new Map(SHORTCUTS.flatMap((s) => s[0].split(" ").map((w) => [w, s])));

/** The callout a line-start shortcut stands for ({before, after}, indented like the line), or null. `exercises` counts those above. */
function lineShortcut(left, text, exercises = () => 0) {
	let m = text === " " && /^([ \t]*)(!!|\?\?)$/.exec(left);
	if (m) return { before: `${m[1]}> [!${m[2] === "!!" ? "important" : "question"}] `, after: "" };
	m = text === ":" && /^([ \t]*)(\p{L}{2,10}) ?$/u.exec(left);
	const s = m && SHORTCUT_OF.get(fold(m[2]));
	if (!s) return null;
	const pad = (t) => t.replace(/\n/g, `\n${m[1]}`);
	return { before: m[1] + (typeof s[1] === "function" ? s[1](exercises() + 1) : s[1]), after: pad(s[2] || "") };
}

/** The line as a heading of `hashes` ("" for plain text), numbered or not; the number it had goes. */
function asHeading(text, hashes, numbered) {
	const body = text.replace(NUMBERED, "$1").replace(/^#{1,6}(?:[ \t]+|$)/, "");
	return hashes ? `${hashes} ${numbered ? "1. " : ""}${body}` : body;
}

// Line-start markers after which a word starts a sentence: indent, quote, callout title, heading and its number, list item.
const LINE_START = /^[ \t]*(?:>[ \t]*)*(?:\[![\w-]+\][+-]?[ \t]+)?(?:#{1,6}[ \t]+(?:[\dIVXLivxl]{1,6}(?:\.[\da-z]{1,4})*[.)]?[ \t]+)?|[-*+][ \t]+(?:\[.\][ \t]+)?|\d{1,3}[.)][ \t]+|[a-zA-Z]\)[ \t]+)?$/;

/** Common slips fixed as you type: {back, insert} replaces the key and the `back` characters before it; insert "" drops the key. */
function fixTyping(left, text, right = "") {
	if (/^\s*\|/.test(left) || (left.split("$").length % 2 === 0) || (left.split("`").length % 2 === 0)) return null;
	if (/\p{L}/u.test(text)) {
		const open = (a, b) => left.split(a).length > left.split(b).length;
		if (/\p{L}{2},$/u.test(left) && !open("(", ")") && !open("{", "}") && !open("[", "]")) return { back: 0, insert: ` ${text}` };
		if (/\p{Lu}/u.test(text) && /(?:^|\s)\p{Ll}{3,}\.$/u.test(left)) return { back: 0, insert: ` ${text}` };
		return null;
	}
	if (text !== " " || /^\p{L}/u.test(right)) return null;
	if (/\S $/.test(left)) return { back: 0, insert: "" };
	const w = /(?:^|[^\p{L}\p{N}'’_-])(\p{Ll}{2,})$/u.exec(left);
	if (!w) return null;
	const before = left.slice(0, left.length - w[1].length);
	const start = LINE_START.test(before) || (/[.!?…][ \t]+$/.test(before) && !/(?:^|\s)(?:e\.g|i\.e|etc|cf|vs|ex|p)\.[ \t]+$/i.test(before));
	return start ? { back: w[1].length, insert: `${w[1][0].toUpperCase()}${w[1].slice(1)} ` } : null;
}

// ---------- typo fixes: the likeliest word near the one typed, offline (bundled EN/FR word lists, the course, the vault) ----------
// Obsidian's spellchecker can't be asked from a plugin on Windows (it runs out of process), so the plugin has its own.

/** Keys next to each other on QWERTY or AZERTY: a slip onto one of them is the likeliest wrong letter. */
const NEAR_KEYS = (() => {
	const m = new Map();
	for (const rows of [["qwertyuiop", "asdfghjkl", "zxcvbnm"], ["azertyuiop", "qsdfghjklm", "wxcvbn"]])
		rows.forEach((row, r) => [...row].forEach((c, i) => {
			const s = m.get(c) || new Set();
			for (const [rr, ii] of [[r, i - 1], [r, i + 1], [r - 1, i], [r - 1, i + 1], [r + 1, i - 1], [r + 1, i]]) if (rows[rr] && rows[rr][ii]) s.add(rows[rr][ii]);
			m.set(c, s);
		}));
	return m;
})();
const bareLetter = (c) => c.normalize("NFD")[0];

/**
 * Words of `sorted` (a sorted word list) near the typed `word`, as [[w, cost]] with cost ≤ `max`. Slips are weighted
 * by how often they happen (Damerau, adjacent swaps): a missing or doubled letter, swapped neighbours or a neighbouring
 * key are cheap, a dropped accent nearly free, any slip on the first letter twice as costly (rare).
 * The list is walked as a trie: words sharing a prefix share its rows, and a prefix already past `max` skips every word
 * that starts with it, so a check costs a millisecond or two instead of comparing 78k words.
 * `lcp[k]`: letters sorted[k] shares with sorted[k - 1] (sharedPrefixes).
 */
function nearIn(sorted, lcp, word, max) {
	const n = word.length, out = [];
	// Char codes and key masks up front: the inner loop runs for thousands of rows per word typed.
	const code = new Int32Array(n), bare = new Int32Array(n), nearKeys = new Int32Array(n), extra = new Float64Array(n);
	for (let i = 0; i < n; i++) {
		code[i] = word.charCodeAt(i);
		bare[i] = bareLetter(word[i]).charCodeAt(0);
		for (const k of NEAR_KEYS.get(word[i]) || []) nearKeys[i] |= 1 << (k.charCodeAt(0) - 97);
		extra[i] = (word[i] === word[i - 1] || word[i] === word[i + 1] ? 0.4 : 0.8) * (i === 0 ? 2 : 1);
	}
	// A wrong first letter is rare: only words starting with the typed first or second letter, or a key next to the first.
	const starts = new Set([bare[0], bare[1]]);
	if (max >= 1.2) for (const k of NEAR_KEYS.get(word[0]) || []) starts.add(k.charCodeAt(0));
	// rows[j][i]: cost of the walked word's first j letters against the typed word's first i letters.
	const rows = [new Float64Array(n + 1)];
	for (let i = 1; i <= n; i++) rows[0][i] = rows[0][i - 1] + extra[i - 1];
	let valid = 0;
	for (let k = 0; k < sorted.length;) {
		const b = sorted[k], d = Math.min(valid, lcp[k]);
		valid = d;
		let cut = 0;
		for (let j = d + 1; j <= b.length; j++) {
			const y = b.charCodeAt(j - 1), by = y < 192 ? y : bareLetter(b[j - 1]).charCodeAt(0);
			if (j > n + 2 || (j === 1 && !starts.has(by))) { cut = j; break; }
			const prev = j > 1 ? b.charCodeAt(j - 2) : -1, yBit = y >= 97 && y <= 122 ? 1 << (y - 97) : 0;
			const missed = j === 1 ? 1.6 : y === prev ? 0.4 : 0.8;
			const p = rows[j - 1], pp = j > 1 ? rows[j - 2] : p, c = rows[j] || (rows[j] = new Float64Array(n + 1));
			c[0] = p[0] + missed;
			let low = c[0];
			for (let i = 1; i <= n; i++) {
				const x = code[i - 1];
				let v = p[i - 1];
				if (x !== y) v += (i === 1 ? 2 : 1) * (bare[i - 1] === by ? 0.1 : nearKeys[i - 1] & yBit ? 0.6 : 1);
				if (c[i - 1] + extra[i - 1] < v) v = c[i - 1] + extra[i - 1];
				if (p[i] + missed < v) v = p[i] + missed;
				if (i > 1 && x === prev && code[i - 2] === y && x !== y && pp[i - 2] + 0.7 < v) v = pp[i - 2] + 0.7;
				c[i] = v;
				if (v < low) low = v;
			}
			valid = j;
			if (low > max) { cut = j; break; }
		}
		if (cut) {
			do k++; while (k < sorted.length && lcp[k] >= cut);
			continue;
		}
		if (n - b.length <= 2 && rows[b.length][n] <= max) out.push([b, rows[b.length][n]]);
		k++;
	}
	return out;
}
function sharedPrefixes(sorted) {
	const lcp = new Uint8Array(sorted.length);
	for (let k = 1; k < sorted.length; k++) {
		const a = sorted[k - 1], b = sorted[k];
		let d = 0;
		while (d < 255 && d < a.length && d < b.length && a[d] === b[d]) d++;
		lcp[k] = d;
	}
	return lcp;
}

/** General English and French words with how often each is used (words/en.txt, words/fr.txt), for typo fixes and completion. */
class Lexicon {
	constructor({ en = "", fr = "" } = {}) {
		this.freq = { en: new Map(), fr: new Map() };
		this.total = { en: 0, fr: 0 };
		for (const [lang, text] of [["en", en], ["fr", fr]]) for (const line of text.split("\n")) {
			const sp = line.indexOf(" "), n = Number(line.slice(sp + 1));
			if (sp > 0 && n > 0) { this.freq[lang].set(line.slice(0, sp), n); this.total[lang] += n; }
		}
		this.sorted = [...new Set([...this.freq.en.keys(), ...this.freq.fr.keys()])].sort();
		this.lcp = sharedPrefixes(this.sorted);
	}
	has(w) { return this.freq.en.has(w) || this.freq.fr.has(w); }
	/** How common `w` is (share of all words), `fr` being how French the note is (0–1). */
	p(w, fr = 0.5) {
		return (1 - fr) * ((this.freq.en.get(w) || 0) / (this.total.en || 1)) + fr * ((this.freq.fr.get(w) || 0) / (this.total.fr || 1));
	}
	near(word, max) { return nearIn(this.sorted, this.lcp, word, max); }
	/** The words starting with `p`, in order. */
	*withPrefix(p) {
		let lo = 0, hi = this.sorted.length;
		while (lo < hi) { const mid = (lo + hi) >> 1; if (this.sorted[mid] < p) lo = mid + 1; else hi = mid; }
		for (let i = lo; i < this.sorted.length && this.sorted[i].startsWith(p); i++) yield this.sorted[i];
	}
	/** How French `text` reads (0–1), from the words only one of the two lists has. */
	frShare(text) {
		let en = 0, fr = 0;
		for (const m of text.toLowerCase().matchAll(/\p{L}+/gu)) {
			const e = this.freq.en.has(m[0]), f = this.freq.fr.has(m[0]);
			if (e && !f) en++; else if (f && !e) fr++;
		}
		return (fr + 1) / (en + fr + 2);
	}
}

/**
 * Score of a correction: prior × log(how common) − perEdit × slip cost; the best must lead the next by `margin` (log).
 * A short unknown word is often real jargon ("tuple"), so its fix must also score above `shortFloor`.
 * Tuned on real notes with .claude/work/typo-bench.js.
 */
const TYPO = { prior: 0.5, perEdit: 4, margin: Math.log(4), shortFloor: -10 };
/** Endings that make a valid word of a listed one ("downsides", "used"): such a word is left alone. */
const INFLECTION = /^(?:s|es|x|e|d|ed|r|er|ly|ing|ment|ée?s?)$/u;
// A bare d or r only follows an e ("use" → "used", "large" → "larger"): "rout" + r is a slip for "router". And a word
// ending in s takes "es", not "s": "pariss" is a slip.
function inflects(stem, word) {
	const end = word.slice(stem.length);
	return word.startsWith(stem) && INFLECTION.test(end) && (!/^[dr]$/.test(end) || stem.endsWith("e")) && !(end === "s" && stem.endsWith("s"));
}

/**
 * The fix for the word just typed when it is an obvious typo, else null. Only a lowercase or Capitalised word of 4–24
 * letters with a vowel, that no list knows and the student wrote nowhere (known); then the likeliest word near it
 * (cheap slips, common, often written in the course, fits after the previous word) must beat the next one by far.
 * Unsure: left alone.
 * opts: lex (Lexicon), known(w), local (localWords: the course's and vault's words), after(w) share of w after the
 * previous word in the course, fr (how French the note is).
 */
function typoFix(word, { lex, known = () => false, local = localWords(null, null), after = () => 0, fr = 0.5 }) {
	if (word.length < 4 || word.length > 24 || !/^\p{L}\p{Ll}+$/u.test(word)) return null;
	const lower = word.toLowerCase(), cap = word[0] !== lower[0];
	// No vowel: an abbreviation or a command (http, npm, ssh), not a slip.
	if (!/[aeiouy]/.test(lower.normalize("NFD")) || lex.has(lower) || local.has(lower) || known(lower)) return null;
	const max = lower.length >= 7 ? 2 : 1;
	const cands = new Map(lex.near(lower, max));
	for (const [w, c] of nearIn(local.sorted, local.lcp, lower, max)) if (!cands.has(w) && (cap || !local.names.has(w))) cands.set(w, c);
	// A dropped accent ("systeme") explains the word better than an ending added to a shorter one ("system" + e).
	const accentOnly = [...cands.values()].some((c) => c <= 0.1);
	if (!accentOnly && [...cands.keys()].some((w) => inflects(w, lower))) return null;
	const ranked = [...cands].map(([w, c]) => [w, TYPO.prior * Math.log((lex.p(w, fr) + (local.get(w) || 0)) * (1 + 4 * after(w)) + 1e-12) - TYPO.perEdit * c])
		.sort((x, y) => y[1] - x[1]);
	if (!ranked.length || (max < 2 && ranked[0][1] < TYPO.shortFloor)) return null;
	// "reference" vs "référence" is a language call the note's share already made, not a doubt about the word.
	const fix = ranked[0][0], bare = (w) => w.normalize("NFD").replace(/\p{M}/gu, "");
	const next = ranked.find(([w]) => bare(w) !== bare(fix));
	if (next && ranked[0][1] - next[1] < TYPO.margin) return null;
	return cap ? fix[0].toUpperCase() + fix.slice(1) : fix;
}

/** The word that ends `left`, with its fix, when it is an obvious typo: {word, fix}, else null (also until the lists are read). */
function fixTypo(plugin, state, left) {
	// Not after \ # @ / (symbols, tags, mentions, paths), nor the end of a hyphenated or quoted word.
	const w = /(?:^|[^\p{L}\p{N}'’_\\#@/-])(\p{L}+)$/u.exec(left);
	const lex = w && plugin.lexicon();
	if (!lex) return null;
	const info = state.field(editorInfoField, false), file = info && info.file;
	const course = file && plugin.settings.courseWords ? plugin.coursePhrases(file) : null, vault = plugin.vaultPhrases();
	const keep = plugin.usage("keep");
	// Written elsewhere in this note: the student's word, even if no list knows it.
	const inNote = (x) => (state.doc.toString().toLowerCase().match(new RegExp(`(?<![\\p{L}\\p{N}])${x}(?![\\p{L}\\p{N}])`, "gu")) || []).length > 1;
	const prev = lastWords(left.slice(0, left.length - w[1].length))[1];
	const fix = typoFix(w[1], {
		lex,
		known: (x) => !!keep[x] || inNote(x),
		local: localWords(course, vault),
		after: (x) => { const m = course && prev && course.next.get(prev); if (!m) return 0; let t = 0; for (const n of m.values()) t += n; return (m.get(x) || 0) / t; },
		fr: lex.frShare(left.slice(-400)),
	});
	return fix ? { word: w[1], fix } : null;
}

/**
 * The words of the course (any count) and of the vault (seen twice: once may be a typo), with their share of the words
 * written. `names`: those always Capitalised ("React", "Flutter"), fixes for Capitalised words only. Cached per models.
 */
const localCache = new WeakMap();
function localWords(course, vault) {
	const key = course || vault;
	const hit = key && localCache.get(key);
	if (hit && hit.vault === vault) return hit.words;
	const words = new Map();
	words.names = new Set();
	for (const [m, min, k] of [[vault, 2, 0.5], [course, 1, 2]]) {
		if (!m) continue;
		for (const [w, n] of m.count) {
			if (n < min || !/^\p{Ll}+$/u.test(w)) continue;
			const f = m.form(w);
			if (f !== w && !/^\p{Lu}\p{Ll}+$/u.test(f)) continue;
			if (f !== w) words.names.add(w);
			words.set(w, (words.get(w) || 0) + (k * n) / m.total / 2.5);
		}
	}
	words.sorted = [...words.keys()].sort();
	words.lcp = sharedPrefixes(words.sorted);
	if (key) localCache.set(key, { vault, words });
	return words;
}

/** Fixes made in each editor, so Backspace or Ctrl+Z right after gives the word back, and it is never fixed again. */
const lastFix = new WeakMap();

function typoUndo(plugin) {
	return [
		Prec.highest(keymap.of([{ key: "Backspace", run: (view) => {
			const f = lastFix.get(view), sel = view.state.selection.main;
			if (!f || view.state.doc !== f.doc || !sel.empty || sel.head !== f.end) return false;
			lastFix.delete(view);
			plugin.remember(f.word.toLowerCase(), "keep");
			view.dispatch({ changes: { from: f.from, to: f.end, insert: f.word }, selection: { anchor: f.from + f.word.length }, userEvent: "delete.backward" });
			return true;
		} }])),
		EditorView.updateListener.of((u) => {
			const f = lastFix.get(u.view);
			if (!f || !u.docChanged) return;
			if (u.startState.doc === f.doc && u.transactions.some((tr) => tr.isUserEvent("undo"))) plugin.remember(f.word.toLowerCase(), "keep");
			lastFix.delete(u.view);
		}),
	];
}

function typing(plugin) {
	return EditorView.inputHandler.of((view, from, to, text) => {
		if (text.length !== 1 || view.composing || from !== to) return false;
		const s = plugin.settings;
		const state = view.state;
		const line = state.doc.lineAt(from);
		const left = line.text.slice(0, from - line.from);
		if (inCode(state, from)) return false;
		const word = (/\S*$/.exec(left) || [""])[0];
		if (/\[\[|:\/\/|\]\(/.test(word)) return false; // links and file names stay as typed
		// "## " on an empty line: the next part number (I., II.), and the numbers below move up.
		if (s.numbering && text === " " && plugin.isCourseNote(state) && /^#{2,6}$/.test(left) && !line.text.slice(left.length).trim()) {
			const placeholder = "1.";
			const lines = state.doc.toString().split("\n");
			const idx = line.number - 1;
			lines[idx] = `${left} ${placeholder} `;
			const fixed = renumberLines(lines);
			const changes = [{ from: line.from, to: line.to, insert: fixed[idx] }];
			for (let i = 0; i < lines.length; i++) if (i !== idx && fixed[i] !== lines[i]) { const l = state.doc.line(i + 1); changes.push({ from: l.from, to: l.to, insert: fixed[i] }); }
			view.dispatch({ changes, selection: { anchor: line.from + fixed[idx].length }, userEvent: "input.type" });
			return true;
		}
		const course = plugin.isCourseNote(state), right = line.text.slice(left.length);
		const short = course && s.shortcuts && !right.trim() && lineShortcut(left, text, () => {
			let n = 0;
			for (let i = 1; i < line.number; i++) if (/^\s*>\s*\[!exercise\]/.test(state.doc.line(i).text)) n++;
			return n;
		});
		if (short) {
			const all = short.before + short.after;
			view.dispatch({ changes: { from, to, insert: text }, selection: { anchor: from + 1 }, userEvent: "input.type" });
			view.dispatch({ changes: { from: line.from, to: from + 1, insert: all }, selection: { anchor: line.from + short.before.length }, annotations: isolateHistory.of("before"), userEvent: "input.type" });
			return true;
		}
		let rep = null, back = 0;
		const braced = text === "}" && s.scripts && /(?:[\p{L}\p{N})\]}>])([\^_])\{([^{}]{1,40})$/u.exec(left);
		if (braced) { rep = toScript(braced[2], braced[1] === "^" ? "sup" : "sub"); back = braced[2].length + 2; }
		if (!rep && s.arrows) for (const [t, b, r] of AUTO) if (text === t && left.endsWith(b)) { rep = r; back = b.length; break; }
		if (!rep && s.scripts) {
			const p = left.slice(-1), pp = left.slice(-2, -1);
			const base = /[\p{L}\p{N})\]}]/u.test(pp) && pp !== "[";
			if (p === "^" && SUP[text] && base && left.slice(-3, -2) !== "[") { rep = SUP[text]; back = 1; }
			else if (p === "_" && SUB[text] && /[\p{L}\p{N})]/u.test(pp)) { rep = SUB[text]; back = 1; }
			else if (SUP_CHARS.has(p) && SUP[text] && /\d/.test(text)) { rep = SUP[text]; back = 0; }
			else if (SUB_CHARS.has(p) && SUB[text]) { rep = SUB[text]; back = 0; }
		}
		let typo = null;
		if (!rep && course && s.autocorrect && /^[\s.,;:!?)]$/.test(text) && !/\[\[(?![^\]]*\]\])|:\/\/|`/.test(left)) typo = fixTypo(plugin, state, left);
		if (typo) {
			const fixed = left.slice(0, -typo.word.length) + typo.fix;
			const f = s.fixes && fixTyping(fixed, text, right);
			rep = f && f.insert && f.back === typo.fix.length ? f.insert : typo.fix + text;
			back = typo.word.length;
		}
		if (!rep && course && s.fixes) {
			const f = fixTyping(left, text, right);
			if (f && !f.insert) return true; // a second space
			if (f) { rep = f.insert; back = f.back; }
		}
		if (!rep) return false;
		// Two steps: the key as typed, then the symbol. Ctrl+Z takes back only the symbol.
		view.dispatch({ changes: { from, to, insert: text }, selection: { anchor: from + 1 }, userEvent: "input.type" });
		view.dispatch({ changes: { from: from - back, to: from + 1, insert: rep }, selection: { anchor: from - back + rep.length }, annotations: isolateHistory.of("before"), userEvent: "input.type" });
		if (typo) lastFix.set(view, { doc: view.state.doc, from: from - back, end: from - back + rep.length, word: typo.word });
		return true;
	});
}

/** The cursor's line becomes a heading of `hashes` ("" for plain text); the numbers of the note follow in the same undo step. */
function retitle(view, hashes, numbered) {
	const { state } = view, head = state.selection.main.head;
	if (inCode(state, head)) return false;
	const line = state.doc.lineAt(head);
	const text = asHeading(line.text, hashes, numbered);
	if (text === line.text) return !!hashes;
	const orig = state.doc.toString().split("\n"), lines = orig.slice();
	lines[line.number - 1] = text;
	const fixed = renumberLines(lines), changes = [];
	for (let i = 0; i < orig.length; i++) if (fixed[i] !== orig[i]) { const l = state.doc.line(i + 1); changes.push({ from: l.from, to: l.to, insert: fixed[i] }); }
	const now = fixed[line.number - 1], prefix = now.length - asHeading(now, "", false).length;
	const at = state.changes(changes).mapPos(line.from, -1) + Math.max(prefix, now.length - (line.to - head));
	view.dispatch({ changes, selection: { anchor: at }, userEvent: "input" });
	return true;
}

/** Alt+1…4: part, section, subsection, sub-subsection; Alt+0: plain text. Tab / Shift+Tab on a heading: a level down / up.
 * Alt rather than Ctrl: Ctrl+1…8 switch tabs in Obsidian. CodeMirror matches the digit key on AZERTY too. */
function headingKeys(plugin) {
	const numbered = (view) => plugin.settings.numbering && plugin.isCourseNote(view.state);
	const level = (n) => ({ key: `Alt-${n}`, run: (view) => plugin.settings.shortcuts && retitle(view, n ? "#".repeat(n + 1) : "", n > 0 && numbered(view)) });
	const shift = (d) => (view) => {
		if (!plugin.settings.shortcuts) return false;
		const sel = view.state.selection.main, line = view.state.doc.lineAt(sel.head);
		const h = /^(#{2,6})[ \t]/.exec(line.text);
		if (!h || view.state.doc.lineAt(sel.anchor).number !== line.number) return false;
		const to = Math.min(6, Math.max(2, h[1].length + d));
		return to === h[1].length || retitle(view, "#".repeat(to), NUMBERED.test(line.text));
	};
	return Prec.high(keymap.of([0, 1, 2, 3, 4].map(level).concat([{ key: "Tab", run: shift(1) }, { key: "Shift-Tab", run: shift(-1) }])));
}

/** Enter in a lettered list "a) …" starts "b) "; Enter on an empty item leaves the list. */
function letteredLists() {
	return Prec.high(keymap.of([{
		key: "Enter",
		run: (view) => {
			const sel = view.state.selection.main;
			if (!sel.empty) return false;
			const line = view.state.doc.lineAt(sel.head);
			if (sel.head !== line.to) return false;
			const m = /^((?:\s*>)*\s*)([a-zA-Z])\)\s(.*)$/.exec(line.text);
			if (!m || inCode(view.state, sel.head) || m[2] === "z" || m[2] === "Z") return false;
			if (!m[3].trim()) { view.dispatch({ changes: { from: line.from, to: line.to, insert: m[1].replace(/\s+$/, "") }, userEvent: "input" }); return true; }
			const next = `\n${m[1]}${String.fromCharCode(m[2].charCodeAt(0) + 1)}) `;
			view.dispatch({ changes: { from: sel.head, insert: next }, selection: { anchor: sel.head + next.length }, userEvent: "input" });
			return true;
		},
	}]));
}

// ---------- word completion: the rest of a word or phrase already written in this course, in grey ----------
// No AI: counts of the course's words and of the words that follow one or two others (n-grams, "stupid backoff").

const TOKEN = /[\p{L}\p{N}]+(?:['’_.-][\p{L}\p{N}]+)*/gu;

/** The prose of a note: no properties, code, math, embeds, link targets, URLs, HTML or callout tags. A " . " stops a phrase. */
function plainText(md) {
	return md
		.replace(/^---\r?\n[\s\S]*?\r?\n---[^\n]*/, "")
		.replace(/^[ \t]*(`{3,}|~{3,})[\s\S]*?^[ \t]*\1[^\n]*$/gm, " . ")
		.replace(/%%[\s\S]*?%%|\$\$[\s\S]*?\$\$|\$[^$\n]+\$|!\[\[[^\]]*\]\]|!\[[^\]]*\]\([^)]*\)/g, " . ")
		.replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, "$1")
		.replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
		.replace(/https?:\/\/\S+|<[^>\n]+>|\[![\w-]+\][+-]?/g, " . ");
}

/** Word counts, the most used spelling of each word ("SNMP", not "snmp"), and what follows one word or two. */
class Phrases {
	constructor() { this.count = new Map(); this.forms = new Map(); this.next = new Map(); this.pairForms = new Map(); this.total = 0; }
	add(text) {
		let a = "", b = "", end = 0;
		for (const m of text.matchAll(TOKEN)) {
			if (/[^ \t]/.test(text.slice(end, m.index))) a = b = "";
			end = m.index + m[0].length;
			const w = m[0].toLowerCase();
			if (!/^\p{L}/u.test(w) || w.length > 32) { a = b = ""; continue; }
			this.count.set(w, (this.count.get(w) || 0) + 1);
			this.total++;
			const f = this.forms.get(w) || new Map();
			f.set(m[0], (f.get(m[0]) || 0) + 1);
			this.forms.set(w, f);
			if (b) {
				this.follow(b, w);
				// "React Native" though "native" alone is lowercase: the spelling after a given word.
				if (m[0] !== w) this.pairForms.set(`${b} ${w}`, m[0]);
			}
			if (a) this.follow(`${a} ${b}`, w);
			a = b; b = w;
		}
		return this;
	}
	follow(ctx, w) {
		const m = this.next.get(ctx) || new Map();
		m.set(w, (m.get(w) || 0) + 1);
		this.next.set(ctx, m);
	}
	/** Capitalised only at the start of sentences: the lowercase spelling. */
	form(w) {
		let best = w, n = 0;
		for (const [f, k] of this.forms.get(w) || []) if (k > n) { best = f; n = k; }
		return /^\p{Lu}\p{Ll}*$/u.test(best) && this.forms.get(w).has(w) ? w : best;
	}
}

/** The last two words before the end of `text`, when nothing but spaces separates them from it. */
function lastWords(text) {
	let a = "", b = "", end = 0;
	for (const m of text.matchAll(TOKEN)) {
		if (/[^ \t]/.test(text.slice(end, m.index))) a = b = "";
		end = m.index + m[0].length;
		a = b; b = m[0].toLowerCase();
	}
	return /[^ \t]/.test(text.slice(end)) ? ["", ""] : [a, b];
}

/**
 * How sure a guess must be, per sensitivity: `share` of the likely words with that start, `next` of the words seen
 * after the last ones (seen at least `seen` times); `lex`: weight of the word lists against the notes' own counts,
 * `common`: how frequent a list word must be to be shown. Tuned on real notes with .claude/work/completion-tune.js.
 */
const PREDICT = {
	fewer: { share: 0.8, next: 0.75, chain: 0.9, seen: 3, lex: 0.3, common: 1e-6 },
	balanced: { share: 0.65, next: 0.7, chain: 0.85, seen: 2, lex: 0.3, common: 1e-6 },
	more: { share: 0.55, next: 0.7, chain: 0.8, seen: 2, lex: 0.3, common: 1e-6 },
};

/**
 * What the student is likely typing at the end of `left`: {from, insert, first, ghost} where insert replaces
 * left.slice(from), first is its first word only, ghost the grey part. Null when unsure.
 * models: [[Phrases, weight]], the open note first. opts: level (a PREDICT key), phrases (words after the one typed),
 * refused(word) for words the student keeps turning down.
 */
function predict(models, left, { level = "balanced", phrases = true, refused = () => false, lex = null, fr = 0.5 } = {}) {
	const L = PREDICT[level] || PREDICT.balanced;
	const cnt = (w) => models.reduce((n, [m, k]) => n + (m.count.get(w) || 0) * k, 0);
	const total = models.reduce((n, [m, k]) => n + m.total * k, 0);
	const after = (ctx) => {
		const out = new Map();
		for (const [m, k] of models) for (const [w, n] of m.next.get(ctx) || []) out.set(w, (out.get(w) || 0) + n * k);
		return out;
	};
	const sum = (m) => { let t = 0; for (const n of m.values()) t += n; return t; };
	const form = (w, prev) => {
		for (const [m] of models) {
			const f = m.pairForms.get(`${prev} ${w}`);
			if (f && (m.next.get(prev).get(w) || 0) >= 2) return f;
		}
		const m = models.find(([x]) => x.count.has(w));
		return m ? m[0].form(w) : w;
	};
	// The next word only on strong evidence: seen often enough, and most of the time after these words.
	const sure = (a, b, share) => {
		for (const ctx of a ? [`${a} ${b}`, b] : [b]) {
			const m = after(ctx), t = sum(m);
			if (t < 2) continue;
			let best = "", n = 0;
			for (const [w, k] of m) if (k > n) { best = w; n = k; }
			return n >= L.seen && n / t >= share && !refused(best) ? best : "";
		}
		return "";
	};
	// Each word added to a phrase multiplies the risk: past the first guess, only near-certain words.
	const chain = (a, b, words) => {
		const first = words.length;
		for (let i = 0; phrases && i < 4; i++) {
			const w = sure(a, b, i || first ? L.chain : L.next);
			if (!w) break;
			words.push(form(w, b));
			[a, b] = [b, w];
		}
		// A phrase that ends on "to", "of", "the" stops before it: the next word is a guess.
		while (words.length > first && /^\p{Ll}{1,3}$/u.test(words[words.length - 1])) words.pop();
		return words;
	};
	const tail = /(?:^|[^\p{L}\p{N}'’_.-])(\p{L}[\p{L}\p{N}'’_.-]*)$/u.exec(left);
	if (!tail) {
		if (!phrases || !/[\p{L}\p{N}] $/u.test(left)) return null;
		const [a, b] = lastWords(left), words = b ? chain(a, b, []) : [];
		const insert = words.join(" ");
		return insert.length >= 3 ? { from: left.length, insert, first: words.length > 1 ? `${words[0]} ` : words[0], ghost: insert } : null;
	}
	const typed = tail[1], p = typed.toLowerCase();
	if (p.length < 2) return null;
	const [a, b] = lastWords(left.slice(0, left.length - typed.length));
	const tri = a ? after(`${a} ${b}`) : null, bi = b ? after(b) : null;
	const triT = tri ? sum(tri) : 0, biT = bi ? sum(bi) : 0;
	// Interpolated absolute discounting: each context keeps its counts minus D and passes what it took to the
	// shorter one, down to how common the word is in the notes and, faintly, in the language (the word lists).
	const D = 0.75, lexW = lex ? L.lex : 0;
	const uni = (w) => {
		const list = lexW ? lex.p(w, fr) : 0;
		return total ? (cnt(w) / total + lexW * list) / (1 + lexW) : list;
	};
	const pBi = (w) => (biT ? (Math.max((bi.get(w) || 0) - D, 0) + D * bi.size * uni(w)) / biT : uni(w));
	const pTri = (w) => (triT ? (Math.max((tri.get(w) || 0) - D, 0) + D * tri.size * pBi(w)) / triT : pBi(w));
	// A word is worth showing once the notes use it twice, or once if long, or the language uses it often enough.
	const known = (w) => cnt(w) >= 2 || (cnt(w) > 0 && w.length >= 7) || (lex && lex.p(w, fr) >= L.common);
	let best = "", top = 0, all = 0;
	const rated = new Map();
	// Every known word with this start competes, the typed word itself and short ones too ("an" against "analysis",
	// "date" against "database"), though only a word at least two letters longer is worth showing.
	const rate = (w) => {
		if (rated.has(w)) return;
		const s = pTri(w);
		rated.set(w, s);
		all += s;
		if (s > top && w.length >= Math.max(4, p.length + 2) && !refused(w)) { top = s; best = w; }
	};
	for (const [m] of models) for (const w of m.count.keys()) if (w.startsWith(p)) rate(w);
	if (lexW) for (const w of lex.withPrefix(p)) rate(w);
	if (!best) return null;
	if (top / all < L.share || !known(best)) {
		// "implem": implement, implementation, implemented each too unsure, but together they are the word; its stem
		// is offered, and typing goes on from there.
		for (let k = best.length; k >= Math.max(4, p.length + 2); k--) {
			const stem = best.slice(0, k);
			if (!rated.has(stem) || !known(stem) || refused(stem)) continue;
			let mass = 0;
			for (const [w, s] of rated) if (w.startsWith(stem)) mass += s;
			if (mass / all < L.share) continue;
			const f = form(stem, b), word = f === stem ? typed + stem.slice(typed.length) : f;
			return { from: left.length - typed.length, insert: word, first: word, ghost: word.slice(typed.length), stem: true };
		}
		return null;
	}
	const f = form(best, b);
	const word = f === best ? typed + best.slice(typed.length) : f;
	const words = chain(b, best, [word]);
	const insert = words.join(" ");
	return { from: left.length - typed.length, insert, first: words.length > 1 ? `${word} ` : word, ghost: insert.slice(typed.length) };
}

/** The folder of a course (Courses/Year/Semester/<course>), else the note's folder. */
function courseRoot(path) {
	const parts = path.split("/");
	if (parts[0] === "02 Academics" && parts[1] === "Courses" && parts.length > 5) return parts.slice(0, 5).join("/");
	return parts.length > 1 ? parts.slice(0, -1).join("/") : "";
}

class GhostText extends WidgetType {
	constructor(text, take) { super(); this.text = text; this.take = take; }
	eq(o) { return o.text === this.text; }
	toDOM() {
		const el = document.createElement("span");
		el.className = "sn-ghost";
		el.textContent = this.text;
		// A tap takes it on the phone, where there is no Tab key.
		el.addEventListener("pointerdown", (e) => { e.preventDefault(); this.take(); });
		return el;
	}
	ignoreEvent() { return true; }
}

const firstWord = (text) => ((/[\p{L}\p{N}'’_.-]+/u.exec(text) || [""])[0]).toLowerCase();

/** The single plain insertion `u` made at `pos`, else null. */
function typedAt(u, pos) {
	let text = null, n = 0;
	u.changes.iterChanges((fa, ta, fb, tb, ins) => { n++; if (fa === pos && ta === pos) text = ins.toString(); });
	return n === 1 ? text : null;
}

/** The grey completion after the cursor, while typing at the end of a line of a class note. Tab takes it, Ctrl+→ one word, Esc hides it. */
function completion(plugin) {
	const ghost = ViewPlugin.fromClass(class {
		constructor(view) { this.view = view; this.g = null; this.deco = Decoration.none; this.doc = null; }
		update(u) {
			if (!u.docChanged && !u.selectionSet && !u.focusChanged) return;
			if (this.keep) { const k = this.keep; this.keep = null; return this.show(k); }
			// The keyboard of a phone is still writing the word: no grey text in its way.
			if (u.view.composing) return this.show(null);
			const typed = u.transactions.some((tr) => tr.isUserEvent("input.type"));
			// Typing what the grey text says keeps it, shortened, as it was (no new guess, no flicker).
			const g = this.g, t = g && typed && typedAt(u, g.to);
			if (t && g.ghost.length > t.length && g.ghost.startsWith(t) && u.state.selection.main.head === g.to + t.length)
				return this.show({ ...g, to: g.to + t.length, ghost: g.ghost.slice(t.length) });
			let next = null;
			if (typed && u.view.hasFocus) try { next = this.guess(u.state); } catch (e) { console.warn("[StudyOS Notes] completion", e); }
			this.show(next);
		}
		show(g) {
			this.g = g;
			this.deco = g ? Decoration.set([Decoration.widget({ widget: new GhostText(g.ghost, () => this.take(true)), side: 1 }).range(g.to)]) : Decoration.none;
		}
		guess(state) {
			const s = plugin.settings, sel = state.selection.main;
			if (!s.ghost || !sel.empty || !plugin.isCourseNote(state)) return null;
			// Another suggestion list is open ([[links]], #tags, a plugin's): Tab and Enter are its.
			if (plugin.app.workspace.editorSuggest && plugin.app.workspace.editorSuggest.currentSuggest) return null;
			const line = state.doc.lineAt(sel.head), left = line.text.slice(0, sel.head - line.from), right = line.text.slice(left.length);
			// Not inside a word (closing ** ) " may follow), code, a table (Tab moves between cells), a link, a tag, a URL, or while the / or \ menu is open.
			if (right.trim() && !/^(?:\*{1,2}|_{1,2}|==|\)|["”»'’])\s*$/.test(right)) return null;
			if (/^\s*\|/.test(left) || /(?:^|\s)[/\\]\S*$|\[\[(?![^\]]*\]\])|(?:^|\s)#[^\s#]*$|:\/\/\S*$/.test(left) || inCode(state, sel.head)) return null;
			const info = state.field(editorInfoField, false), file = info && info.file;
			if (!file) return null;
			// The open note, without the word being typed, weighs double; rebuilt at most every 1.5 s.
			if (!this.doc || this.doc.path !== file.path || Date.now() - this.doc.at > 1500) {
				const cut = sel.head - (/[\p{L}\p{N}'’_.-]*$/u.exec(left) || [""])[0].length;
				this.doc = { path: file.path, at: Date.now(), model: new Phrases().add(plainText(`${state.doc.sliceString(0, cut)} . ${state.doc.sliceString(sel.head)}`)) };
			}
			const course = s.courseWords && plugin.coursePhrases(file);
			const refused = plugin.usage("refused"), lex = plugin.lexicon();
			const p = predict(course ? [[this.doc.model, 2], [course, 1]] : [[this.doc.model, 1]], left, {
				level: s.sensitivity, phrases: s.phrases, refused: (w) => ((refused[w] && refused[w].n) || 0) >= 2,
				lex, fr: lex ? lex.frShare(state.doc.sliceString(Math.max(0, sel.head - 400), sel.head)) : 0.5,
			});
			return p && { from: line.from + p.from, to: sel.head, insert: p.insert, ghost: p.ghost };
		}
		/** All of it, or its next word (with the space after it when more follows); the rest stays grey. */
		take(all) {
			const g = this.g;
			if (!g) return false;
			const part = all ? g.ghost : (/^\s*[^\s]+(?:\s(?=\S))?/.exec(g.ghost) || [g.ghost])[0];
			const text = g.insert.slice(0, g.insert.length - g.ghost.length + part.length), rest = g.ghost.slice(part.length);
			plugin.forget(firstWord(g.insert), "refused");
			this.keep = rest ? { ...g, to: g.from + text.length, ghost: rest } : null;
			this.view.dispatch({ changes: { from: g.from, to: g.to, insert: text }, selection: { anchor: g.from + text.length }, userEvent: "input.complete" });
			return true;
		}
		/** Esc: hidden, and a word turned down twice is not offered again (Settings › Forget). */
		refuse() {
			const w = firstWord(this.g.insert);
			if (w) plugin.remember(w, "refused");
			this.show(null);
			this.view.dispatch({});
			return true;
		}
	}, { decorations: (v) => v.deco });
	const run = (f) => (view) => { const v = view.plugin(ghost); return !!(v && v.g) && f(v); };
	return [ghost, Prec.highest(keymap.of([
		{ key: "Tab", run: run((v) => v.take(true)) },
		{ key: "Mod-ArrowRight", run: run((v) => v.take(false)) },
		{ key: "Escape", run: run((v) => v.refuse()) },
	]))];
}

// ---------- exponents and indices: x^{n+1}, a_{ij}, or the x² / x₂ buttons of the selection bar ----------

const SUP_MAP = { 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹", "+": "⁺", "-": "⁻", "=": "⁼", "(": "⁽", ")": "⁾", n: "ⁿ", i: "ⁱ", k: "ᵏ", x: "ˣ", T: "ᵀ", "*": "*" };
const SUB_MAP = { 0: "₀", 1: "₁", 2: "₂", 3: "₃", 4: "₄", 5: "₅", 6: "₆", 7: "₇", 8: "₈", 9: "₉", "+": "₊", "-": "₋", "=": "₌", "(": "₍", ")": "₎", i: "ᵢ", j: "ⱼ", k: "ₖ", n: "ₙ", m: "ₘ", x: "ₓ" };

/** Up or down: small Unicode characters when every character has one (x², q₀, aⁿ⁺¹), else <sup>…</sup> / <sub>…</sub>
 * (readable for words: element<sup>element</sup>). */
function toScript(text, kind) {
	const map = kind === "sup" ? SUP_MAP : SUB_MAP;
	const chars = [...text];
	if (chars.length && chars.every((c) => map[c])) return chars.map((c) => map[c]).join("");
	return `<${kind}>${text}</${kind}>`;
}

/** The selection goes up (sup) or down (sub); pressed again, it comes back. */
function toggleScript(view, kind) {
	const { from, to } = view.state.selection.main;
	const doc = view.state.doc;
	const inner = doc.sliceString(from, to);
	const open = `<${kind}>`, close = `</${kind}>`;
	const map = kind === "sup" ? SUP_MAP : SUB_MAP;
	const back = Object.fromEntries(Object.entries(map).map(([k, v]) => [v, k]));
	let out;
	if (doc.sliceString(from - open.length, from) === open && doc.sliceString(to, to + close.length) === close) {
		view.dispatch({ changes: { from: from - open.length, to: to + close.length, insert: inner }, selection: { anchor: from - open.length, head: to - open.length } });
		return view.focus();
	}
	if (inner.startsWith(open) && inner.endsWith(close)) out = inner.slice(open.length, -close.length);
	else if ([...inner].every((c) => back[c] && c !== "*")) out = [...inner].map((c) => back[c]).join("");
	else out = toScript(inner, kind);
	view.dispatch({ changes: { from, to, insert: out }, selection: { anchor: from, head: from + out.length } });
	view.focus();
}

/** Formatting off: the marks around and inside the selection go. */
function clearMarks(view) {
	const { from, to } = view.state.selection.main;
	const doc = view.state.doc;
	let a = from, b = to;
	for (let grew = true; grew;) {
		grew = false;
		for (const m of ["**", "==", "~~", "*", "`", "$", "<sup>", "<sub>"]) {
			const end = m.startsWith("<") ? m.replace("<", "</") : m;
			if (doc.sliceString(a - m.length, a) === m && doc.sliceString(b, b + end.length) === end) { a -= m.length; b += end.length; grew = true; }
		}
	}
	const clean = doc.sliceString(a, b).replace(/<\/?su[pb]>|\*\*|==|~~|\*|`|\$/g, "");
	view.dispatch({ changes: { from: a, to: b, insert: clean }, selection: { anchor: a, head: a + clean.length } });
	view.focus();
}

// ---------- highlighting: the bar over a selection ----------

function toggleWrap(view, mark) {
	const { from, to } = view.state.selection.main;
	const doc = view.state.doc;
	const inner = doc.sliceString(from, to);
	const n = mark.length;
	if (doc.sliceString(from - n, from) === mark && doc.sliceString(to, to + n) === mark) {
		view.dispatch({ changes: [{ from: from - n, to: from, insert: "" }, { from: to, to: to + n, insert: "" }], selection: { anchor: from - n, head: to - n } });
	} else if (inner.length > 2 * n && inner.startsWith(mark) && inner.endsWith(mark)) {
		view.dispatch({ changes: { from, to, insert: inner.slice(n, -n) }, selection: { anchor: from, head: to - 2 * n } });
	} else {
		// Spaces stay outside the marks (== word == does not render).
		const lead = inner.length - inner.trimStart().length, trail = inner.length - inner.trimEnd().length;
		const a = from + lead, b = to - trail;
		view.dispatch({ changes: [{ from: a, insert: mark }, { from: b, insert: mark }], selection: { anchor: a + n, head: b + n } });
	}
	view.focus();
}

/** Wrap a selection in a matched pair, or remove that exact pair when pressed again. */
function togglePair(view, open, close) {
	const { from, to } = view.state.selection.main;
	const doc = view.state.doc;
	const inner = doc.sliceString(from, to);
	if (doc.sliceString(from - open.length, from) === open && doc.sliceString(to, to + close.length) === close) {
		view.dispatch({ changes: [{ from: from - open.length, to: from, insert: "" }, { from: to, to: to + close.length, insert: "" }], selection: { anchor: from - open.length, head: to - open.length } });
	} else if (inner.startsWith(open) && inner.endsWith(close)) {
		view.dispatch({ changes: { from, to, insert: inner.slice(open.length, -close.length) }, selection: { anchor: from, head: to - open.length - close.length } });
	} else {
		view.dispatch({ changes: [{ from, insert: open }, { from: to, insert: close }], selection: { anchor: from + open.length, head: to + open.length } });
	}
	view.focus();
}

const MARKS = [["bold", "**", "Bold (Ctrl+B)"], ["highlighter", "==", "Highlight (Ctrl+Shift+H)"], ["italic", "*", "Italic (Ctrl+I)"], ["strikethrough", "~~", "Strike"], ["code", "`", "Code"]];
const MORE = [
	["superscript", "Exponent: x² (or type x^{…})", (v) => toggleScript(v, "sup")],
	["subscript", "Index: x₂ (or type x_{…})", (v) => toggleScript(v, "sub")],
	["braces", "Singleton set: {selection}", (v) => togglePair(v, "{", "}")],
	["sigma", "Math: $…$", (v) => toggleWrap(v, "$")],
	["braces", "Brace under it, with a label", (v) => braceUnder(v)],
	["remove-formatting", "Clear formatting", (v) => clearMarks(v)],
];

/** Horizontal brace: "a + b" becomes $\underbrace{a + b}_{\text{}}$, the cursor in the label. */
function braceUnder(view) {
	const { from, to } = view.state.selection.main;
	const inner = view.state.doc.sliceString(from, to).trim().replace(/^\$(.*)\$$/, "$1");
	const head = `$\\underbrace{${inner}}_{\\text{`;
	view.dispatch({ changes: { from, to, insert: `${head}}}$` }, selection: { anchor: from + head.length } });
	view.focus();
}

/** Vertical brace: the selected lines grouped by a "}" on their right, the cursor in the label. */
function braceLines(view) {
	const { state } = view, r = state.selection.main;
	const from = state.doc.lineAt(r.from).from, to = state.doc.lineAt(r.to).to;
	const rows = state.doc.sliceString(from, to).split("\n").map((l) => l.trim()).filter(Boolean)
		.map((l) => (/^\$[^$]+\$$/.test(l) ? l.slice(1, -1) : `\\text{${l.replace(/^[-*+]\s+/, "").replace(/[{}]/g, "\\$&")}}`));
	const head = `$$\\left.\\begin{array}{l} ${rows.join(" \\\\ ")} \\end{array}\\right\\}\\ \\text{`;
	view.dispatch({ changes: { from, to, insert: `${head}}$$` }, selection: { anchor: from + head.length } });
	view.focus();
}

function selectionBar(plugin) {
	const tips = (state) => {
		const r = state.selection.main;
		if (!plugin.settings.toolbar || r.empty || inCode(state, r.from)) return [];
		// Over several lines the bar has one tool: the brace that groups them.
		const lines = state.doc.lineAt(r.from).number !== state.doc.lineAt(r.to).number;
		return [{
			pos: r.from, above: true, strictSide: false, arrow: false,
			create: (view) => {
				const dom = document.createElement("div");
				dom.className = "sn-bar";
				if (lines) {
					const b = dom.createEl("button", { attr: { "aria-label": "Brace: group these lines, with a label" } });
					setIcon(b, "braces");
					b.addEventListener("mousedown", (e) => { e.preventDefault(); braceLines(view); });
					return { dom };
				}
				for (const [icon, mark, title] of MARKS) {
					const b = dom.createEl("button", { attr: { "aria-label": title } });
					setIcon(b, icon);
					b.addEventListener("mousedown", (e) => { e.preventDefault(); toggleWrap(view, mark); });
				}
				dom.createSpan({ cls: "sn-bar-sep" });
				for (const [icon, title, run] of MORE) {
					const b = dom.createEl("button", { attr: { "aria-label": title } });
					setIcon(b, icon);
					b.addEventListener("mousedown", (e) => { e.preventDefault(); run(view); });
				}
				return { dom };
			},
		}];
	};
	return StateField.define({
		create: tips,
		update: (v, tr) => (tr.docChanged || tr.selection ? tips(tr.state) : v),
		provide: (f) => showTooltip.computeN([f], (s) => s.field(f)),
	});
}

// ---------- notebook pages: one page per class day ----------
// A "> [!date] Wed 4 Nov · Lecture · 13:00–14:50" line starts a class; the classes of one day
// make one page. The editor shows one page at a time (reading view still shows the whole note).

const DAY_LINE = /^(?:### (?=[A-Z][a-z]{2} \d{1,2} [A-Z][a-z]{2} · )|> \[!date\] )(.+?)(?: · (.*))?$/;
const setPage = StateEffect.define();

function findPages(doc) {
	const pages = [];
	for (let n = 1; n <= doc.lines; n++) {
		const line = doc.line(n);
		const m = DAY_LINE.exec(line.text);
		if (!m) continue;
		const last = pages[pages.length - 1];
		const s = { from: line.from, label: (m[2] || "").trim() };
		if (last && last.date === m[1]) last.sessions.push(s);
		else pages.push({ date: m[1], from: line.from, sessions: [s] });
	}
	pages.forEach((p, i) => { p.to = i + 1 < pages.length ? pages[i + 1].from - 1 : doc.length; });
	return pages;
}

const pageAt = (pages, pos) => { for (let i = pages.length - 1; i >= 0; i--) if (pos >= pages[i].from) return i; return -1; };

class PageFoot extends WidgetType {
	constructor(pages, idx) { super(); this.pages = pages; this.idx = idx; }
	eq(o) { return o.idx === this.idx && o.pages.map((p) => p.date).join() === this.pages.map((p) => p.date).join(); }
	toDOM(view) {
		const dom = document.createElement("div");
		dom.className = "sn-page-foot";
		// No neighbour: an empty spacer keeps the page number centred.
		const go = (i, text, cls) => {
			if (!this.pages[i]) return dom.createSpan({ cls });
			const b = dom.createEl("button", { cls, text });
			b.addEventListener("mousedown", (e) => e.preventDefault());
			b.addEventListener("click", () => turnPage(view, i));
		};
		const p = this.pages[this.idx - 1], n = this.pages[this.idx + 1];
		go(this.idx - 1, p && `‹ ${p.date}`, "is-prev");
		dom.createSpan({ cls: "sn-page-num", text: `Page ${this.idx + 1} of ${this.pages.length}` });
		go(this.idx + 1, n && `${n.date} ›`, "is-next");
		return dom;
	}
}

function paged(pages, idx, all) {
	if (idx == null || idx < 0 || idx >= pages.length) idx = pages.length - 1;
	const deco = [];
	if (!all && pages.length > 1) {
		pages.forEach((p, i) => { if (i !== idx) deco.push(Decoration.replace({ block: true }).range(p.from, p.to)); });
		deco.push(Decoration.widget({ widget: new PageFoot(pages, idx), block: true, side: 1 }).range(pages[idx].to));
	}
	const sig = `${idx}|${all}|${pages.map((p) => p.date + p.sessions.map((s) => s.label).join("/")).join("|")}`;
	return { pages, idx, all: !!all, sig, deco: Decoration.set(deco, true) };
}

const pagesField = StateField.define({
	create: (state) => paged(findPages(state.doc)),
	update(v, tr) {
		const pages = tr.docChanged ? findPages(tr.state.doc) : v.pages;
		let { idx, all } = v, set = false;
		for (const e of tr.effects) if (e.is(setPage)) { ({ idx, all } = e.value); set = true; }
		if (!set && pages.length > v.pages.length) idx = pages.length - 1; // a new class day opens its page
		else if (!set && tr.selection && !all) { const j = pageAt(pages, tr.state.selection.main.head); if (j >= 0) idx = j; } // search, undo: the page follows the cursor
		return tr.docChanged || idx !== v.idx || all !== v.all ? paged(pages, idx, all) : v;
	},
	provide: (f) => EditorView.decorations.from(f, (v) => v.deco),
});

/** Opens page i (-1: every page) and scrolls to its top, or to `at` (a class line on it). */
function turnPage(view, i, at) {
	const { pages, idx } = view.state.field(pagesField);
	if (i < 0) return view.dispatch({ effects: setPage.of({ idx, all: true }) });
	if (!pages[i]) return;
	const top = at != null ? at : pages[i].from;
	// The cursor goes under the class line (on it, Obsidian would show the callout source).
	const cur = Math.min(view.state.doc.lineAt(top).to + 1, pages[i].to);
	view.dispatch({ effects: [setPage.of({ idx: i, all: false }), EditorView.scrollIntoView(top, { y: "start", yMargin: 48 })], selection: { anchor: cur } });
	view.focus();
}

// The lecture bar redraws when the page or the classes on it change.
const pagesChanged = EditorView.updateListener.of((u) => {
	const a = u.startState.field(pagesField, false), b = u.state.field(pagesField, false);
	if (a && b && a.sig !== b.sig) window.dispatchEvent(new CustomEvent("studyos:page"));
});

// ---------- plugin ----------

const CLEAN_PROMPT = `You clean up a university lecture note written fast in class (Obsidian markdown). Read and understand the whole note first, then rewrite it well formatted. Answer with the cleaned note only: no preamble, no code fence around it.

Rules:
- Keep every piece of content: never drop an idea, an example, an exercise or a step. Never invent content that is not in the note or that the note does not clearly imply. Short gaps in a derivation may be filled only when they are obvious.
- Correct errors: spelling, grammar, wrong formulas, wrong truth-table rows, wrong results. Keep the language of the note (English or French): never translate.
- Keep unchanged, character for character: any \`\`\`dataviewjs block, the "> [!date]" callout, embeds (![[...]]), links ([[...]]), images and tags.
- Structure: main parts are "## I. Title", "## II. Title"…; sections "### 1. Title"; subsections "#### a) Title". One idea per section, in the order of the lecture.
- Callouts (Obsidian syntax "> [!type] Title", every content line starting with "> "):
  [!definition] for each definition, [!example] for worked examples, [!note] for remarks, warnings and tips, [!exercise] for exercises (statement then solution), [!summary] at the end of each main part or of the note, listing the key points.
- Math in LaTeX: inline $...$, display $$...$$. Multi-step derivations in $$\\begin{aligned} ... \\end{aligned}$$ with one step per line and the reason on the right as "&& \\text{reason}". Final results in \\boxed{...}.
- Negation is written with a bar as in class: \\bar{p}, \\overline{p \\wedge q} (not \\neg), except where the note explains notations.
- Tables: markdown tables, truth tables with centred columns (:---:), 1 for true and 0 for false unless the note uses T/F.
- Lists with "-", short sentences, bold for the key terms the first time they appear. No emoji, no horizontal rules between every section.`;

const KEEP = `Keep unchanged, character for character: the markdown structure (headings, lists, tables, callouts), any \`\`\`dataviewjs block, the "> [!date]" callout, embeds (![[...]]), links ([[...]]), images, tags and LaTeX. Keep every piece of content. Answer with the note only: no preamble, no code fence around it.`;

/** "@ai add a table of …" on its own line: an instruction for Gemini, carried out where it stands. */
const AI_TAG = /^@ai\s+\S/m;
const AI_RULE = `

Instructions: a line that starts with "@ai " is an instruction from the student, not content. Carry it out at that spot of the note (for example "@ai add a table of the cases" puts that table there, built from the note), then remove the "@ai" line. If it asks for nothing that fits, just remove the line.`;

/** The Format modes: tidy is local and free, the others ask Gemini. */
const FORMAT_MODES = {
	tidy: { name: "Tidy spacing and markdown" },
	spell: { name: "Fix spelling and errors", effort: "low", prompt: `You proofread a university lecture note (Obsidian markdown). Fix spelling, grammar, punctuation and clear factual slips (a wrong sign, a wrong result). Do not reword sentences that are already correct and do not restructure. ${KEEP}` },
	rewrite: { name: "AI review and rephrase", effort: "high", prompt: `You review a university lecture note written fast in class (Obsidian markdown). Rephrase unclear or broken sentences into short, clear sentences in the language of the note (never translate), fix errors, and complete obvious half-written ideas. Do not add new content and keep the order of the lecture. ${KEEP}` },
	full: { name: "Full format", prompt: CLEAN_PROMPT },
};

/** Spacing and markdown slips, fixed locally: trailing spaces, piles of blank lines,
 * "##Title" headings, "*" or "+" bullets, a blank line before headings. Code and $$ math blocks are left as they are. */
function tidyMarkdown(body) {
	return body.split(/(^```[\s\S]*?^```[^\n]*$|^\s*\$\$[\s\S]*?\$\$[^\n]*$)/m).map((part, i) => i % 2 ? part : part
		.replace(/[ \t]+$/gm, "")
		.replace(/^(#{2,6})([^#\s])/gm, "$1 $2") // "#tag" and "#TODO" stay tags
		.replace(/^(\s*)[*+](\s+)/gm, "$1-$2")
		.replace(/([^\n])\n(#{1,6} )/g, "$1\n\n$2")
		.replace(/\n{3,}/g, "\n\n")).join("").trim() + "\n";
}

/**
 * A student can leave one or more short @ai lines in a lecture note, for
 * example "@ai add a comparison table". They are consumed by AI formatting
 * and do not end up as lecture content afterwards.
 */
function takeAiInstructions(body) {
	const instructions = [];
	let fenced = false;
	const text = String(body || "").split("\n").filter((line) => {
		if (/^\s*(```|~~~)/.test(line)) { fenced = !fenced; return true; }
		if (fenced) return true;
		const m = /^\s*@ai\s*:?[ \t]*(.+?)\s*$/i.exec(line);
		if (!m) return true;
		instructions.push(m[1]);
		return false;
	}).join("\n");
	return { text, instructions };
}

function aiFormatPrompt(base, instructions) {
	if (!instructions.length) return base;
	return `${base}\n\nThe student left these presentation instructions with @ai:\n${instructions.map((x) => `- ${x}`).join("\n")}\nFollow them only when they fit the note and the rules above. Do not let them remove content, alter protected markdown, invent facts, or override these rules.`;
}

/** Format the open note (mode: tidy | spell | rewrite | full). The frontmatter is kept as is; Ctrl+Z undoes. */
async function cleanNote(plugin, ed, mode = "full") {
	const s = plugin.settings;
	const text = ed.getValue();
	const fm = (text.match(/^---\n[\s\S]*?\n---\n?/) || [""])[0];
	const body = text.slice(fm.length);
	let m = FORMAT_MODES[mode] || FORMAT_MODES.full;
	// "@ai …" lines need Gemini, even in Tidy.
	if (AI_TAG.test(body)) m = { ...m, prompt: (m.prompt || `You tidy a university lecture note (Obsidian markdown): spacing and markdown slips only. ${KEEP}`) + AI_RULE };
	if (!body.trim()) return new Notice("Format note: the note is empty.");
	const put = (out) => { const last = ed.lastLine(); ed.replaceRange(fm + out, { line: 0, ch: 0 }, { line: last, ch: ed.getLine(last).length }); };
	if (!m.prompt) {
		const out = tidyMarkdown(body);
		if (out === body) return new Notice("Format note: nothing to tidy.");
		put(out);
		return new Notice("Note tidied. Ctrl+Z to undo.");
	}
	if (!aiReady(s)) return new Notice("Format note: add a Gemini or Groq key in Settings › StudyOS Notes.");
	const ai = takeAiInstructions(body);
	if (!ai.text.trim()) return new Notice("Format note: add lecture content below the @ai instruction.");
	const wait = new Notice(`${m.name}…`, 0);
	try {
		const { text: raw, model, provider } = await askAi(s, { systemInstruction: { parts: [{ text: aiFormatPrompt(m.prompt, ai.instructions) }] }, contents: [{ role: "user", parts: [{ text: ai.text }] }] }, m.effort || s.formatEffort || "high");
		const out = raw.replace(/^```(?:markdown|md)?\n([\s\S]*)\n```\s*$/, "$1").trim();
		if (!out) throw new Error("Empty answer.");
		if (ed.getValue() !== text) throw new Error("the note changed while cleaning; try again.");
		const last = ed.lastLine();
		ed.replaceRange(fm + out + "\n", { line: 0, ch: 0 }, { line: last, ch: ed.getLine(last).length });
		const done = ai.instructions.length ? ` · followed ${ai.instructions.length} @ai instruction${ai.instructions.length === 1 ? "" : "s"}` : "";
		const main = provider === "groq" ? s.groqModel || DEFAULTS.groqModel : geminiMain(s);
		new Notice(model === main ? `Note formatted${done}. Ctrl+Z to undo.` : `Note formatted with ${model} (${main} was busy)${done}. Ctrl+Z to undo.`);
	} catch (e) { new Notice(`Format note failed: ${e.message}`, 10000); }
	finally { wait.hide(); }
}

// The symbols key predates the blocks one and keeps its name, so the counts already saved stay.
const usageKey = (kind) => (kind === "symbols" ? "studyos-notes-usage" : `studyos-notes-${kind}`);

module.exports = class StudyOSNotes extends Plugin {
	async onload() {
		try { await this.start(); }
		catch (e) { this.report("load", e); }
	}
	/** Errors go to error.log next to this file, and on screen. */
	report(where, e) {
		console.error("[StudyOS Notes]", where, e);
		new Notice(`StudyOS Notes: ${where} failed: ${e && e.message}`, 10000);
		const path = `${this.manifest.dir}/error.log`;
		const line = `${new Date().toISOString()} ${where}: ${e && e.stack || e}
`;
		this.app.vault.adapter.read(path).catch(() => "").then((old) => this.app.vault.adapter.write(path, old + line));
	}
	/**
	 * After a drop or paste of files from disk: each vault file Obsidian creates in the next 20 s with the same extension
	 * and size is the copy; once its size is confirmed on disk, the original goes to the Recycle Bin. A locked original
	 * is said once and kept.
	 */
	moveOriginals(dt) {
		if (this.settings.moveDropped === false || !dt || !dt.files || !dt.files.length) return;
		let electron;
		try { electron = require("electron"); } catch (e) { return; }
		const base = String(this.app.vault.adapter.basePath || "");
		const list = [...dt.files]
			.map((f) => ({ size: f.size, ext: (f.name.match(/\.([^.]+)$/) || [, ""])[1].toLowerCase(), path: f.path || (electron.webUtils && electron.webUtils.getPathForFile ? electron.webUtils.getPathForFile(f) : "") }))
			.filter((x) => x.path && (!base || !x.path.startsWith(base)));
		if (!list.length) return;
		const ref = this.app.vault.on("create", async (file) => {
			const x = list.find((o) => !o.done && o.ext === String(file.extension || "").toLowerCase());
			if (!x) return;
			const st = await this.app.vault.adapter.stat(file.path).catch(() => null);
			if (!st || st.size !== x.size) return;
			x.done = true;
			try { await electron.shell.trashItem(x.path); }
			catch (e) { new Notice(`${x.path} is in your vault now, but the original could not go to the Recycle Bin (open elsewhere or locked). Delete it there when you can.`, 10000); }
			if (list.every((o) => o.done)) this.app.vault.offref(ref);
		});
		setTimeout(() => this.app.vault.offref(ref), 20000);
	}

	/**
	 * Timetables sent to Hivi: he leaves .studyos/import-jobs/<id>.json; StudyOS imports the PDF here (the week, its
	 * sessions, new courses; the PDF moves to Timetable/PDF) without asking, and the outcome goes to
	 * .studyos/photo-done/<id>.json, where Hivi edits his Telegram message with it.
	 */
	async importJobs() {
		const a = this.app.vault.adapter, dir = ".studyos/import-jobs";
		if (this.importing || !(await a.exists(dir))) return;
		this.importing = true;
		try {
			for (const p of (await a.list(dir)).files.filter((f) => f.endsWith(".json"))) {
				let job;
				try { job = JSON.parse(await a.read(p)); } catch (e) { await a.remove(p); continue; }
				const out = { kind: "timetable", text: "", note: "" };
				try {
					const file = this.app.vault.getAbstractFileByPath(job.file);
					if (!file) throw new Error(`le PDF n'est plus dans le coffre (${job.file})`);
					if (!(window.__studyos && window.__studyos.mod)) {
						const code = await a.read("00 System/scripts/studyos/views/_load.js");
						await new (Object.getPrototypeOf(async () => {}).constructor)("app", code)(this.app);
					}
					const core = window.__studyos.mod.core, said = [];
					// The student sent it on purpose: a week already imported is replaced, a choice takes the first answer.
					const ui = { notify: (t) => said.push(String(t)), confirm: async () => true, pick: async (labels, values) => (values || labels)[0], form: async () => { throw new Error("une question à te poser dans Obsidian"); } };
					const r = await core.runEndpoint(this.app, "importTimetable", { file, force: true, ui });
					if (!r) throw new Error(said.join(" ") || "l'import n'a rien donné");
					const weekNote = r.path || (r.file && r.file.path) || "";
					const created = (r.created || []).length ? ` Nouveau cours : ${r.created.join(", ")}.` : "";
					out.text = `Emploi du temps importé : semaine ${r.week ? r.week.number : ""}${r.replaced ? " (remplacée)" : ""}, ${r.page ? r.page.sessions.length : "?"} cours pour ta classe.${created} Tes rappels de cours suivent.`;
					out.note = weekNote;
				} catch (e) {
					out.text = `Je n'ai pas pu importer l'emploi du temps : ${e.message}. Il est dans ton Inbox, le bouton Import le reprend.`;
				}
				await a.mkdir(".studyos/photo-done").catch(() => {});
				await a.write(`.studyos/photo-done/${job.id}.json`, JSON.stringify(out));
				await a.remove(p);
			}
		} finally { this.importing = false; }
	}

	/** This device's keys file (never synced), and the one-time copy of keys still in data.json. */
	async readSecrets(data) {
		const a = this.app.vault.adapter, p = `${this.manifest.dir}/${SECRETS_FILE}`;
		let local = {};
		try { local = JSON.parse(await a.read(p)); } catch (e) { /* first run on this device */ }
		if (SECRET_FIELDS.some((k) => data && data[k] && !local[k])) {
			for (const k of SECRET_FIELDS) if (data[k] && !local[k]) local[k] = data[k];
			await a.write(p, JSON.stringify(local, null, 2));
		}
		// Syncthing must not carry this file to the other devices: its rule goes in this device's .stignore.
		try {
			const ig = (await a.exists(".stignore")) ? await a.read(".stignore") : null;
			if (ig !== null && !ig.split(/\r?\n/).includes(STIGNORE_RULE)) await a.write(".stignore", `${ig.replace(/\s*$/, "\n")}// This device's AI keys (StudyOS Notes)\n${STIGNORE_RULE}\n`);
		} catch (e) { console.warn("[StudyOS Notes] .stignore:", e.message); }
		return local;
	}
	async loadSettings() {
		const data = (await this.loadData()) || {};
		this.settings = Object.assign({}, DEFAULTS, mergeSecrets(data, await this.readSecrets(data)));
	}

	async start() {
		await this.loadSettings();
		setStyle(this.settings.style);
		this.symbols = SYMBOLS;
		this.registerEditorSuggest(new SlashSuggest(this));
		this.registerEditorSuggest(new SymbolSuggest(this));
		this.registerEditorExtension([typing(this), typoUndo(this), completion(this), headingKeys(this), letteredLists(), selectionBar(this), tableBar(), Prec.highest(pagesField), pagesChanged]);
		const cmd = (id, name, run, hotkeys) => this.addCommand({ id, name, editorCallback: (ed) => run(ed), hotkeys });
		cmd("highlight", "Highlight the selection", (ed) => toggleWrap(ed.cm, "=="), [{ modifiers: ["Mod", "Shift"], key: "H" }]);
		cmd("row-below", "Table: add a row below", (ed) => tableCommand(ed, "rowBelow"), [{ modifiers: ["Mod", "Alt"], key: "ArrowDown" }]);
		cmd("col-right", "Table: add a column on the right", (ed) => tableCommand(ed, "colRight"), [{ modifiers: ["Mod", "Alt"], key: "ArrowRight" }]);
		cmd("del-row", "Table: delete this row", (ed) => tableCommand(ed, "delRow"));
		cmd("del-col", "Table: delete this column", (ed) => tableCommand(ed, "delCol"));
		cmd("table", "Insert a table", (ed) => new TableModal(this.app, ed, ed.getCursor()).open(), [{ modifiers: ["Mod", "Alt"], key: "T" }]);
		cmd("renumber", "Renumber headings (I. / 1. / a))", (ed) => new Notice(renumberEditor(ed) ? "Headings renumbered." : "Headings already in order."));
		cmd("clean", "Format note (Gemini)", (ed) => cleanNote(this, ed));
		for (const [mode, m] of Object.entries(FORMAT_MODES)) if (mode !== "full") cmd(`clean-${mode}`, `Format note: ${m.name}`, (ed) => cleanNote(this, ed, mode));
		// For the lecture bar: the day pages of an open note, and turning them.
		const views = (path) => this.app.workspace.getLeavesOfType("markdown").filter((l) => l.view.file && l.view.file.path === path).map((l) => l.view.editor && l.view.editor.cm).filter(Boolean);
		this.pages = {
			info: (path) => {
				const v = views(path)[0], s = v && v.state.field(pagesField, false);
				// session: the class of the day the cursor is in.
				const head = v && v.state.selection.main.head, day = s && s.pages[s.idx];
				const session = day ? day.sessions.reduce((k, x, j) => (head >= x.from ? j : k), 0) : 0;
				return s ? { idx: s.idx, all: s.all, session, pages: s.pages.map((p) => ({ date: p.date, text: v.state.doc.sliceString(p.from, p.to), sessions: p.sessions.map((x) => x.label) })) } : null;
			},
			show: (path, i, session) => { for (const v of views(path)) { const p = v.state.field(pagesField).pages[i]; turnPage(v, i, p && session != null && p.sessions[session] ? p.sessions[session].from : null); } },
		};
		// The same moves from the keyboard (command palette, or a hotkey you set).
		const step = (d) => (ed) => { const s = ed.cm.state.field(pagesField); turnPage(ed.cm, s.all ? s.idx : s.idx + d); };
		cmd("page-prev", "Pages: previous class day", step(-1));
		cmd("page-next", "Pages: next class day", step(1));
		cmd("page-all", "Pages: show every day / one day per page", (ed) => { const s = ed.cm.state.field(pagesField); turnPage(ed.cm, s.all ? s.idx : -1); });
		cmd("brace", "Brace the selection, with a label", (ed) => { const { state } = ed.cm, r = state.selection.main; (state.doc.lineAt(r.from).number !== state.doc.lineAt(r.to).number ? braceLines : braceUnder)(ed.cm); });
		// For StudyOS scripts: the Obsidian API (dataviewjs cannot require it).
		this.obsidian = require("obsidian");
		// For StudyOS scripts (scanned timetables): Gemini with this plugin's key and model fallbacks.
		this.gemini = (body, effort) => {
			if (!aiReady(this.settings)) throw new Error("add a Gemini or Groq key in Settings › StudyOS Notes.");
			return askAi(this.settings, body, effort);
		};
		// In the note's ⋯ menu and right-click menu: Format note.
		const formatItem = (menu, ed) => menu.addItem((i) => i.setTitle("Format note").setIcon("sparkles").onClick(() => cleanNote(this, ed)));
		this.registerEvent(this.app.workspace.on("editor-menu", (menu, ed) => { if (this.isCourseNote(ed.cm.state)) formatItem(menu, ed); }));
		this.registerEvent(this.app.workspace.on("file-menu", (menu, file, source, leaf) => {
			const ed = leaf && leaf.view && leaf.view.editor;
			if (ed && leaf.view.file === file && this.isCourseNote(ed.cm.state)) formatItem(menu, ed);
		}));
		cmd("insert", "Insert a block", (ed) => { const p = ed.getCursor(); ed.replaceRange("/", p); ed.setCursor({ line: p.line, ch: p.ch + 1 }); });
		this.registerEvent(this.app.vault.on("modify", (f) => {
			for (const [root, c] of this._phrases || []) if (!root || f.path.startsWith(`${root}/`)) c.stale = true;
		}));
		this.addSettingTab(new Settings(this));
		// Photos → notes: camera / import, an offline queue read when online, a review before inserting.
		this.photos = new Photos(this);
		this.addRibbonIcon("camera", "Photos → notes", () => this.photos.capture());
		this.photoStatus = this.addStatusBarItem();
		this.photoStatus.addClass("mod-clickable");
		this.photoStatus.addEventListener("click", () => this.photos.reviewNext());
		this.addCommand({ id: "photo-camera", name: "Photos → notes: take photos", callback: () => this.photos.capture({ camera: true }) });
		this.addCommand({ id: "photo-import", name: "Photos → notes: import photos (gallery, a friend's notes)", callback: () => this.photos.capture({ camera: false }) });
		this.addCommand({ id: "photo-review", name: "Photos → notes: review what was read", callback: () => this.photos.reviewNext() });
		this.addCommand({ id: "attach", name: "Attach a photo or file to this note", icon: "paperclip", callback: () => this.attach() });
		this.addCommand({ id: "quick-search", name: "Quick search: courses, lectures, TD, TP, exams, assignments", icon: "search", hotkeys: [{ modifiers: ["Mod", "Shift"], key: "K" }], callback: () => new QuickSearch(this.app).open() });
		// Phone ↔ PC: conflict copies merged as Syncthing drops them, duplicate lectures merged, numbers kept unique.
		this.sync = new SyncGuard(this);
		this.app.workspace.onLayoutReady(() => {
			this.photos.process();
			if (this.settings.autocorrect || this.settings.ghost) this.lexicon();
			// The vault opens on the boards or the note, not on the side panels (they open from the ribbon or Ctrl+\\).
			if (!this.app.isMobile) { const ws = this.app.workspace; if (ws.leftSplit) ws.leftSplit.collapse(); if (ws.rightSplit) ws.rightSplit.collapse(); }
			this.photos.loadCore().then((core) => {
				const w = window.__studyos;
				if (core && w && window.__studyosCmds !== w.key && core.registerCommands(this.app)) window.__studyosCmds = w.key;
			}).catch((e) => console.error("[StudyOS Notes] StudyOS commands", e));
			this.sync.scan().catch((e) => console.error("[StudyOS Notes] sync", e));
			let later = 0;
			this.registerEvent(this.app.vault.on("create", (f) => {
				if (CONFLICT.test(f.path)) setTimeout(() => this.sync.conflict(f), 2000);
				else if (/\/Lectures\//.test(f.path)) { clearTimeout(later); later = setTimeout(() => this.sync.lectures(), 8000); }
			}));
		});
		this.registerDomEvent(window, "online", () => this.photos.process());
		this.registerInterval(window.setInterval(() => this.photos.process(), 5 * 60 * 1000));
		if (!this.app.isMobile) {
			this.app.workspace.onLayoutReady(() => this.importJobs().catch((e) => console.warn("[StudyOS] timetable job", e)));
			this.registerInterval(window.setInterval(() => this.importJobs().catch((e) => console.warn("[StudyOS] timetable job", e)), 10000));
		}
		// Files dropped or pasted from the computer: Obsidian writes its copy, then the original goes to the Recycle Bin.
		if (!this.app.isMobile) {
			this.registerDomEvent(document, "drop", (e) => this.moveOriginals(e.dataTransfer), true);
			this.registerDomEvent(document, "paste", (e) => this.moveOriginals(e.clipboardData), true);
		}
		if (!this.app.isMobile) {
			this.app.workspace.onLayoutReady(() => this.heartbeat());
			this.registerInterval(window.setInterval(() => this.heartbeat(), 5 * 60 * 1000));
		}
	}
	/** Obsidian open on the PC: tell Hivi's cloud relay (so it can say "PC on, bot stopped") and wake the bot if it stopped. */
	async heartbeat() {
		const req = window.require, fs = req("fs"), path = req("path"), os = req("os");
		// Syncthing starts with Obsidian on the PC (the student's choice, 2026-11-22), hidden.
		this.photos.loadCore().then((core) => core && core.syncModule && core.syncModule(this.app)).then((S) => S && S.startWithObsidian(this.app)).catch(() => {});
		let cfg = {};
		try { cfg = JSON.parse(fs.readFileSync(path.join(os.homedir(), ".studyos/config.json"), "utf8")); } catch (e) { return; }
		if (cfg.STUDYOS_URL && cfg.STUDYOS_PC_KEY)
			requestUrl({ url: `${cfg.STUDYOS_URL}/beat`, method: "POST", headers: { authorization: `Bearer ${cfg.STUDYOS_PC_KEY}`, "content-type": "application/json" }, body: JSON.stringify({ who: "obsidian" }), throw: false }).catch(() => {});
		const up = await requestUrl({ url: "http://127.0.0.1:47821/api/status", headers: { "x-studyos": "1" }, throw: false }).then((r) => r.status === 200, () => false);
		if (up || !cfg.TG_TOKEN || Date.now() - (this.wokeAt || 0) < 10 * 60 * 1000) return;
		const script = path.join(this.app.vault.adapter.getBasePath(), "00 System/scripts/tools/telegram-inbox.js");
		if (!fs.existsSync(script)) return;
		this.wokeAt = Date.now();
		req("child_process").spawn("node", [script], { detached: true, stdio: "ignore", windowsHide: true, cwd: os.homedir() }).on("error", () => {}).unref();
		console.log("[StudyOS Notes] Hivi was not running: started him");
	}
	async save() {
		const { data, local } = splitSecrets(this.settings, (await this.loadData()) || {});
		await this.app.vault.adapter.write(`${this.manifest.dir}/${SECRETS_FILE}`, JSON.stringify(local, null, 2));
		await this.saveData(data);
	}
	/** Hivi writes routes and models into data.json, and keys into secrets.local.json: picked up without a restart. */
	async onExternalSettingsChange() { await this.loadSettings(); }
	/** Attach: the file picker; photos are made lighter and go to the course's Photos folder, at the cursor. */
	async attach() {
		const file = this.app.workspace.getActiveFile();
		const core = await this.photos.loadCore();
		if (!core || !file) return new Notice("Open a note first.");
		return core.runEndpoint(this.app, "attach", { file });
	}
	/** "/Class now": a dated class in the open lecture, from the timetable when it lists one, else at the current time. */
	async classNow() {
		const file = this.app.workspace.getActiveFile();
		const core = await this.photos.loadCore();
		if (!core || !file) return new Notice("Open a lecture first.");
		return core.runEndpoint(this.app, "classHere", { file });
	}
	/** Numbered headings only in class notes (lectures, anything under 02 Academics/Courses except the course pages). */
	isCourseNote(state) {
		const info = state.field(editorInfoField, false);
		const f = info && info.file;
		if (!f) return false;
		const type = (this.app.metadataCache.getFileCache(f) || {}).frontmatter?.type;
		return ["lecture", "class-note"].includes(type) || (type !== "course" && f.path.startsWith("02 Academics/Courses/"));
	}
	/** Symbols and blocks you use, per device: kept out of the synced settings so phone and PC never fight over it. */
	usage(kind = "symbols") {
		this._usage = this._usage || {};
		if (!this._usage[kind]) this._usage[kind] = (this.app.loadLocalStorage && this.app.loadLocalStorage(usageKey(kind))) || {};
		return this._usage[kind];
	}
	remember(c, kind = "symbols") {
		const u = this.usage(kind);
		u[c] = { n: ((u[c] && u[c].n) || 0) + 1, t: Date.now() };
		if (this.app.saveLocalStorage) this.app.saveLocalStorage(usageKey(kind), u);
	}
	forget(c, kind = "symbols") {
		const u = this.usage(kind);
		if (!(c in u)) return;
		delete u[c];
		if (this.app.saveLocalStorage) this.app.saveLocalStorage(usageKey(kind), u);
	}
	/** Completion and typo fixes start over: words refused or kept, and the course models (rebuilt from the notes on next use). */
	forgetWriting() {
		for (const kind of ["refused", "keep"]) {
			this._usage = this._usage || {};
			this._usage[kind] = {};
			if (this.app.saveLocalStorage) this.app.saveLocalStorage(usageKey(kind), {});
		}
		this._phrases = null;
	}
	/** The words of a note's course (its notes and Hivi's notes on it) for completion; null until built. Rebuilt at most once a minute after a change. */
	coursePhrases(file) {
		const root = courseRoot(file.path);
		return root ? this.phrases(root, 60000) : null;
	}
	/** The words of every note: a weaker voice for completion, and the student's own words for typo fixes. Rebuilt at most every 10 minutes. */
	vaultPhrases() {
		return this.phrases("", 600000);
	}
	/** The bundled English and French word lists; null until read (once, in the background). */
	lexicon() {
		if (this._lex === undefined) {
			this._lex = null;
			const read = (lang) => this.app.vault.adapter.read(`${this.manifest.dir}/words/${lang}.txt`).catch(() => "");
			Promise.all([read("en"), read("fr")])
				.then(([en, fr]) => { this._lex = new Lexicon({ en, fr }); })
				.catch((e) => console.warn("[StudyOS Notes] word lists", e));
		}
		return this._lex;
	}
	phrases(root, every) {
		this._phrases = this._phrases || new Map();
		let c = this._phrases.get(root);
		if (!c) this._phrases.set(root, (c = { model: null, stale: true, at: 0, building: false }));
		if (c.stale && !c.building && Date.now() - c.at > every) {
			c.building = true;
			this.buildPhrases(root)
				.then((m) => { c.model = m; c.stale = false; })
				.catch((e) => console.warn("[StudyOS Notes] course words", e))
				.finally(() => { c.building = false; c.at = Date.now(); });
		}
		return c.model;
	}
	async buildPhrases(root) {
		const m = new Phrases(), files = this.app.vault.getMarkdownFiles().filter((f) => (!root || f.path.startsWith(`${root}/`)) && !f.path.endsWith(".excalidraw.md"));
		const known = root && this.app.vault.getAbstractFileByPath(`00 System/Hivi/knowledge/${root.split("/").pop()}.md`);
		if (known) files.push(known);
		for (let i = 0; i < files.length; i++) {
			m.add(plainText(await this.app.vault.cachedRead(files[i])));
			if (i % 20 === 19) await new Promise((r) => setTimeout(r, 0)); // typing stays smooth while a big course is read
		}
		return m;
	}
	run(id, missing) {
		if (this.app.commands.findCommand(id)) this.app.commands.executeCommandById(id);
		else new Notice(missing);
	}
	async beside(ed, pos, path) {
		put(ed, pos, `![[${path}]]`, "\n");
		const f = this.app.vault.getAbstractFileByPath(path);
		if (f) await this.app.workspace.getLeaf("split", "vertical").openFile(f);
	}
	/** A dark Excalidraw drawing in <Course>/Drawings, shown in the note, opened beside it. */
	async drawing(ed, pos) {
		const file = this.app.workspace.getActiveFile();
		const EA = window.ExcalidrawAutomate;
		const ea = EA && EA.getAPI ? EA.getAPI() : EA;
		if (!file || !ea || typeof ea.create !== "function") return new Notice("Excalidraw is off: turn it on in Settings > Community plugins.");
		const folder = folderOf(file, "Drawings");
		await ensureFolder(this.app, folder);
		const name = freeName(this.app, folder, `${file.basename} · drawing`, "excalidraw.md");
		ea.canvas.theme = "dark"; // Excalidraw's dark mode (the white page is shown dark)
		const path = await ea.create({ filename: name, foldername: folder, silent: true });
		await this.beside(ed, pos, path);
	}
	/** A canvas in <Course>/Maps with the note on it, linked in the note, opened beside it. */
	async canvas(ed, pos) {
		const file = this.app.workspace.getActiveFile();
		if (!file) return;
		const folder = folderOf(file, "Maps");
		await ensureFolder(this.app, folder);
		const path = `${folder}/${freeName(this.app, folder, `${file.basename} · map`, "canvas")}.canvas`;
		await this.app.vault.create(path, JSON.stringify({ nodes: [{ id: "note", type: "file", file: file.path, x: -200, y: -150, width: 400, height: 300 }], edges: [] }, null, "\t"));
		await this.beside(ed, pos, path);
	}
};

class Settings extends PluginSettingTab {
	constructor(plugin) { super(plugin.app, plugin); this.plugin = plugin; }
	display() {
		const el = this.containerEl;
		el.empty();
		const s = this.plugin.settings;
		const toggle = (key, name, desc) => new Setting(el).setName(name).setDesc(desc).addToggle((t) => t.setValue(s[key]).onChange(async (v) => { s[key] = v; await this.plugin.save(); }));
		toggle("numbering", "Numbered headings", "## + space starts a numbered part, ### a section, #### a subsection…; the numbers stay in order.");
		new Setting(el).setName("Numbering style").setDesc("Parts · sections · subsections · sub-subsections. Changing it renumbers the note you are in.")
			.addDropdown((d) => {
				for (const [k, v] of Object.entries(STYLES)) d.addOption(k, v.label);
				d.setValue(s.style).onChange(async (v) => {
					s.style = v; setStyle(v); await this.plugin.save();
					const ed = this.app.workspace.activeEditor && this.app.workspace.activeEditor.editor;
					if (ed) renumberEditor(ed);
				});
			});
		toggle("moveDropped", "Move dropped files", "A file dropped or pasted from your computer lives in the vault only: once it is copied in, the original goes to the Recycle Bin.");
		toggle("arrows", "Arrows and signs", "-> → · => ⇒ · <-> ↔ · <=> ⇔ · <= ≤ · >= ≥ · != ≠ (Ctrl+Z gives the text back).");
		toggle("scripts", "Powers and indices", "x^2 → x² · q_0 → q₀ · x^{n+1} → xⁿ⁺¹ · e^{word} → e<sup>word</sup>");
		toggle("toolbar", "Bar over a selection", "Bold, highlight, italic, strike, code.");
		toggle("shortcuts", "Line-start shortcuts", "In class notes, at the start of a line: def: ex: thm: note: exam: meth: exo: sol: sum: (French words too) start that block; !! + space a key point, ?? + space a question. Alt+1…4 make the line a part…sub-subsection, Alt+0 plain text, Tab / Shift+Tab move a heading down / up a level.");
		toggle("fixes", "Typing fixes", "In class notes: a space after a comma or a full stop, a capital at the start of a sentence, no double space (Ctrl+Z gives the text back).");

		// Learned from your own notes, any language they are in; nothing leaves the device.
		new Setting(el).setName("Writing help").setDesc("In class notes. Learned from what you already wrote in the course, offline, in whatever language you write.").setHeading();
		toggle("ghost", "Word completion", "The rest of a word shows in grey after the cursor when it is clear which word you mean. Tab takes it, Ctrl+→ one word, Esc hides it (refused twice, it stops coming back).");
		toggle("phrases", "Predict next words", "After a space, the words that usually follow in your notes (\"Domain Name System\"). Off: only the word you are typing.");
		new Setting(el).setName("How often to suggest").setDesc("Fewer: only when it is almost sure (right about 7 times in 10). More: suggests sooner, wrong more often.")
			.addDropdown((d) => d.addOptions({ fewer: "Fewer, surer", balanced: "Balanced", more: "More" }).setValue(s.sensitivity).onChange(async (v) => { s.sensitivity = v; await this.plugin.save(); }));
		toggle("courseWords", "Learn from the course's notes", "Use every note of the course and Hivi's notes on it, not only the note you are in.");
		toggle("autocorrect", "Fix obvious typos", "On a computer, after a space: a word one letter off from the only likely word (\"protocl\" → \"protocol\"). Words you use in your notes are never touched. Backspace right after gives your word back and keeps it. Languages: Settings › Editor › spellcheck. On a phone the keyboard does this.");
		new Setting(el).setName("Forget what writing help learned").setDesc("Words you refused or kept come back to normal; course words are read again from the notes.")
			.addButton((b) => b.setButtonText("Forget").onClick(() => { this.plugin.forgetWriting(); new Notice("Writing help starts over."); }));

		// AI per task, shared with Hivi (he reads and writes these same settings): both keys, a route per task, status.
		new Setting(el).setName("AI").setHeading();
		const fs = !this.app.isMobile && window.require ? window.require("fs") : null;
		let st = {};
		try { st = fs ? JSON.parse(fs.readFileSync(window.require("path").join(window.require("os").homedir(), ".studyos/ai-status.json"), "utf8")) : {}; } catch (e) { /* Hivi has not run yet */ }
		const when = (t) => (t ? window.moment(t).calendar(null, { sameDay: "HH:mm", lastDay: "[yesterday] HH:mm", nextDay: "[tomorrow] HH:mm", sameElse: "D MMM HH:mm" }) : "");
		const statusOf = (p) => {
			const x = st[p] || {};
			if (x.bad) return `Key refused (${when(x.bad)}): paste a new one.`;
			if (x.spentUntil > Date.now()) return `Limit reached, back ${when(x.spentUntil)}.`;
			if (x.ok) return `Working · last answer ${when(x.ok)}.`;
			return "";
		};
		const keyRow = (field, name, where, provider) => {
			const set = new Setting(el).setName(name).setDesc([where, statusOf(provider)].filter(Boolean).join(" · "));
			set.addText((t) => {
				t.inputEl.type = "password";
				t.setPlaceholder("paste the key").setValue(s[field]).onChange(async (v) => { s[field] = v.trim(); await this.plugin.save(); });
				t.inputEl.addEventListener("blur", () => this.display());
			});
			set.addButton((b) => b.setButtonText("Test").onClick(async () => {
				b.setDisabled(true);
				try { await testReader(s, provider); new Notice(`${name}: works.`); } catch (e) { new Notice(`${name}: not working (${e.message}).`, 8000); }
				b.setDisabled(false);
			}));
			if ((st[provider] || {}).bad) set.descEl.addClass("mod-warning");
		};
		keyRow("groqKey", "Groq key", "console.groq.com › API Keys. Fast: chat, actions, voice notes, text files.", "groq");
		keyRow("apiKey", "Gemini key", "aistudio.google.com › Get API key. Reads photos, scans and long documents best.", "gemini");
		// Older versions stored the keys in the synced settings file. They now stay on each device; this removes the
		// synced copy once every device has opened Obsidian (each keeps its own then).
		if (!s.keysDeviceOnly) new Setting(el).setName("Keep the keys on each device only")
			.setDesc("Your keys are still in the settings file that syncs to your other devices. Open Obsidian once on each device first, then press this: each device keeps its own copy, and the synced file no longer holds them.")
			.addButton((b) => b.setButtonText("Keep on devices only").onClick(async () => { s.keysDeviceOnly = true; await this.plugin.save(); new Notice("Keys kept on this device only. The synced settings no longer hold them."); this.display(); }));
		if (!s.apiKey !== !s.groqKey) new Setting(el).setDesc(s.apiKey ? "Only Gemini: everything goes there, and nothing takes over when its daily quota runs out. A Groq key (free) adds speed and a fallback." : "Only Groq: scanned PDFs can't be read (send photos of the pages), and nothing takes over at its rate limit. A Gemini key (free) adds both.");
		const route = (task, name, desc) => new Setting(el).setName(name).setDesc(desc).addDropdown((d) => {
			d.addOption("auto", "Auto (recommended)").addOption("groq", "Groq first").addOption("gemini", "Gemini first");
			d.setValue((s.aiRoutes || {})[task] || "auto").onChange(async (v) => {
				s.aiRoutes = Object.assign({}, s.aiRoutes);
				if (v === "auto") delete s.aiRoutes[task]; else s.aiRoutes[task] = v;
				await this.plugin.save();
			});
		});
		route("chat", "Chat and actions", "Hivi's answers and the things you ask him to do. Auto: Groq, then Gemini.");
		route("files", "Photos and files", "Notebook pages, photos, PDFs, scanned timetables, syllabus. Auto: Gemini, then Groq.");
		route("writing", "Long writing", "Format note, long explanations. Auto: Gemini, then Groq.");
		route("voice", "Voice notes", "Hivi on Telegram. Auto: Groq Whisper, then Gemini.");
		if (st.last) new Setting(el).setDesc(`Last answer: ${st.last.provider === "groq" ? "Groq" : "Gemini"} for ${st.last.task}, ${when(st.last.at)}.`);

		// A dropdown of the models a key can use, loaded from the provider; the saved choice stays even if it isn't listed.
		const modelPicker = (key, name, desc, provider) => {
			const set = new Setting(el).setName(name).setDesc(desc);
			set.addDropdown((d) => {
				d.addOption(s[key], s[key]).setValue(s[key]).onChange(async (v) => { s[key] = v; await this.plugin.save(); });
				if (!keyOf(s, provider)) return set.setDesc(`${desc} Add the key to load the list of models.`);
				listModels(s, provider).then((list) => {
					d.selectEl.empty();
					if (provider === "gemini") { const L = s.geminiLatest || {}; d.addOption("auto", `Latest (auto)${L.model ? `: ${L.model}` : ""}`); }
					for (const m of list) d.addOption(m.id, m.label);
					if (s[key] !== "auto" && !list.some((m) => m.id === s[key])) d.addOption(s[key], `${s[key]} (not offered to this key)`);
					d.setValue(s[key]);
				}).catch((e) => set.setDesc(`${desc} The list didn't load (${e.message}); the saved model is kept.`));
			});
		};
		const effort = (key, name, desc) => new Setting(el).setName(name).setDesc(desc).addDropdown((d) => d.addOption("low", "Low (fast)").addOption("medium", "Medium").addOption("high", "High (best, slower)").setValue(s[key]).onChange(async (v) => { s[key] = v; await this.plugin.save(); }));
		const fallbacks = (key) => new Setting(el).setName("Fallback models").setDesc("Tried in this order when the main model is busy (high demand, quota). Comma-separated; empty = no fallback.")
			.addText((t) => { t.inputEl.style.width = "22em"; t.setValue(s[key]).onChange(async (v) => { s[key] = v; await this.plugin.save(); }); });
		if (s.groqKey) {
			new Setting(el).setName("Groq models").setHeading();
			modelPicker("groqModel", "Text model", "Answers, actions, formatting. GPT-OSS 120B is a strong default.", "groq");
			modelPicker("groqVisionModel", "Photo model", "Must accept images: Qwen 3.8 27B does. Groq reads up to 3 photos at once.", "groq");
			fallbacks("groqFallbacks");
		}
		if (s.apiKey) {
			new Setting(el).setName("Gemini models").setHeading();
			const L = s.geminiLatest || {};
			modelPicker("geminiModel", "Model", `Always tried first, for photos and text. Latest (auto): Hivi checks once a day which newest model answers on your free key, never a paid one.${L.reason ? ` Last check: ${L.reason}` : ""}`, "gemini");
			fallbacks("geminiFallbacks");
		}
		if (s.apiKey || s.groqKey) {
			effort("formatEffort", "Format effort", "How long the model thinks when formatting a note.");
			effort("photoEffort", "Photo reading effort", "How long the model thinks when reading photos.");
		}
	}
}

// ---------- photos → notes ----------
// 1. Capture: the photos are saved at once (works offline) and a job enters the queue.
// 2. Understand: when online, a vision model reads them with the courses, lectures and plans of the term,
//    and says where each part belongs: a section of an existing lecture, its end, or a new lecture.
// 3. Review: one screen shows each part, where it goes (changeable) and a preview. Insert puts it there,
//    with the photos folded under it, and the headings of the note fall back in order.

const SNAP_DIR = "_Attachments/Snaps";
const JOB_DIR = ".studyos/photo-jobs"; // one file per job: phone and PC never write the same file
const CALLOUTS = new Set(["definition", "theorem", "method", "example", "exercise", "solution", "important", "warning", "note", "question", "summary", "quiz", "info", "tip"]);

const RESULT_SCHEMA = {
	type: "object", additionalProperties: false,
	required: ["kind", "summary", "parts"],
	properties: {
		kind: { type: "string", enum: ["board", "notebook", "book", "slides", "other"] },
		sketches: {
			type: "array",
			items: {
				type: "object", additionalProperties: false,
				required: ["n", "photo", "box", "caption"],
				properties: { n: { type: "integer" }, photo: { type: "integer" }, box: { type: "array", items: { type: "number" } }, caption: { type: "string" } },
			},
		},
		summary: { type: "string" },
		parts: {
			type: "array",
			items: {
				type: "object", additionalProperties: false,
				required: ["course", "target", "lecture_path", "after_heading", "new_lecture_number", "new_lecture_title", "reason", "confidence", "markdown"],
				properties: {
					course: { type: "string" },
					target: { type: "string", enum: ["existing", "new", "none"] },
					lecture_path: { type: "string" },
					after_heading: { type: "string" },
					new_lecture_number: { type: "integer" },
					new_lecture_title: { type: "string" },
					reason: { type: "string" },
					confidence: { type: "number" },
					markdown: { type: "string" },
				},
			},
		},
	},
};

function systemPrompt() {
	return `You turn photos of a class (a teacher's board, a student's notebook, a book or slides) into clean study notes in Obsidian Markdown, and you decide where they belong in the student's notes.

READ
- Read everything written, in order (left to right, top to bottom; a board can have columns). Several photos can overlap: merge them, never repeat a line.
- Keep the language of each page (the student writes in English and in French): never translate. Keep names, notation and code as they are.
- Keep the student's own words and meaning exactly. Fix only obvious spelling slips; write full sentences only where the photo has them; never add facts that are not in the photos.
- What you cannot read: write ==[?]== in its place.
- A sketch or diagram (drawn on paper or on the board): do not redraw it. Put the marker [[SKETCH n]] (n = 1, 2…) on its own line where it belongs, followed by one line saying what it shows, and list it in "sketches" with its photo (0-based) and its box [ymin, xmin, ymax, xmax] in 0-1000 of that photo. The app shows the cropped drawing there.
- Margin marks become callouts: "?" → "> [!question]", "!" or a boxed line → "> [!important]", "Def:" → "> [!definition]", "Ex:" → "> [!exercise]", "??" → "> [!question] Not clear".

WRITE (the student's note format)
- Headings follow the plan: ## part, ### section, #### subsection, ##### sub-subsection. Start each heading with "1. " as its number (the app renumbers them). Never write a "# " title.
- Blocks are callouts: "> [!definition] Term" then "> meaning"; "> [!theorem] Name"; "> [!method] Name" with "> 1. step" lines; "> [!example] Example"; "> [!exercise] Exercise · short title" then the statement; "> [!solution]- Solution" (folded) for a correction; "> [!important] Remember"; "> [!warning] Exam"; "> [!note] Note"; "> [!question] Not clear yet".
- Lists with "- " or "1. ". Tables in Markdown. Code in fenced blocks.
- Symbols as Unicode in text: Σ, ε, δ, →, ⇒, ∈, ∪, ∩, ∅, ≤, ≥, ≠, x², q₀, L₁. Use $…$ only for real formulas (fractions, sums, integrals, matrices).

PLACE (you get the courses of the term with their chapters and lectures; each lecture has its plan and last lines)
- Find the course from the content (and from the class the photos were taken in, when given: that is strong evidence, unless the content clearly belongs elsewhere, e.g. a friend's notebook of another course).
- If the content continues or fills a lecture that exists, target "existing": lecture_path = its path exactly as given, after_heading = the heading of that lecture it goes under, copied exactly (or "" for the end of the lecture). Do not repeat a heading that already exists there: continue under it.
- If it is a topic no lecture covers yet, target "new": new_lecture_title in the words of the chapter (use the chapter list when it matches; new_lecture_number = that chapter's number, else 0), lecture_path "".
- Content of two different lectures or courses: one part each, in reading order.
- confidence: 0 to 1, how sure you are of the place. reason: one short sentence the student will read.
- course: the course name exactly as given.
- Not class content (a screenshot of an app or a chat, a selfie, a random picture): one part with target "none", confidence 0, the reason in a few words, markdown "".`;
}

/** What the model gets to place the photos: the term's courses, their chapters, and each lecture's plan and last lines. */
async function placeContext(app, core, job) {
	const term = core.activeTerm(app);
	const courses = core.termCourses(app, term).map((c) => c.file || c).filter(Boolean);
	const fm = (f) => (app.metadataCache.getFileCache(f) || {}).frontmatter || {};
	const out = [];
	const sessionCourse = job.session && job.session.course;
	if (job.session) out.push(`The photos were taken on ${job.taken || "?"}, during the class: ${job.session.course} (${job.session.type || "class"}) ${job.session.date} ${job.session.start}–${job.session.end || ""}.`);
	else out.push(`The photos were taken on ${job.taken || "an unknown date"}, outside any class of the timetable.`);
	if (job.hint) out.push(`The student says: ${job.hint}`);
	for (const c of courses) {
		const name = core.courseName(app, c);
		const chapters = await core.courseChapters(app, c);
		out.push(`\n## Course: ${name}`);
		if (chapters.length) out.push(`Chapters: ${chapters.map((x) => `${x.number}. ${x.title}`).join(" | ")}`);
		const lectures = core.courseLectures(app, c);
		if (!lectures.length) out.push("No lecture yet.");
		const near = sessionCourse && core.courseKey(sessionCourse) === core.courseKey(name);
		for (const l of lectures) {
			const text = await app.vault.cachedRead(l);
			const body = text.replace(/^---[\s\S]*?\n---\n/, "").replace(/```dataviewjs[\s\S]*?```/g, "").trim();
			const plan = body.split("\n").filter((x) => /^#{2,5}\s/.test(x));
			out.push(`\n### Lecture path: ${l.path}\nNumber ${fm(l).number} · ${fm(l).title || l.basename}`);
			out.push(plan.length ? `Plan:\n${plan.join("\n")}` : "Plan: (no heading yet)");
			out.push(near && body.length < 6000 ? `Full text:\n${body}` : `Last lines:\n${body.slice(-500)}`);
		}
	}
	return out.join("\n");
}

/** Only what a note may contain: no title, no properties, no widget, known callouts. */
function cleanMarkdown(md, heading) {
	let t = String(md || "").replace(/^﻿/, "").replace(/^---\n[\s\S]*?\n---\n/, "");
	t = t.replace(/```dataviewjs[\s\S]*?```/g, "");
	let lines = t.split("\n").filter((l) => !/^#\s/.test(l));
	lines = lines.map((l) => l.replace(/^((?:>\s*)+)\[!([\w-]+)\]/, (m, q, type) => (CALLOUTS.has(type.toLowerCase()) ? m : `${q}[!note]`)));
	while (lines.length && !lines[0].trim()) lines.shift();
	if (heading && lines.length && headingText(lines[0]) && headingText(lines[0]) === headingText(heading)) lines.shift();
	while (lines.length && !lines[0].trim()) lines.shift();
	while (lines.length && !lines[lines.length - 1].trim()) lines.pop();
	return lines.join("\n");
}

/** A heading's words without its #s and number: "### 2. Language" → "language". */
function headingText(line) {
	const m = /^#{1,6}[ \t]+(.*)$/.exec(String(line || "").trim());
	if (!m) return "";
	return m[1].replace(/^(\d+(?:\.(?:\d+|[a-z]+))*\.?|[IVXLCDM]+\.|[a-z]+\))\s+/, "").trim().toLowerCase();
}

/** The note with the block at the end of the section under `heading` (before the next heading of its level or
 * above, or the next class line), or at the end of the note. Returns { text, line } (line = where the block starts). */
function insertInSection(text, heading, block) {
	const lines = text.replace(/\s*$/, "").split("\n");
	let end = lines.length;
	const want = headingText(heading);
	const idx = want ? lines.findIndex((l) => headingText(l) === want) : -1;
	if (idx >= 0) {
		const level = /^(#+)/.exec(lines[idx].trim())[1].length;
		for (let i = idx + 1; i < lines.length; i++) {
			const h = /^(#{1,6})[ \t]/.exec(lines[i]);
			if ((h && h[1].length <= level) || /^> \[!date\]/.test(lines[i])) { end = i; break; }
		}
	}
	while (end > 0 && !lines[end - 1].trim()) end--;
	const add = ["", ...block.split("\n"), ""];
	lines.splice(end, 0, ...add);
	return { text: `${lines.join("\n").replace(/\n{3,}/g, "\n\n").replace(/\s*$/, "")}\n`, line: end + 1, found: idx >= 0 };
}

const sourceBlock = (names) => `> [!photo]- Source photos\n> ${names.map((n) => `![[${n}|260]]`).join(" ")}`;

// ---- Paper and typed notes side by side (§8, §9) ----
const PAGES = ".studyos/pages.json", UNDO = ".studyos/undo", DONE = ".studyos/photo-done";
/** A page's fingerprint: the same photo sent twice is recognised and changes nothing. */
const pageHash = (b64) => { let h = 2166136261; for (let i = 0; i < b64.length; i += 7) h = Math.imul(h ^ b64.charCodeAt(i), 16777619) >>> 0; return `${h.toString(36)}-${b64.length.toString(36)}`; };
async function readJson(app, p, empty) { try { return JSON.parse(await app.vault.adapter.read(p)); } catch (e) { return empty; } }
async function writeJson(app, p, data) {
	const dir = p.split("/").slice(0, -1).join("/");
	if (dir && !(await app.vault.adapter.exists(dir))) await app.vault.adapter.mkdir(dir);
	await app.vault.adapter.write(p, JSON.stringify(data, null, 1));
}

/** The drawing cut out of its page photo (box in 0-1000 of the photo), saved next to it. Returns the image's name. */
async function cropSketch(app, photo, box, dir, label) {
	const blob = new Blob([await app.vault.readBinary(photo)]);
	const bmp = await createImageBitmap(blob);
	const [y0, x0, y1, x1] = box.map((v) => Math.min(1000, Math.max(0, Number(v) || 0)) / 1000);
	const pad = 0.02, sx = Math.max(0, x0 - pad) * bmp.width, sy = Math.max(0, y0 - pad) * bmp.height;
	const w = Math.min(bmp.width - sx, (x1 - x0 + 2 * pad) * bmp.width), h = Math.min(bmp.height - sy, (y1 - y0 + 2 * pad) * bmp.height);
	if (w < 20 || h < 20) return null;
	const c = document.createElement("canvas");
	c.width = Math.round(w); c.height = Math.round(h);
	c.getContext("2d").drawImage(bmp, sx, sy, w, h, 0, 0, c.width, c.height);
	const out = await new Promise((r) => c.toBlob(r, "image/jpeg", 0.85));
	const name = `${freeName(app, dir, `${photo.basename} sketch ${label}`, "jpg")}.jpg`;
	await app.vault.createBinary(`${dir}/${name}`, await out.arrayBuffer());
	return name;
}

const MERGE_PROMPT = `You merge content read from a student's paper notebook into their typed lecture note. You get the note and the new content. Return JSON only: {"markdown":"what to add","already":true|false}
Rules: never repeat or rewrite what the note already says (the typed text is the student's and stays as it is). Keep only what is new. When the paper adds details to an idea the note already has, write just those details as sub-points starting "(notebook) ". When the paper contradicts the note, put it in a "> [!question] To check" callout quoting both. Keep the new content's format, headings, callouts and [[SKETCH n]] markers. "already" = true when nothing is new (markdown "").`;
/** Only what the page adds to the note (typed text never rewritten): { markdown, already }. */
async function mergeNew(s, noteText, markdown) {
	const { text } = await askAi(s, {
		systemInstruction: { parts: [{ text: MERGE_PROMPT }] },
		contents: [{ role: "user", parts: [{ text: `THE NOTE:\n${noteText.slice(0, 14000)}\n\nNEW CONTENT FROM THE NOTEBOOK:\n${markdown}` }] }],
		generationConfig: { responseMimeType: "application/json" },
	}, "medium", "writing");
	const r = JSON.parse(String(text).replace(/^```(?:json)?\s*|\s*```$/g, ""));
	return { markdown: String(r.markdown || ""), already: !!r.already || !String(r.markdown || "").trim() };
}

async function callClaude(s, images, context) {
	const model = s.photoModel || "claude-opus-5-5";
	const fallback = model === "claude-opus-5-5" || model === "claude-sonnet-5-5";
	const headers = { "content-type": "application/json", "x-api-key": s.apiKey, "anthropic-version": "2026-10-21" };
	if (fallback) headers["anthropic-beta"] = "server-side-fallback-2026-07-01";
	const body = {
		model, max_tokens: 16000, system: systemPrompt(),
		output_config: { effort: "medium", format: { type: "json_schema", schema: RESULT_SCHEMA } },
		messages: [{ role: "user", content: [...images.map((data) => ({ type: "image", source: { type: "base64", media_type: "image/jpeg", data } })), { type: "text", text: context }] }],
	};
	if (fallback) body.fallbacks = "default";
	const r = await requestUrl({ url: "https://api.anthropic.com/v1/messages", method: "POST", headers, body: JSON.stringify(body), throw: false });
	if (r.status !== 200) throw httpError(r);
	const j = r.json;
	if (j.stop_reason === "refusal") throw Object.assign(new Error("The model declined to read these photos."), { final: true });
	if (j.stop_reason === "max_tokens") throw new Error("The answer was cut (too much on the photos): try fewer photos at once.");
	const block = (j.content || []).find((b) => b.type === "text");
	if (!block) throw new Error("Empty answer.");
	return JSON.parse(block.text);
}

async function callAi(s, images, context) {
	const { text } = await askAi(s, {
		systemInstruction: { parts: [{ text: `${systemPrompt()}\n\nAnswer with JSON only, of this shape: ${JSON.stringify(RESULT_SCHEMA)}` }] },
		contents: [{ role: "user", parts: [...images.map((data) => ({ inline_data: { mime_type: "image/jpeg", data } })), { text: context }] }],
		generationConfig: { responseMimeType: "application/json" },
	}, s.photoEffort || "low");
	return JSON.parse(text.replace(/^```(?:json)?\s*|\s*```$/g, ""));
}

/**
 * Every Gemini call of the plugin. Tries the default model first; when it is busy (high demand, quota: 429/5xx)
 * it moves on to the fallback models in order. A fallback that does not exist or refuses the request is skipped too.
 * Returns { text, model } so the caller can say which model answered.
 */
/** The main Gemini model: the one chosen, or with Latest (auto) the one Hivi found today (Gemini 4 Hydrogen until then). */
const geminiMain = (s) => (s.geminiModel === "auto" ? (s.geminiLatest && s.geminiLatest.model) || "gemini-4-hydrogen" : s.geminiModel || DEFAULTS.geminiModel);

async function gemini(s, body, effort) {
	const models = [geminiMain(s), ...String(s.geminiFallbacks ?? DEFAULTS.geminiFallbacks).split(",").map((m) => m.trim()).filter(Boolean)];
	let err;
	for (const [i, model] of [...new Set(models)].entries()) {
		const req = { ...body, generationConfig: { ...body.generationConfig, thinkingConfig: { thinkingLevel: effort } } };
		const r = await requestUrl({ url: `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, method: "POST", headers: { "content-type": "application/json", "x-goog-api-key": s.apiKey }, body: JSON.stringify(req), throw: false });
		if (r.status === 200) {
			const parts = (((r.json.candidates || [])[0] || {}).content || {}).parts || [];
			const text = parts.map((p) => p.text || "").join("");
			if (!text) throw new Error("Empty answer.");
			return { text, model };
		}
		err = httpError(r);
		const busy = r.status === 429 || r.status >= 500;
		if (!busy && !(i > 0 && [400, 404].includes(r.status))) throw err;
	}
	throw Object.assign(new Error(`all models busy (${err.message})`), { final: false });
}

const GROQ = "https://api.groq.com/openai/v1";
// Reasoning models on Groq take their effort differently; JSON mode needs Qwen's reasoning hidden.
const groqReasoning = (model, effort) =>
	/gpt-oss/.test(model) ? { reasoning_effort: effort || "low", include_reasoning: false }
	: /qwen3/.test(model) ? { reasoning_effort: effort || "low", reasoning_format: "hidden" }
	: {};

/**
 * Groq (console.groq.com), OpenAI-compatible. Takes the same Gemini-shaped body as gemini(), so every caller
 * works with both providers. Images go to the vision model (Groq reads up to 3 per request, images only);
 * text goes to the text model, then its fallbacks when busy. Returns { text, model }.
 */
/** A PDF or text attachment as its text (Obsidian's pdf.js), trimmed for Groq's free tier; "" when it has none (scanned). */
async function fileText(p) {
	const bytes = Uint8Array.from(atob(p.inline_data.data), (ch) => ch.charCodeAt(0));
	if (/^text\//.test(p.inline_data.mime_type)) return new TextDecoder().decode(bytes);
	if (p.inline_data.mime_type !== "application/pdf") return "";
	const pdfjs = await loadPdfJs();
	const doc = await pdfjs.getDocument({ data: bytes }).promise;
	let out = "";
	for (let i = 1; i <= doc.numPages && out.length < 18000; i++) out += (await (await doc.getPage(i)).getTextContent()).items.map((x) => x.str).join(" ") + "\n";
	return out.replace(/[ \t]+/g, " ").trim().slice(0, 18000);
}

async function groq(s, body, effort) {
	const system = ((body.systemInstruction || {}).parts || []).map((p) => p.text || "").join("\n");
	let parts = (body.contents || []).flatMap((c) => c.parts || []);
	// Groq reads text and photos: a PDF or text file becomes its text; a scanned PDF goes to Gemini when a key is set.
	if (parts.some((p) => p.inline_data && !/^image\//.test(p.inline_data.mime_type))) {
		const read = await Promise.all(parts.map(async (p) => (p.inline_data && !/^image\//.test(p.inline_data.mime_type) ? { text: await fileText(p).catch(() => "") } : p)));
		if (read.some((p, i) => parts[i].inline_data && !/^image\//.test(parts[i].inline_data.mime_type) && p.text.replace(/\s+/g, "").length < 200)) {
			if (s.apiKey) return gemini(s, body, effort);
			throw Object.assign(new Error("Scanned PDF (images, no text): send photos of its pages instead."), { final: true });
		}
		parts = read.map((p, i) => (parts[i].inline_data && !/^image\//.test(parts[i].inline_data.mime_type) ? { text: `File content (extracted text):\n${p.text}` } : p));
	}
	const images = parts.filter((p) => p.inline_data);
	if (images.length > 3) throw Object.assign(new Error(`Groq reads at most 3 photos at once (this has ${images.length}): send them in smaller batches, or switch the provider to Gemini.`), { final: true });
	const content = images.length
		? parts.map((p) => (p.inline_data ? { type: "image_url", image_url: { url: `data:${p.inline_data.mime_type};base64,${p.inline_data.data}` } } : { type: "text", text: p.text || "" }))
		: parts.map((p) => p.text || "").join("\n");
	const json = (body.generationConfig || {}).responseMimeType === "application/json";
	const models = images.length
		? [s.groqVisionModel || DEFAULTS.groqVisionModel]
		: [s.groqModel || DEFAULTS.groqModel, ...String(s.groqFallbacks ?? DEFAULTS.groqFallbacks).split(",").map((m) => m.trim()).filter(Boolean)];
	let err;
	for (const [i, model] of [...new Set(models)].entries()) {
		const req = Object.assign({ model, messages: [...(system ? [{ role: "system", content: system }] : []), { role: "user", content }] }, json ? { response_format: { type: "json_object" } } : {}, groqReasoning(model, effort));
		const r = await requestUrl({ url: `${GROQ}/chat/completions`, method: "POST", headers: { "content-type": "application/json", authorization: `Bearer ${s.groqKey}` }, body: JSON.stringify(req), throw: false });
		if (r.status === 200) {
			const text = ((((r.json.choices || [])[0] || {}).message) || {}).content || "";
			if (!text) throw new Error("Empty answer.");
			return { text, model };
		}
		err = httpError(r);
		const busy = r.status === 429 || r.status >= 500;
		if (!busy && !(i > 0 && [400, 404].includes(r.status))) throw err;
	}
	throw Object.assign(new Error(`all models busy (${err.message})`), { final: false });
}

// AI per task, same rules as Hivi (telegram-inbox.js): chat goes to Groq first, photos/files and long writing to
// Gemini first; each falls back to the other provider. The routes live in these settings (aiRoutes), shared with Hivi.
const AI_AUTO = { chat: ["groq", "gemini"], files: ["gemini", "groq"], writing: ["gemini", "groq"] };
function aiOrder(s, task) {
	const pick = (s.aiRoutes || {})[task] || "auto";
	const auto = AI_AUTO[task] || AI_AUTO.chat;
	return (pick === "auto" ? auto : [pick, ...auto.filter((p) => p !== pick)]).filter((p) => (p === "groq" ? s.groqKey : s.apiKey));
}
/**
 * Every AI call of the plugin. The task is guessed (attachments = files, effort "high" = writing, else chat) unless
 * given; the first provider that answers wins. Returns { text, model, provider }.
 */
async function askAi(s, body, effort, task) {
	const parts = (body.contents || []).flatMap((c) => c.parts || []);
	task = task || (parts.some((p) => p.inline_data) ? "files" : effort === "high" ? "writing" : "chat");
	const order = aiOrder(s, task);
	if (!order.length) throw Object.assign(new Error("no AI key yet: add a Gemini or Groq key in Settings › StudyOS Notes"), { final: true });
	let err;
	for (const provider of order) {
		try {
			const r = await (provider === "groq" ? groq(s, body, effort) : gemini(s, body, effort));
			return Object.assign(r, { provider });
		} catch (e) {
			err = e;
			console.warn(`[StudyOS Notes] ${provider} failed (${e.message})${order.length > 1 ? ", trying the other provider" : ""}`);
		}
	}
	throw err;
}
/** A provider's key ("gemini" by default; Claude and Gemini share apiKey, Groq has its own). */
const keyOf = (s, provider) => (provider === "groq" ? s.groqKey : provider === "gemini" ? s.apiKey : s.apiKey || s.groqKey);
/** True when some provider can do text work (Format note, scanned timetables). */
const aiReady = (s) => !!(s.apiKey || s.groqKey);

/** The models a key can use, for the settings dropdowns: [{ id, label }]. Text models only (no audio, no guards). */
async function listModels(s, provider) {
	if (provider === "groq") {
		const r = await requestUrl({ url: `${GROQ}/models`, headers: { authorization: `Bearer ${s.groqKey}` }, throw: false });
		if (r.status !== 200) throw httpError(r);
		return (r.json.data || []).filter((m) => m.active !== false && !/whisper|guard|tts|orpheus|playai|safeguard/i.test(m.id)).map((m) => ({ id: m.id, label: `${m.id}${m.owned_by ? ` · ${m.owned_by}` : ""}` })).sort((a, b) => a.id.localeCompare(b.id));
	}
	const r = await requestUrl({ url: "https://generativelanguage.googleapis.com/v1beta/models?pageSize=200", headers: { "x-goog-api-key": s.apiKey }, throw: false });
	if (r.status !== 200) throw httpError(r);
	return (r.json.models || []).filter((m) => (m.supportedGenerationMethods || []).includes("generateContent") && /gemini/.test(m.name)).map((m) => { const id = m.name.replace(/^models\//, ""); return { id, label: m.displayName && m.displayName !== id ? `${id} · ${m.displayName}` : id }; });
}

function httpError(r) {
	let msg = `HTTP ${r.status}`;
	try { const j = r.json; msg = (j.error && (j.error.message || j.error.type)) || msg; } catch (e) { /* not JSON */ }
	// 400/401/403/404: retrying will not help (key, model, request). 408/429/5xx: later.
	return Object.assign(new Error(msg), { final: [400, 401, 403, 404].includes(r.status) });
}

/** A one-word request: does the key work with this model? */
async function testReader(s, provider = s.provider) {
	if (provider === "groq") {
		if (!s.groqKey) throw new Error("no Groq API key");
		for (const model of [s.groqModel || DEFAULTS.groqModel, s.groqVisionModel || DEFAULTS.groqVisionModel]) {
			const r = await requestUrl({ url: `${GROQ}/chat/completions`, method: "POST", headers: { "content-type": "application/json", authorization: `Bearer ${s.groqKey}` }, body: JSON.stringify(Object.assign({ model, max_completion_tokens: 64, messages: [{ role: "user", content: "Say OK." }] }, groqReasoning(model, "low"))), throw: false });
			if (r.status !== 200) throw new Error(`${model}: ${httpError(r).message}`);
		}
		return;
	}
	if (!s.apiKey) throw new Error("no API key");
	if (provider === "gemini") {
		const r = await requestUrl({ url: `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(geminiMain(s))}:generateContent`, method: "POST", headers: { "content-type": "application/json", "x-goog-api-key": s.apiKey }, body: JSON.stringify({ contents: [{ parts: [{ text: "Say OK." }] }] }), throw: false });
		if (r.status !== 200) throw httpError(r);
		return;
	}
	const r = await requestUrl({ url: "https://api.anthropic.com/v1/messages", method: "POST", headers: { "content-type": "application/json", "x-api-key": s.apiKey, "anthropic-version": "2026-10-21" }, body: JSON.stringify({ model: s.photoModel, max_tokens: 16, output_config: { effort: "low" }, messages: [{ role: "user", content: "Say OK." }] }), throw: false });
	if (r.status !== 200) throw httpError(r);
}

class Photos {
	constructor(plugin) { this.plugin = plugin; this.app = plugin.app; this.busy = false; }
	get s() { return this.plugin.settings; }
	get jobs() { return (this.cache = this.cache || []); }
	/** This device, for the jobs it owns (kept on the device, not synced). */
	get device() {
		let id = this.app.loadLocalStorage && this.app.loadLocalStorage("studyos-notes-device");
		if (!id) { id = `${this.app.isMobile ? "phone" : "pc"}-${Math.random().toString(36).slice(2, 8)}`; if (this.app.saveLocalStorage) this.app.saveLocalStorage("studyos-notes-device", id); }
		return id;
	}
	async loadJobs() {
		const a = this.app.vault.adapter;
		const list = [];
		if (await a.exists(JOB_DIR)) for (const p of (await a.list(JOB_DIR)).files.filter((x) => x.endsWith(".json"))) {
			try { list.push(JSON.parse(await a.read(p))); } catch (e) { /* half-synced file: next time */ }
		}
		this.cache = list.sort((x, y) => x.created - y.created);
		return this.cache;
	}
	async saveJob(job) {
		const a = this.app.vault.adapter;
		if (!(await a.exists(JOB_DIR))) await a.mkdir(JOB_DIR);
		await a.write(`${JOB_DIR}/${job.id}.json`, JSON.stringify(job, null, 1));
		if (!this.jobs.includes(job)) this.jobs.push(job);
	}
	core() {
		const w = window.__studyos;
		return w && w.mod && w.mod.core ? w.mod.core : null;
	}
	/** StudyOS's code, loaded the way its widgets load it (works before any widget has been opened). */
	async loadCore() {
		if (this.core()) return this.core();
		const P = "00 System/scripts/studyos/studyos.js";
		const f = this.app.vault.getAbstractFileByPath(P);
		if (!f) return null;
		const src = await this.app.vault.read(f);
		const m = { exports: {} };
		new Function("require", "module", "exports", src)(() => undefined, m, m.exports);
		window.__studyos = { key: f.stat.mtime, mod: m.exports };
		return m.exports.core;
	}

	pick(camera) {
		return new Promise((resolve) => {
			const input = document.createElement("input");
			input.type = "file"; input.accept = "image/*"; input.multiple = true;
			if (camera) input.setAttribute("capture", "environment");
			input.style.display = "none";
			let done = false;
			const finish = (l) => { if (done) return; done = true; input.remove(); resolve(l); };
			input.addEventListener("change", () => finish(Array.from(input.files || [])));
			input.addEventListener("cancel", () => finish([]));
			document.body.appendChild(input);
			input.click();
		});
	}

	/** Photos → saved now → queued. Nothing here needs the network. */
	async capture(opts = {}) {
		const files = opts.files || await this.pick(opts.camera === undefined ? this.app.isMobile : opts.camera);
		if (!files.length) return;
		const core = await this.loadCore();
		await ensureFolder(this.app, SNAP_DIR);
		const saved = [];
		let taken = "";
		for (const f of files) {
			const raw = await f.arrayBuffer();
			const when = (core && core.exifDate(raw)) || (f.lastModified ? window.moment(f.lastModified).format("YYYY-MM-DD HH:mm") : "");
			taken = taken || when;
			const out = core ? await core.compressPhoto(f, raw, 1568) : { buf: raw, ext: "jpg" };
			const base = `${(when || window.moment().format("YYYY-MM-DD HH:mm")).replace(/[: ]/g, (c) => (c === ":" ? "" : " "))} snap`;
			const name = freeName(this.app, SNAP_DIR, base, out.ext);
			saved.push((await this.app.vault.createBinary(`${SNAP_DIR}/${name}.${out.ext}`, out.buf)).path);
		}
		let session = opts.session || null;
		if (!session && core) { try { session = core.classContext(await core.today(this.app)) || await core.sessionAt(this.app, taken); } catch (e) { session = null; } }
		const job = { id: `${Date.now()}`, device: this.device, photos: saved, taken, session: session ? { course: session.course, type: session.type, date: session.date, start: session.start, end: session.end, room: session.room, teacher: session.teacher } : null, status: "queued", tries: 0, created: Date.now() };
		await this.saveJob(job);
		new Notice(`${saved.length} photo${saved.length > 1 ? "s" : ""} saved. ${keyOf(this.s) ? "Reading them…" : "Add an API key in Settings > StudyOS Notes to read them."}`, 5000);
		this.process();
		return job;
	}

	/** Reads every queued job that is due. Network errors wait and retry; key or model errors stop and say so. */
	async process() {
		if (this.busy) return;
		this.busy = true;
		try {
			await this.loadJobs();
			if (!keyOf(this.s)) return;
			// Only the device that took the photos reads them (no double reading); a job left for a day is anyone's.
			// A confident reading that waited for its note to be free is placed now.
			for (const job of this.jobs.filter((j) => j.status === "ready" && j.autoWait && !this.app.isMobile)) {
				const r = await this.insert(job, autoChoices(job.result), true).catch((e) => ({ error: e.message }));
				if (r && !r.waiting) continue;
			}
			for (const job of this.jobs.filter((j) => j.status === "queued" && (!j.next || j.next <= Date.now()) && (!j.device || j.device === this.device || Date.now() - j.created > 864e5))) {
				try {
					const core = await this.loadCore();
					if (!core) throw Object.assign(new Error("StudyOS is not in this vault."), { final: true });
					const images = [];
					for (const p of job.photos) { const f = this.app.vault.getAbstractFileByPath(p); if (f) images.push(arrayBufferToBase64(await this.app.vault.readBinary(f))); }
					if (!images.length) throw Object.assign(new Error("The photos are gone."), { final: true });
					// The same pages sent again: nothing to read or change, say where they already are.
					job.hashes = images.map(pageHash);
					const pages = await readJson(this.app, PAGES, {});
					if (job.hashes.every((h) => pages[h])) {
						await writeJson(this.app, `${DONE}/${job.id}.json`, { duplicate: true, placed: [...new Set(job.hashes.flatMap((h) => pages[h].notes || []))].map((note) => ({ note, heading: "" })), source: job.source || "" });
						await this.drop(job);
						continue;
					}
					const context = await placeContext(this.app, core, job);
					const res = await (this.s.provider === "claude" ? callClaude : callAi)(this.s, images, context);
					if (!res || !Array.isArray(res.parts) || !res.parts.length) throw new Error("Nothing readable in the answer.");
					job.result = res; job.status = "ready"; job.error = "";
					// Sure of every place (and on the PC, where merges run): placed without asking; else the Review.
					const sure = res.parts.every((p) => p.target === "none" || (Number(p.confidence) || 0) >= 0.8);
					if (sure && !this.app.isMobile) {
						const r = await this.insert(job, autoChoices(res), true).catch((e) => ({ error: e.message }));
						if (r && r.placed) continue;
						if (r && r.waiting) job.autoWait = true;
					}
					this.announce(job);
				} catch (e) {
					job.error = e.message || String(e);
					// No connection is not a failed reading: the job waits for the network without using up its tries.
					const offline = navigator.onLine === false || /network|fetch|net::|ENOTFOUND|EAI_AGAIN|ECONN|timed? ?out|offline/i.test(job.error);
					if (!offline) job.tries = (job.tries || 0) + 1;
					if (e.final || job.tries >= 6) job.status = "failed";
					else job.next = Date.now() + (offline ? 5 : Math.min(30, 2 ** job.tries)) * 60 * 1000;
				}
				await this.saveJob(job);
			}
		} finally { this.busy = false; this.refresh(); }
	}

	announce(job) {
		const frag = document.createDocumentFragment();
		frag.createSpan({ text: `Photos read: ${job.result.summary || "ready to place"}. ` });
		const b = frag.createEl("button", { text: "Review" });
		b.addEventListener("click", () => this.review(job));
		new Notice(frag, 15000);
	}

	refresh() {
		const n = this.jobs.filter((j) => j.status === "ready" || j.status === "failed").length;
		const q = this.jobs.filter((j) => j.status === "queued").length;
		if (this.plugin.photoStatus) this.plugin.photoStatus.setText(n ? `Photos: ${n} to review` : q ? `Photos: ${q} waiting` : "");
	}

	/** The next job waiting for you, or a list when there are several. */
	async reviewNext() {
		await this.loadJobs();
		const list = this.jobs.filter((j) => j.status === "ready" || j.status === "failed" || j.status === "queued");
		if (!list.length) return new Notice("No photo waiting.");
		this.review(list.find((j) => j.status === "ready") || list[0]);
	}

	review(job) { new ReviewModal(this, job).open(); }

	async drop(job) {
		this.cache = this.jobs.filter((j) => j !== job);
		const p = `${JOB_DIR}/${job.id}.json`;
		if (await this.app.vault.adapter.exists(p)) await this.app.vault.adapter.remove(p);
		this.refresh();
	}

	/** Puts every part where it was decided, moves the photos into the course, renumbers, opens the first place. */
	/**
	 * Puts the parts into their lectures. Paper never rewrites typed text: for an existing lecture, only what the page
	 * adds goes in (an AI merge against the whole note). `auto` (no review): waits while the note is open or was edited
	 * in the last 2 minutes, so a merge never races the student or a sync. A copy of each note is kept for undo.
	 * Returns { waiting } or { placed: [{ note, heading }], already }.
	 */
	async insert(job, choices, auto) {
		const core = await this.loadCore();
		if (auto) {
			const busy = choices.filter((ch) => !ch.skip && ch.target === "existing").map((ch) => this.app.vault.getAbstractFileByPath(ch.path)).find((f) => f && (Date.now() - f.stat.mtime < 120000 || (this.app.workspace.getActiveFile() || {}).path === f.path));
			if (busy) return { waiting: true, note: busy.basename };
		}
		const placed = [];
		let already = 0;
		const undo = await readJson(this.app, `${UNDO}/index.json`, []);
		let first = null;
		const usedPhotos = new Set();
		for (const ch of choices) {
			if (ch.skip) continue;
			let file;
			if (ch.target === "existing" && !this.app.vault.getAbstractFileByPath(ch.path)) ch.target = "new";
			if (ch.target === "new") {
				const course = core.findCourse(this.app, ch.course);
				if (!course) throw new Error(`No course "${ch.course}" this term.`);
				const used = new Set(core.courseLectures(this.app, course.file).map((f) => Number(((this.app.metadataCache.getFileCache(f) || {}).frontmatter || {}).number)));
				let n = Number(ch.number) || 0;
				if (!n || used.has(n)) n = Math.max(0, ...[...used].filter(Number.isFinite)) + 1;
				const s = job.session && core.courseKey(job.session.course) === core.courseKey(ch.course) ? job.session : null;
				file = await core.createLecture(this.app, course.file, n, ch.title || `Lecture ${n}`, s, core.activeTerm(this.app));
			} else {
				file = this.app.vault.getAbstractFileByPath(ch.path);
				if (!file) throw new Error(`Lecture not found: ${ch.path}`);
			}
			// The photos go to <Course>/Photos (notebook pages and the board) once their course is known.
			const course = courseOf(this.app, core, file);
			const dir = course ? `${core.courseRoot(course)}/Photos`.replace(/^\/+/, "") : SNAP_DIR;
			const names = [];
			for (let i = 0; i < job.photos.length; i++) {
				const f = this.app.vault.getAbstractFileByPath(job.photos[i]);
				if (!f) continue;
				if (!usedPhotos.has(f.path) && f.path.startsWith(SNAP_DIR) && dir !== SNAP_DIR) {
					await ensureFolder(this.app, dir);
					await this.app.fileManager.renameFile(f, `${dir}/${freeName(this.app, dir, f.basename, f.extension)}.${f.extension}`);
					job.photos[i] = f.path; // renameFile moves the same TFile
				}
				usedPhotos.add(f.path);
				names.push(f.name);
			}
			// Only what the page adds to a lecture that already has content.
			let md = ch.markdown;
			if (ch.target === "existing") {
				try {
					const m = await mergeNew(this.s, await this.app.vault.read(file), md);
					if (m.already) { already++; continue; }
					md = m.markdown;
				} catch (e) { console.warn("[StudyOS Notes] merge skipped, inserting as read:", e.message); }
			}
			// Sketches: the drawing cropped from its page, in place of its marker.
			for (const sk of [].concat((job.result && job.result.sketches) || [])) {
				const marker = new RegExp(`\\[\\[SKETCH ${Number(sk.n)}\\]\\]`, "g");
				if (!marker.test(md)) continue;
				const photo = this.app.vault.getAbstractFileByPath(job.photos[Number(sk.photo) || 0]);
				const name = photo && Array.isArray(sk.box) && sk.box.length === 4 ? await cropSketch(this.app, photo, sk.box, dir, sk.n).catch(() => null) : null;
				md = md.replace(marker, name ? `![[${name}|420]]` : `> [!note] Sketch: ${sk.caption || "see the page photo"}`);
			}
			md = md.replace(/\[\[SKETCH \d+\]\]/g, "> [!note] Sketch: see the page photo");
			const pageLink = names.length ? `\n\n*From the notebook: ${names.map((n, i) => `[[${n}|page${names.length > 1 ? ` ${i + 1}` : ""}]]`).join(", ")}*` : "";
			const block = `${cleanMarkdown(md, ch.heading)}${pageLink}\n\n${sourceBlock(names)}`;
			// A copy before the change, for "undo" (Hivi or the board) within the next 10 minutes.
			const ts = Date.now();
			const copy = `${UNDO}/${ts}-${file.basename}.md`;
			await writeJson(this.app, `${UNDO}/.keep`, {});
			await this.app.vault.adapter.write(copy, await this.app.vault.read(file));
			undo.unshift({ at: ts, note: file.path, copy, job: job.id });
			let at = 0;
			await this.app.vault.process(file, (text) => {
				const r = insertInSection(text, ch.target === "new" ? "" : ch.heading, block);
				at = r.line;
				return renumberLines(r.text.split("\n")).join("\n");
			});
			placed.push({ note: file.path, heading: String(ch.heading || "").replace(/^#+\s*/, "") });
			if (!first) first = { file, at };
		}
		await writeJson(this.app, `${UNDO}/index.json`, undo.slice(0, 30));
		// Each page is recorded once: sent again, it changes nothing.
		const pages = await readJson(this.app, PAGES, {});
		for (const h of job.hashes || []) pages[h] = { at: Date.now(), notes: placed.map((p) => p.note) };
		await writeJson(this.app, PAGES, pages);
		// What Hivi tells the student on Telegram (he edits his "Je regarde ta photo…" message with it).
		await writeJson(this.app, `${DONE}/${job.id}.json`, { summary: (job.result && job.result.summary) || "", placed, already, source: job.source || "" });
		await this.drop(job);
		if (first && !auto) {
			const leaf = this.app.workspace.getLeaf(false);
			await leaf.openFile(first.file, { eState: { line: first.at } });
		}
		if (!auto) new Notice(placed.length ? "Inserted. Check the ==[?]== parts against the photos." : "Already in your notes: nothing new on these pages.", 6000);
		return { placed, already };
	}
}

/** The AI's parts as insert() choices, unchanged (the automatic path, no Review). */
function autoChoices(res) {
	return (res.parts || []).map((part) => ({ course: part.course, target: part.target === "new" ? "new" : "existing", path: part.lecture_path, heading: part.after_heading, number: part.new_lecture_number, title: part.new_lecture_title, markdown: part.markdown, skip: part.target === "none" || !String(part.markdown || "").trim() }));
}

function courseOf(app, core, lecture) {
	const fm = (app.metadataCache.getFileCache(lecture) || {}).frontmatter || {};
	return core.linkTarget(app, fm.course, lecture.path);
}

class ReviewModal extends Modal {
	constructor(photos, job) { super(photos.app); this.photos = photos; this.job = job; }
	async onOpen() {
		const { contentEl, job } = this;
		this.modalEl.addClass("sn-review");
		this.titleEl.setText("Photos → notes");
		const strip = contentEl.createDiv({ cls: "sn-review-photos" });
		for (const p of job.photos) {
			const f = this.app.vault.getAbstractFileByPath(p);
			if (f) strip.createEl("img", { attr: { src: this.app.vault.getResourcePath(f) } });
		}
		if (job.status !== "ready") {
			contentEl.createDiv({ cls: "sn-review-state", text: job.status === "queued" ? `Waiting to be read${job.error ? ` (last try: ${job.error})` : ""}.` : `Could not be read: ${job.error}` });
			const row = contentEl.createDiv({ cls: "sn-review-actions" });
			row.createEl("button", { text: "Try again", cls: "mod-cta" }).addEventListener("click", async () => { job.status = "queued"; job.next = 0; job.tries = 0; job.device = this.photos.device; await this.photos.saveJob(job); this.close(); this.photos.process(); });
			row.createEl("button", { text: "Delete" }).addEventListener("click", async () => { await this.photos.drop(job); this.close(); });
			return;
		}
		const core = await this.photos.loadCore();
		const res = job.result;
		contentEl.createDiv({ cls: "sn-review-summary", text: `${res.kind ? `${res.kind[0].toUpperCase()}${res.kind.slice(1)} · ` : ""}${res.summary || ""}` });
		const term = core.activeTerm(this.app);
		const courses = core.termCourses(this.app, term).map((c) => c.file || c);
		this.choices = [];
		for (const part of res.parts) {
			const ch = { course: part.course, target: part.target === "new" ? "new" : "existing", path: part.lecture_path, heading: part.after_heading, number: part.new_lecture_number, title: part.new_lecture_title, markdown: part.markdown, skip: part.target === "none" || !String(part.markdown || "").trim() };
			if (part.target === "none") { contentEl.createDiv({ cls: "sn-review-state", text: `Not class notes: ${part.reason || "nothing to put in a lecture"}. Left out.` }); this.choices.push(ch); continue; }
			if (ch.target === "existing" && !this.app.vault.getAbstractFileByPath(ch.path)) ch.target = "new";
			this.choices.push(ch);
			const box = contentEl.createDiv({ cls: "sn-review-part" });
			const where = box.createDiv({ cls: "sn-review-where" });
			const course = core.findCourse(this.app, ch.course);
			const lectures = course ? core.courseLectures(this.app, course.file) : [];
			const fm = (f) => (this.app.metadataCache.getFileCache(f) || {}).frontmatter || {};
			// Where: the lecture (or a new one), then the section in it.
			const lec = where.createEl("select");
			for (const l of lectures) lec.createEl("option", { value: l.path, text: `${core.courseName(this.app, course.file)} · ${fm(l).number} · ${fm(l).title || l.basename}` });
			lec.createEl("option", { value: "__new", text: `New lecture: ${ch.title || "…"}` });
			for (const c of courses) if (!course || c !== course.file) lec.createEl("option", { value: `__course:${core.courseName(this.app, c)}`, text: `New lecture in ${core.courseName(this.app, c)}` });
			lec.value = ch.target === "new" ? "__new" : ch.path;
			const sec = where.createEl("select");
			const title = where.createEl("input", { type: "text", value: ch.title || "", attr: { placeholder: "Title of the new lecture" } });
			const fillSections = async () => {
				sec.empty();
				const f = this.app.vault.getAbstractFileByPath(ch.path);
				sec.toggle(ch.target === "existing");
				title.toggle(ch.target === "new");
				if (!f) return;
				const heads = (await this.app.vault.cachedRead(f)).split("\n").filter((l) => /^#{2,5}\s/.test(l));
				sec.createEl("option", { value: "", text: "At the end of the lecture" });
				for (const h of heads) sec.createEl("option", { value: h, text: `Under ${h.replace(/^#+\s*/, "  ".repeat(h.indexOf(" ") - 2))}` });
				const match = heads.find((h) => headingText(h) === headingText(ch.heading));
				sec.value = match || "";
				ch.heading = sec.value;
			};
			lec.addEventListener("change", () => {
				if (lec.value === "__new") { ch.target = "new"; }
				else if (lec.value.startsWith("__course:")) { ch.target = "new"; ch.course = lec.value.slice(9); }
				else { ch.target = "existing"; ch.path = lec.value; ch.heading = ""; }
				fillSections();
			});
			sec.addEventListener("change", () => { ch.heading = sec.value; });
			title.addEventListener("input", () => { ch.title = title.value; });
			await fillSections();
			const why = box.createDiv({ cls: "sn-review-why" });
			why.setText(`${Math.round((Number(part.confidence) || 0) * 100)}% sure · ${part.reason || ""}`);
			if ((Number(part.confidence) || 0) < 0.6) why.addClass("is-unsure");
			// What: a preview; Edit shows the text.
			const prev = box.createDiv({ cls: "sn-review-preview markdown-rendered" });
			const edit = box.createEl("textarea", { cls: "sn-review-edit" });
			edit.value = cleanMarkdown(ch.markdown, ch.heading);
			edit.hide();
			const render = () => { prev.empty(); MarkdownRenderer.render(this.app, edit.value, prev, "", this.photos.plugin); };
			render();
			const tools = box.createDiv({ cls: "sn-review-tools" });
			const tEdit = tools.createEl("button", { text: "Edit" });
			tEdit.addEventListener("click", () => { const on = edit.isShown(); edit.toggle(!on); prev.toggle(on); tEdit.setText(on ? "Edit" : "Preview"); if (on) render(); });
			edit.addEventListener("input", () => { ch.markdown = edit.value; });
			const tSkip = tools.createEl("button", { text: "Leave out" });
			tSkip.addEventListener("click", () => { ch.skip = !ch.skip; box.toggleClass("is-skipped", ch.skip); tSkip.setText(ch.skip ? "Put back" : "Leave out"); });
		}
		const row = contentEl.createDiv({ cls: "sn-review-actions" });
		const go = row.createEl("button", { text: "Insert", cls: "mod-cta" });
		go.addEventListener("click", async () => {
			go.disabled = true;
			try { await this.photos.insert(job, this.choices); this.close(); }
			catch (e) { go.disabled = false; new Notice(e.message || String(e), 8000); }
		});
		row.createEl("button", { text: "Read again" }).addEventListener("click", async () => { job.status = "queued"; job.next = 0; job.tries = 0; job.result = null; job.device = this.photos.device; await this.photos.saveJob(job); this.close(); this.photos.process(); });
		row.createEl("button", { text: "Later" }).addEventListener("click", () => this.close());
		row.createEl("button", { text: "Delete", cls: "mod-warning" }).addEventListener("click", async () => { await this.photos.drop(job); this.close(); });
	}
	onClose() { this.contentEl.empty(); }
}


// ---------- phone ↔ PC (Syncthing): no lost notes, no duplicate lectures ----------
// 1. A note edited on both devices before they synced: Syncthing keeps one version and saves the other as
//    "<name>.sync-conflict-YYYYMMDD-HHMMSS-DEVICE.md". Both are merged back into the note; the copy goes to the trash.
// 2. Two lectures made for the same class on two devices: merged into the first. Two lectures with one number: the
//    newer one takes the next free number.

const CONFLICT = /^(.*)\.sync-conflict-\d{8}-\d{6}-[A-Z0-9]{7}(\.[^.]+)?$/;

const words = (l) => (String(l).toLowerCase().match(/[\p{L}\p{N}]+/gu) || []);
/** How much two lines are the same line, edited: shared words / all words. */
function likeness(a, b) {
	const A = new Set(words(a)), B = new Set(words(b));
	if (A.size < 3 || B.size < 3) return 0;
	let n = 0;
	for (const w of A) if (B.has(w)) n++;
	return n / (A.size + B.size - n);
}

/** Longest common subsequence of two line lists: pairs [i, j] in order. */
function lcs(a, b) {
	const n = a.length, m = b.length;
	const t = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
	for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) t[i][j] = a[i] === b[j] ? t[i + 1][j + 1] + 1 : Math.max(t[i + 1][j], t[i][j + 1]);
	const out = [];
	for (let i = 0, j = 0; i < n && j < m;) {
		if (a[i] === b[j]) { out.push([i, j]); i++; j++; }
		else if (t[i + 1][j] >= t[i][j + 1]) i++;
		else j++;
	}
	return out;
}

/** Two versions of a body, older and newer, as one: what either side added is kept; a line changed on the newer
 * side replaces its older version; nothing written on either device is dropped. */
function mergeLines(older, newer) {
	const a = older.split("\n"), b = newer.split("\n");
	const anchors = lcs(a, b).concat([[a.length, b.length]]);
	const out = [];
	let i = 0, j = 0;
	for (const [ai, bj] of anchors) {
		const onlyA = a.slice(i, ai), onlyB = b.slice(j, bj);
		const replaced = new Set();
		for (const lb of onlyB) {
			let best = -1, score = 0.55;
			onlyA.forEach((la, k) => { const s = likeness(la, lb); if (!replaced.has(k) && s >= score) { best = k; score = s; } });
			if (best >= 0) replaced.add(best);
		}
		const keptA = onlyA.filter((_, k) => !replaced.has(k));
		// Both devices added something here: one after the other, apart.
		const gap = keptA.length && onlyB.length && keptA[keptA.length - 1].trim() && onlyB[0].trim() ? [""] : [];
		out.push(...keptA, ...gap, ...onlyB);
		if (ai < a.length) out.push(a[ai]);
		i = ai + 1; j = bj + 1;
	}
	return out.join("\n").replace(/\n{3,}/g, "\n\n");
}

const splitFront = (text) => {
	const m = /^---\n([\s\S]*?)\n---\n?/.exec(text);
	return m ? { fm: m[1], body: text.slice(m[0].length) } : { fm: "", body: text };
};

/** Properties of both versions: lists joined (classes held), counters at their highest, the rest from the newer. */
function mergeFront(older, newer, parse, dump) {
	if (!older) return newer;
	if (!newer) return older;
	let A, B;
	try { A = parse(older) || {}; B = parse(newer) || {}; } catch (e) { return newer; }
	const out = Object.assign({}, A, B);
	for (const k of Object.keys(A)) {
		const x = A[k], y = B[k];
		if (Array.isArray(x) || Array.isArray(y)) out[k] = [...new Set([].concat(x || [], y || []).map(String))].sort();
		else if (typeof x === "number" && typeof y === "number") out[k] = Math.max(x, y);
		else if (["last_date", "last_activity"].includes(k) && x && y) out[k] = String(x) > String(y) ? x : y;
	}
	return dump(out).trimEnd();
}

function mergeNotes(older, newer, parse, dump) {
	const A = splitFront(older), B = splitFront(newer);
	const fm = mergeFront(A.fm, B.fm, parse, dump);
	const body = mergeLines(A.body.replace(/\s*$/, ""), B.body.replace(/\s*$/, ""));
	return `${fm ? `---\n${fm}\n---\n` : ""}${body}\n`;
}

class SyncGuard {
	constructor(plugin) { this.plugin = plugin; this.app = plugin.app; this.busy = new Set(); }

	async log(line) {
		const p = "00 System/Logs/Sync merges.md";
		const a = this.app.vault.adapter;
		const old = (await a.exists(p)) ? await a.read(p) : "# Sync merges\nWhat StudyOS Notes merged after phone and PC both changed something. The other version is in the trash.\n";
		await a.write(p, `${old.replace(/\s*$/, "")}\n- ${window.moment().format("YYYY-MM-DD HH:mm")} · ${line}\n`);
	}

	/** A Syncthing conflict copy of a note: merged into the note, then trashed. */
	async conflict(file) {
		const m = CONFLICT.exec(file.path);
		if (!m || file.extension !== "md" || this.busy.has(file.path)) return;
		this.busy.add(file.path);
		try {
			const original = this.app.vault.getAbstractFileByPath(`${m[1]}${m[2] || ""}`);
			if (!original) { await this.app.fileManager.renameFile(file, `${m[1]}${m[2] || ""}`); return; }
			const copy = await this.app.vault.read(file);
			let changed = false;
			// The copy is the version that lost (the older one); the note holds the newer.
			await this.app.vault.process(original, (text) => { const merged = mergeNotes(copy, text, parseYaml, stringifyYaml); changed = merged !== text; return merged; });
			await this.app.vault.trash(file, false);
			if (changed) {
				new Notice(`Phone and PC had both changed "${original.basename}": merged into one note.`, 8000);
				await this.log(`[[${original.path}|${original.basename}]]: two versions merged`);
			}
		} catch (e) {
			console.error("[StudyOS Notes] merge", e);
		} finally { this.busy.delete(file.path); }
	}

	/** A lecture made twice (one per device: same class, same number): one lecture. Same number for two topics: renumbered. */
	async lectures() {
		const core = this.plugin.photos && await this.plugin.photos.loadCore();
		if (!core) return;
		const fm = (f) => (this.app.metadataCache.getFileCache(f) || {}).frontmatter || {};
		for (const course of core.termCourses(this.app, core.activeTerm(this.app))) {
			const list = core.courseLectures(this.app, course).slice().sort((x, y) => x.stat.ctime - y.stat.ctime);
			for (let i = 0; i < list.length; i++) for (let k = i + 1; k < list.length; k++) {
				const a = list[i], b = list[k];
				if (!a || !b || a.deleted || b.deleted) continue;
				const sa = [].concat(fm(a).sessions || []).map(String), sb = [].concat(fm(b).sessions || []).map(String);
				if (Number(fm(a).number) === Number(fm(b).number) && sb.some((x) => sa.includes(x)) && Math.abs(b.stat.ctime - a.stat.ctime) < 36 * 3600e3) {
					// Syncthing can delete or rename either file on disk while this runs: skip what is gone.
					if (!(await this.app.vault.adapter.exists(a.path)) || !(await this.app.vault.adapter.exists(b.path))) continue;
					const older = await this.app.vault.read(b);
					await this.app.vault.process(a, (text) => mergeNotes(older.replace(/^(\s*---[\s\S]*?---\s*)?\n*# .*\n/, "$1"), text, parseYaml, stringifyYaml));
					await this.app.vault.trash(b, false);
					b.deleted = true;
					new Notice(`"${b.basename}" and "${a.basename}" were made for the same class on two devices: merged into "${a.basename}".`, 10000);
					await this.log(`[[${a.path}|${a.basename}]]: the copy "${b.basename}" made on the other device merged in`);
				}
			}
			const seen = new Map();
			for (const f of list.filter((x) => !x.deleted)) {
				const n = Number(fm(f).number);
				if (!n) continue;
				if (!seen.has(n)) { seen.set(n, f); continue; }
				const free = Math.max(...list.filter((x) => !x.deleted).map((x) => Number(fm(x).number) || 0)) + 1;
				await this.app.fileManager.processFrontMatter(f, (x) => { x.number = free; });
				await this.app.vault.process(f, (t) => t.replace(new RegExp(`^# ${n} · `, "m"), `# ${free} · `));
				const name = f.basename.replace(/^\d+/, String(free).padStart(2, "0"));
				if (name !== f.basename) await this.app.fileManager.renameFile(f, `${f.parent.path}/${name}.md`);
				new Notice(`Two lectures had number ${n}: "${f.basename}" is now lecture ${free}.`, 8000);
				await this.log(`[[${f.path}|${f.basename}]]: number ${n} was taken, now ${free}`);
				seen.set(free, f);
			}
		}
	}

	async scan() {
		for (const f of this.app.vault.getMarkdownFiles()) if (CONFLICT.test(f.path)) await this.conflict(f);
		await this.lectures();
	}
}


// ---------- quick search (Ctrl+Shift+K) ----------
// One window over everything StudyOS knows: courses, lectures, materials (slides, TD, TP, past papers,
// corrections), assignments, exams, projects and labs, other notes. The query is read as intent words
// ("tp", "lab", "td", "exam", "corrigé"…), a course ("api", "compiler"), a number ("3") and the rest,
// matched fuzzily on titles and plainly in the notes' text. A preview of the selected result is drawn
// beside the list (under it on a phone).
const QS = require("obsidian");

const QS_NORM = (s) => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/\s+/g, " ").trim();
const QS_FILTERS = [["all", "All"], ["lecture", "Lectures"], ["material", "Materials"], ["work", "Assignments & projects"], ["exam", "Exams"], ["course", "Courses"], ["note", "Notes"]];
// Query words that say what kind of thing is wanted (French and English). kind: a material kind; group: a filter.
const QS_INTENT = [
	[/^(tp|tps|labs?|practicals?|pratiques?|manip)$/, { kind: "Practical (TP)", type: "lab" }],
	[/^(td|tds|tutorials?|tutos?|dirige?s?)$/, { kind: "Tutorial (TD)" }],
	[/^(cm|cours|lectures?|slides?|chapitres?|chapters?|lecons?)$/, { kind: "Lecture", type: "lecture" }],
	[/^(exams?|examens?|cc|sujets?|epreuves?|partiels?|quiz)$/, { kind: "Past paper", type: "exam" }],
	[/^(corriges?|corrections?|solutions?)$/, { kind: "Correction" }],
	[/^(exercises?|exercices?|series?|worksheets?)$/, { kind: "Exercises" }],
	[/^(assignments?|devoirs?|homeworks?|hw|rendus?)$/, { type: "assignment" }],
	[/^(projects?|projets?)$/, { type: "project" }],
	[/^(books?|livres?|manuals?)$/, { kind: "Book" }],
];
const QS_ICON = { course: "graduation-cap", lecture: "notebook-pen", material: "file-text", assignment: "file-check", exam: "flag", project: "folder-kanban", lab: "flask-conical", "class-note": "notebook", note: "file", image: "image", pdf: "file-text" };
// Study records outrank loose files when the match is equal.
const TYPE_WEIGHT = { course: 6, lecture: 5, material: 4, assignment: 4, exam: 4, project: 3, lab: 3, "class-note": 2 };
const QS_GROUP = { course: "course", lecture: "lecture", "class-note": "lecture", material: "material", assignment: "work", project: "work", lab: "work", exam: "exam" };

class QuickSearch extends QS.Modal {
	constructor(app) {
		super(app);
		this.filter = "all";
		this.sel = 0;
		this.results = [];
		this.comp = new QS.Component();
	}

	async onOpen() {
		this.modalEl.addClass("sos-qs-modal");
		const root = this.contentEl.createDiv("sos-qs");
		const bar = root.createDiv("sos-qs-bar");
		QS.setIcon(bar.createSpan("sos-qs-glass"), "search");
		this.input = bar.createEl("input", { type: "search", attr: { placeholder: "Search lectures, TD, TP, exams, assignments…  e.g. “tp api 2”", "aria-label": "Search StudyOS" } });
		this.chips = root.createDiv("sos-qs-chips");
		const body = root.createDiv("sos-qs-body");
		this.list = body.createDiv("sos-qs-list");
		this.list.setAttr("role", "listbox");
		this.preview = body.createDiv("sos-qs-preview");
		const foot = root.createDiv("sos-qs-foot");
		foot.setText("↑↓ move · Enter open · Ctrl+Enter new tab · Tab next filter · Esc close");
		this.drawChips();
		this.input.addEventListener("input", () => { this.sel = 0; this.run(); });
		this.input.addEventListener("keydown", (ev) => this.key(ev));
		this.input.focus();
		this.list.createDiv({ cls: "sos-qs-empty", text: "Reading the vault…" });
		await this.index();
		this.run();
	}

	onClose() { this.comp.unload(); this.contentEl.empty(); }

	drawChips() {
		this.chips.empty();
		for (const [id, label] of QS_FILTERS) {
			const c = this.chips.createEl("button", { cls: `sos-qs-chip${this.filter === id ? " is-on" : ""}`, text: label, attr: { "aria-pressed": String(this.filter === id) } });
			c.addEventListener("click", () => { this.filter = id; this.sel = 0; this.drawChips(); this.run(); this.input.focus(); });
		}
	}

	key(ev) {
		const n = this.results.length;
		if (ev.key === "ArrowDown" && n) { ev.preventDefault(); this.select((this.sel + 1) % n); }
		else if (ev.key === "ArrowUp" && n) { ev.preventDefault(); this.select((this.sel - 1 + n) % n); }
		else if (ev.key === "Enter" && n) { ev.preventDefault(); this.open(this.results[this.sel], ev.ctrlKey || ev.metaKey); }
		else if (ev.key === "Tab") {
			ev.preventDefault();
			const i = QS_FILTERS.findIndex((f) => f[0] === this.filter);
			this.filter = QS_FILTERS[(i + (ev.shiftKey ? QS_FILTERS.length - 1 : 1)) % QS_FILTERS.length][0];
			this.sel = 0;
			this.drawChips();
			this.run();
		}
	}

	// Every searchable file once per opening: its type, title, course, kind, number and (notes) text.
	async index() {
		const mc = this.app.metadataCache;
		const items = [];
		const linked = new Set(); // files a material card points at: found through their card
		for (const f of this.app.vault.getMarkdownFiles()) {
			if (/^(\.|00 System\/Backups|\.trash)/.test(f.path)) continue;
			const fm = (mc.getFileCache(f) || {}).frontmatter || {};
			const type = String(fm.type || "note");
			if (type === "material") { const m = /\[\[([^|\]]+)/.exec(String(fm.file || "")); if (m) linked.add(m[1]); }
			items.push({ file: f, type, title: String(fm.title || f.basename), course: String(fm.course_name || (type === "course" ? f.basename : "")), kind: String(fm.kind || ""), number: fm.number != null ? String(Number(fm.number)) : "", status: String(fm.status || ""), text: "" });
		}
		for (const f of this.app.vault.getFiles()) {
			if (f.extension === "md" || linked.has(f.path) || /^(\.|00 System\/|_Attachments\/Snaps)/.test(f.path)) continue;
			if (!/^(pdf|png|jpe?g|webp|pptx?|docx?)$/i.test(f.extension)) continue;
			items.push({ file: f, type: /^(png|jpe?g|webp)$/i.test(f.extension) ? "image" : "pdf", title: f.basename, course: "", kind: "", number: "", status: "", text: "" });
		}
		// Text of the notes (not materials), for words that are not in a title.
		await Promise.all(items.filter((x) => x.file.extension === "md" && x.type !== "material").map(async (x) => {
			x.text = QS_NORM((await this.app.vault.cachedRead(x.file)).replace(/^---[\s\S]*?\n---\n/, "")).slice(0, 40000);
		}));
		for (const x of items) x.hay = QS_NORM(`${x.title} ${x.kind} ${x.course}`);
		this.items = items;
		this.courses = [...new Set(items.filter((x) => x.type === "course").map((x) => x.title))];
		const recent = this.app.workspace.getLastOpenFiles();
		this.recent = new Map(recent.map((p, i) => [p, recent.length - i]));
	}

	// Splits the query into intent words, a course, numbers and the rest.
	parse(q) {
		const words = QS_NORM(q).split(" ").filter(Boolean);
		const intents = [], numbers = [], rest = [];
		let course = null;
		for (const w of words) {
			const hit = QS_INTENT.find(([re]) => re.test(w));
			if (hit) { intents.push(hit[1]); continue; }
			if (/^\d{1,2}$/.test(w)) { numbers.push(String(Number(w))); continue; }
			const c = w.length >= 2 && this.courses.find((name) => { const n = QS_NORM(name); const initials = n.split(" ").filter((x) => x.length > 2 || /^[a-z]{2,}$/.test(x)).map((x) => x[0]).join(""); return initials === w || n.split(" ").some((x) => x.length >= 3 && x.startsWith(w) && w.length >= 3); });
			if (c && !course) { course = c; continue; }
			rest.push(w);
		}
		return { words, intents, numbers, course, rest };
	}

	run() {
		if (!this.items) return;
		const q = this.input.value.trim();
		const p = this.parse(q);
		const fuzzy = p.rest.length ? QS.prepareFuzzySearch(p.rest.join(" ")) : null;
		const out = [];
		for (const x of this.items) {
			const group = QS_GROUP[x.type] || "note";
			if (this.filter !== "all" && group !== this.filter && !(this.filter === "exam" && /past paper|correction/i.test(x.kind))) continue;
			let score = (this.recent.get(x.file.path) || 0) * 0.5;
			if (!q) { if (!this.recent.has(x.file.path)) continue; out.push({ x, score, snippet: "" }); continue; }
			if (p.intents.length) {
				const ok = p.intents.some((i) => (i.kind && x.kind === i.kind) || (i.type && x.type === i.type));
				if (!ok && !p.rest.length) continue;
				if (ok) score += 40;
			}
			if (p.course) { if (QS_NORM(x.course) !== QS_NORM(p.course) && !(x.type === "course" && x.title === p.course)) continue; score += 25; }
			if (p.numbers.length) {
				const ok = p.numbers.some((n) => x.number === n || new RegExp(`(^|\\D)0?${n}(\\D|$)`).test(x.title));
				if (!ok) continue;
				score += 30;
			}
			if (p.course && x.type === "course") score += 15;
			score += TYPE_WEIGHT[x.type] || 0;
			let snippet = "";
			if (fuzzy) {
				// Words found as typed rank first; a fuzzy match counts only when it is nearly contiguous
				// (a typo), not letters scattered across a long title.
				const exact = p.rest.every((w) => x.hay.includes(w));
				const m = exact ? null : fuzzy(x.hay);
				if (exact) score += 70;
				else if (m && m.matches.length <= p.rest.length + 1) score += 50 + m.score * 4;
				else if (x.text && p.rest.every((w) => x.text.includes(w))) {
					score += 15;
					const at = x.text.indexOf(p.rest[0]);
					snippet = `…${x.text.slice(Math.max(0, at - 50), at + 90)}…`;
				} else continue;
			}
			out.push({ x, score, snippet });
		}
		out.sort((a, b) => b.score - a.score);
		this.results = out.slice(0, 60);
		this.sel = Math.min(this.sel, Math.max(0, this.results.length - 1));
		this.drawList(q, p);
	}

	drawList(q, p) {
		this.list.empty();
		if (!this.results.length) {
			this.list.createDiv({ cls: "sos-qs-empty", text: !q ? "Start typing: a course, “td 3”, “lab api”, “exam compiler”…" : `Nothing for “${q}”${this.filter !== "all" ? " in this filter: press Tab for the next one, or pick All" : ""}.` });
			this.preview.empty();
			return;
		}
		if (!q) this.list.createDiv({ cls: "sos-qs-label", text: "Opened recently" });
		else if (p.intents.length || p.course || p.numbers.length) this.list.createDiv({ cls: "sos-qs-label", text: `Understood: ${[p.intents.map((i) => i.kind || i.type).join(" or "), p.course, p.numbers.length ? `number ${p.numbers.join(", ")}` : "", p.rest.join(" ")].filter(Boolean).join(" · ")}` });
		this.rows = this.results.map(({ x, snippet }, i) => {
			const row = this.list.createDiv({ cls: `sos-qs-row${i === this.sel ? " is-on" : ""}`, attr: { role: "option", id: `sos-qs-opt-${i}`, "aria-selected": String(i === this.sel) } });
			QS.setIcon(row.createSpan("sos-qs-icon"), QS_ICON[x.type] || "file");
			const txt = row.createDiv("sos-qs-text");
			txt.createDiv({ cls: "sos-qs-title", text: x.title });
			const type = x.type === "material" ? x.kind || "Material" : x.type === "note" ? x.file.parent?.path || "Note" : x.type[0].toUpperCase() + x.type.slice(1).replace("-", " ");
			txt.createDiv({ cls: "sos-qs-meta", text: [type, x.course, x.status && x.type !== "course" ? x.status : ""].filter(Boolean).join(" · ") });
			if (snippet) txt.createDiv({ cls: "sos-qs-snippet", text: snippet });
			row.addEventListener("mousemove", () => { if (this.sel !== i) this.select(i); });
			row.addEventListener("click", (ev) => this.open(this.results[i], ev.ctrlKey || ev.metaKey));
			return row;
		});
		if (this.rows[this.sel]) this.input.setAttr("aria-activedescendant", this.rows[this.sel].id);
		this.showPreview();
	}

	select(i) {
		if (this.rows[this.sel]) { this.rows[this.sel].removeClass("is-on"); this.rows[this.sel].setAttr("aria-selected", "false"); }
		this.sel = i;
		this.rows[i].addClass("is-on");
		this.rows[i].setAttr("aria-selected", "true");
		this.input.setAttr("aria-activedescendant", this.rows[i].id);
		this.rows[i].scrollIntoView({ block: "nearest" });
		this.showPreview();
	}

	// The file a result stands for: a material card stands for the PDF or slides it points at.
	target(x) {
		if (x.type !== "material") return x.file;
		const m = /\[\[([^|\]]+)/.exec(String(((this.app.metadataCache.getFileCache(x.file) || {}).frontmatter || {}).file || ""));
		return (m && this.app.vault.getAbstractFileByPath(m[1])) || x.file;
	}

	showPreview() {
		clearTimeout(this.pt);
		this.pt = setTimeout(async () => {
			const r = this.results[this.sel];
			if (!r) return;
			const f = this.target(r.x);
			this.preview.empty();
			const head = this.preview.createDiv("sos-qs-phead");
			head.createDiv({ cls: "sos-qs-ptitle", text: r.x.title });
			head.createDiv({ cls: "sos-qs-meta", text: f.path });
			const box = this.preview.createDiv("sos-qs-pbody markdown-rendered");
			try {
				if (f.extension === "md") {
					const txt = (await this.app.vault.cachedRead(f)).replace(/^---[\s\S]*?\n---\n/, "").replace(/```dataviewjs[\s\S]*?```/g, "").slice(0, 5000);
					await QS.MarkdownRenderer.render(this.app, txt || "_Empty note._", box, f.path, this.comp);
				} else if (/^(png|jpe?g|webp|pdf)$/i.test(f.extension)) {
					await QS.MarkdownRenderer.render(this.app, `![[${f.path}]]`, box, f.path, this.comp);
				} else box.createDiv({ cls: "sos-qs-empty", text: `${f.extension.toUpperCase()} file: press Enter to open it.` });
			} catch (e) {
				box.createDiv({ cls: "sos-qs-empty", text: `No preview: ${e.message}. Enter still opens it.` });
			}
		}, 120);
	}

	open(r, newTab) {
		if (!r) return;
		this.close();
		const core = window.__studyos && window.__studyos.mod && window.__studyos.mod.core;
		if (r.x.type === "material" && core && core.runEndpoint && !newTab) return core.runEndpoint(this.app, "openMaterial", { card: r.x.file });
		this.app.workspace.getLeaf(newTab ? "tab" : false).openFile(this.target(r.x));
	}
}
