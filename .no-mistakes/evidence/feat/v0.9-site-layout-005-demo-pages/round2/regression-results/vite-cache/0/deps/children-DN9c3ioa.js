import { r as __toESM } from "./chunk-BoAXSpZd.js";
import { t as require_react } from "./react.js";
//#region node_modules/.pnpm/@ui-sdk+react@0.1.0-beta.17_@types+react@19.3.0_@ui-sdk+core@0.1.0-beta.17_react-dom@19.2.3_react@19.2.3__react@19.2.3/node_modules/@ui-sdk/react/dist/children.js
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
function hasChild(children, type) {
	for (const child of import_react.Children.toArray(children)) if (import_react.isValidElement(child) && (child.type === type || hasChild(child.props.children, type))) return true;
	return false;
}
var PlacedContext = import_react.createContext(null);
function usePlacedContent(wanted) {
	const placed = import_react.useRef(0);
	const rendersOwn = import_react.useRef(wanted);
	const [, rerender] = import_react.useReducer((count) => count + 1, 0);
	const seen = placed.current > 0;
	import_react.useLayoutEffect(() => {
		rendersOwn.current = wanted;
		if (wanted && placed.current > 0 !== seen) rerender();
	});
	return [seen, import_react.useCallback(() => {
		placed.current += 1;
		if (rendersOwn.current) rerender();
		return () => {
			placed.current -= 1;
			if (rendersOwn.current && !placed.current) rerender();
		};
	}, [])];
}
var Placed = PlacedContext.Provider;
function usePlaceContent() {
	const register = import_react.useContext(PlacedContext);
	import_react.useLayoutEffect(() => register?.(), [register]);
}
var notLabelKey = /* @__PURE__ */ Symbol.for("ui-sdk.not-label");
function notLabel(part) {
	part[notLabelKey] = true;
	return part;
}
function learnLabels(internal, children, skip) {
	internal.learnLabels((keys) => {
		const found = [];
		const text = (node) => typeof node === "string" || typeof node === "number" ? String(node) : Array.isArray(node) ? node.map(text).join("") : import_react.isValidElement(node) && !skip.has(node.type) && !node.type[notLabelKey] && !node.props["aria-hidden"] ? text(node.props.children) : "";
		const visit = (node) => {
			if (Array.isArray(node)) return node.forEach(visit);
			if (!import_react.isValidElement(node)) return;
			const { value, label, children: children2 } = node.props;
			if (value === void 0 || typeof node.type === "string" || !keys.has(internal.keyOf(value))) return visit(children2);
			const shown = typeof label === "string" ? label : text(children2).replace(/\s+/g, " ").trim();
			if (shown) found.push({
				value,
				label: shown
			});
		};
		visit(children);
		return found;
	});
}
//#endregion
export { usePlaceContent as a, notLabel as i, hasChild as n, usePlacedContent as o, learnLabels as r, Placed as t };

//# sourceMappingURL=children-DN9c3ioa.js.map