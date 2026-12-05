"use client";
import { r as __toESM } from "./chunk-BoAXSpZd.js";
import { t as require_react } from "./react.js";
import { t as require_jsx_runtime } from "./jsx-runtime-BvRwSEMA.js";
import { t as definePrimitive } from "./primitive-JJVGzFyN.js";
import { U as warn } from "./part-hGjkjwsP.js";
import { d as trackInput } from "./input-source-D3YsUL8V.js";
import { a as textOf } from "./typeahead-DsmDQDRM.js";
import { c as initialApple, n as ariaKeyshortcuts } from "./platform-FRsfSue4.js";
import { t as announce } from "./announce-XPcak99P.js";
import { n as popupState, t as createPopup } from "./create-popup-DI1kKczN.js";
import { o as openerOf, s as popupContentAttrs, t as createPopupController } from "./popup-CnUmCOqH.js";
import "./name-check-stub-bgRgLTFR.js";
import { n as bindTrigger, o as popupContent, r as popupArrow, u as popupTrigger } from "./popup-slots-BZrn7QIK.js";
import { i as shortcutSlot, t as adoptPlatform } from "./shortcut-slot-DnNR4lx1.js";
import { r as renderElement } from "./render-element-8ndEyFLT.js";
import { d as useNearest, f as usePart, n as createParts, p as usePrimitive, t as HandleScope } from "./use-primitive-ByaYthYR.js";
import { t as useControllerEntry } from "./controller-target-CkxnO51W.js";
import { c as usePopupContainer, i as renderPopup, s as useOwnContainer, t as Connected } from "./popup-B9--O7Gu.js";
import { n as tooltipPreset } from "./popup-hover-presets-CA8ZaXw2.js";
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/components/tooltip/tooltip.js
function createTooltipController() {
	return createPopupController();
}
var labels = (state) => (state.type ?? (state.unnamed ? "label" : "description")) === "label";
function hasOwnName(el, contentId) {
	const labelledby = el.getAttribute("aria-labelledby");
	return !!el.getAttribute("aria-label")?.trim() || !!labelledby && labelledby !== contentId || !!el.getAttribute("title")?.trim() || !!textOf(el).trim() || !!el.querySelector("img[alt]:not([alt=''])");
}
var spokenText = (content) => textOf(content).replace(/\s+/g, " ").trim();
function labelContent(el) {
	let written = null;
	const write = () => {
		const current = el.getAttribute("aria-label");
		if (current !== null && current !== written) return;
		const spoken = spokenText(el);
		const label = spoken === (el.textContent ?? "").replace(/\s+/g, " ").trim() ? null : spoken;
		if (label === written) return;
		written = label;
		if (label === null) el.removeAttribute("aria-label");
		else el.setAttribute("aria-label", label);
	};
	write();
	const observer = new MutationObserver(write);
	observer.observe(el, {
		subtree: true,
		childList: true,
		characterData: true,
		attributeFilter: ["aria-hidden", "hidden"]
	});
	return () => {
		observer.disconnect();
		if (written !== null && el.getAttribute("aria-label") === written) el.removeAttribute("aria-label");
	};
}
var asleepToo = ({ bind, ...slot }) => ({
	...slot,
	...bind ? { asleep: bind } : {}
});
function tooltipApiBody(context) {
	const { store, options } = context;
	const popup = createPopup(context, { preset: tooltipPreset });
	const { control, hover, group } = popup.internal;
	let pressed = false;
	let announcing = false;
	let wasOpen = store.get().open;
	store.subscribe(() => {
		const { open } = store.get();
		if (open === wasOpen) return;
		wasOpen = open;
		if (open) store.set({ instant: !!group?.instant() });
		if (open && announcing) queueMicrotask(() => {
			const content = popup.internal.popup.element();
			if (content) announce(textOf(content).trim(), { doc: content.ownerDocument });
		});
		announcing = false;
	});
	function press(key, payload, event) {
		const by = openerOf(event);
		if (options().toggleable) {
			if (store.get().open && popup.internal.popup.opener() !== "hover") return control.hide({
				reason: "trigger-press",
				event
			});
			if (options().disabled) return;
			announcing = !store.get().open;
			control.show({
				event,
				by,
				reason: "trigger-press",
				trigger: key,
				payload
			});
			return;
		}
		if (options().closeOnPress === false) return;
		hover?.clear();
		pressed = !!event && by !== "keyboard";
		control.hide({
			reason: "trigger-press",
			event
		});
	}
	return {
		...popup,
		internal: Object.assign(popup.internal, {
			tooltipPress: press,
			enter(event, key, payload) {
				if (!pressed) hover?.enter(event, key, payload);
			},
			leave(event) {
				pressed = false;
				hover?.leave(event);
			}
		})
	};
}
var tooltip = /* @__PURE__ */ definePrimitive({
	name: "tooltip",
	options: {
		container: "value",
		open: "boolean",
		defaultOpen: "boolean",
		onOpenChange: "callback",
		onOpenChangeComplete: "callback",
		onPayloadChange: "callback",
		delay: "number",
		closeDelay: "number",
		disabled: "boolean",
		toggleable: "boolean",
		closeOnPress: "boolean",
		type: "string",
		shortcut: "string",
		controller: "value"
	},
	state: (options) => ({
		...popupState(options),
		instant: false,
		unnamed: false,
		type: options.type,
		shortcut: options.shortcut,
		apple: initialApple()
	}),
	asleep: (options) => options.open === void 0 && !options.defaultOpen && !options.controller,
	sync: (options) => ({
		...options.open !== void 0 && { open: options.open },
		type: options.type,
		shortcut: options.shortcut
	}),
	api: tooltipApiBody,
	slots: (slot) => {
		const trigger = popupTrigger(slot);
		const content = popupContent(slot);
		return {
			trigger: slot({
				...trigger,
				props: {
					id: "id",
					payload: "value"
				},
				state: (state, { key }) => ({ open: state.open && (state.trigger === null || state.trigger === key) }),
				attrs: (state, { id, key }) => {
					const active = state.trigger === null || state.trigger === key;
					const label = labels(state);
					return {
						type: "button",
						"aria-labelledby": label ? `${id}-content` : void 0,
						"aria-describedby": !label && active ? `${id}-content` : void 0,
						"aria-keyshortcuts": state.shortcut ? ariaKeyshortcuts(state.shortcut, state.apple) : void 0
					};
				},
				on: {
					...trigger.on,
					pointerenter: (event, { api, key, props }) => api.internal.enter(event, key, props.payload),
					pointerleave: (event, { api }) => api.internal.leave(event)
				},
				press: ({ api, key, props }, event) => api.internal.tooltipPress(key, props.payload, event),
				bind: void 0,
				asleep(el, { key, store, id }) {
					const unbind = bindTrigger(store, key);
					adoptPlatform(store);
					trackInput();
					queueMicrotask(() => {
						if (store.get().trigger === key) store.set({ unnamed: !hasOwnName(el, `${id}-content`) });
					});
					const unname = void 0;
					if (el.matches(":disabled")) warn("The trigger is a disabled button, which keyboard users can't reach, so they never see its tooltip. Use aria-disabled and ignore its presses instead, as the Tooltip docs show under Disabled buttons.", {
						component: "tooltip",
						id
					});
					return () => {
						unname?.();
						unbind();
					};
				}
			}),
			content: slot({
				...content,
				props: {
					side: "string",
					align: "string",
					sideOffset: "number",
					alignOffset: "number",
					collisionPadding: "number",
					container: "value",
					arrowPadding: "number",
					anchor: "string"
				},
				state: (state) => ({
					open: state.open,
					instant: state.instant,
					payload: state.payload
				}),
				role: "tooltip",
				present: () => true,
				attrs: (state, { id }) => ({
					...popupContentAttrs(state, id),
					tabindex: void 0,
					"data-instant": state.instant ? "" : void 0
				}),
				asleep: (el) => labelContent(el),
				bind(el, part) {
					part.api.internal.group?.join();
					return content.bind(el, part);
				}
			}),
			arrow: popupArrow(slot),
			shortcut: asleepToo(shortcutSlot(slot, (state) => state.shortcut))
		};
	},
	agent: { actions: ["setOpen"] }
});
//#endregion
//#region node_modules/.pnpm/@ui-sdk+react@0.1.0-beta.17_@types+react@19.3.0_@ui-sdk+core@0.1.0-beta.17_react-dom@19.2.3_react@19.2.3__react@19.2.3/node_modules/@ui-sdk/react/dist/tooltip.js
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var parts = createParts(tooltip, {
	trigger: "button",
	arrow: "div"
});
var ContainerContext = import_react.createContext(void 0);
var InTriggerContext = import_react.createContext(false);
function Tooltip({ children, container, ...options }) {
	const handle = usePrimitive(tooltip, options);
	useControllerEntry(options.controller, handle);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HandleScope, {
		handle,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ContainerContext.Provider, {
			value: container,
			children
		})
	});
}
function TooltipTrigger({ controller, ...props }) {
	const { payload: _, render, ...rest } = props;
	const unconnected = () => renderElement("button", {
		type: "button",
		...rest
	}, render, { open: false });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(InTriggerContext.Provider, {
		value: true,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Connected, {
			primitive: tooltip,
			controller,
			fallback: unconnected,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(parts.Trigger, { ...props })
		})
	});
}
function TooltipContent({ side, align, sideOffset, alignOffset, collisionPadding, arrowPadding, anchor, container, ...props }) {
	const target = usePopupContainer(useOwnContainer(container, ContainerContext));
	const element = usePart(tooltip, "content", {
		side,
		align,
		sideOffset,
		alignOffset,
		collisionPadding,
		arrowPadding,
		anchor
	}, props);
	return element && renderPopup(element, target);
}
var TooltipArrow = parts.Arrow;
var text = (state) => state.text;
function TooltipShortcut(props) {
	const inTrigger = import_react.useContext(InTriggerContext);
	if (useNearest(tooltip)) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShortcutPart, { ...props });
	if (inTrigger) return null;
	throw new Error("Tooltip parts must be used inside <Tooltip>.");
}
function ShortcutPart({ shortcut, children = text, ...props }) {
	return usePart(tooltip, "shortcut", { shortcut }, {
		...props,
		children
	}, "span");
}
//#endregion
export { Tooltip, TooltipArrow, TooltipContent, TooltipShortcut, TooltipTrigger, createTooltipController };

//# sourceMappingURL=@ui-sdk_react_tooltip.js.map