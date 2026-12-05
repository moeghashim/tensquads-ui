import { C as heldState, D as standFor, E as sameValue, S as createStore, f as propsRendered, p as provisional, w as renders } from "./part-hGjkjwsP.js";
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/kernel/details.js
var dismissReasons = [
	"escape-key",
	"outside-press",
	"focus-out",
	"window-blur",
	"back",
	"swipe"
];
function isDismissal(reason) {
	return dismissReasons.includes(reason);
}
var programmaticReasons = /* @__PURE__ */ new Set([
	"image-load",
	"image-error",
	"imperative",
	"item-removed",
	"unmount",
	"reset",
	"restore",
	"timeout",
	"resize",
	"page-hide"
]);
var cause;
function resolveSource(reason, eventSource) {
	if (cause === "agent") return cause;
	if (programmaticReasons.has(reason)) return "programmatic";
	if (eventSource) {
		const source = eventSource();
		return source === "programmatic" && cause ? cause : source;
	}
	return cause ?? "programmatic";
}
function withSource(source, run) {
	const outer = cause;
	cause = source;
	try {
		return run();
	} finally {
		cause = outer;
	}
}
function createDetails(given, source, cancelable = true) {
	if (!cancelable) return {
		...given,
		source
	};
	let canceled = false;
	return {
		...given,
		source,
		cancel: () => {
			canceled = true;
		},
		get canceled() {
			return canceled;
		}
	};
}
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/kernel/keep.js
var lifecycles = /* @__PURE__ */ new WeakMap();
var making;
var deferring = false;
var destroying = 0;
function whileDestroying(run) {
	destroying++;
	try {
		run();
	} finally {
		destroying--;
	}
}
var isDestroying = () => destroying > 0;
function withLifecycle(make) {
	const outer = making;
	const lifecycle = { starts: [] };
	making = lifecycle;
	let instance;
	try {
		instance = make();
	} finally {
		making = outer;
	}
	lifecycles.set(instance, lifecycle);
	if (outer) outer.starts.push(() => {
		keep(instance);
		return () => release(instance);
	});
	else if (!deferring && typeof document !== "undefined") keep(instance);
	return instance;
}
function unwatched(make) {
	const outer = deferring;
	deferring = true;
	try {
		return make();
	} finally {
		deferring = outer;
	}
}
function whenKept(start) {
	if (making) making.starts.push(start);
}
function extendLifecycle(instance, run) {
	const outer = making;
	const added = { starts: [] };
	making = added;
	try {
		run();
	} finally {
		making = outer;
	}
	const lifecycle = lifecycles.get(instance);
	if (!lifecycle) return;
	lifecycle.starts.push(...added.starts);
	for (const start of lifecycle.stops ? added.starts : []) {
		const stop = start();
		if (stop) lifecycle.stops.push(stop);
	}
}
function keep(instance) {
	const lifecycle = lifecycles.get(instance);
	if (!lifecycle || lifecycle.stops) return;
	const stops = lifecycle.stops = [];
	for (const start of lifecycle.starts) {
		const stop = start();
		if (stop) stops.push(stop);
	}
}
function release(instance) {
	const lifecycle = lifecycles.get(instance);
	const stops = lifecycle?.stops;
	if (!stops) return;
	lifecycle.stops = void 0;
	stops.forEach((stop) => stop());
}
function discard(instance) {
	release(instance);
	lifecycles.delete(instance);
}
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/kernel/controller.js
var attach = /* @__PURE__ */ Symbol.for("ui-sdk.controller.attach");
var detach = /* @__PURE__ */ Symbol.for("ui-sdk.controller.detach");
var attached = /* @__PURE__ */ Symbol.for("ui-sdk.controller.attached");
function isControllerAttached(controller) {
	return !!controller?.[attached];
}
function attachController(controller, api) {
	controller?.[attach]?.(api);
}
function detachController(controller, api) {
	controller?.[detach]?.(api);
}
var methodName = (key) => typeof key === "string" && /^[a-z]/.test(key) && !/^(internal|then|toJSON)$/.test(key) && !(key in {});
function createController() {
	let current;
	const methods = /* @__PURE__ */ new Map();
	const read = (key) => key === "internal" ? void 0 : current?.[key];
	const forward = (key) => {
		let method = methods.get(key);
		if (method) return method;
		method = (...args) => {
			const value = read(key);
			if (typeof value === "function") return value.apply(current, args);
		};
		methods.set(key, method);
		return method;
	};
	const valueOf = (key) => {
		if (!current) return methodName(key) ? forward(key) : void 0;
		const value = read(key);
		return typeof value === "function" ? forward(key) : value;
	};
	const isMember = (key) => key !== "internal" && !!current && Object.hasOwn(current, key);
	return new Proxy(/* @__PURE__ */ Object.create(null), {
		get(_, key) {
			if (key === attach) return (api) => {
				current = api;
			};
			if (key === attached) return current !== void 0;
			if (key === detach) return (api) => {
				if (current === api) current = void 0;
			};
			return valueOf(key);
		},
		has: (_, key) => isMember(key),
		ownKeys: () => current ? Reflect.ownKeys(current).filter(isMember) : [],
		getOwnPropertyDescriptor: (_, key) => isMember(key) ? {
			value: valueOf(key),
			enumerable: true,
			configurable: true
		} : void 0
	});
}
function connectController(context, api) {
	let current = context.options().controller;
	let kept = false;
	whenKept(() => {
		kept = true;
		attachController(current, api);
		return () => {
			kept = false;
			detachController(current, api);
		};
	});
	context.onOptions(({ controller }) => {
		if (controller === current) return;
		detachController(current, api);
		current = controller;
		if (kept) attachController(controller, api);
	});
}
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/kernel/derive.js
var derivations = /* @__PURE__ */ new WeakMap();
function register(store, derivation) {
	let list = derivations.get(store);
	if (!list) derivations.set(store, list = []);
	list.push(derivation);
}
function deriveFromOptions(context, keys, derive) {
	register(context.store, {
		from: "options",
		keys,
		derive
	});
}
function deriveState(context, keys, derive, { live = true } = {}) {
	const { store } = context;
	register(store, {
		from: "state",
		keys,
		derive
	});
	store.subscribe((liveOnly) => {
		if (liveOnly && !live) return;
		const patch = derive(store.get());
		if (patch) store.set(patch);
	});
}
function withDerived(store, options, synced, state) {
	const list = derivations.get(store);
	if (!list) return synced;
	let result = synced ?? {};
	for (const derivation of list) {
		if (!synced && derivation.from === "state") continue;
		const next = {
			...state,
			...result
		};
		const derived = derivation.from === "state" ? store.view(next, () => derivation.derive(next)) : derivation.derive(result, state, options);
		result = { ...result };
		for (const key of derivation.keys) if (derived && key in derived) result[key] = derived[key];
		else if (derivation.from === "state") result[key] = next[key];
	}
	return synced || Object.keys(result).length ? result : void 0;
}
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/kernel/watchers.js
var watchers = {};
var earlier = /* @__PURE__ */ new Set();
var watchLater = /* @__PURE__ */ new WeakMap();
function watchWhileKept(instance, parts, definition) {
	let unwatch;
	let waiting;
	const untrack = () => {
		unwatch?.();
		unwatch = void 0;
		if (waiting) earlier.delete(waiting);
		waiting = void 0;
	};
	whenKept(() => {
		if (watchers.add) unwatch = watchers.add(instance, parts, definition);
		else if (typeof document !== "undefined") {
			earlier.add(waiting = new WeakRef(instance));
			watchLater.set(instance, () => unwatch = watchers.add?.(instance, parts, definition));
			if (earlier.size % 1e3 === 0) {
				for (const old of earlier) if (!old.deref()) earlier.delete(old);
			}
		}
		return untrack;
	});
}
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/kernel/primitive.js
function definePrimitive(definition) {
	const slots = definition.slots((slot) => slot);
	const name = definition.name;
	const label = definition.label ?? name;
	const make = (initialOptions) => {
		let options = initialOptions;
		const id = initialOptions.id;
		const store = createStore({
			...definition.state(options),
			...definition.sync?.(options)
		}, definition.live ?? []);
		const destroys = [];
		const optionsListeners = [];
		const own = Object.create(slots);
		const used = /* @__PURE__ */ new Set();
		function use(feature) {
			if (used.has(feature)) return;
			used.add(feature);
			Object.assign(own, feature.slots);
			wake();
			feature.extend?.(api);
		}
		const owner = {
			name,
			label,
			slots: own,
			parts: /* @__PURE__ */ new Map(),
			released: []
		};
		const { parts } = owner;
		function keyOf(props = {}) {
			return props.id ?? (props.value == null ? "" : String(props.value));
		}
		let viewedParts;
		function part(slot, props = {}, rendering = false) {
			const key = keyOf(props);
			const mapKey = `${slot}:${key}`;
			let found = parts.get(mapKey);
			if (!found) {
				parts.set(mapKey, found = {
					slot,
					key,
					id,
					get api() {
						return api;
					},
					store,
					props,
					el: void 0,
					owner,
					leases: 0
				});
				if (rendering) provisional(found);
			} else if (rendering) return found;
			found.props = props;
			propsRendered(found);
			return found;
		}
		function element(slot, key) {
			if (key === void 0) {
				for (const part2 of parts.values()) if (part2.slot === slot && part2.el?.isConnected) return part2.el;
				return;
			}
			const el = parts.get(`${slot}:${key}`)?.el;
			return el?.isConnected ? el : void 0;
		}
		const context = {
			id,
			label,
			store,
			options: () => options,
			onOptions: (listener) => optionsListeners.push(listener),
			onDestroy: (cleanup) => destroys.push(cleanup),
			parts: () => parts.values(),
			element,
			props: (slot, key = "") => {
				const shown = viewedParts?.[slot];
				return shown && keyOf(shown) === key ? shown : parts.get(`${slot}:${key}`)?.props;
			}
		};
		let api = void 0;
		function build() {
			api = definition.api(context);
			connectController(context, api);
		}
		function wake() {
			const { sleeping } = owner;
			if (!sleeping) return;
			owner.sleeping = void 0;
			extendLifecycle(instance, build);
			for (const bind of [...sleeping.binds]) bind();
		}
		if (definition.asleep?.(options)) owner.sleeping = {
			wake,
			binds: /* @__PURE__ */ new Set()
		};
		else build();
		let destroyed = false;
		const syncFrom = (options2, state) => withDerived(store, options2, definition.sync?.(options2), state);
		const instance = {
			types: void 0,
			name,
			id,
			get: store.get,
			subscribe: store.subscribe,
			get api() {
				wake();
				return api;
			},
			part,
			use,
			preview(next) {
				const synced = syncFrom({
					...next,
					id
				}, store.get());
				const current = store.get();
				for (const key in synced) if (!sameValue(current[key], synced[key])) return {
					...current,
					...synced
				};
			},
			view(state, read, around) {
				const outer = viewedParts;
				viewedParts = around;
				try {
					return store.view(state, read);
				} finally {
					viewedParts = outer;
				}
			},
			setOptions(next) {
				const held = heldState(store);
				options = next.id === id ? next : {
					...next,
					id
				};
				if (owner.sleeping && !definition.asleep(options)) wake();
				const synced = syncFrom(options, held);
				let source;
				try {
					for (const listener of optionsListeners) source = listener(options, synced) ?? source;
					const landing = heldState(store) === held ? synced : syncFrom(options, heldState(store));
					if (landing) withSource(source, () => store.set(landing, true));
				} finally {}
			},
			startState: (next) => definition.state({
				...next,
				id
			}),
			follow(current) {
				let last;
				let synced;
				const read = (state = heldState(store), before) => {
					if (before) return syncFrom({
						...before,
						id
					}, state);
					if (destroyed) return synced;
					const options2 = current();
					if (last?.options !== options2 || last.state !== state) {
						last = {
							options: options2,
							state
						};
						synced = syncFrom({
							...options2,
							id
						}, state);
					}
					return synced;
				};
				store.follow(read);
				return read;
			},
			destroy() {
				if (destroyed) return;
				destroyed = true;
				discard(instance);
				whileDestroying(() => destroys.forEach((cleanup) => cleanup()));
			}
		};
		standFor(instance, store);
		watchWhileKept(instance, parts, definition);
		return instance;
	};
	const create = (initialOptions) => withLifecycle(() => make(initialOptions));
	Object.defineProperty(create, "name", { value: name });
	return Object.assign(create, {
		options: definition.options,
		slots
	});
}
var schemas = /* @__PURE__ */ new WeakMap();
function schemaOf(primitive) {
	let schema = schemas.get(primitive);
	if (!schema) {
		const { options, slots = {} } = primitive;
		schema = {
			options: {
				debug: "boolean",
				...options
			},
			slots: Object.fromEntries(Object.entries(slots).map(([slot, def]) => [slot, def.props ?? {}]))
		};
		schemas.set(primitive, schema);
	}
	return schema;
}
var renderVersion = (instance) => renders(instance);
//#endregion
export { withSource as _, deriveFromOptions as a, isControllerAttached as c, release as d, unwatched as f, resolveSource as g, isDismissal as h, watchers as i, isDestroying as l, createDetails as m, renderVersion as n, deriveState as o, whenKept as p, schemaOf as r, createController as s, definePrimitive as t, keep as u };

//# sourceMappingURL=primitive-JJVGzFyN.js.map