"use client";
import { t as require_jsx_runtime } from "./jsx-runtime-BvRwSEMA.js";
import { s as createController, t as definePrimitive } from "./primitive-JJVGzFyN.js";
import { n as createChange } from "./input-source-D3YsUL8V.js";
import { f as usePart, n as createParts } from "./use-primitive-ByaYthYR.js";
import { i as useFieldControl, n as controlRender } from "./field-context-D3Lk3APG.js";
import { a as toggleDataAttrs, i as toggleControl, n as switchState, o as toggleSlots, r as syncToggle, s as toggleState } from "./toggle-control-CjvqY3mW.js";
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/components/switch/switch.js
function createSwitchController() {
	return createController();
}
var switchPrimitive = /* @__PURE__ */ definePrimitive({
	name: "switch",
	options: {
		checked: "boolean",
		defaultChecked: "boolean",
		onCheckedChange: "callback",
		disabled: "boolean",
		readOnly: "boolean",
		required: "boolean",
		name: "string",
		value: "string",
		form: "string",
		controller: "value"
	},
	state: (options) => toggleState(options),
	controlled: ["checked"],
	sync: syncToggle,
	api: (context) => toggleControl(context, createChange(context)),
	slots: (slot) => ({
		...toggleSlots("switch", slot, switchState),
		thumb: slot({
			state: switchState,
			attrs: (state) => toggleDataAttrs(state)
		})
	}),
	agent: { actions: ["setChecked"] }
});
//#endregion
//#region node_modules/.pnpm/@ui-sdk+react@0.1.0-beta.17_@types+react@19.3.0_@ui-sdk+core@0.1.0-beta.17_react-dom@19.2.3_react@19.2.3__react@19.2.3/node_modules/@ui-sdk/react/dist/switch.js
var import_jsx_runtime = require_jsx_runtime();
var parts = createParts(switchPrimitive, {
	root: "button",
	thumb: "span"
});
function SwitchInput() {
	return usePart(switchPrimitive, "input", {}, {}, "input");
}
function Switch({ disabled, name, render, ...props }) {
	const field = useFieldControl();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(parts.Root, {
		...props,
		disabled: disabled || field?.disabled,
		name: name ?? field?.name,
		render: controlRender(field, "button", render, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SwitchInput, {}))
	});
}
var SwitchThumb = parts.Thumb;
//#endregion
export { Switch, SwitchThumb, createSwitchController };

//# sourceMappingURL=@ui-sdk_react_switch.js.map