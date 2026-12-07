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
