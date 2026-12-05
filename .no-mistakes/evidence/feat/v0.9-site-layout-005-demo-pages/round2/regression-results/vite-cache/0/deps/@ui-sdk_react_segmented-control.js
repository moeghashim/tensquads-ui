"use client";
import { r as __toESM } from "./chunk-BoAXSpZd.js";
import { t as require_react } from "./react.js";
import { t as require_jsx_runtime } from "./jsx-runtime-BvRwSEMA.js";
import { s as createController, t as definePrimitive } from "./primitive-JJVGzFyN.js";
import { i as orientationOf } from "./collection-H8lk_zh3.js";
import { p as isDisabled } from "./form-Bamgn5O7.js";
import { f as usePart, n as createParts, p as usePrimitive } from "./use-primitive-ByaYthYR.js";
import { n as controlRender, o as useJoinField, t as FieldContext } from "./field-context-D3Lk3APG.js";
import { c as syncRadioGroup, o as radioGroupApi, r as radioSlots, s as radioGroupState } from "./radio-parts-D7Z646PI.js";
import { n as directionBetween, t as bindIndicator } from "./indicator-CRwKKl0Q.js";
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/components/segmented-control/segmented-control.js
function createSegmentedControlController() {
	return createController();
}
var slotNames = {
	group: "root",
	item: "item"
};
var indicatorVariables = [
	"left",
	"right",
	"top",
	"bottom",
	"width",
	"height"
];
var orientation = (options) => orientationOf(options.orientation, "horizontal");
var segmentedControl = /* @__PURE__ */ definePrimitive({
	name: "segmented-control",
	options: {
		value: "string",
		defaultValue: "string",
		onValueChange: "callback",
		disabled: "boolean",
		readOnly: "boolean",
		required: "boolean",
		name: "string",
		form: "string",
		loop: "boolean",
		orientation: "string",
		controller: "value"
	},
	state: (options) => radioGroupState(options, {
		orientation: orientation(options),
		direction: "none"
	}),
	sync: (options) => ({
		...syncRadioGroup(options),
		orientation: orientation(options)
	}),
	api: (context) => radioGroupApi(context, slotNames),
	slots: (slot) => {
		const { group, item, input } = radioSlots(slot, (state) => ({
			value: state.value,
			disabled: isDisabled(state),
			readOnly: state.readOnly,
			required: state.required,
			orientation: state.orientation ?? "horizontal"
		}));
		return {
			root: group,
			item,
			input,
			indicator: slot({
				role: "presentation",
				state: (state) => ({
					value: state.value,
					orientation: state.orientation ?? "horizontal",
					direction: state.direction ?? "none"
				}),
				attrs: (state) => ({
					"data-orientation": state.orientation,
					"data-activation-direction": state.direction ?? "none"
				}),
				bind(el, { api, store }) {
					let value = store.get().value;
					const rect = (key) => key === null ? void 0 : api.internal.radio(key)?.getBoundingClientRect();
					return bindIndicator({
						list: () => api.internal.group() ?? el.parentElement,
						active: () => {
							const { value: value2 } = store.get();
							return value2 === null ? void 0 : api.internal.radio(value2);
						},
						itemSelector: "[role=\"radio\"]",
						subscribe: (remeasure) => store.subscribe(() => {
							if (store.get().value === value) return;
							const direction = directionBetween(rect(value), rect(store.get().value), store.get().orientation ?? "horizontal");
							value = store.get().value;
							el.setAttribute("data-activation-direction", direction);
							store.set({ direction });
							remeasure();
						}),
						write(box) {
							for (const name of indicatorVariables) if (box) el.style.setProperty(`--segmented-control-indicator-${name}`, `${box[name]}px`);
							else el.style.removeProperty(`--segmented-control-indicator-${name}`);
						}
					});
				}
			})
		};
	},
	agent: {
		actions: ["setValue"],
		closed: true
	}
});
//#endregion
//#region node_modules/.pnpm/@ui-sdk+react@0.1.0-beta.17_@types+react@19.3.0_@ui-sdk+core@0.1.0-beta.17_react-dom@19.2.3_react@19.2.3__react@19.2.3/node_modules/@ui-sdk/react/dist/segmented-control.js
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var parts = createParts(segmentedControl, { indicator: "span" });
function SegmentedControl({ value, defaultValue, onValueChange, disabled, readOnly, required, name, form, loop, orientation, controller, debug, render, ...props }) {
	const field = useJoinField(import_react.useContext(FieldContext));
	return usePart(usePrimitive(segmentedControl, {
		value,
		defaultValue,
		onValueChange,
		disabled: disabled || field?.disabled,
		readOnly,
		required,
		name: name ?? field?.name,
		form,
		loop,
		orientation,
		controller,
		debug
	}), "root", {}, {
		...props,
		render: controlRender(field, "div", render)
	});
}
function SegmentedControlInput(props) {
	return usePart(segmentedControl, "input", props, {}, "input");
}
function SegmentedControlItem({ value, disabled, render, ...props }) {
	const input = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SegmentedControlInput, {
		value,
		disabled
	});
	return usePart(segmentedControl, "item", {
		value,
		disabled
	}, {
		...props,
		render: controlRender(null, "button", render, input)
	}, "button");
}
var SegmentedControlIndicator = parts.Indicator;
//#endregion
export { SegmentedControl, SegmentedControlIndicator, SegmentedControlItem, createSegmentedControlController };

//# sourceMappingURL=@ui-sdk_react_segmented-control.js.map