"use client";
import "./jsx-runtime-BvRwSEMA.js";
import { f as usePart, n as createParts, p as usePrimitive } from "./use-primitive-ByaYthYR.js";
import { i as useFieldControl, n as controlRender } from "./field-context-D3Lk3APG.js";
import { a as inputGroup, i as input, n as elementProps, r as createInputController, t as controlProps } from "./text-control-BziNLoL6.js";
//#region node_modules/.pnpm/@ui-sdk+react@0.1.0-beta.17_@types+react@19.3.0_@ui-sdk+core@0.1.0-beta.17_react-dom@19.2.3_react@19.2.3__react@19.2.3/node_modules/@ui-sdk/react/dist/input.js
function Input({ value, defaultValue, onValueChange, controller, debug, render, ...props }) {
	const field = useFieldControl();
	const input$1 = usePrimitive(input, {
		value,
		defaultValue,
		onValueChange,
		controller,
		debug
	});
	const element = {
		...elementProps(props, field, value, defaultValue),
		render: controlRender(field, "input", render)
	};
	return usePart(input$1, "root", controlProps(props, field), element, "input");
}
var parts = createParts(inputGroup, { clear: "button" });
function InputGroup({ debug, ...props }) {
	return usePart(usePrimitive(inputGroup, { debug }), "group", {}, props, "div");
}
var InputClear = parts.Clear;
//#endregion
export { Input, InputClear, InputGroup, createInputController };

//# sourceMappingURL=@ui-sdk_react_input.js.map