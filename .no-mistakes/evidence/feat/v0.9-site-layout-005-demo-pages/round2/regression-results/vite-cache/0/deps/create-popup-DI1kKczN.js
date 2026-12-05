import { a as deriveFromOptions } from "./primitive-JJVGzFyN.js";
import { a as ahead, s as registerUninherited } from "./events-BafrhMsG.js";
import { n as createChange, t as changeSource } from "./input-source-D3YsUL8V.js";
import { t as elements } from "./elements-CcYtK3K_.js";
import { n as physicalSide, t as opposite } from "./sides-DlmWvVt8.js";
import { a as modalTriple, n as createPopupLayer } from "./popup-CnUmCOqH.js";
import { r as popupResult } from "./action-BK1QcUXY.js";
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/platform/anchoring.js
var supported;
function supportsAnchoring() {
	supported ??= typeof CSS !== "undefined" && typeof CSS.supports === "function" && [
		"position-anchor: --a",
		"position-try-fallbacks: flip-y",
		"position-visibility: always"
	].every((declaration) => CSS.supports(declaration));
	return supported;
}
var fillsLayoutViewport = (viewport) => {
	const root = document.documentElement;
	return !viewport.x && !viewport.y && Math.abs(viewport.width - root.clientWidth) < 1 && Math.abs(viewport.height - root.clientHeight) < 1;
};
function anchorable(anchor, shown, el, style, viewport) {
	if (!supportsAnchoring() || anchor.getRootNode() !== el.getRootNode() || !(shown.width || shown.height) || !fillsLayoutViewport(viewport)) return false;
	const moves = (durations) => durations.split(",").some((duration) => parseFloat(duration) > 0);
	return !moves(style.transitionDuration) && (style.animationName === "none" || !moves(style.animationDuration));
}
function anchorStyles(name, side, align, options, size) {
	const { sideOffset, alignOffset, collisionPadding: padding } = options;
	const vertical = side === "top" || side === "bottom";
	const [start, end] = vertical ? ["left", "right"] : ["top", "bottom"];
	const length = vertical ? size.width : size.height;
	const ideal = align === "start" ? `anchor(${start}) + ${alignOffset}px` : align === "end" ? `anchor(${end}) - ${length + alignOffset}px` : `anchor(center) - ${length / 2 - alignOffset}px`;
	const facing = opposite[side];
	return {
		[facing]: `round(anchor(${side}), 1px)`,
		[side]: "auto",
		[`margin-${facing}`]: `${sideOffset}px`,
		[`margin-${side}`]: `${padding}px`,
		[start]: `round(min(max(${ideal}, min(${padding}px, anchor(${end}))), max(100% - ${length + padding}px, anchor(${start}) - ${length}px)), 1px)`,
		"position-anchor": name,
		"position-try-fallbacks": vertical ? "flip-y" : "flip-x",
		"position-visibility": "always"
	};
}
var names = /* @__PURE__ */ new WeakMap();
var named = globalThis[/* @__PURE__ */ Symbol.for("ui-sdk.anchor-names@1")] ??= { count: 0 };
function nameAnchor(anchor) {
	let name = names.get(anchor);
	if (!name) {
		name = `--ui-anchor-${++named.count}`;
		names.set(anchor, name);
	}
	if (!anchor.style.getPropertyValue("anchor-name").split(",").some((part) => part.trim() === name)) {
		const current = getComputedStyle(anchor).getPropertyValue("anchor-name");
		anchor.style.setProperty("anchor-name", current && current !== "none" ? `${current}, ${name}` : name);
	}
	return name;
}
function unnameAnchor(anchor) {
	const name = names.get(anchor);
	const rest = anchor.style.getPropertyValue("anchor-name").split(",").map((part) => part.trim()).filter((part) => part && part !== name);
	if (rest.length) anchor.style.setProperty("anchor-name", rest.join(", "));
	else anchor.style.removeProperty("anchor-name");
	if (!anchor.getAttribute("style")) anchor.removeAttribute("style");
}
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/platform/moves.js
var wakers = /* @__PURE__ */ new Map();
var idle = () => {};
var unlisten = idle;
var wakeOutside = (event) => wakers.forEach((popup, wake) => event.target instanceof Node && popup?.contains(event.target) || wake());
var wakeOnChanges = (records) => wakers.forEach((popup, wake) => records.some((record) => record.attributeName != "aria-activedescendant" && !popup?.contains(record.target)) && wake());
function listen() {
	const listening = new AbortController();
	const options = {
		capture: true,
		passive: true,
		signal: listening.signal
	};
	const targets = [
		[document, [
			"scroll",
			"load",
			"input",
			"pointermove",
			"focusin",
			"transitionstart",
			"animationstart"
		]],
		[window, ["resize"]],
		[window.visualViewport, ["resize", "scroll"]],
		[document.fonts, ["loadingdone"]]
	];
	for (const [target, types] of targets) for (const type of types) target?.addEventListener(type, wakeOutside, options);
	const changes = new MutationObserver(wakeOnChanges);
	changes.observe(document, {
		subtree: true,
		childList: true,
		attributes: true,
		characterData: true
	});
	return () => {
		listening.abort();
		changes.disconnect();
	};
}
var roots = /* @__PURE__ */ new Map();
function listenIn(root) {
	const listening = new AbortController();
	const options = {
		capture: true,
		passive: true,
		signal: listening.signal
	};
	for (const type of [
		"scroll",
		"load",
		"transitionstart",
		"animationstart"
	]) root.addEventListener(type, wakeOutside, options);
	const changes = new MutationObserver(wakeOnChanges);
	changes.observe(root, {
		subtree: true,
		childList: true,
		attributes: true,
		characterData: true
	});
	return () => {
		listening.abort();
		changes.disconnect();
	};
}
function shadowRootsAround(node) {
	const found = [];
	for (let at = node; at;) if (at.nodeType === 11 && "host" in at) {
		found.push(at);
		at = at.host;
	} else at = at.assignedSlot ?? at.parentNode;
	return found;
}
function watchShadowRoots(shadowRoots) {
	const watched = [...shadowRoots];
	for (const root of watched) {
		const entry = roots.get(root) ?? {
			count: 0,
			stop: listenIn(root)
		};
		entry.count++;
		roots.set(root, entry);
	}
	return () => {
		for (const root of watched.splice(0)) {
			const entry = roots.get(root);
			if (--entry.count) continue;
			entry.stop();
			roots.delete(root);
		}
	};
}
function watchMoves(wake, popup) {
	if (!wakers.size) unlisten = listen();
	const sizes = typeof ResizeObserver == "function" ? new ResizeObserver(wake) : void 0;
	if (popup) sizes?.observe(popup);
	wakers.set(wake, sizes && popup);
	return () => {
		sizes?.disconnect();
		wakers.delete(wake);
		if (wakers.size) return;
		unlisten();
		unlisten = idle;
	};
}
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/platform/position.js
function renderedRect(el) {
	let rendered = el;
	if (!el.getClientRects().length) {
		if (getComputedStyle(el).display !== "contents") return;
		rendered = el.ownerDocument.createRange();
		rendered.selectNodeContents(el);
		if (!rendered.getClientRects().length) return;
	}
	const { x, y, width, height } = rendered.getBoundingClientRect();
	return {
		x,
		y,
		width,
		height
	};
}
function anchorRect(anchor) {
	const rect = "getBoundingClientRect" in anchor ? anchor.getBoundingClientRect() : {
		width: 0,
		height: 0,
		...anchor
	};
	return {
		x: rect.x,
		y: rect.y,
		width: rect.width,
		height: rect.height,
		left: rect.x,
		top: rect.y,
		right: rect.x + rect.width,
		bottom: rect.y + rect.height
	};
}
var isVertical = (side) => side === "top" || side === "bottom";
function place(anchor, size, side, align, options) {
	const { sideOffset, alignOffset } = options;
	const vertical = side === "top" || side === "bottom";
	let x = 0;
	let y = 0;
	if (side === "bottom") y = anchor.y + anchor.height + sideOffset;
	if (side === "top") y = anchor.y - size.height - sideOffset;
	if (side === "right") x = anchor.x + anchor.width + sideOffset;
	if (side === "left") x = anchor.x - size.width - sideOffset;
	if (vertical) {
		if (align === "start") x = anchor.x + alignOffset;
		if (align === "center") x = anchor.x + anchor.width / 2 - size.width / 2 + alignOffset;
		if (align === "end") x = anchor.x + anchor.width - size.width - alignOffset;
	} else {
		if (align === "start") y = anchor.y + alignOffset;
		if (align === "center") y = anchor.y + anchor.height / 2 - size.height / 2 + alignOffset;
		if (align === "end") y = anchor.y + anchor.height - size.height - alignOffset;
	}
	return {
		x,
		y
	};
}
function overflow(side, point, size, viewport, padding) {
	if (side === "bottom") return point.y + size.height - (viewport.y + viewport.height - padding);
	if (side === "top") return viewport.y + padding - point.y;
	if (side === "right") return point.x + size.width - (viewport.x + viewport.width - padding);
	return viewport.x + padding - point.x;
}
function available(side, anchor, viewport, options) {
	const { sideOffset, collisionPadding: padding } = options;
	const height = side === "bottom" ? viewport.y + viewport.height - padding - (anchor.y + anchor.height + sideOffset) : side === "top" ? anchor.y - sideOffset - padding - viewport.y : viewport.height - padding * 2;
	const width = side === "right" ? viewport.x + viewport.width - padding - (anchor.x + anchor.width + sideOffset) : side === "left" ? anchor.x - sideOffset - padding - viewport.x : viewport.width - padding * 2;
	return {
		width: Math.max(0, width),
		height: Math.max(0, height)
	};
}
var physicalAlign = (side, align, rtl = false) => rtl && isVertical(side) && align !== "center" ? align === "start" ? "end" : "start" : align;
var clamp = (value, min, max) => Math.min(Math.max(value, min), Math.max(min, max));
function computePlacement(anchor, size, visible, placement) {
	const viewport = {
		x: 0,
		y: 0,
		...visible
	};
	const options = {
		...placement,
		side: physicalSide(placement.side, placement.rtl)
	};
	const align = physicalAlign(options.side, options.align, options.rtl);
	let side = options.side;
	let point = place(anchor, size, side, align, options);
	const over = overflow(side, point, size, viewport, options.collisionPadding);
	if (over > 0) {
		const other = opposite[side];
		const otherPoint = place(anchor, size, other, align, options);
		if (overflow(other, otherPoint, size, viewport, options.collisionPadding) < over) {
			side = other;
			point = otherPoint;
		}
	}
	const padding = options.collisionPadding;
	const room = available(side, anchor, viewport, options);
	let inside = false;
	if (overflow(side, point, size, viewport, padding) > 0) {
		if ((side === "top" || side === "bottom") && size.height && (anchor.height >= size.height || options.inside)) {
			inside = true;
			point.y = clamp(clamp(point.y, viewport.y + padding, viewport.y + viewport.height - size.height - padding), anchor.y, anchor.y + anchor.height - size.height);
			room.height = Math.max(0, viewport.height - padding * 2);
		} else if ((side === "left" || side === "right") && size.width && (anchor.width >= size.width || options.inside)) {
			inside = true;
			point.x = clamp(clamp(point.x, viewport.x + padding, viewport.x + viewport.width - size.width - padding), anchor.x, anchor.x + anchor.width - size.width);
			room.width = Math.max(0, viewport.width - padding * 2);
		}
	}
	if (side === "top" || side === "bottom") {
		const x = clamp(point.x, viewport.x + padding, viewport.x + viewport.width - size.width - padding);
		point.x = x === point.x ? x : clamp(x, anchor.x - size.width, anchor.x + anchor.width);
	} else {
		const y = clamp(point.y, viewport.y + padding, viewport.y + viewport.height - size.height - padding);
		point.y = y === point.y ? y : clamp(y, anchor.y - size.height, anchor.y + anchor.height);
	}
	return {
		...point,
		side,
		align: options.align,
		available: room,
		inside
	};
}
var stillFrames = 3;
var slowCheck = 500;
var roomVariables = ["--available-height", "--available-width"];
var roomRegistered = false;
function preparePosition() {
	if (roomRegistered) return;
	roomRegistered = true;
	ahead(() => registerUninherited(roomVariables));
}
function createWriter(el) {
	const written = /* @__PURE__ */ new Map();
	const changed = (name, value) => {
		if (written.get(name) === value) return false;
		written.set(name, value);
		return true;
	};
	return {
		style(name, value) {
			if (changed(`style:${name}`, value)) el.style.setProperty(name, value);
		},
		attribute(name, value) {
			if (!changed(name, value)) return;
			if (value === null) el.removeAttribute(name);
			else el.setAttribute(name, value);
		},
		reset: () => written.clear()
	};
}
function visibleViewport() {
	const visual = window.visualViewport;
	return {
		x: visual?.offsetLeft ?? 0,
		y: visual?.offsetTop ?? 0,
		width: visual?.width ?? document.documentElement.clientWidth,
		height: visual?.height ?? document.documentElement.clientHeight
	};
}
function position(anchorOrGetter, el, optionsOrGetter = {}) {
	const read = () => typeof optionsOrGetter === "function" ? optionsOrGetter() : optionsOrGetter;
	const anchorOf = () => typeof anchorOrGetter === "function" ? anchorOrGetter() : anchorOrGetter;
	const resolve = (options) => ({
		side: options.side ?? "bottom",
		align: options.align ?? "start",
		sideOffset: Number(options.sideOffset ?? 4),
		alignOffset: Number(options.alignOffset ?? 0),
		collisionPadding: Number(options.collisionPadding ?? 8)
	});
	registerUninherited(roomVariables);
	Object.assign(el.style, {
		position: "fixed",
		inset: "auto",
		margin: "0",
		left: "0",
		top: "0"
	});
	const popup = createWriter(el);
	const style = getComputedStyle(el);
	let arrowWriter;
	let last = "";
	let insideAt = "";
	let placed = false;
	let unwatched = false;
	let stopped = false;
	let watchedRoots = [];
	let unwatchRoots = () => {};
	let decided = false;
	let anchoring;
	let anchoredAt = {
		left: "0",
		top: "0"
	};
	let lastAnchorBox;
	const anchoredStyles = /* @__PURE__ */ new Set();
	function unanchor(at = {
		left: "0",
		top: "0"
	}) {
		if (anchoring) unnameAnchor(anchoring.anchor);
		anchoring = void 0;
		for (const name of anchoredStyles) popup.style(name, "");
		anchoredStyles.clear();
		last = "";
		popup.style("inset", "auto");
		popup.style("margin", "0");
		popup.style("left", at.left);
		popup.style("top", at.top);
	}
	function update() {
		if (stopped) return false;
		const options = read();
		const resolved = resolve(options);
		const arrowPadding = Number(options.arrowPadding ?? 6);
		const anchor = anchorOf();
		if (!anchor) return false;
		const node = "nodeType" in anchor ? anchor : void 0;
		const shown = node && renderedRect(node);
		if (node && placed && (!node.isConnected || !shown)) {
			if (anchoring) unanchor(anchoredAt);
			return false;
		}
		const around = node ? shadowRootsAround(node) : [];
		if (around.length !== watchedRoots.length || around.some((root, index) => root !== watchedRoots[index])) {
			unwatchRoots();
			watchedRoots = around;
			unwatchRoots = watchShadowRoots(around);
		}
		unwatched = !node && "getBoundingClientRect" in anchor;
		const viewport = visibleViewport();
		if (anchoring && (node !== anchoring.anchor || !fillsLayoutViewport(viewport))) unanchor();
		if (!decided) {
			decided = true;
			if (node && shown && anchorable(node, shown, el, style, viewport)) anchoring = {
				anchor: node,
				name: nameAnchor(node)
			};
			else for (const name of leftoverStyles) if (el.style.getPropertyValue(name)) el.style.removeProperty(name);
		} else if (anchoring) nameAnchor(anchoring.anchor);
		const first = !placed;
		const transition = el.style.transition;
		if (first) el.style.transition = "none";
		const a = anchorRect(shown ?? anchor);
		const offsets = {
			width: el.offsetWidth,
			height: el.offsetHeight
		};
		const arrow = arrowOf(options);
		const arrowSize = arrow ? {
			width: arrow.offsetWidth,
			height: arrow.offsetHeight
		} : void 0;
		const key = [
			a.x,
			a.y,
			a.width,
			a.height,
			offsets.width,
			offsets.height,
			viewport.x,
			viewport.y,
			viewport.width,
			viewport.height,
			arrowSize?.width,
			arrowSize?.height,
			...Object.values(resolved),
			arrowPadding
		].join();
		if (key === last && (!arrow || arrow === arrowWriter?.el)) return false;
		last = key;
		const inner = {
			left: el.clientLeft,
			top: el.clientTop,
			width: el.clientWidth,
			height: el.clientHeight
		};
		const rtl = style.direction === "rtl";
		const exact = exactSize(style, offsets);
		if (anchoring) {
			const side = physicalSide(resolved.side, rtl);
			const styles = anchorStyles(anchoring.name, side, physicalAlign(side, resolved.align, rtl), resolved, exact);
			for (const [name, value] of Object.entries(styles)) {
				anchoredStyles.add(name);
				popup.style(name, value);
			}
		}
		const box = untransformed(el.getBoundingClientRect(), exact, style);
		const { scale } = box;
		const size = {
			width: exact.width * scale.x,
			height: exact.height * scale.y
		};
		const surroundings = [
			a.x,
			a.y,
			a.width,
			a.height,
			viewport.x,
			viewport.y,
			viewport.width,
			viewport.height,
			...Object.values(resolved)
		].join();
		const placement = {
			...resolved,
			inside: insideAt === surroundings,
			sideOffset: resolved.sideOffset * (isVertical(resolved.side) ? scale.y : scale.x),
			alignOffset: resolved.alignOffset * (isVertical(resolved.side) ? scale.x : scale.y),
			rtl
		};
		const anchorBox = {
			x: a.x,
			y: a.y,
			width: a.width,
			height: a.height
		};
		const result = computePlacement(anchorBox, size, viewport, placement);
		insideAt = result.inside ? surroundings : "";
		const previous = lastAnchorBox;
		lastAnchorBox = anchorBox;
		const near = (point) => Math.abs(box.x - point.x) <= 1 && Math.abs(box.y - point.y) <= 1;
		if (anchoring) {
			const caughtUp = near(result);
			const behind = !caughtUp && !!previous && near(computePlacement(previous, size, viewport, placement));
			if (!caughtUp && !behind) {
				unanchor();
				el.style.transition = transition;
				return update();
			}
			if (behind) last = "";
			anchoredAt = {
				left: `${parseFloat(style.left) + parseFloat(style.marginLeft)}px`,
				top: `${parseFloat(style.top) + parseFloat(style.marginTop)}px`
			};
		} else {
			const origin = {
				x: box.x - (parseFloat(style.left) || 0) * scale.x,
				y: box.y - (parseFloat(style.top) || 0) * scale.y
			};
			const ratio = el.ownerDocument.defaultView?.devicePixelRatio || 1;
			const snap = (value) => Math.round(value * ratio) / ratio;
			popup.style("left", `${snap((result.x - origin.x) / scale.x)}px`);
			popup.style("top", `${snap((result.y - origin.y) / scale.y)}px`);
		}
		const across = isVertical(result.side) ? scale.x : scale.y;
		if (first) {
			placed = true;
			style.left;
			el.style.transition = transition;
		}
		popup.attribute("data-side", result.side);
		popup.attribute("data-align", result.align);
		popup.style("--available-height", `${result.available.height / scale.y}px`);
		popup.style("--available-width", `${result.available.width / scale.x}px`);
		popup.style("--anchor-width", `${a.width / scale.x}px`);
		popup.style("--anchor-height", `${a.height / scale.y}px`);
		const [originX, originY] = transformOrigin(result.side, result.align, rtl, a, size, result);
		popup.style("--transform-origin", `${Math.round(originX / scale.x)}px ${Math.round(originY / scale.y)}px`);
		const paddingBox = {
			x: result.x + inner.left * scale.x,
			y: result.y + inner.top * scale.y,
			width: inner.width * scale.x,
			height: inner.height * scale.y
		};
		const edge = arrowOffset(a, paddingBox, result.side, arrowPadding * across);
		popup.style("--arrow-offset", `${Math.round(edge / across)}px`);
		if (arrow && arrowSize) {
			const placed2 = computeArrow(a, {
				...paddingBox,
				...size
			}, {
				width: arrowSize.width * scale.x,
				height: arrowSize.height * scale.y
			}, result.side, arrowPadding * across);
			const offset = Math.round(placed2.offset / across);
			if (arrowWriter?.el !== arrow) arrowWriter = {
				el: arrow,
				write: createWriter(arrow)
			};
			const { write } = arrowWriter;
			write.style("position", "absolute");
			write.style("left", isVertical(result.side) ? `${offset}px` : "");
			write.style("top", isVertical(result.side) ? "" : `${offset}px`);
			write.attribute("data-side", result.side);
			write.attribute("data-align", result.align);
			write.attribute("data-arrow-clamped", placed2.clamped ? "" : null);
		}
		return true;
	}
	let frame = 0;
	let still = 0;
	function loop() {
		frame = 0;
		still = update() ? 0 : still + 1;
		if (still < stillFrames || unwatched) frame = requestAnimationFrame(loop);
	}
	function wake() {
		still = 0;
		frame ||= requestAnimationFrame(loop);
	}
	const unwatch = watchMoves(wake, el);
	const slow = setInterval(() => frame || update() && wake(), slowCheck);
	update();
	wake();
	const stop = () => {
		cancelAnimationFrame(frame);
		clearInterval(slow);
		unwatch();
		unwatchRoots();
		watchedRoots = [];
		stopped = true;
	};
	const initial = read();
	let asked = optionsKey(initial);
	let askedArrow = arrowOf(initial);
	function follow() {
		const options = read();
		const next = optionsKey(options);
		const arrow = arrowOf(options);
		if (next === asked && arrow === askedArrow) return;
		asked = next;
		askedArrow = arrow;
		wake();
	}
	return Object.assign(stop, {
		follow,
		place() {
			placed = false;
			last = "";
			popup.reset();
			arrowWriter?.write.reset();
			update();
		}
	});
}
var leftoverStyles = [
	"position-anchor",
	"position-try-fallbacks",
	"position-visibility"
];
var arrowOf = (options) => typeof options.arrow === "function" ? options.arrow() : options.arrow;
var optionsKey = (options) => [
	options.side,
	options.align,
	options.sideOffset,
	options.alignOffset,
	options.collisionPadding,
	options.arrowPadding
].join();
function exactSize(style, offsets) {
	const px = (name) => parseFloat(style.getPropertyValue(name)) || 0;
	const edges = (start, end) => style.boxSizing === "border-box" ? 0 : px(`padding-${start}`) + px(`padding-${end}`) + px(`border-${start}-width`) + px(`border-${end}-width`);
	const width = parseFloat(style.width) + edges("left", "right");
	const height = parseFloat(style.height) + edges("top", "bottom");
	const exact = {
		width: Math.abs(width - offsets.width) < 1,
		height: Math.abs(height - offsets.height) < 1
	};
	return {
		width: exact.width ? width : offsets.width,
		height: exact.height ? height : offsets.height,
		exact
	};
}
var angle = (value) => {
	const number = parseFloat(value) || 0;
	if (value.endsWith("turn")) return number * 2 * Math.PI;
	if (value.endsWith("grad")) return number * Math.PI / 200;
	if (value.endsWith("rad")) return number;
	return number * Math.PI / 180;
};
function untransformed(rect, size, style) {
	const [originX = 0, originY = 0] = style.transformOrigin.split(" ").map((part) => parseFloat(part) || 0);
	const length = (part, whole) => !part ? 0 : part.endsWith("%") ? parseFloat(part) / 100 * whole : parseFloat(part) || 0;
	const moves = style.translate && style.translate !== "none" ? style.translate.split(" ") : [];
	const moveX = length(moves[0], size.width);
	const moveY = length(moves[1], size.height);
	const turn = style.rotate && style.rotate !== "none" ? style.rotate.split(" ") : [];
	const [kx, ky, kz] = {
		x: [
			1,
			0,
			0
		],
		y: [
			0,
			1,
			0
		],
		z: [
			0,
			0,
			1
		]
	}[turn[0]] ?? (turn.length === 4 ? turn.slice(0, 3).map(parseFloat) : [
		0,
		0,
		1
	]);
	const axis = Math.hypot(kx, ky, kz) || 1;
	const [ux, uy, uz] = [
		kx / axis,
		ky / axis,
		kz / axis
	];
	const radians = turn.length ? angle(turn[turn.length - 1]) : 0;
	const [cos, sin] = [Math.cos(radians), Math.sin(radians)];
	const r = [
		cos + (1 - cos) * ux * ux,
		(1 - cos) * ux * uy - sin * uz,
		(1 - cos) * ux * uy + sin * uz,
		cos + (1 - cos) * uy * uy
	];
	const [scaleX = 1, scaleY = scaleX] = style.scale && style.scale !== "none" ? style.scale.split(" ").map(parseFloat) : [];
	const matrix = /^matrix(3d)?\((.*)\)$/.exec(style.transform ?? "");
	const m = matrix?.[2].split(",").map(parseFloat) ?? [];
	const [a, b, c, d, e, f, p, q, w] = !matrix ? [
		1,
		0,
		0,
		1,
		0,
		0,
		0,
		0,
		1
	] : matrix[1] ? [
		m[0],
		m[1],
		m[4],
		m[5],
		m[12],
		m[13],
		m[3],
		m[7],
		m[15]
	] : [
		...m,
		0,
		0,
		1
	];
	const corner = (x, y) => {
		const [dx, dy] = [x - originX, y - originY];
		const depth = p * dx + q * dy + w || 1;
		const tx = scaleX * (a * dx + c * dy + e) / depth;
		const ty = scaleY * (b * dx + d * dy + f) / depth;
		return [originX + moveX + r[0] * tx + r[1] * ty, originY + moveY + r[2] * tx + r[3] * ty];
	};
	const corners = [
		corner(0, 0),
		corner(size.width, 0),
		corner(0, size.height),
		corner(size.width, size.height)
	];
	const xs = corners.map(([x]) => x);
	const ys = corners.map(([, y]) => y);
	const left = Math.min(...xs);
	const top = Math.min(...ys);
	const rest = (shown, whole, exact = false) => whole > .01 && Math.abs(shown - whole) >= (exact ? .05 : 1) ? shown / whole : 1;
	const scale = {
		x: rest(rect.width, Math.max(...xs) - left, size.exact?.width),
		y: rest(rect.height, Math.max(...ys) - top, size.exact?.height)
	};
	return {
		x: rect.x - scale.x * left,
		y: rect.y - scale.y * top,
		scale
	};
}
function computeArrow(anchor, popup, arrow, side, padding) {
	const vertical = side === "top" || side === "bottom";
	const length = vertical ? arrow.width : arrow.height;
	const ideal = (vertical ? anchor.x + anchor.width / 2 - popup.x : anchor.y + anchor.height / 2 - popup.y) - length / 2;
	const max = (vertical ? popup.width : popup.height) - length - padding;
	const offset = Math.max(padding, Math.min(ideal, max));
	return {
		offset: Math.round(offset),
		clamped: Math.abs(offset - ideal) > .5
	};
}
function arrowOffset(anchor, box, side, padding) {
	const vertical = side === "top" || side === "bottom";
	const center = vertical ? anchor.x + anchor.width / 2 - box.x : anchor.y + anchor.height / 2 - box.y;
	const length = vertical ? box.width : box.height;
	return Math.round(Math.min(Math.max(center, padding), Math.max(padding, length - padding)));
}
function transformOrigin(side, align, rtl, a, size, point) {
	if (side === "top" || side === "bottom") {
		const start = rtl ? a.right - point.x : a.left - point.x;
		const end = rtl ? a.left - point.x : a.right - point.x;
		return [align === "center" ? a.left + a.width / 2 - point.x : align === "start" ? start : end, side === "bottom" ? 0 : size.height];
	}
	const y = align === "center" ? a.top + a.height / 2 - point.y : align === "start" ? a.top - point.y : a.bottom - point.y;
	return [side === "right" ? 0 : size.width, y];
}
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/popups/popup-steps.js
function unopened(reason, event) {
	return popupResult(Promise.resolve({
		reason,
		source: changeSource(reason, event)
	}));
}
function createOpenSteps(config) {
	const { popup, store, rules = {} } = config;
	const imperative = "imperative";
	const triggerPress = "trigger-press";
	let pending;
	let requested;
	let openAnchor;
	popup.observe((open) => {
		const closed = open ? void 0 : requested ?? {
			reason: imperative,
			source: "programmatic"
		};
		requested = void 0;
		if (!closed) return;
		pending?.resolve(closed);
		pending = void 0;
		return closed;
	});
	config.onDestroy(() => {
		pending?.resolve({
			reason: "unmount",
			source: "programmatic"
		});
		pending = void 0;
	});
	function result(signal) {
		if (!pending) {
			let resolve;
			pending = {
				promise: popupResult(new Promise((done) => resolve = done)),
				resolve
			};
		}
		if (signal && !signal.aborted) {
			const abort = () => popup.requestClose("imperative");
			signal.addEventListener("abort", abort, { once: true });
			pending.promise.then(() => signal.removeEventListener("abort", abort));
		}
		return pending.promise;
	}
	function show(request = {}, openReason) {
		return attempt(request, openReason).result;
	}
	function attempt(request, openReason) {
		const { event, signal } = request;
		if (signal?.aborted) return {
			opened: false,
			result: unopened(imperative)
		};
		const payloadReason = request.reason ?? (event ? triggerPress : imperative);
		const reason = openReason ?? payloadReason;
		const settled = {
			...request,
			reason,
			payloadReason
		};
		let opened = false;
		const open = (by = request.by ?? "imperative") => {
			openAnchor = request.anchor;
			const restorePayload = config.payload?.opening(request.trigger, request.payload, {
				reason: payloadReason,
				event
			});
			popup.opening(by, event);
			opened = config.change(true, {
				reason,
				event
			});
			if (!opened) restorePayload?.();
			return opened;
		};
		if (store.get().open) {
			if (popup.opener() === "hover" && request.by !== "hover") popup.opening(request.by ?? "imperative", event);
			if (request.trigger === void 0 && config.payload?.reopening(request, { reason: payloadReason }) && request.anchor) openAnchor = request.anchor;
			rules.reopen?.(settled, open);
			return {
				opened,
				result: result(signal)
			};
		}
		if (rules.open) rules.open(settled, open);
		else open();
		return {
			opened,
			result: opened ? result(signal) : unopened(reason, event)
		};
	}
	function hide(request = {}) {
		if (!store.get().open) return false;
		const { event, returnValue } = request;
		const reason = request.reason ?? imperative;
		if (config.dismissal && !config.dismissal.allows(reason, event)) return false;
		let closed = false;
		const close = () => {
			requested = {
				reason,
				source: changeSource(reason, event),
				returnValue
			};
			popup.returnFocus(request.focus ?? config.returnFocus ?? true);
			const changed = config.change(false, {
				reason,
				event,
				...returnValue !== void 0 && { returnValue }
			});
			if (!changed) {
				popup.returnFocus(true);
				requested = void 0;
			}
			closed = changed;
			return changed;
		};
		if (rules.close) rules.close({
			...request,
			reason
		}, close);
		else close();
		return closed;
	}
	function takeOver({ trigger, payload, anchor, reason, event }) {
		openAnchor = anchor;
		config.payload?.handOver(trigger, payload, {
			reason,
			event
		});
	}
	const showFor = (reason, event) => attempt({
		reason: imperative,
		event
	}, reason).opened;
	return {
		api: {
			isOpen: () => store.get().open,
			setOpen: (open, { reason, event } = {}) => open ? showFor(reason, event) : hide({
				reason,
				event
			}),
			open: (options = {}) => show({
				...options,
				reason: options.reason ?? imperative
			}),
			close: ({ reason, event, returnValue } = {}) => hide({
				reason,
				event,
				returnValue
			}),
			toggle: ({ reason, event } = {}) => store.get().open ? hide({
				reason,
				event
			}) : showFor(reason, event)
		},
		show,
		attempt,
		hide,
		takeOver,
		result,
		anchor: () => openAnchor
	};
}
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/popups/create-popup.js
function createPopup(primitiveContext, config) {
	const context = primitiveContext;
	const { store, element, options } = context;
	const { preset } = config;
	const contentSlot = config.slot ?? "content";
	const triggerSlot = config.trigger ?? "trigger";
	const change = createChange(context);
	const contentProps = (key) => key !== void 0 && context.props(contentSlot, key) || elements(context, contentSlot)[0]?.props || context.props(contentSlot) || {};
	const triggerElement = () => {
		if (rules?.trigger) return rules.trigger();
		const key = store.get().trigger;
		return key !== null && element(triggerSlot, key) || element(triggerSlot);
	};
	let goneAtOpen = null;
	let onlyTrigger;
	const openedFrom = () => {
		const key = store.get().trigger;
		if (rules?.trigger || key === null || key === goneAtOpen) return triggerElement();
		const only = onlyTrigger ?? elements(context, triggerSlot).length <= 1;
		return element(triggerSlot, key) ?? (only ? element(triggerSlot) : void 0);
	};
	let wasOpen = store.get().open;
	store.subscribe(() => {
		const { open, trigger } = store.get();
		if (open === wasOpen) return;
		wasOpen = open;
		if (!open) return;
		goneAtOpen = trigger !== null && !element(triggerSlot, trigger) ? trigger : null;
		onlyTrigger = elements(context, triggerSlot).length <= 1;
	});
	const core = {
		label: context.label,
		role: config.role ?? preset.role,
		store,
		options,
		onOptions: context.onOptions,
		onDestroy: context.onDestroy,
		element,
		parts: context.parts,
		preset,
		get popup() {
			return popup;
		},
		get control() {
			return control;
		},
		triggerElement,
		triggerSlot,
		triggerDisabled: (key) => !!context.props(triggerSlot, key)?.disabled,
		contentProps
	};
	const rules = core.rules = config.rules?.(core);
	const dismissal = preset.dismissal?.(options, rules);
	const presentation = preset.presentation?.(core, dismissal);
	const press = preset.press?.(core);
	const group = preset.group?.(core);
	const hover = preset.hover?.(core, group);
	const focus = preset.focus?.(core);
	const triggerName = preset.triggerName?.(core);
	preset.resetStyles?.prepare(context.label, contentSlot);
	preset.placement?.prepare();
	function modalOf(arriving, state) {
		if (preset.modal === void 0) return;
		return { modal: arriving.modal ?? (state.presentation === "sheet" ? true : preset.modal) };
	}
	function updateModal() {
		const patch = modalOf(options(), store.get());
		if (patch) store.set(patch);
	}
	function dismiss(reason, details) {
		if (rules?.dismiss) rules.dismiss(reason, details);
		else control.hide({
			reason,
			...details
		});
	}
	const popup = createPopupLayer({
		...config.behavior,
		preset: preset.behavior,
		position: preset.placement?.position,
		owner: {
			component: context.label,
			id: context.id
		},
		store,
		trigger: triggerElement,
		returnTrigger: openedFrom,
		contains: (target, event) => rules?.contains ? rules.contains(target, event) : !!triggerElement()?.contains(target) || !!press?.contains(target, event),
		close: dismiss,
		modal: () => rules?.modal?.() ?? modalTriple(store.get().modal),
		parent: () => rules?.parent?.(),
		persistent: () => rules?.persistent?.() ?? [],
		finalFocus: () => contentProps().finalFocus,
		onEscape: (event) => rules?.onEscape ? rules.onEscape(event) : dismiss("escape-key", {
			event,
			focus: true
		}),
		onShow: (layer) => rules?.onShow?.(layer),
		onOpenChange(open, closed) {
			rules?.onOpenChange?.(open, closed);
			group?.change(open);
			if (open) {
				presentation?.open();
				updateModal();
				return;
			}
			hover?.clear();
			focus?.clear();
		},
		onOpenChangeComplete(open, closed) {
			rules?.onOpenChangeComplete?.(open, closed);
			options().onOpenChangeComplete?.(open);
		}
	});
	const control = createOpenSteps({
		dismissal,
		popup,
		store,
		payload: preset.payload?.(store, (payload, details) => change("payload", payload, details)),
		change: (open, details) => change("open", open, {
			...details,
			...rules?.details?.()
		}),
		onDestroy: context.onDestroy,
		get returnFocus() {
			return rules?.returnFocus;
		},
		rules: {
			open(request, open) {
				hover?.clear();
				group?.opening(request.event);
				if (rules?.open) rules.open(request, open);
				else open();
			},
			reopen(request) {
				hover?.clear();
				if (rules?.reopen) return rules.reopen(request);
				const { trigger, payload, payloadReason, event } = request;
				if (trigger !== void 0 && trigger !== store.get().trigger) control.takeOver({
					trigger,
					payload,
					reason: payloadReason,
					event
				});
			},
			close: (request, close) => rules?.close ? rules.close(request, close) : close()
		}
	});
	updateModal();
	deriveFromOptions(context, ["modal"], (synced, state, arriving) => modalOf(arriving, {
		...state,
		...synced
	}));
	let modalShown = store.get().modal;
	store.subscribe(() => {
		const { modal } = store.get();
		if (modal === modalShown) return;
		modalShown = modal;
		popup.updateModal();
	});
	const features = {
		dismissal,
		presentation,
		press,
		group,
		hover,
		focus,
		triggerName,
		rules
	};
	return {
		...control.api,
		getPayload: () => store.get().payload,
		focus: () => triggerElement()?.focus(),
		internal: Object.assign(core, features)
	};
}
function popupState(options) {
	const open = options.open ?? options.defaultOpen ?? false;
	return {
		open,
		mounted: open,
		trigger: null,
		payload: void 0,
		titled: null,
		described: false,
		modal: false,
		presentation: "popover"
	};
}
//#endregion
export { preparePosition as i, popupState as n, position as r, createPopup as t };

//# sourceMappingURL=create-popup-DI1kKczN.js.map