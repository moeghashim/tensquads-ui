import { n as __exportAll } from "./chunk-BoAXSpZd.js";
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/platform/announce.js
var announce_exports = /* @__PURE__ */ __exportAll({
	announce: () => announce,
	prepareAnnouncements: () => prepareAnnouncements
});
var regions = /* @__PURE__ */ new WeakMap();
var announcer;
var pending = {};
function regionIn(doc, priority) {
	let found = regions.get(doc);
	if (!found) regions.set(doc, found = {});
	const existing = found[priority];
	if (existing?.isConnected) return existing;
	const region = doc.createElement("div");
	region.setAttribute("role", priority === "assertive" ? "alert" : "status");
	region.setAttribute("aria-live", priority);
	region.setAttribute("aria-atomic", "true");
	region.setAttribute("data-ui-sdk-announcer", priority === "assertive" ? "assertive" : "");
	region.style.cssText = "position:fixed;width:1px;height:1px;margin:-1px;padding:0;border:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap";
	doc.body.append(region);
	found[priority] = region;
	return region;
}
function prepareAnnouncements(doc) {
	if (announcer || !doc.body) return;
	regionIn(doc, "polite");
	regionIn(doc, "assertive");
}
function announce(text, { priority = "polite", doc = typeof document === "undefined" ? void 0 : document } = {}) {
	if (!text) return;
	if (announcer) return announcer(text, priority);
	if (!doc?.body) return;
	const region = regionIn(doc, priority);
	region.textContent = "";
	clearTimeout(pending[priority]);
	pending[priority] = setTimeout(() => {
		region.textContent = text;
	}, 100);
}
//#endregion
export { announce_exports as n, prepareAnnouncements as r, announce as t };

//# sourceMappingURL=announce-XPcak99P.js.map