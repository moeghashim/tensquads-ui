import { h as isDismissal } from "./primitive-JJVGzFyN.js";
import { n as on } from "./events-BafrhMsG.js";
import { t as isBrowser } from "./env-j5_44IuU.js";
import { u as sourceOf } from "./input-source-D3YsUL8V.js";
import { r as registerPopupElement } from "./popup-elements-DHOWeNk_.js";
import { a as placement, c as styleReset, i as hoverOpening, l as triggerName, s as pressOpening, t as createPopupPayload } from "./popup-payload-B4B3am1_.js";
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/popups/dismissal.js
function createDismissal(options, rules = {}) {
	const dismissible = () => options().dismissible !== false;
	const attempt = (reason, event) => options().onDismissAttempt?.({
		reason,
		event
	});
	return {
		allows(reason, event) {
			const refused = rules.refusal?.(reason) ?? (isDismissal(reason) && !dismissible() ? "attempt" : void 0);
			if (!refused) return true;
			if (refused === "attempt" && reason !== "focus-out" && reason !== "window-blur") {
				attempt(reason, event);
				rules.refused?.(reason);
			}
			return false;
		},
		sheet: {
			dismissible,
			onDismissAttempt: (event) => attempt("swipe", event)
		}
	};
}
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/popups/presentation.js
var loading;
var load = () => loading ??= import("./sheet-presentation-DUyb6vSM.js");
var matches = (query) => isBrowser && matchMedia(query).matches;
function createPresentation(store, layer, setting, fallback, dismissal) {
	const resolve = () => {
		const value2 = setting();
		const phone = value2 === "auto" && matches("(max-width: 640px) and (pointer: coarse)");
		return value2 === "sheet" || phone ? "sheet" : fallback;
	};
	const open = () => store.set({ presentation: resolve() });
	const value = setting();
	if (value === "sheet") open();
	if (isBrowser && !loading && (value === "sheet" || value === "auto" && matches("(pointer: coarse)"))) (window.requestIdleCallback ?? setTimeout)(() => load().then((sheet) => sheet.prepareVariables()));
	return {
		open,
		resolve,
		bind(el, config) {
			const popup = layer();
			if (setting() === "auto" && popup.opener() === "initial" && store.get().open) queueMicrotask(open);
			if (store.get().presentation !== "sheet") return popup.bind(el, config);
			let cleanup;
			let cancelled = false;
			const hide = () => el.hidden || (el.hidden = true);
			const hidden = new MutationObserver(hide);
			const show = (present) => {
				hidden.disconnect();
				if (!cancelled) cleanup = present();
			};
			load().then(({ presentSheet }) => show(() => presentSheet(el, popup, {
				...dismissal?.sheet,
				...config
			})), () => show(() => popup.bind(el, config)));
			hide();
			hidden.observe(el, { attributeFilter: ["hidden"] });
			const unregister = registerPopupElement(el);
			return () => {
				cancelled = true;
				hidden.disconnect();
				unregister();
				cleanup?.();
			};
		}
	};
}
var sheetModal = (presentation, setting, fallback) => setting ?? (presentation === "sheet" ? true : fallback);
var sheetSnapPoints = [.5, 1];
function bindSheetInput(el, link) {
	const { store } = link;
	if (held.get(store) && store.get().presentation === "sheet" && sourceOf() !== "touch") queueMicrotask(() => el.isConnected && el.focus({ preventScroll: true }));
	held.delete(store);
	const offs = [
		on(el, "touchend", (event) => {
			if (store.get().open || !event.cancelable || link.presentation.resolve() !== "sheet") return;
			event.preventDefault();
			link.open(event);
		}, { passive: false }),
		on(el, "focus", () => held.set(store, true)),
		on(el, "blur", (event) => event.relatedTarget && held.set(store, false))
	];
	return () => {
		offs.forEach((off) => off());
		if (el.ownerDocument.activeElement === el) held.set(store, true);
	};
}
var held = /* @__PURE__ */ new WeakMap();
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/popups/popup-presets.js
function sheetPresentation(core, dismissal) {
	const dialog = core.preset.behavior === "dialog";
	if (dialog) core.store.set({ presentation: "dialog" });
	return createPresentation(core.store, () => core.popup, () => core.rules?.presentation ? core.rules.presentation() : core.options().presentation, dialog ? "dialog" : "popover", dismissal);
}
var popoverPreset = {
	payload: createPopupPayload,
	behavior: "popover",
	role: "dialog",
	dismissal: createDismissal,
	modal: false,
	placement,
	presentation: sheetPresentation,
	press: pressOpening,
	hover: hoverOpening,
	resetStyles: styleReset
};
var dialogPreset = {
	payload: createPopupPayload,
	behavior: "dialog",
	role: "dialog",
	dismissal: createDismissal,
	modal: true,
	presentation: sheetPresentation,
	press: pressOpening,
	triggerName,
	resetStyles: styleReset
};
var alertDialogPreset = {
	payload: createPopupPayload,
	behavior: "dialog",
	role: "alertdialog",
	dismissal: createDismissal,
	press: pressOpening,
	triggerName,
	resetStyles: styleReset
};
var drawerPreset = {
	payload: createPopupPayload,
	behavior: "dialog",
	role: "dialog",
	dismissal: createDismissal,
	press: pressOpening,
	triggerName,
	resetStyles: styleReset
};
var menuPreset = {
	payload: createPopupPayload,
	behavior: "menu",
	role: "menu",
	dismissal: createDismissal,
	placement,
	presentation: sheetPresentation
};
var selectPreset = {
	behavior: "select",
	modal: "pointer",
	dismissal: createDismissal,
	placement,
	presentation: sheetPresentation
};
var comboboxPreset = {
	behavior: "combobox",
	modal: false,
	dismissal: createDismissal,
	placement,
	presentation: sheetPresentation
};
var datePickerPreset = {
	behavior: "popover",
	dismissal: createDismissal,
	placement,
	presentation: sheetPresentation
};
//#endregion
export { drawerPreset as a, selectPreset as c, sheetSnapPoints as d, dialogPreset as i, bindSheetInput as l, comboboxPreset as n, menuPreset as o, datePickerPreset as r, popoverPreset as s, alertDialogPreset as t, sheetModal as u };

//# sourceMappingURL=popup-presets-DXJG_Jn7.js.map