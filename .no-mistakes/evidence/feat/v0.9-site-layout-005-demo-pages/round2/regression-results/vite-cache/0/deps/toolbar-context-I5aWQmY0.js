import { r as __toESM } from "./chunk-BoAXSpZd.js";
import { t as require_react } from "./react.js";
import { O as subscribeSkipping, b as select } from "./part-hGjkjwsP.js";
import { o as reading } from "./use-primitive-ByaYthYR.js";
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/focus/roving-scope.js
var memberDisabled = (item) => !!item.props.disabled?.();
var memberFocusable = (item) => item.props.focusable?.() ?? true;
function queued(run) {
	let waiting = false;
	return () => {
		if (waiting) return;
		waiting = true;
		queueMicrotask(() => {
			waiting = false;
			run();
		});
	};
}
var stopOnly = { stop: true };
function followStop(store, key, listener) {
	const cleanups = [
		subscribeSkipping(store, stopOnly, listener),
		select(store, "stop", key, listener),
		select(store, "stop", null, listener)
	];
	return () => cleanups.forEach((cleanup) => cleanup());
}
//#endregion
//#region node_modules/.pnpm/@ui-sdk+react@0.1.0-beta.17_@types+react@19.3.0_@ui-sdk+core@0.1.0-beta.17_react-dom@19.2.3_react@19.2.3__react@19.2.3/node_modules/@ui-sdk/react/dist/toolbar-context.js
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var ToolbarContext = import_react.createContext(null);
var ToolbarGroupContext = import_react.createContext(false);
function useToolbarScope() {
	const toolbar = import_react.useContext(ToolbarContext);
	const groupDisabled = import_react.useContext(ToolbarGroupContext);
	return toolbar ? reading(toolbar, () => toolbar.api.internal.scopeIn(groupDisabled)) : void 0;
}
//#endregion
export { memberDisabled as a, followStop as i, ToolbarGroupContext as n, memberFocusable as o, useToolbarScope as r, queued as s, ToolbarContext as t };

//# sourceMappingURL=toolbar-context-I5aWQmY0.js.map