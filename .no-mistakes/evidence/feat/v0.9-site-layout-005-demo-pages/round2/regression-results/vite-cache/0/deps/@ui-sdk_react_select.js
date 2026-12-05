"use client";
import { r as __toESM } from "./chunk-BoAXSpZd.js";
import { t as require_react } from "./react.js";
import { t as require_jsx_runtime } from "./jsx-runtime-BvRwSEMA.js";
import { n as idPart, r as openAttrs } from "./attrs-CvYLpGET.js";
import { s as createController, t as definePrimitive } from "./primitive-JJVGzFyN.js";
import { k as afterBind, x as selects } from "./part-hGjkjwsP.js";
import { n as on, t as isComposing } from "./events-BafrhMsG.js";
import { f as trackModality, n as createChange, s as modalityOf } from "./input-source-D3YsUL8V.js";
import { n as localeOf, t as bindPageLocale } from "./locale-DscsmXUk.js";
import { n as isTypeaheadKey } from "./typeahead-DsmDQDRM.js";
import { n as filterAttribute, o as itemKey, s as revealInList, t as createFilteredListbox } from "./listbox-KzQnSytA.js";
import { i as composedContains, l as isApple, r as composedClosest } from "./platform-FRsfSue4.js";
import { n as listStep } from "./listbox-keyboard-C2d9vx21.js";
import { i as selectAllKey, n as isSelectAll, r as optionId } from "./listbox-keys-ByFPdIm1.js";
import { t as elements } from "./elements-CcYtK3K_.js";
import { n as ownsEvent, r as registerPopupElement } from "./popup-elements-DHOWeNk_.js";
import { t as createPopup } from "./create-popup-DI1kKczN.js";
import { n as direct, r as live } from "./live-xs5RnzQz.js";
import { o as openerOf, r as deriveOpen, s as popupContentAttrs } from "./popup-CnUmCOqH.js";
import { i as settleFlag, t as flagWhileBound } from "./bound-keys-Q_8AC9rG.js";
import { T as keepsValueOnReset, c as dispatchChange, p as isDisabled, u as formInternals } from "./form-Bamgn5O7.js";
import { C as listOf, S as formatLabels, _ as rootPart, a as emptyPart, c as hiddenInputPart, d as listStepKeys, f as noItems, h as positionAttrs, i as bindItem, l as isLocked, m as optionSeparatorPart, o as formAttrs, p as optionGroupPart, r as arrowPart, s as groupLabelPart, t as holdFocus, u as itemIndicatorPart, v as statusPart, x as createValueSelection, y as valueInputPart } from "./press-keeps-focus-BtpEHnbt.js";
import { c as opensIntoList, i as createLoadMore, l as keepListing, n as textToMark, o as itemTextPart, r as announceResults, s as matchMode, t as markSegments, u as noListing } from "./list-text-CUPRETn1.js";
import { c as selectPreset } from "./popup-presets-DXJG_Jn7.js";
import { d as accessibleName } from "./popup-payload-B4B3am1_.js";
import { i as rememberIcon, n as itemIconsFeature, r as optionIcon } from "./item-icon-Dq-tr85T.js";
import { n as bindListContent, t as ListItems } from "./list-items-D7i-l3ie.js";
import { n as selectAllFeature, t as FormInputs } from "./form-inputs-BZlFrWiS.js";
import { r as renderElement } from "./render-element-8ndEyFLT.js";
import { d as useNearest, f as usePart, l as useAround, n as createParts, p as usePrimitive, t as HandleScope, u as useHandle } from "./use-primitive-ByaYthYR.js";
import { t as useControllerEntry } from "./controller-target-CkxnO51W.js";
import { c as usePopupContainer, i as renderPopup, o as sheetViewport, s as useOwnContainer, t as Connected } from "./popup-B9--O7Gu.js";
import { n as pointerModalAttribute } from "./modal-attribute-CA5lRzFv.js";
import { a as usePlaceContent, i as notLabel, n as hasChild, o as usePlacedContent, r as learnLabels, t as Placed } from "./children-DN9c3ioa.js";
import { i as useFieldControl, n as controlRender } from "./field-context-D3Lk3APG.js";
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/components/select/select-keyboard.js
var HOLD_MS = 200;
var DRAG_PX = 4;
function createSelectKeyboard({ store, listbox, selection, show, hide, choose, setValue, prepare, searchElement, popupKeyDown }) {
	let pressClick = false;
	function triggerTypeahead(event) {
		const state = store.get();
		if (state.multiple || state.readOnly || isDisabled(state)) return false;
		const found = listbox.search(event.key, selection.keys()[0] ?? null);
		if (!found) return event.key !== " ";
		const entry = listbox.find(found.key) ?? found;
		listbox.remember(entry.key, entry.label, entry.value);
		setValue(entry.value, {
			reason: "list-navigation",
			event
		});
		return true;
	}
	function onTriggerKeyDown(event, trigger) {
		const { open, virtualFocus, searchable, focusInList } = store.get();
		if (open) {
			if (virtualFocus && !searchable && !focusInList) onListKeyDown(event, trigger);
			return;
		}
		if (event.key === " " && listbox.typing()) {
			event.preventDefault();
			if (triggerTypeahead(event)) return;
		}
		const focus = initialHighlightFor(event.key);
		if (focus) {
			event.preventDefault();
			show({
				event,
				by: "keyboard",
				focus
			});
			return;
		}
		if (!(trigger?.tagName === "BUTTON") && (event.key === "Enter" || event.key === " ")) {
			event.preventDefault();
			show({
				event,
				by: "keyboard"
			});
			return;
		}
		if (isTypeaheadKey(event) && event.key !== " ") {
			prepare();
			if (triggerTypeahead(event)) event.preventDefault();
		}
	}
	function onContentKeyDown(event) {
		if (event.target === searchElement()) return onSearchKeyDown(event);
		onListKeyDown(event);
	}
	function onListKeyDown(event, trigger) {
		const { highlighted } = store.get();
		if (event.altKey && event.key === "ArrowDown") return;
		if (event.altKey && event.key === "ArrowUp") return chooseAndClose(event);
		const step = selectStep(event, { field: false });
		if (step !== void 0) return moveHighlight(event, step);
		switch (event.key) {
			case "Tab":
				if (trigger) return hide({
					reason: "focus-out",
					event,
					focus: false
				});
				return popupKeyDown(event);
			case "Escape": return popupKeyDown(event);
			case "Enter":
			case " ": return activate(event, highlighted);
		}
		if (isTypeaheadKey(event)) highlightTyped(event, highlighted);
	}
	function onSearchKeyDown(event) {
		if (isComposing(event)) return;
		const { highlighted } = store.get();
		if (event.altKey && event.key === "ArrowUp") return chooseAndClose(event);
		const step = selectStep(event, { field: true });
		if (step !== void 0) return moveHighlight(event, step);
		switch (event.key) {
			case "Tab":
			case "Escape": return popupKeyDown(event);
			case "Enter":
				event.preventDefault();
				if (highlighted === null) return;
				if (listbox.element(highlighted)?.matches("a[href]")) return listbox.element(highlighted)?.click();
				return choose(highlighted, event);
		}
	}
	function moveHighlight(event, step) {
		event.preventDefault();
		listbox.move(step, event);
	}
	function chooseAndClose(event) {
		const { highlighted, multiple } = store.get();
		event.preventDefault();
		if (highlighted !== null && !multiple) choose(highlighted, event);
		else hide({
			reason: "item-press",
			event
		});
	}
	function activate(event, highlighted) {
		if (event.key === " " && listbox.typing()) {
			if (highlightTyped(event, highlighted)) return;
			listbox.resetTyping();
		}
		event.preventDefault();
		if (highlighted === null) return;
		const el = listbox.element(highlighted);
		if (el?.matches("a[href]")) return el.click();
		choose(highlighted, event);
	}
	function highlightTyped(event, highlighted) {
		const found = listbox.search(event.key, highlighted);
		if (!found) return false;
		event.preventDefault();
		listbox.highlight(found.key, { event });
		return true;
	}
	function pointerPress(trigger, event) {
		pressClick = true;
		const opening = !store.get().open;
		if (opening) show({
			event,
			by: "pointer"
		});
		else hide({
			reason: "trigger-press",
			event
		});
		const start = {
			x: event.clientX,
			y: event.clientY
		};
		const off = on(window, "pointerup", (up) => {
			off();
			const target = up.composedPath()[0];
			if (!composedContains(trigger, target)) pressClick = false;
			if (!opening) return;
			const held = up.timeStamp - event.timeStamp >= HOLD_MS;
			const moved = Math.hypot(up.clientX - start.x, up.clientY - start.y) > DRAG_PX;
			if (!held && !moved || composedContains(trigger, target)) return;
			const option = composedClosest(target, "[role=\"option\"]");
			const entry = option && listbox.entries().find((entry2) => listbox.element(entry2.key) === option);
			if (entry) choose(entry.key, up);
		});
	}
	return {
		onTriggerKeyDown,
		onContentKeyDown,
		pointerPress,
		consumePressClick() {
			const pressed = pressClick;
			pressClick = false;
			return pressed;
		}
	};
}
function selectStep(event, { field }) {
	if (event.key === "PageUp" || !field && event.key === "Home") return "first";
	if (event.key === "PageDown" || !field && event.key === "End") return "last";
	return listStep(event, { apple: isApple() });
}
function initialHighlightFor(key) {
	if (key === "ArrowDown" || key === "ArrowUp") return "selected";
	if (key === "Home") return "first";
	if (key === "End") return "last";
}
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/components/select/select-api.js
var virtual = (state) => (state.searchable || state.virtualFocus) && !state.focusInList;
function initialSelectState(options) {
	const empty = () => options.multiple ? [] : null;
	return {
		open: options.defaultOpen ?? false,
		mounted: options.open ?? options.defaultOpen ?? false,
		payload: void 0,
		titled: false,
		described: false,
		modal: false,
		value: options.value !== void 0 ? options.value : options.defaultValue ?? empty(),
		initial: options.defaultValue ?? empty(),
		highlighted: null,
		trigger: null,
		prepared: false,
		listed: false,
		labeled: null,
		multiple: !!options.multiple,
		disabled: !!options.disabled,
		readOnly: !!options.readOnly,
		required: !!options.required,
		name: options.name,
		form: options.form,
		autoComplete: options.autoComplete,
		formDisabled: false,
		placeholder: options.placeholder,
		items: options.items,
		labels: 0,
		icons: 0,
		pageLocale: null,
		query: options.query ?? options.defaultQuery ?? "",
		searchable: false,
		focusInList: false,
		virtualFocus: !!options.virtualFocus,
		status: options.status ?? "idle",
		mounts: 0,
		settled: false,
		presentation: "popover",
		groupLabels: [],
		listing: noListing
	};
}
function syncSelectState(options) {
	return {
		multiple: !!options.multiple,
		disabled: !!options.disabled,
		readOnly: !!options.readOnly,
		required: !!options.required,
		virtualFocus: !!options.virtualFocus,
		name: options.name,
		form: options.form,
		autoComplete: options.autoComplete,
		placeholder: options.placeholder,
		items: options.items,
		status: options.status ?? "idle",
		...options.defaultValue === void 0 ? {} : { initial: options.defaultValue },
		...options.open === void 0 ? {} : { open: options.open },
		...options.value === void 0 ? {} : { value: options.value },
		...options.query === void 0 ? {} : { query: options.query }
	};
}
function selectApiBody(context) {
	const { id, store, options, element } = context;
	deriveOpen(context, ["highlighted", "prepared"], (open) => open ? void 0 : {
		highlighted: null,
		prepared: true
	});
	const change = createChange(context);
	let pendingFocus = "selected";
	let alignOffset;
	let openedBy = "imperative";
	let mountsQueued = false;
	const toKey = (value) => itemKey(value, options().itemToValue);
	const triggerElement = () => element("trigger");
	const focusTrigger = (options2) => triggerElement()?.focus(options2);
	const contentElement = () => popup.element() ?? element("content");
	const searchElement = () => element("input");
	const searching = () => virtual(store.get());
	const filterQuery = () => {
		const { searchable, mounted, query } = store.get();
		return searchable && mounted ? query : "";
	};
	const loadMore = createLoadMore({
		count: () => listbox.count(),
		status: () => store.get().status,
		onLoadMore: () => options().onLoadMore
	});
	const listbox = createFilteredListbox({
		store,
		focus: () => searching() ? "virtual" : "real",
		items: () => store.get().items,
		emptyItems: () => options().emptyItems,
		showEmpty: () => store.get().searchable && store.get().mounted && !store.get().query.trim(),
		toKey,
		filter: () => store.get().searchable ? options().filter ?? "contains" : void 0,
		rank: () => typeof options().filter === "function",
		query: filterQuery,
		loop: () => options().loop ?? true,
		skipDisabled: true,
		active: () => store.get().open,
		onHighlight: (key, index, event) => options().onHighlight?.(key === null || isSelectAll(key) ? null : listbox.valueOf(key) ?? null, {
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
		entry: (key, value) => selection.isSelected(key, value) ? "s" : "",
		inputs: () => [store.get().value]
	});
	const hooks = {};
	const kit = createPopup(context, {
		preset: selectPreset,
		rules: () => ({
			dismiss(reason, { event, focus }) {
				if (reason === "focus-out") {
					triggerElement()?.focus({ preventScroll: true });
					return hide({
						reason,
						event,
						focus: false
					});
				}
				hide({
					reason,
					event,
					focus
				});
			},
			onOpenChange(open) {
				if (open) return;
				alignOffset = void 0;
				listbox.resetTyping();
				store.set({ highlighted: null });
			},
			onOpenChangeComplete(open, closed) {
				if (!closed) return;
				store.set({ focusInList: false });
				if (store.get().query) setQuery("", closed.reason);
			},
			onShow() {
				if (store.get().presentation === "sheet") queueMicrotask(revealSelected);
				const el = element("content");
				if (el) return trackModality(el, modalityOf(openedBy), () => store.get().virtualFocus ? [triggerElement()] : []);
			},
			open(request, open) {
				const { event, by } = request;
				if (isDisabled(store.get())) return;
				pendingFocus = request.focus ?? "selected";
				const intoList = opensIntoList(event);
				store.set({ focusInList: intoList });
				openedBy = intoList ? "keyboard" : by ?? openerOf(event);
				open(openedBy);
			}
		})
	});
	const { control, popup } = kit.internal;
	const presentation = kit.internal.presentation;
	const { show, hide } = control;
	function revealSelected() {
		const selected = listbox.entries().find((entry) => selection.isSelected(entry.key, entry.value));
		const el = selected && listbox.element(selected.key);
		if (el) revealInList(el, contentElement());
	}
	function initialFocus() {
		const list = listbox.entries().filter((entry) => !entry.pinned && !listbox.disabled(entry));
		const selected = list.find((entry) => selection.isSelected(entry.key, entry.value));
		const target = pendingFocus === "last" ? list.at(-1) : pendingFocus === "first" ? list[0] : selected ?? list[0];
		pendingFocus = "selected";
		if (target) listbox.highlight(target.key, { focus: false });
		if (searching()) return searchElement() ?? (store.get().virtualFocus ? triggerElement() : void 0) ?? contentElement();
		if (!target) return contentElement();
		return listbox.element(target.key) ?? contentElement();
	}
	function setQuery(query, reason, event) {
		if (!change("query", query, {
			reason,
			event
		})) return false;
		if (!store.get().open) return true;
		const first = listbox.firstEnabled() ?? null;
		if (store.get().highlighted !== first) listbox.highlight(first, {
			focus: false,
			event
		});
		return true;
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
	function choose(key, event) {
		const state = store.get();
		if (isSelectAll(key)) {
			if (!isDisabled(state) && !state.readOnly) hooks.choose?.(key, event);
			return;
		}
		const entry = listbox.find(key);
		if (!entry || listbox.disabled(entry) || isDisabled(state) || state.readOnly) return;
		listbox.remember(key, entry.label, entry.value);
		if (state.multiple) {
			setValue(selection.toggled(key, entry.value), {
				reason: "item-press",
				event
			});
			return;
		}
		setValue(entry.value, {
			reason: "item-press",
			event
		});
		hide({
			reason: "item-press",
			event
		});
	}
	function prepare() {
		if (!store.get().prepared) store.set({ prepared: true });
	}
	const keyboard = createSelectKeyboard({
		store,
		listbox,
		selection,
		show,
		hide,
		choose,
		setValue,
		prepare,
		searchElement,
		popupKeyDown: (event) => popup.keydown(event)
	});
	announceResults({
		store,
		query: filterQuery,
		count: () => listbox.count(),
		loading: () => store.get().status === "loading",
		shown: () => store.get().open && store.get().searchable,
		silent: () => elements(context, "status").length > 0,
		announcement: () => options().announcement
	});
	function alignedAnchor(content) {
		const trigger = triggerElement();
		if (!trigger || popup.opener() === "touch") return null;
		const selected = listbox.entries().find((entry) => selection.isSelected(entry.key, entry.value));
		const item = selected && listbox.element(selected.key);
		if (!item) return null;
		const triggerRect = trigger.getBoundingClientRect();
		const contentRect = content.getBoundingClientRect();
		const itemRect = item.getBoundingClientRect();
		alignOffset ??= itemRect.top - contentRect.top + itemRect.height / 2;
		const top = triggerRect.top + triggerRect.height / 2 - alignOffset;
		const view = content.ownerDocument.documentElement;
		if (top < 8 || top + contentRect.height > view.clientHeight - 8) return null;
		return { getBoundingClientRect: () => ({
			x: triggerRect.x,
			y: top,
			width: triggerRect.width,
			height: 0
		}) };
	}
	let previousValue = store.get().value;
	store.subscribe(() => {
		const { value, items, prepared } = store.get();
		if (value === previousValue) return;
		previousValue = value;
		if (prepared || items || options().itemToLabel) return;
		if (selection.needsItems(false)) store.set({ prepared: true });
	});
	return {
		id,
		...kit,
		getValue: () => store.get().value,
		setValue: (value, { reason, event } = {}) => setValue(value, {
			reason,
			event
		}),
		clear: ({ reason, event } = {}) => setValue(selection.empty(), {
			reason,
			event
		}),
		getQuery: () => store.get().query,
		setQuery: (query, { reason = "imperative", event } = {}) => setQuery(query, reason, event),
		focus: () => focusTrigger(),
		internal: {
			focusTrigger,
			options,
			listbox,
			selection,
			hooks,
			store,
			get icons() {
				return hooks.icons;
			},
			changeValue: setValue,
			popup,
			presentation,
			show,
			hide,
			choose,
			hasValueIcon: () => context.props("value-icon") !== void 0,
			prepare,
			initialFocus,
			loadMore,
			searchElement,
			filterQuery,
			matchQuery: filterQuery,
			matchMode: () => matchMode(options().filter ?? "contains"),
			typed: (event) => setQuery(event.target.value, "input-change", event),
			hover(key, event) {
				const { open, highlighted } = store.get();
				if (event.pointerType === "touch" || !open || listbox.isItemDisabled(key)) return;
				const el = listbox.element(key);
				const focused = searching() || el?.ownerDocument.activeElement === el;
				if (highlighted !== key || !focused) listbox.highlight(key, { event });
			},
			isEmpty: (state) => (!!state.items || state.settled) && listbox.count() === 0,
			itemCount: () => listbox.count(),
			activeDescendant(state) {
				const { highlighted } = state;
				if (!state.open || state.focusInList || highlighted === null) return;
				if (!listbox.element(highlighted)?.isConnected) return;
				return optionId(id, highlighted);
			},
			alignedAnchor,
			triggerElement,
			controlElement: triggerElement,
			formElement,
			onContentKeyDown: keyboard.onContentKeyDown,
			onTriggerKeyDown: keyboard.onTriggerKeyDown,
			pointerPress: keyboard.pointerPress,
			consumePressClick: keyboard.consumePressClick,
			keyOf: toKey,
			isSelected: selection.isSelected,
			labels: selection.labels,
			queueLabels: selection.queueLabels,
			learnLabels: selection.learn,
			serialized: selection.keys,
			arrowElement: () => element("arrow"),
			itemProps: (key) => context.props("item", key),
			contentProps: (key) => kit.internal.contentProps(key),
			adoptValue: (value) => store.set({ value }),
			reset() {
				if (keepsValueOnReset(options().value, options().defaultValue)) return;
				setValue(store.get().initial, { reason: "reset" });
			},
			setFormDisabled(formDisabled) {
				store.set({ formDisabled });
			},
			autofill(text) {
				const lower = text.toLowerCase();
				const entry = listbox.entries().find((entry2) => entry2.key.toLowerCase() === lower || entry2.label.toLowerCase() === lower);
				if (entry && !store.get().multiple) setValue(entry.value, { reason: "item-press" });
			},
			restore(saved) {
				selection.restore(saved, (value) => change("value", value, { reason: "restore" }));
			}
		}
	};
}
var selectApi = selectApiBody;
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/components/select/select-parts.js
var hasValue = (state) => listOf(state.value).length > 0;
function triggerState(state, props) {
	return {
		open: state.open,
		disabled: isDisabled(state) || !!props.disabled,
		readOnly: state.readOnly,
		required: state.required,
		placeholder: !hasValue(state)
	};
}
function itemState(state, key, props, api) {
	return {
		highlighted: state.highlighted === key,
		selected: api.internal.selection.isSelected(key, props.value),
		disabled: !!props.disabled
	};
}
function contentState(state, { api }) {
	return {
		open: state.open,
		presentation: state.presentation,
		multiple: state.multiple,
		items: api.internal.listbox.visibleData()?.list ?? noItems,
		status: state.status
	};
}
function listName(state, id, api) {
	if (state.labeled) return { "aria-labelledby": `${id}-label` };
	const trigger = state.open && state.labeled === false ? api.internal.triggerElement() : void 0;
	const name = trigger && accessibleName(trigger) || void 0;
	return {
		"aria-labelledby": name ? void 0 : `${id}-trigger`,
		"aria-label": name
	};
}
var unreadByItems = {
	open: [],
	mounted: [],
	value: [],
	initial: [],
	trigger: [],
	prepared: [],
	listed: [],
	labeled: [],
	multiple: [],
	disabled: [],
	readOnly: [],
	required: [],
	name: [],
	form: [],
	autoComplete: [],
	formDisabled: [],
	placeholder: [],
	items: [],
	labels: [],
	icons: [],
	pageLocale: [],
	query: [],
	searchable: [],
	focusInList: [],
	virtualFocus: [],
	status: [],
	mounts: [],
	settled: [],
	presentation: [],
	groupLabels: [],
	payload: [],
	titled: [],
	described: [],
	modal: []
};
var searching = (state) => state.searchable && !state.focusInList;
var selectSlots = (slot) => ({
	root: slot(rootPart({ focusOnSelfClick: true })),
	label: slot({
		attrs: (state, { id }) => ({
			id: `${id}-label`,
			...formAttrs(state)
		}),
		press: ({ api }) => api.focus(),
		bind: (el, { store }) => flagWhileBound(store, "labeled")
	}),
	trigger: slot({
		role: "combobox",
		focus: "native",
		keys: (state) => state.virtualFocus ? [
			...listStepKeys,
			"Home",
			"End",
			"Enter",
			" ",
			"Tab",
			"typeahead"
		] : [
			"ArrowDown",
			"ArrowUp",
			"Home",
			"End",
			"Enter",
			" ",
			"typeahead"
		],
		props: {
			disabled: "boolean",
			named: {
				kind: "boolean",
				from: "field"
			}
		},
		state: (state, { props }) => triggerState(state, props),
		attrs: (state, { id, props }) => {
			const { disabled, placeholder } = triggerState(state, props);
			return {
				id: `${id}-trigger`,
				type: "button",
				"aria-haspopup": "listbox",
				"aria-expanded": String(state.open),
				"aria-controls": state.mounted ? `${id}-${state.listed ? "list" : "content"}` : void 0,
				"aria-labelledby": state.labeled || state.labeled === null && !props.named ? `${id}-label` : void 0,
				"aria-readonly": state.readOnly ? "true" : void 0,
				"aria-required": state.required ? "true" : void 0,
				disabled: disabled ? "" : void 0,
				"data-placeholder": placeholder ? "" : void 0,
				...openAttrs(state.open),
				...formAttrs(state),
				"data-disabled": disabled ? "" : void 0
			};
		},
		direct: direct(["aria-labelledby"]),
		live: live((state, { api }) => ({ "aria-activedescendant": state.virtualFocus && !state.searchable ? api.internal.activeDescendant(state) : void 0 })),
		on: {
			keydown: (event, { api, el }) => api.internal.onTriggerKeyDown(event, el),
			pointerdown(event, { api, el, props, store }) {
				if (event.button !== 0 || event.pointerType === "touch" || props.disabled) return;
				if (isDisabled(store.get())) return;
				api.internal.pointerPress(el, event);
			},
			pointerenter: (event, { api }) => api.internal.prepare(),
			focusin: (event, { api }) => api.internal.prepare()
		},
		press({ api, props, store }, event) {
			if (props.disabled || api.internal.consumePressClick()) return;
			if (store.get().open) api.internal.hide({
				reason: "trigger-press",
				event
			});
			else api.internal.show({
				event,
				reason: "trigger-press"
			});
		},
		bind(el, { api, id, store }) {
			settleFlag(store, "labeled");
			bindPageLocale(el, (pageLocale) => store.set({ pageLocale }));
			if (!store.get().items && !api.internal.options().itemToLabel) queueMicrotask(() => api.internal.selection.needsItems(api.internal.hasValueIcon()) && api.internal.prepare());
		}
	}),
	value: slot({
		props: {
			placeholder: "string",
			maxLabels: "number",
			getMoreLabel: "value",
			text: "boolean"
		},
		state: (state, { api, props }) => {
			const labels = api.internal.selection.labels();
			return {
				value: state.value,
				label: formatLabels(labels, props, localeOf(state)),
				labels,
				placeholder: labels.length === 0
			};
		},
		attrs: (state, { id }) => ({
			id: `${id}-value`,
			"data-placeholder": hasValue(state) ? void 0 : ""
		}),
		bind(el, { api, store, props }) {
			if (!props.text) return;
			const write = () => {
				const labels = api.internal.selection.labels();
				const text = labels.length ? formatLabels(labels, props, localeOf(store.get())) : props.placeholder ?? store.get().placeholder ?? "";
				if (el.textContent !== text) el.textContent = text;
			};
			write();
			return store.subscribe(write);
		}
	}),
	content: slot({
		props: {
			side: "string",
			align: "string",
			sideOffset: "number",
			alignOffset: "number",
			collisionPadding: "number",
			arrowPadding: "number",
			container: "value",
			anchor: "string",
			alignItemWithTrigger: "boolean",
			keepMounted: "boolean"
		},
		connect: registerPopupElement,
		state: contentState,
		present: (state, { props }) => state.mounted || !!props.keepMounted || state.prepared,
		role: (state) => state.listed ? void 0 : "listbox",
		roles: ["listbox"],
		keys: (state) => searching(state) ? [
			...listStepKeys,
			"Enter",
			"Tab"
		] : [
			...listStepKeys,
			"Home",
			"End",
			"Enter",
			" ",
			"Tab",
			"typeahead"
		],
		attrs: (state, { id, api }) => ({
			...popupContentAttrs(state, id),
			"aria-multiselectable": !state.listed && state.multiple ? "true" : void 0,
			...state.listed ? void 0 : listName(state, id, api),
			"aria-busy": !state.listed && state.status === "loading" ? "true" : void 0,
			"data-presentation": state.presentation
		}),
		on: { keydown(event, { api, el }) {
			if (ownsEvent(el, event)) api.internal.onContentKeyDown(event);
		} },
		bind(el, part) {
			const { internal } = part.api;
			return bindListContent(el, part.key, part.store, internal, {
				part,
				anchor: internal.triggerElement,
				aligned: () => !!internal.contentProps(part.key).alignItemWithTrigger && internal.alignedAnchor(el)
			});
		}
	}),
	viewport: slot({ present: (state) => state.presentation === "sheet" }),
	list: slot({
		role: "listbox",
		keys: { none: "The content around it handles them." },
		state: contentState,
		attrs: (state, { id, api }) => ({
			id: `${id}-list`,
			"aria-multiselectable": state.multiple ? "true" : void 0,
			...listName(state, id, api),
			"aria-busy": state.status === "loading" ? "true" : void 0
		}),
		bind: (el, { store }) => flagWhileBound(store, "listed")
	}),
	input: slot({
		role: "combobox",
		focus: "native",
		keys: { none: "The content around it handles them as they bubble from the field." },
		state: (state) => ({
			open: state.open,
			disabled: isDisabled(state)
		}),
		attrs: (state, { id }) => ({
			id: `${id}-input`,
			type: "text",
			value: state.query,
			autocomplete: "off",
			autocapitalize: "none",
			spellcheck: "false",
			"aria-autocomplete": "list",
			"aria-expanded": String(state.open),
			"aria-controls": `${id}-list`,
			disabled: isDisabled(state) ? "" : void 0
		}),
		live: live((state, { api }) => ({ "aria-activedescendant": api.internal.activeDescendant(state) })),
		on: { input: (event, { api }) => api.internal.typed(event) },
		bind(el, { api, id, store }) {
			store.set({ searchable: true });
			const input = el;
			let typing = false;
			const write = () => {
				if (!typing && input.value !== store.get().query) input.value = store.get().query;
			};
			const onInput = () => {
				typing = true;
				setTimeout(() => {
					typing = false;
				});
			};
			input.addEventListener("input", onInput, { capture: true });
			write();
			const unsubscribe = store.subscribe(write);
			return () => {
				unsubscribe();
				input.removeEventListener("input", onInput, { capture: true });
				queueMicrotask(() => !api.internal.searchElement() && store.set({ searchable: false }));
			};
		}
	}),
	item: slot({
		role: "option",
		focus: (state) => virtual(state) ? "active-descendant" : "roving",
		props: {
			label: "string",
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
			return {
				id: `${id}-option-${idPart(key)}`,
				tabindex: "-1",
				"aria-selected": String(selected),
				"aria-disabled": disabled ? "true" : void 0,
				...positionAttrs(props.index, api.internal.listbox),
				hidden: api.internal.listbox.matches(key, props) ? void 0 : "",
				"data-selected": selected ? "" : void 0,
				"data-disabled": disabled ? "" : void 0
			};
		},
		direct: direct(["hidden"]),
		live: live((state, { key }) => ({ "data-highlighted": state.highlighted === key ? "" : void 0 })),
		on: {
			pointermove: (event, { api, key }) => api.internal.hover(key, event),
			pointerdown: (event, context) => virtual(context.store.get()) && holdFocus(event, context),
			mousedown: (event, context) => virtual(context.store.get()) && holdFocus(event, context)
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
		present: (state, { props }) => !!props.keepMounted || hasValue(state) && !isLocked(state),
		state: (state) => ({ disabled: isLocked(state) }),
		attrs: (state) => ({
			type: "button",
			disabled: isDisabled(state) ? "" : void 0,
			"data-disabled": isLocked(state) ? "" : void 0
		}),
		press({ api }) {
			api.internal.focusTrigger({ preventScroll: true });
			api.clear({ reason: "clear-press" });
		}
	}),
	arrow: slot(arrowPart()),
	"form-input": slot(hiddenInputPart("form-input")),
	"value-input": slot(valueInputPart())
});
var selectSelectAll = /* @__PURE__ */ selectAllFeature({ focus: "roving" });
var selectItemIcons = itemIconsFeature({
	component: "select",
	...optionIcon,
	register: rememberIcon
});
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/components/select/select.js
function createSelectController() {
	return createController();
}
var select = /* @__PURE__ */ definePrimitive({
	name: "select",
	options: {
		container: "value",
		value: "string",
		defaultValue: "string",
		onValueChange: "callback",
		open: "boolean",
		defaultOpen: "boolean",
		onOpenChange: "callback",
		onOpenChangeComplete: "callback",
		multiple: "boolean",
		items: "value",
		emptyItems: "value",
		query: "string",
		defaultQuery: "string",
		onQueryChange: "callback",
		filter: filterAttribute(["contains", "startsWith"], "contains"),
		status: "string",
		onLoadMore: "callback",
		announcement: "value",
		placeholder: "string",
		itemToValue: "value",
		itemToLabel: "value",
		isItemEqualToValue: "value",
		onHighlight: "callback",
		loop: "boolean",
		virtualFocus: "boolean",
		modal: pointerModalAttribute,
		presentation: "string",
		disabled: "boolean",
		readOnly: "boolean",
		required: "boolean",
		name: "string",
		form: "string",
		autoComplete: "string",
		controller: "value",
		dismissible: "boolean",
		onDismissAttempt: "callback"
	},
	state: initialSelectState,
	live: ["highlighted", "labels"],
	controlled: [
		"open",
		"value",
		"query"
	],
	sync: syncSelectState,
	api: selectApi,
	slots: (slot) => selectSlots(slot),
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
//#region node_modules/.pnpm/@ui-sdk+react@0.1.0-beta.17_@types+react@19.3.0_@ui-sdk+core@0.1.0-beta.17_react-dom@19.2.3_react@19.2.3__react@19.2.3/node_modules/@ui-sdk/react/dist/select.js
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var parts = createParts(select, {
	label: "div",
	input: "input",
	status: "div",
	item: "div",
	"item-indicator": "span",
	group: "div",
	"group-label": "div",
	separator: "div",
	clear: "button",
	arrow: "div"
});
var ContainerContext = import_react.createContext(void 0);
function useSelect() {
	return useHandle(select);
}
function Select({ children, container, ...options }) {
	const field = useFieldControl();
	const select$1 = usePrimitive(select, {
		...options,
		name: options.name ?? field?.name,
		disabled: options.disabled || field?.disabled
	});
	useControllerEntry(options.controller, select$1);
	learnLabels(select$1.api.internal, children, itemDecorations);
	const found = hasChild(children, SelectContent);
	const [placed, place] = usePlacedContent(!!options.items && !found);
	const own = placed || found;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HandleScope, {
		handle: select$1,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(ContainerContext.Provider, {
			value: container,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Placed, {
					value: place,
					children
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Placed, {
					value: null,
					children: options.items && !own && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, {})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormInputs, { handle: select$1 })
			]
		})
	});
}
var SelectLabel = parts.Label;
function SelectTrigger({ disabled, controller, render, ...props }) {
	const field = useFieldControl(props);
	const unconnected = () => renderElement("button", {
		type: "button",
		disabled,
		...props
	}, controlRender(field, "button", render), {
		open: false,
		disabled: !!disabled,
		readOnly: false,
		required: false,
		placeholder: true
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Connected, {
		primitive: select,
		controller,
		fallback: unconnected,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriggerPart, {
			field,
			disabled,
			render,
			...props
		})
	});
}
function TriggerPart({ field, disabled, render, children = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {}), ...props }) {
	const element = {
		...props,
		children,
		render: controlRender(field, "button", render)
	};
	return usePart(select, "trigger", {
		disabled,
		named: !!field || props["aria-labelledby"] != null
	}, element, "button");
}
var unselected = {
	value: null,
	label: "",
	labels: [],
	placeholder: true
};
function SelectValue({ placeholder, maxLabels, getMoreLabel, render, children, ...props }) {
	if (!useNearest(select)) return renderElement("span", {
		...props,
		children: children ?? placeholder ?? null
	}, render, unselected);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ValuePart, {
		part: {
			placeholder,
			maxLabels,
			getMoreLabel
		},
		render,
		props,
		children
	});
}
function ValuePart({ part, render, props, children }) {
	const select = useSelect();
	const { placeholder } = part;
	const content = (state) => typeof children === "function" ? children(state) : children ?? (state.placeholder ? placeholder ?? select.state.placeholder ?? null : state.label);
	return usePart(select, "value", part, {
		...props,
		children: content,
		render
	}, "span");
}
function SelectContent({ side, align, sideOffset, alignOffset, collisionPadding, arrowPadding, anchor, alignItemWithTrigger, keepMounted, container, render, children, ...props }) {
	usePlaceContent();
	const select = useSelect();
	const target = usePopupContainer(useOwnContainer(container, ContainerContext));
	const content = {
		side,
		align,
		sideOffset,
		alignOffset,
		collisionPadding,
		arrowPadding,
		anchor,
		alignItemWithTrigger,
		keepMounted
	};
	const body = (state) => typeof children === "function" ? children(state) : children ?? (state.items && select.state.items && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItems, { items: state.items }));
	const element = usePart(select, "content", content, {
		...props,
		children: body,
		render: sheetViewport(select, render)
	});
	return element && renderPopup(element, target);
}
function SelectList({ children = listItems, ...props }) {
	return usePart(select, "list", {}, {
		...props,
		children
	});
}
var listItems = (state) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItems, { items: state.items });
var SelectInput = parts.Input;
function SelectEmpty({ children, ...props }) {
	const content = (state) => typeof children === "function" ? children(state) : state.empty ? children : null;
	return usePart(select, "empty", {}, {
		...props,
		children: content
	});
}
var SelectStatus = parts.Status;
var SelectItem = parts.Item;
function SelectItemText({ children, ...props }) {
	const item = useAround(select, "item");
	if (!item) throw new Error("<SelectItemText> must be used inside <SelectItem>.");
	const label = item.label ?? item.value;
	const part = {
		id: item.value,
		text: textToMark(children, label)
	};
	const content = typeof children === "function" ? children : (state) => markSegments(state.segments);
	return usePart(select, "item-text", part, {
		...props,
		children: content
	}, "span");
}
function SelectSelectAll({ render, ...props }) {
	const select$2 = useSelect();
	select$2.instance.use(selectSelectAll);
	return usePart(select$2, "select-all", { id: selectAllKey(useAround(select, "group")?.id) }, {
		...props,
		render
	}, "div");
}
var SelectItemIndicator = parts.ItemIndicator;
var SelectItemIcon = /* @__PURE__ */ notLabel(function SelectItemIcon2({ mirror, render, ...props }) {
	const select$3 = useSelect();
	select$3.instance.use(selectItemIcons);
	return usePart(select$3, "item-icon", {
		id: import_react.useId(),
		mirror,
		item: useAround(select, "item")?.value
	}, {
		...props,
		render
	}, "span");
});
var itemDecorations = /* @__PURE__ */ new Set([SelectItemIndicator]);
function SelectValueIcon(props) {
	return useNearest(select) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValueIconPart, { ...props }) : null;
}
function SelectValueIconPart(props) {
	const select = useSelect();
	select.instance.use(selectItemIcons);
	return usePart(select, "value-icon", {}, props, "span");
}
var SelectGroup = parts.Group;
var SelectGroupLabel = parts.GroupLabel;
var SelectSeparator = parts.Separator;
var SelectClear = parts.Clear;
var SelectArrow = parts.Arrow;
function SelectItems({ items }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ListItems, {
		items,
		parts: listParts,
		keyOf: useSelect().api.internal.keyOf
	});
}
var listParts = {
	Item: SelectItem,
	Group: SelectGroup,
	GroupLabel: SelectGroupLabel,
	Separator: SelectSeparator
};
//#endregion
export { Select, SelectArrow, SelectClear, SelectContent, SelectEmpty, SelectGroup, SelectGroupLabel, SelectInput, SelectItem, SelectItemIcon, SelectItemIndicator, SelectItemText, SelectItems, SelectLabel, SelectList, SelectSelectAll, SelectSeparator, SelectStatus, SelectTrigger, SelectValue, SelectValueIcon, createSelectController };

//# sourceMappingURL=@ui-sdk_react_select.js.map