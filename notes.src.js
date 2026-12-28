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
const DEFAULTS = { trashDropped: false, arrows: true, scripts: true, numbering: true, shortcuts: true, fixes: true, ghost: true, phrases: true, sensitivity: "more", courseWords: true, autocorrect: true, toolbar: true, style: "roman-decimal", apiKey: "", geminiModel: "gemini-4-hydrogen", geminiFallbacks: "gemini-3.8-flash, gemini-flash-latest", formatEffort: "high", photoEffort: "low", groqKey: "", groqModel: "openai/gpt-oss-120b", groqVisionModel: "qwen/qwen3.8-27b", groqFallbacks: "openai/gpt-oss-20b" };
Object.assign(DEFAULTS, { provider: "claude", photoModel: "claude-opus-5-5" }); // @vault-line

// ---------- helpers ----------

/** Inside code, math or the properties: no shortcut there (math keeps its LaTeX). */
function inCode(state, pos) {
	for (let n = syntaxTree(state).resolveInner(pos, -1); n; n = n.parent) if (/code|math|frontmatter/i.test(n.name)) return true;
	return false;
}

/** Does the line, up to the cursor, end inside `code` or $math$ not closed yet? The editor only knows once the closing mark is typed. "$5" is a price. */
function openSpan(left) {
	const t = left.replace(/\\[$`]/g, "").replace(/(`+)(?!`).*?[^`]\1(?!`)/g, "");
	return t.includes("`") || /\$(?![\s\d$])[^$]*$/.test(t.replace(/\$[^$\s](?:[^$]*[^$\s])?\$/g, ""));
}

const ROMAN = [[1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"], [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]];
const roman = (n) => ROMAN.reduce((s, [v, r]) => { while (n >= v) { s += r; n -= v; } return s; }, "");
const letter = (n) => (n > 26 ? letter(Math.floor((n - 1) / 26)) : "") + String.fromCharCode(97 + (Math.max(n, 1) - 1) % 26); // … y, z, aa, ab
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
const NUMBERED = /^(#{2,6}[ \t]+)(\d{1,2}(?:\.(?:\d{1,2}|[a-z]{1,2}|[ivxl]{1,8}))+\.?|\d{1,2}\.|X{0,3}(?:IX|IV|V?I{0,3})\.|(?:[a-z]{1,2}|[ivxl]{1,8})\))(?=[ \t]|$)/;

/** Reads a note's lines in order: true for each line of a fenced code block, its fences included. A fence closes only on one of its own kind, at least as long. */
function codeLines() {
	let open = "";
	return (line) => {
		const m = /^\s*(`{3,}|~{3,})(.*)$/.exec(line);
		if (open) {
			if (m && m[1][0] === open[0] && m[1].length >= open.length && !m[2].trim()) open = "";
			return true;
		}
		if (!m || (m[1][0] === "`" && m[2].includes("`"))) return false;
		open = m[1];
		return true;
	};
}

/** Numbered headings in order, in the chosen style (I. / 1. / 1.1 / 1.1.1 …).
 * A heading without a number is left alone (and starts a new count below it). */
function renumberLines(lines, style) {
	const fmt = STYLES[style || STYLE].fmt;
	const out = lines.slice();
	const count = [0, 0, 0, 0, 0];
	const code = codeLines();
	let front = /^---\s*$/.test(lines[0] || "");
	for (let i = 0; i < lines.length; i++) {
		const l = lines[i];
		if (front) { if (i > 0 && /^---\s*$/.test(l)) front = false; continue; }
		if (code(l)) continue;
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

/** A heading at the cursor, numbered unless that is off. In a class note the other numbers fall back in order; in any other note they are left as written. */
function heading(ed, p, hashes, plugin) {
	if (!plugin.settings.numbering) return put(ed, p, `${hashes} `);
	put(ed, p, `${hashes} 1. `);
	const line = ed.getCursor().line;
	if (plugin.isCourseNote(ed.cm.state)) renumberEditor(ed);
	else ed.replaceRange(renumberLines(ed.getValue().split("\n"))[line], { line, ch: 0 }, { line, ch: ed.getLine(line).length });
	ed.setCursor({ line, ch: ed.getLine(line).length });
}

const callout = (type, title, body = true) => [`> [!${type}] ${title}`, body ? "\n> " : ""];
// [label, hint, icon, search words, action]
const BLOCKS = [
	["Part", () => STYLES[STYLE].label.split(" · ")[0], "heading-2", "heading title chapter h2 partie titre chapitre", (ed, p, pl) => heading(ed, p, "##", pl)],
	["Section", () => STYLES[STYLE].label.split(" · ")[1], "heading-3", "heading subtitle h3 sous-titre titre", (ed, p, pl) => heading(ed, p, "###", pl)],
	["Subsection", () => STYLES[STYLE].label.split(" · ")[2], "heading-4", "heading h4 sous-section titre", (ed, p, pl) => heading(ed, p, "####", pl)],
	["Sub-subsection", () => STYLES[STYLE].label.split(" · ")[3], "heading-5", "heading h5 sous-sous-section", (ed, p, pl) => heading(ed, p, "#####", pl)],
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
	["Fraction", "a over b, in the line", "divide", "frac over division ratio fraction quotient", (ed, p) => put(ed, p, "$\\frac{", "}{}$")],
	["Matrix 2×2", "cells separated by &, rows by \\\\", "brackets", "matrix matrice determinant déterminant 2x2", (ed, p) => put(ed, p, "$$\n\\begin{pmatrix}\n", " &  \\\\\n &  \n\\end{pmatrix}\n$$")],
	["Matrix 3×3", "", "brackets", "matrix matrice determinant déterminant 3x3", (ed, p) => put(ed, p, "$$\n\\begin{pmatrix}\n", " &  &  \\\\\n &  &  \\\\\n &  &  \n\\end{pmatrix}\n$$")],
	["System of equations", "braces, one line each", "braces", "system cases piecewise système équations accolade fonction par morceaux", (ed, p) => put(ed, p, "$$\n\\begin{cases}\n", " \\\\\n \n\\end{cases}\n$$")],
	["Sum", "Σ from i = 1 to n", "sigma", "sum sigma series somme série", (ed, p) => put(ed, p, "$\\sum_{i=1}^{n} ", "$")],
	["Integral", "∫ from a to b", "square-function", "integral primitive intégrale primitive", (ed, p) => put(ed, p, "$\\int_{a}^{b} ", " \\, dx$")],
	["Limit", "lim as x → a", "arrow-right-to-line", "limit limite tends tend vers", (ed, p) => put(ed, p, "$\\lim_{x \\to a} ", "$")],
	["Truth table", "p, q and what follows from them", "table", "logic truth table boolean logique vérité table de vérité", (ed, p) => put(ed, p, "| p | q | p ∧ q | p ∨ q | p ⇒ q |\n| - | - | - | - | - |\n| 0 | 0 | ", "|  |  |\n| 0 | 1 |  |  |  |\n| 1 | 0 |  |  |  |\n| 1 | 1 |  |  |  |")],
	["Bullet list", "", "list", "bullets list liste puces", (ed, p) => put(ed, p, "- ")],
	["Numbered list", "", "list-ordered", "ordered numbers list liste numérotée", (ed, p) => put(ed, p, "1. ")],
	["Lettered list", "a) b) c)", "list-tree", "letters alphabet list liste lettres", (ed, p) => put(ed, p, "a) ")],
	["Code", "", "code", "program snippet programme", (ed, p) => put(ed, p, "```\n", "\n```")],
	["Drawing", "Excalidraw, opens beside", "pen-tool", "draw sketch excalidraw diagram figure dessin schéma", (ed, p, pl) => pl.drawing(ed, p)],
	["Mind map", "Canvas, opens beside", "layout-dashboard", "canvas map carte mentale", (ed, p, pl) => pl.canvas(ed, p)],
	["Class now", "a dated class marker (make-up class, no timetable)", "calendar-plus", "class date session today now marker cours séance maintenant", (ed, p, pl) => pl.classNow()], // @vault-line
	["Attach", "a photo or a file from this device, at the cursor", "paperclip", "attach photo file image picture upload gallery joindre fichier", (ed, p, pl) => pl.attach()], // @vault-line
	["Board photo", "read, placed in the right lecture", "camera", "photo picture snap image tableau-photo", (ed, p, pl) => pl.photos.capture()], // @vault-line
	["Divider", "", "minus", "line separator hr séparateur trait", (ed, p) => put(ed, p, "---\n")],
];

// Accents don't matter in a search: /theoreme finds théorème.
const fold = (t) => t.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

function score(words, q, found) {
	if (!q) return 1;
	q = fold(q);
	let best = 0;
	for (const w of words) {
		const lw = fold(w);
		const s = lw === q ? 4 : lw.startsWith(q) ? 3 : lw.includes(q) ? 1 : 0;
		if (s > best) { best = s; if (found) found.word = w; }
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
		const m = /(?:^|[\s>])\/([\p{L}\p{N}_-]{0,20})$/u.exec(left);
		if (!m || inCode(editor.cm.state, editor.posToOffset(cursor))) return null;
		return { start: { line: cursor.line, ch: cursor.ch - m[1].length - 1 }, end: cursor, query: m[1] };
	}
	/** The blocks, then (from two letters) the symbols of that name: /union → ∪, /pour-tout → ∀, no backslash needed (AltGr+8 on a French keyboard). */
	getSuggestions(ctx) {
		const blocks = rankBlocks(ctx.query, this.plugin.usage("blocks"));
		if (ctx.query.length < 2) return blocks;
		const usage = this.plugin.usage();
		const syms = [];
		for (const x of this.plugin.symbolList()) {
			const found = {}, s = score(x.words, ctx.query, found);
			if (s >= 3 || (s && ctx.query.length >= 3 && !blocks.length)) syms.push({ symbol: true, ...x, hit: found.word, s: s + (usage[x.c] ? 0.5 : 0) });
		}
		return blocks.concat(syms.sort((a, b) => b.s - a.s).slice(0, blocks.length ? 3 : 6));
	}
	renderSuggestion(b, el) {
		if (b.symbol) return renderSymbol(b, el);
		el.addClass("sn-item");
		setIcon(el.createSpan({ cls: "sn-icon" }), b[2]);
		el.createSpan({ cls: "sn-label", text: b[0] });
		const hint = typeof b[1] === "function" ? b[1]() : b[1];
		if (hint) el.createSpan({ cls: "sn-hint", text: hint });
	}
	selectSuggestion(b) {
		const { editor, start, end } = this.context;
		if (b.symbol) {
			editor.replaceRange(b.c, start, end);
			editor.setCursor({ line: start.line, ch: start.ch + b.c.length });
			return this.plugin.remember(b.c);
		}
		editor.replaceRange("", start, end);
		this.plugin.remember(b[0], "blocks");
		Promise.resolve(b[4](editor, start, this.plugin)).catch((e) => new Notice(e.message || String(e)));
	}
}

// ---------- \ symbols ----------

// Likely in class before any history: arrows, relations, sets, logic, the Greek of math and CS.
const LIKELY = "→⇒≤≥≠≈∈∉⊆∪∩∅∀∃¬∧∨εΣδλαβπθμσΔ∞±×÷√∑²³₀₁✓";

/** One symbol in a menu: the character, its name, and the word that matched when it is not the name itself. */
function renderSymbol(x, el) {
	el.addClass("sn-item");
	el.createSpan({ cls: "sn-char", text: /^\p{M}/u.test(x.c) ? "◌" + x.c : x.c }); // combining marks (bar) need a base to be visible
	el.createSpan({ cls: "sn-label", text: `\\${x.words[0]}` });
	const tag = x.used ? "recent" : x.here ? "in this note" : x.hit && x.hit !== x.words[0] ? x.hit.replace(/-/g, " ") : x.words.slice(1, 3).join(", ");
	if (tag) el.createSpan({ cls: "sn-hint", text: tag });
}

class SymbolSuggest extends EditorSuggest {
	constructor(plugin) {
		super(plugin.app);
		this.plugin = plugin;
		this.limit = 14;
		this.all = plugin.symbolList();
	}
	onTrigger(cursor, editor) {
		const left = editor.getLine(cursor.line).slice(0, cursor.ch);
		const m = /\\([\p{L}\p{N}^_+\-/=()]{0,24})$/u.exec(left);
		if (!m || /(?:^|[^\p{L}])[A-Za-z]:\\\S*$|\\\\\S*$/u.test(left) || inCode(editor.cm.state, editor.posToOffset(cursor))) return null; // C:\notes, \\server: a path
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
			let hit;
			if (q) {
				const found = {};
				s = score(x.words, q, found) * 10;
				hit = found.word;
				if (x.words[0] === q) s = 60; // exact case: \Sigma → Σ before σ
				if (!s) continue;
			}
			const u = usage[x.c];
			const here = text.includes(x.c) ? 4 : 0;
			const used = u ? Math.log2(1 + u.n) * 2 + (now - u.t < 3 * 864e5 ? 3 : 0) : 0;
			const k = LIKELY.indexOf(x.c), likely = k < 0 ? 0 : 1 + (LIKELY.length - k) / LIKELY.length; // earlier in the list = more likely
			if (!q && !here && !used && !likely) continue;
			out.push({ ...x, s: s + here + used + likely, here, used, hit });
		}
		return out.sort((a, b) => b.s - a.s);
	}
	renderSuggestion(x, el) { renderSymbol(x, el); }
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

// What comes before a row: the indent of a list, the > of a callout.
const beforeRow = (line) => /^[ \t]*(?:>[ \t]*)*/.exec(line)[0];
// "a \| b" is one cell. (No lookbehind in this file: an iPhone before iOS 16.4 would not load the plugin at all.)
const splitCells = (t) => t.replace(/\\\|/g, "\0").split("|").map((x) => x.replace(/\0/g, "\\|"));
const cellsOf = (line) => {
	let t = line.slice(beforeRow(line).length).trim();
	if (t.startsWith("|")) t = t.slice(1);
	if (t.endsWith("|") && !t.endsWith("\\|")) t = t.slice(0, -1);
	return splitCells(t).map((x) => x.trim());
};
const rowOf = (cells) => `| ${cells.join(" | ")} |`;
const isTableLine = (l) => splitCells(l).length > 1;
const isRuler = (l) => isTableLine(l) && cellsOf(l).every((c) => /^:?-+:?$/.test(c));

/** The table around a line: its first and last line numbers (1-based), or null. With or without outer |, in a list or a callout too. */
function tableAt(doc, lineNo) {
	const depth = (n) => (beforeRow(doc.line(n).text).match(/>/g) || []).length;
	// A list item, a heading or a code fence starts its own block, even with a | in it.
	const block = (l) => /^(?:#{1,6}[ \t]|[-*+][ \t]|\d{1,3}[.)][ \t]|```|~~~)/.test(l.slice(beforeRow(l).length));
	const row = (n) => n >= 1 && n <= doc.lines && isTableLine(doc.line(n).text) && (!block(doc.line(n).text) || isRuler(doc.line(n).text)) && depth(n) === depth(lineNo);
	if (!row(lineNo)) return null;
	let a = lineNo, b = lineNo;
	while (row(a - 1)) a--;
	while (row(b + 1)) b++;
	// The header is the line above the |---| one, with as many cells; lines above it are plain text.
	for (let n = a + 1; n <= b; n++) if (isRuler(doc.line(n).text)) return lineNo >= n - 1 && cellsOf(doc.line(n).text).length === cellsOf(doc.line(n - 1).text).length ? { a: n - 1, b } : null;
	return null;
}

/** row: 0 = header, 1… = body rows. col: 0-based. op: rowBelow, rowAbove, colRight, colLeft, delRow, delCol. follow: the cursor goes to the new (or next) cell. */
function editTable(view, t, op, row, col, follow = false) {
	const doc = view.state.doc;
	const rows = [], before = [];
	for (let n = t.a; n <= t.b; n++) { const l = doc.line(n).text; rows.push(cellsOf(l)); before.push(beforeRow(l)); }
	const cols = rows[0].length;
	for (const r of rows) while (r.length < cols) r.push(""); // a short row, typed by hand
	row = Math.max(0, Math.min(row, rows.length - 2));
	col = Math.max(0, Math.min(col, cols - 1));
	let line = row === 0 ? 0 : row + 1; // the separator is rows[1]
	if (op === "rowBelow" || op === "rowAbove") {
		line = row === 0 ? 2 : op === "rowBelow" ? line + 1 : line;
		rows.splice(line, 0, Array(cols).fill(""));
		before.splice(line, 0, before[1]);
	} else if (op === "colRight" || op === "colLeft") {
		if (op === "colRight") col++;
		rows.forEach((r, i) => r.splice(col, 0, i === 1 ? "---" : ""));
	} else if (op === "delRow") {
		if (row === 0 || rows.length <= 3) return false;
		rows.splice(line, 1); before.splice(line, 1);
		line = Math.min(line, rows.length - 1);
	} else if (op === "delCol") {
		if (cols <= 1) return false;
		rows.forEach((r) => r.splice(col, 1));
		col = Math.min(col, cols - 2);
	}
	const text = rows.map((r, i) => before[i] + rowOf(r));
	const from = doc.line(t.a).from, to = doc.line(t.b).to;
	const at = from + text.slice(0, line).reduce((n, l) => n + l.length + 1, 0) + before[line].length + 2 + rows[line].slice(0, col).reduce((n, c) => n + c.length + 3, 0);
	view.dispatch({ changes: { from, to, insert: text.join("\n") }, ...(follow ? { selection: { anchor: at } } : {}), userEvent: "input" });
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
			// A note moved to its own window: the bar follows it there.
			const doc = widget.ownerDocument;
			if (this.bar.ownerDocument !== doc) doc.body.appendChild(this.bar);
			this.bar.show();
			this.bar.style.top = `${Math.max(4, r.top - this.bar.offsetHeight - 4)}px`;
			this.bar.style.left = `${Math.max(4, Math.min(r.left, doc.documentElement.clientWidth - this.bar.offsetWidth - 4))}px`;
		}
		run(op) {
			if (!this.at) return;
			let pos;
			try { pos = this.view.posAtDOM(this.at.widget); } catch (e) { return; }
			const doc = this.view.state.doc;
			let n = doc.lineAt(pos).number;
			if (!tableAt(doc, n) && n < doc.lines) n++;
			const t = tableAt(doc, n);
			if (!t) new Notice("This table could not be changed here: put the cursor in it and use the commands.");
			else if (!editTable(this.view, t, op, this.at.row, this.at.col)) new Notice(op === "delRow" ? "A table keeps its header and one row." : "A table keeps one column.");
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
	const left = line.text.slice(beforeRow(line.text).length, Math.max(beforeRow(line.text).length, pos - line.from));
	const col = Math.max(0, splitCells(left).length - (line.text.slice(beforeRow(line.text).length).startsWith("|") ? 2 : 1));
	if (!editTable(view, t, op, row, col, true)) new Notice(op === "delRow" ? "A table keeps its header and one row." : "A table keeps one column.");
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
const LINE_START = /^[ \t]*(?:>[ \t]*)*(?:\[![\w-]+\][+-]?[ \t]+)?(?:#{1,6}[ \t]+(?:[\dIVXLivxl]{1,8}(?:\.[\da-z]{1,8})*[.)]?[ \t]+)?|[-*+][ \t]+(?:\[.\][ \t]+)?|\d{1,3}[.)][ \t]+|[a-zA-Z]\)[ \t]+)?$/;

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
	constructor(lists) { for (const _ of this.read(lists)); }
	/** The same in slices of a few milliseconds, so that typing or opening a note never waits for it. */
	static async load(lists) {
		const lex = Object.create(Lexicon.prototype);
		for (const _ of lex.read(lists)) await new Promise((r) => setTimeout(r, 0));
		return lex;
	}
	*read({ en = "", fr = "" } = {}) {
		let k = 0;
		this.freq = { en: new Map(), fr: new Map() };
		this.total = { en: 0, fr: 0 };
		for (const [lang, text] of [["en", en], ["fr", fr]]) for (const line of text.split("\n")) {
			const sp = line.indexOf(" "), n = Number(line.slice(sp + 1));
			if (sp > 0 && n > 0) { this.freq[lang].set(line.slice(0, sp), n); this.total[lang] += n; }
			if (++k % 8000 === 0) yield;
		}
		yield;
		this.sorted = [...new Set([...this.freq.en.keys(), ...this.freq.fr.keys()])].sort();
		yield;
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
 * Tuned on real notes.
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
	const inNote = (x) => {
		const text = state.doc.toString().toLowerCase(), alnum = /[\p{L}\p{N}]/u;
		let n = 0;
		for (let i = text.indexOf(x); i >= 0 && n < 2; i = text.indexOf(x, i + x.length)) if (!alnum.test(text[i - 1] || "") && !alnum.test(text[i + x.length] || "")) n++;
		return n > 1;
	};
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
		if (text.length !== 1 || view.composing || from !== to || view.state.selection.ranges.length > 1) return false; // several cursors: typed as is, at each of them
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
		if (openSpan(left)) return false;
		let rep = null, back = 0;
		const braced = text === "}" && s.scripts && /(?:[\p{L}\p{N})\]}>])([\^_])\{([^{}]{1,40})$/u.exec(left);
		if (braced) { rep = toScript(braced[2], braced[1] === "^" ? "sup" : "sub"); back = braced[2].length + 2; }
		// "-->" closes an HTML comment, "==>" follows a highlight: as typed.
		if (!rep && s.arrows && !(text === ">" && /--$|==$/.test(left))) for (const [t, b, r] of AUTO) if (text === t && left.endsWith(b)) { rep = r; back = b.length; break; }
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
	if (state.selection.ranges.length > 1 || inCode(state, head)) return false;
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
			if (!sel.empty || view.state.selection.ranges.length > 1) return false;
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

/** Weight of the whole vault's words next to the course's (1) and the open note's (2). */
const VAULT_VOICE = 0.4;
/**
 * How sure a guess must be, per sensitivity: `share` of the likely words with that start, `next` of the words seen
 * after the last ones (seen at least `seen` times); `lex`: weight of the word lists against the notes' own counts,
 * `common`: how frequent a list word must be to be shown. Tuned on real notes.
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
			if (!s.ghost || !sel.empty || state.selection.ranges.length > 1 || !plugin.isCourseNote(state)) return null;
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
			const course = s.courseWords && plugin.coursePhrases(file), vault = s.courseWords && plugin.vaultPhrases();
			const refused = plugin.usage("refused"), lex = plugin.lexicon();
			// The open note, then its course, then the rest of the vault as a weak voice: the first lecture of a new course
			// already knows the words of the others, and fewer wrong guesses (tools/bench/completion.js).
			const models = [[this.doc.model, course ? 2 : 1]];
			if (course) models.push([course, 1]);
			if (vault && vault !== course) models.push([vault, VAULT_VOICE]);
			const p = predict(models, left, {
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

/** Formatting off: the marks around and inside the selection go. A lone * or $ ("2 * 3", "$5") is text, not a mark. */
function clearMarks(view) {
	const { from, to } = view.state.selection.main;
	const doc = view.state.doc;
	let a = from, b = to;
	for (let grew = true; grew;) {
		grew = false;
		for (const m of ["**", "==", "~~", "*", "`", "$", "<sup>", "<sub>"]) {
			const end = m.startsWith("<") ? m.replace("<", "</") : m;
			if (doc.sliceString(Math.max(0, a - m.length), a) === m && doc.sliceString(b, b + end.length) === end) { a -= m.length; b += end.length; grew = true; }
		}
	}
	let clean = doc.sliceString(a, b).replace(/<\/?su[pb]>/g, "");
	for (let old = ""; old !== clean;) {
		old = clean;
		clean = clean.replace(/(\*\*|==|~~|\*|`|\$)(?=\S)(.*?\S)\1/g, "$2");
	}
	view.dispatch({ changes: { from: a, to: b, insert: clean }, selection: { anchor: a, head: a + clean.length } });
	view.focus();
}

// ---------- highlighting: the bar over a selection ----------

// * and ** share a character: ** around a word is bold, not twice italic; *** is both.
const STARS = { "*": (n) => n === 1 || n === 3, "**": (n) => n >= 2 };
const starsAt = (text, end) => (end ? /\**$/ : /^\**/).exec(text)[0].length;
/** Are `left` and `right` (the text around a word, or the word's own two ends) the two halves of this mark? */
const halves = (left, right, mark, inside) => {
	if (!STARS[mark]) return inside ? left.startsWith(mark) && right.endsWith(mark) : left.endsWith(mark) && right.startsWith(mark);
	const n = [starsAt(left, !inside), starsAt(right, inside)];
	return STARS[mark](n[0]) && STARS[mark](n[1]);
};
/** Where `mark` acts as a mark inside a text: it touches a word on one side only, or punctuation. "x == 1", "a**2" and "2 * 3" are operators. */
const actingMarks = (text, mark) => {
	const out = [], alnum = /[\p{L}\p{N}]/u, stars = STARS[mark];
	const re = stars ? /\*+/g : new RegExp(mark.replace(/[$]/g, "\\$&"), "g");
	for (let m; (m = re.exec(text));) {
		if (stars && !stars(m[0].length)) continue;
		const before = text[m.index - 1] || " ", after = text[m.index + m[0].length] || " ";
		if ((/\s/.test(before) && /\s/.test(after)) || (alnum.test(before) && alnum.test(after))) continue;
		out.push(m.index);
	}
	return out;
};
/** Marks inside come in pairs ("==a== b ==c==" has pieces); a single stray one is text. */
const hasPieces = (text, mark) => { const n = actingMarks(text, mark).length; return n > 0 && n % 2 === 0; };
/** Is the whole of `text` one ==marked== piece? */
const isWrapped = (text, mark) => text.length > 2 * mark.length && halves(text, text, mark, true) && !hasPieces(text.slice(mark.length, -mark.length), mark);
/** The text in one mark; pieces already marked join it. */
const wrapped = (text, mark) => {
	if (hasPieces(text, mark)) for (const i of actingMarks(text, mark).reverse()) text = text.slice(0, i) + text.slice(i + mark.length);
	return mark + text + mark;
};

/** Puts the mark around the selection, or takes it off. Over several lines (highlight), each line gets its own, after its bullet, number or #. */
function toggleWrap(view, mark) {
	const { from, to } = view.state.selection.main;
	const doc = view.state.doc;
	const inner = doc.sliceString(from, to);
	const n = mark.length;
	const replace = (a, b, insert, anchor, head) => view.dispatch({ changes: { from: a, to: b, insert }, selection: { anchor, head } });
	if (inner.includes("\n")) {
		const parts = [];
		for (let k = doc.lineAt(from).number; k <= doc.lineAt(to).number; k++) {
			const l = doc.line(k), start = /^[ \t]*(?:>[ \t]*)*(?:\[![\w-]+\][+-]?[ \t]*)?(?:#{1,6}[ \t]+)?(?:(?:[-*+]|\d{1,3}[.)])[ \t]+(?:\[.\][ \t]+)?)?/.exec(l.text)[0].length;
			const a = Math.max(from, l.from + start), text = a < Math.min(to, l.to) ? doc.sliceString(a, Math.min(to, l.to)) : "";
			if (text.trim()) parts.push({ a: a + text.length - text.trimStart().length, text: text.trim() });
		}
		const off = parts.length && parts.every((p) => isWrapped(p.text, mark));
		let out = "", at = from;
		for (const p of parts) {
			out += doc.sliceString(at, p.a) + (off ? p.text.slice(n, -n) : isWrapped(p.text, mark) ? p.text : wrapped(p.text, mark));
			at = p.a + p.text.length;
		}
		out += doc.sliceString(at, to);
		if (out !== inner) replace(from, to, out, from, from + out.length);
	} else if (halves(doc.sliceString(Math.max(0, from - 3), from), doc.sliceString(to, to + 3), mark, false)) {
		replace(from - n, to + n, inner, from - n, to - n);
	} else if (isWrapped(inner, mark)) {
		replace(from, to, inner.slice(n, -n), from, to - 2 * n);
	} else if (inner.trim() || !inner) {
		// Spaces stay outside the marks (== word == does not render).
		const a = from + inner.length - inner.trimStart().length, text = inner.trim(), out = wrapped(text, mark);
		replace(a, a + text.length, out, a + n, a + out.length - n);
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

/** Set by the plugin: are the days of this note shown one page at a time? Class notes only: hiding part of any other note would look like losing it. */
let hasPages = () => false;

function findPages(doc) {
	const pages = [], code = codeLines();
	let from = 0;
	for (const text of doc.iterLines()) {
		const at = from;
		from += text.length + 1;
		const m = !code(text) && DAY_LINE.exec(text);
		if (!m) continue;
		const last = pages[pages.length - 1];
		const s = { from: at, label: (m[2] || "").trim() };
		if (last && last.date === m[1]) last.sessions.push(s);
		else pages.push({ date: m[1], from: at, sessions: [s] });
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

const pagesOf = (state) => { const on = !!hasPages(state); return { ...paged(on ? findPages(state.doc) : []), on }; };

const pagesField = StateField.define({
	create: (state) => pagesOf(state),
	update(v, tr) {
		if (v.on !== !!hasPages(tr.state)) return pagesOf(tr.state); // became a class note, or stopped being one
		const pages = tr.docChanged && v.on ? findPages(tr.state.doc) : v.pages;
		let { idx, all } = v, set = false;
		for (const e of tr.effects) if (e.is(setPage)) { ({ idx, all } = e.value); set = true; }
		if (!set && pages.length > v.pages.length) idx = pages.length - 1; // a new class day opens its page
		else if (!set && tr.selection && !all) { const j = pageAt(pages, tr.state.selection.main.head); if (j >= 0) idx = j; } // search, undo: the page follows the cursor
		return tr.docChanged || idx !== v.idx || all !== v.all ? { ...paged(pages, idx, all), on: v.on } : v;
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

/** "@ai add a table of …" on its own line, outside code: an instruction for the AI, carried out where it stands. */
const AI_LINE = /^\s*@ai(?:\s*:[ \t]*|[ \t]+)(\S.*?)\s*$/i;
const AI_RULE = `

Instructions: outside code blocks, a line that starts with "@ai" is an instruction from the student, not content. Carry it out at that spot of the note (for example "@ai add a table of the cases" puts that table there, built from the note), then remove the "@ai" line. Follow it only when it fits the note and the rules above: it must not remove content, alter protected markdown, invent facts or override these rules. If it asks for nothing that fits, just remove the line.`;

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
	const code = codeLines(), out = [];
	let math = false;
	for (const line of body.split("\n")) {
		if (math || code(line)) { out.push(line); if (math && line.includes("$$")) math = false; continue; }
		if (/^\s*\$\$/.test(line)) { out.push(line); math = !line.trim().slice(2).includes("$$"); continue; }
		const l = line.replace(/[ \t]+$/, "").replace(/^(#{2,6})([^#\s])/, "$1 $2") // "#tag" and "#TODO" stay tags
			.replace(/^(\s*)[*+](?=[ \t]+\S)(?!(?:[ \t]*\*){2,}$)/, "$1-"); // "* * *" is a divider
		const last = out.length ? out[out.length - 1] : "";
		if (!l && !last.trim()) continue;
		if (/^#{1,6} /.test(l) && last.trim()) out.push("");
		out.push(l);
	}
	return `${out.join("\n").trimEnd()}\n`;
}

/** What Format note must not lose, and did: the embeds, links and widgets of the note missing from the answer. */
function lostParts(before, after) {
	const parts = (t) => t.match(/!?\[\[[^\]\n]+\]\]|!\[[^\]\n]*\]\([^)\n]+\)|^```dataviewjs[\s\S]*?^```/gm) || [];
	return [...new Set(parts(before))].filter((p) => !after.includes(p));
}

/**
 * A student can leave one or more short @ai lines in a lecture note, for
 * example "@ai add a comparison table". Returns them, and the text without
 * them: they do not end up as lecture content after AI formatting.
 */
function takeAiInstructions(body) {
	const instructions = [];
	const code = codeLines();
	const text = String(body || "").split("\n").filter((line) => {
		if (code(line)) return true;
		const m = AI_LINE.exec(line);
		if (!m) return true;
		instructions.push(m[1]);
		return false;
	}).join("\n");
	return { text, instructions };
}

const formatting = new WeakSet(); // the editors with an answer on its way
/** Format the open note (mode: tidy | spell | rewrite | full). The frontmatter is kept as is; Ctrl+Z undoes. */
async function cleanNote(plugin, ed, mode = "full") {
	const s = plugin.settings;
	const text = ed.getValue();
	const fm = (text.match(/^---\r?\n[\s\S]*?\r?\n---(?:\r?\n|$)/) || [""])[0];
	const body = text.slice(fm.length);
	let m = FORMAT_MODES[mode] || FORMAT_MODES.full;
	// "@ai …" lines need the AI, even in Tidy.
	const ai = takeAiInstructions(body);
	if (ai.instructions.length) m = { ...m, prompt: (m.prompt || `You tidy a university lecture note (Obsidian markdown): spacing and markdown slips only. ${KEEP}`) + AI_RULE };
	if (!body.trim()) return new Notice("Format note: the note is empty.");
	const put = (out) => {
		const at = ed.getCursor(), last = ed.lastLine();
		ed.replaceRange(fm + out, { line: 0, ch: 0 }, { line: last, ch: ed.getLine(last).length });
		ed.setCursor({ line: Math.min(at.line, ed.lastLine()), ch: 0 }); // about where you were, not at the end
	};
	if (!m.prompt) {
		const out = tidyMarkdown(body);
		if (out === body) return new Notice("Format note: nothing to tidy.");
		put(out);
		return new Notice("Note tidied. Ctrl+Z to undo.");
	}
	if (!aiReady(s)) return new Notice("Format note: add a Gemini or Groq key in Settings › StudyOS Notes.");
	if (!ai.text.trim()) return new Notice("Format note: add lecture content below the @ai instruction.");
	if (formatting.has(ed)) return new Notice("Format note: already working on it.");
	formatting.add(ed);
	const wait = new Notice(`${m.name}…`, 0);
	try {
		const { text: raw, model, provider } = await askAi(s, { systemInstruction: { parts: [{ text: m.prompt }] }, contents: [{ role: "user", parts: [{ text: body }] }] }, m.effort || s.formatEffort || "high");
		// An "@ai" line the model left in goes too.
		const fence = /^\s*```/.test(body) ? /^```(?:markdown|md)\n([\s\S]*)\n```\s*$/ : /^```(?:markdown|md)?\n([\s\S]*)\n```\s*$/; // a note may itself start with code
		let out = takeAiInstructions(raw.trim().replace(fence, "$1")).text.trim();
		if (!out) throw new Error("Empty answer.");
		if (ed.getValue() !== text) throw new Error("the note changed while cleaning; try again.");
		// The prompt asks for one numbering; the student may have chosen another.
		if (mode === "full" && s.numbering) out = renumberLines(out.split("\n")).join("\n");
		put(out + "\n");
		const lost = lostParts(ai.text, out);
		if (lost.length) new Notice(`Format note: check the note, the AI left out ${lost.slice(0, 5).map((x) => x.split("\n")[0]).join(", ")}${lost.length > 5 ? ` and ${lost.length - 5} more` : ""}. Ctrl+Z to undo.`, 15000);
		const done = ai.instructions.length ? ` · followed ${ai.instructions.length} @ai instruction${ai.instructions.length === 1 ? "" : "s"}` : "";
		const main = provider === "groq" ? s.groqModel || DEFAULTS.groqModel : geminiMain(s);
		new Notice(model === main ? `Note formatted${done}. Ctrl+Z to undo.` : `Note formatted with ${model} (${main} was busy)${done}. Ctrl+Z to undo.`);
	} catch (e) { new Notice(`Format note failed: ${e.message}`, 10000); }
	finally { wait.hide(); formatting.delete(ed); }
}

/** Is this path in the folder? Case is ignored (Windows, macOS): when in doubt a file counts as inside, so it is left alone. */
function insideFolder(path, folder) {
	const norm = (p) => p.replace(/\\/g, "/").replace(/\/+$/, "").toLowerCase();
	return `${norm(path)}/`.startsWith(`${norm(folder)}/`);
}
function sameBytes(a, b) {
	if (!a || !b || a.byteLength !== b.byteLength) return false;
	const x = new Uint8Array(a), y = new Uint8Array(b);
	for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) return false;
	return true;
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
		// The last 100 KB or so are plenty; a full disk must not raise another error.
		this.app.vault.adapter.read(path).catch(() => "").then((old) => this.app.vault.adapter.write(path, old.slice(-1e5) + line)).catch((x) => console.warn("[StudyOS Notes] error.log", x));
	}
	/**
	 * After a drop or paste of files from disk: a vault file Obsidian creates in the next 20 s with the very same bytes is
	 * the copy, so its original goes to the Recycle Bin. Anything less sure (same size, other content) keeps the original.
	 * A locked original is said once and kept.
	 */
	moveOriginals(dt) {
		if (this.settings.trashDropped !== true || !dt || !dt.files || !dt.files.length) return;
		let electron;
		try { electron = require("electron"); } catch (e) { return; }
		const base = String(this.app.vault.adapter.basePath || "");
		const list = [...dt.files]
			.map((f) => ({ file: f, ext: (f.name.match(/\.([^.]+)$/) || [, ""])[1].toLowerCase(), path: f.path || (electron.webUtils && electron.webUtils.getPathForFile ? electron.webUtils.getPathForFile(f) : "") }))
			.filter((x) => x.path && !(base && insideFolder(x.path, base)));
		if (!list.length) return;
		const ref = this.app.vault.on("create", async (file) => {
			const like = list.filter((o) => !o.done && o.ext === String(file.extension || "").toLowerCase());
			const copy = like.length ? await this.app.vault.readBinary(file).catch(() => null) : null;
			if (!copy) return;
			for (const x of like) {
				const same = x.file.size === copy.byteLength && sameBytes(await x.file.arrayBuffer().catch(() => null), copy);
				if (!same || x.done) continue; // taken by another copy while this one was read
				x.done = true;
				try { await electron.shell.trashItem(x.path); }
				catch (e) { new Notice(`${x.path} is in your vault now, but the original could not go to the Recycle Bin (open elsewhere or locked). Delete it there when you can.`, 10000); }
				break;
			}
			if (list.every((o) => o.done)) this.app.vault.offref(ref);
		});
		setTimeout(() => this.app.vault.offref(ref), 20000);
	}


	/** This device's keys file (never synced), and the one-time copy of keys still in data.json. */
	async readSecrets(data) {
		const a = this.app.vault.adapter, p = `${this.manifest.dir}/${SECRETS_FILE}`;
		let local = {};
		try { local = JSON.parse(await a.read(p)) || {}; } catch (e) { /* first run on this device */ }
		if (SECRET_FIELDS.some((k) => data && data[k] && !local[k])) {
			for (const k of SECRET_FIELDS) if (data[k] && !local[k]) local[k] = data[k];
			await a.write(p, JSON.stringify(local, null, 2));
		}
		// Syncthing must not carry this file to the other devices: its rule goes in this device's .stignore.
		try {
			const ig = (await a.exists(".stignore")) ? await a.read(".stignore") : null;
			if (ig !== null && !ig.split(/\r?\n/).includes(p)) await a.write(".stignore", `${ig.replace(/\s*$/, "\n")}// This device's AI keys (StudyOS Notes)\n${p}\n`);
		} catch (e) { console.warn("[StudyOS Notes] .stignore:", e.message); }
		return local;
	}
	async loadSettings() {
		const data = (await this.loadData()) || {};
		const next = Object.assign({}, DEFAULTS, mergeSecrets(data, await this.readSecrets(data)));
		// The same object, refilled: an open settings tab goes on editing the settings in use.
		this.settings = this.settings || {};
		for (const k of Object.keys(this.settings)) delete this.settings[k];
		Object.assign(this.settings, next);
		setStyle(this.settings.style);
	}

	async start() {
		await this.loadSettings();
		hasPages = (state) => this.isCourseNote(state);
		this.symbols = SYMBOLS;
		this.registerEditorSuggest(new SlashSuggest(this));
		this.registerEditorSuggest(new SymbolSuggest(this));
		this.registerEditorExtension([typing(this), typoUndo(this), completion(this), headingKeys(this), letteredLists(), selectionBar(this), tableBar(), Prec.highest(pagesField), pagesChanged]);
		// The tables and highlight of styles.css are for class notes (every note in the StudyOS vault): marked in the editor, and where a note is rendered.
		const styled = (f) => typeof CORE_URL !== "string" || this.isCourseFile(f);
		this.registerEditorExtension(EditorView.editorAttributes.of((view) => { const info = view.state.field(editorInfoField, false); return styled(info && info.file) ? { class: "sn-styled" } : null; }));
		this.registerMarkdownPostProcessor((el, ctx) => { if (styled(this.app.vault.getAbstractFileByPath(ctx.sourcePath))) el.addClass("sn-styled"); });
		const cmd = (id, name, run, hotkeys) => this.addCommand({ id, name, editorCallback: (ed) => run(ed), hotkeys });
		cmd("highlight", "Highlight the selection", (ed) => toggleWrap(ed.cm, "=="), [{ modifiers: ["Mod", "Shift"], key: "H" }]);
		cmd("row-below", "Table: add a row below", (ed) => tableCommand(ed, "rowBelow"), [{ modifiers: ["Mod", "Alt"], key: "ArrowDown" }]);
		cmd("col-right", "Table: add a column on the right", (ed) => tableCommand(ed, "colRight"), [{ modifiers: ["Mod", "Alt"], key: "ArrowRight" }]);
		cmd("del-row", "Table: delete this row", (ed) => tableCommand(ed, "delRow"));
		cmd("del-col", "Table: delete this column", (ed) => tableCommand(ed, "delCol"));
		cmd("table", "Insert a table", (ed) => new TableModal(this.app, ed, ed.getCursor()).open(), [{ modifiers: ["Mod", "Alt"], key: "T" }]);
		cmd("renumber", "Renumber headings (I. / 1. / a))", (ed) => new Notice(renumberEditor(ed) ? "Headings renumbered." : "Headings already in order."));
		cmd("clean", "Format note (AI)", (ed) => cleanNote(this, ed));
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
		// "type: lecture" was just added or removed: the pages and the look follow at once, not at the next key.
		this.registerEvent(this.app.metadataCache.on("changed", (f) => { for (const v of views(f.path)) { const s = v.state.field(pagesField, false); if (s && s.on !== hasPages(v.state)) v.dispatch({}); } }));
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
		cmd("insert", "Insert a block", (ed) => { const p = ed.getCursor(); const t = /\S$/.test(ed.getLine(p.line).slice(0, p.ch)) ? " /" : "/"; ed.replaceRange(t, p); ed.setCursor({ line: p.line, ch: p.ch + t.length }); });
		const changed = (f, old) => { for (const [root, c] of this._phrases || []) if (!root || [f.path, String(old || "")].some((p) => p.startsWith(`${root}/`))) c.stale = true; };
		for (const ev of ["modify", "delete", "rename"]) this.registerEvent(this.app.vault.on(ev, changed));
		this.addSettingTab(new Settings(this));
		// Photos → notes: camera / import, an offline queue read when online, a review before inserting.
		this.photos = new Photos(this);
		// @vault-start
		this.addRibbonIcon("camera", "Photos → notes", () => this.photos.capture());
		this.photoStatus = this.addStatusBarItem();
		this.photoStatus.addClass("mod-clickable");
		this.photoStatus.addEventListener("click", () => this.photos.reviewNext());
		this.addCommand({ id: "photo-camera", name: "Photos → notes: take photos", callback: () => this.photos.capture({ camera: true }) });
		this.addCommand({ id: "photo-import", name: "Photos → notes: import photos (gallery, a friend's notes)", callback: () => this.photos.capture({ camera: false }) });
		this.addCommand({ id: "photo-review", name: "Photos → notes: review what was read", callback: () => this.photos.reviewNext() });
		this.addCommand({ id: "attach", name: "Attach a photo or file to this note", icon: "paperclip", callback: () => this.attach() });
		// @vault-end
		this.addCommand({ id: "quick-search", name: "Quick search: courses, lectures, TD, TP, exams, assignments", icon: "search", hotkeys: [{ modifiers: ["Mod", "Shift"], key: "K" }], callback: () => new QuickSearch(this.app).open() });
		// @vault-start
		// Phone ↔ PC: conflict copies merged as Syncthing drops them, duplicate lectures merged, numbers kept unique.
		this.sync = new SyncGuard(this);
		// @vault-end
		this.app.workspace.onLayoutReady(() => {
			this.photos.process();
			if (this.settings.autocorrect || this.settings.ghost) this.lexicon();
			// @vault-start
			// The vault opens on the boards or the note, not on the side panels (they open from the ribbon or Ctrl+\\).
			if (!this.app.isMobile) { const ws = this.app.workspace; if (ws.leftSplit) ws.leftSplit.collapse(); if (ws.rightSplit) ws.rightSplit.collapse(); }
			// @vault-end
			this.photos.loadCore().then((core) => {
				const w = window.__studyos;
				if (core && w && window.__studyosCmds !== w.key && core.registerCommands(this.app)) window.__studyosCmds = w.key;
			}).catch((e) => console.error("[StudyOS Notes] StudyOS commands", e));
			// @vault-start
			this.sync.scan().catch((e) => console.error("[StudyOS Notes] sync", e));
			let later = 0;
			this.registerEvent(this.app.vault.on("create", (f) => {
				if (CONFLICT.test(f.path)) setTimeout(() => this.sync.conflict(f), 2000);
				else if (/\/Lectures\//.test(f.path)) { clearTimeout(later); later = setTimeout(() => this.sync.lectures(), 8000); }
			}));
			// @vault-end
		});
		this.registerDomEvent(window, "online", () => this.photos.process());
		this.registerInterval(window.setInterval(() => this.photos.process(), 5 * 60 * 1000));
		// Files dropped or pasted from the computer: Obsidian writes its copy, then the original goes to the Recycle Bin.
		if (!this.app.isMobile) {
			this.registerDomEvent(document, "drop", (e) => this.moveOriginals(e.dataTransfer), true);
			this.registerDomEvent(document, "paste", (e) => this.moveOriginals(e.clipboardData), true);
		}
	}
	/** Saves the settings, one write at a time: two at once could leave the older version on disk. */
	save() {
		clearTimeout(this._saveTimer);
		this._saveTimer = null;
		const write = () => this.writeSettings();
		return (this._saving = (this._saving || Promise.resolve()).then(write, write));
	}
	/** The same once typing in a settings field pauses, instead of at every key. */
	saveSoon() {
		clearTimeout(this._saveTimer);
		this._saveTimer = setTimeout(() => this.save().catch((e) => this.report("saving the settings", e)), 400);
	}
	async writeSettings() {
		const { data, local } = splitSecrets(this.settings, (await this.loadData()) || {});
		await this.app.vault.adapter.write(`${this.manifest.dir}/${SECRETS_FILE}`, JSON.stringify(local, null, 2));
		await this.saveData(data);
	}
	/** Settings changed on disk (by sync): picked up without a restart. */
	async onExternalSettingsChange() {
		if (this._saveTimer) await this.save(); // a key just typed is not lost to the reload
		await this.loadSettings();
	}
	// @vault-start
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
	// @vault-end
	/** Numbered headings only in class notes (lectures, anything under 02 Academics/Courses except the course pages). */
	isCourseNote(state) {
		const info = state.field(editorInfoField, false);
		return this.isCourseFile(info && info.file);
	}
	isCourseFile(f) {
		if (!f) return false;
		// "Lecture", or a list with it, counts too.
		const types = [].concat((this.app.metadataCache.getFileCache(f) || {}).frontmatter?.type ?? []).map((t) => String(t).trim().toLowerCase());
		return types.some((t) => t === "lecture" || t === "class-note") || (!types.includes("course") && f.path.startsWith("02 Academics/Courses/"));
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
	/** The words of a note's course (all its notes) for completion; null until built. Rebuilt at most once a minute after a change. */
	coursePhrases(file) {
		const root = courseRoot(file.path);
		return root ? this.phrases(root, 60000) : null;
	}
	/** The words of every note: a weaker voice for completion, and the student's own words for typo fixes. Rebuilt at most every 10 minutes. */
	vaultPhrases() {
		return this.phrases("", 600000);
	}
	/** Every symbol once, with its names (English, then French): [{c, words}]. One listed in two groups (× in sets and operators) has the names of both. */
	symbolList() {
		if (!this._symbolList) {
			const names = new Map();
			for (const [, list] of this.symbols) for (const [c, words] of list) names.set(c, [...new Set([...(names.get(c) || []), ...words.split(" ")])]);
			this._symbolList = [...names].map(([c, words]) => ({ c, words }));
		}
		return this._symbolList;
	}
	/** The English and French word lists built into this file; null until parsed (once, just after the first call). */
	lexicon() {
		if (this._lex === undefined) {
			this._lex = null;
			Lexicon.load(WORD_LISTS).then((lex) => { this._lex = lex; }, (e) => console.warn("[StudyOS Notes] word lists", e));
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
		for (let i = 0; i < files.length; i++) {
			m.add(plainText(await this.app.vault.cachedRead(files[i]).catch(() => ""))); // deleted meanwhile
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
	/** An Excalidraw drawing (in the colours of Obsidian's theme) in <Course>/Drawings, shown in the note, opened beside it. */
	async drawing(ed, pos) {
		const file = this.app.workspace.getActiveFile();
		const EA = window.ExcalidrawAutomate;
		const ea = EA && EA.getAPI ? EA.getAPI() : EA;
		if (!file) return;
		if (!ea || typeof ea.create !== "function") {
			// Not installed (the usual case on a fresh Obsidian) or installed but off: say which, and link the plugin's page.
			const installed = !!(this.app.plugins && this.app.plugins.manifests && this.app.plugins.manifests["obsidian-excalidraw-plugin"]);
			const note = document.createDocumentFragment();
			note.appendText(installed ? "Excalidraw is off: turn it on in Settings > Community plugins. " : "Drawings use the free Excalidraw plugin. ");
			if (!installed) note.createEl("a", { text: "Install Excalidraw", href: "obsidian://show-plugin?id=obsidian-excalidraw-plugin" });
			return new Notice(note, 12000);
		}
		const folder = folderOf(file, "Drawings");
		await ensureFolder(this.app, folder);
		const name = freeName(this.app, folder, `${file.basename} · drawing`, "excalidraw.md");
		ea.canvas.theme = document.body.classList.contains("theme-light") ? "light" : "dark"; // Excalidraw's dark mode: the white page is shown dark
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
		// The store build (it has CORE_URL) has no photos: their settings are for the vault build only.
		const inVault = typeof CORE_URL !== "string";
		const toggle = (key, name, desc) => new Setting(el).setName(name).setDesc(desc).addToggle((t) => t.setValue(s[key]).onChange(async (v) => { s[key] = v; await this.plugin.save(); }));
		toggle("numbering", "Numbered headings", "## + space starts a numbered part, ### a section, #### a subsection…; the numbers stay in order.");
		new Setting(el).setName("Numbering style").setDesc("Parts · sections · subsections · sub-subsections. Changing it renumbers the class note you are in.")
			.addDropdown((d) => {
				for (const [k, v] of Object.entries(STYLES)) d.addOption(k, v.label);
				d.setValue(s.style).onChange(async (v) => {
					s.style = v; setStyle(v); await this.plugin.save();
					const ed = this.app.workspace.activeEditor && this.app.workspace.activeEditor.editor;
					if (ed && this.plugin.isCourseNote(ed.cm.state)) renumberEditor(ed);
				});
			});
		toggle("trashDropped", "Move dropped files", "Off by default. When on, a file you drop or paste from your computer is copied into the vault, then the original goes to the Recycle Bin.");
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
		toggle("courseWords", "Learn from the course's notes", "Use every note of the course, not only the note you are in.");
		toggle("autocorrect", "Fix obvious typos", "On a computer, after a space: a word one letter off from the only likely word (\"protocl\" → \"protocol\"). Words you use in your notes are never touched. Backspace right after gives your word back and keeps it. Languages: Settings › Editor › spellcheck. On a phone the keyboard does this.");
		new Setting(el).setName("Forget what writing help learned").setDesc("Words you refused or kept come back to normal; course words are read again from the notes.")
			.addButton((b) => b.setButtonText("Forget").onClick(() => { this.plugin.forgetWriting(); new Notice("Writing help starts over."); }));

		// AI: both keys, which one to try first, status.
		new Setting(el).setName("AI").setHeading();
		const keyRow = (field, name, where, provider) => {
			const set = new Setting(el).setName(name).setDesc(where), before = s[field];
			// A new key changes the settings below (models, fallbacks). Not while the row's Test button is being pressed: the click would be lost.
			const redraw = () => { if (s[field] !== before) this.display(); };
			set.addText((t) => {
				t.inputEl.type = "password";
				t.setPlaceholder("paste the key").setValue(s[field]).onChange((v) => { s[field] = v.trim(); this.plugin.saveSoon(); });
				t.inputEl.addEventListener("blur", (e) => { if (!set.settingEl.contains(e.relatedTarget)) redraw(); });
			});
			set.addButton((b) => b.setButtonText("Test").onClick(async () => {
				b.setDisabled(true);
				try { await testReader(s, provider); new Notice(`${name}: works.`); } catch (e) { new Notice(`${name}: not working (${e.message}).`, 8000); }
				b.setDisabled(false);
				redraw();
			}));
		};
		keyRow("groqKey", "Groq key", inVault ? "console.groq.com › API Keys. Fast: actions, text files." : "console.groq.com › API Keys. Used by Format note.", "groq");
		keyRow("apiKey", "Gemini key", inVault ? "aistudio.google.com › Get API key. Reads photos, scans and long documents best." : "aistudio.google.com › Get API key. Used by Format note.", "gemini");
		// Older versions stored the keys in the synced settings file. They now stay on each device; this removes the
		// synced copy once every device has opened Obsidian (each keeps its own then).
		if (!s.keysDeviceOnly && (s.apiKey || s.groqKey)) new Setting(el).setName("Keep the keys on each device only")
			.setDesc("Your keys are still in the settings file that syncs to your other devices. Open Obsidian once on each device first, then press this: each device keeps its own copy, and the synced file no longer holds them.")
			.addButton((b) => b.setButtonText("Keep on devices only").onClick(async () => { s.keysDeviceOnly = true; await this.plugin.save(); new Notice("Keys kept on this device only. The synced settings no longer hold them."); this.display(); }));
		if (!s.apiKey !== !s.groqKey) new Setting(el).setDesc(!inVault ? (s.apiKey ? "A Groq key too gives Format note a second choice when Gemini's daily quota runs out." : "A Gemini key too gives Format note a second choice when Groq reaches its limit.") : s.apiKey ? "Only Gemini: everything goes there, and nothing takes over when its daily quota runs out. A Groq key (free) adds speed and a fallback." : "Only Groq: scanned PDFs can't be read (send photos of the pages), and nothing takes over at its rate limit. A Gemini key (free) adds both.");
		const route = (task, name, desc) => new Setting(el).setName(name).setDesc(desc).addDropdown((d) => {
			d.addOption("auto", "Auto (recommended)").addOption("groq", "Groq first").addOption("gemini", "Gemini first");
			d.setValue((s.aiRoutes || {})[task] || "auto").onChange(async (v) => {
				s.aiRoutes = Object.assign({}, s.aiRoutes);
				if (v === "auto") delete s.aiRoutes[task]; else s.aiRoutes[task] = v;
				await this.plugin.save();
			});
		});
		if (inVault) route("files", "Photos and files", "Notebook pages, photos, PDFs, scanned timetables, syllabus. Auto: Gemini, then Groq.");
		route("writing", inVault ? "Long writing" : "Which AI first", inVault ? "Format note, long explanations. Auto: Gemini, then Groq." : "For Format note. Auto: Gemini, then Groq.");

		// A dropdown of the models a key can use, loaded from the provider; the saved choice stays even if it isn't listed.
		const modelPicker = (key, name, desc, provider) => {
			const set = new Setting(el).setName(name).setDesc(desc);
			set.addDropdown((d) => {
				d.addOption(s[key], s[key]).setValue(s[key]).onChange(async (v) => { s[key] = v; await this.plugin.save(); });
				if (!keyOf(s, provider)) return set.setDesc(`${desc} Add the key to load the list of models.`);
				listModels(s, provider).then((list) => {
					d.selectEl.empty();
					if (provider === "gemini" && s[key] === "auto") { const L = s.geminiLatest || {}; d.addOption("auto", `Latest (auto)${L.model ? `: ${L.model}` : ""}`); }
					for (const m of list) d.addOption(m.id, m.label);
					if (s[key] !== "auto" && !list.some((m) => m.id === s[key])) d.addOption(s[key], `${s[key]} (not offered to this key)`);
					d.setValue(s[key]);
				}).catch((e) => set.setDesc(`${desc} The list didn't load (${e.message}); the saved model is kept.`));
			});
		};
		const effort = (key, name, desc) => new Setting(el).setName(name).setDesc(desc).addDropdown((d) => d.addOption("low", "Low (fast)").addOption("medium", "Medium").addOption("high", "High (best, slower)").setValue(s[key]).onChange(async (v) => { s[key] = v; await this.plugin.save(); }));
		const fallbacks = (key) => new Setting(el).setName("Fallback models").setDesc("Tried in this order when the main model is busy (high demand, quota). Comma-separated; empty = no fallback.")
			.addText((t) => { t.inputEl.style.width = "22em"; t.setValue(s[key]).onChange((v) => { s[key] = v; this.plugin.saveSoon(); }); });
		if (s.groqKey) {
			new Setting(el).setName("Groq models").setHeading();
			modelPicker("groqModel", "Text model", inVault ? "Answers, actions, formatting. GPT-OSS 120B is a strong default." : "Formats your notes. GPT-OSS 120B is a strong default.", "groq");
			modelPicker("groqVisionModel", "Photo model", "Must accept images: Qwen 3.8 27B does. Groq reads up to 3 photos at once.", "groq"); // @vault-line
			fallbacks("groqFallbacks");
		}
		if (s.apiKey) {
			new Setting(el).setName("Gemini models").setHeading();
			modelPicker("geminiModel", "Model", !inVault ? "Formats your notes." : "Always tried first, for photos and text.", "gemini");
			fallbacks("geminiFallbacks");
		}
		if (s.apiKey || s.groqKey) {
			effort("formatEffort", "Format effort", "How long the model thinks when formatting a note.");
			effort("photoEffort", "Photo reading effort", "How long the model thinks when reading photos."); // @vault-line
		}
		if (typeof CORE_URL === "string") {
			new Setting(el).setName("Give feedback").setDesc("Tell me what gets in your way or what is missing. Opens the page that says how; nothing is sent from the plugin.")
				.addButton((b) => b.setButtonText("Give feedback").onClick(() => window.open(FEEDBACK_URL)));
			new Setting(el).setName("StudyOS Core").setDesc("A ready-made study vault built around these tools: timetable, assignments and exams, spaced revision. Not on sale yet; planned at $10, one time. This plugin stays free.")
				.addButton((b) => b.setButtonText("Read more").onClick(() => window.open(CORE_URL)))
				.addButton((b) => b.setButtonText("Join the waiting list").onClick(() => window.open(WAITLIST_URL)));
		}
	}
}
