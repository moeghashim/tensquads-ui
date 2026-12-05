"use client";
import { r as __toESM } from "./chunk-BoAXSpZd.js";
import { t as require_react } from "./react.js";
import { t as require_jsx_runtime } from "./jsx-runtime-BvRwSEMA.js";
import { t as definePrimitive } from "./primitive-JJVGzFyN.js";
import { n as popupState, t as createPopup } from "./create-popup-DI1kKczN.js";
import { t as createPopupController } from "./popup-CnUmCOqH.js";
import { o as popupContent, r as popupArrow, u as popupTrigger } from "./popup-slots-BZrn7QIK.js";
import { r as renderElement } from "./render-element-8ndEyFLT.js";
import { f as usePart, n as createParts, p as usePrimitive, t as HandleScope } from "./use-primitive-ByaYthYR.js";
import { t as useControllerEntry } from "./controller-target-CkxnO51W.js";
import { c as usePopupContainer, i as renderPopup, s as useOwnContainer, t as Connected } from "./popup-B9--O7Gu.js";
import { t as hoverCardPreset } from "./popup-hover-presets-CA8ZaXw2.js";
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/components/hover-card/hover-card.js
function createHoverCardController() {
	return createPopupController();
}
function hoverCardApiBody(context) {
	return createPopup(context, { preset: hoverCardPreset });
}
var hoverCard = /* @__PURE__ */ definePrimitive({
	name: "hover-card",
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
		controller: "value"
	},
	state: (options) => popupState(options),
	sync: (options) => options.open === void 0 ? {} : { open: options.open },
	api: hoverCardApiBody,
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
				state: (state, { key }) => ({ open: state.open && (state.trigger === null || state.trigger === key) })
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
					anchor: "string",
					keepMounted: "boolean"
				},
				state: (state) => ({
					open: state.open,
					payload: state.payload
				})
			}),
			arrow: popupArrow(slot)
		};
	},
	agent: { actions: ["setOpen"] }
});
//#endregion
//#region node_modules/.pnpm/@ui-sdk+react@0.1.0-beta.17_@types+react@19.3.0_@ui-sdk+core@0.1.0-beta.17_react-dom@19.2.3_react@19.2.3__react@19.2.3/node_modules/@ui-sdk/react/dist/hover-card.js
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var parts = createParts(hoverCard, {
	trigger: "a",
	arrow: "div"
});
var ContainerContext = import_react.createContext(void 0);
function HoverCard({ children, container, ...options }) {
	const handle = usePrimitive(hoverCard, options);
	useControllerEntry(options.controller, handle);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HandleScope, {
		handle,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ContainerContext.Provider, {
			value: container,
			children
		})
	});
}
function HoverCardTrigger({ controller, ...props }) {
	const { payload: _, render, ...rest } = props;
	const unconnected = () => renderElement("a", rest, render, { open: false });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Connected, {
		primitive: hoverCard,
		controller,
		fallback: unconnected,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(parts.Trigger, { ...props })
	});
}
function HoverCardContent({ side, align, sideOffset, alignOffset, collisionPadding, arrowPadding, anchor, keepMounted, container, ...props }) {
	const target = usePopupContainer(useOwnContainer(container, ContainerContext));
	const element = usePart(hoverCard, "content", {
		side,
		align,
		sideOffset,
		alignOffset,
		collisionPadding,
		arrowPadding,
		anchor,
		keepMounted
	}, props);
	return element && renderPopup(element, target);
}
var HoverCardArrow = parts.Arrow;
//#endregion
export { HoverCard, HoverCardArrow, HoverCardContent, HoverCardTrigger, createHoverCardController };

//# sourceMappingURL=@ui-sdk_react_hover-card.js.map