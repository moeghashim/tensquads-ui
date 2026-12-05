import "./part-hGjkjwsP.js";
import { o as foldText, r as labelOf, s as leadingSpaces, t as createTypeahead } from "./typeahead-DsmDQDRM.js";
import { r as moveIndex, s as scrollToShow } from "./collection-H8lk_zh3.js";
import { i as isAfter, t as createOrder } from "./order-BnqfyhtZ.js";
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/lists/listbox-engine.js
function itemKey(value, itemToValue) {
	if (value === null || value === void 0) return "";
	if (itemToValue) return itemToValue(value);
	if (typeof value === "string") return value;
	if (typeof value === "object") {
		const own = value.value ?? value.id;
		if (own !== void 0 && own !== null && typeof own !== "object") return String(own);
	}
	return String(value);
}
function toListItem(entry) {
	return typeof entry === "string" ? {
		value: entry,
		label: entry
	} : entry;
}
var isGroup = (entry) => typeof entry === "object" && "type" in entry && entry.type === "group";
var isSeparator = (entry) => typeof entry === "object" && "type" in entry && entry.type === "separator";
function flattenData(data, toKey) {
	const entries = [];
	data.forEach((entry, index) => {
		if (isSeparator(entry)) return;
		if (isGroup(entry)) {
			for (const child of entry.items) entries.push(entryOf(toListItem(child), toKey, `group-${index}`));
			return;
		}
		entries.push(entryOf(toListItem(entry), toKey));
	});
	return entries;
}
function entryOf(item, toKey, group) {
	return {
		key: toKey(item.value),
		value: item.value,
		label: item.label,
		keywords: item.keywords,
		disabled: !!item.disabled,
		group
	};
}
function revealInList(el, stop) {
	for (let node = el.parentElement; node; node = node.parentElement) {
		const style = getComputedStyle(node);
		if (/(auto|scroll)/.test(style.overflowY) && node.scrollHeight > node.clientHeight) {
			const top = el.getBoundingClientRect().top - node.getBoundingClientRect().top - node.clientTop + node.scrollTop;
			const before = parseFloat(style.scrollPaddingTop) || 0;
			const after = parseFloat(style.scrollPaddingBottom) || 0;
			const shown = scrollToShow(node.scrollTop, node.clientHeight, top, el.offsetHeight, before, after);
			const scrollTop = Math.min(shown, node.scrollHeight - node.clientHeight);
			if (scrollTop !== node.scrollTop) node.scrollTop = scrollTop;
			return;
		}
		if (node === stop) return;
	}
}
function createListboxEngine(config, filtering) {
	const { store } = config;
	const focusMode = typeof config.focus === "function" ? config.focus : () => config.focus;
	const registry = createOrder();
	const known = /* @__PURE__ */ new Map();
	const typeahead = createTypeahead();
	const pinned = /* @__PURE__ */ new Set();
	let dataMemo;
	let emptyMemo;
	let visibleMemo;
	let composedMemo;
	let labelsVersion = 0;
	let mountsVersion = 0;
	const memoOf = (items, memo) => {
		if (memo?.data === items) return memo;
		const flat = flattenData(items, config.toKey);
		return {
			data: items,
			flat,
			byKey: new Map(flat.map((entry) => [entry.key, entry]))
		};
	};
	function data() {
		const items = config.items();
		if (!items) return;
		return dataMemo = memoOf(items, dataMemo);
	}
	function emptySource() {
		const items = config.emptyItems?.();
		return items && (emptyMemo = memoOf(items, emptyMemo));
	}
	function emptyData() {
		if (!config.items() || !(config.showEmpty?.() ?? !config.query().trim())) return;
		return emptySource();
	}
	function dataEntry(key) {
		return data()?.byKey.get(key) ?? emptySource()?.byKey.get(key);
	}
	function visibleData() {
		const source = emptyData() ?? data();
		if (!source) return;
		const query = config.query();
		const filter = config.filter();
		const rank = config.rank?.() ?? false;
		if (visibleMemo?.data !== source.data || visibleMemo.query !== query || visibleMemo.filter !== filter || visibleMemo.rank !== rank) {
			const list = filtering.data(source.data, query, filter, { rank });
			visibleMemo = {
				data: source.data,
				query,
				filter,
				rank,
				list,
				flat: flattenData(list, config.toKey)
			};
		}
		return visibleMemo;
	}
	function liveLabel(key, registered) {
		const meta = registered.meta();
		const label = meta.label ?? labelOf(registered.el);
		if (meta.pinned) return label;
		const previous = known.get(key);
		if (previous?.label !== label) {
			known.set(key, {
				...previous,
				label,
				value: meta.value
			});
			labelsVersion++;
		}
		return label;
	}
	function registeredEntry(key, registered) {
		const meta = registered.meta();
		return {
			key,
			value: meta.value,
			label: liveLabel(key, registered),
			keywords: meta.keywords,
			get disabled() {
				return !!registered.meta().disabled;
			},
			group: meta.group,
			pinned: meta.pinned
		};
	}
	const asked = /* @__PURE__ */ new Map();
	const shows = (key, meta) => !!data() || composedMatches(key, meta);
	function matches(key, meta) {
		asked.set(key, meta);
		return shows(key, meta);
	}
	function composedMatches(key, meta) {
		const registered = registry.get(key);
		const label = meta.label ?? (registered ? liveLabel(key, registered) : known.get(key)?.label) ?? (typeof meta.value === "string" ? meta.value : "");
		return filtering.matches({
			value: meta.value,
			label,
			keywords: meta.keywords
		}, config.query(), config.filter());
	}
	function dataEntries(flat) {
		if (!pinned.size) return flat;
		const first = flat.length ? registry.get(flat[0].key)?.el : void 0;
		const before = [];
		const after = [];
		for (const key of pinned) {
			const registered = registry.get(key);
			if (!registered?.el.isConnected) continue;
			(!!first?.isConnected && isAfter(registered.el, first) ? before : after).push(registeredEntry(key, registered));
		}
		return before.length || after.length ? [
			...before,
			...flat,
			...after
		] : flat;
	}
	function composedEntries() {
		const list = registry.list();
		const query = config.query();
		const filter = config.filter();
		if (composedMemo?.order === list && composedMemo.query === query && composedMemo.filter === filter && composedMemo.version === labelsVersion) return composedMemo.list;
		const result = list.map((registered) => registeredEntry(registered.key, registered)).filter((entry, index) => list[index].meta().pinned || composedMatches(entry.key, entry));
		composedMemo = {
			order: list,
			query,
			filter,
			version: labelsVersion,
			list: result
		};
		return result;
	}
	function entries() {
		const visible = visibleData();
		if (visible) return dataEntries(visible.flat);
		return composedEntries();
	}
	const disabled = (entry) => entry.disabled || !!config.blocked?.(entry);
	function find(key) {
		if (key === null) return;
		const fromData = dataEntry(key);
		if (fromData) return fromData;
		const registered = registry.get(key);
		if (registered) return registeredEntry(key, registered);
		const remembered = known.get(key);
		if (remembered) return {
			key,
			value: remembered.value,
			label: remembered.label,
			disabled: false
		};
	}
	function reveal(el, focus) {
		if (focusMode() === "real" && focus && config.active()) el.focus({ preventScroll: true });
		if (config.keepInView?.() !== false) revealInList(el, (config.scrollRoot ?? config.container)?.());
	}
	function highlight(key, { focus = true, event } = {}) {
		store.set({ highlighted: key });
		const list = entries();
		const index = key === null ? -1 : list.findIndex((entry) => entry.key === key);
		config.onHighlight?.(key, index, event);
		let last = list.length - 1;
		if (config.skipDisabled) while (last > 0 && list[last].disabled) last--;
		if (index !== -1 && index === last) config.onLastReached?.();
		if (key === null) return;
		const el = registry.get(key)?.el;
		if (el?.isConnected) reveal(el, focus);
	}
	function stepKey(step, { loop = config.loop() && Math.abs(Number(step)) === 1 } = {}) {
		const all = entries();
		const list = config.skipDisabled ? all.filter((entry) => !entry.disabled) : all;
		if (!list.length) return;
		const current = store.get().highlighted;
		const index = list.findIndex((entry) => entry.key === current);
		if (index !== -1 || typeof step !== "number") return list[moveIndex(index, step, list.length, loop)].key;
		const skipped = all.findIndex((entry) => entry.key === current);
		if (skipped !== -1) {
			const before = all.slice(0, skipped).filter((entry) => !entry.disabled).length;
			return list[moveIndex(step > 0 ? before - 1 : before, step, list.length, loop)].key;
		}
		return list[step > 0 ? 0 : list.length - 1].key;
	}
	function move(step, event) {
		const key = stepKey(step);
		if (key !== void 0) highlight(key, { event });
	}
	function search(char, from) {
		const list = entries().filter((entry) => !entry.pinned);
		const found = typeahead(char, list.map((entry) => disabled(entry) ? "" : entry.label), list.findIndex((entry) => entry.key === from));
		return found === -1 ? void 0 : list[found];
	}
	function focusLost(el) {
		const doc = el.ownerDocument;
		return !doc.activeElement || doc.activeElement === doc.body;
	}
	const moves = typeof MutationObserver === "undefined" ? void 0 : new MutationObserver(moved);
	function moved() {
		const key = store.get().highlighted;
		const el = key === null ? void 0 : registry.get(key)?.el;
		if (el?.isConnected && focusLost(el)) reveal(el, true);
	}
	function focusWhenMounted(key, el) {
		const shouldFocus = () => store.get().highlighted === key && config.active();
		if (focusMode() !== "real" || !shouldFocus() || el.ownerDocument.activeElement === el) return;
		queueMicrotask(() => {
			if (shouldFocus() && el.isConnected) reveal(el, true);
		});
	}
	function register(key, el, meta) {
		mountsVersion++;
		const entry = {
			key,
			el,
			meta
		};
		const remove = registry.add(entry);
		const current = meta();
		if (current.pinned) pinned.add(key);
		else {
			const previous = known.get(key);
			if (current.label !== void 0 && previous?.label !== current.label) labelsVersion++;
			known.set(key, {
				...previous,
				label: current.label ?? previous?.label ?? "",
				value: current.value,
				keywords: current.keywords,
				group: current.group
			});
		}
		queueMicrotask(() => {
			if (registry.get(key) !== entry || !entry.el.isConnected) return;
			liveLabel(key, entry);
			if (entry.el.parentNode) moves?.observe(entry.el.parentNode, { childList: true });
		});
		config.onRegister?.(key);
		focusWhenMounted(key, el);
		return () => {
			if (registry.get(key) !== entry) return;
			remove();
			mountsVersion++;
			pinned.delete(key);
			if (!registry.size()) moves?.disconnect();
			config.onRegister?.(key);
			queueMicrotask(() => left(key, el));
		};
	}
	function left(key, el) {
		if (registry.get(key) || dataEntry(key) || store.get().highlighted !== key) return;
		store.set({ highlighted: null });
		config.onHighlight?.(null, -1);
		if (focusMode() === "real" && config.active() && focusLost(el)) config.container?.()?.focus({ preventScroll: true });
	}
	return {
		entries,
		visibleData,
		dataItems: () => data()?.flat,
		find,
		disabled,
		isItemDisabled: (key) => !!find(key)?.disabled,
		highlight,
		move,
		stepKey,
		firstEnabled: () => entries().find((entry) => !entry.pinned && !disabled(entry))?.key,
		search,
		register,
		typing: () => typeahead.active(),
		resetTyping: () => typeahead.reset(),
		labelOf(key) {
			const fromData = dataEntry(key);
			if (fromData) return fromData.label;
			const registered = registry.get(key);
			if (registered) return liveLabel(key, registered);
			return known.get(key)?.label;
		},
		valueOf(key) {
			const fromData = dataEntry(key);
			if (fromData) return fromData.value;
			return registry.get(key)?.meta().value ?? known.get(key)?.value;
		},
		matches,
		listing(more) {
			const listing = {};
			let size;
			const shown = !data() && !!config.query().trim() ? new Set(composedEntries().map((entry) => entry.key)) : void 0;
			const add = (key, item, latest) => {
				if (typeof listing[key] === "string") return;
				const registered = registry.get(key);
				const meta = latest ? item : registered?.meta() ?? item;
				let entry = !shown || shown.has(key) || !registered?.el.isConnected && composedMatches(key, meta) ? "" : "-";
				if (meta.index !== void 0) entry += size ??= entries().length;
				if (more) entry += more(key, meta.value);
				listing[key] = entry;
			};
			for (const [key, item] of asked) add(key, item, true);
			for (const [key, item] of known) add(key, item, false);
			for (const entry of data()?.flat ?? []) add(entry.key, entry, false);
			for (const entry of emptySource()?.flat ?? []) add(entry.key, entry, false);
			return listing;
		},
		listingInputs: () => [
			config.items() ? pinned.size : mountsVersion,
			config.items() ? 0 : labelsVersion,
			config.query(),
			config.filter(),
			config.items(),
			config.emptyItems?.(),
			config.showEmpty?.(),
			config.rank?.()
		],
		selectable(group) {
			const keys = [];
			for (const entry of entries()) {
				if (entry.pinned || entry.disabled) continue;
				if (group !== void 0 && (registry.get(entry.key)?.meta().group ?? entry.group) !== group) continue;
				keys.push(entry.key);
			}
			return keys;
		},
		count() {
			let count = 0;
			for (const entry of entries()) if (!entry.pinned) count++;
			return count;
		},
		groupMatches(group) {
			if (data() || !config.query().trim()) return true;
			return registry.list().some((registered) => registered.meta().group === group && composedMatches(registered.key, registered.meta()));
		},
		element: (key) => registry.get(key)?.el,
		labelsVersion: () => labelsVersion,
		remember(key, label, value, keywords) {
			const current = known.get(key);
			const words = current?.keywords;
			const sameText = current?.label === label && (!keywords || words?.length === keywords.length && keywords.every((word, index) => word === words[index]));
			if (current && sameText) {
				if (current.value !== value) known.set(key, {
					...current,
					value
				});
				return;
			}
			known.set(key, {
				...current,
				label,
				value,
				...keywords && { keywords }
			});
			labelsVersion++;
		}
	};
}
var highlightable = (listbox, key) => listbox.entries().find((entry) => entry.key === key && !entry.pinned && !listbox.disabled(entry));
function highlightFromCode(listbox, key, current) {
	if (key === current || key !== null && !highlightable(listbox, key)) return false;
	listbox.highlight(key);
	return true;
}
function highlightedValue(listbox, key) {
	const entry = listbox.find(key);
	return entry && !entry.pinned ? entry.value ?? null : null;
}
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/lists/listbox.js
function textMatches(text, query, mode) {
	const needle = foldText(query.trim());
	if (!needle) return true;
	const haystack = foldText(text);
	return mode === "startsWith" ? haystack.startsWith(needle, leadingSpaces(haystack)) : haystack.includes(needle);
}
function itemScore(item, query, filter) {
	if (filter === false || filter === void 0 || !query.trim()) return 1;
	if (typeof filter === "function") {
		const result = filter(item, query);
		return typeof result === "number" ? Math.max(0, result) : result ? 1 : 0;
	}
	return [item.label, ...item.keywords ?? []].some((text) => textMatches(text, query, filter)) ? 1 : 0;
}
function itemMatches(item, query, filter) {
	return itemScore(item, query, filter) > 0;
}
function filterData(data, query, filter, { rank = false } = {}) {
	if (filter === false || filter === void 0 || !query.trim()) return data;
	if (rank) return rankData(data, query, filter);
	const result = [];
	let separator;
	const keep = (entry) => {
		if (separator && result.length) result.push(separator);
		separator = void 0;
		result.push(entry);
	};
	for (const entry of data) {
		if (isSeparator(entry)) {
			separator = entry;
			continue;
		}
		if (isGroup(entry)) {
			const items = entry.items.filter((child) => itemMatches(toListItem(child), query, filter));
			if (items.length) keep({
				...entry,
				items
			});
			continue;
		}
		if (itemMatches(toListItem(entry), query, filter)) keep(entry);
	}
	return result;
}
var byScore = (a, b) => b.score - a.score;
function rankData(data, query, filter) {
	const ranked = [];
	let separator;
	const keep = (entry, score) => {
		ranked.push({
			entry,
			score,
			separator: ranked.length ? separator : void 0
		});
		separator = void 0;
	};
	for (const entry of data) {
		if (isSeparator(entry)) {
			separator = entry;
			continue;
		}
		if (isGroup(entry)) {
			const items = [];
			for (const child of entry.items) {
				const score2 = itemScore(toListItem(child), query, filter);
				if (score2 > 0) items.push({
					entry: child,
					score: score2
				});
			}
			if (!items.length) continue;
			items.sort(byScore);
			keep({
				...entry,
				items: items.map((item) => item.entry)
			}, items[0].score);
			continue;
		}
		const score = itemScore(toListItem(entry), query, filter);
		if (score > 0) keep(entry, score);
	}
	const sorted = [...ranked].sort(byScore);
	if (sorted.some((item, index) => item !== ranked[index])) return sorted.map((item) => item.entry);
	return ranked.flatMap((item) => item.separator ? [item.separator, item.entry] : [item.entry]);
}
var filtering = {
	data: filterData,
	matches: itemMatches
};
function createFilteredListbox(config) {
	return createListboxEngine(config, filtering);
}
function filterAttribute(modes, fallback) {
	return (attribute) => {
		if (attribute === null) return;
		if (attribute === "false") return false;
		return modes.includes(attribute) ? attribute : fallback;
	};
}
//#endregion
export { highlightedValue as a, highlightFromCode as i, filterAttribute as n, itemKey as o, flattenData as r, revealInList as s, createFilteredListbox as t };

//# sourceMappingURL=listbox-KzQnSytA.js.map