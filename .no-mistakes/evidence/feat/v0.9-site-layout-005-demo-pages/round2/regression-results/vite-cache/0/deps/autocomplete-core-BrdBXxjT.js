import { n as idPart } from "./attrs-CvYLpGET.js";
import { k as afterBind } from "./part-hGjkjwsP.js";
import { i as normalize, u as startsWord } from "./typeahead-DsmDQDRM.js";
import { t as createFilteredListbox } from "./listbox-KzQnSytA.js";
import { l as isApple } from "./platform-FRsfSue4.js";
import { n as listStep } from "./listbox-keyboard-C2d9vx21.js";
import { t as elements } from "./elements-CcYtK3K_.js";
import { n as direct, r as live } from "./live-xs5RnzQz.js";
import { b as takeTypedText } from "./form-Bamgn5O7.js";
import { d as listStepKeys, g as registerItem, h as positionAttrs, n as pressKeepsFocus } from "./press-keeps-focus-BtpEHnbt.js";
import { d as bindFieldName, i as createLoadMore, l as keepListing, r as announceResults, s as matchMode } from "./list-text-CUPRETn1.js";
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/text/fuzzy.js
var coverage = (needle, haystack) => .09 * needle.length / haystack.length;
function wordStartIndex(haystack, needle, from) {
	for (let index = from; index !== -1; index = haystack.indexOf(needle, index + 1)) if (startsWord(haystack, index)) return index;
	return -1;
}
function subsequenceScore(haystack, needle) {
	let position = 0;
	let previous = -2;
	let bonus = 0;
	let letters = 0;
	for (const char of needle) {
		if (char === " ") continue;
		const found = haystack.indexOf(char, position);
		if (found === -1) return 0;
		letters++;
		if (startsWord(haystack, found)) bonus += 1;
		if (found === previous + 1) bonus += 1;
		previous = found;
		position = found + 1;
	}
	if (!letters) return 0;
	return .1 + .4 * bonus / (2 * letters);
}
function fuzzyScore(text, query) {
	const needle = normalize(query);
	if (!needle) return 1;
	const haystack = normalize(text);
	if (haystack === needle) return 1;
	const index = haystack.indexOf(needle);
	if (index === 0) return .9 + coverage(needle, haystack);
	if (index > 0) return (wordStartIndex(haystack, needle, index) !== -1 ? .75 : .6) + coverage(needle, haystack);
	return subsequenceScore(haystack, needle);
}
function fuzzyFilter(item, query) {
	let best = fuzzyScore(item.label, query);
	for (const keyword of item.keywords ?? []) best = Math.max(best, fuzzyScore(keyword, query) * .95);
	return best;
}
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/lists/autocomplete-core.js
var engineFilter = (filter) => filter === "fuzzy" ? fuzzyFilter : filter;
function createAutocompleteCore(context, config) {
	const { id, store, options } = context;
	let mountsQueued = false;
	let cause = null;
	let asked;
	const query = () => asked ?? config.query();
	let heldQuery;
	const loadMore = createLoadMore({
		count: () => listbox.count(),
		status: () => store.get().status,
		onLoadMore: () => options().onLoadMore
	});
	const listbox = createFilteredListbox({
		store,
		focus: () => store.get().focusInList ? "real" : "virtual",
		items: config.items,
		emptyItems: config.emptyItems,
		toKey: (value) => String(value ?? ""),
		filter: () => engineFilter(config.filter()),
		rank: () => config.filter() === "fuzzy" || typeof config.filter() === "function",
		query,
		loop: () => options().loop ?? true,
		skipDisabled: true,
		active: () => store.get().open,
		onHighlight: config.onHighlight,
		onLastReached: loadMore.reached,
		container: config.container,
		scrollRoot: config.scrollRoot,
		onRegister() {
			if (mountsQueued) return;
			mountsQueued = true;
			afterBind(() => {
				mountsQueued = false;
				store.set({ mounts: store.get().mounts + 1 });
			});
		}
	});
	keepListing(store, listbox);
	const itemProps = (key) => context.props("item", key);
	function settledHighlight(fresh) {
		const { highlighted, settled } = store.get();
		if (!config.items() && !settled) return highlighted;
		const mode = config.autoHighlight();
		const auto = mode === "always" || mode === "typing" && query() !== "";
		const kept = highlighted !== null && listbox.entries().some((entry) => entry.key === highlighted);
		const best = auto ? config.preferred?.(listbox) ?? listbox.firstEnabled() ?? null : null;
		return fresh && auto ? best : kept ? highlighted : best;
	}
	function settle(fresh, why) {
		const target = settledHighlight(fresh);
		if (target !== store.get().highlighted) config.highlight(target, why);
	}
	function navigate(event) {
		const step = listStep(event, { apple: isApple() });
		if (step === void 0 || event.altKey && event.key === "ArrowUp") return false;
		if (!store.get().open) {
			if (!config.open || step !== 1 && step !== -1) return false;
			event.preventDefault();
			config.open(event, step === -1 ? "last" : "first");
			return true;
		}
		event.preventDefault();
		const key = listbox.stepKey(step);
		if (key !== void 0) config.highlight(key, {
			reason: "list-navigation",
			event
		});
		return true;
	}
	let previousQuery = config.query();
	let previous = store.get();
	store.subscribe(() => {
		const state = store.get();
		const before = previous;
		previous = state;
		const query2 = config.query();
		if (query2 !== previousQuery) {
			previousQuery = query2;
			const why = cause ?? { reason: "imperative" };
			cause = null;
			settle(true, why);
		} else if (state.mounts !== before.mounts && !config.settlesMount?.() || state.items !== before.items || state.settled !== before.settled) {
			const why = before.highlighted === null ? null : { reason: "item-removed" };
			if (state.highlighted !== before.highlighted) config.highlight(state.highlighted, why);
			else settle(false, why);
		}
	});
	context.onOptions(() => {
		if (heldQuery === void 0) return;
		const held = heldQuery;
		const why = cause;
		heldQuery = void 0;
		queueMicrotask(() => {
			if (config.query() === held) settle(true, why);
		});
	});
	let autoMode = config.autoHighlight();
	context.onOptions(() => {
		const mode = config.autoHighlight();
		if (mode === autoMode) return;
		autoMode = mode;
		queueMicrotask(() => settle(false, { reason: "imperative" }));
	});
	announceResults({
		store,
		query: config.query,
		count: () => listbox.count(),
		loading: () => store.get().status === "loading",
		shown: () => store.get().open,
		silent: () => elements(context, "status").length > 0,
		announcement: () => options().announcement
	});
	return {
		listbox,
		itemProps,
		settledHighlight,
		settle,
		navigate,
		loadMore,
		matchQuery: config.query,
		matchMode: () => matchMode(config.filter()),
		cause(reason, event) {
			cause = {
				reason,
				event
			};
		},
		settleFor(next) {
			heldQuery = config.query();
			asked = next;
			try {
				settle(true, cause);
			} finally {
				asked = void 0;
			}
		},
		hover(key, event) {
			if (event.pointerType === "touch" || !store.get().open || itemProps(key)?.disabled) return;
			if (store.get().highlighted !== key) config.highlight(key, {
				reason: "item-hover",
				event
			});
		},
		isEmpty: (state) => (!!config.items() || state.settled) && listbox.count() === 0,
		itemCount: () => listbox.count(),
		filterQuery: config.query,
		activeDescendant(state) {
			const { highlighted } = state;
			if (!state.open || state.focusInList || highlighted === null) return;
			if (!listbox.element(highlighted)?.isConnected) return;
			return `${id}-option-${idPart(highlighted)}`;
		}
	};
}
function fieldPart() {
	const text = (api, state) => api.internal.text(state);
	return {
		role: "combobox",
		focus: "native",
		keys: listStepKeys,
		attrs: (state, { id, api }) => ({
			id: `${id}-input`,
			value: text(api, state),
			autocomplete: "off",
			autocapitalize: "none",
			spellcheck: "false",
			"aria-expanded": String(state.open)
		}),
		live: live((state, { api }) => ({ "aria-activedescendant": api.internal.activeDescendant(state) })),
		on: {
			input: (event, { api, el }) => api.internal.typed(el, event),
			keydown: (event, { api }) => api.internal.onInputKeyDown(event)
		},
		bind(el, { api, id, store }) {
			bindFieldName(el, store, id);
			const input = el;
			let shown;
			const write = () => {
				const value = text(api, store.get());
				if (value === shown) return;
				shown = value;
				if (input.value !== value) input.value = value;
			};
			takeTypedText(input, () => [text(api, store.get())], () => api.internal.typed(input));
			write();
			return store.subscribe(write);
		}
	};
}
function optionPart() {
	return {
		props: {
			value: "string",
			label: "string",
			keywords: "list",
			disabled: "boolean",
			index: "number",
			group: {
				kind: "string",
				from: "group.id"
			}
		},
		role: "option",
		focus: "active-descendant",
		attrs: (state, { id, key, props, api }) => ({
			id: `${id}-option-${idPart(key)}`,
			tabindex: state.focusInList ? "-1" : void 0,
			"aria-disabled": props.disabled ? "true" : void 0,
			"aria-selected": void 0,
			...positionAttrs(props.index, api.internal.listbox),
			hidden: api.internal.listbox.matches(key, props) ? void 0 : "",
			"data-disabled": props.disabled ? "" : void 0
		}),
		direct: direct(["hidden"]),
		live: live((state, { key }) => ({
			"aria-selected": state.highlighted === key ? "true" : "false",
			"data-highlighted": state.highlighted === key ? "" : void 0
		})),
		on: {
			...pressKeepsFocus,
			pointermove: (event, { api, key }) => api.internal.hover(key, event)
		},
		press: ({ api, key }, event) => api.internal.press(key, event),
		bind(el, { api, key, props }) {
			const unregister = registerItem(el, {
				api,
				key,
				props
			});
			return () => {
				unregister();
				el.removeAttribute("data-highlighted");
				el.setAttribute("aria-selected", "false");
			};
		}
	};
}
//#endregion
export { fieldPart as n, optionPart as r, createAutocompleteCore as t };

//# sourceMappingURL=autocomplete-core-BrdBXxjT.js.map