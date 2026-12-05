import { t as require_jsx_runtime } from "./jsx-runtime-BvRwSEMA.js";
import { t as checkedAttrs } from "./attrs-CvYLpGET.js";
import { a as textOf } from "./typeahead-DsmDQDRM.js";
import { r as optionId, t as SELECT_ALL } from "./listbox-keys-ByFPdIm1.js";
import { r as live } from "./live-xs5RnzQz.js";
import { n as pressKeepsFocus } from "./press-keeps-focus-BtpEHnbt.js";
import { a as readIn, c as slotIn, f as usePart } from "./use-primitive-ByaYthYR.js";
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/lists/listbox-select-all.js
var groupOf = (key) => key === "\0select-all" ? void 0 : key.slice(SELECT_ALL.length + 1);
function coverage({ listbox, selection, limit }, key) {
	const keys = listbox.selectable(groupOf(key));
	let selected = 0;
	for (const item of keys) if (selection.isSelected(item)) selected++;
	const max = limit?.();
	const fits = max === void 0 || selection.keys().length + keys.length - selected <= max;
	return {
		keys,
		selected,
		fits
	};
}
function selectAllState(api, key, highlighted) {
	const { keys, selected, fits } = coverage(api.internal, key);
	const checked = keys.length > 0 && selected === keys.length;
	return {
		checked,
		indeterminate: selected > 0 && !checked,
		highlighted: highlighted === key,
		disabled: !keys.length || !checked && !fits
	};
}
function toggledAll(api, key) {
	const { listbox, selection } = api.internal;
	const { keys, selected, fits } = coverage(api.internal, key);
	if (!keys.length) return;
	if (selected === keys.length) {
		const removed = new Set(keys);
		return selection.values().filter((value) => !removed.has(selection.keysOf([value])[0]));
	}
	if (!fits) return;
	const added = keys.filter((item) => !selection.isSelected(item));
	for (const item of added) {
		const entry = listbox.find(item);
		if (entry) listbox.remember(item, entry.label, entry.value);
	}
	return [...selection.values(), ...added.map((item) => listbox.valueOf(item))];
}
function selectAllFeature({ focus }) {
	return {
		slots: { "select-all": selectAllPart({ focus }) },
		extend(api) {
			api.internal.hooks.choose = (key, event) => {
				const value = toggledAll(api, key);
				if (value) api.internal.changeValue(value, {
					reason: "item-press",
					event
				});
			};
		}
	};
}
function selectAllPart({ focus }) {
	return {
		present: (state) => state.multiple,
		state: (state, { api, key }) => selectAllState(api, key, state.highlighted),
		role: "option",
		focus,
		attrs: (state, { id, api, key }) => {
			const { checked, indeterminate, disabled } = selectAllState(api, key, state.highlighted);
			return {
				id: optionId(id, key),
				tabindex: focus === "roving" || state.focusInList ? "-1" : void 0,
				"aria-selected": String(checked),
				"aria-checked": checked ? "true" : indeterminate ? "mixed" : "false",
				"aria-disabled": disabled ? "true" : void 0,
				"data-disabled": disabled ? "" : void 0,
				...checkedAttrs(indeterminate ? "indeterminate" : checked)
			};
		},
		live: live((state, { key }) => ({ "data-highlighted": state.highlighted === key ? "" : void 0 })),
		on: {
			...pressKeepsFocus,
			pointermove: (event, { api, key }) => api.internal.hover(key, event)
		},
		press: ({ api, key }, event) => api.internal.choose(key, event),
		bind: (el, { api, key }) => api.internal.listbox.register(key, el, () => ({
			value: key,
			label: textOf(el),
			pinned: true
		}))
	};
}
//#endregion
//#region node_modules/.pnpm/@ui-sdk+react@0.1.0-beta.17_@types+react@19.3.0_@ui-sdk+core@0.1.0-beta.17_react-dom@19.2.3_react@19.2.3__react@19.2.3/node_modules/@ui-sdk/react/dist/form-inputs.js
var import_jsx_runtime = require_jsx_runtime();
function FormInputs({ handle }) {
	const inputs = ({ value, ...input }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
		...input,
		defaultValue: value
	}), handle.state.multiple && readIn(handle, () => handle.api.internal.serialized()).map((key) => {
		const { value: value2, ...hidden } = slotIn(handle, "value-input", {
			id: key,
			value: key
		});
		return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
			...hidden,
			defaultValue: value2
		}, key);
	})] });
	return usePart(handle, "form-input", {}, { render: inputs }, "textarea");
}
//#endregion
export { selectAllFeature as n, FormInputs as t };

//# sourceMappingURL=form-inputs-BZlFrWiS.js.map