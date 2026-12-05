import { L as exposeShortcuts } from "./part-hGjkjwsP.js";
import { n as on, t as isComposing } from "./events-BafrhMsG.js";
import { t as isBrowser } from "./env-j5_44IuU.js";
import { l as isApple, n as ariaKeyshortcuts, o as formatShortcut, s as hasCommandModifier, u as matchesShortcut } from "./platform-FRsfSue4.js";
import { c as inPersistentLayer, i as activeLayers, s as findLayer, t as inPopupElement } from "./popup-elements-DHOWeNk_.js";
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/shortcuts/shortcut-order.js
function shortcutOrder(layer, find, persistent = () => false, inPopup = () => false) {
	if (!layer) return 0;
	const el = typeof layer === "function" ? layer() : layer;
	if (!el || !el.isConnected) return null;
	if (persistent(el)) return Infinity;
	const open = find(el);
	if (open) return open.order ?? 0;
	return inPopup(el) ? null : 0;
}
function isShortcutAllowed(order, blocking) {
	if (order === null) return false;
	return blocking === void 0 || order >= blocking;
}
function isTypingIn(target) {
	if (!target || !target.tagName) return false;
	const el = target;
	if (el.isContentEditable) return true;
	if (el.tagName === "TEXTAREA" || el.tagName === "SELECT") return true;
	if (el.tagName !== "INPUT") return false;
	const type = el.type;
	return !/^(button|checkbox|radio|submit|reset|range|color|file|image)$/.test(type);
}
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/shortcuts/create-shortcuts.js
var keysOf = (entry) => (typeof entry.keys === "function" ? entry.keys() : entry.keys) || void 0;
function escapesLayerAbove(order) {
	const top = activeLayers().filter((layer) => (layer.el?.ownerDocument ?? document) === document).at(-1);
	return !!top?.onEscape && (top.order ?? 0) > order;
}
function normalize(keys) {
	return ariaKeyshortcuts(keys, true).split("+").sort().join("+");
}
function createShortcuts() {
	const entries = [];
	const scopes = /* @__PURE__ */ new Set();
	let next = 0;
	let off;
	function topBlocking() {
		return activeLayers().filter((layer) => layer.blocking).at(-1)?.order;
	}
	function runnable(entry, blocking) {
		const { scope, when, layer } = entry.options;
		if (scope !== void 0 && !scopes.has(scope)) return null;
		if (when && !when()) return null;
		const order = shortcutOrder(layer, findLayer, inPersistentLayer, inPopupElement);
		return isShortcutAllowed(order, blocking) ? order : null;
	}
	function onKeydown(event) {
		if (event.defaultPrevented || isComposing(event)) return;
		let context;
		let best;
		const apple = isApple();
		for (const entry of entries) {
			const keys = keysOf(entry);
			if (!keys || event.repeat && !entry.options.repeat || !matchesShortcut(event, keys, apple)) continue;
			context ??= {
				typing: isTypingIn(event.composedPath()[0]),
				blocking: topBlocking()
			};
			if (context.typing && !entry.options.allowInInput && !hasCommandModifier(keys)) continue;
			const order = runnable(entry, context.blocking);
			if (order === null) continue;
			if (!best || order > best.order || order === best.order && entry.id > best.entry.id) best = {
				entry,
				order
			};
		}
		if (!best || event.key === "Escape" && escapesLayerAbove(best.order)) return;
		event.preventDefault();
		best.entry.handler(event);
	}
	function listen() {
		if (off || !isBrowser) return;
		off = on(document, "keydown", onKeydown);
	}
	return {
		register(keys, handler, options = {}) {
			typeof keys === "string" && normalize(keys);
			const entry = {
				keys,
				handler,
				options,
				id: next++
			};
			entries.push(entry);
			listen();
			return () => {
				const index = entries.indexOf(entry);
				if (index !== -1) entries.splice(index, 1);
				if (!entries.length) {
					off?.();
					off = void 0;
				}
			};
		},
		list() {
			const blocking = isBrowser ? topBlocking() : void 0;
			const apple = isApple();
			return entries.filter((entry) => !!keysOf(entry) && runnable(entry, blocking) !== null).map((entry) => ({
				keys: keysOf(entry),
				hint: formatShortcut(keysOf(entry), apple),
				ariaKeyshortcuts: ariaKeyshortcuts(keysOf(entry), apple),
				description: entry.options.description,
				scope: entry.options.scope
			}));
		},
		setScope(name, active) {
			if (active) scopes.add(name);
			else scopes.delete(name);
		},
		isScopeActive: (name) => scopes.has(name),
		destroy() {
			entries.length = 0;
			scopes.clear();
			off?.();
			off = void 0;
		}
	};
}
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/shortcuts/shortcuts.js
function registerShortcut(keys, handler, options) {
	return shortcuts.register(keys, handler, options);
}
var shortcuts = globalThis[/* @__PURE__ */ Symbol.for("ui-sdk.shortcuts@1")] ??= createShortcuts();
exposeShortcuts(() => shortcuts.list());
//#endregion
export { shortcuts as n, registerShortcut as t };

//# sourceMappingURL=shortcuts-9vAJ1u2a.js.map