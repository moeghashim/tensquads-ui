import { t as require_jsx_runtime } from "./jsx-runtime-BvRwSEMA.js";
import { k as afterBind, l as onProps } from "./part-hGjkjwsP.js";
import { r as registerPopupElement } from "./popup-elements-DHOWeNk_.js";
import { s as popupContentAttrs } from "./popup-CnUmCOqH.js";
import { t as flagWhileBound } from "./bound-keys-Q_8AC9rG.js";
import { p as isDisabled } from "./form-Bamgn5O7.js";
import { d as listStepKeys, n as pressKeepsFocus } from "./press-keeps-focus-BtpEHnbt.js";
import { f as listName } from "./list-text-CUPRETn1.js";
import { d as sheetSnapPoints } from "./popup-presets-DXJG_Jn7.js";
import { n as contentAnchor, o as placementOptions } from "./popup-payload-B4B3am1_.js";
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/lists/listbox-popup.js
var inputState = (state) => ({
	open: state.open,
	disabled: isDisabled(state),
	readOnly: state.readOnly,
	required: state.required
});
var listId = (state, id) => `${id}-${state.listed ? "list" : "content"}`;
var unnamed = {
	"aria-labelledby": void 0,
	"aria-label": void 0
};
function listContentPart() {
	return {
		props: {
			side: "string",
			align: "string",
			sideOffset: "number",
			alignOffset: "number",
			collisionPadding: "number",
			arrowPadding: "number",
			container: "value",
			anchor: "string",
			keepMounted: "boolean"
		},
		connect: registerPopupElement,
		present: (state, { props }) => state.mounted || !!props.keepMounted || !!state.prepared,
		role: (state) => state.listed ? "presentation" : "listbox",
		roles: ["presentation", "listbox"],
		keys: [
			...listStepKeys,
			"Home",
			"End",
			"Enter",
			" ",
			"typeahead"
		],
		attrs: (state, { id }) => ({
			...popupContentAttrs(state, id),
			"aria-multiselectable": !state.listed && state.multiple ? "true" : void 0,
			...state.listed ? unnamed : listName(state, id),
			"aria-busy": !state.listed && state.status === "loading" ? "true" : void 0,
			"data-presentation": state.presentation
		}),
		on: {
			...pressKeepsFocus,
			keydown: (event, { api }) => api.internal.onListKeyDown(event)
		},
		bind: (el, part) => bindListContent(el, part.key, part.store, part.api.internal, {
			part,
			anchor: part.api.internal.anchorElement,
			snapPoints: sheetSnapPoints
		})
	};
}
function bindListContent(el, key, flags, internal, config) {
	const { aligned } = config;
	let active = true;
	afterBind(() => active && flags.set({ settled: true }));
	const unloading = internal.loadMore.bind(el);
	const unbind = internal.presentation.bind(el, {
		snapPoints: config.snapPoints,
		anchor: () => contentAnchor(el, internal.contentProps(key).anchor, () => aligned?.() || config.anchor()),
		position: () => {
			const props = internal.contentProps(key);
			return placementOptions(aligned?.() ? {
				...props,
				side: "bottom",
				align: "start",
				sideOffset: 0
			} : props, { align: "start" }, internal.arrowElement());
		},
		rendered: (listener) => onProps(config.part, listener),
		initialFocus: internal.initialFocus
	});
	return () => {
		active = false;
		unloading();
		unbind();
		flags.set({ settled: false });
	};
}
function listPart() {
	return {
		role: "listbox",
		keys: { none: "The field's input handles them, or the content around the list once focus is in it." },
		attrs: (state, { id }) => ({
			id: `${id}-list`,
			"aria-multiselectable": state.multiple ? "true" : void 0,
			...listName(state, id),
			"aria-busy": state.status === "loading" ? "true" : void 0
		}),
		bind: (el, { store }) => flagWhileBound(store, "listed")
	};
}
//#endregion
//#region node_modules/.pnpm/@ui-sdk+react@0.1.0-beta.17_@types+react@19.3.0_@ui-sdk+core@0.1.0-beta.17_react-dom@19.2.3_react@19.2.3__react@19.2.3/node_modules/@ui-sdk/react/dist/list-items.js
var import_jsx_runtime = require_jsx_runtime();
function ListItems({ items, parts, keyOf }) {
	const { Item, Group, GroupLabel, Separator } = parts;
	return items.map((entry, index) => {
		if (typeof entry === "string") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Item, {
			value: entry,
			children: entry
		}, entry);
		if ("type" in entry && entry.type === "separator") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Separator, {}, `separator-${index}`);
		if ("type" in entry && entry.type === "group") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Group, { children: [entry.label && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GroupLabel, { children: entry.label }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ListItems, {
			items: entry.items,
			parts,
			keyOf
		})] }, `group-${entry.label ?? index}`);
		const { value, label, disabled, keywords } = entry;
		return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Item, {
			value,
			label,
			disabled,
			...keywords && { keywords },
			children: label
		}, keyOf(value));
	});
}
//#endregion
export { listId as a, listContentPart as i, bindListContent as n, listPart as o, inputState as r, ListItems as t };

//# sourceMappingURL=list-items-D7i-l3ie.js.map