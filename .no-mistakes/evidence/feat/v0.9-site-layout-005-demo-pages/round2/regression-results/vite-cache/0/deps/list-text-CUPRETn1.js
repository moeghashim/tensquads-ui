import { t as require_jsx_runtime } from "./jsx-runtime-BvRwSEMA.js";
import { o as deriveState } from "./primitive-JJVGzFyN.js";
import { E as sameValue } from "./part-hGjkjwsP.js";
import { t as trusted } from "./trusted-Dm-dT_rn.js";
import { u as sourceOf } from "./input-source-D3YsUL8V.js";
import { c as matchRanges, l as matchSegments } from "./typeahead-DsmDQDRM.js";
import { t as announce } from "./announce-XPcak99P.js";
import { r as later } from "./bound-keys-Q_8AC9rG.js";
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/lists/field-name.js
function fieldNameOf(el, id) {
	const labelledBy = el.getAttribute("aria-labelledby");
	if (labelledBy && labelledBy !== `${id}-label`) return { labelledBy };
	const labels = [...el.labels ?? []].map((label2) => label2.id).filter(Boolean);
	if (labels.length) return { labelledBy: labels.join(" ") };
	const label = el.getAttribute("aria-label");
	return label ? { label } : null;
}
function bindFieldName(el, store, id) {
	later(store, (draft) => {
		const next = fieldNameOf(el, id);
		if (JSON.stringify(next) !== JSON.stringify(store.get().fieldName)) draft.fieldName = next;
	});
}
function listName(state, id) {
	const named = state.labeled ? null : state.fieldName;
	return {
		"aria-labelledby": state.labeled ? `${id}-label` : named && "label" in named ? void 0 : named?.labelledBy ?? `${id}-input`,
		"aria-label": named && "label" in named ? named.label : void 0
	};
}
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/lists/listbox-listing.js
var noListing = {};
function keepListing(store, listbox, selection) {
	let last;
	deriveState({ store }, ["listing"], (state) => {
		const inputs = [...listbox.listingInputs(), ...selection?.inputs() ?? []];
		if (!last || !sameValue(inputs, last.inputs)) {
			const next = listbox.listing(selection?.entry);
			last = {
				inputs,
				listing: sameEntries(state.listing, next) ? state.listing : next
			};
		}
		return { listing: last.listing };
	}, { live: false });
}
function sameEntries(a, b) {
	for (const key in a) if (a[key] !== b[key]) return false;
	for (const key in b) if (typeof a[key] !== "string") return false;
	return true;
}
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/lists/listbox-search.js
function describeList(change) {
	if (change.type === "removed") return `${change.label} removed`;
	if (change.loading) return "Loading";
	if (!change.count) return "No results";
	return change.count === 1 ? "1 result" : `${change.count} results`;
}
function matchMode(filter) {
	return filter === "contains" || filter === "startsWith" || filter === "fuzzy" ? filter : void 0;
}
var unmatched = (text) => ({
	segments: [{
		text,
		match: false
	}],
	matched: false
});
function itemTextPart() {
	const memo = /* @__PURE__ */ new WeakMap();
	const stateOf = (api, key, text) => {
		const { matchQuery, matchMode: mode } = api.internal;
		const query = mode() ? matchQuery() : "";
		let cache = memo.get(api);
		if (!cache) memo.set(api, cache = /* @__PURE__ */ new Map());
		const last = cache.get(key);
		if (last && last.text === text && last.query === query) return last.state;
		const ranges = query.trim() ? matchRanges(text, query, mode()) : [];
		const state = ranges.length ? {
			segments: matchSegments(text, ranges),
			matched: true
		} : last && !last.state.matched && last.text === text ? last.state : unmatched(text);
		cache.set(key, {
			text,
			query,
			state
		});
		return state;
	};
	return {
		props: {
			text: "string",
			write: "boolean",
			id: "id"
		},
		state: (state, { api, key, props }) => stateOf(api, key, props.text),
		attrs: (state, { api, key, props }) => ({ "data-matched": stateOf(api, key, props.text).matched ? "" : void 0 }),
		bind(el, { api, key, props, store }) {
			if (!props.write) return;
			let written;
			const write = () => {
				const next = stateOf(api, key, props.text);
				if (next === written) return;
				written = next;
				el.replaceChildren(...next.segments.map(({ text, match }) => {
					if (!match) return text;
					const mark = el.ownerDocument.createElement("mark");
					mark.textContent = text;
					return mark;
				}));
			};
			write();
			const unsubscribe = store.subscribe(write);
			return () => {
				unsubscribe();
				el.textContent = props.text;
			};
		}
	};
}
var opensIntoList = (event) => !!event && trusted(event) && sourceOf(event) === "virtual";
var ANNOUNCE_DELAY = 500;
function announceResults({ store, query, count, loading, shown, silent, announcement }) {
	let timer;
	let previousQuery = query();
	let previousLoading = loading();
	let waiting = false;
	const say = () => {
		timer = void 0;
		if (!shown() || silent() || !query().trim()) return;
		const change = {
			type: "results",
			count: count(),
			query: query(),
			loading: loading()
		};
		const message = (announcement() ?? describeList)(change);
		if (message) announce(message);
		waiting = change.loading;
	};
	store.subscribe(() => {
		const next = query();
		const nowLoading = loading();
		const typed = next !== previousQuery;
		const arrived = previousLoading && !nowLoading && waiting;
		previousQuery = next;
		previousLoading = nowLoading;
		if (!typed && !arrived) return;
		clearTimeout(timer);
		timer = setTimeout(say, ANNOUNCE_DELAY);
	});
}
function createLoadMore({ count, status, onLoadMore }) {
	let requestedAt = -1;
	function reached() {
		const load = onLoadMore();
		const current = status();
		if (!load || current === "loading") return;
		if (count() === requestedAt && current !== "error") return;
		requestedAt = count();
		load();
	}
	function bind(el) {
		const onScroll = (event) => {
			const target = event.target;
			if (!(target instanceof HTMLElement)) return;
			if (target.scrollTop + target.clientHeight >= target.scrollHeight - 40) reached();
		};
		el.addEventListener("scroll", onScroll, {
			capture: true,
			passive: true
		});
		return () => el.removeEventListener("scroll", onScroll, { capture: true });
	}
	return {
		reached,
		bind
	};
}
//#endregion
//#region node_modules/.pnpm/@ui-sdk+react@0.1.0-beta.17_@types+react@19.3.0_@ui-sdk+core@0.1.0-beta.17_react-dom@19.2.3_react@19.2.3__react@19.2.3/node_modules/@ui-sdk/react/dist/list-text.js
var import_jsx_runtime = require_jsx_runtime();
function markSegments(segments) {
	return segments.map(({ text, match }, index) => match ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("mark", { children: text }, index) : text);
}
function textToMark(children, label) {
	return typeof children === "string" ? children : label ?? "";
}
//#endregion
export { describeList as a, opensIntoList as c, bindFieldName as d, listName as f, createLoadMore as i, keepListing as l, textToMark as n, itemTextPart as o, announceResults as r, matchMode as s, markSegments as t, noListing as u };

//# sourceMappingURL=list-text-CUPRETn1.js.map