// Store build only: Photos → notes files each photo into a StudyOS course and lecture, so it lives in the StudyOS vault build.
// Here the commands that call it find nothing to do.
class Photos {
	constructor(plugin) { this.plugin = plugin; }
	async loadCore() { return null; }
	core() { return null; }
	process() {}
	capture() { new Notice("Photos → notes is part of the StudyOS vault."); }
	reviewNext() { this.capture(); }
}

// Where the store build tells about the paid vault (settings, and Quick search outside a StudyOS vault). A static link:
// nothing is loaded from the internet, and nothing pops up. The vault build does not have this file, so shows none of it.
const CORE_URL = "https://github.com/yannx8/studyos-notes#studyos-core";
const WAITLIST_URL = "https://tally.so/r/BEBA9A";
const FEEDBACK_URL = "https://github.com/yannx8/studyos-notes#feedback";
