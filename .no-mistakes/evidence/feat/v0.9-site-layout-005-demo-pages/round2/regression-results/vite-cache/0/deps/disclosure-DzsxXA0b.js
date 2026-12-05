//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/disclosure/disclosure.js
function createPendingReason(none) {
	let reason = none;
	let askedAt = 0;
	return {
		set(next) {
			reason = next;
			askedAt = Date.now();
		},
		take() {
			const taken = Date.now() - askedAt < 100 ? reason : none;
			reason = none;
			return taken;
		}
	};
}
function bindTriggerElement(el) {
	if (el.tagName === "BUTTON") return;
	if (!el.hasAttribute("role")) el.setAttribute("role", "button");
	if (!el.matches("a[href]") && !el.hasAttribute("tabindex")) el.setAttribute("tabindex", "0");
}
function triggerKeydown(event, el) {
	if (!el || el.tagName === "BUTTON" || event.target !== el) return;
	if (el.matches("a[href]") && (event.key !== " " || el.getAttribute("role") !== "button")) return;
	if (event.key !== "Enter" && event.key !== " ") return;
	event.preventDefault();
	el.click();
}
function focusPressedTrigger(el) {
	if (el && typeof document !== "undefined" && document.activeElement !== el) el.focus({ preventScroll: true });
}
//#endregion
export { triggerKeydown as i, createPendingReason as n, focusPressedTrigger as r, bindTriggerElement as t };

//# sourceMappingURL=disclosure-DzsxXA0b.js.map