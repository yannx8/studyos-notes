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

/** Longest common subsequence of two line lists: pairs [i, j] in order. The lines both start and end with are matched first: two versions of a long note differ in a few. */
function lcs(x, y) {
	let s = 0, e = 0;
	while (s < x.length && s < y.length && x[s] === y[s]) s++;
	while (e < x.length - s && e < y.length - s && x[x.length - 1 - e] === y[y.length - 1 - e]) e++;
	const a = x.slice(s, x.length - e), b = y.slice(s, y.length - e);
	const n = a.length, m = b.length;
	const t = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
	for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) t[i][j] = a[i] === b[j] ? t[i + 1][j + 1] + 1 : Math.max(t[i + 1][j], t[i][j + 1]);
	const out = Array.from({ length: s }, (_, i) => [i, i]);
	for (let i = 0, j = 0; i < n && j < m;) {
		if (a[i] === b[j]) { out.push([s + i, s + j]); i++; j++; }
		else if (t[i + 1][j] >= t[i][j + 1]) i++;
		else j++;
	}
	for (let k = e; k > 0; k--) out.push([x.length - k, y.length - k]);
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

const splitFront = (raw) => {
	// A copy written by a Windows program ends its lines with \r\n: the same line on both sides must compare equal.
	const text = raw.replace(/\r\n/g, "\n");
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
		if (Array.isArray(x) || Array.isArray(y)) {
			// Each value once, as it is (a number stays a number); in order when they are all text, dates mostly.
			const all = [...new Map([].concat(x ?? [], y ?? []).map((v) => [typeof v === "object" ? JSON.stringify(v) : String(v), v])).values()];
			out[k] = all.every((v) => typeof v === "string") ? all.sort() : all;
		}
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
			const gone = new Set(), here = (f) => f && !f.deleted && !gone.has(f);
			const list = core.courseLectures(this.app, course).slice().sort((x, y) => x.stat.ctime - y.stat.ctime);
			for (let i = 0; i < list.length; i++) for (let k = i + 1; k < list.length; k++) {
				const a = list[i], b = list[k];
				if (!here(a) || !here(b)) continue;
				const sa = [].concat(fm(a).sessions || []).map(String), sb = [].concat(fm(b).sessions || []).map(String);
				if (Number(fm(a).number) === Number(fm(b).number) && sb.some((x) => sa.includes(x)) && Math.abs(b.stat.ctime - a.stat.ctime) < 36 * 3600e3) {
					// Syncthing can delete or rename either file on disk while this runs: skip what is gone.
					if (!(await this.app.vault.adapter.exists(a.path)) || !(await this.app.vault.adapter.exists(b.path))) continue;
					// Where the same line differs, the one written last wins, whichever file was made first.
					const copy = (await this.app.vault.read(b)).replace(/^(\s*---[\s\S]*?---\s*)?\n*# .*\n/, "$1"), last = b.stat.mtime > a.stat.mtime;
					await this.app.vault.process(a, (text) => (last ? mergeNotes(text, copy, parseYaml, stringifyYaml) : mergeNotes(copy, text, parseYaml, stringifyYaml)));
					await this.app.vault.trash(b, false);
					gone.add(b);
					new Notice(`"${b.basename}" and "${a.basename}" were made for the same class on two devices: merged into "${a.basename}".`, 10000);
					await this.log(`[[${a.path}|${a.basename}]]: the copy "${b.basename}" made on the other device merged in`);
				}
			}
			const seen = new Map();
			for (const f of list.filter(here)) {
				const n = Number(fm(f).number);
				if (!n) continue;
				if (!seen.has(n)) { seen.set(n, f); continue; }
				const free = Math.max(...list.filter(here).map((x) => Number(fm(x).number) || 0)) + 1;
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

