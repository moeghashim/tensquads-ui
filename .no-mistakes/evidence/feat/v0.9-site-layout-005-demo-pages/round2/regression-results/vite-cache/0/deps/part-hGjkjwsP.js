import { n as on, o as enforceHidden, t as isComposing } from "./events-BafrhMsG.js";
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/kernel/dev-stub.js
function emit(_event) {}
function warn(_message, _from, _detail) {}
function note(_message, _from, _detail) {}
function warnMissing(slots, _from) {
	return slots;
}
function exposeShortcuts(_list) {}
function checkRoles(_slots, _from) {}
function expectControlled(_instance, _info, _current) {}
function forgetControlled(_instance) {}
function heardControlled(_instance, _options) {}
function measured(read) {
	read();
}
var isMeasuring = () => false;
function checkEvent(_reason, _event, _from) {}
function checkPrevented(_name, _prevented, _details, _from) {}
function checkControlled(_from, _keys, _options) {}
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/kernel/after-bind.js
var pending = /* @__PURE__ */ new Set();
function afterBind(write) {
	pending.add(write);
	queueMicrotask(() => {
		if (pending.delete(write)) write();
	});
}
function runBindWrites() {
	for (const write of pending) {
		pending.delete(write);
		write();
	}
}
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/kernel/store.js
var changedInPlace = /* @__PURE__ */ new WeakSet();
function sameValue(a, b) {
	if (Object.is(a, b)) return true;
	if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return false;
	if (changedInPlace.has(a) || changedInPlace.has(b)) return false;
	return a.every((item, index) => Object.is(item, b[index]));
}
var isPlainObject = (value) => {
	if (typeof value !== "object" || value === null) return false;
	const prototype = Object.getPrototypeOf(value);
	return prototype === Object.prototype || prototype === null;
};
function sameSlotState(a, b) {
	return sameWithin(a, b, void 0);
}
function sameWithin(a, b, open) {
	if (Object.is(a, b)) return true;
	const arrays = Array.isArray(a) && Array.isArray(b);
	if (!arrays && !(isPlainObject(a) && isPlainObject(b))) return false;
	if (open) {
		for (let index = 0; index < open.length; index += 2) if (open[index] === a && open[index + 1] === b) return true;
	}
	const within = open ?? [];
	within.push(a, b);
	try {
		if (arrays) {
			const left2 = a;
			const right2 = b;
			if (left2.length !== right2.length || changedInPlace.has(left2) || changedInPlace.has(right2)) return false;
			for (let index = 0; index < left2.length; index++) if (!sameWithin(left2[index], right2[index], within)) return false;
			return true;
		}
		const left = a;
		const right = b;
		const keys = Object.keys(left);
		if (keys.length !== Object.keys(right).length) return false;
		for (const key of keys) if (!(key in right) || !sameWithin(left[key], right[key], within)) return false;
		return true;
	} finally {
		within.length -= 2;
	}
}
function createStore(initial, live) {
	let state = initial;
	let renders2 = 0;
	let writes2 = 0;
	let followed;
	let merged;
	let reading = false;
	let viewed;
	const listeners = /* @__PURE__ */ new Set();
	const skipping = /* @__PURE__ */ new Map();
	let fanout;
	const store = {
		get() {
			return viewed ?? withFollowed();
		},
		set(patch, delivered = false) {
			if (followed && !delivered && !reading) {
				const over = withFollowed();
				if (over !== state) {
					const rest = { ...over };
					for (const key in patch) delete rest[key];
					store.set(rest, true);
				}
			}
			const changed = [];
			for (const key in patch) if (!sameValue(state[key], patch[key])) changed.push(key);
			if (!changed.length) return;
			const previous = state;
			state = {
				...state,
				...patch
			};
			notify(changed, previous, changed.every((key) => live.includes(key)), delivered);
		},
		subscribe(listener) {
			listeners.add(listener);
			return () => {
				listeners.delete(listener);
			};
		},
		setFanout(next) {
			fanout = next;
		},
		follow(read) {
			followed = read;
		},
		view(next, read) {
			const before = viewed;
			viewed = next;
			try {
				return read();
			} finally {
				viewed = before;
			}
		}
	};
	function withFollowed() {
		if (!followed || reading) return state;
		reading = true;
		let over;
		try {
			over = followed(state);
		} finally {
			reading = false;
		}
		if (!over) return state;
		if (merged?.state === state && merged.over === over) return merged.result;
		let result = state;
		for (const key in over) if (!sameValue(state[key], over[key])) {
			result = {
				...state,
				...over
			};
			break;
		}
		merged = {
			state,
			over,
			result
		};
		return result;
	}
	function notify(changed, previous, liveOnly, delivered) {
		if (!liveOnly) renders2++;
		if (!delivered) writes2++;
		const run = (listener) => listener(liveOnly, delivered, changed);
		listeners.forEach(run);
		for (const [skip, group] of skipping) if (!changed.length || changed.some((key) => !Object.hasOwn(skip, key))) group.forEach(run);
		fanout?.(changed, previous, run);
	}
	held$1.set(store, {
		state: () => state,
		renders: () => renders2,
		writes: () => writes2,
		touch: () => notify([], state, false, false),
		skipping
	});
	return store;
}
var held$1 = /* @__PURE__ */ new WeakMap();
function subscribeSkipping(store, skip, listener) {
	return join(held$1.get(store).skipping, skip, listener);
}
function join(groups, group, listener) {
	let members = groups.get(group);
	if (!members) groups.set(group, members = /* @__PURE__ */ new Set());
	members.add(listener);
	return () => {
		members.delete(listener);
		if (!members.size && groups.get(group) === members) groups.delete(group);
	};
}
var heldState = (store) => held$1.get(store).state();
var renders = (store) => held$1.get(store).renders();
var standFor = (owner, store) => {
	held$1.set(owner, held$1.get(store));
};
var touch = (store) => held$1.get(store).touch();
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/kernel/selects.js
var isReader = (values) => typeof values === "object" && values !== null && !Array.isArray(values);
var narrowedStores = /* @__PURE__ */ new WeakMap();
function narrowedOf(store) {
	const found = narrowedStores.get(store);
	if (found) return found;
	const narrowed = {
		selectors: /* @__PURE__ */ new Map(),
		selecting: /* @__PURE__ */ new Map()
	};
	narrowedStores.set(store, narrowed);
	store.setFanout((changed, previous, run) => {
		const state = store.get();
		for (const key of changed) {
			const movers = narrowed.selecting.get(key);
			if (!movers) continue;
			const notify = (value) => narrowed.selectors.get(`${String(key)}:${value}`)?.forEach(run);
			const before = previous[key];
			for (const [moved, naming] of movers) if (moved(before, state[key], notify) === true) naming.forEach(run);
		}
	});
	return narrowed;
}
function selects(reads) {
	const narrowing = Object.entries(reads).filter(([, values]) => isReader(values) || typeof values === "function" || values.length > 0);
	const valuesOf = (values, partView) => isReader(values) ? values.values(partView) : typeof values === "function" ? values(partView) : values;
	const selected = (part, props) => {
		const partView = view(part, props);
		return narrowing.map(([key, values]) => [key, valuesOf(values, partView)]);
	};
	return {
		reading(part, props) {
			const partView = view(part, props);
			return new Map(Object.entries(reads).flatMap(([key, values]) => isReader(values) ? [] : [[key, valuesOf(values, partView)]]));
		},
		selection(part, props) {
			const values = selected(part, props);
			return values.length ? JSON.stringify(values) : "";
		},
		subscribe(part, listener, props) {
			const cleanups = [subscribeSkipping(part.store, reads, listener)];
			for (const [key, values] of selected(part, props)) {
				const reader = reads[key];
				const moved = isReader(reader) ? reader.moved : eachMoved;
				cleanups.push(...values.map((value) => select(part.store, key, value, listener, moved)));
				if (moved !== eachMoved) cleanups.push(joinMover(part.store, key, moved, listener));
			}
			return () => cleanups.forEach((cleanup) => cleanup());
		}
	};
}
function select(store, key, value, listener, moved = eachMoved) {
	const leaveMover = joinMover(store, key, moved, () => {});
	const leave = join(narrowedOf(store).selectors, `${String(key)}:${value}`, listener);
	return () => {
		leave();
		leaveMover();
	};
}
function joinMover(store, key, moved, listener) {
	const { selecting } = narrowedOf(store);
	let movers = selecting.get(key);
	if (!movers) selecting.set(key, movers = /* @__PURE__ */ new Map());
	const leave = join(movers, moved, listener);
	return () => {
		leave();
		if (!movers.size && selecting.get(key) === movers) selecting.delete(key);
	};
}
function eachMoved(before, after, notify) {
	if (before == null) before = emptyLike(after, before);
	else if (after == null) after = emptyLike(before, after);
	if (isRecord(before) && isRecord(after)) {
		for (const name in before) if (!Object.hasOwn(after, name) || !Object.is(before[name], after[name])) notify(name);
		for (const name in after) if (!Object.hasOwn(before, name)) notify(name);
		return;
	}
	if (!Array.isArray(before) || !Array.isArray(after)) return [before, after].forEach(notify);
	let start = 0;
	let end = 0;
	while (start < before.length && before[start] === after[start]) start++;
	while (end < before.length - start && end < after.length - start && before[before.length - 1 - end] === after[after.length - 1 - end]) end++;
	for (const values of [before, after]) for (let index = start; index < values.length - end; index++) notify(values[index]);
}
var isRecord = (value) => !!value && Object.getPrototypeOf(value) === Object.prototype;
var noItems = [];
var noEntries = {};
var emptyLike = (other, missing) => Array.isArray(other) ? noItems : isRecord(other) ? noEntries : missing;
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/kernel/part.js
var ownerOf = (part) => part.owner;
var definitionOf = (part) => ownerOf(part).slots[part.slot];
var view = (part, props) => ({
	id: part.id,
	key: part.key,
	props,
	api: part.api
});
var context = (part, props = part.props) => ({
	el: part.el,
	id: part.id,
	key: part.key,
	props,
	store: part.store,
	api: part.api
});
function lease(part) {
	const { parts } = part.owner;
	const mapKey = `${part.slot}:${part.key}`;
	if (!parts.has(mapKey)) parts.set(mapKey, part);
	part.leases++;
	let held2 = true;
	return () => {
		if (!held2) return;
		held2 = false;
		if (--part.leases) return;
		const { owner } = part;
		if (!owner.released.length) queueMicrotask(() => sweep(owner));
		owner.released.push(part);
	};
}
function provisional(part) {
	const { owner } = part;
	if (!owner.released.length) queueMicrotask(() => sweep(owner));
	owner.released.push(part);
}
function sweep(owner) {
	for (const part of owner.released) {
		const mapKey = `${part.slot}:${part.key}`;
		if (!part.leases && owner.parts.get(mapKey) === part) owner.parts.delete(mapKey);
	}
	owner.released = [];
}
function attrs(part, props = part.props, state = part.store.get()) {
	const definition = definitionOf(part);
	const context2 = view(part, props);
	const own = definition.attrs?.(state, context2);
	const declared = definition.role;
	const role = typeof declared === "function" ? declared(state, context2) : declared;
	const { name } = ownerOf(part);
	const result = {
		"data-slot": part.slot === "root" ? name : `${name}-${part.slot}`,
		...declared === void 0 ? void 0 : { role },
		...own
	};
	if (declared !== void 0) result.role = role;
	return aliased(part, result);
}
var authorOwned = /* @__PURE__ */ new Set([
	"aria-label",
	"aria-labelledby",
	"aria-description",
	"title",
	"autocomplete",
	"autocapitalize",
	"autocorrect",
	"spellcheck",
	"inputmode",
	"enterkeyhint"
]);
function yieldToAuthor(attrs2, given) {
	let result;
	for (const name in attrs2) if (attrs2[name] !== void 0 && authorOwned.has(name) && given(name)) (result ??= { ...attrs2 })[name] = void 0;
	return result ?? attrs2;
}
var madeLabel = (value) => typeof value === "string" && value.split(/\s+/).every((id) => id.startsWith("ui-sdk-"));
function partState(part, props = part.props, state = part.store.get()) {
	return definitionOf(part).state?.(state, view(part, props)) ?? {};
}
function present(part, props = part.props, state = part.store.get()) {
	return definitionOf(part).present?.(state, view(part, props)) ?? true;
}
var held = (part) => part.leases > 0;
function liveAttrs(part, props = part.props) {
	return aliased(part, definitionOf(part).live?.read(part.store.get(), view(part, props)) ?? {});
}
var directNames = (part) => definitionOf(part).direct?.names;
var selectedKeys = (part, props = part.props) => definitionOf(part).selects?.selection(part, props) ?? "";
var skipNone = {};
function subscribe(part, listener, props = part.props) {
	const narrowed = definitionOf(part).selects;
	const cleanups = [lease(part), narrowed ? narrowed.subscribe(part, listener, props) : subscribeSkipping(part.store, skipNone, listener)];
	return () => cleanups.forEach((cleanup) => cleanup());
}
function handlers(part) {
	const { on: events, press: activate } = definitionOf(part);
	const result = {};
	for (const type in events) {
		const handler = events[type];
		result[type] = (event) => {
			if (event.defaultPrevented || ignoredKey(event)) return;
			ownerOf(part).sleeping?.wake();
			handler(event, context(part));
		};
	}
	if (typeof activate === "function" && !result.click) result.click = (event) => {
		if (!event.defaultPrevented) {
			ownerOf(part).sleeping?.wake();
			activate(context(part), event);
		}
	};
	return result;
}
function commit(part, props) {
	if (part.props === props) return;
	part.props = props;
	propsRendered(part);
}
function propsRendered(part) {
	part.propsListeners?.forEach((listener) => listener());
}
function onProps(part, listener) {
	const listeners = part.propsListeners ??= /* @__PURE__ */ new Set();
	listeners.add(listener);
	return () => {
		listeners.delete(listener);
	};
}
var hidingSlots = /* @__PURE__ */ new WeakMap();
function canHide(part) {
	const definition = definitionOf(part);
	let hides = hidingSlots.get(definition);
	if (hides === void 0) {
		hides = !!definition.attrs && "hidden" in definition.attrs(part.store.get(), view(part, part.props));
		hidingSlots.set(definition, hides);
	}
	return hides;
}
function bind(part, el, host = { by: "core" }) {
	const kept = part;
	const { parts } = kept.owner;
	const mapKey = `${part.slot}:${part.key}`;
	if (!part.el && (parts.get(mapKey) ?? kept) === kept) {
		parts.delete(mapKey);
		parts.set(mapKey, kept);
	}
	const binding = {};
	part.el = el;
	kept.binding = binding;
	const cleanups = [lease(kept)];
	if (canHide(part)) enforceHidden(el.ownerDocument);
	for (const [type, handler] of Object.entries(handlers(part))) if (host.by === "core" || host.attaches !== "all" && !host.attaches.includes(type)) cleanups.push(on(el, type, handler));
	const definition = definitionOf(part);
	if (definition.live) cleanups.push(definition.live.attach(part, el));
	if (host.by === "framework" && definition.direct) cleanups.push(definition.direct.attach(part, el));
	const early = definition.asleep?.(el, part);
	if (early) cleanups.push(early);
	const late = () => {
		const cleanup = definition.bind?.(el, part);
		if (cleanup) cleanups.push(cleanup);
	};
	const { sleeping } = kept.owner;
	if (sleeping && definition.bind) {
		sleeping.binds.add(late);
		cleanups.push(() => sleeping.binds.delete(late));
	} else late();
	if (definition.attrs && typeof MutationObserver !== "undefined") cleanups.push(followId(kept, el));
	return () => {
		cleanups.forEach((cleanup) => cleanup());
		if (kept.binding !== binding) return;
		part.el = kept.binding = void 0;
		if (kept.own !== void 0) readIdLater(kept);
	};
}
function ref(part, host) {
	const kept = part;
	if (kept.ref) return kept.ref;
	let current = null;
	let unbind = () => {};
	return kept.ref = (el) => {
		if (el === current) return;
		unbind();
		current = el;
		unbind = el ? bind(part, el, host) : () => {};
	};
}
var references = [
	"aria-activedescendant",
	"aria-controls",
	"aria-describedby",
	"aria-details",
	"aria-errormessage",
	"aria-flowto",
	"aria-labelledby",
	"aria-owns",
	"for",
	"headers"
];
var madeId = (part) => definitionOf(part).attrs?.(part.store.get(), view(part, {
	...part.props,
	id: void 0
})).id;
function aliased(part, attrs2) {
	const { owner } = part;
	if (!owner.named?.size || !references.some((name) => attrs2[name])) return attrs2;
	const aliases = aliasesOf(owner, part.store);
	if (!aliases.size) return attrs2;
	const result = { ...attrs2 };
	for (const name of references) {
		const ids = result[name];
		if (ids) result[name] = ids.split(" ").map((id) => aliases.get(id) ?? id).join(" ");
	}
	return result;
}
function aliasesOf(owner, store) {
	const version = renders(store);
	if (owner.aliases?.version === version) return owner.aliases.map;
	const map = /* @__PURE__ */ new Map();
	for (const part of owner.named) {
		const made = madeId(part);
		if (made !== void 0 && made !== part.own) map.set(made, part.own);
	}
	owner.aliases = {
		version,
		map
	};
	return map;
}
function followId(part, el) {
	if (el.hasAttribute("id") || part.own !== void 0) readIdLater(part);
	const observer = new MutationObserver(() => readIdLater(part));
	observer.observe(el, { attributeFilter: ["id"] });
	return () => observer.disconnect();
}
function readIdLater(part) {
	const { owner } = part;
	if (!owner.unread) {
		owner.unread = /* @__PURE__ */ new Set();
		afterBind(() => readIds(owner, part.store));
	}
	owner.unread.add(part);
}
function readIds(owner, store) {
	const parts = owner.unread;
	owner.unread = void 0;
	let renamed = owner.renamed === true;
	owner.renamed = void 0;
	for (const part of parts) renamed = rename(part, part.el && idOf(part.el)) || renamed;
	if (renamed) touch(store);
}
var idOf = (el) => el.localName === "form" ? el.getAttribute("id") : el.id;
function takeOwnId(part, id) {
	if (part.el || typeof id !== "string" || !definitionOf(part).attrs) return;
	if (rename(part, id)) ownerOf(part).renamed = true;
}
function rename(part, id) {
	const made = madeId(part);
	const own = id && id !== made ? id : void 0;
	if (own === part.own) return false;
	const { owner } = part;
	part.own = own;
	owner.named ??= /* @__PURE__ */ new Set();
	if (own === void 0) owner.named.delete(part);
	else owner.named.add(part);
	owner.aliases = void 0;
	return made !== void 0;
}
function ignoredKey(event) {
	return (event.type === "keydown" || event.type === "keyup") && (typeof event.key !== "string" || isComposing(event));
}
//#endregion
export { runBindWrites as A, isMeasuring as B, heldState as C, standFor as D, sameValue as E, emit as F, note as H, expectControlled as I, exposeShortcuts as L, checkEvent as M, checkPrevented as N, subscribeSkipping as O, checkRoles as P, forgetControlled as R, createStore as S, sameSlotState as T, warn as U, measured as V, warnMissing as W, subscribe as _, handlers as a, select as b, madeLabel as c, present as d, propsRendered as f, selectedKeys as g, references as h, directNames as i, checkControlled as j, afterBind as k, onProps as l, ref as m, authorOwned as n, held as o, provisional as p, commit as r, liveAttrs as s, attrs as t, partState as u, takeOwnId as v, renders as w, selects as x, yieldToAuthor as y, heardControlled as z };

//# sourceMappingURL=part-hGjkjwsP.js.map