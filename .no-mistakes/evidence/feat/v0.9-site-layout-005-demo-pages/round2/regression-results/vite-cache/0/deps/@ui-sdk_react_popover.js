"use client";
import { r as __toESM } from "./chunk-BoAXSpZd.js";
import { t as require_react } from "./react.js";
import { t as require_jsx_runtime } from "./jsx-runtime-BvRwSEMA.js";
import { t as definePrimitive } from "./primitive-JJVGzFyN.js";
import { l as onProps } from "./part-hGjkjwsP.js";
import { c as initialApple, n as ariaKeyshortcuts } from "./platform-FRsfSue4.js";
import { n as popupState, t as createPopup } from "./create-popup-DI1kKczN.js";
import { t as createPopupController } from "./popup-CnUmCOqH.js";
import { a as popupClose, d as popupViewport, l as popupTitle, o as popupContent, r as popupArrow, s as popupDescription, u as popupTrigger } from "./popup-slots-BZrn7QIK.js";
import { s as popoverPreset } from "./popup-presets-DXJG_Jn7.js";
import { i as shortcutSlot, n as bindPartShortcut, r as shortcutOf, t as adoptPlatform } from "./shortcut-slot-DnNR4lx1.js";
import { r as renderElement } from "./render-element-8ndEyFLT.js";
import { d as useNearest, f as usePart, n as createParts, p as usePrimitive, t as HandleScope, u as useHandle } from "./use-primitive-ByaYthYR.js";
import { t as useControllerEntry } from "./controller-target-CkxnO51W.js";
import { c as usePopupContainer, i as renderPopup, o as sheetViewport, s as useOwnContainer, t as Connected } from "./popup-B9--O7Gu.js";
import { t as modalAttribute } from "./modal-attribute-CA5lRzFv.js";
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/components/popover/popover.js
function createPopoverController() {
	return createPopupController();
}
function popoverApiBody(context) {
	const popup = createPopup(context, { preset: popoverPreset });
	return {
		...popup,
		internal: Object.assign(popup.internal, { shortcutOf: (el) => shortcutOf(context, "trigger", el, { beside: true }) })
	};
}
var popover = /* @__PURE__ */ definePrimitive({
	name: "popover",
	options: {
		container: "value",
		open: "boolean",
		defaultOpen: "boolean",
		onOpenChange: "callback",
		onOpenChangeComplete: "callback",
		onPayloadChange: "callback",
		modal: modalAttribute,
		openOnHover: "boolean",
		delay: "number",
		closeDelay: "number",
		presentation: "string",
		controller: "value",
		dismissible: "boolean",
		onDismissAttempt: "callback"
	},
	state: (options) => ({
		...popupState(options),
		apple: initialApple()
	}),
	sync: (options) => options.open === void 0 ? {} : { open: options.open },
	api: popoverApiBody,
	slots: (slot) => {
		const trigger = popupTrigger(slot);
		const content = popupContent(slot);
		return {
			trigger: slot({
				props: {
					id: "id",
					disabled: "boolean",
					focusableWhenDisabled: "boolean",
					payload: "value",
					shortcut: "string"
				},
				state: trigger.state,
				attrs: (state, part) => ({
					...trigger.attrs(state, part),
					"aria-keyshortcuts": part.props.shortcut ? ariaKeyshortcuts(part.props.shortcut, state.apple) : void 0
				}),
				on: trigger.on,
				press: trigger.press,
				bind(el, part) {
					const { api, key } = part;
					const unbind = trigger.bind(el, part);
					adoptPlatform(part.store);
					const offShortcut = bindPartShortcut(() => part.props.shortcut, (event) => {
						if (part.props.disabled) return;
						if (api.isOpen()) api.internal.control.hide({
							reason: "shortcut",
							event
						});
						else api.internal.control.show({
							event,
							by: "keyboard",
							reason: "shortcut",
							trigger: key,
							payload: part.props.payload
						});
					}, { layer: el }, (listener) => onProps(part, listener));
					return () => {
						offShortcut();
						unbind?.();
					};
				}
			}),
			content: slot({
				...content,
				props: {
					...content.props,
					inline: "boolean"
				},
				bind(el, part) {
					return content.bind(el, part);
				},
				state: (state) => ({
					open: state.open,
					modal: state.modal,
					presentation: state.presentation,
					payload: state.payload
				})
			}),
			viewport: popupViewport(slot),
			title: popupTitle(slot),
			description: popupDescription(slot),
			close: popupClose(slot),
			arrow: popupArrow(slot),
			shortcut: shortcutSlot(slot, (_state, api, el) => el && api.internal.shortcutOf(el))
		};
	},
	agent: { actions: ["setOpen"] }
});
//#endregion
//#region node_modules/.pnpm/@ui-sdk+react@0.1.0-beta.17_@types+react@19.3.0_@ui-sdk+core@0.1.0-beta.17_react-dom@19.2.3_react@19.2.3__react@19.2.3/node_modules/@ui-sdk/react/dist/popover.js
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var parts = createParts(popover, {
	trigger: "button",
	title: "h2",
	description: "p",
	close: "button",
	arrow: "div"
});
var ContainerContext = import_react.createContext(void 0);
var TriggerContext = import_react.createContext(null);
function Popover({ children, container, ...options }) {
	const handle = usePrimitive(popover, options);
	useControllerEntry(options.controller, handle);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HandleScope, {
		handle,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ContainerContext.Provider, {
			value: container,
			children
		})
	});
}
function PopoverTrigger({ controller, ...props }) {
	const { disabled, focusableWhenDisabled, payload: _, shortcut, render, ...rest } = props;
	const unconnected = () => renderElement("button", {
		type: "button",
		disabled: disabled && !focusableWhenDisabled,
		"aria-disabled": disabled && focusableWhenDisabled || void 0,
		...rest
	}, render, {
		open: false,
		disabled: !!disabled
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriggerContext.Provider, {
		value: { shortcut },
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Connected, {
			primitive: popover,
			controller,
			fallback: unconnected,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(parts.Trigger, { ...props })
		})
	});
}
function PopoverContent({ side, align, sideOffset, alignOffset, collisionPadding, arrowPadding, anchor, initialFocus, finalFocus, keepMounted, inline, container, render, ...props }) {
	const target = usePopupContainer(useOwnContainer(container, ContainerContext));
	const content = {
		side,
		align,
		sideOffset,
		alignOffset,
		collisionPadding,
		arrowPadding,
		anchor,
		initialFocus,
		finalFocus,
		keepMounted,
		inline
	};
	const handle = useHandle(popover);
	const element = usePart(handle, "content", content, {
		...props,
		render: sheetViewport(handle, render)
	});
	return element && (inline ? element : renderPopup(element, target));
}
var PopoverTitle = parts.Title;
var PopoverDescription = parts.Description;
var PopoverClose = parts.Close;
var PopoverArrow = parts.Arrow;
function PopoverShortcut(props) {
	const trigger = import_react.useContext(TriggerContext);
	if (useNearest(popover)) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShortcutPart, {
		inherited: trigger?.shortcut,
		...props
	});
	if (trigger) return null;
	throw new Error("Popover parts must be used inside <Popover>.");
}
var text = (state) => state.text;
function ShortcutPart({ inherited, shortcut, children = text, ...props }) {
	return usePart(popover, "shortcut", { shortcut: shortcut ?? inherited }, {
		...props,
		children
	}, "span");
}
//#endregion
export { Popover, PopoverArrow, PopoverClose, PopoverContent, PopoverDescription, PopoverShortcut, PopoverTitle, PopoverTrigger, createPopoverController };

//# sourceMappingURL=@ui-sdk_react_popover.js.map