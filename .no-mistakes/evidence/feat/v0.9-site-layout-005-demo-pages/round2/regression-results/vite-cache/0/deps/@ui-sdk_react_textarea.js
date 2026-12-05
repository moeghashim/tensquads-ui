"use client";
import "./jsx-runtime-BvRwSEMA.js";
import { f as usePart, p as usePrimitive } from "./use-primitive-ByaYthYR.js";
import { i as useFieldControl, n as controlRender } from "./field-context-D3Lk3APG.js";
import { n as elementProps, o as textarea, r as createInputController, t as controlProps } from "./text-control-BziNLoL6.js";
//#region node_modules/.pnpm/@ui-sdk+react@0.1.0-beta.17_@types+react@19.3.0_@ui-sdk+core@0.1.0-beta.17_react-dom@19.2.3_react@19.2.3__react@19.2.3/node_modules/@ui-sdk/react/dist/textarea.js
function Textarea({ value, defaultValue, onValueChange, controller, debug, autoResize, onSubmit, submitShortcut, render, ...props }) {
	const field = useFieldControl();
	const textarea$1 = usePrimitive(textarea, {
		value,
		defaultValue,
		onValueChange,
		controller,
		debug,
		autoResize,
		onSubmit,
		submitShortcut
	});
	const element = {
		...elementProps(props, field, value, defaultValue),
		render: controlRender(field, "textarea", render)
	};
	return usePart(textarea$1, "root", controlProps(props, field), element, "textarea");
}
//#endregion
export { Textarea, createInputController };

//# sourceMappingURL=@ui-sdk_react_textarea.js.map