import { r as __toESM } from "./chunk-BoAXSpZd.js";
import { t as require_react } from "./react.js";
//#region node_modules/.pnpm/@ui-sdk+react@0.1.0-beta.17_@types+react@19.3.0_@ui-sdk+core@0.1.0-beta.17_react-dom@19.2.3_react@19.2.3__react@19.2.3/node_modules/@ui-sdk/react/dist/controller-target.js
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var controlled = /* @__PURE__ */ new WeakMap();
function controlledEntry(controller) {
	let entry = controlled.get(controller);
	if (!entry) controlled.set(controller, entry = {
		value: void 0,
		listeners: /* @__PURE__ */ new Set()
	});
	return entry;
}
var noController = () => () => {};
function useControllerTarget(controller, nearest) {
	const subscribe = import_react.useCallback((listener) => {
		if (!controller) return () => {};
		const { listeners } = controlledEntry(controller);
		listeners.add(listener);
		return () => {
			listeners.delete(listener);
		};
	}, [controller]);
	const read = () => controller ? controlled.get(controller)?.value : void 0;
	return import_react.useSyncExternalStore(controller ? subscribe : noController, read, () => void 0) ?? nearest;
}
function useControllerEntry(controller, value) {
	import_react.useLayoutEffect(() => {
		if (!controller) return;
		const entry = controlledEntry(controller);
		entry.value = value;
		entry.listeners.forEach((listener) => listener());
		return () => {
			if (entry.value !== value) return;
			entry.value = void 0;
			entry.listeners.forEach((listener) => listener());
		};
	}, [controller, value]);
}
//#endregion
export { useControllerTarget as n, useControllerEntry as t };

//# sourceMappingURL=controller-target-CkxnO51W.js.map