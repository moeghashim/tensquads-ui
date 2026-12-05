import { r as __toESM } from "./chunk-BoAXSpZd.js";
import { t as require_react } from "./react.js";
import { t as require_jsx_runtime } from "./jsx-runtime-BvRwSEMA.js";
import { d as portalTarget } from "./platform-FRsfSue4.js";
import { n as mergeRefs, r as renderElement } from "./render-element-8ndEyFLT.js";
import { c as slotIn, d as useNearest, i as presentIn, t as HandleScope } from "./use-primitive-ByaYthYR.js";
import { t as require_react_dom } from "./react-dom.js";
import { n as useControllerTarget } from "./controller-target-CkxnO51W.js";
//#region node_modules/.pnpm/@ui-sdk+react@0.1.0-beta.17_@types+react@19.3.0_@ui-sdk+core@0.1.0-beta.17_react-dom@19.2.3_react@19.2.3__react@19.2.3/node_modules/@ui-sdk/react/dist/popup.js
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_react_dom = require_react_dom();
var import_jsx_runtime = require_jsx_runtime();
var InheritedContainer = import_react.createContext(void 0);
function usePopupContainer(own) {
	const inherited = import_react.useContext(InheritedContainer);
	return own ?? inherited;
}
function useOwnContainer(own, root) {
	const fromRoot = import_react.useContext(root);
	return own ?? fromRoot;
}
function renderPopup(element, container) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Popup, {
		element,
		container
	});
}
function Popup({ element, container }) {
	const target = portalTarget(container);
	const [tree] = import_react.useState(followTree);
	import_react.useInsertionEffect(() => {
		if (target) tree.placed(target);
	}, [tree, target]);
	const part = element;
	const tracked = import_react.cloneElement(part, { ref: mergeRefs(part.props.ref ?? null, tree.track) });
	const content = container ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(InheritedContainer.Provider, {
		value: container,
		children: tracked
	}) : tracked;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TreeEffect, {
		tree,
		target
	}), target ? (0, import_react_dom.createPortal)(content, target) : content] });
}
function followTree() {
	let els = [];
	let isShown = false;
	let show;
	let lastBefore = null;
	const hideLater = () => queueMicrotask(() => {
		els = els.filter((el) => el.isConnected);
		if (isShown || show) return;
		const shows = els.map(hide);
		if (shows.length) show = () => shows.forEach((run) => run());
	});
	const track = (next) => {
		if (next instanceof HTMLElement && !els.includes(next)) els = [...els.filter((el) => el.isConnected), next];
	};
	return {
		track,
		placing(target) {
			lastBefore = target.lastChild;
		},
		placed(target) {
			if (target.lastChild === lastBefore) return;
			const first = !lastBefore ? target.firstChild : lastBefore.parentNode === target ? lastBefore.nextSibling : target.lastChild;
			for (let node = first; node; node = node.nextSibling) track(node);
			if (!isShown) hideLater();
		},
		shown() {
			isShown = true;
			show?.();
			show = void 0;
		},
		hidden() {
			isShown = false;
			hideLater();
		}
	};
}
function TreeEffect({ tree, target }) {
	import_react.useInsertionEffect(() => {
		if (target) tree.placing(target);
	}, [tree, target]);
	import_react.useLayoutEffect(() => {
		tree.shown();
		return tree.hidden;
	}, [tree]);
	return null;
}
function hide(el) {
	const doc = el.ownerDocument;
	if (el.contains(doc.activeElement)) doc.activeElement.blur();
	for (const popover of [el, ...el.querySelectorAll("[popover]")]) try {
		popover.hidePopover();
	} catch {}
	const { style } = el;
	if (style.display === "none") return () => {};
	const value = style.getPropertyValue("display");
	const priority = style.getPropertyPriority("display");
	style.setProperty("display", "none", "important");
	return () => style.setProperty("display", value, priority);
}
function sheetViewport(popup, render) {
	return (props, state) => {
		const element = renderElement("div", props, render, state);
		return presentIn(popup, "viewport") ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			...slotIn(popup, "viewport", {}),
			children: element
		}) : element;
	};
}
var SheetHeaderContext = /* @__PURE__ */ import_react.createContext([null, () => {}]);
function sheetHeader(popup, setHeader) {
	return presentIn(popup, "header") ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { ...slotIn(popup, "header", {}, { ref: setHeader }) }) : null;
}
function inSheetHeader(element, header) {
	return header ? (0, import_react_dom.createPortal)(element, header) : element;
}
function Connected({ primitive, controller, fallback, children }) {
	const handle = useControllerTarget(controller, useNearest(primitive));
	if (!handle) return fallback();
	return controller ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HandleScope, {
		handle,
		children
	}) : children;
}
//#endregion
export { sheetHeader as a, usePopupContainer as c, renderPopup as i, SheetHeaderContext as n, sheetViewport as o, inSheetHeader as r, useOwnContainer as s, Connected as t };

//# sourceMappingURL=popup-B9--O7Gu.js.map