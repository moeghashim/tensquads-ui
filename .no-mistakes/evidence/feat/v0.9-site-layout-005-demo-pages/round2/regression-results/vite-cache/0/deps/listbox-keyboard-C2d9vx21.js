import { n as isTypeaheadKey } from "./typeahead-DsmDQDRM.js";
import { l as isApple } from "./platform-FRsfSue4.js";
var pagedElsewhere = /* @__PURE__ */ new WeakSet();
function listStep(event, { apple }) {
	const { key } = event;
	if (key === "ArrowDown") return event.metaKey ? "last" : 1;
	if (key === "ArrowUp") return event.metaKey ? "first" : -1;
	if (key === "PageDown") return 10;
	if (key === "PageUp") return -10;
	const emacs = apple && event.ctrlKey && !event.metaKey && !event.altKey && !event.shiftKey;
	if (emacs && key === "n") return 1;
	if (emacs && key === "p") return -1;
}
function listKeyDown(event, { listbox, highlighted, choose, focusInput }) {
	const step = event.key === "Home" ? "first" : event.key === "End" ? "last" : listStep(event, { apple: isApple() });
	if (step !== void 0) {
		event.preventDefault();
		return listbox.move(step, event);
	}
	if (event.key === "Enter" || event.key === " ") {
		event.preventDefault();
		if (highlighted === null) return;
		const el = listbox.element(highlighted);
		if (event.key === "Enter" && el?.matches("a[href]")) return el.click();
		return choose(highlighted, event);
	}
	if (isTypeaheadKey(event)) focusInput();
}
//#endregion
export { listStep as n, pagedElsewhere as r, listKeyDown as t };

//# sourceMappingURL=listbox-keyboard-C2d9vx21.js.map