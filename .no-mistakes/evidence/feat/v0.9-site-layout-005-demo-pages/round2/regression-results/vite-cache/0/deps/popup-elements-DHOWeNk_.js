import "./part-hGjkjwsP.js";
import { n as on, t as isComposing } from "./events-BafrhMsG.js";
import { a as composedHops, i as composedContains } from "./platform-FRsfSue4.js";
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/platform/scrollbar.js
function onScrollbar(point, box) {
	const { x, y } = point;
	const { borders } = box;
	const inBorders = x >= borders.left && x < box.width - borders.right && y >= borders.top && y < box.height - borders.bottom;
	const inPadding = x >= box.clientLeft && x < box.clientLeft + box.clientWidth && y >= box.clientTop && y < box.clientTop + box.clientHeight;
	return inBorders && !inPadding;
}
function pressedScrollbar(event, target) {
	if (!(target instanceof Element)) return false;
	if (target === target.ownerDocument.documentElement) return event.clientX >= target.clientWidth || event.clientY >= target.clientHeight;
	if (target.clientWidth === 0 && target.clientHeight === 0) return false;
	const rect = target.getBoundingClientRect();
	const style = getComputedStyle(target);
	return onScrollbar({
		x: event.clientX - rect.left,
		y: event.clientY - rect.top
	}, {
		width: rect.width,
		height: rect.height,
		clientLeft: target.clientLeft,
		clientTop: target.clientTop,
		clientWidth: target.clientWidth,
		clientHeight: target.clientHeight,
		borders: {
			top: parseFloat(style.borderTopWidth) || 0,
			right: parseFloat(style.borderRightWidth) || 0,
			bottom: parseFloat(style.borderBottomWidth) || 0,
			left: parseFloat(style.borderLeftWidth) || 0
		}
	});
}
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/platform/layers.js
var realm = globalThis[/* @__PURE__ */ Symbol.for("ui-sdk.layers@2")] ??= {
	stack: [],
	listening: /* @__PURE__ */ new Map()
};
function persistent() {
	return realm.persistent ??= /* @__PURE__ */ new Set();
}
function bindPersistentLayer(el) {
	persistent().add(el);
	const releases = active().flatMap((layer) => layer.keep && el instanceof HTMLElement ? [layer.keep(el)] : []);
	const stopRaising = raiseAbovePopups(el.ownerDocument);
	return () => {
		persistent().delete(el);
		releases.forEach((release) => release());
		stopRaising();
	};
}
function inPersistentLayer(target) {
	for (const el of persistent()) if (composedContains(el, target)) return true;
	return false;
}
var raising = /* @__PURE__ */ new WeakMap();
function ownedByLayer(opened) {
	return active().some((layer) => !!layer.el && (composedContains(layer.el, opened) || composedContains(opened, layer.el)));
}
function raiseAbovePopups(doc) {
	let entry = raising.get(doc);
	if (!entry) {
		const onToggle = (event) => {
			const opened = event.target;
			if (event.newState !== "open" || !(opened instanceof Element)) return;
			if (inPersistentLayer(opened) || !ownedByLayer(opened)) return;
			for (const el of persistentLayers()) if (el instanceof HTMLElement) showAgain(el);
		};
		doc.addEventListener("toggle", onToggle, true);
		entry = {
			count: 0,
			off: () => doc.removeEventListener("toggle", onToggle, true)
		};
		raising.set(doc, entry);
	}
	const current = entry;
	current.count++;
	let done = false;
	return () => {
		if (done) return;
		done = true;
		if (--current.count > 0) return;
		current.off();
		raising.delete(doc);
	};
}
function showAgain(el) {
	if (!el.isConnected || !el.matches(":popover-open")) return;
	const focused = el.ownerDocument.activeElement;
	try {
		el.hidePopover();
		el.showPopover();
	} catch {}
	if (focused && focused !== el.ownerDocument.activeElement) focused.focus({ preventScroll: true });
}
function persistentLayers() {
	return [...persistent()].filter((el) => el.isConnected);
}
function layerCount() {
	return realm.pushed ?? 0;
}
function openedSince(order) {
	return active().some((layer) => (layer.order ?? 0) > order);
}
function active() {
	return realm.stack.filter((layer) => layer.active());
}
function activeLayers() {
	return active();
}
function lastEscape() {
	return realm.escapeAt ?? -Infinity;
}
function insideTree(layer, target, event) {
	return insideTreeAt(layer, composedHops(target), event);
}
function insideTreeAt(layer, hops, event) {
	if (hops.some((hop) => layer.contains(hop, event))) return true;
	return active().some((other) => other.parent === layer && insideTreeAt(other, hops, event));
}
function listen(doc, win) {
	let swallowClick = false;
	let touch;
	let pending;
	function plan(event, target, point) {
		const dismissed = [];
		let consume = false;
		if (inPersistentLayer(target)) return {
			dismissed,
			consume
		};
		for (const layer of [...realm.stack].reverse()) if (layer.active()) {
			if (insideTree(layer, target, event)) break;
			if (layer.modal !== false) consume = true;
			dismissed.push(layer);
			if (layer.shield) break;
		} else if (layer.exiting?.()) {
			if (insideTree(layer, target, event)) break;
			if (layer.modal === false) continue;
			if (layer.overBackdrop?.(point.x, point.y)) consume = true;
			break;
		}
		return {
			dismissed,
			consume
		};
	}
	function dismiss(event, target, point) {
		const { dismissed, consume } = plan(event, target, point);
		for (const layer of dismissed) layer.onOutsidePress?.(event);
		return consume;
	}
	const offPointerDown = on(win, "pointerdown", (event) => {
		swallowClick = false;
		const target = event.composedPath()[0];
		if (event.pointerType === "touch") {
			touch = {
				x: event.clientX,
				y: event.clientY,
				target
			};
			return;
		}
		touch = void 0;
		pending = void 0;
		if (pressedScrollbar(event, target)) return;
		const point = {
			x: event.clientX,
			y: event.clientY
		};
		const { dismissed, consume } = plan(event, target, point);
		if (dismissed[0]?.outsidePress === "click") {
			if (event.button !== 0) return;
			pending = {
				layer: dismissed[0],
				target,
				point
			};
			if (consume) {
				event.preventDefault();
				swallowClick = true;
			}
			return;
		}
		if (consume) {
			event.preventDefault();
			swallowClick = true;
		}
		for (const layer of dismissed) layer.onOutsidePress?.(event);
	}, { capture: true });
	const offPointerUp = on(win, "pointerup", (event) => {
		const press = pending;
		pending = void 0;
		if (!press || !press.layer.active()) return;
		if (insideTree(press.layer, event.composedPath()[0], event)) return;
		dismiss(event, press.target, press.point);
	}, { capture: true });
	const offClick = on(win, "click", (event) => {
		if (swallowClick && event.detail) {
			swallowClick = false;
			event.preventDefault();
			event.stopPropagation();
			return;
		}
		swallowClick = false;
		if (!touch) return;
		const press = touch;
		touch = void 0;
		if (Math.hypot(event.clientX - press.x, event.clientY - press.y) > 10) return;
		if (dismiss(event, press.target, {
			x: press.x,
			y: press.y
		})) {
			event.preventDefault();
			event.stopPropagation();
		}
	}, { capture: true });
	const offKey = on(doc, "keydown", (event) => escapeTop(doc, event));
	const offBlur = on(win, "blur", (event) => {
		for (const layer of active().reverse()) layer.onBlur?.(event);
	});
	return () => {
		offPointerDown();
		offPointerUp();
		offKey();
		offBlur();
		if (!swallowClick) return offClick();
		const off = () => (offClick(), offNext(), offSwallowed());
		const offNext = on(win, "pointerdown", off, { capture: true });
		const offSwallowed = on(win, "click", off, { capture: true });
	};
}
function layerContains(layer, target) {
	return insideTree(layer, target);
}
function findLayer(target) {
	const hops = composedHops(target);
	return active().reverse().find((layer) => hops.some((hop) => layer.contains(hop)));
}
function markClosed(target) {
	realm.closed = target;
	setTimeout(() => {
		if (realm.closed === target) realm.closed = void 0;
	});
}
function lastClosed() {
	return realm.closed;
}
function report() {}
function listenIn(doc) {
	const win = doc.defaultView;
	if (!win) return () => {};
	let entry = realm.listening.get(doc);
	if (!entry) realm.listening.set(doc, entry = {
		layers: 0,
		stop: listen(doc, win)
	});
	const current = entry;
	current.layers++;
	return () => {
		if (--current.layers > 0) return;
		realm.listening.delete(doc);
		current.stop();
	};
}
function documentOf(layer) {
	return layer.el?.ownerDocument ?? document;
}
function escapeTop(doc, event, from) {
	if (event.key !== "Escape" || event.defaultPrevented || isComposing(event)) return;
	const top = active().filter((layer) => documentOf(layer) === doc).at(-1);
	if (!top?.onEscape || from && top !== from) return;
	realm.escapeAt = performance.now();
	top.onEscape(event);
}
function escapeLayer(layer, event) {
	escapeTop(documentOf(layer), event, layer);
}
function pushLayer(layer) {
	realm.pushed = (realm.pushed ?? 0) + 1;
	layer.order = realm.pushed;
	realm.stack.push(layer);
	const stopListening = listenIn(documentOf(layer));
	report();
	let popped = false;
	return () => {
		if (popped) return;
		popped = true;
		const index = realm.stack.indexOf(layer);
		if (index !== -1) realm.stack.splice(index, 1);
		stopListening();
		report();
	};
}
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/popups/popup-elements.js
var registry = () => globalThis[/* @__PURE__ */ Symbol.for("ui-sdk.popup-elements@1")] ??= /* @__PURE__ */ new WeakMap();
function registerPopupElement(el) {
	const elements = registry();
	elements.set(el, (elements.get(el) ?? 0) + 1);
	let done = false;
	return () => {
		if (done) return;
		done = true;
		const count = (elements.get(el) ?? 1) - 1;
		if (count > 0) elements.set(el, count);
		else elements.delete(el);
	};
}
function inPopupElement(target) {
	const elements = registry();
	for (let node = target; node; node = node.parentNode ?? node.host ?? null) if (elements.has(node)) return true;
	return false;
}
function ownsEvent(el, event, same = `[data-slot="${el.getAttribute("data-slot")}"]`) {
	return event.target.closest(same) === el;
}
//#endregion
export { bindPersistentLayer as a, inPersistentLayer as c, layerContains as d, layerCount as f, pushLayer as g, persistentLayers as h, activeLayers as i, lastClosed as l, openedSince as m, ownsEvent as n, escapeLayer as o, markClosed as p, registerPopupElement as r, findLayer as s, inPopupElement as t, lastEscape as u };

//# sourceMappingURL=popup-elements-DHOWeNk_.js.map