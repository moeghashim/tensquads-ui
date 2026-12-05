import { r as __toESM } from "./chunk-BoAXSpZd.js";
import { t as require_react } from "./react.js";
import { n as renderVersion } from "./primitive-JJVGzFyN.js";
import { c as madeLabel } from "./part-hGjkjwsP.js";
import { l as fieldControlId } from "./form-Bamgn5O7.js";
import { i as resolveLazy, r as renderElement } from "./render-element-8ndEyFLT.js";
import { c as slotIn } from "./use-primitive-ByaYthYR.js";
//#region node_modules/.pnpm/@ui-sdk+react@0.1.0-beta.17_@types+react@19.3.0_@ui-sdk+core@0.1.0-beta.17_react-dom@19.2.3_react@19.2.3__react@19.2.3/node_modules/@ui-sdk/react/dist/field-context.js
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var FieldContext = import_react.createContext(null);
var noop = () => () => {};
var zero = () => 0;
function useFieldControl(own) {
	return useJoinField(import_react.useContext(FieldContext), own);
}
function useJoinField(field, own) {
	const version = field ? () => renderVersion(field.instance) : zero;
	import_react.useSyncExternalStore(field ? field.instance.subscribe : noop, version, version);
	if (!field) return null;
	return {
		name: field.name,
		disabled: field.disabled,
		props: (props) => {
			const label = props["aria-labelledby"];
			const merged = slotIn(field, "control", {
				id: (own ?? props).id,
				describedBy: props["aria-describedby"]
			}, {
				...props,
				id: void 0,
				"aria-labelledby": madeLabel(label) ? void 0 : label
			});
			return {
				...merged,
				"aria-labelledby": merged["aria-labelledby"] ?? label,
				"data-slot": props["data-slot"]
			};
		}
	};
}
function ownDescription(props, render) {
	const rendered = resolveLazy(render);
	const own = import_react.isValidElement(rendered) ? rendered.props["aria-describedby"] : void 0;
	if (own === void 0 || !import_react.isValidElement(rendered)) return [props, rendered];
	const element = import_react.cloneElement(rendered, { "aria-describedby": void 0 });
	return [{
		...props,
		"aria-describedby": own
	}, element];
}
function controlRender(field, tag, render, after) {
	if (!field && !after) return render;
	return (props, state) => {
		const [own, element] = field ? ownDescription(props, render) : [props, render];
		return import_react.createElement(import_react.Fragment, null, renderElement(tag, field ? field.props(own) : own, element, state), after);
	};
}
function useFieldControlId() {
	const field = import_react.useContext(FieldContext);
	return field ? fieldControlId(field.api.id) : void 0;
}
//#endregion
export { useFieldControlId as a, useFieldControl as i, controlRender as n, useJoinField as o, ownDescription as r, FieldContext as t };

//# sourceMappingURL=field-context-D3Lk3APG.js.map