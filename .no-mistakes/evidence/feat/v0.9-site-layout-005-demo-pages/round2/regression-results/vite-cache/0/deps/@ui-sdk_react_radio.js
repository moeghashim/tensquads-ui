"use client";
import { r as __toESM } from "./chunk-BoAXSpZd.js";
import { t as require_react } from "./react.js";
import { t as require_jsx_runtime } from "./jsx-runtime-BvRwSEMA.js";
import { s as createController, t as definePrimitive } from "./primitive-JJVGzFyN.js";
import { _ as subscribe, x as selects } from "./part-hGjkjwsP.js";
import { n as animateOut, t as animateIn } from "./presence-FZc5ckqM.js";
import { p as isDisabled } from "./form-Bamgn5O7.js";
import { f as usePart, n as createParts, p as usePrimitive } from "./use-primitive-ByaYthYR.js";
import { n as controlRender, o as useJoinField, t as FieldContext } from "./field-context-D3Lk3APG.js";
import { a as itemState, c as syncRadioGroup, i as itemData, o as radioGroupApi, r as radioSlots, s as radioGroupState } from "./radio-parts-D7Z646PI.js";
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/components/radio/radio.js
function createRadioGroupController() {
	return createController();
}
var radioGroup = /* @__PURE__ */ definePrimitive({
	name: "radio",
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
		controller: "value"
	},
	state: radioGroupState,
	sync: syncRadioGroup,
	api: (context) => radioGroupApi(context),
	slots: (slot) => {
		const { group, item, input } = radioSlots(slot, (state) => ({
			value: state.value,
			disabled: isDisabled(state),
			readOnly: state.readOnly,
			required: state.required
		}));
		return {
			group,
			root: item,
			input,
			indicator: slot({
				props: {
					value: {
						kind: "string",
						from: "root"
					},
					keepMounted: "boolean"
				},
				selects: selects({
					value: ({ props }) => [props.value],
					stop: [],
					exiting: ({ props }) => [props.value]
				}),
				present: (state, { props: { value, keepMounted } }) => !!keepMounted || state.value === value || state.exiting.includes(value),
				state: (state, { props: { value }, api }) => itemState(state, value, api.internal.itemProps(value)),
				attrs: (state, { props: { value }, api }) => itemData(state, value, api.internal.itemProps(value)),
				bind(el, part) {
					const { api, store, props } = part;
					const key = props.value;
					let stop;
					let shown = store.get().value === key;
					if (shown && api.isChanged()) stop = animateIn(el);
					const unsubscribe = subscribe(part, () => {
						const { value, exiting } = store.get();
						if (value === key === shown) return;
						shown = value === key;
						stop?.();
						stop = void 0;
						el.toggleAttribute("data-checked", shown);
						el.toggleAttribute("data-unchecked", !shown);
						if (shown) stop = animateIn(el);
						else if (exiting.includes(key) || props.keepMounted) stop = animateOut(el, () => {
							stop = void 0;
							api.internal.finishExit(key);
						});
					});
					return () => {
						unsubscribe();
						stop?.();
					};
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
//#region node_modules/.pnpm/@ui-sdk+react@0.1.0-beta.17_@types+react@19.3.0_@ui-sdk+core@0.1.0-beta.17_react-dom@19.2.3_react@19.2.3__react@19.2.3/node_modules/@ui-sdk/react/dist/radio.js
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var parts = createParts(radioGroup, { indicator: "span" });
var GroupFieldContext = import_react.createContext(null);
function RadioGroup({ value, defaultValue, onValueChange, disabled, readOnly, required, name, form, loop, controller, debug, render, ...props }) {
	const groupField = import_react.useContext(FieldContext);
	const field = useJoinField(groupField);
	const group = usePrimitive(radioGroup, {
		value,
		defaultValue,
		onValueChange,
		disabled: disabled || field?.disabled,
		readOnly,
		required,
		name: name ?? field?.name,
		form,
		loop,
		controller,
		debug
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GroupFieldContext.Provider, {
		value: groupField,
		children: usePart(group, "group", {}, {
			...props,
			render: controlRender(field, "div", render)
		})
	});
}
function RadioInput(props) {
	return usePart(radioGroup, "input", props, {}, "input");
}
function Radio({ value, disabled, render, ...props }) {
	const nearest = import_react.useContext(FieldContext);
	const field = useJoinField(nearest === import_react.useContext(GroupFieldContext) ? null : nearest);
	const isDisabled = disabled || field?.disabled;
	const input = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RadioInput, {
		value,
		disabled: isDisabled
	});
	return usePart(radioGroup, "root", {
		value,
		disabled: isDisabled
	}, {
		...props,
		render: controlRender(field, "button", render, input)
	}, "button");
}
var RadioIndicator = parts.Indicator;
//#endregion
export { Radio, RadioGroup, RadioIndicator, createRadioGroupController };

//# sourceMappingURL=@ui-sdk_react_radio.js.map