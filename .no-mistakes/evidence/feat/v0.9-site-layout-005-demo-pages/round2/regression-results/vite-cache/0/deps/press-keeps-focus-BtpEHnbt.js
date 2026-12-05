import { n as idPart, r as openAttrs } from "./attrs-CvYLpGET.js";
import { a as deriveFromOptions } from "./primitive-JJVGzFyN.js";
import { E as sameValue, U as warn } from "./part-hGjkjwsP.js";
import { t as isBrowser } from "./env-j5_44IuU.js";
import { t as animateIn } from "./presence-FZc5ckqM.js";
import { n as keyWhileBound } from "./bound-keys-Q_8AC9rG.js";
import { a as bindValueInput, d as hiddenInputStyle, g as nameFromLabels, h as labelsOf, p as isDisabled, r as bindInternals, x as valueMissingMessage } from "./form-Bamgn5O7.js";
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/lists/listbox-value.js
var listFormats = /* @__PURE__ */ new Map();
function formatLabels(labels, { maxLabels, getMoreLabel } = {}, locale = "en-US") {
	if (maxLabels === void 0) return labels.join(", ");
	const shown = labels.length > maxLabels ? [...labels.slice(0, maxLabels), (getMoreLabel ?? ((count) => `${count} more`))(labels.length - maxLabels)] : labels;
	if (typeof Intl.ListFormat !== "function") return shown.join(", ");
	const joined = getMoreLabel ? locale : "en-US";
	let format = listFormats.get(joined);
	if (!format) listFormats.set(joined, format = new Intl.ListFormat(joined, { type: "conjunction" }));
	return format.format(shown);
}
function listOf(value) {
	return Array.isArray(value) ? value : value === null || value === void 0 ? [] : [value];
}
var holds = (memo, value) => Array.isArray(value) ? sameValue(memo.values, value) : memo.value === value;
function createValueSelection(config) {
	const { store, options, listbox, toKey, onDestroy } = config;
	let keysMemo;
	let labelsQueued = false;
	let learned = false;
	let lastLabels = [];
	let restoring;
	let stopWaiting;
	let filling = false;
	onDestroy(stopRestoring);
	deriveFromOptions({ store }, ["value", "initial"], (synced, state, next) => {
		if (synced.multiple === void 0 || synced.multiple === state.multiple) return;
		const shaped = (value) => synced.multiple ? listOf(value) : Array.isArray(value) ? value[0] ?? null : value;
		return {
			initial: shaped(state.initial),
			...next.value === void 0 && { value: shaped(state.value) }
		};
	});
	function memoFor(value) {
		const given = options();
		const { itemToValue } = given;
		const waiting = restoring?.value === value ? restoring : void 0;
		const memo = keysMemo?.restoring === waiting ? keysMemo : void 0;
		if (memo && memo.value === value && memo.options === given) return memo;
		if (memo && memo.itemToValue === itemToValue && holds(memo, value)) {
			memo.value = value;
			memo.options = given;
			return memo;
		}
		const values2 = [...listOf(value)];
		const keys2 = values2.map((item, index) => waiting?.keys.get(index) ?? toKey(item));
		return keysMemo = {
			value,
			options: given,
			itemToValue,
			values: values2,
			keys: keys2,
			set: new Set(keys2),
			restoring: waiting
		};
	}
	function stopRestoring() {
		stopWaiting?.();
		stopWaiting = restoring = void 0;
	}
	function fillArrived() {
		const current = restoring;
		if (!current) return;
		if (store.get().value !== current.value) return stopRestoring();
		const values2 = [...listOf(current.value)];
		const keys2 = new Map(current.keys);
		for (const [index, key] of current.keys) {
			const value2 = listbox.valueOf(key);
			if (value2 === void 0) continue;
			values2[index] = value2;
			keys2.delete(index);
		}
		if (keys2.size === current.keys.size) return;
		const value = Array.isArray(current.value) ? values2 : values2[0];
		if (keys2.size) restoring = {
			value,
			keys: keys2
		};
		else stopRestoring();
		filling = true;
		try {
			store.set({ value });
		} finally {
			filling = false;
		}
	}
	const values = () => memoFor(store.get().value).values;
	const keys = () => memoFor(store.get().value).keys;
	function isSelected(key, itemValue) {
		const equal = options().isItemEqualToValue;
		if (equal && itemValue !== void 0) return values().some((value) => equal(itemValue, value));
		return memoFor(store.get().value).set.has(key);
	}
	function labelOf(value) {
		const itemToLabel = options().itemToLabel;
		if (itemToLabel) return itemToLabel(value);
		const label = listbox.labelOf(toKey(value));
		if (label !== void 0) return label;
		return typeof value === "string" ? value : toKey(value);
	}
	function queueLabels() {
		if (labelsQueued) return;
		labelsQueued = true;
		queueMicrotask(() => {
			labelsQueued = false;
			store.set({ labels: listbox.labelsVersion() });
		});
	}
	const unlabeled = () => keys().filter((key) => listbox.labelOf(key) === void 0);
	return {
		values,
		keys,
		keysOf: (value) => memoFor(value).keys,
		isSelected,
		labelOf,
		labels() {
			const next = values().map(labelOf);
			if (next.length !== lastLabels.length || next.some((label, index) => label !== lastLabels[index])) lastLabels = next;
			return lastLabels;
		},
		queueLabels,
		learn(find) {
			if (options().itemToLabel) return false;
			const unmounted = new Set(keys().filter((key) => !listbox.element(key)));
			if (!unmounted.size) return false;
			const version = listbox.labelsVersion();
			for (const { value, label } of find(unmounted)) listbox.remember(toKey(value), label, value);
			const changed = listbox.labelsVersion() !== version;
			if (changed && learned) queueLabels();
			learned = true;
			return changed;
		},
		needsItems: (hasValueIcon) => unlabeled().length > 0 || hasValueIcon && keys().length > 0,
		toggled(key, itemValue) {
			if (!isSelected(key, itemValue)) return [...values(), itemValue];
			return values().filter((value) => toKey(value) !== key);
		},
		without: (key) => values().filter((value) => toKey(value) !== key),
		empty: () => store.get().multiple ? [] : null,
		restore(saved, write) {
			stopRestoring();
			let keys2 = [];
			try {
				const parsed = JSON.parse(saved);
				if (Array.isArray(parsed)) keys2 = parsed;
			} catch {}
			const { multiple } = store.get();
			if (!multiple) keys2 = keys2.slice(0, 1);
			const waiting = /* @__PURE__ */ new Map();
			const found = keys2.map((key, index) => {
				const value2 = listbox.valueOf(key);
				if (value2 === void 0) waiting.set(index, key);
				return value2 ?? key;
			});
			const value = multiple ? found : found[0] ?? null;
			if (!waiting.size) return write(value);
			const request = {
				value,
				keys: waiting
			};
			restoring = request;
			write(value);
			if (restoring !== request) return;
			const held = store.get().value;
			if (!sameValue(held, value)) return stopRestoring();
			restoring = {
				value: held,
				keys: waiting
			};
			stopWaiting = store.subscribe(fillArrived);
		},
		stopRestoring,
		isFilling: () => filling
	};
}
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/lists/listbox-parts.js
var noItems = [];
var listStepKeys = [
	"ArrowDown",
	"ArrowUp",
	"PageDown",
	"PageUp",
	"ctrl+n",
	"ctrl+p"
];
var isLocked = (state) => isDisabled(state) || state.readOnly;
var formAttrs = (state) => ({
	"data-disabled": isDisabled(state) ? "" : void 0,
	"data-readonly": state.readOnly ? "" : void 0,
	"data-required": state.required ? "" : void 0
});
function stashContent(el, shown, subscribe) {
	const stash = el.ownerDocument.createDocumentFragment();
	const write = () => {
		if (shown() && stash.childNodes.length) el.append(stash);
		else if (!shown() && el.childNodes.length) stash.append(...Array.from(el.childNodes));
	};
	write();
	const unsubscribe = subscribe(write);
	return () => {
		unsubscribe();
		if (stash.childNodes.length) el.append(stash);
	};
}
function warnIfUnnamed(el, message, from, named = () => false) {
	if (!isBrowser) return;
	setTimeout(() => {
		if (!el.isConnected || named() || el.getAttribute("aria-labelledby") || el.getAttribute("aria-label") || labelsOf(el).length) return;
		warn(message, from);
	}, 300);
}
function positionAttrs(index, listbox) {
	if (index === void 0) return {};
	return {
		"aria-posinset": String(index + 1),
		"aria-setsize": String(listbox.entries().length)
	};
}
function registerItem(el, { api, key, props }) {
	return api.internal.listbox.register(key, el, () => {
		const latest = api.internal.itemProps(key) ?? props;
		return {
			value: latest.value,
			label: latest.label,
			keywords: latest.keywords,
			disabled: latest.disabled,
			group: latest.group,
			index: latest.index
		};
	});
}
function bindItem(el, { api, key, props }) {
	const unregister = registerItem(el, {
		api,
		key,
		props
	});
	if (api.internal.selection.isSelected(key, props.value)) api.internal.selection.queueLabels();
	return unregister;
}
function optionGroupPart() {
	return {
		props: { id: "id" },
		role: "group",
		attrs: (state, { id, key, api }) => ({
			"aria-labelledby": groupLabelledBy(state, id, key),
			hidden: api.internal.listbox.groupMatches(key) ? void 0 : ""
		})
	};
}
var groupLabelledBy = (state, id, group) => state.groupLabels.includes(group) ? `${id}-group-${idPart(group)}` : void 0;
function optionSeparatorPart() {
	return {
		role: "none",
		attrs: (state, { api }) => ({
			"aria-hidden": "true",
			hidden: api.internal.filterQuery() && !state.items ? "" : void 0
		})
	};
}
function emptyPart() {
	const isEmpty = (state, api) => api.internal.isEmpty(state);
	return {
		props: { stash: "boolean" },
		state: (state, { api }) => ({
			loading: state.status === "loading",
			empty: isEmpty(state, api),
			query: state.query
		}),
		role: "status",
		attrs: (state, { api }) => ({
			"aria-live": "polite",
			"aria-atomic": "true",
			"data-empty": isEmpty(state, api) ? "" : void 0,
			"data-loading": state.status === "loading" ? "" : void 0
		}),
		bind(el, { api, store, props }) {
			if (props.stash) return stashContent(el, () => isEmpty(store.get(), api), store.subscribe);
		}
	};
}
function statusPart() {
	return {
		state: (state, { api }) => ({
			status: state.status,
			loading: state.status === "loading",
			count: api.internal.itemCount()
		}),
		role: "status",
		attrs: (state) => ({
			"aria-live": "polite",
			"aria-atomic": "true",
			"data-loading": state.status === "loading" ? "" : void 0
		})
	};
}
function rootPart({ focusOnSelfClick }) {
	return {
		attrs: (state) => ({
			...formAttrs(state),
			...openAttrs(state.open)
		}),
		bind: (el, context) => bindFormRoot(el, context, { focusOnSelfClick })
	};
}
function bindFormRoot(el, { api, store }, { focusOnSelfClick }) {
	const { selection } = api.internal;
	const unbind = bindInternals(el, {
		value: () => {
			const keys = selection.keys();
			return store.get().multiple ? keys : keys[0] ?? null;
		},
		name: () => store.get().name,
		state: () => JSON.stringify(selection.keys()),
		restore: api.internal.restore,
		valueMissing: () => store.get().required && selection.keys().length === 0,
		message: () => valueMissingMessage("select"),
		anchor: api.internal.controlElement,
		focus: api.focus,
		reset: api.internal.reset,
		disabled: api.internal.setFormDisabled,
		subscribe: store.subscribe
	});
	let unname = () => {};
	queueMicrotask(() => {
		const control = api.internal.controlElement();
		if (control) unname = nameFromLabels(el, control);
	});
	const onClick = (event) => {
		if (event.target === el) api.focus();
	};
	if (focusOnSelfClick) el.addEventListener("click", onClick);
	return () => {
		unbind();
		unname();
		el.removeEventListener("click", onClick);
	};
}
function hiddenInputPart(slot) {
	return {
		attrs: (state, { id, api }) => {
			const keys = api.internal.selection.keysOf(state.value);
			return {
				id: `${id}-${slot}`,
				name: state.multiple ? void 0 : state.name,
				value: state.multiple ? keys.join(",") : keys[0] ?? "",
				form: state.form,
				autocomplete: state.autoComplete,
				required: state.required ? "" : void 0,
				disabled: state.disabled ? "" : void 0,
				"aria-hidden": "true",
				tabindex: "-1",
				style: hiddenInputStyle
			};
		},
		bind: (el, { api, store }) => bindValueInput(el, {
			value: () => {
				const keys = api.internal.selection.keys();
				return store.get().multiple ? keys.join(",") : keys[0] ?? "";
			},
			subscribe: store.subscribe,
			focus: api.focus,
			autofill: api.internal.autofill,
			reset: api.internal.reset,
			disabled: api.internal.setFormDisabled
		})
	};
}
function valueInputPart() {
	return {
		props: { value: "string" },
		attrs: (state, { props }) => ({
			type: "hidden",
			name: state.name,
			value: props.value,
			form: state.form,
			disabled: isDisabled(state) ? "" : void 0
		})
	};
}
function itemIndicatorPart() {
	return {
		props: {
			item: {
				kind: "string",
				from: "item.value",
				required: true
			},
			keepMounted: "boolean",
			id: "id"
		},
		present: (state, { props, api }) => !!props.keepMounted || api.internal.selection.isSelected(props.item),
		state: (state, { props, api }) => ({ selected: api.internal.selection.isSelected(props.item) }),
		attrs: (state, { props, api }) => ({
			"aria-hidden": "true",
			"data-selected": api.internal.selection.isSelected(props.item) ? "" : void 0
		}),
		bind: (el, { api, props }) => api.internal.selection.isSelected(props.item) ? animateIn(el) : void 0
	};
}
function groupLabelPart() {
	return {
		props: {
			id: {
				kind: "string",
				from: "group.id",
				required: true
			},
			group: {
				kind: "string",
				from: "group.id",
				required: true
			}
		},
		attrs: (state, { id, props }) => ({ id: `${id}-group-${idPart(props.group)}` }),
		bind: (el, { store, props }) => keyWhileBound(store, "groupLabels", props.group)
	};
}
function arrowPart() {
	return {
		state: (state) => ({ open: state.open }),
		attrs: (state) => ({
			"aria-hidden": "true",
			...openAttrs(state.open)
		}),
		bind(_, { api }) {
			api.internal.popup.checkPlacement();
		}
	};
}
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/focus/press-keeps-focus.js
var fields = "input, textarea, select, [contenteditable]:not([contenteditable=\"false\"])";
function holdFocus(event, { el }) {
	const field = event.target.closest(fields);
	if (field && !field.contains(el ?? null)) return;
	event.preventDefault();
}
var pressKeepsFocus = {
	pointerdown: holdFocus,
	mousedown: holdFocus
};
//#endregion
export { listOf as C, formatLabels as S, rootPart as _, emptyPart as a, warnIfUnnamed as b, hiddenInputPart as c, listStepKeys as d, noItems as f, registerItem as g, positionAttrs as h, bindItem as i, isLocked as l, optionSeparatorPart as m, pressKeepsFocus as n, formAttrs as o, optionGroupPart as p, arrowPart as r, groupLabelPart as s, holdFocus as t, itemIndicatorPart as u, statusPart as v, createValueSelection as x, valueInputPart as y };

//# sourceMappingURL=press-keeps-focus-BtpEHnbt.js.map