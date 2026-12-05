import { _ as withSource } from "./primitive-JJVGzFyN.js";
import { t as trusted } from "./trusted-Dm-dT_rn.js";
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/platform/button.js
function buttonElement(el) {
	if (el.tagName === "BUTTON") return "button";
	if (el.matches("a[href]")) return "link";
	return "other";
}
function buttonRole(elementOf) {
	return {
		role: (state, context) => elementOf(state, context) === "other" ? "button" : void 0,
		roles: ["button"]
	};
}
function buttonElementAttrs(element, options) {
	const native = element === "button";
	const unknown = element === "unknown";
	const mayBeNative = native || unknown;
	const unfocusable = options.disabled && !options.focusable;
	const defaultTabindex = unfocusable && !mayBeNative ? "-1" : element === "other" ? "0" : void 0;
	return {
		type: mayBeNative ? options.type : void 0,
		disabled: mayBeNative && unfocusable ? "" : void 0,
		"aria-disabled": options.disabled && (unknown || !(native && unfocusable)) ? "true" : void 0,
		tabindex: options.tabindex ?? defaultTabindex
	};
}
function keyClick(event, el) {
	const click = () => typeof el.click === "function" ? el.click() : el.dispatchEvent(new MouseEvent("click", {
		bubbles: true,
		cancelable: true
	}));
	if (trusted(event)) withSource("keyboard", click);
	else click();
}
function buttonKeydown(event, el) {
	if (event.target !== el || buttonElement(el) !== "other") return;
	if (event.key === "Enter") {
		event.preventDefault();
		if (!event.repeat) keyClick(event, el);
	} else if (event.key === " ") event.preventDefault();
}
function buttonKeyup(event, el) {
	if (event.target === el && event.key === " " && buttonElement(el) === "other") keyClick(event, el);
}
function opensElsewhere(event, el) {
	if (!event || !el || !(event instanceof MouseEvent) || !el.matches("a[href]")) return false;
	const target = el.getAttribute("target");
	return event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0 || el.hasAttribute("download") || !!target && target !== "_self";
}
//#endregion
export { buttonRole as a, buttonKeyup as i, buttonElementAttrs as n, opensElsewhere as o, buttonKeydown as r, buttonElement as t };

//# sourceMappingURL=button-B5RCHwbx.js.map