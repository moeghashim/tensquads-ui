"use client";
import { r as __toESM } from "./chunk-BoAXSpZd.js";
import { t as require_react } from "./react.js";
import { t as require_jsx_runtime } from "./jsx-runtime-BvRwSEMA.js";
import { J as preferencesScript } from "./dist-C1EZt0Y-.js";
import { n as mergeRefs } from "./render-element-8ndEyFLT.js";
//#region node_modules/.pnpm/@ui-sdk+react@0.1.0-beta.17_@types+react@19.3.0_@ui-sdk+core@0.1.0-beta.17_react-dom@19.2.3_react@19.2.3__react@19.2.3/node_modules/@ui-sdk/react/dist/preferences.js
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var noSubscribe = () => () => {};
function useStable(preferences) {
	const ref = import_react.useRef(preferences);
	if (!(ref.current.length === preferences.length && ref.current.every((preference, index) => preference === preferences[index]))) ref.current = preferences;
	return ref.current;
}
function show(list, element) {
	for (const preference of list) (preference.global ? document.documentElement : element)?.setAttribute(preference.attribute, preference.get().value);
}
function Preferences({ preferences, nonce, children, style, ref, ...props }) {
	const list = useStable(preferences);
	const element = import_react.useRef(null);
	const fromServer = import_react.useSyncExternalStore(noSubscribe, () => false, () => true);
	const subscribe = import_react.useCallback((listener) => {
		const stops = list.map((preference) => preference.subscribe(listener));
		return () => stops.forEach((stop) => stop());
	}, [list]);
	const values = import_react.useSyncExternalStore(subscribe, () => JSON.stringify(list.map((preference) => preference.get().value)), () => JSON.stringify(list.map((preference) => preference.initialState.value)));
	import_react.useLayoutEffect(() => show(list, element.current), [list, values]);
	import_react.useEffect(() => show(list, element.current), [list, values]);
	const shown = JSON.parse(values);
	const attributes = {};
	list.forEach((preference, index) => {
		if (!preference.global) attributes[preference.attribute] = shown[index];
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		"data-slot": "preferences",
		...attributes,
		...props,
		ref: mergeRefs(element, ref ?? null),
		style: {
			display: "contents",
			...style
		},
		suppressHydrationWarning: true,
		children: [fromServer ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("script", {
			nonce,
			suppressHydrationWarning: true,
			dangerouslySetInnerHTML: { __html: preferencesScript(list) }
		}) : null, children]
	});
}
function usePreference(preference) {
	return import_react.useSyncExternalStore(preference.subscribe, preference.get, () => preference.initialState);
}
//#endregion
export { Preferences, usePreference };

//# sourceMappingURL=@ui-sdk_react_preferences.js.map