"use client";
import { r as __toESM } from "./chunk-BoAXSpZd.js";
import { t as require_react } from "./react.js";
import { t as require_jsx_runtime } from "./jsx-runtime-BvRwSEMA.js";
import { n as idPart, r as openAttrs } from "./attrs-CvYLpGET.js";
import { a as deriveFromOptions, i as watchers, m as createDetails, s as createController, t as definePrimitive } from "./primitive-JJVGzFyN.js";
import { k as afterBind, x as selects } from "./part-hGjkjwsP.js";
import { n as on, t as isComposing } from "./events-BafrhMsG.js";
import { r as isRTL } from "./env-j5_44IuU.js";
import { f as trackModality, l as restoreFocus, n as createChange, s as modalityOf, t as changeSource } from "./input-source-D3YsUL8V.js";
import { n as log } from "./change-zA2AoK4W.js";
import { n as localeOf, t as bindPageLocale } from "./locale-DscsmXUk.js";
import { i as normalize } from "./typeahead-DsmDQDRM.js";
import { a as highlightedValue, i as highlightFromCode, n as filterAttribute, o as itemKey, r as flattenData, t as createFilteredListbox } from "./listbox-KzQnSytA.js";
import { l as isApple } from "./platform-FRsfSue4.js";
import { n as listStep, t as listKeyDown } from "./listbox-keyboard-C2d9vx21.js";
import { i as selectAllKey, n as isSelectAll, r as optionId } from "./listbox-keys-ByFPdIm1.js";
import { t as announce } from "./announce-XPcak99P.js";
import { t as elements } from "./elements-CcYtK3K_.js";
import { t as createPopup } from "./create-popup-DI1kKczN.js";
import { n as direct, r as live } from "./live-xs5RnzQz.js";
import { o as openerOf, r as deriveOpen } from "./popup-CnUmCOqH.js";
import { n as isPromise, t as announcePending } from "./action-BK1QcUXY.js";
import { t as flagWhileBound } from "./bound-keys-Q_8AC9rG.js";
import { T as keepsValueOnReset, b as takeTypedText, c as dispatchChange, p as isDisabled, u as formInternals } from "./form-Bamgn5O7.js";
import { C as listOf, S as formatLabels, _ as rootPart, a as emptyPart, c as hiddenInputPart, d as listStepKeys, f as noItems, h as positionAttrs, i as bindItem, l as isLocked, m as optionSeparatorPart, n as pressKeepsFocus, o as formAttrs, p as optionGroupPart, r as arrowPart, s as groupLabelPart, u as itemIndicatorPart, v as statusPart, x as createValueSelection, y as valueInputPart } from "./press-keeps-focus-BtpEHnbt.js";
import { a as describeList, c as opensIntoList, d as bindFieldName, i as createLoadMore, l as keepListing, n as textToMark, o as itemTextPart, r as announceResults, s as matchMode, t as markSegments, u as noListing } from "./list-text-CUPRETn1.js";
import { l as bindSheetInput, n as comboboxPreset } from "./popup-presets-DXJG_Jn7.js";
import { i as rememberIcon, n as itemIconsFeature, r as optionIcon } from "./item-icon-Dq-tr85T.js";
import { a as listId, i as listContentPart, o as listPart, r as inputState, t as ListItems } from "./list-items-D7i-l3ie.js";
import { n as selectAllFeature, t as FormInputs } from "./form-inputs-BZlFrWiS.js";
import { d as useNearest, f as usePart, l as useAround, n as createParts, p as usePrimitive, t as HandleScope, u as useHandle } from "./use-primitive-ByaYthYR.js";
import { t as useControllerEntry } from "./controller-target-CkxnO51W.js";
import { a as sheetHeader, c as usePopupContainer, i as renderPopup, n as SheetHeaderContext, o as sheetViewport, r as inSheetHeader, s as useOwnContainer } from "./popup-B9--O7Gu.js";
import { n as pointerModalAttribute } from "./modal-attribute-CA5lRzFv.js";
import { a as usePlaceContent, i as notLabel, n as hasChild, o as usePlacedContent, r as learnLabels, t as Placed } from "./children-DN9c3ioa.js";
import { i as useFieldControl, n as controlRender } from "./field-context-D3Lk3APG.js";
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/components/combobox/combobox-chips.js
function chipsThatFit({ available, gap, widths, overflow, reserve }) {
	const fit = (count, used2, extra) => (count ? used2 + gap : 0) + extra + reserve <= available;
	const unknown = widths.indexOf(void 0);
	const measured = unknown === -1 ? widths.length : unknown;
	let used = 0;
	let fits = 0;
	for (let index = 0; index < measured; index++) {
		used += (index ? gap : 0) + widths[index];
		if (fits === index && fit(index + 1, used, overflow + gap)) fits = index + 1;
	}
	if (unknown === -1) return fit(widths.length, used, 0) ? widths.length : fits;
	return fits === measured ? measured + 1 : fits;
}
function bindChipsOverflow(container, { chips, overflow, input, report, subscribe }) {
	if (typeof ResizeObserver === "undefined") return () => {};
	const widths = /* @__PURE__ */ new WeakMap();
	const observed = /* @__PURE__ */ new Set();
	let available = 0;
	let frame = 0;
	const schedule = () => {
		if (!frame) frame = requestAnimationFrame(decide);
	};
	const observer = new ResizeObserver((entries) => {
		for (const entry of entries) {
			const box = entry.borderBoxSize?.[0];
			if (entry.target === container) {
				available = entry.contentBoxSize?.[0]?.inlineSize ?? entry.contentRect.width;
				continue;
			}
			const width = box?.inlineSize ?? entry.contentRect.width;
			if (width > 0) widths.set(entry.target, width);
		}
		schedule();
	});
	function observe() {
		const current = /* @__PURE__ */ new Set([
			container,
			overflow,
			...chips()
		]);
		for (const el of current) if (!observed.has(el)) observer.observe(el, { box: "border-box" });
		for (const el of observed) if (!current.has(el)) observer.unobserve(el);
		observed.clear();
		for (const el of current) observed.add(el);
	}
	function decide() {
		frame = 0;
		const list = chips();
		const style = getComputedStyle(container);
		const field = input();
		const visible = chipsThatFit({
			available,
			gap: parseFloat(style.columnGap) || 0,
			widths: list.map((el) => widths.get(el)),
			overflow: widths.get(overflow) ?? 0,
			reserve: field ? parseFloat(getComputedStyle(field).minWidth) || 0 : 0
		});
		report(visible >= list.length ? null : visible);
	}
	observe();
	let seen = chips();
	const unsubscribe = subscribe(() => {
		const next = chips();
		if (next.length === seen.length && next.every((el, index) => el === seen[index])) return;
		seen = next;
		observe();
		schedule();
	});
	return () => {
		unsubscribe();
		observer.disconnect();
		cancelAnimationFrame(frame);
	};
}
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/components/combobox/combobox-keyboard.js
function createComboboxKeyboard({ store, listbox, selection, show, hide, choose, create, remove, itemLabelled, commitCustom, hasCreate, allowCustomValue, chips, inputElement, focusInput, highlightOnOpen }) {
	function onInputKeyDown(event) {
		const { open } = store.get();
		const input = event.target;
		if (event.altKey && event.key === "ArrowDown" && !open) {
			event.preventDefault();
			show({
				event,
				by: "keyboard"
			});
			return;
		}
		if (event.altKey && event.key === "ArrowUp") {
			event.preventDefault();
			hide({
				reason: "escape-key",
				event
			});
			return;
		}
		const step = listStep(event, { apple: isApple() });
		if (step !== void 0) return moveHighlight(event, step, open);
		switch (event.key) {
			case "Enter": {
				const { multiple, query } = store.get();
				const adds = multiple && allowCustomValue() && !!query.trim();
				if (open || adds && !isComposing(event)) onEnter(event);
				return;
			}
			case "Tab":
				if (open) hide({
					reason: "focus-out",
					event
				});
				return;
			case "Backspace":
				if (store.get().multiple && input.value === "" && input.selectionStart === 0 && selection.values().length) {
					event.preventDefault();
					remove(selection.values().at(-1), event);
				}
				return;
			case "ArrowLeft":
			case "ArrowRight": return focusLastChip(event, input);
		}
	}
	function moveHighlight(event, step, open) {
		if (open) {
			event.preventDefault();
			return listbox.move(step, event);
		}
		if (step !== 1 && step !== -1) return;
		event.preventDefault();
		highlightOnOpen(step === -1 ? "last" : "first");
		show({
			event,
			by: "keyboard"
		});
	}
	function onEnter(event) {
		const { highlighted, query, multiple, open } = store.get();
		event.preventDefault();
		if (open && highlighted !== null) {
			const el = listbox.element(highlighted);
			if (el?.matches("a[href]")) return el.click();
			return choose(highlighted, event);
		}
		const text = query.trim();
		const exact = text ? itemLabelled(text, listbox.entries()) : void 0;
		if (exact) return choose(exact.key, event);
		if (hasCreate()) return create(event);
		if (allowCustomValue() && commitCustom("input-change", event) && !multiple) hide({
			reason: "item-press",
			event
		});
	}
	function onListKeyDown(event) {
		if (!store.get().focusInList || event.target === inputElement()) return;
		listKeyDown(event, {
			listbox,
			highlighted: store.get().highlighted,
			choose,
			focusInput
		});
	}
	function focusLastChip(event, input) {
		if (!(event.key === "ArrowLeft" !== isRTL(input)) || input.selectionStart !== 0 || input.selectionEnd !== 0) return;
		const last = chips().at(-1);
		if (!last) return;
		event.preventDefault();
		last.focus();
	}
	function onChipKeyDown(event, el, value) {
		const list = chips();
		const index = list.indexOf(el);
		const input = inputElement();
		switch (event.key) {
			case "ArrowLeft":
			case "ArrowRight": {
				event.preventDefault();
				const previous = event.key === "ArrowLeft" !== isRTL(el);
				const next = list[index + (previous ? -1 : 1)];
				if (next) next.focus();
				else if (!previous) input?.focus();
				return;
			}
			case "Backspace":
			case "Delete": {
				event.preventDefault();
				const neighbour = list[index - 1] ?? list[index + 1];
				remove(value, event);
				(neighbour ?? input)?.focus();
				return;
			}
			case "Escape":
				event.preventDefault();
				input?.focus();
				return;
		}
	}
	function onTriggerKeyDown(event) {
		if (store.get().open || event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
		event.preventDefault();
		highlightOnOpen(event.key === "ArrowUp" ? "last" : "first");
		show({
			event,
			by: "keyboard"
		});
	}
	return {
		onInputKeyDown,
		onListKeyDown,
		onChipKeyDown,
		onTriggerKeyDown
	};
}
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/components/combobox/combobox-api.js
var CREATE = "\0create";
var controlSlots = [
	"input",
	"chips",
	"trigger",
	"clear",
	"label"
];
function initialQuery(options, value, rendered) {
	const first = listOf(value)[0];
	if (first === void 0 || options.multiple) return "";
	const toKey = (item) => itemKey(item, options.itemToValue);
	const key = toKey(first);
	return options.itemToLabel?.(first) ?? (options.items && flattenData(options.items, toKey).find((entry) => entry.key === key)?.label) ?? rendered?.(key) ?? (typeof first === "string" ? first : key);
}
function initialComboboxState(options) {
	const empty = () => options.multiple ? [] : null;
	const value = options.value !== void 0 ? options.value : options.defaultValue ?? empty();
	return {
		open: options.defaultOpen ?? false,
		mounted: options.open ?? options.defaultOpen ?? false,
		value,
		initial: options.defaultValue ?? empty(),
		highlighted: null,
		trigger: null,
		query: options.query ?? options.defaultQuery ?? initialQuery(options, value),
		dirty: false,
		status: options.status ?? "idle",
		listed: false,
		labeled: false,
		fieldName: null,
		inlineInput: false,
		multiple: !!options.multiple,
		maxSelected: options.maxSelected,
		disabled: !!options.disabled,
		readOnly: !!options.readOnly,
		required: !!options.required,
		name: options.name,
		form: options.form,
		formDisabled: false,
		items: options.items,
		pending: false,
		error: void 0,
		labels: 0,
		icons: 0,
		pageLocale: null,
		mounts: 0,
		settled: false,
		presentation: "popover",
		prepared: false,
		focusInList: false,
		groupLabels: [],
		visibleChips: null,
		listing: noListing,
		payload: void 0,
		titled: false,
		described: false,
		modal: false
	};
}
function syncComboboxState(options) {
	return {
		multiple: !!options.multiple,
		maxSelected: options.maxSelected,
		disabled: !!options.disabled,
		readOnly: !!options.readOnly,
		required: !!options.required,
		name: options.name,
		form: options.form,
		status: options.status ?? "idle",
		items: options.items,
		...options.defaultValue === void 0 ? {} : { initial: options.defaultValue },
		...options.open === void 0 ? {} : { open: options.open },
		...options.value === void 0 ? {} : { value: options.value },
		...options.query === void 0 ? {} : { query: options.query }
	};
}
function announceRemoved(label, announcement) {
	const message = (announcement ?? describeList)({
		type: "removed",
		label
	});
	if (message) announce(message);
}
function comboboxApiBody(context) {
	const { id, store, options, element } = context;
	announcePending(context, () => store.get().pending);
	deriveOpen(context, ["highlighted", "focusInList"], (open) => open ? void 0 : {
		highlighted: null,
		focusInList: false
	});
	deriveFromOptions(context, ["query"], (synced, state, next) => {
		if (state.dirty || next.multiple || next.query !== void 0 || committing) return;
		if ("value" in synced && synced.value !== state.value) {
			const label = initialQuery(next, synced.value, listbox.labelOf);
			if (label === state.query) return;
			shownQuery = {
				from: state.query,
				to: label
			};
			return { query: label };
		}
		if (synced.items === state.items) return;
		const first = listOf(state.value)[0];
		if (first === void 0 || state.query !== itemKey(first, next.itemToValue)) return;
		return { query: initialQuery(next, first) };
	});
	const change = createChange(context);
	let mountsQueued = false;
	let openedBy = "imperative";
	let committing = false;
	let pendingHighlight = null;
	let placed = null;
	let settling = false;
	let shownQuery = null;
	let session = 0;
	let clearedValue = null;
	const toKey = (value) => itemKey(value, options().itemToValue);
	const inputElement = () => element("input");
	const anchorElement = () => element("chips") ?? element("input");
	const contentElement = () => popup.element() ?? element("content");
	const editable = () => {
		const state = store.get();
		return !isDisabled(state) && !state.readOnly;
	};
	const maxReached = () => {
		const { multiple, maxSelected } = store.get();
		return multiple && maxSelected !== void 0 && selection.values().length >= maxSelected;
	};
	const filterQuery = () => {
		const { query, dirty, multiple } = store.get();
		return multiple || dirty ? query : "";
	};
	const loadMore = createLoadMore({
		count: () => listbox.count(),
		status: () => store.get().status,
		onLoadMore: () => options().onLoadMore
	});
	const listbox = createFilteredListbox({
		store,
		focus: () => store.get().focusInList ? "real" : "virtual",
		items: () => store.get().items,
		emptyItems: () => options().emptyItems,
		showEmpty: () => !store.get().query.trim(),
		toKey,
		filter: () => options().filter ?? "contains",
		rank: () => typeof options().filter === "function",
		query: filterQuery,
		loop: () => options().loop ?? true,
		skipDisabled: true,
		active: () => store.get().open,
		blocked: (entry) => !entry.pinned && maxReached() && !selection.isSelected(entry.key, entry.value),
		onHighlight: (key, index, event) => options().onHighlight?.(key === null || key.startsWith("\0") ? null : listbox.valueOf(key) ?? null, {
			index,
			event
		}),
		onLastReached: loadMore.reached,
		container: () => element("list") ?? contentElement(),
		scrollRoot: contentElement,
		onRegister() {
			if (mountsQueued) return;
			mountsQueued = true;
			afterBind(() => {
				mountsQueued = false;
				store.set({ mounts: store.get().mounts + 1 });
			});
		}
	});
	const selection = createValueSelection({
		store,
		options,
		listbox,
		toKey,
		onDestroy: context.onDestroy
	});
	keepListing(store, listbox, {
		entry: (key, value) => selection.isSelected(key, value) ? "s" : maxReached() ? "f" : "",
		inputs: () => [
			store.get().value,
			store.get().multiple,
			store.get().maxSelected
		]
	});
	const hooks = {};
	function ownsElement(target) {
		return controlSlots.some((slot) => elements(context, slot).some(({ el }) => el.contains(target)));
	}
	const kit = createPopup(context, {
		preset: comboboxPreset,
		rules: () => ({
			trigger: anchorElement,
			returnFocus: false,
			contains: (target) => ownsElement(target),
			onOpenChange(open, closed) {
				if (open) return;
				session++;
				pendingHighlight = placed = null;
				store.set({
					highlighted: null,
					focusInList: false
				});
				if (closed) revertQuery(closed.reason);
			},
			onShow() {
				const el = element("content");
				if (el) return trackModality(el, modalityOf(openedBy), () => [inputElement()]);
			},
			open({ event, by }, open) {
				if (!editable()) return;
				openedBy = by === "touch" && presentation.resolve() !== "sheet" ? "pointer" : by ?? "imperative";
				store.set({ focusInList: opensIntoList(event) && event?.target !== inputElement() });
				open(openedBy);
			},
			close(_, close) {
				const inList = store.get().focusInList && !!contentElement()?.contains(document.activeElement);
				close();
				const input = inputElement();
				if (inList && input && !store.get().open) restoreFocus(input);
			}
		})
	});
	const { control, popup } = kit.internal;
	const presentation = kit.internal.presentation;
	const { show, hide } = control;
	function setQuery(query, { reason = "imperative", event, dirty = false } = {}) {
		store.set({ dirty });
		return change("query", query, {
			reason,
			event
		});
	}
	function reportQuery({ from, to }) {
		const details = createDetails({ reason: "imperative" }, changeSource("imperative"));
		log(context, "query", to, details);
		options().onQueryChange?.(to, details);
		watchers.change?.(id, "query", to, details, from);
	}
	function commit(value, reason, event) {
		committing = true;
		try {
			return setValue(value, {
				reason,
				event
			});
		} finally {
			committing = false;
		}
	}
	function selectedLabel() {
		const value = selection.values()[0];
		return value === void 0 ? "" : selection.labelOf(value);
	}
	function commitCustom(reason, event) {
		const query = store.get().query.trim();
		if (!query) return false;
		listbox.remember(toKey(query), query, query);
		if (store.get().multiple) {
			if (!selection.isSelected(toKey(query), query) && !maxReached()) setValue([...selection.values(), query], {
				reason: "input-change",
				event
			});
			if (!options().keepQuery) setQuery("", {
				reason,
				event
			});
			return true;
		}
		if (commit(query, "input-change", event)) store.set({ dirty: false });
		else setQuery(selectedLabel(), {
			reason,
			event
		});
		return true;
	}
	function revertQuery(reason) {
		const cleared = clearedValue;
		clearedValue = null;
		const { dirty, multiple } = store.get();
		if (!multiple && dirty && options().allowCustomValue && commitCustom(reason)) return;
		if (multiple) {
			if (!options().keepQuery && store.get().query) setQuery("", { reason });
			return;
		}
		if (!dirty) return;
		if (cleared && reason === "escape-key" && !selection.values().length) commit(cleared.value, "escape-key");
		setQuery(selectedLabel(), { reason });
	}
	const formElement = () => {
		const root = element("root");
		if (formInternals(root)) return root;
		return element("form-input");
	};
	function setValue(value, { reason = "imperative", event } = {}) {
		const state = store.get();
		if (reason !== "reset" && (isDisabled(state) || state.readOnly)) return false;
		selection.stopRestoring();
		const done = change("value", value, {
			reason,
			event
		});
		if (done && reason !== "reset" && reason !== "restore") dispatchChange(formElement());
		return done;
	}
	function autoTarget() {
		const mode = options().autoHighlight;
		const list = listbox.entries().filter((entry) => !isSelectAll(entry.key) && !entry.disabled);
		const items = list.filter((entry) => !entry.pinned);
		if (filterQuery()) return mode ? (items[0] ?? list[0])?.key ?? null : void 0;
		if (mode !== "always" && mode !== "selected") return;
		const selected = items.find((entry) => selection.isSelected(entry.key, entry.value));
		if (mode === "selected") return selected?.key;
		return (selected ?? items[0])?.key ?? null;
	}
	function settleHighlight(fresh = true) {
		const current = store.get().highlighted;
		const kept = current !== null && listbox.entries().some((entry) => entry.key === current);
		const target = autoTarget();
		const follows = target !== void 0 && (fresh || !kept || current === placed);
		const next = follows ? target : kept ? current : null;
		settling = true;
		try {
			if (next !== current) listbox.highlight(next);
		} finally {
			settling = false;
		}
		if (follows) placed = target;
	}
	function choose(key, event) {
		if (key === "\0create") return create(event);
		if (isSelectAll(key)) {
			if (editable()) hooks.choose?.(key, event);
			return;
		}
		const entry = listbox.find(key);
		const state = store.get();
		if (!entry || listbox.disabled(entry) || !editable()) return;
		listbox.remember(key, entry.label, entry.value);
		if (state.multiple) {
			if (!setValue(selection.toggled(key, entry.value), {
				reason: "item-press",
				event
			})) return;
			if (!options().keepQuery && state.query) setQuery("", {
				reason: "item-press",
				event
			});
			else store.set({ dirty: false });
			return;
		}
		setQuery(commit(entry.value, "item-press", event) ? entry.label : selectedLabel(), {
			reason: "item-press",
			event
		});
		hide({
			reason: "item-press",
			event
		});
	}
	function remove(value, event) {
		if (!editable()) return;
		if (setValue(selection.without(toKey(value)), {
			reason: "remove-press",
			event
		})) announceRemoved(selection.labelOf(value), options().announcement);
	}
	function itemLabelled(query, candidates) {
		const needle = normalize(query);
		return candidates.find((entry) => !entry.pinned && normalize(entry.label) === needle);
	}
	function createProps() {
		return elements(context, "create")[0]?.props ?? context.props("create") ?? {};
	}
	function createShown(state, props) {
		const query = state.query.trim();
		if (isDisabled(state) || state.readOnly) return false;
		if (query.length < Math.max(1, props.minLength ?? 1)) return false;
		if (!state.multiple && !state.dirty) return false;
		return !itemLabelled(query, listbox.dataItems() ?? listbox.entries());
	}
	function create(event) {
		const state = store.get();
		if (state.pending) return;
		const props = createProps();
		if (!createShown(state, props)) return;
		const started = session;
		const result = props.onCreate?.(state.query.trim());
		const done = () => {
			if (!store.get().multiple) {
				if (started === session) hide({
					reason: "item-press",
					event
				});
			} else if (!options().keepQuery && store.get().query === state.query) setQuery("", {
				reason: "item-press",
				event
			});
		};
		if (!isPromise(result)) {
			store.set({ error: void 0 });
			return done();
		}
		store.set({
			pending: true,
			error: void 0
		});
		result.then(() => {
			store.set({ pending: false });
			done();
		}, (error) => store.set({
			pending: false,
			error
		}));
	}
	function typed(text, event, focused = true) {
		const state = store.get();
		if (!editable()) return;
		const input = inputElement();
		if (!setQuery(text, {
			reason: "input-change",
			event,
			dirty: true
		}) && input && input.value !== store.get().query) input.value = store.get().query;
		const selected = selection.values()[0];
		if (!state.multiple && text === "" && selected !== void 0 && setValue(null, {
			reason: "input-change",
			event
		})) clearedValue = { value: selected };
		if (!focused) revertQuery("focus-out");
		else if (!store.get().open) {
			if (options().autoHighlight && text) pendingHighlight = "first";
			show({
				event,
				by: "keyboard",
				reason: "input-change"
			});
		}
		settleHighlight();
	}
	const keyboard = createComboboxKeyboard({
		store,
		listbox,
		selection,
		show,
		hide,
		choose,
		create,
		remove,
		itemLabelled,
		commitCustom,
		hasCreate: () => elements(context, "create").length > 0,
		focusInput: () => {
			store.set({ focusInList: false });
			inputElement()?.focus({ preventScroll: true });
		},
		allowCustomValue: () => !!options().allowCustomValue,
		chips: () => elements(context, "chip").flatMap(({ el }) => el.hidden ? [] : [el]),
		inputElement,
		highlightOnOpen: (target) => pendingHighlight = target
	});
	announceResults({
		store,
		query: filterQuery,
		count: () => listbox.count(),
		loading: () => store.get().status === "loading",
		shown: () => store.get().open,
		silent: () => elements(context, "status").length > 0,
		announcement: () => options().announcement
	});
	const api = {
		id,
		...kit,
		getValue: () => store.get().value,
		setValue: (value, { reason, event } = {}) => setValue(value, {
			reason,
			event
		}),
		clear: ({ reason = "imperative", event } = {}) => {
			if (!editable()) return false;
			const selected = listOf(store.get().value).length > 0;
			if (selected && !setValue(selection.empty(), {
				reason,
				event
			})) return false;
			clearedValue = null;
			const emptied = setQuery("", {
				reason: reason === "clear-press" ? "clear-press" : "imperative",
				event
			});
			return selected || emptied;
		},
		getQuery: () => store.get().query,
		setQuery: (query, { reason = "imperative", event } = {}) => {
			const changed = setQuery(query, {
				reason,
				event,
				dirty: true
			});
			settleHighlight();
			return changed;
		},
		getHighlighted: () => highlightedValue(listbox, store.get().highlighted),
		highlight: (value) => store.get().open && highlightFromCode(listbox, value === null ? null : toKey(value), store.get().highlighted),
		focus: () => inputElement()?.focus(),
		internal: {
			options,
			allowCustomValue: () => !!options().allowCustomValue,
			listbox,
			selection,
			hooks,
			store,
			get icons() {
				return hooks.icons;
			},
			changeValue: setValue,
			presentation,
			contentElement,
			hasValueIcon: () => context.props("value-icon") !== void 0,
			prepare: () => store.get().prepared || store.set({ prepared: true }),
			popup,
			show,
			hide,
			choose,
			remove,
			create,
			createShown: (state) => createShown(state, createProps()),
			maxReached,
			typed,
			onInput: (event) => typed(event.target.value, event),
			onInputKeyDown: keyboard.onInputKeyDown,
			onListKeyDown: keyboard.onListKeyDown,
			onChipKeyDown: keyboard.onChipKeyDown,
			onTriggerKeyDown: keyboard.onTriggerKeyDown,
			loadMore,
			limit: () => store.get().multiple ? store.get().maxSelected : void 0,
			matchQuery: filterQuery,
			matchMode: () => matchMode(options().filter ?? "contains"),
			hover(key, event) {
				if (event.pointerType === "touch" || !store.get().open || listbox.isItemDisabled(key)) return;
				if (store.get().highlighted !== key) listbox.highlight(key, { event });
			},
			chipsElement: () => element("chips"),
			chipElements: () => elements(context, "chip").map(({ el }) => el),
			setVisibleChips: (visibleChips) => store.get().visibleChips !== visibleChips && store.set({ visibleChips }),
			ownsElement,
			inputElement,
			controlElement: inputElement,
			anchorElement,
			arrowElement: () => element("arrow"),
			filterQuery,
			keyOf: toKey,
			isSelected: selection.isSelected,
			labelOf: selection.labelOf,
			labels: selection.labels,
			queueLabels: selection.queueLabels,
			learnLabels(find) {
				if (selection.learn(find)) showArrivedLabel();
			},
			serialized: selection.keys,
			initialFocus() {
				const target = pendingHighlight;
				pendingHighlight = null;
				if (!store.get().focusInList) {
					const mode = options().autoHighlight;
					if (mode === "always" || mode === "selected" && autoTarget() !== void 0) settleHighlight(false);
					else if (target === "first" && options().autoHighlight && filterQuery()) settleHighlight();
					else if (target) listbox.move(target);
					return store.get().presentation === "sheet" ? inputElement() : void 0;
				}
				const list = listbox.entries().filter((entry) => !entry.pinned && !entry.disabled);
				const item = list.find((entry) => selection.isSelected(entry.key, entry.value)) ?? list[0];
				if (!item) return contentElement();
				listbox.highlight(item.key, { focus: false });
				return listbox.element(item.key) ?? contentElement();
			},
			isEmpty: (state) => (!!state.items || state.settled) && listbox.count() === 0,
			itemCount: () => listbox.count(),
			itemProps: (key) => context.props("item", key),
			contentProps: (key) => kit.internal.contentProps(key),
			activeDescendant(state) {
				const { highlighted: highlighted2 } = state;
				if (!state.open || state.focusInList || highlighted2 === null) return;
				if (!listbox.element(highlighted2)?.isConnected) return;
				return optionId(id, highlighted2);
			},
			adoptValue: (value) => store.set({ value }),
			reset() {
				if (keepsValueOnReset(options().value, options().defaultValue)) return;
				const initial = store.get().initial;
				setValue(initial, { reason: "reset" });
				const first = listOf(initial)[0];
				setQuery(store.get().multiple || first === void 0 ? "" : selection.labelOf(first), { reason: "reset" });
			},
			setFormDisabled(formDisabled) {
				store.set({ formDisabled });
			},
			restore(saved) {
				selection.restore(saved, (value) => change("value", value, { reason: "restore" }));
			}
		}
	};
	function showArrivedLabel() {
		const { value, multiple, dirty, query } = store.get();
		const first = listOf(value)[0];
		if (multiple || dirty || first === void 0 || options().query !== void 0) return;
		const label = selection.labelOf(first);
		if (query === toKey(first) && label !== query) store.set({ query: label });
	}
	let highlighted = store.get().highlighted;
	store.subscribe(() => {
		if (store.get().highlighted === highlighted) return;
		highlighted = store.get().highlighted;
		if (!settling) placed = null;
	});
	let autoMode = options().autoHighlight;
	context.onOptions((next) => {
		if (next.autoHighlight === autoMode) return;
		autoMode = next.autoHighlight;
		queueMicrotask(() => {
			if (store.get().open) settleHighlight(false);
		});
	});
	let listed = {
		items: store.get().items,
		mounts: store.get().mounts,
		query: store.get().query
	};
	store.subscribe(() => {
		const { items, mounts, query } = store.get();
		if (items === listed.items && mounts === listed.mounts && query === listed.query) return;
		listed = {
			items,
			mounts,
			query
		};
		queueMicrotask(() => {
			if (store.get().open) settleHighlight(false);
		});
	});
	let previousValue = store.get().value;
	let previousLabels = store.get().labels;
	store.subscribe(() => {
		const { value, multiple, dirty, labels } = store.get();
		if (labels !== previousLabels) {
			previousLabels = labels;
			showArrivedLabel();
		}
		if (value === previousValue) return;
		previousValue = value;
		if (selection.needsItems(false) && !store.get().items && !options().itemToLabel && !store.get().prepared) store.set({ prepared: true });
		const shown = shownQuery;
		shownQuery = null;
		if (shown && store.get().query === shown.to) return reportQuery(shown);
		if (multiple || dirty || committing) return;
		const first = listOf(value)[0];
		const label = first === void 0 ? "" : selection.labelOf(first);
		if (store.get().query === label) return;
		if (selection.isFilling() && options().query === void 0) store.set({
			query: label,
			dirty: false
		});
		else setQuery(label, { reason: "imperative" });
	});
	return api;
}
var comboboxApi = comboboxApiBody;
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/components/combobox/combobox-parts.js
function itemState(state, key, props, api) {
	const selected = api.internal.selection.isSelected(key, props.value);
	const maxReached = !selected && api.internal.maxReached();
	return {
		highlighted: state.highlighted === key,
		selected,
		disabled: !!props.disabled || maxReached,
		maxReached
	};
}
var unreadByItems = {
	open: [],
	mounted: [],
	value: [],
	initial: [],
	trigger: [],
	query: [],
	dirty: [],
	status: [],
	listed: [],
	labeled: [],
	inlineInput: [],
	multiple: [],
	maxSelected: [],
	disabled: [],
	readOnly: [],
	required: [],
	name: [],
	form: [],
	formDisabled: [],
	items: [],
	pending: [],
	error: [],
	labels: [],
	icons: [],
	pageLocale: [],
	mounts: [],
	settled: [],
	presentation: [],
	prepared: [],
	groupLabels: [],
	fieldName: [],
	visibleChips: [],
	payload: [],
	titled: [],
	described: [],
	modal: []
};
function contentState(state, { api }) {
	return {
		open: state.open,
		presentation: state.presentation,
		multiple: state.multiple,
		status: state.status,
		items: api.internal.listbox.visibleData()?.list ?? noItems
	};
}
function collapsed(state, api, value) {
	if (state.visibleChips === null) return false;
	return api.internal.selection.keys().indexOf(api.internal.keyOf(value)) >= state.visibleChips;
}
var overflowMemo = /* @__PURE__ */ new WeakMap();
var labelClicked = /* @__PURE__ */ new WeakSet();
function overflowState(state, api) {
	const all = api.internal.selection.labels();
	const labels = state.visibleChips === null ? [] : all.slice(state.visibleChips);
	const last = overflowMemo.get(api);
	if (last?.labels.length === labels.length && last.labels.every((label, index) => label === labels[index])) return last;
	const next = {
		count: labels.length,
		labels
	};
	overflowMemo.set(api, next);
	return next;
}
var comboboxSlots = (slot) => ({
	root: slot(rootPart({ focusOnSelfClick: false })),
	label: slot({
		attrs: (state, { id }) => ({
			id: `${id}-label`,
			for: `${id}-input`,
			...formAttrs(state)
		}),
		press({ api, el }) {
			if (el instanceof HTMLLabelElement && el.control) return;
			api.focus();
		},
		bind: (el, { store }) => flagWhileBound(store, "labeled")
	}),
	input: slot({
		role: "combobox",
		focus: "native",
		keys: (state) => [
			...listStepKeys,
			"Enter",
			"Tab",
			...state.multiple ? [
				"Backspace",
				"ArrowLeft",
				"ArrowRight"
			] : []
		],
		state: inputState,
		attrs: (state, { id }) => ({
			id: `${id}-input`,
			type: "text",
			value: state.query,
			autocomplete: "off",
			autocapitalize: "none",
			spellcheck: "false",
			"aria-autocomplete": "list",
			"aria-expanded": String(state.open),
			"aria-controls": state.mounted ? listId(state, id) : void 0,
			"aria-labelledby": state.labeled ? `${id}-label` : void 0,
			"aria-required": state.required ? "true" : void 0,
			readonly: state.readOnly ? "" : void 0,
			disabled: isDisabled(state) ? "" : void 0,
			...openAttrs(state.open),
			...formAttrs(state)
		}),
		live: live((state, { api }) => ({ "aria-activedescendant": api.internal.activeDescendant(state) })),
		on: {
			input: (event, { api }) => api.internal.onInput(event),
			keydown: (event, { api }) => api.internal.onInputKeyDown(event),
			focusout(event, { api, store }) {
				const next = event.relatedTarget;
				if (!store.get().open) return;
				if (!next && store.get().presentation === "sheet") return;
				if (next && (api.internal.ownsElement(next) || api.internal.popup.element()?.contains(next))) return;
				if (!next && !document.hasFocus()) return;
				api.internal.hide({
					reason: "focus-out",
					event
				});
			}
		},
		press({ api, el, store }, event) {
			if (store.get().open || el && labelClicked.has(el)) return;
			api.internal.show({
				event,
				by: openerOf(event),
				reason: "trigger-press"
			});
		},
		bind(el, { api, id, store }) {
			bindPageLocale(el, (pageLocale) => store.set({ pageLocale }));
			bindFieldName(el, store, id);
			const { items, itemToLabel } = api.internal.options();
			if (!items && !itemToLabel) queueMicrotask(() => api.internal.selection.needsItems(api.internal.hasValueIcon()) && api.internal.prepare());
			const input = el;
			let shown;
			const write = () => {
				const { query } = store.get();
				if (query === shown) return;
				shown = query;
				if (input.value !== query) input.value = query;
			};
			takeTypedText(input, () => [store.get().query], () => api.internal.typed(input.value, void 0, input.matches(":focus")));
			write();
			const off = store.subscribe(write);
			const offInline = el.closest("[data-slot=\"combobox-content\"]") ? () => {} : flagWhileBound(store, "inlineInput");
			const offSheet = bindSheetInput(el, {
				store,
				presentation: api.internal.presentation,
				open: (event) => api.internal.show({
					event,
					by: "touch",
					reason: "trigger-press"
				})
			});
			const offLabel = on(el.ownerDocument, "click", (event) => {
				const target = event.composedPath()[0];
				if (target !== el && target.closest?.("label")?.control === el) {
					labelClicked.add(el);
					setTimeout(() => labelClicked.delete(el));
				}
			}, { capture: true });
			return () => {
				off();
				offInline();
				offSheet();
				offLabel();
			};
		}
	}),
	trigger: slot({
		state: inputState,
		attrs: (state, { id }) => ({
			type: "button",
			tabindex: state.inlineInput ? "-1" : void 0,
			"aria-expanded": String(state.open),
			"aria-controls": state.mounted ? listId(state, id) : void 0,
			disabled: isDisabled(state) ? "" : void 0,
			...openAttrs(state.open),
			...formAttrs(state)
		}),
		on: {
			...pressKeepsFocus,
			keydown: (event, { api }) => api.internal.onTriggerKeyDown(event)
		},
		bind(el, { store }) {
			bindPageLocale(el, (pageLocale) => store.set({ pageLocale }));
		},
		press({ api, store }, event) {
			api.internal.inputElement()?.focus({ preventScroll: true });
			if (store.get().open) return api.internal.hide({
				reason: "trigger-press",
				event
			});
			const by = openerOf(event);
			api.internal.show({
				event,
				by,
				reason: "trigger-press"
			});
		}
	}),
	content: slot({
		...listContentPart(),
		state: contentState
	}),
	viewport: slot({ present: (state) => state.presentation === "sheet" }),
	header: slot({ present: (state) => state.presentation === "sheet" && state.open }),
	list: slot({
		...listPart(),
		state: contentState
	}),
	item: slot({
		role: "option",
		focus: "active-descendant",
		props: {
			label: "string",
			keywords: "list",
			disabled: "boolean",
			index: "number",
			value: "key",
			group: {
				kind: "string",
				from: "group.id"
			}
		},
		selects: selects({
			highlighted: ({ key }) => [key],
			listing: ({ key }) => [key],
			...unreadByItems
		}),
		state: (state, { key, props, api }) => itemState(state, key, props, api),
		attrs: (state, { id, key, props, api }) => {
			const { selected, disabled } = itemState(state, key, props, api);
			const shown = api.internal.listbox.matches(key, props);
			return {
				id: `${id}-option-${idPart(key)}`,
				tabindex: state.focusInList ? "-1" : void 0,
				"aria-selected": String(selected),
				"aria-disabled": disabled ? "true" : void 0,
				...positionAttrs(props.index, api.internal.listbox),
				hidden: shown ? void 0 : "",
				"data-selected": selected ? "" : void 0,
				"data-disabled": disabled ? "" : void 0
			};
		},
		direct: direct(["hidden"]),
		live: live((state, { key }) => ({ "data-highlighted": state.highlighted === key ? "" : void 0 })),
		on: {
			...pressKeepsFocus,
			pointermove: (event, { api, key }) => api.internal.hover(key, event)
		},
		press: ({ api, key }, event) => api.internal.choose(key, event),
		bind(el, context) {
			return bindItem(el, context);
		}
	}),
	"item-text": slot(itemTextPart()),
	"item-indicator": slot(itemIndicatorPart()),
	group: slot(optionGroupPart()),
	"group-label": slot(groupLabelPart()),
	separator: slot(optionSeparatorPart()),
	empty: slot(emptyPart()),
	status: slot(statusPart()),
	clear: slot({
		props: { keepMounted: "boolean" },
		present: (state, { props }) => !!props.keepMounted || (listOf(state.value).length > 0 || state.query !== "") && !isLocked(state),
		state: (state) => ({ disabled: isLocked(state) }),
		attrs: (state) => ({
			type: "button",
			disabled: isDisabled(state) ? "" : void 0,
			"data-disabled": isLocked(state) ? "" : void 0
		}),
		on: pressKeepsFocus,
		press({ api }) {
			api.clear({ reason: "clear-press" });
			api.internal.inputElement()?.focus({ preventScroll: true });
		}
	}),
	value: slot({
		props: {
			maxLabels: "number",
			getMoreLabel: "value"
		},
		state: (state, { api, props }) => {
			const labels = api.internal.selection.labels();
			return {
				value: state.value,
				labels,
				label: formatLabels(labels, props, localeOf(state))
			};
		}
	}),
	arrow: slot(arrowPart()),
	"form-input": slot(hiddenInputPart("form-input")),
	"value-input": slot(valueInputPart())
});
var comboboxSlot = (definition) => definition;
var comboboxSelectAll = /* @__PURE__ */ selectAllFeature({ focus: "active-descendant" });
var comboboxItemIcons = itemIconsFeature({
	component: "combobox",
	...optionIcon,
	register: rememberIcon
});
var comboboxCreate = { slots: { create: comboboxSlot({
	props: {
		onCreate: "action",
		minLength: "number",
		text: "boolean"
	},
	present: (state, { api }) => api.internal.createShown(state),
	role: "option",
	focus: "active-descendant",
	state: (state) => ({
		query: state.query.trim(),
		highlighted: state.highlighted === CREATE,
		pending: state.pending,
		error: state.error
	}),
	attrs: (state, { id }) => ({
		id: `${id}-create`,
		"aria-selected": "false",
		"aria-disabled": state.pending ? "true" : void 0,
		"aria-busy": state.pending ? "true" : void 0,
		"data-pending": state.pending ? "" : void 0
	}),
	live: live((state) => ({ "data-highlighted": state.highlighted === "\0create" ? "" : void 0 })),
	on: {
		...pressKeepsFocus,
		pointermove(event, { api, store }) {
			if (event.pointerType === "touch" || store.get().highlighted === "\0create") return;
			api.internal.listbox.highlight(CREATE, { event });
		}
	},
	press: ({ api }, event) => api.internal.create(event),
	bind(el, { api, store, props }) {
		const unregister = api.internal.listbox.register(CREATE, el, () => ({
			value: CREATE,
			label: el.textContent ?? "",
			pinned: true
		}));
		if (!props.text) return unregister;
		const write = () => {
			const text = `Create \u201C${store.get().query.trim()}\u201D`;
			if (el.textContent !== text) el.textContent = text;
		};
		write();
		const unsubscribe = store.subscribe(write);
		return () => {
			unsubscribe();
			unregister();
		};
	}
}) } };
var comboboxChips = { slots: {
	chips: comboboxSlot({
		role: "toolbar",
		keys: { none: "Each chip handles the arrows that move between chips." },
		attrs: (state, { id }) => ({
			"aria-orientation": "horizontal",
			"aria-labelledby": state.labeled ? `${id}-label` : void 0,
			...formAttrs(state)
		}),
		bind(el, { api, store }) {
			let wrote;
			const write = () => {
				const own = el.getAttribute("aria-labelledby") ?? void 0;
				if (store.get().labeled || own !== wrote) return;
				const name = el.hasAttribute("aria-label") ? void 0 : api.internal.inputElement()?.getAttribute("aria-labelledby") ?? void 0;
				if (name === wrote) return;
				wrote = name;
				if (name) el.setAttribute("aria-labelledby", name);
				else el.removeAttribute("aria-labelledby");
			};
			write();
			const unsubscribe = store.subscribe(write);
			const observer = typeof MutationObserver === "undefined" ? void 0 : new MutationObserver(write);
			observer?.observe(el, {
				attributeFilter: ["aria-labelledby", "aria-label"],
				childList: true,
				subtree: true
			});
			return () => {
				unsubscribe();
				observer?.disconnect();
			};
		},
		on: { pointerdown(event, { api, el }) {
			if (event.target !== el) return;
			event.preventDefault();
			api.internal.inputElement()?.focus();
		} }
	}),
	chip: comboboxSlot({
		role: "group",
		props: { value: "string" },
		state: (state, { props, api }) => ({
			value: props.value,
			label: api.internal.selection.labelOf(props.value),
			disabled: isLocked(state)
		}),
		attrs: (state, { props, api }) => ({
			hidden: collapsed(state, api, props.value) ? "" : void 0,
			"aria-label": api.internal.selection.labelOf(props.value) || void 0,
			tabindex: "-1",
			"aria-disabled": isDisabled(state) ? "true" : void 0,
			"data-disabled": isLocked(state) ? "" : void 0,
			"data-value": api.internal.keyOf(props.value)
		}),
		on: { keydown: (event, { api, el, props }) => api.internal.onChipKeyDown(event, el, props.value) }
	}),
	"chip-remove": comboboxSlot({
		props: { value: {
			kind: "string",
			from: "chip"
		} },
		state: (state) => ({ disabled: isLocked(state) }),
		attrs: (state) => ({
			type: "button",
			tabindex: "-1",
			disabled: isDisabled(state) ? "" : void 0,
			"data-disabled": isLocked(state) ? "" : void 0
		}),
		on: pressKeepsFocus,
		press({ api, props }, event) {
			api.internal.remove(props.value, event);
			api.internal.inputElement()?.focus({ preventScroll: true });
		}
	}),
	"chips-overflow": comboboxSlot({
		props: { text: "boolean" },
		state: (state, { api }) => overflowState(state, api),
		attrs: (state) => ({ hidden: state.visibleChips === null ? "" : void 0 }),
		bind(el, { api, store, props }) {
			let unbind = () => {};
			let active = true;
			queueMicrotask(() => {
				const container = api.internal.chipsElement();
				if (!active || !container) return;
				unbind = bindChipsOverflow(container, {
					chips: () => api.internal.chipElements(),
					overflow: el,
					input: api.internal.inputElement,
					report: api.internal.setVisibleChips,
					subscribe: store.subscribe
				});
			});
			const write = () => {
				const text = `+${overflowState(store.get(), api).count} more`;
				if (el.textContent !== text) el.textContent = text;
			};
			if (props.text) write();
			const unsubscribe = props.text ? store.subscribe(write) : void 0;
			return () => {
				active = false;
				unsubscribe?.();
				unbind();
				api.internal.setVisibleChips(null);
			};
		}
	})
} };
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/components/combobox/combobox.js
function createComboboxController() {
	return createController();
}
var combobox = /* @__PURE__ */ definePrimitive({
	name: "combobox",
	options: {
		container: "value",
		value: "string",
		defaultValue: "string",
		onValueChange: "callback",
		query: "string",
		defaultQuery: "string",
		onQueryChange: "callback",
		open: "boolean",
		defaultOpen: "boolean",
		onOpenChange: "callback",
		onOpenChangeComplete: "callback",
		multiple: "boolean",
		maxSelected: "number",
		pendingAnnouncement: "string",
		items: "value",
		emptyItems: "value",
		filter: filterAttribute(["contains", "startsWith"], "contains"),
		itemToValue: "value",
		itemToLabel: "value",
		isItemEqualToValue: "value",
		autoHighlight: (attribute) => attribute === null ? void 0 : attribute === "always" || attribute === "selected" ? attribute : attribute !== "false",
		keepQuery: "boolean",
		allowCustomValue: "boolean",
		status: "string",
		onHighlight: "callback",
		onLoadMore: "callback",
		announcement: "value",
		loop: "boolean",
		modal: pointerModalAttribute,
		presentation: "string",
		disabled: "boolean",
		readOnly: "boolean",
		required: "boolean",
		name: "string",
		form: "string",
		controller: "value",
		dismissible: "boolean",
		onDismissAttempt: "callback"
	},
	state: initialComboboxState,
	live: ["highlighted", "labels"],
	controlled: [
		"open",
		"value",
		"query"
	],
	sync: syncComboboxState,
	api: comboboxApi,
	slots: (slot) => comboboxSlots(slot),
	agent: {
		actions: [
			"setOpen",
			"setValue",
			"clear",
			"setQuery"
		],
		closed: true
	}
});
//#endregion
//#region node_modules/.pnpm/@ui-sdk+react@0.1.0-beta.17_@types+react@19.3.0_@ui-sdk+core@0.1.0-beta.17_react-dom@19.2.3_react@19.2.3__react@19.2.3/node_modules/@ui-sdk/react/dist/combobox.js
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var parts = createParts(combobox, {
	label: "label",
	trigger: "button",
	item: "div",
	"item-indicator": "span",
	group: "div",
	"group-label": "div",
	separator: "div",
	status: "div",
	clear: "button",
	arrow: "div"
});
var ContainerContext = import_react.createContext(void 0);
var ChipContext = import_react.createContext(null);
function useCombobox() {
	return useHandle(combobox);
}
function Combobox({ children, container, ...options }) {
	const field = useFieldControl();
	const combobox$1 = usePrimitive(combobox, {
		...options,
		name: options.name ?? field?.name,
		disabled: options.disabled || field?.disabled
	});
	useControllerEntry(options.controller, combobox$1);
	learnLabels(combobox$1.api.internal, children, itemDecorations);
	const header = import_react.useState(null);
	const found = hasChild(children, ComboboxContent);
	const [placed, place] = usePlacedContent(!!options.items && !found);
	const own = placed || found;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HandleScope, {
		handle: combobox$1,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ContainerContext.Provider, {
			value: container,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetHeaderContext.Provider, {
				value: header,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Placed, {
						value: place,
						children
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Placed, {
						value: null,
						children: options.items && !own && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ComboboxContent, {})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormInputs, { handle: combobox$1 })
				]
			})
		})
	});
}
var ComboboxLabel = parts.Label;
function ComboboxInput({ render, ...props }) {
	const [header] = import_react.useContext(SheetHeaderContext);
	const input = usePart(combobox, "input", {}, {
		...props,
		render: controlRender(useFieldControl(props), "input", render)
	}, "input");
	return input && inSheetHeader(input, header);
}
var ComboboxTrigger = parts.Trigger;
function ComboboxContent({ side, align, sideOffset, alignOffset, collisionPadding, arrowPadding, anchor, keepMounted, container, render, children, ...props }) {
	usePlaceContent();
	const combobox = useCombobox();
	const target = usePopupContainer(useOwnContainer(container, ContainerContext));
	const content = {
		side,
		align,
		sideOffset,
		alignOffset,
		collisionPadding,
		arrowPadding,
		anchor,
		keepMounted
	};
	const [, setHeader] = import_react.useContext(SheetHeaderContext);
	const body = (state) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [sheetHeader(combobox, setHeader), typeof children === "function" ? children(state) : children ?? (state.items && combobox.state.items && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ComboboxList, {}))] });
	const element = usePart(combobox, "content", content, {
		...props,
		children: body,
		render: sheetViewport(combobox, render)
	});
	return element && renderPopup(element, target);
}
function ComboboxList({ children = listItems, ...props }) {
	return usePart(combobox, "list", {}, {
		...props,
		children
	});
}
var listItems = (state) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ComboboxItems, { items: state.items });
var ComboboxItem = parts.Item;
function ComboboxItemText({ children, ...props }) {
	const item = useAround(combobox, "item");
	if (!item) throw new Error("<ComboboxItemText> must be used inside <ComboboxItem>.");
	const label2 = item.label ?? item.value;
	const part = {
		id: item.value,
		text: textToMark(children, label2)
	};
	const content = typeof children === "function" ? children : (state) => markSegments(state.segments);
	return usePart(combobox, "item-text", part, {
		...props,
		children: content
	}, "span");
}
function ComboboxSelectAll({ render, ...props }) {
	const combobox$2 = useCombobox();
	combobox$2.instance.use(comboboxSelectAll);
	return usePart(combobox$2, "select-all", { id: selectAllKey(useAround(combobox, "group")?.id) }, {
		...props,
		render
	}, "div");
}
var ComboboxItemIndicator = parts.ItemIndicator;
var itemDecorations = /* @__PURE__ */ new Set([ComboboxItemIndicator]);
var ComboboxItemIcon = /* @__PURE__ */ notLabel(function ComboboxItemIcon2({ mirror, render, ...props }) {
	const combobox$3 = useCombobox();
	combobox$3.instance.use(comboboxItemIcons);
	return usePart(combobox$3, "item-icon", {
		id: import_react.useId(),
		mirror,
		item: useAround(combobox, "item")?.value
	}, {
		...props,
		render
	}, "span");
});
function ComboboxValueIcon(props) {
	return useNearest(combobox) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ComboboxValueIconPart, { ...props }) : null;
}
function ComboboxValueIconPart(props) {
	const combobox = useCombobox();
	combobox.instance.use(comboboxItemIcons);
	return usePart(combobox, "value-icon", {}, props, "span");
}
var ComboboxGroup = parts.Group;
var ComboboxGroupLabel = parts.GroupLabel;
var ComboboxSeparator = parts.Separator;
function ComboboxCreate({ onCreate, minLength, children = create, ...props }) {
	const combobox = useCombobox();
	combobox.instance.use(comboboxCreate);
	return usePart(combobox, "create", {
		onCreate,
		minLength
	}, {
		...props,
		children
	});
}
var create = (state) => `Create \u201C${state.query}\u201D`;
function ComboboxEmpty({ children, ...props }) {
	const content = (state) => typeof children === "function" ? children(state) : state.empty ? children : null;
	return usePart(combobox, "empty", {}, {
		...props,
		children: content
	});
}
var ComboboxStatus = parts.Status;
var ComboboxClear = parts.Clear;
function ComboboxValue({ maxLabels, getMoreLabel, children }) {
	const value = (_props, state) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: typeof children === "function" ? children(state) : children ?? state.label });
	return usePart(combobox, "value", {
		maxLabels,
		getMoreLabel
	}, { render: value });
}
function ComboboxChipsOverflow({ children = more, ...props }) {
	const combobox = useCombobox();
	combobox.instance.use(comboboxChips);
	return usePart(combobox, "chips-overflow", {}, {
		...props,
		children
	}, "span");
}
var more = (state) => `+${state.count} more`;
function ComboboxChips({ render, ...props }) {
	const combobox = useCombobox();
	combobox.instance.use(comboboxChips);
	return usePart(combobox, "chips", {}, {
		...props,
		render
	}, "div");
}
function ComboboxChip({ value, children = label, ...props }) {
	const combobox = useCombobox();
	combobox.instance.use(comboboxChips);
	const part = {
		id: combobox.api.internal.keyOf(value),
		value
	};
	const chip = import_react.useMemo(() => ({ value }), [value]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChipContext.Provider, {
		value: chip,
		children: usePart(combobox, "chip", part, {
			...props,
			children
		})
	});
}
var label = (state) => state.label;
function ComboboxChipRemove({ render, ...props }) {
	const combobox = useCombobox();
	combobox.instance.use(comboboxChips);
	const chip = import_react.useContext(ChipContext);
	if (!chip) throw new Error("<ComboboxChipRemove> must be used inside <ComboboxChip>.");
	return usePart(combobox, "chip-remove", {
		id: combobox.api.internal.keyOf(chip.value),
		value: chip.value
	}, {
		...props,
		render
	}, "button");
}
var ComboboxArrow = parts.Arrow;
function ComboboxItems({ items }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ListItems, {
		items,
		parts: listParts,
		keyOf: useCombobox().api.internal.keyOf
	});
}
var listParts = {
	Item: ComboboxItem,
	Group: ComboboxGroup,
	GroupLabel: ComboboxGroupLabel,
	Separator: ComboboxSeparator
};
//#endregion
export { Combobox, ComboboxArrow, ComboboxChip, ComboboxChipRemove, ComboboxChips, ComboboxChipsOverflow, ComboboxClear, ComboboxContent, ComboboxCreate, ComboboxEmpty, ComboboxGroup, ComboboxGroupLabel, ComboboxInput, ComboboxItem, ComboboxItemIcon, ComboboxItemIndicator, ComboboxItemText, ComboboxItems, ComboboxLabel, ComboboxList, ComboboxSelectAll, ComboboxSeparator, ComboboxStatus, ComboboxTrigger, ComboboxValue, ComboboxValueIcon, createComboboxController };

//# sourceMappingURL=@ui-sdk_react_combobox.js.map