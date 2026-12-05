"use client";
import { r as __toESM } from "./chunk-BoAXSpZd.js";
import { t as require_react } from "./react.js";
import { t as require_jsx_runtime } from "./jsx-runtime-BvRwSEMA.js";
import { a as deriveFromOptions, s as createController, t as definePrimitive } from "./primitive-JJVGzFyN.js";
import { l as onProps, x as selects } from "./part-hGjkjwsP.js";
import { r as selectEvent, t as isComposing } from "./events-BafrhMsG.js";
import { n as createChange } from "./input-source-D3YsUL8V.js";
import { n as filterAttribute } from "./listbox-KzQnSytA.js";
import { c as initialApple, n as ariaKeyshortcuts, o as formatShortcut } from "./platform-FRsfSue4.js";
import { n as isPromise, t as announcePending } from "./action-BK1QcUXY.js";
import { a as emptyPart, m as optionSeparatorPart, n as pressKeepsFocus, p as optionGroupPart, s as groupLabelPart, v as statusPart } from "./press-keeps-focus-BtpEHnbt.js";
import { f as listName, n as textToMark, o as itemTextPart, t as markSegments, u as noListing } from "./list-text-CUPRETn1.js";
import { r as optionIcon, t as itemIconPart } from "./item-icon-Dq-tr85T.js";
import { n as shortcuts } from "./shortcuts-9vAJ1u2a.js";
import { n as bindPartShortcut, r as shortcutOf, t as adoptPlatform } from "./shortcut-slot-DnNR4lx1.js";
import { f as usePart, l as useAround, n as createParts, p as usePrimitive, u as useHandle } from "./use-primitive-ByaYthYR.js";
import { t as useControllerEntry } from "./controller-target-CkxnO51W.js";
import { n as fieldPart, r as optionPart, t as createAutocompleteCore } from "./autocomplete-core-BrdBXxjT.js";
import { a as usePlaceContent, n as hasChild, o as usePlacedContent, t as Placed } from "./children-DN9c3ioa.js";
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/components/command/command-data.js
var asCommand = (entry) => typeof entry === "string" ? {
	value: entry,
	label: entry
} : entry;
function* commandsAt(items) {
	for (const entry of items) if (typeof entry === "string" || !("type" in entry)) yield asCommand(entry);
	else if (entry.type === "group") for (const child of entry.items) yield asCommand(child);
}
function pageItems(items, pages) {
	let level = items;
	for (const page of pages) {
		if (!level) return;
		let next;
		for (const command of commandsAt(level)) if (command.value === page) next = command.items;
		level = next;
	}
	return level;
}
function findCommand(items, value) {
	if (!items) return;
	for (const command of commandsAt(items)) {
		if (command.value === value) return command;
		const nested = findCommand(command.items, value);
		if (nested) return nested;
	}
}
function commandShortcuts(items) {
	const found = [];
	const visit = (level) => {
		for (const command of commandsAt(level)) {
			if (command.shortcut && !command.disabled) found.push({
				value: command.value,
				shortcut: command.shortcut
			});
			if (command.items) visit(command.items);
		}
	};
	if (items) visit(items);
	return found;
}
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/components/command/command-api.js
function initialCommandState(options) {
	return {
		open: true,
		value: options.value !== void 0 ? options.value : options.defaultValue ?? null,
		highlighted: null,
		query: options.query ?? options.defaultQuery ?? "",
		pages: options.pages ?? options.defaultPages ?? [],
		queries: [],
		items: options.items,
		status: options.status ?? "idle",
		pending: [],
		error: null,
		apple: initialApple(),
		mounts: 0,
		settled: false,
		focusInList: false,
		groupLabels: [],
		fieldName: null,
		listing: noListing
	};
}
function syncCommandState(options) {
	return {
		items: options.items,
		status: options.status ?? "idle",
		...options.value === void 0 ? {} : { value: options.value },
		...options.query === void 0 ? {} : { query: options.query },
		...options.pages === void 0 ? {} : { pages: options.pages }
	};
}
var currentPage = (state) => state.pages.at(-1) ?? null;
function commandApiBody(context) {
	const { id, store, options, element } = context;
	announcePending(context, () => store.get().pending.length > 0);
	const change = createChange(context);
	const itemProps = (key) => context.props("item", key);
	const items = () => pageItems(store.get().items, store.get().pages);
	const indexOf = (key) => key === null ? -1 : core.listbox.entries().findIndex((entry) => entry.key === key);
	function highlight(key, why) {
		if (key === store.get().value) return false;
		if (why) return change("value", key, {
			reason: why.reason,
			event: why.event,
			index: indexOf(key)
		});
		if (options().value === void 0) store.set({ value: key });
		return false;
	}
	let awaiting = null;
	const emptyItems = () => store.get().pages.length ? void 0 : options().emptyItems;
	const core = createAutocompleteCore(context, {
		query: () => store.get().query,
		items,
		emptyItems,
		filter: () => options().filter ?? "fuzzy",
		autoHighlight: () => options().autoHighlight === false ? false : "always",
		highlight,
		container: () => element("list"),
		scrollRoot: () => element("root"),
		settlesMount: () => awaiting !== null
	});
	function setQuery(query, reason, event) {
		core.cause(reason, event);
		return change("query", query, {
			reason,
			event
		});
	}
	function search(query, reason, event) {
		const changed = setQuery(query, reason, event);
		if (changed && options().query !== void 0 && options().value !== void 0 && options().filter !== false) core.settleFor(query);
		return changed;
	}
	let pageCause = null;
	function push(page, reason, event) {
		const { pages, query, queries } = store.get();
		pageCause = {
			reason,
			event
		};
		if (!change("pages", [...pages, page], {
			reason,
			event
		})) return false;
		store.set({ queries: [...queries.slice(0, pages.length), query] });
		setQuery("", reason, event);
		return true;
	}
	function pop(reason, event) {
		const { pages, queries } = store.get();
		if (!pages.length) return false;
		pageCause = {
			reason,
			event
		};
		if (!change("pages", pages.slice(0, -1), {
			reason,
			event
		})) return false;
		store.set({ queries: queries.slice(0, pages.length - 1) });
		setQuery(queries[pages.length - 1] ?? "", reason, event);
		return true;
	}
	function run(key, { event, reason = "item-press" }) {
		const props = itemProps(key);
		const data = findCommand(store.get().items, key) ?? findCommand(options().emptyItems, key);
		if (!props && !data) return;
		if (props?.disabled || data?.disabled || store.get().pending.includes(key)) {
			if (event?.type === "click") event.preventDefault();
			return;
		}
		if (store.get().error?.key === key) store.set({ error: null });
		const selection = event && !event.defaultPrevented ? event : selectEvent();
		const results = [props?.onSelect?.(selection)];
		const page = props?.page ?? (data?.items ? data.value : void 0);
		if (!selection.defaultPrevented) if (page !== void 0) push(page, reason, event);
		else results.push(options().onAction?.(key, { event }));
		const pending = results.filter(isPromise);
		if (!pending.length) return;
		store.set({ pending: [...store.get().pending, key] });
		const settled = () => store.get().pending.filter((other) => other !== key);
		Promise.all(pending).then(() => store.set({ pending: settled() }), (failure) => store.set({
			pending: settled(),
			error: {
				key,
				reason: failure
			}
		}));
	}
	function onInputKeyDown(event) {
		if (core.navigate(event)) return;
		const { value, query, pages } = store.get();
		switch (event.key) {
			case "Enter": {
				if (value === null) {
					if (!isComposing(event)) event.preventDefault();
					return;
				}
				const el = core.listbox.element(value);
				if (el?.matches("a[href]")) el.click();
				else run(value, { event });
				event.preventDefault();
				return;
			}
			case "Escape":
				if (!query && !pages.length) return;
				event.preventDefault();
				if (query) search("", "escape-key", event);
				else pop("escape-key", event);
				return;
			case "Backspace": if (!event.target.value && pages.length) {
				event.preventDefault();
				pop("back", event);
			}
		}
	}
	deriveFromOptions(context, ["highlighted"], (synced, state) => "value" in synced && synced.value !== state.highlighted ? { highlighted: synced.value } : void 0);
	let previousValue = store.get().value;
	let previousPages = store.get().pages;
	let previousMounts = store.get().mounts;
	store.subscribe(() => {
		const state = store.get();
		if (state.value !== state.highlighted || state.value !== previousValue) {
			previousValue = state.value;
			core.listbox.highlight(state.value);
		}
		if (state.pages !== previousPages) {
			previousPages = state.pages;
			const why = pageCause ?? { reason: "imperative" };
			pageCause = null;
			if (items()) core.settle(true, why);
			else awaiting = why;
		} else if (awaiting && state.mounts !== previousMounts) {
			const why = awaiting;
			awaiting = null;
			core.settle(true, why);
		}
		previousMounts = state.mounts;
	});
	function bindDataShortcuts(el) {
		let bound;
		let offs = [];
		const sync = () => {
			const { items: items2 } = store.get();
			if (items2 === bound) return;
			bound = items2;
			offs.forEach((off) => off());
			offs = commandShortcuts(items2).map(({ value, shortcut }) => shortcuts.register(shortcut, (event) => run(value, {
				event,
				reason: "shortcut"
			}), { layer: el }));
		};
		sync();
		const unsubscribe = store.subscribe(sync);
		return () => {
			unsubscribe();
			offs.forEach((off) => off());
		};
	}
	function bindItemShortcut(el, key, onProps) {
		return bindPartShortcut(() => {
			const props = itemProps(key);
			return props?.data || findCommand(store.get().items, key)?.shortcut ? void 0 : props?.shortcut;
		}, (event) => run(key, {
			event,
			reason: "shortcut"
		}), { layer: el }, onProps);
	}
	const api = {
		id,
		getValue: () => store.get().value,
		setValue: (value, { reason = "imperative", event } = {}) => highlight(value, {
			reason,
			event
		}),
		getQuery: () => store.get().query,
		setQuery: (query, { reason = "imperative", event } = {}) => search(query, reason, event),
		getPages: () => store.get().pages,
		setPages(pages, { reason = "imperative", event } = {}) {
			pageCause = {
				reason,
				event
			};
			return change("pages", pages, {
				reason,
				event
			});
		},
		push: (page, { reason = "imperative", event } = {}) => push(page, reason, event),
		pop: ({ reason = "imperative", event } = {}) => pop(reason, event),
		run(value) {
			const key = value ?? store.get().value;
			if (key !== null) run(key, {});
		},
		focus: () => element("input")?.focus(),
		internal: {
			...core,
			options,
			itemProps,
			run,
			press: (key, event) => run(key, { event }),
			text: (state) => state.query,
			typed: (el, event) => search(el.value, "input-change", event),
			onInputKeyDown,
			onCurrentPage: (state, page) => page === void 0 || page === currentPage(state),
			shortcutOf: (el) => shortcutOf(context, "item", el),
			bindDataShortcuts,
			bindItemShortcut,
			syncPlatform: () => adoptPlatform(store)
		}
	};
	if (store.get().value !== null) core.listbox.highlight(store.get().value);
	core.settle(false, null);
	return api;
}
var commandApi = commandApiBody;
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/components/command/command-parts.js
var noCommands = [];
function itemState(state, key, props) {
	return {
		highlighted: state.highlighted === key,
		disabled: !!props.disabled,
		pending: state.pending.includes(key),
		error: state.error?.key === key ? state.error.reason : void 0
	};
}
var unreadByItems = {
	open: [],
	value: [],
	query: [],
	queries: [],
	items: [],
	status: [],
	mounts: [],
	settled: [],
	groupLabels: [],
	fieldName: []
};
var field = fieldPart();
var option = optionPart();
var commandSlots = (slot) => ({
	root: slot({
		state: (state) => ({
			page: currentPage(state),
			loading: state.status === "loading"
		}),
		attrs: (state) => ({ "data-loading": state.status === "loading" ? "" : void 0 }),
		bind(el, { api }) {
			api.internal.syncPlatform();
			return api.internal.bindDataShortcuts(el);
		}
	}),
	input: slot({
		...field,
		keys: [
			...field.keys,
			"Enter",
			"Escape",
			"Backspace"
		],
		state: (state) => ({ page: currentPage(state) }),
		attrs: (state, context) => ({
			...field.attrs(state, context),
			type: "text",
			"aria-autocomplete": "list",
			"aria-controls": `${context.id}-list`
		}),
		bind(el, context) {
			return field.bind(el, context);
		}
	}),
	list: slot({
		role: "listbox",
		keys: { none: "The search field handles them, and keeps focus while they move the highlight." },
		state: (state, { api }) => ({
			status: state.status,
			items: api.internal.listbox.visibleData()?.list ?? noCommands
		}),
		attrs: (state, { id }) => ({
			id: `${id}-list`,
			...listName(state, id),
			"aria-busy": state.status === "loading" ? "true" : void 0
		}),
		on: pressKeepsFocus,
		bind(el, { api, store }) {
			let active = true;
			queueMicrotask(() => active && store.set({ settled: true }));
			api.internal.syncPlatform();
			const unloading = api.internal.loadMore.bind(el);
			return () => {
				active = false;
				unloading();
				store.set({ settled: false });
			};
		}
	}),
	item: slot({
		...option,
		props: {
			value: "id",
			label: "string",
			keywords: "list",
			disabled: "boolean",
			shortcut: "string",
			page: "string",
			index: "number",
			onSelect: "action",
			group: {
				kind: "string",
				from: "group.id"
			},
			inPage: {
				kind: "string",
				from: "page.value"
			},
			data: "boolean"
		},
		selects: selects({
			highlighted: ({ key }) => [key],
			listing: ({ key }) => [key],
			pending: ({ key }) => [key],
			...unreadByItems
		}),
		present: (state, { props, api }) => api.internal.onCurrentPage(state, props.inPage),
		state: (state, { key, props }) => itemState(state, key, props),
		attrs: (state, context) => {
			const { key, props } = context;
			const pending = state.pending.includes(key);
			const attrs = option.attrs(state, context);
			return {
				...attrs,
				"aria-disabled": pending ? "true" : attrs["aria-disabled"],
				"aria-busy": pending ? "true" : void 0,
				"aria-keyshortcuts": props.shortcut ? ariaKeyshortcuts(props.shortcut, state.apple) : void 0,
				"data-pending": pending ? "" : void 0
			};
		},
		bind(el, context) {
			const unregister = option.bind(el, context);
			const unbindShortcut = context.api.internal.bindItemShortcut(el, context.key, (listener) => onProps(context, listener));
			return () => {
				unregister();
				unbindShortcut();
			};
		}
	}),
	"item-text": slot(itemTextPart()),
	"item-icon": slot(itemIconPart({
		component: "command",
		...optionIcon
	})),
	group: slot(optionGroupPart()),
	"group-label": slot(groupLabelPart()),
	separator: slot(optionSeparatorPart()),
	empty: slot(emptyPart()),
	status: slot(statusPart()),
	page: slot({
		props: { value: "string" },
		present: (state, { props }) => (props.value ?? null) === currentPage(state),
		role: "none"
	}),
	shortcut: slot({
		props: { shortcut: {
			kind: "string",
			from: "item"
		} },
		state: (state, { props }) => ({ text: props.shortcut ? formatShortcut(props.shortcut, state.apple) : "" }),
		attrs: () => ({
			"aria-hidden": "true",
			translate: "no"
		}),
		bind(el, { store, api, props }) {
			if (el.childNodes.length) return;
			const write = () => {
				const shortcut = props.shortcut ?? api.internal.shortcutOf(el);
				el.textContent = shortcut ? formatShortcut(shortcut, store.get().apple) : "";
			};
			write();
			const off = store.subscribe(write);
			return () => {
				off();
				el.textContent = "";
			};
		}
	})
});
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/components/command/command.js
function createCommandController() {
	return createController();
}
var command = /* @__PURE__ */ definePrimitive({
	name: "command",
	options: {
		value: "string",
		defaultValue: "string",
		onValueChange: "callback",
		query: "string",
		defaultQuery: "string",
		onQueryChange: "callback",
		pages: "list",
		defaultPages: "list",
		onPagesChange: "callback",
		onAction: "action",
		pendingAnnouncement: "string",
		items: "value",
		emptyItems: "value",
		filter: filterAttribute([
			"contains",
			"startsWith",
			"fuzzy"
		], "fuzzy"),
		autoHighlight: "boolean",
		loop: "boolean",
		status: "string",
		onLoadMore: "callback",
		announcement: "value",
		controller: "value"
	},
	state: initialCommandState,
	live: ["value", "highlighted"],
	controlled: [
		"value",
		"query",
		"pages"
	],
	sync: syncCommandState,
	api: commandApi,
	slots: (slot) => commandSlots(slot),
	agent: { actions: [
		"run",
		"setValue",
		"setQuery",
		"setPages"
	] }
});
//#endregion
//#region node_modules/.pnpm/@ui-sdk+react@0.1.0-beta.17_@types+react@19.3.0_@ui-sdk+core@0.1.0-beta.17_react-dom@19.2.3_react@19.2.3__react@19.2.3/node_modules/@ui-sdk/react/dist/command.js
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var parts = createParts(command, {
	input: "input",
	"item-icon": "span",
	group: "div",
	"group-label": "div",
	separator: "div",
	status: "div"
});
var PageContext = import_react.createContext(void 0);
var DataContext = import_react.createContext(false);
function useCommand() {
	return useHandle(command);
}
function Command({ value, defaultValue, onValueChange, query, defaultQuery, onQueryChange, pages, defaultPages, onPagesChange, onAction, pendingAnnouncement, items, emptyItems, filter, autoHighlight, loop, status, onLoadMore, announcement, controller, debug, children, ...props }) {
	const command$1 = usePrimitive(command, {
		value,
		defaultValue,
		onValueChange,
		query,
		defaultQuery,
		onQueryChange,
		pages,
		defaultPages,
		onPagesChange,
		onAction,
		pendingAnnouncement,
		items,
		emptyItems,
		filter,
		autoHighlight,
		loop,
		status,
		onLoadMore,
		announcement,
		controller,
		debug
	});
	useControllerEntry(controller, command$1);
	const found = typeof children !== "function" && hasChild(children, CommandList);
	const [placed, place] = usePlacedContent(typeof children !== "function" && !!items && !found);
	const own = placed || found;
	const content = (state) => typeof children === "function" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Placed, {
		value: place,
		children: children(state)
	}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Placed, {
		value: place,
		children
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Placed, {
		value: null,
		children: items && !own && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CommandList, {})
	})] });
	return usePart(command$1, "root", {}, {
		...props,
		children: content
	});
}
var CommandInput = parts.Input;
function CommandList({ children, ...props }) {
	usePlaceContent();
	const command = useCommand();
	const content = (state) => typeof children === "function" ? children(state) : children ?? (command.state.items ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CommandItems, { items: state.items }) : null);
	return usePart(command, "list", {}, {
		...props,
		children: content
	});
}
function CommandItem({ value, label, keywords, disabled, shortcut, page, index, onSelect, render, ...props }) {
	const command$2 = useCommand();
	const generated = import_react.useId();
	const group = useAround(command, "group")?.id;
	const inPage = import_react.useContext(PageContext);
	const data = import_react.useContext(DataContext);
	const key = value ?? generated;
	return usePart(command$2, "item", {
		id: key,
		value: key,
		label,
		keywords,
		disabled,
		shortcut,
		page,
		index,
		onSelect,
		group,
		inPage,
		data
	}, {
		...props,
		render
	});
}
function CommandItemText({ children, ...props }) {
	const item = useAround(command, "item");
	if (!item) throw new Error("<CommandItemText> must be used inside <CommandItem>.");
	const label = item.label ?? item.value;
	const part = {
		id: item.value,
		text: textToMark(children, label)
	};
	const content = typeof children === "function" ? children : (state) => markSegments(state.segments);
	return usePart(command, "item-text", part, {
		...props,
		children: content
	}, "span");
}
var CommandItemIcon = parts.ItemIcon;
function CommandShortcut({ shortcut, children = text, ...props }) {
	const inherited = useAround(command, "item")?.shortcut;
	return usePart(command, "shortcut", { shortcut: shortcut ?? inherited }, {
		...props,
		children
	}, "span");
}
var text = (state) => state.text;
function CommandPage({ value, children }) {
	const page = () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageContext.Provider, {
		value: value ?? null,
		children
	});
	return usePart(command, "page", { value }, { render: page });
}
var CommandGroup = parts.Group;
var CommandGroupLabel = parts.GroupLabel;
var CommandSeparator = parts.Separator;
function CommandEmpty({ children, ...props }) {
	const content = (state) => typeof children === "function" ? children(state) : state.empty ? children : null;
	return usePart(command, "empty", {}, {
		...props,
		children: content
	});
}
var CommandStatus = parts.Status;
function CommandItems({ items }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DataContext.Provider, {
		value: true,
		children: items.map((entry, index) => {
			if (typeof entry === "string") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CommandItem, {
				value: entry,
				children: entry
			}, entry);
			if ("type" in entry && entry.type === "separator") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CommandSeparator, {}, `separator-${index}`);
			if ("type" in entry && entry.type === "group") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CommandGroup, { children: [entry.label && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CommandGroupLabel, { children: entry.label }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CommandItems, { items: entry.items })] }, `group-${entry.label ?? index}`);
			return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CommandItem, {
				value: entry.value,
				label: entry.label,
				keywords: entry.keywords,
				disabled: entry.disabled,
				shortcut: entry.shortcut,
				children: entry.label
			}, entry.value);
		})
	});
}
//#endregion
export { Command, CommandEmpty, CommandGroup, CommandGroupLabel, CommandInput, CommandItem, CommandItemIcon, CommandItemText, CommandItems, CommandList, CommandPage, CommandSeparator, CommandShortcut, CommandStatus, createCommandController };

//# sourceMappingURL=@ui-sdk_react_command.js.map