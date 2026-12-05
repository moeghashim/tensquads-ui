import { l as isApple, o as formatShortcut } from "./platform-FRsfSue4.js";
import { t as elements } from "./elements-CcYtK3K_.js";
import { n as shortcuts } from "./shortcuts-9vAJ1u2a.js";
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/shortcuts/shortcut-slot.js
function shortcutText(shortcut, apple) {
	return shortcut ? formatShortcut(shortcut, apple) : "";
}
function adoptPlatform(store) {
	queueMicrotask(() => store.get().apple !== isApple() && store.set({ apple: isApple() }));
}
function bindPartShortcut(keys, handler, options, onProps) {
	let current;
	let off;
	const update = () => {
		const next = keys() || void 0;
		if (next === current) return;
		off?.();
		current = next;
		off = next ? shortcuts.register(next, handler, options) : void 0;
	};
	update();
	const unwatch = onProps(update);
	return () => {
		unwatch();
		off?.();
	};
}
function shortcutOf(context, slot, el, { beside = false } = {}) {
	return elements(context, slot).find((entry) => entry.el.contains(el) || beside && !!el.parentElement?.contains(entry.el))?.props?.shortcut;
}
function shortcutSlot(slot, inherited) {
	return slot({
		props: { shortcut: "string" },
		state: (state, { props, api }) => ({ text: shortcutText(props.shortcut ?? inherited(state, api), state.apple) }),
		attrs: () => ({
			"aria-hidden": "true",
			translate: "no"
		}),
		bind(el, { store, api, props }) {
			adoptPlatform(store);
			if (el.childNodes.length) return;
			const write = () => {
				const state = store.get();
				el.textContent = shortcutText(props.shortcut ?? inherited(state, api, el), state.apple);
			};
			write();
			const off = store.subscribe(write);
			return () => {
				off();
				el.textContent = "";
			};
		}
	});
}
//#endregion
export { shortcutSlot as i, bindPartShortcut as n, shortcutOf as r, adoptPlatform as t };

//# sourceMappingURL=shortcut-slot-DnNR4lx1.js.map