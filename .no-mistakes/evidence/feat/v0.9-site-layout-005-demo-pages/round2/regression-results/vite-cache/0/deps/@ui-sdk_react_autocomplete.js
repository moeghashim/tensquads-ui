"use client";
import { r as __toESM } from "./chunk-BoAXSpZd.js";
import { t as require_react } from "./react.js";
import { t as require_jsx_runtime } from "./jsx-runtime-BvRwSEMA.js";
import { r as openAttrs } from "./attrs-CvYLpGET.js";
import { a as deriveFromOptions, s as createController, t as definePrimitive } from "./primitive-JJVGzFyN.js";
import { x as selects } from "./part-hGjkjwsP.js";
import { n as on } from "./events-BafrhMsG.js";
import { f as trackModality, l as restoreFocus, n as createChange, s as modalityOf } from "./input-source-D3YsUL8V.js";
import { i as normalize } from "./typeahead-DsmDQDRM.js";
import { a as highlightedValue, i as highlightFromCode, n as filterAttribute } from "./listbox-KzQnSytA.js";
import { t as listKeyDown } from "./listbox-keyboard-C2d9vx21.js";
import { t as elements } from "./elements-CcYtK3K_.js";
import { n as popupState, t as createPopup } from "./create-popup-DI1kKczN.js";
import { o as openerOf, r as deriveOpen } from "./popup-CnUmCOqH.js";
import { t as flagWhileBound } from "./bound-keys-Q_8AC9rG.js";
import { S as watchFieldsets, T as keepsValueOnReset, p as isDisabled, w as afterReset, y as submitImplicitly } from "./form-Bamgn5O7.js";
import { a as emptyPart, l as isLocked, m as optionSeparatorPart, n as pressKeepsFocus, o as formAttrs, p as optionGroupPart, r as arrowPart, s as groupLabelPart, v as statusPart } from "./press-keeps-focus-BtpEHnbt.js";
import { c as opensIntoList, n as textToMark, o as itemTextPart, t as markSegments, u as noListing } from "./list-text-CUPRETn1.js";
import { l as bindSheetInput, n as comboboxPreset } from "./popup-presets-DXJG_Jn7.js";
import { r as optionIcon, t as itemIconPart } from "./item-icon-Dq-tr85T.js";
import { a as listId, i as listContentPart, o as listPart, r as inputState, t as ListItems } from "./list-items-D7i-l3ie.js";
import { f as usePart, l as useAround, n as createParts, p as usePrimitive, t as HandleScope, u as useHandle } from "./use-primitive-ByaYthYR.js";
import { t as useControllerEntry } from "./controller-target-CkxnO51W.js";
import { a as sheetHeader, c as usePopupContainer, i as renderPopup, n as SheetHeaderContext, o as sheetViewport, r as inSheetHeader, s as useOwnContainer } from "./popup-B9--O7Gu.js";
import { n as fieldPart, r as optionPart, t as createAutocompleteCore } from "./autocomplete-core-BrdBXxjT.js";
import { n as pointerModalAttribute } from "./modal-attribute-CA5lRzFv.js";
import { a as usePlaceContent, n as hasChild, o as usePlacedContent, t as Placed } from "./children-DN9c3ioa.js";
import { i as useFieldControl, n as controlRender } from "./field-context-D3Lk3APG.js";
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/components/autocomplete/autocomplete-parts.js
var noSuggestions = [];
function contentState(state, { api }) {
	return {
		open: state.open,
		presentation: state.presentation,
		status: state.status,
		items: api.internal.listbox.visibleData()?.list ?? noSuggestions
	};
}
var field = fieldPart();
var unreadByItems = {
	open: [],
	mounted: [],
	value: [],
	query: [],
	initial: [],
	items: [],
	status: [],
	listed: [],
	labeled: [],
	inline: [],
	disabled: [],
	formDisabled: [],
	readOnly: [],
	required: [],
	name: [],
	form: [],
	mounts: [],
	settled: [],
	groupLabels: [],
	fieldName: [],
	presentation: [],
	trigger: [],
	payload: [],
	titled: [],
	described: [],
	modal: []
};
var autocompleteSlots = (slot) => ({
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
		...field,
		keys: (state) => [
			...field.keys,
			"Enter",
			"Escape",
			"Tab",
			...state.inline ? ["ArrowRight", "End"] : []
		],
		state: inputState,
		attrs: (state, context) => ({
			...field.attrs(state, context),
			name: state.name,
			form: state.form,
			"aria-autocomplete": state.inline ? "both" : "list",
			"aria-controls": state.mounted ? listId(state, context.id) : void 0,
			"aria-labelledby": state.labeled ? `${context.id}-label` : void 0,
			required: state.required ? "" : void 0,
			readonly: state.readOnly ? "" : void 0,
			disabled: state.disabled ? "" : void 0,
			...openAttrs(state.open),
			...formAttrs(state)
		}),
		on: {
			...field.on,
			focusin(event, { api, store }) {
				if (api.internal.options().openOnFocus && !store.get().open) api.internal.show({
					event,
					by: "keyboard",
					reason: "trigger-focus"
				});
			},
			focusout(event, { api, store }) {
				const next = event.relatedTarget;
				if (!store.get().open) return;
				if (!next && store.get().presentation === "sheet") return;
				if (next && (api.internal.ownsElement(next) || api.internal.contentElement()?.contains(next))) return;
				if (!next && !document.hasFocus()) return;
				api.internal.hide({
					reason: "focus-out",
					event
				});
			}
		},
		press({ api, store }, event) {
			if (store.get().open || !api.internal.options().openOnFocus) return;
			api.internal.show({
				event,
				by: openerOf(event),
				reason: "trigger-press"
			});
		},
		bind(el, context) {
			const { api, id } = context;
			const input = el;
			const cleanups = [
				field.bind(el, context),
				api.internal.bindReset(input),
				watchFieldsets(input, api.internal.setFormDisabled),
				bindSheetInput(el, {
					store: context.store,
					presentation: api.internal.presentation,
					open: (event) => api.internal.show({
						event,
						by: "touch",
						reason: "trigger-press"
					})
				})
			];
			return () => cleanups.forEach((cleanup) => cleanup());
		}
	}),
	trigger: slot({
		state: inputState,
		attrs: (state, { id }) => ({
			type: "button",
			tabindex: "-1",
			"aria-expanded": String(state.open),
			"aria-controls": state.mounted ? listId(state, id) : void 0,
			disabled: isDisabled(state) ? "" : void 0,
			...openAttrs(state.open),
			...formAttrs(state)
		}),
		on: pressKeepsFocus,
		press({ api, store }, event) {
			api.internal.inputElement()?.focus({ preventScroll: true });
			if (store.get().open) api.internal.hide({
				reason: "trigger-press",
				event
			});
			else api.internal.show({
				event,
				by: "pointer",
				reason: "trigger-press"
			});
		}
	}),
	clear: slot({
		props: { keepMounted: "boolean" },
		present: (state, { props }) => !!props.keepMounted || state.value !== "" && !isLocked(state),
		state: (state) => ({ disabled: isLocked(state) }),
		attrs: (state) => ({
			type: "button",
			tabindex: "-1",
			disabled: isDisabled(state) ? "" : void 0,
			"data-disabled": isLocked(state) ? "" : void 0
		}),
		on: pressKeepsFocus,
		press({ api }) {
			api.clear({ reason: "clear-press" });
			api.internal.inputElement()?.focus({ preventScroll: true });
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
		...optionPart(),
		selects: selects({
			highlighted: ({ key }) => [key],
			listing: ({ key }) => [key],
			...unreadByItems
		}),
		state: (state, { key, props }) => ({
			highlighted: state.highlighted === key,
			disabled: !!props.disabled
		})
	}),
	"item-text": slot(itemTextPart()),
	"item-icon": slot(itemIconPart({
		component: "autocomplete",
		...optionIcon
	})),
	group: slot(optionGroupPart()),
	"group-label": slot(groupLabelPart()),
	separator: slot(optionSeparatorPart()),
	empty: slot(emptyPart()),
	status: slot(statusPart()),
	arrow: slot(arrowPart())
});
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/components/autocomplete/autocomplete-api.js
var controlSlots = [
	"input",
	"trigger",
	"clear",
	"label"
];
function initialAutocompleteState(options) {
	const value = options.value ?? options.defaultValue ?? "";
	return {
		...popupState(options),
		value,
		query: value,
		initial: options.defaultValue ?? "",
		highlighted: null,
		items: options.items,
		status: options.status ?? "idle",
		listed: false,
		labeled: false,
		fieldName: null,
		inline: !!options.inlineComplete,
		disabled: !!options.disabled,
		formDisabled: false,
		readOnly: !!options.readOnly,
		required: !!options.required,
		name: options.name,
		form: options.form,
		mounts: 0,
		settled: false,
		focusInList: false,
		groupLabels: [],
		presentation: "popover",
		listing: noListing
	};
}
function syncAutocompleteState(options) {
	return {
		items: options.items,
		status: options.status ?? "idle",
		inline: !!options.inlineComplete,
		disabled: !!options.disabled,
		readOnly: !!options.readOnly,
		required: !!options.required,
		name: options.name,
		form: options.form,
		...options.defaultValue === void 0 ? {} : { initial: options.defaultValue },
		...options.open === void 0 ? {} : { open: options.open },
		...options.value === void 0 ? {} : { value: options.value }
	};
}
function autocompleteApiBody(context) {
	const { id, store, options, element } = context;
	deriveOpen(context, ["highlighted", "focusInList"], (open) => open ? void 0 : {
		highlighted: null,
		focusInList: false
	});
	const change = createChange(context);
	let requested = store.get().value;
	let openedBy = "imperative";
	let pendingHighlight = null;
	const inputElement = () => element("input");
	const contentElement = () => popup.element() ?? element("content");
	const editable = () => {
		const state = store.get();
		return !isDisabled(state) && !state.readOnly;
	};
	const completes = () => !!options().inlineComplete;
	function completionFor(text, listbox) {
		const needle = normalize(text);
		if (!needle) return;
		return listbox.entries().find((entry) => !listbox.disabled(entry) && normalize(entry.label).startsWith(needle));
	}
	const core = createAutocompleteCore(context, {
		query: () => store.get().query,
		items: () => store.get().items,
		emptyItems: () => options().emptyItems,
		filter: () => options().filter ?? "contains",
		autoHighlight: () => options().autoHighlight || completes() ? "typing" : false,
		preferred: (listbox) => completes() ? completionFor(store.get().query, listbox)?.key : void 0,
		highlight(key, why) {
			core.listbox.highlight(key, { event: why?.event });
			if (key !== null && completes() && why?.reason === "list-navigation") fillIn(key, why.event);
		},
		open(event, edge) {
			if (!event.altKey) pendingHighlight = edge;
			show({
				event,
				by: "keyboard"
			});
		},
		onHighlight: (key, index, event) => options().onHighlight?.(key, {
			index,
			event
		}),
		container: () => element("list") ?? contentElement(),
		scrollRoot: contentElement
	});
	deriveFromOptions(context, ["highlighted"], (synced, state) => {
		if (synced.items === state.items) return;
		return { highlighted: store.view({
			...state,
			...synced
		}, () => core.settledHighlight(false)) };
	});
	const ownsElement = (target) => controlSlots.some((slot) => elements(context, slot).some(({ el }) => el.contains(target)));
	const kit = createPopup(context, {
		preset: comboboxPreset,
		rules: () => ({
			trigger: inputElement,
			returnFocus: false,
			dismiss: (reason, { event }) => hide({
				reason,
				event
			}),
			contains: ownsElement,
			onOpenChange(open) {
				if (open) return;
				pendingHighlight = null;
				store.set({
					highlighted: null,
					focusInList: false
				});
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
	function setValue(value, reason, { event, query = value, item } = {}) {
		const state = store.get();
		if ((isDisabled(state) || state.readOnly) && reason !== "reset") return false;
		requested = value;
		core.cause(reason, event);
		if (value === state.value || change("value", value, {
			reason,
			event,
			...item && { item }
		})) {
			if (requested === value) store.set({ query });
			return true;
		}
		const input = inputElement();
		if (input && input.value !== state.value) input.value = state.value;
		return false;
	}
	function typed(input, event) {
		if (!editable()) return;
		const text = input.value;
		const insertion = event;
		const match = completes() && !insertion?.isComposing && !!insertion?.inputType?.startsWith("insert") && insertion.inputType !== "insertReplacementText" && input.selectionEnd === text.length ? completionFor(text, core.listbox) : void 0;
		const completed = match ? text + match.label.slice(text.length) : text;
		if (!setValue(completed, "input-change", {
			event,
			query: text
		})) return;
		if (match && completed !== text) {
			input.value = completed;
			input.setSelectionRange(text.length, completed.length);
		}
		if (!store.get().open && (event || input.matches(":focus"))) {
			if (text) pendingHighlight = "first";
			show({
				event,
				by: "keyboard",
				reason: "input-change"
			});
		}
	}
	function fillIn(key, event) {
		const label = core.listbox.find(key)?.label;
		const input = inputElement();
		const { query } = store.get();
		if (label === void 0 || !setValue(label, "list-navigation", {
			event,
			query
		})) return;
		if (!input) return;
		input.value = label;
		const start = normalize(label).startsWith(normalize(query)) ? query.length : label.length;
		input.setSelectionRange(start, label.length);
	}
	function submit(event) {
		options().onSubmit?.(store.get().value, { event });
		return !event?.defaultPrevented;
	}
	function choose(key, event) {
		const entry = core.listbox.find(key);
		if (!entry || core.listbox.disabled(entry) || !editable()) return false;
		setValue(entry.label, "item-press", {
			event,
			item: {
				value: entry.key,
				label: entry.label
			}
		});
		const input = inputElement();
		if (input && input.value !== store.get().value) input.value = store.get().value;
		hide({
			reason: "item-press",
			event
		});
		return true;
	}
	function press(key, event) {
		if (!choose(key, event) || !options().submitOnSelect) return;
		if (submit(event)) submitImplicitly(inputElement()?.form);
	}
	function onEnter(event) {
		const { open, highlighted } = store.get();
		if (open && highlighted !== null) {
			const el = core.listbox.element(highlighted);
			if (el?.matches("a[href]")) {
				event.preventDefault();
				return el.click();
			}
			if (!choose(highlighted, event)) return event.preventDefault();
			if (!options().submitOnSelect || !submit(event)) event.preventDefault();
			return;
		}
		if (open) hide({
			reason: "input-commit",
			event
		});
		if (!submit(event)) event.preventDefault();
	}
	function onInputKeyDown(event) {
		if (core.navigate(event)) return;
		const { open, value, query } = store.get();
		switch (event.key) {
			case "ArrowUp":
				if (event.altKey && open) {
					event.preventDefault();
					hide({
						reason: "escape-key",
						event
					});
				}
				return;
			case "ArrowDown":
				if (event.altKey && !open) {
					event.preventDefault();
					show({
						event,
						by: "keyboard"
					});
				}
				return;
			case "Enter": return onEnter(event);
			case "ArrowRight":
			case "End":
				if (completes() && value !== query && !event.shiftKey) {
					core.cause("input-change", event);
					store.set({ query: value });
				}
				return;
			case "Escape":
				if (open && value !== query && setValue(query, "escape-key", { event })) {
					const input = inputElement();
					if (input) input.value = query;
				}
				return;
			case "Tab": if (open) hide({
				reason: "focus-out",
				event
			});
		}
	}
	function bindReset(el) {
		return on(el.ownerDocument, "reset", (event) => {
			if (event.target !== el.form || keepsValueOnReset(options().value, options().defaultValue)) return;
			afterReset(event, () => {
				const { initial } = store.get();
				setValue(initial, "reset");
				if (el.value !== store.get().value) el.value = store.get().value;
			});
		}, { capture: true });
	}
	const api = {
		id,
		isOpen: kit.isOpen,
		setOpen: kit.setOpen,
		open: kit.open,
		close: kit.close,
		toggle: kit.toggle,
		getValue: () => store.get().value,
		setValue: (value, { reason = "imperative", event } = {}) => value !== store.get().value && setValue(value, reason, { event }),
		clear: ({ reason = "imperative", event } = {}) => store.get().value !== "" && setValue("", reason, { event }),
		getHighlighted: () => highlightedValue(core.listbox, store.get().highlighted),
		highlight: (value) => store.get().open && highlightFromCode(core.listbox, value === null ? null : String(value), store.get().highlighted),
		focus: () => inputElement()?.focus(),
		internal: {
			...core,
			options,
			popup,
			presentation,
			show,
			hide,
			press,
			typed,
			onInputKeyDown,
			ownsElement,
			bindReset,
			inputElement,
			anchorElement: inputElement,
			contentElement,
			arrowElement: () => element("arrow"),
			text: (state) => state.value,
			itemProps: (key) => context.props("item", key),
			setFormDisabled: (formDisabled) => store.set({ formDisabled }),
			initialFocus() {
				const target = pendingHighlight;
				pendingHighlight = null;
				if (store.get().focusInList) {
					const first = core.listbox.firstEnabled();
					if (first === void 0) return contentElement();
					core.listbox.highlight(first, { focus: false });
					return core.listbox.element(first) ?? contentElement();
				}
				if (target === "first" && store.get().query) core.settle(true, null);
				else if (target) core.listbox.highlight(core.listbox.stepKey(target) ?? null);
				return store.get().presentation === "sheet" ? inputElement() : void 0;
			},
			onListKeyDown(event) {
				if (!store.get().focusInList || event.target === inputElement()) return;
				listKeyDown(event, {
					listbox: core.listbox,
					highlighted: store.get().highlighted,
					choose: press,
					focusInput() {
						store.set({ focusInList: false });
						inputElement()?.focus({ preventScroll: true });
					}
				});
			},
			contentProps: (key) => kit.internal.contentProps(key)
		}
	};
	deriveFromOptions(context, ["query"], (synced, state) => "value" in synced && synced.value !== state.value && synced.value !== requested ? { query: synced.value } : void 0);
	let previousValue = store.get().value;
	store.subscribe(() => {
		const { value } = store.get();
		if (value === previousValue) return;
		previousValue = value;
		if (value === requested) return;
		requested = value;
		store.set({ query: value });
	});
	return api;
}
var autocompleteApi = autocompleteApiBody;
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/components/autocomplete/autocomplete.js
function createAutocompleteController() {
	return createController();
}
var autocomplete = /* @__PURE__ */ definePrimitive({
	name: "autocomplete",
	options: {
		container: "value",
		value: "string",
		defaultValue: "string",
		onValueChange: "callback",
		open: "boolean",
		defaultOpen: "boolean",
		onOpenChange: "callback",
		onOpenChangeComplete: "callback",
		onSubmit: "callback",
		items: "value",
		emptyItems: "value",
		filter: filterAttribute([
			"contains",
			"startsWith",
			"fuzzy"
		], "contains"),
		inlineComplete: "boolean",
		autoHighlight: "boolean",
		openOnFocus: "boolean",
		submitOnSelect: "boolean",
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
	state: initialAutocompleteState,
	live: ["highlighted"],
	controlled: ["open", "value"],
	sync: syncAutocompleteState,
	api: autocompleteApi,
	slots: (slot) => autocompleteSlots(slot),
	agent: { actions: [
		"setOpen",
		"setValue",
		"clear"
	] }
});
//#endregion
//#region node_modules/.pnpm/@ui-sdk+react@0.1.0-beta.17_@types+react@19.3.0_@ui-sdk+core@0.1.0-beta.17_react-dom@19.2.3_react@19.2.3__react@19.2.3/node_modules/@ui-sdk/react/dist/autocomplete.js
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var parts = createParts(autocomplete, {
	label: "label",
	trigger: "button",
	clear: "button",
	item: "div",
	"item-icon": "span",
	group: "div",
	"group-label": "div",
	separator: "div",
	status: "div",
	arrow: "div"
});
var ContainerContext = import_react.createContext(void 0);
function useAutocomplete() {
	return useHandle(autocomplete);
}
function Autocomplete({ children, container, ...options }) {
	const field = useFieldControl();
	const autocomplete$1 = usePrimitive(autocomplete, {
		...options,
		name: options.name ?? field?.name,
		disabled: options.disabled || field?.disabled
	});
	useControllerEntry(options.controller, autocomplete$1);
	const header = import_react.useState(null);
	const found = hasChild(children, AutocompleteContent);
	const [placed, place] = usePlacedContent(!!options.items && !found);
	const own = placed || found;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HandleScope, {
		handle: autocomplete$1,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ContainerContext.Provider, {
			value: container,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetHeaderContext.Provider, {
				value: header,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Placed, {
					value: place,
					children
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Placed, {
					value: null,
					children: options.items && !own && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AutocompleteContent, {})
				})]
			})
		})
	});
}
var AutocompleteLabel = parts.Label;
function AutocompleteInput({ render, ...props }) {
	const [header] = import_react.useContext(SheetHeaderContext);
	const input = usePart(autocomplete, "input", {}, {
		...props,
		render: controlRender(useFieldControl(props), "input", render)
	}, "input");
	return input && inSheetHeader(input, header);
}
var AutocompleteTrigger = parts.Trigger;
var AutocompleteClear = parts.Clear;
function AutocompleteContent({ side, align, sideOffset, alignOffset, collisionPadding, arrowPadding, anchor, keepMounted, container, render, children, ...props }) {
	usePlaceContent();
	const autocomplete = useAutocomplete();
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
	const body = (state) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [sheetHeader(autocomplete, setHeader), typeof children === "function" ? children(state) : children ?? (state.items && autocomplete.state.items && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AutocompleteList, {}))] });
	const element = usePart(autocomplete, "content", content, {
		...props,
		children: body,
		render: sheetViewport(autocomplete, render)
	});
	return element && renderPopup(element, target);
}
function AutocompleteList({ children = listItems, ...props }) {
	return usePart(autocomplete, "list", {}, {
		...props,
		children
	});
}
var listItems = (state) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AutocompleteItems, { items: state.items });
var AutocompleteItem = parts.Item;
function AutocompleteItemText({ children, ...props }) {
	const item = useAround(autocomplete, "item");
	if (!item) throw new Error("<AutocompleteItemText> must be used inside <AutocompleteItem>.");
	const part = {
		id: item.value,
		text: textToMark(children, item.label ?? item.value)
	};
	const content = typeof children === "function" ? children : (state) => markSegments(state.segments);
	return usePart(autocomplete, "item-text", part, {
		...props,
		children: content
	}, "span");
}
var AutocompleteItemIcon = parts.ItemIcon;
var AutocompleteGroup = parts.Group;
var AutocompleteGroupLabel = parts.GroupLabel;
var AutocompleteSeparator = parts.Separator;
function AutocompleteEmpty({ children, ...props }) {
	const content = (state) => typeof children === "function" ? children(state) : state.empty ? children : null;
	return usePart(autocomplete, "empty", {}, {
		...props,
		children: content
	});
}
var AutocompleteStatus = parts.Status;
var AutocompleteArrow = parts.Arrow;
function AutocompleteItems({ items }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ListItems, {
		items,
		parts: listParts,
		keyOf: String
	});
}
var listParts = {
	Item: AutocompleteItem,
	Group: AutocompleteGroup,
	GroupLabel: AutocompleteGroupLabel,
	Separator: AutocompleteSeparator
};
//#endregion
export { Autocomplete, AutocompleteArrow, AutocompleteClear, AutocompleteContent, AutocompleteEmpty, AutocompleteGroup, AutocompleteGroupLabel, AutocompleteInput, AutocompleteItem, AutocompleteItemIcon, AutocompleteItemText, AutocompleteItems, AutocompleteLabel, AutocompleteList, AutocompleteSeparator, AutocompleteStatus, AutocompleteTrigger, createAutocompleteController };

//# sourceMappingURL=@ui-sdk_react_autocomplete.js.map