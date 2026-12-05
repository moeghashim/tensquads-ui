import { r as openAttrs } from "./attrs-CvYLpGET.js";
import { p as whenKept } from "./primitive-JJVGzFyN.js";
import { n as on } from "./events-BafrhMsG.js";
import { t as isBrowser } from "./env-j5_44IuU.js";
import { o as isFocusFromKeyboard } from "./input-source-D3YsUL8V.js";
import { n as composedTabbables } from "./tabbable-B1gTevj0.js";
import { t as elements } from "./elements-CcYtK3K_.js";
import { i as preparePosition, r as position } from "./create-popup-DI1kKczN.js";
import { c as popupTriggerAttrs, i as disabledTriggerAttrs, l as prepareReset, o as openerOf, u as resetPopoverStyles } from "./popup-CnUmCOqH.js";
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/text/accessible-name.js
var implicitRoles = [
	["button", "button"],
	["a[href]", "link"],
	["input[type=checkbox][switch]", "switch"],
	["input[type=checkbox]", "checkbox"],
	["input[type=radio]", "radio"],
	["input[type=range]", "slider"],
	["dialog", "dialog"],
	["h1, h2, h3, h4, h5, h6", "heading"]
];
var namedByContent = /* @__PURE__ */ new Set([
	"button",
	"cell",
	"checkbox",
	"columnheader",
	"gridcell",
	"heading",
	"link",
	"menuitem",
	"menuitemcheckbox",
	"menuitemradio",
	"option",
	"radio",
	"row",
	"rowheader",
	"switch",
	"tab",
	"treeitem"
]);
function roleOf(el) {
	const explicit = el.getAttribute("role")?.trim().split(/\s+/)[0];
	if (explicit) return explicit;
	return implicitRoles.find(([selector]) => el.matches(selector))?.[1] ?? "";
}
function isHidden(el) {
	if (el.hasAttribute("hidden") || el.getAttribute("aria-hidden") === "true") return true;
	const style = el.ownerDocument.defaultView?.getComputedStyle(el);
	return style?.display === "none" || style?.visibility === "hidden";
}
function byId(el, id) {
	return el.getRootNode().getElementById?.(id) ?? null;
}
function labelledByOf(el) {
	return (el.getAttribute("aria-labelledby") ?? "").split(/\s+/).map((id) => id && byId(el, id)).filter((label) => !!label).map((label) => label.getAttribute("aria-label") ?? contentOf(label, true)).join(" ");
}
function embeddedName(el) {
	if (el.localName === "img") return el.getAttribute("alt") ?? "";
	if (el.localName !== "svg") return "";
	return [...el.children].find((child) => child.localName === "title")?.textContent ?? "";
}
function nameWithin(el, labelling, hidden) {
	if (el.matches("input, select, textarea")) return "";
	const own = !labelling && labelledByOf(el) || el.getAttribute("aria-label")?.trim() || embeddedName(el);
	if (own) return ` ${own} `;
	if (el.localName === "svg") return "";
	const content = contentOf(el, labelling, hidden);
	const title = el.getAttribute("title");
	return content || (title ? ` ${title} ` : "");
}
function contentOf(el, labelling = false, hidden = isHidden(el)) {
	let text = "";
	for (const node of el.childNodes) if (node.nodeType === Node.TEXT_NODE) text += node.nodeValue;
	else if (node.nodeType === Node.ELEMENT_NODE && (hidden || !isHidden(node))) {
		const name = nameWithin(node, labelling, hidden);
		text += apart(node, name) ? ` ${name} ` : name;
	}
	return text;
}
function apart(el, name) {
	const display = el.ownerDocument.defaultView?.getComputedStyle(el).display;
	return !!display && display !== "inline" && (!display.startsWith("inline") || !!name.trim());
}
var collapse = (text) => text.replace(/\s+/g, " ").trim();
var labelsOf = (el) => [...el.labels ?? []].map((label) => contentOf(label)).join(" ");
var nameSources = [
	labelledByOf,
	(el) => el.getAttribute("aria-label") ?? "",
	labelsOf,
	embeddedName,
	(el) => namedByContent.has(roleOf(el)) ? contentOf(el) : "",
	(el) => el.getAttribute("title") ?? ""
];
[...nameSources.filter((source) => source !== labelsOf)];
function firstName(el, sources) {
	for (const source of sources) {
		const name = collapse(source(el));
		if (name) return name;
	}
	return "";
}
function accessibleName(el) {
	return firstName(el, nameSources);
}
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/popups/bridge.js
function bridgeBetween(trigger, popup, padding = 4) {
	const hull = convexHull([trigger, popup].flatMap((box) => [
		{
			x: box.left - padding,
			y: box.top - padding
		},
		{
			x: box.right + padding,
			y: box.top - padding
		},
		{
			x: box.right + padding,
			y: box.bottom + padding
		},
		{
			x: box.left - padding,
			y: box.bottom + padding
		}
	]));
	return (x, y) => {
		for (let index = 0; index < hull.length; index++) {
			const from = hull[index];
			const to = hull[(index + 1) % hull.length];
			if ((to.x - from.x) * (y - from.y) - (to.y - from.y) * (x - from.x) < 0) return false;
		}
		return true;
	};
}
function cross(a, b, c) {
	return (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
}
function convexHull(points) {
	const sorted = [...points].sort((a, b) => a.x - b.x || a.y - b.y);
	const half = (list) => {
		const chain = [];
		for (const point of list) {
			while (chain.length >= 2 && cross(chain[chain.length - 2], chain[chain.length - 1], point) <= 0) chain.pop();
			chain.push(point);
		}
		chain.pop();
		return chain;
	};
	return [...half(sorted), ...half(sorted.reverse())];
}
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/popups/hover.js
function createHoverIntent(options) {
	let openTimer;
	let closeTimer;
	let stopBridge;
	function stopWatching() {
		stopBridge?.();
		stopBridge = void 0;
	}
	function clear() {
		clearTimeout(openTimer);
		clearTimeout(closeTimer);
		stopWatching();
	}
	function scheduleClose(event) {
		stopWatching();
		clearTimeout(closeTimer);
		closeTimer = setTimeout(() => options.close(event), options.closeDelay());
	}
	return {
		clear,
		enter(event, open, delay = 0) {
			if (event.pointerType === "touch") return;
			clearTimeout(closeTimer);
			stopWatching();
			if (!open) return;
			clearTimeout(openTimer);
			if (delay > 0) openTimer = setTimeout(open, delay);
			else open();
		},
		leave(event) {
			if (event.pointerType === "touch") return;
			clearTimeout(openTimer);
			if (!options.closesOnLeave()) return;
			const trigger = options.trigger();
			const popup = options.popup();
			if (!trigger || !popup) return scheduleClose(event);
			const inside = bridgeBetween(trigger.getBoundingClientRect(), popup.getBoundingClientRect());
			if (!inside(event.clientX, event.clientY)) return scheduleClose(event);
			stopWatching();
			stopBridge = on(popup.ownerDocument, "pointermove", (move) => {
				if (!inside(move.clientX, move.clientY)) scheduleClose(move);
			});
		}
	};
}
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/popups/popup-features.js
function contentAnchor(el, setting, fallback) {
	if (typeof setting !== "string") return setting ?? fallback();
	const root = el.getRootNode();
	return (root === el.ownerDocument ? null : root.querySelector(setting)) ?? el.ownerDocument.querySelector(setting);
}
function placementOptions(props, defaults, arrow) {
	return {
		side: props.side ?? defaults.side ?? "bottom",
		align: props.align ?? defaults.align,
		sideOffset: props.sideOffset ?? defaults.sideOffset ?? 4,
		alignOffset: props.alignOffset ?? defaults.alignOffset ?? 0,
		collisionPadding: props.collisionPadding,
		arrow,
		arrowPadding: props.arrowPadding
	};
}
var placement = {
	position,
	prepare: () => whenKept(preparePosition),
	anchor: contentAnchor,
	options: placementOptions
};
function pressOpening(core) {
	const { store, preset } = core;
	function press(key, props, event) {
		if (props.disabled) return;
		const by = openerOf(event);
		if (!store.get().open) return core.control.show({
			event,
			by,
			reason: "trigger-press",
			trigger: key,
			payload: props.payload
		});
		const active = store.get().trigger;
		if (active !== null && active !== key) return core.control.takeOver({
			trigger: key,
			payload: props.payload,
			reason: "trigger-press",
			event
		});
		if (core.popup.opener() === "hover") return core.control.show({
			event,
			by
		});
		core.control.hide({
			reason: "trigger-press",
			event
		});
	}
	return {
		press,
		keydown(event, el, key, props) {
			if (el.tagName === "BUTTON" || event.key !== "Enter" && event.key !== " ") return false;
			event.preventDefault();
			press(key, props, event);
			return true;
		},
		contains: (target, event) => !!event && elements(core, core.triggerSlot).some(({ el, props }) => el.contains(target) && !props.disabled),
		initialFocus(content, setting = "auto", preferred) {
			if (setting === "none") return;
			if (setting === "content") return content;
			if (setting === "auto") return preferred?.() ?? composedTabbables(content)[0] ?? content;
			if (typeof setting === "function") return setting() ?? content;
			if (typeof setting === "string") return content.querySelector(setting) ?? content;
			return isBrowser && setting instanceof HTMLElement ? setting : content;
		},
		contentAttrs: (state, id, role) => ({
			"aria-labelledby": role ? state.titled ? `${id}-title` : `${id}-trigger` : void 0,
			"aria-describedby": state.described ? `${id}-description` : void 0,
			"aria-modal": (role === "dialog" || role === "alertdialog") && state.modal === true ? "true" : void 0,
			"data-presentation": preset.presentation && state.presentation
		}),
		triggerAttrs(state, id, key, props, role) {
			const haspopup = role === "menu" || role === "listbox" ? role : role && "dialog";
			return {
				...popupTriggerAttrs(state, id, haspopup ?? "", key),
				"aria-haspopup": haspopup,
				type: "button",
				...disabledTriggerAttrs(props)
			};
		}
	};
}
var hoverOpened = /* @__PURE__ */ new Set();
function closeOtherHovered(core, trigger, event) {
	for (const other of hoverOpened) {
		const popup = other.popup.element();
		if (!other.store.get().open || other.popup.opener() !== "hover") hoverOpened.delete(other);
		else if (other !== core && !popup?.contains(trigger ?? null) && !popup?.contains(document.activeElement)) other.control.hide({
			reason: "trigger-hover",
			event,
			focus: false
		});
	}
}
function hoverOpening(core, group) {
	const { store, options, preset } = core;
	core.onDestroy(() => hoverOpened.delete(core));
	const intent = createHoverIntent({
		trigger: core.triggerElement,
		popup: () => core.popup.element(),
		closesOnLeave: () => store.get().open && core.popup.opener() === "hover",
		closeDelay: () => options().closeDelay ?? preset.closeDelay ?? 0,
		close(event) {
			if (core.popup.element()?.contains(document.activeElement)) return;
			core.control.hide({
				reason: "trigger-hover",
				event,
				focus: false
			});
		}
	});
	core.onDestroy(intent.clear);
	const opens = () => (!preset.press || !!options().openOnHover) && !options().disabled;
	const leave = (event) => opens() && intent.leave(event);
	return {
		clear: intent.clear,
		enter(event, key, payload) {
			if (!opens()) return;
			if (key === void 0) return intent.enter(event);
			const open = () => {
				if (!opens() || core.triggerDisabled(key)) return;
				if (!group) {
					closeOtherHovered(core, core.element(core.triggerSlot, key), event);
					hoverOpened.add(core);
				}
				core.control.show({
					by: "hover",
					event,
					reason: "trigger-hover",
					trigger: key,
					payload
				});
			};
			if (store.get().open) {
				intent.enter(event);
				if (store.get().trigger !== key) open();
				return;
			}
			const delay = options().delay ?? preset.delay ?? 300;
			intent.enter(event, open, group ? group.delay(delay) : delay);
		},
		leave,
		leaveContent(event) {
			const target = event.relatedTarget;
			if (!target || !core.triggerElement()?.contains(target)) leave(event);
		}
	};
}
function focusOpening(core) {
	const { store, options, preset } = core;
	let timer;
	const clear = () => clearTimeout(timer);
	core.onDestroy(clear);
	return {
		clear,
		enter(key, payload, event) {
			if (options().disabled || !isFocusFromKeyboard()) return;
			const open = () => {
				if (!options().disabled && !core.triggerDisabled(key) && core.element(core.triggerSlot, key)?.contains(document.activeElement)) core.control.show({
					by: "keyboard",
					event,
					reason: "trigger-focus",
					trigger: key,
					payload
				});
			};
			const wait = preset.focusDelay ?? options().delay ?? preset.delay ?? 0;
			clear();
			if (store.get().open) {
				open();
				return;
			}
			if (wait > 0) timer = setTimeout(open, wait);
			else open();
		},
		leave(event) {
			clear();
			if (!store.get().open || core.popup.opener() === "hover") return;
			const next = event.relatedTarget;
			if (next && (core.popup.element()?.contains(next) || [...core.parts()].some((part) => part.slot === core.triggerSlot && part.el?.contains(next) && !core.triggerDisabled(part.key)))) return;
			core.control.hide({
				reason: "focus-out",
				event,
				focus: false
			});
		},
		keydown(event) {
			const content = core.popup.element();
			return event.key === "Tab" && !(content && composedTabbables(content).length);
		},
		triggerAttrs(state, id, key, props, role) {
			const active = state.trigger === null || state.trigger === key;
			return {
				...openAttrs(state.open && active),
				"aria-describedby": role === "tooltip" && active ? `${id}-content` : void 0,
				"data-disabled": props.disabled ? "" : void 0
			};
		}
	};
}
var nameOf = (el) => el && accessibleName(el) || void 0;
function triggerName(core) {
	return { contentAttrs: (state, id) => ({
		"aria-labelledby": state.titled !== false ? `${id}-title` : void 0,
		"aria-label": state.titled === false ? nameOf(core.triggerElement()) : void 0,
		"aria-modal": state.modal === true ? "true" : void 0
	}) };
}
var warmFor = 400;
var warm = {
	close: void 0,
	closedAt: -Infinity
};
var isWarm = () => !!warm.close || performance.now() - warm.closedAt < warmFor;
function takeoverReason(event) {
	if (!event) return "imperative";
	if (event.type.startsWith("focus")) return "focus-out";
	if (event.type.startsWith("pointer")) return "trigger-hover";
	return "outside-press";
}
function warmGroup(core) {
	const closeForOther = (event) => core.control.hide({
		reason: takeoverReason(event),
		event
	});
	function closeOthers(event) {
		if (warm.close !== closeForOther) warm.close?.(event);
	}
	let instant = false;
	core.onDestroy(() => {
		if (warm.close === closeForOther) warm.close = void 0;
	});
	return {
		delay: (delay) => isWarm() ? 0 : delay,
		opening: closeOthers,
		change(open) {
			if (open) {
				instant = isWarm();
				closeOthers();
				warm.close = closeForOther;
				return;
			}
			if (warm.close !== closeForOther) return;
			warm.close = void 0;
			warm.closedAt = performance.now();
		},
		instant: () => instant,
		join() {
			if (core.store.get().open && !warm.close) warm.close = closeForOther;
		}
	};
}
var resetSelectors = /* @__PURE__ */ new Map();
var styleReset = {
	prepare(name, contentSlot) {
		const key = `${name}-${contentSlot}`;
		const known = resetSelectors.get(key) ?? [`[data-slot="${key}"]`, `[data-slot="${name}-backdrop"]`];
		resetSelectors.set(key, known);
		whenKept(() => prepareReset(known));
	},
	bind(el) {
		resetPopoverStyles(el.ownerDocument, [`[data-slot="${el.getAttribute("data-slot")}"]`]);
	}
};
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/popups/popup-payload.js
function createPopupPayload(store, change) {
	return {
		opening(trigger, payload, details) {
			const previous = {
				trigger: store.get().trigger,
				payload: store.get().payload
			};
			if (trigger !== void 0) store.set({ trigger });
			change(payload, details);
			return () => store.set(previous);
		},
		handOver(trigger, payload, details) {
			store.set({ trigger });
			change(payload, details);
		},
		reopening(openOptions, details) {
			return "payload" in openOptions && change(openOptions.payload, details);
		}
	};
}
//#endregion
export { placement as a, styleReset as c, accessibleName as d, hoverOpening as i, triggerName as l, contentAnchor as n, placementOptions as o, focusOpening as r, pressOpening as s, createPopupPayload as t, warmGroup as u };

//# sourceMappingURL=popup-payload-B4B3am1_.js.map