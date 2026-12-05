import { l as isDestroying, m as createDetails, o as deriveState } from "./primitive-JJVGzFyN.js";
import { n as on, t as isComposing } from "./events-BafrhMsG.js";
import { r as isRTL, t as isBrowser } from "./env-j5_44IuU.js";
import { i as measureViewport, n as keyboardHeight, r as keyboardInset, t as followViewport } from "./keyboard-C0OoBNrJ.js";
import { t as changeSource } from "./input-source-D3YsUL8V.js";
import { n as isTypeaheadKey, r as labelOf } from "./typeahead-DsmDQDRM.js";
import { c as isSameKeys } from "./tree-checked-B4heGoAW.js";
import { c as stepFor, r as moveIndex } from "./collection-H8lk_zh3.js";
import { n as documentOrder, t as createOrder } from "./order-BnqfyhtZ.js";
import { o as itemKey, t as createFilteredListbox } from "./listbox-KzQnSytA.js";
import { f as prefersReducedMotion, l as isApple, p as supportsTopLayer, t as activeElement } from "./platform-FRsfSue4.js";
import { n as listStep, r as pagedElsewhere } from "./listbox-keyboard-C2d9vx21.js";
import { r as optionId } from "./listbox-keys-ByFPdIm1.js";
import { t as announce } from "./announce-XPcak99P.js";
import { r as focusables } from "./tabbable-B1gTevj0.js";
import { n as createDragSession, o as swallowNextClick } from "./pointer-BUfBIBhu.js";
import { t as elements } from "./elements-CcYtK3K_.js";
import { t as css } from "./inline-style-BikSWEpC.js";
import { g as pushLayer } from "./popup-elements-DHOWeNk_.js";
import { i as onGrid, o as snapToStep, t as clamp } from "./steps-DiSv2-de.js";
import { a as rubberBand, i as createVelocityTracker, r as projectDistance } from "./projection-DixQHshI.js";
import { n as createCaretRects } from "./undo-stack-DeeSJEpn.js";
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/platform/viewport.js
var sides = [
	"top",
	"right",
	"bottom",
	"left"
];
function safeAreaProbe(doc) {
	const probe = doc.createElement("div");
	probe.setAttribute("aria-hidden", "true");
	probe.style.cssText = `position:fixed;top:0;left:0;width:0;height:0;visibility:hidden;pointer-events:none;${sides.map((side) => `padding-${side}:env(safe-area-inset-${side},0px)`).join(";")}`;
	doc.body.append(probe);
	return probe;
}
function sizeOf(view) {
	const visual = view.visualViewport;
	if (visual) return measureViewport(view, visual);
	return {
		width: view.innerWidth,
		layoutHeight: view.innerHeight,
		height: view.innerHeight,
		offsetTop: 0,
		scale: 1
	};
}
function safeAreaOf(view, probe) {
	const style = view.getComputedStyle(probe);
	const inset = (side) => Math.round(Number.parseFloat(style.getPropertyValue(`padding-${side}`)) || 0);
	return {
		top: inset("top"),
		right: inset("right"),
		bottom: inset("bottom"),
		left: inset("left")
	};
}
var keyboardByView = /* @__PURE__ */ new WeakMap();
function shareKeyboard(view) {
	const followers = /* @__PURE__ */ new Set();
	const keyboard = keyboardHeight(view);
	const shared = {
		followers,
		height: 0,
		stop: () => {}
	};
	const notify = (size, event) => {
		const height = keyboard(size, event);
		shared.height = height;
		for (const follow of followers) follow(size, height, event);
	};
	const measure = (event) => notify(sizeOf(view), event);
	const visual = view.visualViewport;
	const stopViewport = visual ? followViewport(view, visual, notify) : () => {};
	view.addEventListener("resize", measure);
	view.document.addEventListener("focusin", measure);
	view.document.addEventListener("focusout", measure);
	shared.stop = () => {
		stopViewport();
		view.removeEventListener("resize", measure);
		view.document.removeEventListener("focusin", measure);
		view.document.removeEventListener("focusout", measure);
		keyboardByView.delete(view);
	};
	shared.height = keyboard(sizeOf(view));
	keyboardByView.set(view, shared);
	return shared;
}
function followKeyboard(view, follower) {
	const shared = keyboardByView.get(view) ?? shareKeyboard(view);
	const { followers, stop } = shared;
	followers.add(follower);
	follower(sizeOf(view), shared.height);
	return () => {
		if (followers.delete(follower) && !followers.size) stop();
	};
}
function bindViewport(el, { onChange } = {}) {
	const doc = el.ownerDocument;
	const view = doc.defaultView;
	if (!view) return () => {};
	const probe = safeAreaProbe(doc);
	let safeArea = safeAreaOf(view, probe);
	let last = "";
	const write = (name, px) => {
		const value = `${px}px`;
		if (el.style.getPropertyValue(name) !== value) el.style.setProperty(name, value);
	};
	const stop = followKeyboard(view, (size, keyboard, event) => {
		if (event?.type === "resize") safeArea = safeAreaOf(view, probe);
		const viewport = {
			keyboard,
			keyboardInset: keyboardInset(view, size, keyboard),
			width: Math.round(size.width),
			height: Math.round(size.height),
			offsetTop: Math.round(size.offsetTop),
			offsetLeft: Math.round(view.visualViewport?.offsetLeft ?? 0),
			scale: size.scale,
			safeArea
		};
		write("--keyboard-inset", viewport.keyboardInset);
		write("--visual-viewport-width", viewport.width);
		write("--visual-viewport-height", viewport.height);
		write("--visual-viewport-top", viewport.offsetTop);
		el.toggleAttribute("data-keyboard", keyboard > 0);
		const key = JSON.stringify(viewport);
		if (key === last) return;
		last = key;
		onChange?.(viewport);
	});
	return () => {
		stop();
		probe.remove();
		for (const name of [
			"--keyboard-inset",
			"--visual-viewport-width",
			"--visual-viewport-height",
			"--visual-viewport-top"
		]) el.style.removeProperty(name);
		el.removeAttribute("data-keyboard");
	};
}
function lengthOf(value) {
	const length = {
		percent: 0,
		px: 0
	};
	for (const [, number = "0", unit] of value.replaceAll(" ", "").matchAll(/([+-]?[\d.]+(?:e[+-]?\d+)?)(%|px)?/gi)) length[unit === "%" ? "percent" : "px"] += Number.parseFloat(number);
	return length;
}
var cssLength = ({ percent, px }) => !percent ? `${px}px` : `calc(${percent}% ${px < 0 ? "-" : "+"} ${Math.abs(px)}px)`;
function bindAvoidKeyboard(el) {
	const view = el.ownerDocument.defaultView;
	const visual = view?.visualViewport;
	if (!view || !visual) return () => {};
	const own = el.style.translate;
	const shown = () => {
		const value = view.getComputedStyle(el).translate;
		const [x = "0px", y = "0px", z] = value === "none" ? [] : value.split(/ (?![^(]*\))/);
		return {
			x,
			y: lengthOf(y),
			z
		};
	};
	const rest = shown();
	const origin = el.ownerDocument.createElement("div");
	origin.setAttribute("aria-hidden", "true");
	origin.setAttribute("data-viewport-origin", "");
	origin.style.cssText = "position:fixed;top:0;left:0;width:0;height:0;visibility:hidden;pointer-events:none";
	el.ownerDocument.body.append(origin);
	const covered = () => {
		const box = el.getBoundingClientRect();
		const now = shown().y;
		const shift = now.px - rest.y.px + (now.percent - rest.y.percent) * box.height / 100 + origin.getBoundingClientRect().top;
		const bottom = Math.min(box.bottom - shift, view.innerHeight);
		const below = box.top - shift < view.innerHeight ? bottom - visual.offsetTop - visual.height : 0;
		return Math.round(Math.max(0, below));
	};
	let keyboard = 0;
	let lifted = 0;
	const update = () => {
		el.toggleAttribute("data-keyboard", keyboard > 0);
		const next = keyboard ? covered() : 0;
		if (next === lifted) return;
		lifted = next;
		const y = cssLength({
			percent: rest.y.percent,
			px: rest.y.px - lifted
		});
		el.style.translate = lifted ? [
			rest.x,
			y,
			rest.z
		].filter(Boolean).join(" ") : own;
	};
	let frame = 0;
	const scrolled = () => {
		if (!keyboard && !lifted) return;
		view.cancelAnimationFrame(frame);
		frame = view.requestAnimationFrame(update);
	};
	const stop = followKeyboard(view, (_, height, event) => {
		keyboard = height;
		if (event?.type === "scroll") scrolled();
		else update();
	});
	view.addEventListener("scroll", scrolled, {
		capture: true,
		passive: true
	});
	return () => {
		view.cancelAnimationFrame(frame);
		stop();
		view.removeEventListener("scroll", scrolled, { capture: true });
		origin.remove();
		el.style.translate = own;
		el.removeAttribute("data-keyboard");
	};
}
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/forms/input-hints.js
var exact = {
	autoCapitalize: "none",
	autoCorrect: "off",
	spellCheck: "false"
};
var kinds = {
	search: {
		inputMode: "search",
		enterKeyHint: "search",
		autoComplete: "off",
		autoCapitalize: "none",
		spellCheck: "false"
	},
	email: {
		inputMode: "email",
		autoComplete: "email",
		...exact
	},
	tel: {
		inputMode: "tel",
		autoComplete: "tel"
	},
	url: {
		inputMode: "url",
		autoComplete: "url",
		...exact
	},
	"one-time-code": {
		inputMode: "numeric",
		autoComplete: "one-time-code",
		...exact
	},
	numeric: {
		inputMode: "numeric",
		autoComplete: "off"
	},
	decimal: {
		inputMode: "decimal",
		autoComplete: "off"
	},
	name: {
		autoComplete: "name",
		autoCapitalize: "words",
		autoCorrect: "off",
		spellCheck: "false"
	},
	username: {
		autoComplete: "username",
		...exact
	},
	"current-password": {
		autoComplete: "current-password",
		...exact
	},
	"new-password": {
		autoComplete: "new-password",
		...exact
	},
	"postal-code": {
		autoComplete: "postal-code",
		autoCapitalize: "characters",
		autoCorrect: "off",
		spellCheck: "false"
	},
	message: {
		enterKeyHint: "send",
		autoComplete: "off",
		autoCapitalize: "sentences",
		autoCorrect: "on",
		spellCheck: "true"
	}
};
function inputHints(kind, options = {}) {
	const hints = { ...kinds[kind] };
	if (options.enter) hints.enterKeyHint = options.enter;
	return hints;
}
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/storage/storage.js
var readSaved = `function(k,i){var c=window.__uiSdkStorage||(window.__uiSdkStorage={}),n=k+":"+i;if(!(n in c)){var s=null;try{if(k==="cookie"){var m=("; "+document.cookie).split("; "+encodeURIComponent(i)+"=");if(m.length>1)s=decodeURIComponent(m[1].split(";")[0])}else s=(k==="local"?localStorage:sessionStorage).getItem(i)}catch(e){}c[n]=s}return c[n]}`;
var seed = `function(k,i,a,v){try{var s=(${readSaved})(k,i),t=document.currentScript,r=t&&t.previousElementSibling;if(r&&s!==null&&v.indexOf(s)>-1)r.setAttribute(a,s)}catch(e){}}`;
var literal = (value) => JSON.stringify(value).replace(/</g, "\\u003c");
var listenersByKey = /* @__PURE__ */ new Map();
var listenersOf = (kind, id) => {
	const key = `${kind}:${id}`;
	let listeners = listenersByKey.get(key);
	if (!listeners) listenersByKey.set(key, listeners = /* @__PURE__ */ new Set());
	return listeners;
};
var writable = /* @__PURE__ */ new WeakSet();
function areaOf(kind) {
	if (!isBrowser) return;
	try {
		return kind === "local" ? window.localStorage : window.sessionStorage;
	} catch {
		return;
	}
}
function canWrite(area) {
	if (writable.has(area)) return true;
	try {
		const probe = "__ui-sdk-storage__";
		area.setItem(probe, probe);
		area.removeItem(probe);
		writable.add(area);
		return true;
	} catch {
		return false;
	}
}
function checkId(id) {
	if (typeof id !== "string" || id === "") throw new Error("A storage needs an ID, like createLocalStorage(\"color-scheme\").");
}
function createStorage(kind, id, area) {
	checkId(id);
	const listeners = listenersOf(kind, id);
	const storageKind = kind;
	const save = (value) => {
		if (!area.write(value)) return false;
		for (const listener of [...listeners]) listener(value);
		return true;
	};
	return {
		id,
		kind: storageKind,
		readsOnServer: area.readsOnServer,
		script: (options) => area.script?.(options),
		available: area.available,
		get: area.read,
		set: (value) => save(value),
		remove: () => save(null),
		subscribe(listener) {
			const entry = (value) => listener(value);
			listeners.add(entry);
			const unwatch = area.watch(() => listener(area.read()));
			return () => {
				listeners.delete(entry);
				unwatch();
			};
		}
	};
}
function createAreaStorage(kind, id) {
	return createStorage(kind, id, {
		readsOnServer: false,
		script: ({ attribute, values }) => {
			if (!/^data-[a-z0-9-]+$/.test(attribute)) throw new Error(`A storage script only sets data-* attributes, not "${attribute}".`);
			return `(${seed})(${[
				kind,
				id,
				attribute,
				values
			].map(literal).join(",")})`;
		},
		available: () => {
			const area = areaOf(kind);
			return Boolean(area && canWrite(area));
		},
		read: () => {
			try {
				return areaOf(kind)?.getItem(id) ?? null;
			} catch {
				return null;
			}
		},
		write: (value) => {
			const area = areaOf(kind);
			if (!area) return false;
			try {
				if (value === null) area.removeItem(id);
				else area.setItem(id, value);
				return true;
			} catch {
				return false;
			}
		},
		watch: (heard) => {
			if (!isBrowser) return () => {};
			const onStorage = (event) => {
				if (event.key !== id && event.key !== null) return;
				if (event.storageArea !== areaOf(kind)) return;
				heard();
			};
			window.addEventListener("storage", onStorage);
			return () => window.removeEventListener("storage", onStorage);
		}
	});
}
function createLocalStorage(id) {
	return createAreaStorage("local", id);
}
function createSessionStorage(id) {
	return createAreaStorage("session", id);
}
var cookieValue = (header, name) => {
	if (!header) return null;
	for (const pair of header.split(";")) {
		const at = pair.indexOf("=");
		if (at < 0 || pair.slice(0, at).trim() !== name) continue;
		try {
			return decodeURIComponent(pair.slice(at + 1).trim());
		} catch {
			return null;
		}
	}
	return null;
};
var cookiesEnabled = () => {
	try {
		return isBrowser && navigator.cookieEnabled !== false && typeof document.cookie === "string";
	} catch {
		return false;
	}
};
function createCookieStorage(id, options = {}) {
	const name = encodeURIComponent(id);
	return createStorage("cookie", id, {
		readsOnServer: true,
		available: () => isBrowser ? cookiesEnabled() : options.cookie != null,
		read: () => {
			if (!isBrowser) return cookieValue(options.cookie, name);
			try {
				return cookieValue(document.cookie, name);
			} catch {
				return null;
			}
		},
		write: (value) => {
			if (!cookiesEnabled()) return false;
			const secure = options.secure ?? location.protocol === "https:";
			const parts = [
				`${name}=${value === null ? "" : encodeURIComponent(value)}`,
				`path=${options.path ?? "/"}`,
				`max-age=${value === null ? 0 : options.maxAge ?? 31536e3}`,
				`samesite=${options.sameSite ?? "lax"}`
			];
			if (options.domain) parts.push(`domain=${options.domain}`);
			if (secure) parts.push("secure");
			try {
				document.cookie = parts.join("; ");
				return true;
			} catch {
				return false;
			}
		},
		watch: (heard) => {
			const store = isBrowser ? window.cookieStore : void 0;
			if (!store) return () => {};
			const onChange = (event) => {
				const { changed = [], deleted = [] } = event;
				if ([...changed, ...deleted].some((cookie) => cookie.name === name)) heard();
			};
			store.addEventListener("change", onChange);
			return () => store.removeEventListener("change", onChange);
		}
	});
}
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/preferences/preference.js
var checkAttribute = (attribute) => {
	if (!/^data-[a-z0-9-]+$/.test(attribute)) throw new Error(`A preference only shows itself on data-* attributes, not "${attribute}".`);
};
function followIn(source, store, key) {
	const write = () => {
		const next = source.get();
		if (store.get()[key] !== next) store.set({ [key]: next });
	};
	let stopped = false;
	let unsubscribe;
	queueMicrotask(() => {
		if (stopped) return;
		unsubscribe = source.subscribe(write);
		write();
	});
	return () => {
		stopped = true;
		unsubscribe?.();
	};
}
function createPreference(options) {
	checkAttribute(options.attribute);
	const { storage, values } = options;
	const isValue = (value2) => value2 != null && values.includes(value2);
	if (!isValue(options.defaultValue)) throw new Error(`"${options.defaultValue}" isn't one of the preference's values.`);
	let synced = storage?.readsOnServer ? storage.get() : void 0;
	const startValue = isValue(synced) ? synced : options.defaultValue;
	let value = startValue;
	const initialState = { value: startValue };
	let state = initialState;
	const listeners = /* @__PURE__ */ new Set();
	let peeked;
	let changed = false;
	const shown = () => {
		if (synced !== void 0 || changed || !storage || storage.readsOnServer) return value;
		peeked ??= storage.get();
		return isValue(peeked) ? peeked : value;
	};
	const get = () => {
		const current = shown();
		if (state.value !== current) state = { value: current };
		return state;
	};
	const set = (next, change = {}) => {
		if (next === shown() || !isValue(next)) return false;
		const reason = change.reason ?? "imperative";
		const details = createDetails({
			reason,
			event: change.event
		}, changeSource(reason, change.event));
		options.onValueChange?.(next, details);
		if (details.canceled) return false;
		value = next;
		changed = true;
		if (reason !== "restore" && reason !== "storage-sync" && storage?.set(next)) synced = next;
		const current = get();
		for (const listener of [...listeners]) listener(current);
		return true;
	};
	let unwatch;
	const subscribe = (listener) => {
		const entry = (state2) => listener(state2);
		listeners.add(entry);
		if (listeners.size === 1 && storage) {
			const current = storage.get();
			if (current !== synced) {
				const first = synced === void 0;
				synced = current;
				if (isValue(current)) set(current, { reason: "restore" });
				else if (!first) set(options.defaultValue, { reason: "restore" });
			}
			unwatch = storage.subscribe((next) => {
				synced = next;
				set(isValue(next) ? next : options.defaultValue, { reason: "storage-sync" });
			});
		}
		return () => {
			if (!listeners.delete(entry) || listeners.size > 0) return;
			unwatch?.();
			unwatch = void 0;
		};
	};
	return {
		attribute: options.attribute,
		global: options.global ?? false,
		values,
		defaultValue: options.defaultValue,
		storage,
		initialState,
		get,
		set,
		subscribe,
		follow: (store, key) => followIn({
			get,
			subscribe
		}, store, key)
	};
}
function preferencesScript(preferences) {
	return `(function(r,p){var t=document.currentScript,e=t&&t.parentElement;for(var j=0;j<p.length;j++){try{var x=p[j],s=x[0]?r(x[0],x[1]):null;if(x[4].indexOf(s)<0)s=x[5];var o=x[3]?document.documentElement:e;if(o)o.setAttribute(x[2],s)}catch(n){}}})(${readSaved},${literal(preferences.map((preference) => {
		checkAttribute(preference.attribute);
		const { storage } = preference;
		return [
			storage?.kind ?? null,
			storage?.id ?? null,
			preference.attribute,
			preference.global,
			preference.values,
			preference.defaultValue
		];
	}))})`;
}
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/preferences/pointer-kind.js
var features = {
	pointerFine: "(pointer: fine)",
	pointerCoarse: "(pointer: coarse)",
	pointerNone: "(pointer: none)",
	hover: "(hover: hover)",
	hoverNone: "(hover: none)",
	anyFine: "(any-pointer: fine)",
	anyCoarse: "(any-pointer: coarse)",
	anyNone: "(any-pointer: none)",
	anyHover: "(any-hover: hover)",
	anyHoverNone: "(any-hover: none)"
};
var sharedByView$1 = /* @__PURE__ */ new WeakMap();
function sharedOf$1(view) {
	if (!view || typeof view.matchMedia !== "function") return;
	let shared = sharedByView$1.get(view);
	if (shared) return shared;
	const queries = Object.fromEntries(Object.entries(features).map(([name, query]) => [name, view.matchMedia(query)]));
	const listeners = /* @__PURE__ */ new Set();
	shared = {
		queries,
		listeners,
		notify: () => {
			for (const listener of [...listeners]) listener();
		}
	};
	sharedByView$1.set(view, shared);
	return shared;
}
var precision = (fine, coarse, none) => fine.matches ? "fine" : coarse.matches ? "coarse" : none.matches ? "none" : "unknown";
var hovering = (hover, none) => hover.matches ? "hover" : none.matches ? "none" : "unknown";
var read = ({ queries: q }) => {
	return {
		pointer: precision(q.pointerFine, q.pointerCoarse, q.pointerNone),
		hover: hovering(q.hover, q.hoverNone),
		anyPointer: precision(q.anyFine, q.anyCoarse, q.anyNone),
		anyHover: hovering(q.anyHover, q.anyHoverNone)
	};
};
var same = (a, b) => a.pointer === b.pointer && a.hover === b.hover && a.anyPointer === b.anyPointer && a.anyHover === b.anyHover;
function createPointerKind(options = {}) {
	const initialState = {
		pointer: "unknown",
		hover: "unknown",
		anyPointer: "unknown",
		anyHover: "unknown",
		...options.initial
	};
	const shared = () => sharedOf$1(options.view ?? (isBrowser ? window : void 0));
	let state = initialState;
	const get = () => {
		const current = shared();
		if (!current) return state;
		const next = read(current);
		if (!same(state, next)) state = next;
		return state;
	};
	const listeners = /* @__PURE__ */ new Set();
	const notify = () => {
		const next = get();
		for (const listener of [...listeners]) listener(next);
	};
	const subscribe = (listener) => {
		const entry = (state2) => listener(state2);
		listeners.add(entry);
		const current = shared();
		if (listeners.size === 1 && current) {
			if (current.listeners.size === 0) for (const query of Object.values(current.queries)) query.addEventListener("change", current.notify);
			current.listeners.add(notify);
		}
		return () => {
			if (!listeners.delete(entry) || listeners.size > 0) return;
			if (!current?.listeners.delete(notify) || current.listeners.size > 0) return;
			for (const query of Object.values(current.queries)) query.removeEventListener("change", current.notify);
		};
	};
	return {
		initialState,
		get,
		subscribe,
		follow: (store, key) => followIn({
			get,
			subscribe
		}, store, key)
	};
}
function pointerKindOf(mobileHint) {
	const hint = mobileHint?.trim();
	return hint === "?1" ? {
		pointer: "coarse",
		hover: "none"
	} : hint === "?0" ? {
		pointer: "fine",
		hover: "hover"
	} : {};
}
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/preferences/color-scheme.js
var sharedByView = /* @__PURE__ */ new WeakMap();
function sharedOf(view) {
	if (!view || typeof view.matchMedia !== "function") return;
	let shared = sharedByView.get(view);
	if (shared) return shared;
	const query = view.matchMedia("(prefers-color-scheme: dark)");
	const listeners = /* @__PURE__ */ new Set();
	shared = {
		query,
		supported: query.media !== "not all",
		listeners,
		notify: () => {
			for (const listener of [...listeners]) listener();
		}
	};
	sharedByView.set(view, shared);
	return shared;
}
var resolve = (value, system) => value === "system" ? system : value;
function createColorScheme(options = {}) {
	const initial = options.initial ?? "unknown";
	const choice = createPreference({
		values: [
			"system",
			"light",
			"dark"
		],
		defaultValue: options.defaultValue ?? "system",
		attribute: "data-color-scheme",
		global: options.global,
		storage: options.storage,
		onValueChange: options.onValueChange
	});
	const shared = () => sharedOf(options.view ?? (isBrowser ? window : void 0));
	const listeners = /* @__PURE__ */ new Set();
	const systemNow = () => {
		const current = shared();
		return current?.supported ? current.query.matches ? "dark" : "light" : initial;
	};
	const snapshot = (value, system) => {
		return {
			value,
			system,
			resolved: resolve(value, system)
		};
	};
	const initialState = snapshot(choice.initialState.value, initial);
	let state = initialState;
	const get = () => {
		const value = choice.get().value;
		const system = systemNow();
		if (state.value !== value || state.system !== system) state = snapshot(value, system);
		return state;
	};
	const notify = () => {
		const next = get();
		for (const listener of [...listeners]) listener(next);
	};
	let lastSystem;
	const onSystem = () => {
		const system = systemNow();
		if (system === lastSystem) return;
		lastSystem = system;
		if (system !== "unknown") options.onSystemValueChange?.(system);
		notify();
	};
	let unwatchChoice;
	const subscribe = (listener) => {
		const entry = (state2) => listener(state2);
		listeners.add(entry);
		const current = shared();
		if (listeners.size === 1) {
			if (current?.supported) {
				lastSystem = systemNow();
				if (current.listeners.size === 0) current.query.addEventListener("change", current.notify);
				current.listeners.add(onSystem);
			}
			unwatchChoice = choice.subscribe(notify);
		}
		return () => {
			if (!listeners.delete(entry) || listeners.size > 0) return;
			unwatchChoice?.();
			unwatchChoice = void 0;
			if (!current?.listeners.delete(onSystem)) return;
			if (current.listeners.size === 0) current.query.removeEventListener("change", current.notify);
		};
	};
	return {
		attribute: choice.attribute,
		global: choice.global,
		values: choice.values,
		defaultValue: choice.defaultValue,
		storage: choice.storage,
		initialState,
		get,
		set: choice.set,
		subscribe,
		follow: (store, key) => followIn({
			get,
			subscribe
		}, store, key)
	};
}
function colorSchemeOf(hint) {
	const value = hint?.trim().replace(/^"(.*)"$/, "$1");
	return value === "light" || value === "dark" ? value : "unknown";
}
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/lists/listbox-behavior.js
function createListbox(context, options) {
	const { id, store } = context;
	const { key: stateKey } = options;
	const focus = options.focus ?? "real";
	const highlighted = (state = store.get()) => state[stateKey];
	let list;
	let placed;
	let queued = false;
	const metaOf = ({ key, props }) => ({
		value: props.value ?? key,
		label: props.label,
		keywords: props.keywords,
		disabled: props.disabled
	});
	const engine = createFilteredListbox({
		store: {
			get: () => ({ highlighted: highlighted() }),
			set: (patch) => store.set({ [stateKey]: patch.highlighted })
		},
		focus,
		items: () => options.items?.(),
		toKey: itemKey,
		filter: () => options.filter?.() ?? "contains",
		query: () => options.query?.() ?? "",
		rank: () => typeof options.filter?.() === "function",
		loop: () => options.loop?.() ?? true,
		skipDisabled: true,
		active: () => true,
		container: () => list?.isConnected ? list : void 0,
		scrollRoot: () => void 0,
		onHighlight: (key, index, event) => options.onHighlight?.(key, {
			index,
			event
		}),
		onLastReached: options.onEnd,
		onRegister() {
			if (!placed || queued) return;
			queued = true;
			queueMicrotask(() => {
				queued = false;
				if (placed) place(placed);
			});
		}
	});
	const noItems = [];
	function place(step, event) {
		const key = engine.stepKey(step) ?? null;
		if (key !== highlighted()) engine.highlight(key, { event });
	}
	return {
		bind(el, part) {
			if (!list?.isConnected) list = el.closest("[role=\"listbox\"]") ?? void 0;
			const unregister = engine.register(part.key, el, () => metaOf(part));
			if (focus === "virtual") return unregister;
			const focused = () => {
				if (highlighted() !== part.key) {
					placed = void 0;
					engine.highlight(part.key, { focus: false });
				}
			};
			el.addEventListener("focus", focused);
			return () => {
				el.removeEventListener("focus", focused);
				unregister();
			};
		},
		attrs: (state, part) => ({
			id: optionId(id, part.key),
			tabindex: focus === "real" ? "-1" : void 0,
			"data-highlighted": highlighted(state) === part.key ? "" : void 0,
			"aria-disabled": part.props.disabled ? "true" : void 0
		}),
		activeId(state) {
			const key = highlighted(state);
			return key === null ? void 0 : optionId(id, key);
		},
		keydown(event) {
			const current = highlighted();
			let to;
			if (focus === "real" && (event.key === "Home" || event.key === "End")) to = engine.stepKey(event.key === "Home" ? "first" : "last");
			else if (focus === "real" && isTypeaheadKey(event) && (event.key !== " " || engine.typing())) {
				to = engine.search(event.key, current)?.key;
				if (to === void 0) return;
			} else {
				const step = listStep(event, { apple: isApple() });
				if (step === void 0) return;
				to = engine.stepKey(step);
			}
			event.preventDefault();
			placed = void 0;
			engine.highlight(to ?? null, { event });
			return to;
		},
		highlight(key, { event } = {}) {
			placed = void 0;
			engine.highlight(key, { event });
		},
		move(step, event) {
			placed = typeof step === "string" ? step : void 0;
			place(step, event);
		},
		items: () => engine.visibleData()?.list ?? noItems,
		shows: (part) => engine.matches(part.key, metaOf(part)),
		count: () => engine.count()
	};
}
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/drag-and-drop/auto-scroll.js
var scrollable = (el, axis) => {
	const style = getComputedStyle(el);
	const overflow = axis === "x" ? style.overflowX : style.overflowY;
	return /auto|scroll|overlay/.test(overflow) && (axis === "x" ? el.scrollWidth > el.clientWidth : el.scrollHeight > el.clientHeight);
};
function velocity(at, start, end, edge, speed) {
	const band = Math.min(edge, (end - start) / 3);
	if (at < start + band) return -speed * Math.min(1, (start + band - at) / band);
	if (at > end - band) return speed * Math.min(1, (at - (end - band)) / band);
	return 0;
}
function createAutoScroll(options = {}) {
	let point = null;
	let frame = 0;
	function tick() {
		frame = 0;
		if (!point || typeof document === "undefined") return;
		const edge = options.edge ?? 48;
		const speed = options.speed ?? 18;
		let moved = false;
		const ignored = options.ignore?.();
		let el = document.elementsFromPoint(point.x, point.y).find((hit) => !ignored?.contains(hit)) ?? null;
		const done = {
			x: false,
			y: false
		};
		while (el && !(done.x && done.y)) {
			const rect = el.getBoundingClientRect();
			for (const axis of ["x", "y"]) {
				if (done[axis] || !scrollable(el, axis)) continue;
				const v = axis === "x" ? velocity(point.x, rect.left, rect.right, edge, speed) : velocity(point.y, rect.top, rect.bottom, edge, speed);
				if (!v) continue;
				const before = axis === "x" ? el.scrollLeft : el.scrollTop;
				if (axis === "x") el.scrollLeft += v;
				else el.scrollTop += v;
				if ((axis === "x" ? el.scrollLeft : el.scrollTop) !== before) done[axis] = moved = true;
			}
			el = el.parentElement;
		}
		const view = document.defaultView;
		if (view && !done.y) {
			const v = velocity(point.y, 0, view.innerHeight, edge, speed);
			const before = view.scrollY;
			if (v) view.scrollBy(0, v);
			if (view.scrollY !== before) moved = true;
		}
		if (moved) {
			options.onScroll?.();
			frame = requestAnimationFrame(tick);
		}
	}
	return {
		update(x, y) {
			point = {
				x,
				y
			};
			if (!frame) frame = requestAnimationFrame(tick);
		},
		stop() {
			point = null;
			if (frame) cancelAnimationFrame(frame);
			frame = 0;
		}
	};
}
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/drag-and-drop/drag-preview.js
var kept = [
	"color",
	"font-family",
	"font-size",
	"font-style",
	"font-weight",
	"letter-spacing",
	"line-height",
	"text-align",
	"text-transform",
	"direction",
	"background-color",
	...[
		"top",
		"right",
		"bottom",
		"left"
	].flatMap((side) => [
		`padding-${side}`,
		`border-${side}-width`,
		`border-${side}-style`,
		`border-${side}-color`
	]),
	...[
		"top-left",
		"top-right",
		"bottom-right",
		"bottom-left"
	].map((corner) => `border-${corner}-radius`)
];
function bindDragPreview(el, from) {
	const doc = el.ownerDocument;
	const rect = el.getBoundingClientRect();
	const computed = getComputedStyle(el);
	const copy = el.cloneNode(true);
	for (const node of [copy, ...copy.querySelectorAll("[id]")]) node.removeAttribute("id");
	const grouped = "input[type=radio][name], details[name]";
	for (const node of [copy, ...copy.querySelectorAll(grouped)]) if (node.matches(grouped)) node.removeAttribute("name");
	copy.setAttribute("aria-hidden", "true");
	copy.setAttribute("data-drag-preview", "");
	copy.removeAttribute("tabindex");
	copy.inert = true;
	for (const name of kept) copy.style.setProperty(name, computed.getPropertyValue(name));
	Object.assign(copy.style, {
		position: "fixed",
		inset: "auto",
		left: `${rect.left}px`,
		top: `${rect.top}px`,
		width: `${rect.width}px`,
		height: `${rect.height}px`,
		margin: "0",
		boxSizing: "border-box",
		overflow: "visible",
		pointerEvents: "none",
		zIndex: "2147483647",
		translate: "none"
	});
	doc.body.append(copy);
	if ("showPopover" in copy) {
		copy.popover = "manual";
		try {
			copy.showPopover();
		} catch {}
	}
	return {
		el: copy,
		move(x, y) {
			copy.style.translate = `${x - from.x}px ${y - from.y}px`;
		},
		remove() {
			copy.remove();
		}
	};
}
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/focus/keep-focus.js
var lost = (active, el) => active === el.ownerDocument.body || !active.isConnected || active.matches(":disabled") || active.closest("[inert]") !== null || active.contains(el);
function keepFocus(element) {
	const restore = () => {
		const el = element();
		const active = el?.ownerDocument.activeElement;
		if (el && active !== el && (!active || lost(active, el))) el.focus();
	};
	queueMicrotask(restore);
	setTimeout(restore);
}
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/kernel/draft.js
function settleDraft(store, value, before, clear) {
	if (value() !== before) return clear();
	const done = () => {
		unsubscribe();
		clearTimeout(timer);
		clear();
	};
	const unsubscribe = store.subscribe(() => value() !== before && done());
	const timer = setTimeout(done);
}
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/drag-and-drop/draft-move.js
function createDraftMove({ store, draft: draftKey, value: valueKey, shown, same, rebase, commit, say, element }) {
	const draft = () => store.get()[draftKey];
	const value = () => store.get()[valueKey];
	let held = false;
	let moved = false;
	const focusIn = (key) => {
		const item = element(key);
		const active = item?.ownerDocument.activeElement;
		return item && active && item.contains(active) ? [...item.querySelectorAll(focusables)].indexOf(active) : void 0;
	};
	let grabbedAt;
	const setDraft = (next) => {
		if (next && !draft()) grabbedAt = focusIn(next.key);
		moved = !!next && !!draft();
		held = !!next;
		store.set({ [draftKey]: next });
	};
	const focusLater = (key) => {
		const at = focusIn(key) ?? grabbedAt ?? -1;
		keepFocus(() => {
			const item = element(key);
			return item?.querySelectorAll("a[href],button,input:not([type=\"hidden\"]),select,textarea,iframe,summary,[contenteditable]:not([contenteditable=\"false\"]),[tabindex]")[at] ?? item;
		});
	};
	deriveState({ store }, [draftKey], (state) => {
		const current = state[draftKey];
		if (!current || !held) return;
		const next = rebase(current, state[valueKey], moved);
		if (next && same(shown(next), shown(current))) return;
		return { [draftKey]: next };
	});
	function drop(reason, event) {
		const current = draft();
		if (!current) return;
		held = false;
		const before = value();
		const changed = !same(shown(current), before);
		if (changed && !commit(current, {
			reason,
			event
		})) {
			setDraft(null);
			say("cancel", current, value());
		} else {
			say("drop", current, shown(current));
			if (!changed) setDraft(null);
			else settleDraft(store, value, before, () => {
				if (draft()?.key === current.key) setDraft(null);
			});
		}
		if (!current.pointer) focusLater(current.key);
	}
	function cancel(refocus = true) {
		const current = draft();
		if (!current) return;
		setDraft(null);
		say("cancel", current, value());
		if (!current.pointer && refocus) focusLater(current.key);
	}
	return {
		draft,
		value,
		setDraft,
		focusLater,
		drop,
		cancel
	};
}
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/drag-and-drop/reorder.js
function reorderMessage({ type, label: name, count, position, total }) {
	const at = `position ${position} of ${total}`;
	const label = count > 1 ? `${count} items` : name;
	if (type === "grab") return `Picked up ${label}, ${at}.`;
	if (type === "move") return `${label}, ${at}.`;
	if (type === "drop") return `Dropped ${label} at ${at}.`;
	return `Moved ${label} back to ${at}.`;
}
function dropIndex(middles, pointer, { reversed = false } = {}) {
	let index = 0;
	for (const middle of middles) if (reversed ? middle > pointer : middle < pointer) index++;
	return index;
}
function gridDropIndex(rects, point, { reversed = false } = {}) {
	let index = 0;
	for (const rect of rects) {
		const middle = (rect.left + rect.right) / 2;
		const passed = reversed ? point.x < middle : point.x > middle;
		if (point.y > rect.bottom || point.y >= rect.top && passed) index++;
	}
	return index;
}
function columnsOf(tops) {
	let count = 0;
	while (count < tops.length && Math.abs(tops[count] - tops[0]) < 1) count++;
	return Math.max(1, count);
}
function movedTo(order, key, index) {
	const keys = typeof key === "string" ? [key] : order.filter((item) => key.includes(item));
	const rest = order.filter((item) => !keys.includes(item));
	const to = Math.max(0, Math.min(rest.length, index));
	if (keys.every((item, i) => order[to + i] === item)) return order;
	rest.splice(to, 0, ...keys);
	return rest;
}
function gathered(order, key, keys) {
	const before = order.slice(0, order.indexOf(key)).filter((k) => !keys.includes(k)).length;
	return keys.length > 1 ? movedTo(order, keys, before) : [...order];
}
function createReorder(context, options) {
	const { store } = context;
	const items = createOrder();
	const orientation = () => options.orientation?.() ?? "vertical";
	const element = (key) => items.list().find((item) => item.key === key)?.el;
	const { draft, value, setDraft, focusLater, drop, cancel } = createDraftMove({
		store,
		draft: options.draft,
		value: options.key,
		shown: (current) => current.order,
		same: isSameKeys,
		rebase(current, now, moved) {
			if (!now.includes(current.key)) return null;
			const keys = now.filter((key) => current.keys.includes(key));
			const order = gathered(now, current.key, keys);
			if (!moved) return {
				...current,
				keys,
				order
			};
			const at = current.order.indexOf(current.keys[0]);
			const index = current.order.slice(0, at).filter((key) => now.includes(key)).length;
			return {
				...current,
				keys,
				order: movedTo(order, keys, index)
			};
		},
		commit: (current, details) => options.set(current.order, details),
		say: (type, current, order) => say(type, current.key, order, current.keys.length),
		element
	});
	function say(type, key, order, count = 1) {
		const el = element(key);
		const message = {
			type,
			key,
			label: options.label?.(key) ?? (el ? labelOf(el) : key),
			count,
			position: order.indexOf(key) + 1,
			total: order.length
		};
		announce((options.message ?? reorderMessage)(message), { priority: "assertive" });
	}
	const isDisabled = (key) => {
		const item = items.list().find((entry) => entry.key === key);
		return !!item && !!options.disabled?.(item);
	};
	function grab(key, pointer) {
		const current = value();
		if (draft() || !current.includes(key) || isDisabled(key)) return false;
		const group = new Set(options.group?.(key) ?? []);
		const keys = current.filter((k) => k === key || group.has(k) && !isDisabled(k));
		const order = gathered(current, key, keys);
		setDraft({
			key,
			keys,
			order,
			pointer
		});
		say("grab", key, order, keys.length);
		if (!pointer && keys.length > 1) focusLater(key);
		return true;
	}
	function moveTo(index) {
		const current = draft();
		if (!current) return;
		const order = movedTo(current.order, current.keys, index);
		if (order === current.order) return;
		setDraft({
			...current,
			order
		});
		say("move", current.key, order, current.keys.length);
		if (!current.pointer) focusLater(current.key);
	}
	function stepOf(key, rtl) {
		const kind = orientation();
		if (kind !== "grid") return stepFor(key, kind, rtl);
		if (key !== "ArrowUp" && key !== "ArrowDown") return stepFor(key, "horizontal", rtl);
		const columns = columnsOf(items.list().map(({ el }) => el.getBoundingClientRect().top));
		return key === "ArrowUp" ? -columns : columns;
	}
	function indexAt(x, y) {
		const moving = draft()?.keys ?? [];
		const others = items.list().filter((item) => !moving.includes(item.key));
		const rects = others.map(({ el }) => el.getBoundingClientRect());
		const kind = orientation();
		const reversed = kind !== "vertical" && !!others[0] && isRTL(others[0].el);
		if (kind === "grid") return gridDropIndex(rects, {
			x,
			y
		}, { reversed });
		const vertical = kind === "vertical";
		return dropIndex(rects.map((rect) => vertical ? rect.top + rect.height / 2 : rect.left + rect.width / 2), vertical ? y : x, { reversed });
	}
	const drags = createDragSession(context.onDestroy);
	function follow(key, start) {
		let x = start.x;
		let y = start.y;
		const place = () => {
			const el = element(key);
			if (!el) return;
			el.style.setProperty("--drag-x", `${x - start.x - (el.offsetLeft - start.left)}px`);
			el.style.setProperty("--drag-y", `${y - start.y - (el.offsetTop - start.top)}px`);
		};
		const track = (pointerX, pointerY) => {
			x = pointerX;
			y = pointerY;
			reorder.moveTo(indexAt(x, y));
			place();
		};
		const view = element(key)?.ownerDocument.defaultView;
		let frame = 0;
		const unsubscribe = store.subscribe(() => {
			if (view && !frame) frame = view.requestAnimationFrame(() => (frame = 0, place()));
		});
		const stop = () => {
			unsubscribe();
			if (frame) view?.cancelAnimationFrame(frame);
			const el = element(key);
			el?.style.removeProperty("--drag-x");
			el?.style.removeProperty("--drag-y");
		};
		return {
			track,
			stop
		};
	}
	function float(key, el, start) {
		let x = start.x;
		let y = start.y;
		const preview = bindDragPreview(el, start);
		preview.el.removeAttribute("data-moving");
		preview.el.removeAttribute("data-dragging");
		const count = draft()?.keys.length ?? 1;
		if (count > 1) {
			preview.el.setAttribute("data-drag-count", String(count));
			preview.el.style.setProperty("--drag-count", String(count));
		}
		const scroller = options.createAutoScroll === false ? void 0 : createAutoScroll({
			...options.createAutoScroll,
			ignore: () => element(key),
			onScroll: () => reorder.moveTo(indexAt(x, y))
		});
		const track = (pointerX, pointerY) => {
			x = pointerX;
			y = pointerY;
			preview.move(x, y);
			scroller?.update(x, y);
			reorder.moveTo(indexAt(x, y));
		};
		const stop = () => {
			scroller?.stop();
			preview.remove();
		};
		return {
			track,
			stop
		};
	}
	function pointerdown(event, key) {
		const el = element(key);
		if (!el || !drags.accepts(event) || draft()) return;
		const start = {
			x: event.clientX,
			y: event.clientY,
			left: el.offsetLeft,
			top: el.offsetTop
		};
		let drag;
		let lastMove;
		drags.start(el, event, {
			threshold: 3,
			cancelOnEscape: true,
			onStart: () => {
				if (!grab(key, true)) return false;
				drag = options.preview ? float(key, el, start) : follow(key, start);
			},
			onMove: ({ x, y, event: moveEvent }) => {
				moveEvent.preventDefault();
				lastMove = moveEvent;
				drag?.track(x, y);
			},
			onEnd: (endEvent, canceled) => {
				if (!drag) return;
				drag.stop();
				drag = void 0;
				if (canceled) cancel();
				else drop("drag", lastMove ?? endEvent);
			}
		});
	}
	const reorder = {
		bind(el, part) {
			return items.add({
				key: part.key,
				el,
				props: part.props
			});
		},
		order(state) {
			return state[options.draft]?.order ?? state[options.key];
		},
		moving(state, key) {
			return !!state[options.draft]?.keys.includes(key);
		},
		dragging(state, key) {
			const current = state[options.draft];
			return !!current?.pointer && current.keys.includes(key);
		},
		keydown(event, key) {
			const current = draft();
			if (event.defaultPrevented || current?.pointer) return !!current;
			const modified = event.altKey || event.ctrlKey || event.metaKey;
			if (!current) {
				if (modified || event.key !== " " && event.key !== "Enter" || !grab(key, false)) return false;
				event.preventDefault();
				return true;
			}
			if (event.key === "Tab") {
				cancel(false);
				return true;
			}
			const target = event.target instanceof HTMLElement ? event.target : void 0;
			const step = modified ? void 0 : stepOf(event.key, !!target && isRTL(target));
			if (step !== void 0) {
				event.preventDefault();
				const index = current.order.indexOf(current.keys[0]);
				const count = current.order.length - current.keys.length + 1;
				if (!(typeof step === "number" && Math.abs(step) > 1 && (index + step < 0 || index + step >= count))) moveTo(moveIndex(index, step, count, false));
			} else if (event.key === " " || event.key === "Enter") {
				event.preventDefault();
				drop("move-key", event);
			} else if (event.key === "Escape") {
				event.preventDefault();
				event.stopPropagation();
				cancel();
			}
			return true;
		},
		pointerdown,
		grab: (key) => grab(key, false),
		moveTo,
		drop: (event) => drop("move-key", event),
		cancel: () => cancel(),
		move(key, index) {
			const order = value();
			if (!order.includes(key)) return false;
			const next = movedTo(order, key, index);
			if (next === order) return false;
			if (!options.set(next, { reason: "imperative" })) return false;
			say("drop", key, next);
			return true;
		}
	};
	return reorder;
}
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/drag-and-drop/tree-reorder.js
function treeReorderMessage({ type, label, parent, level, position, total }) {
	const at = `level ${level}${parent ? ` in ${parent}` : ""}, position ${position} of ${total}`;
	if (type === "grab") return `Picked up ${label}, ${at}.`;
	if (type === "move") return `${label}, ${at}.`;
	if (type === "drop") return `Dropped ${label} at ${at}.`;
	return `Moved ${label} back to ${at}.`;
}
function subtreeEnd(rows, index) {
	let end = index + 1;
	while (end < rows.length && rows[end].depth > rows[index].depth) end++;
	return end;
}
function placeOf(rows, index) {
	const depth = rows[index].depth;
	let parent;
	let position = 0;
	for (let i = index - 1; i >= 0 && parent === void 0; i--) if (rows[i].depth === depth) position++;
	else if (rows[i].depth < depth) parent = i;
	return {
		parent,
		position
	};
}
function depthRange(above, below, maxDepth = Infinity) {
	const max = Math.min(maxDepth, above ? above.depth + 1 : 0);
	const min = below ? below.depth : 0;
	return {
		min: Math.min(min, max),
		max
	};
}
function blockMaxDepth(rows, keys, maxDepth) {
	if (maxDepth === void 0) return;
	const block = rows.filter((row) => keys.has(row.key));
	const below = Math.max(...block.map((row) => row.depth)) - block[0].depth;
	return Math.max(0, maxDepth - below);
}
function movedRows(rows, key, before, depth) {
	const from = rows.findIndex((row) => row.key === key);
	if (from < 0) return rows;
	const end = subtreeEnd(rows, from);
	const shift = depth - rows[from].depth;
	const block = rows.slice(from, end).map((row) => shift ? {
		key: row.key,
		depth: row.depth + shift
	} : row);
	const rest = [...rows.slice(0, from), ...rows.slice(end)];
	const at = before === null ? rest.length : rest.findIndex((row) => row.key === before);
	if (at < 0) return rows;
	if (!shift && at === from) return rows;
	rest.splice(at, 0, ...block);
	return rest;
}
function placedRows(rows, key, before, depth, maxDepth) {
	const from = rows.findIndex((row) => row.key === key);
	if (from < 0) return rows;
	const block = new Set(rows.slice(from, subtreeEnd(rows, from)).map((row) => row.key));
	const rest = rows.filter((row) => !block.has(row.key));
	const at = before === null ? rest.length : rest.findIndex((row) => row.key === before);
	const range = depthRange(rest[at - 1], rest[at], blockMaxDepth(rows, block, maxDepth));
	return movedRows(rows, key, before, Math.max(range.min, Math.min(range.max, depth)));
}
var sameRows = (a, b) => a.length === b.length && a.every((row, i) => row.key === b[i].key && row.depth === b[i].depth);
function createTreeReorder(context, options) {
	const { store } = context;
	const elements = /* @__PURE__ */ new Map();
	const { draft, value, setDraft, focusLater, drop, cancel } = createDraftMove({
		store,
		draft: options.draft,
		value: options.key,
		shown: (current) => current.rows,
		same: sameRows,
		rebase(current, now, moved) {
			const index = now.findIndex((row) => row.key === current.key);
			if (index < 0) return null;
			const keys = now.slice(index, subtreeEnd(now, index)).map((row) => row.key);
			if (!moved) return {
				...current,
				keys,
				rows: now
			};
			const present = new Set(now.map((row) => row.key));
			const at = current.rows.findIndex((row) => row.key === current.key);
			const before = current.rows.slice(at).find((row) => present.has(row.key) && !current.keys.includes(row.key) && !keys.includes(row.key));
			const rows = placedRows(now, current.key, before?.key ?? null, current.rows[at].depth, options.maxDepth?.());
			return {
				...current,
				keys,
				rows
			};
		},
		commit: (current, details) => commit(current.rows, current.key, details),
		say: (type, current, rows) => say(type, current.key, rows),
		element: (key) => elements.get(key)
	});
	const shown = (row) => !!elements.get(row.key)?.isConnected;
	function say(type, key, rows) {
		const index = rows.findIndex((row) => row.key === key);
		if (index < 0) return;
		const { parent, position } = placeOf(rows, index);
		let total = 0;
		const depth = rows[index].depth;
		for (let i = parent === void 0 ? 0 : parent + 1; i < rows.length && rows[i].depth >= depth; i++) if (rows[i].depth === depth) total++;
		const name = (k) => options.label?.(k) ?? (elements.get(k) ? labelOf(elements.get(k)) : k);
		const message = {
			type,
			key,
			label: name(key),
			parent: parent === void 0 ? void 0 : name(rows[parent].key),
			level: depth + 1,
			position: position + 1,
			total
		};
		announce((options.message ?? treeReorderMessage)(message), { priority: "assertive" });
	}
	let aim = 0;
	function grab(key, pointer) {
		const rows = value();
		const index = rows.findIndex((row) => row.key === key);
		if (draft() || index < 0 || options.disabled?.(key)) return false;
		aim = rows[index].depth;
		setDraft({
			key,
			keys: rows.slice(index, subtreeEnd(rows, index)).map((row) => row.key),
			rows,
			pointer
		});
		say("grab", key, rows);
		return true;
	}
	function slots(current) {
		const others = current.rows.filter((row) => !current.keys.includes(row.key) && shown(row));
		const at = current.rows.findIndex((row) => row.key === current.key);
		return {
			others,
			slot: current.rows.slice(0, at).filter((row) => !current.keys.includes(row.key) && shown(row)).length,
			depth: current.rows[at].depth
		};
	}
	function place(slot, depth) {
		const current = draft();
		if (!current) return false;
		const { others } = slots(current);
		const to = Math.max(0, Math.min(others.length, slot));
		const deepest = blockMaxDepth(current.rows, new Set(current.keys), options.maxDepth?.());
		const range = depthRange(others[to - 1], others[to], deepest);
		const fitted = Math.max(range.min, Math.min(range.max, depth));
		const rows = movedRows(current.rows, current.key, others[to]?.key ?? null, fitted);
		if (rows === current.rows) return false;
		setDraft({
			...current,
			rows
		});
		say("move", current.key, rows);
		if (!current.pointer) focusLater(current.key);
		return true;
	}
	function commit(rows, key, details) {
		const { parent, position } = placeOf(rows, rows.findIndex((row) => row.key === key));
		return options.set(rows, {
			...details,
			key,
			parent: parent === void 0 ? null : rows[parent].key,
			index: position
		});
	}
	const drags = createDragSession(context.onDestroy);
	function pointerdown(event, key) {
		const el = elements.get(key);
		if (!el || !drags.accepts(event) || draft()) return;
		const start = {
			x: event.clientX,
			y: event.clientY
		};
		let point = start;
		let startDepth = 0;
		let lastMove;
		let preview;
		let dragging = false;
		const track = () => {
			const current = draft();
			if (!current) return;
			const { others } = slots(current);
			const middles = others.map((row) => {
				const rect = elements.get(row.key).getBoundingClientRect();
				return rect.top + rect.height / 2;
			});
			const sideways = (point.x - start.x) * (isRTL(el) ? -1 : 1);
			place(dropIndex(middles, point.y), startDepth + Math.round(sideways / (options.indent?.() ?? 24)));
		};
		const scroller = !options.preview || options.createAutoScroll === false ? void 0 : createAutoScroll({
			...options.createAutoScroll,
			ignore: () => elements.get(key),
			onScroll: track
		});
		drags.start(el, event, {
			threshold: 3,
			cancelOnEscape: true,
			onStart: () => {
				if (!grab(key, true)) return false;
				startDepth = value().find((row) => row.key === key)?.depth ?? 0;
				dragging = true;
				if (options.preview) {
					preview = bindDragPreview(el, start);
					preview.el.removeAttribute("data-moving");
					preview.el.removeAttribute("data-dragging");
					const count = draft()?.keys.length ?? 1;
					if (count > 1) preview.el.setAttribute("data-drag-count", String(count));
				}
			},
			onMove: ({ x, y, event: moveEvent }) => {
				moveEvent.preventDefault();
				lastMove = moveEvent;
				point = {
					x,
					y
				};
				preview?.move(x, y);
				scroller?.update(x, y);
				track();
			},
			onEnd: (endEvent, canceled) => {
				const dragged = dragging;
				scroller?.stop();
				preview?.remove();
				preview = void 0;
				dragging = false;
				if (!dragged) return;
				if (canceled) cancel();
				else drop("drag", lastMove ?? endEvent);
			}
		});
	}
	return {
		bind(el, key) {
			elements.set(key, el);
			return () => {
				if (elements.get(key) === el) elements.delete(key);
			};
		},
		rows(state) {
			return state[options.draft]?.rows ?? state[options.key];
		},
		moving(state, key) {
			return !!state[options.draft]?.keys.includes(key);
		},
		dragging(state, key) {
			const current = state[options.draft];
			return !!current?.pointer && current.keys.includes(key);
		},
		keydown(event, key) {
			const current = draft();
			if (event.defaultPrevented || current?.pointer) return !!current;
			const modified = event.altKey || event.ctrlKey || event.metaKey;
			if (!current) {
				if (modified || event.key !== " " && event.key !== "Enter" || !grab(key, false)) return false;
				event.preventDefault();
				return true;
			}
			if (event.key === "Tab") {
				cancel(false);
				return true;
			}
			const { slot, depth, others } = slots(current);
			const rtl = event.target instanceof Element && isRTL(event.target);
			const inward = event.key === (rtl ? "ArrowLeft" : "ArrowRight");
			const outward = event.key === (rtl ? "ArrowRight" : "ArrowLeft");
			if (event.key === " " || event.key === "Enter") {
				event.preventDefault();
				drop("move-key", event);
			} else if (event.key === "Escape") {
				event.preventDefault();
				event.stopPropagation();
				cancel();
			} else if (modified) {} else if (event.key === "ArrowUp" || event.key === "ArrowDown") {
				event.preventDefault();
				place(slot + (event.key === "ArrowUp" ? -1 : 1), aim);
			} else if (event.key === "Home" || event.key === "End") {
				event.preventDefault();
				place(event.key === "Home" ? 0 : others.length, aim);
			} else if (inward || outward) {
				event.preventDefault();
				if (place(slot, depth + (inward ? 1 : -1))) aim = slots(draft()).depth;
			}
			return true;
		},
		pointerdown,
		grab: (key) => grab(key, false),
		place,
		drop: (event) => drop("move-key", event),
		cancel: () => cancel(),
		move(key, before, depth) {
			const rows = value();
			const next = placedRows(rows, key, before, depth, options.maxDepth?.());
			if (next === rows || !commit(next, key, { reason: "imperative" })) return false;
			say("drop", key, next);
			return true;
		}
	};
}
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/focus/spatial.js
var arrows$3 = {
	ArrowUp: [0, -1],
	ArrowDown: [0, 1],
	ArrowLeft: [-1, 0],
	ArrowRight: [1, 0]
};
function nearestInDirection(from, candidates, direction) {
	const [dx, dy] = direction;
	const cx = (from.left + from.right) / 2;
	const cy = (from.top + from.bottom) / 2;
	let best;
	for (const { key, rect } of candidates) {
		const x = (rect.left + rect.right) / 2 - cx;
		const y = (rect.top + rect.bottom) / 2 - cy;
		const ahead = x * dx + y * dy;
		if (ahead <= 0) continue;
		const aside = Math.abs(dx ? y : x);
		const cone = aside <= ahead;
		const score = ahead + aside * 2;
		if (!best || cone && !best.cone || cone === best.cone && score < best.score) best = {
			key,
			score,
			cone
		};
	}
	return best?.key;
}
function spatialMove(options = {}) {
	const rectOf = options.rect ?? ((el) => el.getBoundingClientRect());
	return (event, { from, items }) => {
		if (event.altKey || event.ctrlKey || event.metaKey) return;
		if (event.key === "Home") return items[0]?.key;
		if (event.key === "End") return items[items.length - 1]?.key;
		const direction = arrows$3[event.key];
		if (!direction) return;
		const candidates = items.filter((item) => item.key !== from.key).map((item) => ({
			key: item.key,
			rect: rectOf(item.el, item.key)
		}));
		return nearestInDirection(rectOf(from.el, from.key), candidates, direction);
	};
}
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/platform/bind-layer.js
function bindLayer(el, options) {
	let active = true;
	const layer = {
		contains: (target) => el.contains(target) || !!options.contains?.(target),
		active: () => active,
		modal: options.modal ?? false,
		el,
		component: "layer",
		onEscape: (event) => {
			event.preventDefault();
			options.onDismiss("escape-key", event);
		},
		onOutsidePress: (event) => options.onDismiss("outside-press", event),
		onBlur: (event) => {
			if (options.closeOnBlur) options.onDismiss("window-blur", event);
		}
	};
	const top = !!options.topLayer && supportsTopLayer();
	if (top) {
		el.setAttribute("popover", "manual");
		if (!el.matches(":popover-open")) el.showPopover();
	}
	const pop = pushLayer(layer);
	return () => {
		active = false;
		pop();
		if (top && el.matches(":popover-open")) el.hidePopover();
	};
}
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/direct-manipulation/move.js
function moveMessage({ keys, label, at }) {
	return `${keys.length > 1 ? `${keys.length} items` : label} moved to ${at.x}, ${at.y}.`;
}
var arrows$2 = {
	ArrowUp: [0, -1],
	ArrowDown: [0, 1],
	ArrowLeft: [-1, 0],
	ArrowRight: [1, 0]
};
function createMove(context, options) {
	const { store } = context;
	const positions = () => store.get()[options.key] ?? {};
	const setDraft = (draft) => store.set({ [options.draft]: draft });
	const drags = createDragSession(context.onDestroy);
	const group = (key) => (options.group?.(key) ?? [key]).filter((k) => !options.disabled?.(k));
	const place = (key, x, y, round) => {
		let point = {
			x: Math.round(x / round) * round,
			y: Math.round(y / round) * round
		};
		const box = options.bounds?.(key);
		if (box) point = {
			x: Math.min(box.maxX, Math.max(box.minX, point.x)),
			y: Math.min(box.maxY, Math.max(box.minY, point.y))
		};
		return point;
	};
	const api = {
		moveBy(keys, dx, dy, details = { reason: "imperative" }) {
			const current = positions();
			const next = { ...current };
			const round = details.reason === "imperative" ? 1 : options.step?.() ?? 1;
			for (const key of keys) {
				const at = current[key] ?? {
					x: 0,
					y: 0
				};
				next[key] = place(key, at.x + dx, at.y + dy, round);
			}
			if (keys.every((key) => next[key].x === current[key]?.x && next[key].y === current[key]?.y)) return false;
			const done = options.set(next, details);
			if (done && keys.length) {
				const label = options.label?.(keys[0]) ?? keys[0];
				announce((options.message ?? moveMessage)({
					keys,
					label,
					at: next[keys[0]]
				}), { priority: "assertive" });
			}
			return done;
		},
		moveTo(key, point, details = { reason: "imperative" }) {
			const at = positions()[key] ?? {
				x: 0,
				y: 0
			};
			return api.moveBy([key], point.x - at.x, point.y - at.y, details);
		},
		keydown(event, key) {
			const direction = arrows$2[event.key];
			if (!direction || !event.altKey || options.disabled?.(key)) return false;
			event.preventDefault();
			const step = options.step?.() ?? 1;
			const by = event.shiftKey ? options.largeStep?.() ?? step * 10 : step;
			api.moveBy(group(key), direction[0] * by, direction[1] * by, {
				reason: "move-key",
				event
			});
			return true;
		},
		pointerdown(event, key, el) {
			if (!drags.accepts(event) || options.disabled?.(key)) return;
			const startX = event.clientX;
			const startY = event.clientY;
			drags.start(el, event, {
				threshold: 3,
				cancelOnEscape: true,
				onStart: () => setDraft({
					keys: group(key),
					dx: 0,
					dy: 0
				}),
				onMove: ({ x, y }) => {
					const draft = store.get()[options.draft];
					const scale = options.scale?.() ?? 1;
					if (draft) setDraft({
						...draft,
						dx: (x - startX) / scale,
						dy: (y - startY) / scale
					});
				},
				onEnd: (end, canceled) => {
					const draft = store.get()[options.draft];
					setDraft(null);
					if (draft && !canceled && (draft.dx || draft.dy)) api.moveBy(draft.keys, draft.dx, draft.dy, {
						reason: "drag",
						event: end
					});
				}
			});
		},
		dragging(state, key) {
			return !!state[options.draft]?.keys.includes(key);
		},
		style(state, key) {
			const draft = state[options.draft];
			if (!draft?.keys.includes(key)) return;
			return `translate:${draft.dx}px ${draft.dy}px;--move-x:${draft.dx}px;--move-y:${draft.dy}px`;
		}
	};
	return api;
}
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/direct-manipulation/resize.js
function resizeMessage({ label, handle, box }) {
	return handle === "move" ? `${label} moved to ${box.x}, ${box.y}.` : `${label} resized to ${box.width} by ${box.height}.`;
}
var resizeCursors = {
	n: "ns-resize",
	s: "ns-resize",
	e: "ew-resize",
	w: "ew-resize",
	ne: "nesw-resize",
	sw: "nesw-resize",
	nw: "nwse-resize",
	se: "nwse-resize",
	move: "move"
};
var arrows$1 = {
	ArrowUp: [0, -1],
	ArrowDown: [0, 1],
	ArrowLeft: [-1, 0],
	ArrowRight: [1, 0]
};
var fromHandle = (event, handle) => handle === "move" && !!event.target?.closest?.("[data-resize-handle]");
function resizeBox(from, handle, dx, dy, limits = {}) {
	const area = limits.bounds;
	const left = area?.left ?? -Infinity;
	const top = area?.top ?? -Infinity;
	const right = area?.right ?? Infinity;
	const bottom = area?.bottom ?? Infinity;
	if (handle === "move") return {
		...from,
		x: clamp(from.x + dx, left, Math.max(left, right - from.width)),
		y: clamp(from.y + dy, top, Math.max(top, bottom - from.height))
	};
	const min = limits.min ?? {
		width: 1,
		height: 1
	};
	const max = limits.max ?? {
		width: Infinity,
		height: Infinity
	};
	const west = handle.includes("w");
	const east = handle.includes("e");
	const north = handle.includes("n");
	const south = handle.includes("s");
	const anchorX = west ? from.x + from.width : from.x;
	const anchorY = north ? from.y + from.height : from.y;
	const roomX = Math.min(max.width, west ? anchorX - left : right - anchorX);
	const roomY = Math.min(max.height, north ? anchorY - top : bottom - anchorY);
	let width = west ? from.width - dx : east ? from.width + dx : from.width;
	let height = north ? from.height - dy : south ? from.height + dy : from.height;
	const ratio = limits.aspect;
	if (ratio) {
		if ((west || east) && (north || south)) if (Math.abs(width / from.width - 1) >= Math.abs(height / from.height - 1)) height = width / ratio;
		else width = height * ratio;
		else if (west || east) height = width / ratio;
		else width = height * ratio;
		const middleY = from.y + from.height / 2;
		const middleX = from.x + from.width / 2;
		const fitY = north || south ? roomY : 2 * Math.min(middleY - top, bottom - middleY, max.height / 2);
		const fitX = west || east ? roomX : 2 * Math.min(middleX - left, right - middleX, max.width / 2);
		width = clamp(width, Math.max(min.width, min.height * ratio), Math.min(fitX, fitY * ratio));
		height = width / ratio;
	} else {
		width = clamp(width, min.width, Math.max(min.width, roomX));
		height = clamp(height, min.height, Math.max(min.height, roomY));
	}
	return {
		x: west ? anchorX - width : east ? anchorX : from.x + (from.width - width) / 2,
		y: north ? anchorY - height : south ? anchorY : from.y + (from.height - height) / 2,
		width,
		height
	};
}
function createResize(context, options) {
	const { store } = context;
	const boxes = () => options.boxes(store.get());
	const setDraft = (draft) => store.set({ [options.draft]: draft });
	const drags = createDragSession(context.onDestroy);
	const fit = (key, from, handle, dx, dy, keepRatio) => resizeBox(from, handle, dx, dy, {
		bounds: options.bounds?.(key),
		min: options.min?.(key),
		max: options.max?.(key),
		aspect: options.aspect?.(key) ?? (keepRatio ? from.width / from.height : void 0)
	});
	const round = (box, size) => ({
		x: Math.round(box.x / size) * size,
		y: Math.round(box.y / size) * size,
		width: Math.round(box.width / size) * size,
		height: Math.round(box.height / size) * size
	});
	const api = {
		box(state, key) {
			const draft = state[options.draft];
			return draft?.key === key ? draft.box : options.boxes(state)[key] ?? null;
		},
		resizeTo(key, box, details = { reason: "imperative" }, handle = "se") {
			const current = boxes()[key];
			if (current && current.x === box.x && current.y === box.y && current.width === box.width && current.height === box.height) return false;
			const done = options.set({
				...boxes(),
				[key]: box
			}, details);
			if (done) announce((options.message ?? resizeMessage)({
				key,
				label: options.label?.(key) ?? key,
				handle,
				box
			}), { priority: "assertive" });
			return done;
		},
		resizeBy(key, handle, dx, dy, details = { reason: "imperative" }) {
			const from = boxes()[key];
			if (!from || options.disabled?.(key)) return false;
			return api.resizeTo(key, fit(key, from, handle, dx, dy, false), details, handle);
		},
		keydown(event, key, handle) {
			const direction = arrows$1[event.key];
			if (!direction || event.altKey || event.metaKey || event.ctrlKey || fromHandle(event, handle)) return false;
			const [x, y] = direction;
			if (x && (handle === "n" || handle === "s") || y && (handle === "e" || handle === "w")) return false;
			event.preventDefault();
			const step = options.step?.() ?? 1;
			const by = event.shiftKey ? options.largeStep?.() ?? step * 10 : step;
			api.resizeBy(key, handle, x * by, y * by, {
				reason: "resize-key",
				event
			});
			return true;
		},
		pointerdown(event, key, handle, el) {
			const from = boxes()[key];
			if (!from || !drags.accepts(event) || options.disabled?.(key) || fromHandle(event, handle)) return;
			const startX = event.clientX;
			const startY = event.clientY;
			drags.start(el, event, {
				threshold: 3,
				cancelOnEscape: true,
				onStart: () => {
					setDraft({
						key,
						handle,
						box: from
					});
				},
				onMove: ({ x, y, event: move }) => {
					const scale = options.scale?.() ?? 1;
					setDraft({
						key,
						handle,
						box: fit(key, from, handle, (x - startX) / scale, (y - startY) / scale, move.shiftKey)
					});
				},
				onEnd: (endEvent, canceled) => {
					const draft = store.get()[options.draft];
					setDraft(null);
					if (draft && !canceled) api.resizeTo(key, round(draft.box, options.step?.() ?? 1), {
						reason: "drag",
						event: endEvent
					}, handle);
				}
			});
		},
		dragging(state, key) {
			const draft = state[options.draft];
			return draft?.key === key ? draft.handle : void 0;
		},
		boxStyle(state, key) {
			const box = options.boxes(state)[key];
			if (!box) return;
			return css({
				position: "absolute",
				left: `var(--resize-x, ${box.x}px)`,
				top: `var(--resize-y, ${box.y}px)`,
				width: `var(--resize-width, ${box.width}px)`,
				height: `var(--resize-height, ${box.height}px)`
			});
		},
		style(state, key) {
			const draft = state[options.draft];
			if (draft?.key !== key) return;
			const { x, y, width, height } = draft.box;
			return `--resize-x:${x}px;--resize-y:${y}px;--resize-width:${width}px;--resize-height:${height}px`;
		},
		handleAttrs(handle) {
			return {
				"data-resize-handle": handle,
				style: css({
					cursor: resizeCursors[handle],
					"touch-action": "none"
				})
			};
		}
	};
	return api;
}
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/selection/lasso.js
var touches = (a, b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
function createLasso(context, options) {
	const { store } = context;
	const setDraft = (draft) => store.set({ [options.draft]: draft });
	const drags = createDragSession(context.onDestroy);
	return {
		pointerdown(event, surface) {
			if (!drags.accepts(event)) return;
			const box = surface.getBoundingClientRect();
			const x0 = event.clientX - box.left;
			const y0 = event.clientY - box.top;
			const base = event.shiftKey ? options.selected() : [];
			const items = elements(context, options.slot).filter((item) => options.selectable?.(item.key) ?? true).map((item) => {
				const r = item.el.getBoundingClientRect();
				return {
					key: item.key,
					rect: {
						left: r.left - box.left,
						top: r.top - box.top,
						right: r.right - box.left,
						bottom: r.bottom - box.top
					}
				};
			});
			drags.start(surface, event, {
				threshold: 3,
				cancelOnEscape: true,
				onMove: ({ x, y }) => {
					const x1 = x - box.left;
					const y1 = y - box.top;
					const rect = {
						left: Math.min(x0, x1),
						top: Math.min(y0, y1),
						right: Math.max(x0, x1),
						bottom: Math.max(y0, y1),
						keys: []
					};
					const hit = items.filter((item) => touches(rect, item.rect)).map((item) => item.key);
					setDraft({
						...rect,
						keys: [.../* @__PURE__ */ new Set([...base, ...hit])]
					});
				},
				onEnd: (end, canceled) => {
					const draft = store.get()[options.draft];
					setDraft(null);
					if (!draft || canceled) return;
					if (options.set(draft.keys, {
						reason: "lasso",
						event: end
					})) announce(options.message?.(draft.keys.length) ?? `${draft.keys.length} ${draft.keys.length === 1 ? "item" : "items"} selected.`);
				}
			});
		},
		touches(state, key) {
			return !!state[options.draft]?.keys.includes(key);
		},
		style(state) {
			const draft = state[options.draft];
			if (!draft) return "display:none";
			return `position:absolute;pointer-events:none;left:${draft.left}px;top:${draft.top}px;width:${draft.right - draft.left}px;height:${draft.bottom - draft.top}px`;
		}
	};
}
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/direct-manipulation/preview.js
function createPreview(context, options) {
	const { store } = context;
	const current = () => store.get()[options.key] ?? null;
	const set = (value, details) => options.set ? options.set(value, details) : (store.set({ [options.key]: value }), true);
	const label = (key) => options.label?.(key) ?? key;
	let sliding = false;
	const drags = createDragSession(context.onDestroy);
	const api = {
		show(key, details = { reason: "imperative" }) {
			const next = key && !options.disabled?.(key) && key !== options.value?.() ? key : null;
			if (next === current()) return false;
			const done = set(next, details);
			if (done && next && details.reason === "list-navigation") announce(options.message?.(label(next)) ?? `Previewing ${label(next)}. Enter to keep it.`);
			return done;
		},
		clear(details = { reason: "imperative" }) {
			return current() !== null && set(null, details);
		},
		choose(key, details = {}) {
			const target = key ?? current();
			if (!target || options.disabled?.(target)) return false;
			const done = options.choose(target, {
				reason: "item-press",
				event: details.event
			});
			api.clear({
				reason: "item-press",
				event: details.event
			});
			return done;
		},
		dragging: () => sliding,
		pointerdown(event, key, surface) {
			if (!drags.accepts(event)) return;
			event.preventDefault();
			const boxes = elements(context, options.slot).map((item) => ({
				key: item.key,
				box: item.el.getBoundingClientRect()
			}));
			const under = (x, y) => boxes.find(({ box }) => x >= box.left && x <= box.right && y >= box.top && y <= box.bottom)?.key ?? null;
			sliding = true;
			api.show(key, {
				reason: "item-hover",
				event
			});
			drags.start(surface, event, {
				cancelOnEscape: true,
				onMove: ({ x, y, event: move }) => {
					const next = under(x, y);
					if (next !== current()) api.show(next, {
						reason: "item-hover",
						event: move
					});
				},
				onEnd: (end, canceled) => {
					sliding = false;
					const landed = canceled ? null : under(end.clientX, end.clientY);
					if (landed && landed !== options.value?.()) api.choose(landed, { event: end });
					else api.clear({
						reason: landed ? "item-press" : "focus-out",
						event: end
					});
				}
			});
		},
		keydown(event, key) {
			if (event.key === "Enter" || event.key === " ") {
				event.preventDefault();
				api.choose(current() ?? key, { event });
				return true;
			}
			if (event.key === "Escape" && current()) {
				event.preventDefault();
				api.clear({
					reason: "escape-key",
					event
				});
				return true;
			}
			return false;
		}
	};
	return api;
}
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/canvas/viewport.js
var rest = 1e5;
var wheelUnit = (event, surface) => event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? surface.clientHeight : 1;
function createViewport(context, options) {
	const { store } = context;
	const minZoom = () => options.minZoom?.() ?? .1;
	const maxZoom = () => options.maxZoom?.() ?? 4;
	const clampZoom = (zoom) => Math.min(maxZoom(), Math.max(minZoom(), zoom));
	const set = (value, details) => options.set ? options.set(value, details) : (store.set({ [options.key]: value }), true);
	const origin = () => {
		const box = options.surface()?.getBoundingClientRect();
		return {
			left: box?.left ?? 0,
			top: box?.top ?? 0,
			width: box?.width ?? 0,
			height: box?.height ?? 0
		};
	};
	const pointers = /* @__PURE__ */ new Map();
	let gesture = null;
	let stop;
	context.onDestroy(() => stop?.());
	let findable;
	let rested = {
		x: 0,
		y: 0
	};
	const restyle = () => store.set({ [options.key]: { ...api.get() } });
	const api = {
		get() {
			return store.get()[options.key] ?? {
				x: 0,
				y: 0,
				zoom: 1
			};
		},
		toCanvas(clientX, clientY) {
			const { x, y, zoom } = api.get();
			const box = origin();
			return {
				x: (clientX - box.left - x) / zoom,
				y: (clientY - box.top - y) / zoom
			};
		},
		toScreen(point) {
			const { x, y, zoom } = api.get();
			const box = origin();
			return {
				x: point.x * zoom + x + box.left,
				y: point.y * zoom + y + box.top
			};
		},
		rectOf(el) {
			const box = el.getBoundingClientRect();
			const a = api.toCanvas(box.left, box.top);
			const b = api.toCanvas(box.right, box.bottom);
			return {
				left: a.x,
				top: a.y,
				right: b.x,
				bottom: b.y
			};
		},
		visible() {
			const { x, y, zoom } = api.get();
			const box = origin();
			return {
				left: -x / zoom,
				top: -y / zoom,
				right: (box.width - x) / zoom,
				bottom: (box.height - y) / zoom
			};
		},
		setViewport(value, details = { reason: "imperative" }) {
			const next = {
				x: value.x,
				y: value.y,
				zoom: clampZoom(value.zoom)
			};
			const now = api.get();
			if (next.x === now.x && next.y === now.y && next.zoom === now.zoom) return false;
			return set(next, details);
		},
		panBy(dx, dy, details = { reason: "imperative" }) {
			const { x, y, zoom } = api.get();
			return api.setViewport({
				x: x + dx,
				y: y + dy,
				zoom
			}, details);
		},
		zoomTo(zoom, at, details = { reason: "imperative" }) {
			const view = api.get();
			const box = origin();
			const px = (at?.x ?? box.left + box.width / 2) - box.left;
			const py = (at?.y ?? box.top + box.height / 2) - box.top;
			const next = clampZoom(zoom);
			const k = next / view.zoom;
			return api.setViewport({
				x: px - (px - view.x) * k,
				y: py - (py - view.y) * k,
				zoom: next
			}, details);
		},
		zoomBy(factor, at, details = { reason: "imperative" }) {
			return api.zoomTo(api.get().zoom * factor, at, details);
		},
		fit(rect, fitOptions = {}, details = { reason: "imperative" }) {
			const box = origin();
			const padding = fitOptions.padding ?? 32;
			const width = Math.max(rect.right - rect.left, 1);
			const height = Math.max(rect.bottom - rect.top, 1);
			const zoom = clampZoom(Math.min((box.width - padding * 2) / width, (box.height - padding * 2) / height, fitOptions.maxZoom ?? 1));
			return api.setViewport({
				x: box.width / 2 - (rect.left + width / 2) * zoom,
				y: box.height / 2 - (rect.top + height / 2) * zoom,
				zoom
			}, details);
		},
		reveal(rect, revealOptions = {}, details = { reason: "focus-in" }) {
			const { zoom } = api.get();
			const seen = api.visible();
			const pad = (revealOptions.padding ?? 24) / zoom;
			const shift = (low, high, from, to) => high - low > to - from - pad * 2 ? (from + to) / 2 - (low + high) / 2 : low < from + pad ? from + pad - low : high > to - pad ? to - pad - high : 0;
			const dx = shift(rect.left, rect.right, seen.left, seen.right);
			const dy = shift(rect.top, rect.bottom, seen.top, seen.bottom);
			return dx || dy ? api.panBy(dx * zoom, dy * zoom, details) : false;
		},
		wheel(event) {
			const surface = options.surface();
			if (!surface) return;
			event.preventDefault();
			const unit = wheelUnit(event, surface);
			if (event.ctrlKey || event.metaKey) {
				const delta = Math.max(-50, Math.min(50, event.deltaY * unit));
				api.zoomBy(Math.exp(-delta * .01), {
					x: event.clientX,
					y: event.clientY
				}, {
					reason: "wheel",
					event
				});
			} else api.panBy(-event.deltaX * unit, -event.deltaY * unit, {
				reason: "wheel",
				event
			});
		},
		pointerdown(event) {
			const surface = options.surface();
			if (!surface || event.pointerType === "mouse" && event.button !== 0 && event.button !== 1) return;
			event.preventDefault();
			try {
				surface.setPointerCapture(event.pointerId);
			} catch {}
			pointers.set(event.pointerId, {
				x: event.clientX,
				y: event.clientY
			});
			const begin = () => {
				const points = [...pointers.values()];
				gesture = {
					center: {
						x: points.reduce((s, p) => s + p.x, 0) / points.length,
						y: points.reduce((s, p) => s + p.y, 0) / points.length
					},
					distance: points.length > 1 ? Math.hypot(points[0].x - points[1].x, points[0].y - points[1].y) : 0,
					view: api.get()
				};
			};
			begin();
			if (pointers.size > 1) return;
			const move = (e) => {
				if (!pointers.has(e.pointerId) || !gesture) return;
				pointers.set(e.pointerId, {
					x: e.clientX,
					y: e.clientY
				});
				const points = [...pointers.values()];
				const center = {
					x: points.reduce((s, p) => s + p.x, 0) / points.length,
					y: points.reduce((s, p) => s + p.y, 0) / points.length
				};
				const { view } = gesture;
				if (points.length > 1 && gesture.distance) {
					const distance = Math.hypot(points[0].x - points[1].x, points[0].y - points[1].y);
					const zoom = clampZoom(view.zoom * (distance / gesture.distance));
					const box = origin();
					const cx = (gesture.center.x - box.left - view.x) / view.zoom;
					const cy = (gesture.center.y - box.top - view.y) / view.zoom;
					api.setViewport({
						x: center.x - box.left - cx * zoom,
						y: center.y - box.top - cy * zoom,
						zoom
					}, {
						reason: "pinch",
						event: e
					});
				} else api.setViewport({
					x: view.x + center.x - gesture.center.x,
					y: view.y + center.y - gesture.center.y,
					zoom: view.zoom
				}, {
					reason: "drag",
					event: e
				});
			};
			const up = (e) => {
				pointers.delete(e.pointerId);
				if (pointers.size) begin();
				else end();
			};
			const end = () => {
				pointers.clear();
				gesture = null;
				surface.removeEventListener("pointermove", move);
				surface.removeEventListener("pointerup", up);
				surface.removeEventListener("pointercancel", up);
				stop = void 0;
			};
			surface.addEventListener("pointermove", move);
			surface.addEventListener("pointerup", up);
			surface.addEventListener("pointercancel", up);
			stop = end;
		},
		keydown(event, at) {
			if (event.altKey || event.ctrlKey || event.metaKey) return false;
			const factor = event.key === "+" || event.key === "=" ? 1.25 : event.key === "-" || event.key === "_" ? .8 : event.key === "0" ? 0 : void 0;
			if (factor === void 0) return false;
			event.preventDefault();
			if (factor ? api.zoomBy(factor, at, {
				reason: "zoom-key",
				event
			}) : api.zoomTo(1, at, {
				reason: "zoom-key",
				event
			})) announce(options.message?.(api.get().zoom) ?? `Zoom ${Math.round(api.get().zoom * 100)}%`);
			return true;
		},
		style(state) {
			const { x, y, zoom } = state[options.key] ?? {
				x: 0,
				y: 0,
				zoom: 1
			};
			const at = findable ? rested : {
				x: 0,
				y: 0
			};
			return `transform:translate(${x + at.x}px,${y + at.y}px) scale(${zoom});transform-origin:0 0;--canvas-zoom:${zoom}`;
		},
		bindFindable(el) {
			const spacer = el.ownerDocument.createElement("div");
			spacer.setAttribute("aria-hidden", "true");
			Object.assign(spacer.style, {
				position: "absolute",
				insetInlineStart: `${rest * 2}px`,
				insetBlockStart: `${rest * 2}px`,
				width: "1px",
				height: "1px",
				visibility: "hidden",
				pointerEvents: "none"
			});
			let bound = true;
			let frame = 0;
			const settle = () => {
				if (!bound) return;
				if (!spacer.isConnected) el.append(spacer);
				el.scrollLeft = el.ownerDocument.defaultView?.getComputedStyle(el).direction === "rtl" ? -rest : rest;
				el.scrollTop = rest;
				const at = {
					x: el.scrollLeft,
					y: el.scrollTop
				};
				if (at.x === rested.x && at.y === rested.y) return;
				rested = at;
				restyle();
			};
			let focusing = false;
			const onFocusIn = () => {
				focusing = true;
				requestAnimationFrame(() => focusing = false);
			};
			const onScroll = (event) => {
				if (!spacer.isConnected || !el.scrollLeft && !el.scrollTop) return settle();
				const dx = el.scrollLeft - rested.x;
				const dy = el.scrollTop - rested.y;
				if (!dx && !dy) return;
				settle();
				api.panBy(-dx, -dy, {
					reason: focusing ? "focus-in" : "find-in-page",
					event
				});
				cancelAnimationFrame(frame);
				frame = requestAnimationFrame(settle);
			};
			findable = el;
			rested = {
				x: 0,
				y: 0
			};
			settle();
			el.addEventListener("scroll", onScroll);
			el.addEventListener("focusin", onFocusIn);
			const view = el.ownerDocument.defaultView;
			const sized = view?.ResizeObserver ? new view.ResizeObserver(settle) : void 0;
			sized?.observe(el);
			return () => {
				bound = false;
				cancelAnimationFrame(frame);
				sized?.disconnect();
				el.removeEventListener("scroll", onScroll);
				el.removeEventListener("focusin", onFocusIn);
				spacer.remove();
				if (findable !== el) return;
				findable = void 0;
				rested = {
					x: 0,
					y: 0
				};
				el.scrollLeft = 0;
				el.scrollTop = 0;
				restyle();
			};
		}
	};
	return api;
}
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/canvas/connect.js
function connectMessage(message, label) {
	if (message.type === "start") return `Connecting from ${label(message.from)}. Arrows choose a port, Enter connects, Escape cancels.`;
	if (message.type === "target") return `To ${label(message.to)}.`;
	if (message.type === "connect") return `Connected ${label(message.from)} to ${label(message.to)}.`;
	return "Canceled.";
}
var arrows = {
	ArrowUp: [0, -1],
	ArrowDown: [0, 1],
	ArrowLeft: [-1, 0],
	ArrowRight: [1, 0]
};
var center = (el) => {
	const box = el.getBoundingClientRect();
	return {
		x: box.left + box.width / 2,
		y: box.top + box.height / 2
	};
};
function createConnect(context, options) {
	const { store } = context;
	const draft = () => store.get()[options.draft];
	const setDraft = (value) => store.set({ [options.draft]: value });
	const point = (x, y) => options.point?.(x, y) ?? {
		x,
		y
	};
	const label = (key) => options.label?.(key) ?? key;
	const say = (message) => announce((options.message ?? connectMessage)(message, label), { priority: "assertive" });
	const can = (from, to) => from !== to && (options.canConnect?.(from, to) ?? true);
	const ports = () => elements(context, options.slot);
	const drags = createDragSession(context.onDestroy);
	const api = {
		active() {
			return !!draft();
		},
		start(from) {
			const el = ports().find((port) => port.key === from)?.el;
			if (!el || !ports().some((port) => can(from, port.key))) return false;
			const at = center(el);
			setDraft({
				from,
				to: null,
				...point(at.x, at.y),
				keyboard: true
			});
			say({
				type: "start",
				from
			});
			return true;
		},
		target(to) {
			const current = draft();
			if (!current || to && !can(current.from, to)) return false;
			const el = to ? ports().find((port) => port.key === to)?.el : void 0;
			const at = el ? center(el) : void 0;
			setDraft({
				...current,
				to,
				...at ? point(at.x, at.y) : {}
			});
			if (to) say({
				type: "target",
				from: current.from,
				to
			});
			return true;
		},
		commit(details = { reason: "connect-key" }) {
			const current = draft();
			setDraft(null);
			if (!current?.to) return false;
			const done = options.connect(current.from, current.to, details);
			if (done) say({
				type: "connect",
				from: current.from,
				to: current.to
			});
			return done;
		},
		cancel() {
			const current = draft();
			drags.cancel();
			setDraft(null);
			if (current?.keyboard) say({
				type: "cancel",
				from: current.from
			});
		},
		keydown(event) {
			const current = draft();
			if (!current) return false;
			const direction = arrows[event.key];
			if (direction) {
				event.preventDefault();
				const all = ports();
				const fromEl = all.find((port) => port.key === (current.to ?? current.from))?.el;
				if (!fromEl) return true;
				const candidates = all.filter((port) => port.key !== current.to && can(current.from, port.key)).map((port) => ({
					key: port.key,
					rect: port.el.getBoundingClientRect()
				}));
				const next = nearestInDirection(fromEl.getBoundingClientRect(), candidates, direction);
				if (next) api.target(next);
				return true;
			}
			if (event.key === "Enter" || event.key === " ") {
				event.preventDefault();
				if (current.to) api.commit({
					reason: "connect-key",
					event
				});
				return true;
			}
			if (event.key === "Escape" || event.key === "Tab") {
				if (event.key === "Escape") event.preventDefault();
				api.cancel();
				return true;
			}
			return false;
		},
		pointerdown(event, from, el) {
			if (!drags.accepts(event)) return;
			event.preventDefault();
			event.stopPropagation();
			const radius = options.radius?.() ?? 28;
			const targets = ports().filter((port) => can(from, port.key)).map((port) => ({
				key: port.key,
				at: center(port.el)
			}));
			const nearest = (x, y) => {
				let best;
				for (const target of targets) {
					const distance = Math.hypot(target.at.x - x, target.at.y - y);
					if (distance <= radius && (!best || distance < best.distance)) best = {
						key: target.key,
						distance
					};
				}
				return best ? targets.find((target) => target.key === best.key) : void 0;
			};
			setDraft({
				from,
				to: null,
				...point(event.clientX, event.clientY),
				keyboard: false
			});
			drags.start(el, event, {
				cancelOnEscape: true,
				onMove: ({ x, y }) => {
					const near = nearest(x, y);
					setDraft({
						from,
						to: near?.key ?? null,
						...near ? point(near.at.x, near.at.y) : point(x, y),
						keyboard: false
					});
				},
				onEnd: (end, canceled) => {
					if (canceled) api.cancel();
					else api.commit({
						reason: "drag",
						event: end
					});
				}
			});
		},
		role(state, key) {
			const current = state[options.draft];
			if (!current) return;
			if (current.from === key) return "source";
			if (current.to === key) return "target";
			return can(current.from, key) ? "candidate" : void 0;
		}
	};
	return api;
}
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/lists/virtualizer.js
var loading;
var load = () => loading ??= import("./findable-rows-CnXIJA1C.js");
function createVirtualizer(options) {
	const keyOf = (index) => options.key?.(index) ?? String(index);
	const sizes = /* @__PURE__ */ new Map();
	const listeners = /* @__PURE__ */ new Set();
	let scroller;
	let offset = 0;
	let viewport = 0;
	let starts = [];
	let dirty = true;
	let snapshot = [];
	let total = 0;
	let endedAt = -1;
	const measured = /* @__PURE__ */ new Map();
	let resizes;
	const elements = /* @__PURE__ */ new Map();
	const slots = /* @__PURE__ */ new Map();
	let tokens = 0;
	let foundIndex = -1;
	let find;
	let windowFrom = -1;
	let windowTo = -1;
	const margin = () => options.scrollMargin ?? 0;
	const sizeOf = (index) => sizes.get(keyOf(index)) ?? options.estimate(index);
	function layout() {
		if (!dirty && starts.length === options.count()) return;
		dirty = false;
		const count = options.count();
		starts = new Array(count);
		let at = 0;
		for (let i = 0; i < count; i++) {
			starts[i] = at;
			at += sizeOf(i);
		}
		total = at;
	}
	function rowAt(at) {
		let low = 0;
		let high = starts.length - 1;
		while (low < high) {
			const middle = low + high >> 1;
			if (starts[middle] + sizeOf(middle) <= at) low = middle + 1;
			else high = middle;
		}
		return Math.max(0, low);
	}
	function compute() {
		layout();
		const count = starts.length;
		const overscan = options.overscan ?? 4;
		const indexes = /* @__PURE__ */ new Set();
		if (count) {
			const from = rowAt(Math.max(0, offset - margin()));
			let to = from;
			const end = offset - margin() + viewport;
			while (to < count - 1 && starts[to] + sizeOf(to) < end) to++;
			windowFrom = Math.max(0, from - overscan);
			windowTo = Math.min(count - 1, to + overscan);
			for (let i = windowFrom; i <= windowTo; i++) indexes.add(i);
			for (const index of options.keep?.() ?? []) if (index >= 0 && index < count) indexes.add(index);
			if (options.onEnd && to >= count - 1 - (options.endThreshold ?? 10) && endedAt !== count) {
				endedAt = count;
				queueMicrotask(() => options.onEnd?.());
			}
		}
		const next = [...indexes].sort((a, b) => a - b).map((index) => ({
			index,
			key: keyOf(index),
			start: starts[index],
			size: sizeOf(index),
			...index === foundIndex && { found: true }
		}));
		if (next.length === snapshot.length && next.every((item, i) => item.key === snapshot[i].key && item.start === snapshot[i].start && item.size === snapshot[i].size && item.index === snapshot[i].index && item.found === snapshot[i].found)) return false;
		snapshot = next;
		return true;
	}
	function update() {
		if (!compute()) return;
		if (foundIndex !== -1 && !snapshot.some((item) => item.index === foundIndex)) foundIndex = -1;
		releaseSlots();
		find?.sync();
		for (const listener of [...listeners]) listener();
	}
	function setFound(index) {
		if (foundIndex === index) return;
		foundIndex = index;
		if (compute()) for (const listener of [...listeners]) listener();
	}
	const piecesOf = (index) => {
		const text = options.findable?.(index) ?? "";
		return typeof text === "string" ? [text] : [...text];
	};
	function adopt(index) {
		if (find) return find.adopt(index);
		const own = slots.get(index);
		if (!own || index >= options.count()) return;
		const plain = piecesOf(index);
		own.forEach((slot, part) => {
			if (slot && slot.el.textContent !== plain[part]) slot.el.textContent = plain[part] ?? "";
		});
	}
	function releaseSlots() {
		if (!slots.size) return;
		const shown = new Set(snapshot.map((item) => item.index));
		for (const [index, own] of slots) {
			if (shown.has(index)) continue;
			slots.delete(index);
			own.forEach((slot, part) => slot && find?.restore(index, part, slot.el));
		}
	}
	const host = {
		count: () => options.count(),
		pieces: piecesOf,
		horizontal: () => !!options.horizontal,
		scroller: () => scroller,
		items: () => snapshot,
		range: () => [windowFrom, windowTo],
		elements,
		slots,
		place(index) {
			layout();
			return {
				start: starts[index] + margin() - offset,
				size: sizeOf(index)
			};
		},
		reveal(index) {
			foundIndex = index;
			api.scrollToIndex(index, {
				align: "center",
				behavior: "instant"
			});
			if (!snapshot.some((item) => item.found)) {
				foundIndex = -1;
				setFound(index);
			}
		}
	};
	function record(el) {
		const index = measured.get(el);
		if (index === void 0) return;
		const rect = el.getBoundingClientRect();
		const size = options.horizontal ? rect.width : rect.height;
		const key = keyOf(index);
		if (!size || sizes.get(key) === size) return;
		layout();
		const above = !!scroller && (starts[index] ?? 0) + margin() < offset;
		const change = size - sizeOf(index);
		sizes.set(key, size);
		dirty = true;
		if (above && scroller) {
			if (options.horizontal) scroller.scrollLeft += change;
			else scroller.scrollTop += change;
			read();
		}
		update();
	}
	function read() {
		if (!scroller) return;
		offset = options.horizontal ? scroller.scrollLeft : scroller.scrollTop;
		viewport = options.horizontal ? scroller.clientWidth : scroller.clientHeight;
	}
	const api = {
		items() {
			compute();
			return snapshot;
		},
		size() {
			layout();
			return total;
		},
		subscribe(listener) {
			listeners.add(listener);
			return () => void listeners.delete(listener);
		},
		connect(el, connectOptions = {}) {
			scroller = el;
			let connected = true;
			if (connectOptions.findable && options.findable) load().then(({ attachFindable }) => {
				if (!connected || find) return;
				find = attachFindable(host, el);
				for (const index of slots.keys()) adopt(index);
			});
			const done = () => {
				if (foundIndex === -1) return;
				find?.release();
				setFound(-1);
			};
			el.addEventListener("pointerdown", done);
			el.addEventListener("keydown", done);
			const onScroll = () => {
				read();
				update();
			};
			el.addEventListener("scroll", onScroll, { passive: true });
			const view = el.ownerDocument.defaultView;
			const box = view?.ResizeObserver ? new view.ResizeObserver(onScroll) : void 0;
			box?.observe(el);
			onScroll();
			return () => {
				el.removeEventListener("scroll", onScroll);
				el.removeEventListener("pointerdown", done);
				el.removeEventListener("keydown", done);
				box?.disconnect();
				connected = false;
				find?.detach();
				find = void 0;
				if (scroller === el) scroller = void 0;
			};
		},
		measure(index, el) {
			if (!el) return () => {};
			const first = !measured.has(el);
			const before = measured.get(el);
			if (before !== void 0 && before !== index && elements.get(before) === el) elements.delete(before);
			measured.set(el, index);
			elements.set(index, el);
			if (first) {
				const view = el.ownerDocument.defaultView;
				if (!resizes && view?.ResizeObserver) resizes = new view.ResizeObserver((entries) => {
					for (const entry of entries) record(entry.target);
				});
				resizes?.observe(el);
			}
			record(el);
			return () => {
				const shown = measured.get(el);
				measured.delete(el);
				if (shown !== void 0 && elements.get(shown) === el) elements.delete(shown);
				resizes?.unobserve(el);
			};
		},
		scrollToIndex(index, { align = "auto", behavior } = {}) {
			layout();
			if (!scroller || index < 0 || index >= starts.length) return;
			read();
			const start = starts[index] + margin();
			const size = sizeOf(index);
			let to = offset;
			if (align === "start") to = start - margin();
			else if (align === "end") to = start + size - viewport;
			else if (align === "center") to = start + size / 2 - (viewport + margin()) / 2;
			else if (start < offset + margin()) to = start - margin();
			else if (start + size > offset + viewport) to = start + size - viewport;
			if (to === offset) return;
			scroller.scrollTo({
				[options.horizontal ? "left" : "top"]: Math.max(0, to),
				behavior
			});
			read();
			update();
		},
		refresh() {
			dirty = true;
			read();
			update();
			if (find) find.refresh();
			else for (const index of slots.keys()) adopt(index);
		},
		findableText(index, el, part = 0) {
			if (!el) return () => {};
			const own = slots.get(index) ?? [];
			const token = ++tokens;
			own[part] = {
				el,
				token
			};
			slots.set(index, own);
			adopt(index);
			return () => {
				queueMicrotask(() => {
					const list = slots.get(index);
					if (list?.[part]?.token !== token) return;
					list[part] = void 0;
					if (!list.some(Boolean)) slots.delete(index);
					find?.restore(index, part, el);
				});
			};
		},
		reset() {
			sizes.clear();
			api.refresh();
		}
	};
	return api;
}
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/focus/grid-focus.js
var sameCell = (a, b) => !!a && !!b && a.row === b.row && a.col === b.col;
var cellName = (cell) => `${cell.row}:${cell.col}`;
var byCell = {
	values: ({ props }) => [cellName(props)],
	moved(previous, next, notify) {
		if (!previous || !next) return true;
		notify(cellName(previous));
		notify(cellName(next));
	}
};
function createGridFocus(context, options) {
	const { store } = context;
	const cells = /* @__PURE__ */ new Map();
	const active = () => store.get()[options.key];
	let pending = null;
	let first;
	const allowed = (cell) => cell.row >= 0 && cell.col >= 0 && cell.row < options.rows() && cell.col < options.cols() && !options.disabled?.(cell);
	function firstAllowed(state) {
		const rows = options.rows();
		const cols = options.cols();
		const current = context.options();
		if (first?.state === state && first.options === current && first.rows === rows && first.cols === cols) return first.cell;
		let cell = null;
		for (let row = 0; row < rows && !cell; row++) for (let col = 0; col < cols && !cell; col++) if (allowed({
			row,
			col
		})) cell = {
			row,
			col
		};
		first = {
			state,
			options: current,
			rows,
			cols,
			cell
		};
		return cell;
	}
	function step(cell, dr, dc) {
		let next = {
			row: cell.row + dr,
			col: cell.col + dc
		};
		while (next.row >= 0 && next.col >= 0 && next.row < options.rows() && next.col < options.cols()) {
			if (allowed(next)) return next;
			next = {
				row: next.row + dr,
				col: next.col + dc
			};
		}
		return cell;
	}
	function places() {
		const rendered = new Map(cells);
		for (const part of context.parts()) {
			const props = part.props;
			if (part.el && cells.has(part.el) && typeof props.row === "number" && typeof props.col === "number") rendered.set(part.el, {
				row: props.row,
				col: props.col
			});
		}
		return rendered;
	}
	function elementAt(cell) {
		let found;
		for (const [el, place] of places()) if (sameCell(place, cell)) found = el;
		return found;
	}
	function focusElement(cell) {
		const el = elementAt(cell);
		if (el?.isConnected) {
			pending = null;
			if (el.ownerDocument.activeElement !== el) el.focus({ preventScroll: false });
		} else pending = cell;
	}
	const api = {
		active,
		tabIndex(state, cell) {
			return sameCell(state[options.key] ?? firstAllowed(state), cell) ? "0" : "-1";
		},
		isActive(state, cell) {
			return sameCell(state[options.key], cell);
		},
		placeOf: (el) => places().get(el),
		bind(el, cell) {
			cells.delete(el);
			cells.set(el, {
				row: cell.row,
				col: cell.col
			});
			if (sameCell(pending, cell)) queueMicrotask(() => sameCell(pending, cell) && focusElement(cell));
			return () => {
				cells.delete(el);
			};
		},
		focus(cell, details = { reason: "imperative" }) {
			if (!allowed(cell)) return false;
			const from = active();
			if (!sameCell(from, cell)) store.set({ [options.key]: {
				row: cell.row,
				col: cell.col
			} });
			options.reveal?.(cell);
			focusElement(cell);
			if (!sameCell(from, cell)) options.onMove?.(cell, {
				from,
				reason: details.reason,
				event: details.event,
				shift: !!details.shift
			});
			return true;
		},
		keydown(event) {
			if (event.defaultPrevented || event.altKey) return false;
			const from = active() ?? firstAllowed(store.get());
			if (!from) return false;
			const rtl = event.target instanceof Element && isRTL(event.target);
			const page = options.pageSize?.() ?? 10;
			const last = {
				row: options.rows() - 1,
				col: options.cols() - 1
			};
			let to;
			const ctrl = event.ctrlKey || event.metaKey;
			if (event.key === "ArrowUp" && !ctrl) to = step(from, -1, 0);
			else if (event.key === "ArrowDown" && !ctrl) to = step(from, 1, 0);
			else if (event.key === "ArrowLeft" && !ctrl) to = step(from, 0, rtl ? 1 : -1);
			else if (event.key === "ArrowRight" && !ctrl) to = step(from, 0, rtl ? -1 : 1);
			else if (event.key === "Home") to = ctrl ? step({
				row: -1,
				col: 0
			}, 1, 0) : step({
				row: from.row,
				col: -1
			}, 0, 1);
			else if (event.key === "End") to = ctrl ? step({
				row: last.row + 1,
				col: last.col
			}, -1, 0) : step({
				row: from.row,
				col: last.col + 1
			}, 0, -1);
			else if (event.key === "PageUp") to = step({
				row: Math.max(0, from.row - page) + 1,
				col: from.col
			}, -1, 0);
			else if (event.key === "PageDown") to = step({
				row: Math.min(last.row, from.row + page) - 1,
				col: from.col
			}, 1, 0);
			if (!to) return false;
			event.preventDefault();
			return api.focus(to, {
				reason: "list-navigation",
				event,
				shift: event.shiftKey
			});
		}
	};
	return api;
}
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/selection/cell-range.js
function cellRangeMessage({ top, left, bottom, right }) {
	const rows = bottom - top + 1;
	const cols = right - left + 1;
	return rows * cols === 1 ? "1 cell selected" : `${rows} ${rows === 1 ? "row" : "rows"} by ${cols} ${cols === 1 ? "column" : "columns"} selected`;
}
var boundsOf = ({ anchor, end }) => ({
	top: Math.min(anchor.row, end.row),
	left: Math.min(anchor.col, end.col),
	bottom: Math.max(anchor.row, end.row),
	right: Math.max(anchor.col, end.col)
});
function eachOutside(bounds, other, notify) {
	for (let row = bounds.top; row <= bounds.bottom; row++) {
		const inside = !!other && row >= other.top && row <= other.bottom;
		for (let col = bounds.left; col <= bounds.right; col++) if (inside && col >= other.left && col <= other.right) col = other.right;
		else notify(`${row}:${col}`);
	}
}
function eachMovedSide(before, after, notify) {
	const row = (bounds, at) => {
		for (let col2 = bounds.left; col2 <= bounds.right; col2++) notify(`${at}:${col2}`);
	};
	const col = (bounds, at) => {
		for (let row2 = bounds.top; row2 <= bounds.bottom; row2++) notify(`${row2}:${at}`);
	};
	if (before.top !== after.top) row(before, before.top), row(after, after.top);
	if (before.bottom !== after.bottom) row(before, before.bottom), row(after, after.bottom);
	if (before.left !== after.left) col(before, before.left), col(after, after.left);
	if (before.right !== after.right) col(before, before.right), col(after, after.right);
}
var byCellRange = {
	values: ({ props }) => [`${props.row}:${props.col}`],
	moved(previous, next, notify) {
		const before = previous ? boundsOf(previous) : null;
		const after = next ? boundsOf(next) : null;
		if (before) eachOutside(before, after, notify);
		if (after) eachOutside(after, before, notify);
		if (before && after) eachMovedSide(before, after, notify);
	}
};
function cellsToText(rows) {
	const quote = (value) => /[\t\n\r"]/.test(value) ? `"${value.replace(/"/g, "\"\"")}"` : value;
	return rows.map((row) => row.map(quote).join("	")).join("\n");
}
function textToCells(text) {
	const rows = [[]];
	let cell = "";
	let quoted = false;
	for (let i = 0; i < text.length; i++) {
		const char = text[i];
		if (quoted) if (char === "\"" && text[i + 1] === "\"") {
			cell += "\"";
			i++;
		} else if (char === "\"") quoted = false;
		else cell += char;
		else if (char === "\"" && cell === "") quoted = true;
		else if (char === "	") {
			rows[rows.length - 1].push(cell);
			cell = "";
		} else if (char === "\n" || char === "\r") {
			if (char === "\r" && text[i + 1] === "\n") i++;
			rows[rows.length - 1].push(cell);
			cell = "";
			rows.push([]);
		} else cell += char;
	}
	rows[rows.length - 1].push(cell);
	if (rows.length > 1 && rows[rows.length - 1].length === 1 && rows[rows.length - 1][0] === "") rows.pop();
	return rows;
}
function createCellRange(context, options) {
	const { store } = context;
	const { grid } = options;
	const joined = /* @__PURE__ */ new WeakSet();
	const drags = createDragSession(context.onDestroy);
	const current = () => store.get()[options.key];
	const set = (range, details) => options.set ? options.set(range, details) : (store.set({ [options.key]: range }), true);
	const clamp = (cell) => ({
		row: Math.max(0, Math.min(options.rows() - 1, cell.row)),
		col: Math.max(0, Math.min(options.cols() - 1, cell.col))
	});
	const everyCell = () => ({
		anchor: {
			row: 0,
			col: 0
		},
		end: {
			row: options.rows() - 1,
			col: options.cols() - 1
		}
	});
	const say = (range) => {
		const bounds = api.bounds({ [options.key]: range });
		if (bounds) announce((options.message ?? cellRangeMessage)(bounds));
	};
	const api = {
		bounds(state) {
			const range = state[options.key];
			if (range) return boundsOf(range);
			const active = grid.active();
			return active ? {
				top: active.row,
				left: active.col,
				bottom: active.row,
				right: active.col
			} : null;
		},
		contains(state, cell) {
			const bounds = api.bounds(state);
			return !!bounds && cell.row >= bounds.top && cell.row <= bounds.bottom && cell.col >= bounds.left && cell.col <= bounds.right;
		},
		cellAttrs(state, cell) {
			const range = state[options.key];
			if (!(!!range && api.contains(state, cell))) return { "aria-selected": "false" };
			const { top, left, bottom, right } = boundsOf(range);
			const edges = [
				cell.row === top && "top",
				cell.col === right && "right",
				cell.row === bottom && "bottom",
				cell.col === left && "left"
			].filter(Boolean);
			return {
				"aria-selected": "true",
				"data-selected": "",
				"data-range-edge": edges.length ? edges.join(" ") : void 0
			};
		},
		select(range, details = { reason: "imperative" }) {
			const next = range && {
				anchor: clamp(range.anchor),
				end: clamp(range.end)
			};
			const previous = current();
			if (previous === next || previous && next && previous.anchor.row === next.anchor.row && previous.anchor.col === next.anchor.col && previous.end.row === next.end.row && previous.end.col === next.end.col) return false;
			return set(next, details);
		},
		selectAll(details) {
			return api.select(everyCell(), details);
		},
		selectRows(from, to = from, details) {
			return api.select({
				anchor: {
					row: from,
					col: 0
				},
				end: {
					row: to,
					col: options.cols() - 1
				}
			}, details);
		},
		selectColumns(from, to = from, details) {
			return api.select({
				anchor: {
					row: 0,
					col: from
				},
				end: {
					row: options.rows() - 1,
					col: to
				}
			}, details);
		},
		bind(el, cell) {
			joined.add(el);
			const leave = grid.bind(el, cell);
			return () => {
				joined.delete(el);
				leave();
			};
		},
		keydown(event) {
			if (event.defaultPrevented || event.altKey) return false;
			const active = grid.active() ?? {
				row: 0,
				col: 0
			};
			const range = current();
			const mod = event.ctrlKey || event.metaKey;
			const done = (next) => {
				event.preventDefault();
				if (api.select(next, {
					reason: "list-navigation",
					event
				})) say(next);
				return true;
			};
			if (mod && !event.shiftKey && event.key.toLowerCase() === "a") return done(everyCell());
			if (event.key === " " && event.shiftKey && !mod) {
				const { top, bottom } = range ? boundsOf(range) : {
					top: active.row,
					bottom: active.row
				};
				return done({
					anchor: {
						row: top,
						col: 0
					},
					end: {
						row: bottom,
						col: options.cols() - 1
					}
				});
			}
			if (event.key === " " && mod && !event.shiftKey) {
				const { left, right } = range ? boundsOf(range) : {
					left: active.col,
					right: active.col
				};
				return done({
					anchor: {
						row: 0,
						col: left
					},
					end: {
						row: options.rows() - 1,
						col: right
					}
				});
			}
			if (event.key === "Escape" && range) return done(null);
			if (event.shiftKey) {
				const rtl = event.target instanceof Element && isRTL(event.target);
				const end = range?.end ?? active;
				const last = {
					row: options.rows() - 1,
					col: options.cols() - 1
				};
				const far = (to2, edge) => mod ? edge : to2;
				let to;
				if (event.key === "ArrowUp") to = {
					row: far(end.row - 1, 0),
					col: end.col
				};
				else if (event.key === "ArrowDown") to = {
					row: far(end.row + 1, last.row),
					col: end.col
				};
				else if (event.key === "ArrowLeft") to = {
					row: end.row,
					col: far(end.col + (rtl ? 1 : -1), rtl ? last.col : 0)
				};
				else if (event.key === "ArrowRight") to = {
					row: end.row,
					col: far(end.col + (rtl ? -1 : 1), rtl ? 0 : last.col)
				};
				else if (event.key === "Home") to = mod ? {
					row: 0,
					col: 0
				} : {
					row: end.row,
					col: 0
				};
				else if (event.key === "End") to = mod ? last : {
					row: end.row,
					col: last.col
				};
				if (to) {
					const next = {
						anchor: range?.anchor ?? active,
						end: clamp(to)
					};
					options.reveal?.(next.end);
					return done(next.anchor.row === next.end.row && next.anchor.col === next.end.col ? null : next);
				}
			}
			if (!grid.keydown(event)) return false;
			api.select(null, {
				reason: "list-navigation",
				event
			});
			return true;
		},
		pointerdown(event, cell) {
			if (!drags.accepts(event)) return;
			const active = grid.active();
			if (event.shiftKey && active) {
				event.preventDefault();
				api.select({
					anchor: current()?.anchor ?? active,
					end: cell
				}, {
					reason: "item-press",
					event
				});
				return;
			}
			grid.focus(cell, {
				reason: "item-press",
				event
			});
			api.select(null, {
				reason: "item-press",
				event
			});
			const pressed = event.currentTarget;
			let el = pressed instanceof Element && joined.has(pressed) ? pressed : event.target instanceof Element ? event.target : null;
			while (el && !joined.has(el)) el = el.parentElement;
			if (!(el instanceof HTMLElement)) return;
			let last = {
				x: event.clientX,
				y: event.clientY
			};
			const paint = () => {
				const hit = el.ownerDocument.elementsFromPoint(last.x, last.y).map((node) => joined.has(node) ? grid.placeOf(node) : void 0).find(Boolean);
				if (!hit) return;
				api.select(hit.row === cell.row && hit.col === cell.col ? null : {
					anchor: cell,
					end: hit
				}, {
					reason: "drag",
					event
				});
			};
			const scroll = createAutoScroll({ onScroll: paint });
			drags.start(el, event, {
				onMove: ({ x, y }) => {
					last = {
						x,
						y
					};
					scroll.update(x, y);
					paint();
				},
				onEnd: () => scroll.stop()
			});
		},
		text(state, read) {
			const bounds = api.bounds(state);
			if (!bounds) return "";
			const rows = [];
			for (let row = bounds.top; row <= bounds.bottom; row++) {
				const cells = [];
				for (let col = bounds.left; col <= bounds.right; col++) cells.push(read({
					row,
					col
				}));
				rows.push(cells);
			}
			return cellsToText(rows);
		}
	};
	return api;
}
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/direct-manipulation/swipe-actions.js
var slop = 8;
var flick = .3;
function createSwipeActions(context, options) {
	const { store } = context;
	const rows = /* @__PURE__ */ new Map();
	const actions = /* @__PURE__ */ new Map();
	const actionsId = (key, side) => `${side}:${key}`;
	const drags = createDragSession(context.onDestroy);
	let offOutside;
	context.onDestroy(() => offOutside?.());
	const open = () => store.get()[options.key];
	const rtl = (key) => {
		const el = rows.get(key);
		return !!el && isRTL(el);
	};
	const sign = (key, side) => side === "start" !== rtl(key) ? 1 : -1;
	const sideOf = (key, x) => x > 0 !== rtl(key) ? "start" : "end";
	const width = (key, side) => actions.get(actionsId(key, side))?.getBoundingClientRect().width ?? 0;
	const buttons = (key, side) => [...actions.get(actionsId(key, side))?.querySelectorAll("button, [href], [tabindex]") ?? []];
	function setOpen(next) {
		store.set({
			[options.key]: next,
			[options.draft]: null
		});
		offOutside?.();
		offOutside = void 0;
		if (!next) return;
		const doc = rows.get(next.key)?.ownerDocument;
		if (doc) offOutside = on(doc, "pointerdown", (event) => {
			if (event.isPrimary && !rows.get(next.key)?.contains(event.target)) api.close();
		}, { capture: true });
	}
	const api = {
		open,
		offset(state, key) {
			const swiping = state[options.draft];
			if (swiping?.key === key) return swiping.x;
			const shown = state[options.key];
			return shown?.key === key ? sign(key, shown.side) * width(key, shown.side) : 0;
		},
		contentAttrs(state, key) {
			const swiping = state[options.draft];
			const mine = swiping?.key === key;
			const x = api.offset(state, key);
			return {
				style: `--swipe-x:${x}px`,
				"data-swipe": x ? sideOf(key, x) : void 0,
				"data-swiping": mine ? "" : void 0,
				"data-full": mine && swiping.full ? "" : void 0
			};
		},
		actionsAttrs(state, key, side) {
			const shown = state[options.key];
			const visible = shown?.key === key && shown.side === side;
			return {
				"data-side": side,
				inert: visible ? void 0 : ""
			};
		},
		bindRow(el, key) {
			rows.set(key, el);
			return () => {
				if (rows.get(key) === el) rows.delete(key);
			};
		},
		bindActions(el, key, side) {
			const id = actionsId(key, side);
			actions.set(id, el);
			return () => {
				if (actions.get(id) === el) actions.delete(id);
			};
		},
		show(key, side, { focus = false } = {}) {
			if (!width(key, side) || options.disabled?.(key)) return false;
			setOpen({
				key,
				side
			});
			if (focus) {
				const el = actions.get(actionsId(key, side));
				if (el) el.inert = false;
				buttons(key, side)[0]?.focus();
			}
			return true;
		},
		close({ focus = false } = {}) {
			const shown = open();
			if (!shown) return false;
			if (focus) rows.get(shown.key)?.focus();
			setOpen(null);
			return true;
		},
		pointerdown(event, key, el) {
			if (!drags.accepts(event) || options.disabled?.(key)) return;
			const shown = open();
			if (shown?.key === key && actions.get(actionsId(key, shown.side))?.contains(event.target)) return;
			const from = shown?.key === key ? sign(key, shown.side) * width(key, shown.side) : 0;
			if (!from && !width(key, "start") && !width(key, "end")) return;
			const rowWidth = el.getBoundingClientRect().width || 1;
			const fraction = options.fullSwipe?.() ?? .6;
			const velocity = createVelocityTracker();
			velocity.add(event.timeStamp, event.clientX);
			let last = {
				x: from,
				side: sideOf(key, from),
				full: false
			};
			const place = (dx) => {
				const raw = from + dx;
				const side = sideOf(key, raw);
				const room = width(key, side);
				const full = !!options.onFullSwipe && room > 0;
				const limit = full ? rowWidth : room;
				const past = Math.abs(raw) - limit;
				last = {
					x: past > 0 ? Math.sign(raw) * (limit + rubberBand(past, rowWidth)) : raw,
					side,
					full: full && Math.abs(raw) >= rowWidth * fraction
				};
				store.set({ [options.draft]: {
					key,
					...last
				} });
			};
			const finish = (end, canceled) => {
				if (options.disabled?.(key)) return setOpen(null);
				const { x, side, full } = last;
				if (!canceled && full && options.onFullSwipe?.(key, side, { event: end })) return setOpen(null);
				const room = width(key, side);
				const speed = canceled ? 0 : velocity.velocity(end.timeStamp);
				setOpen((Math.abs(speed) >= flick ? Math.sign(speed) === Math.sign(x) : Math.abs(x) >= room / 2) && room && x ? {
					key,
					side
				} : null);
			};
			drags.startOnMove(el, event, {
				pick(move) {
					const dx = move.clientX - event.clientX;
					const dy = move.clientY - event.clientY;
					if (Math.hypot(dx, dy) < slop) return;
					if (Math.abs(dy) >= Math.abs(dx)) return false;
					velocity.add(move.timeStamp, move.clientX);
					place(dx);
					return true;
				},
				onMove: ({ x, event: next }) => {
					velocity.add(next.timeStamp, x);
					place(x - event.clientX);
				},
				onEnd: finish,
				onTap: () => from && api.close()
			});
		},
		keydown(event, key) {
			if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return false;
			const shown = open()?.key === key ? open() : null;
			if (event.key === "Escape" && shown) {
				event.preventDefault();
				return api.close({ focus: true });
			}
			if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return false;
			const dx = event.key === "ArrowRight" ? 1 : -1;
			if (!shown) {
				if (!api.show(key, sideOf(key, dx), { focus: true })) return false;
				event.preventDefault();
				return true;
			}
			event.preventDefault();
			const list = buttons(key, shown.side);
			const index = list.indexOf(event.target);
			const next = index === -1 ? 0 : index + (rtl(key) ? -dx : dx);
			if (index === -1 ? dx === sign(key, shown.side) : next < 0 || next >= list.length) {
				if (dx === sign(key, shown.side)) api.close({ focus: true });
				return true;
			}
			list[next].focus();
			return true;
		}
	};
	return api;
}
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/lists/stick-to-bottom.js
function createStickToBottom(options = {}) {
	let state = {
		following: options.initial ?? true,
		atBottom: true,
		unseen: false
	};
	const listeners = /* @__PURE__ */ new Set();
	let scroller;
	let ours = null;
	let lastTop = 0;
	let lastHeight = 0;
	let anchor = null;
	let pinned;
	const threshold = () => options.threshold ?? 24;
	const distance = (el) => el.scrollHeight - el.clientHeight - el.scrollTop;
	function set(next) {
		const merged = {
			...state,
			...next
		};
		if (merged.atBottom) merged.unseen = false;
		if (merged.following === state.following && merged.atBottom === state.atBottom && merged.unseen === state.unseen) return;
		state = merged;
		options.onChange?.(state);
		for (const listener of [...listeners]) listener();
	}
	const rowsOf = (el) => {
		let parent = el;
		while (parent.children.length === 1 && parent.children[0].children.length) parent = parent.children[0];
		return parent;
	};
	const offset = (el, row) => row.getBoundingClientRect().top - el.getBoundingClientRect().top + el.scrollTop;
	function pin(el) {
		pinned = void 0;
		if (state.following) return;
		const rows = rowsOf(el).children;
		const box = el.getBoundingClientRect();
		let found;
		let low = 0;
		let high = rows.length - 1;
		while (low <= high) {
			const middle = low + high >> 1;
			let probe = middle;
			while (probe <= high && !rows[probe].getClientRects().length) probe++;
			if (probe > high) {
				high = middle - 1;
				continue;
			}
			const rect = rows[probe].getBoundingClientRect();
			if (rect.bottom <= box.top) low = probe + 1;
			else {
				found = {
					row: rows[probe],
					rect
				};
				high = middle - 1;
			}
		}
		if (found && found.rect.top < box.bottom) pinned = {
			row: found.row,
			top: found.rect.top - box.top + el.scrollTop
		};
	}
	function toEnd(el, behavior) {
		const top = el.scrollHeight - el.clientHeight;
		ours = Math.max(0, Math.round(top));
		if (behavior === "smooth") el.scrollTo({
			top,
			behavior
		});
		else el.scrollTop = top;
	}
	function resized() {
		const el = scroller;
		if (!el) return;
		let unseen = false;
		if (anchor !== null && el.scrollHeight !== lastHeight) {
			ours = Math.round(el.scrollHeight - el.clientHeight - anchor);
			el.scrollTop = ours;
			anchor = null;
		} else if (state.following) toEnd(el);
		else {
			const moved = pinned && el.contains(pinned.row) ? offset(el, pinned.row) - pinned.top : 0;
			if (Math.abs(moved) >= 1) {
				const clamped = el.scrollTop < lastTop && distance(el) < 1;
				ours = Math.round((clamped ? lastTop : el.scrollTop) + moved);
				el.scrollTop = ours;
			}
			unseen = el.scrollHeight - moved > lastHeight;
		}
		lastHeight = el.scrollHeight;
		lastTop = el.scrollTop;
		pin(el);
		set({
			atBottom: distance(el) <= threshold(),
			...unseen && { unseen }
		});
	}
	function scrolled() {
		const el = scroller;
		if (!el) return;
		const top = el.scrollTop;
		const atBottom = distance(el) <= threshold();
		if (ours !== null && Math.abs(top - ours) <= 1) {
			if (atBottom) ours = null;
		} else if (top < lastTop - 1 && !atBottom) set({ following: false });
		else if (atBottom) set({ following: true });
		lastTop = top;
		set({ atBottom });
		pin(el);
	}
	return {
		get: () => state,
		subscribe(listener) {
			listeners.add(listener);
			return () => void listeners.delete(listener);
		},
		connect(el) {
			scroller = el;
			el.style.setProperty("overflow-anchor", "none");
			const view = el.ownerDocument.defaultView;
			const sizes = view?.ResizeObserver ? new view.ResizeObserver(resized) : void 0;
			const watch = () => {
				sizes?.disconnect();
				sizes?.observe(el);
				for (const child of el.children) sizes?.observe(child);
			};
			watch();
			const children = view?.MutationObserver ? new view.MutationObserver(() => {
				watch();
				observeRows();
				resized();
			}) : void 0;
			const observeRows = () => {
				children?.disconnect();
				for (let parent = el;; parent = parent.children[0]) {
					children?.observe(parent, { childList: true });
					if (parent.children.length !== 1) break;
				}
			};
			observeRows();
			const intent = (event) => {
				if ((event.type === "wheel" ? event.deltaY < 0 : event.type === "keydown" ? [
					"ArrowUp",
					"PageUp",
					"Home"
				].includes(event.key) : true) && el.scrollHeight > el.clientHeight) {
					ours = null;
					if (event.type !== "touchmove") set({ following: false });
				}
			};
			el.addEventListener("scroll", scrolled, { passive: true });
			el.addEventListener("wheel", intent, { passive: true });
			el.addEventListener("touchmove", intent, { passive: true });
			el.addEventListener("keydown", intent);
			lastHeight = el.scrollHeight;
			if (state.following) toEnd(el);
			lastTop = el.scrollTop;
			return () => {
				sizes?.disconnect();
				children?.disconnect();
				el.removeEventListener("scroll", scrolled);
				el.removeEventListener("wheel", intent);
				el.removeEventListener("touchmove", intent);
				el.removeEventListener("keydown", intent);
				if (scroller === el) {
					scroller = void 0;
					pinned = void 0;
				}
			};
		},
		scrollToBottom({ behavior } = {}) {
			set({ following: true });
			if (scroller) toEnd(scroller, behavior);
		},
		release() {
			set({ following: false });
			if (scroller) pin(scroller);
		},
		prepend() {
			if (scroller) anchor = scroller.scrollHeight - scroller.clientHeight - scroller.scrollTop;
		}
	};
}
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/lists/scroll-picker.js
var restTimeout = 120;
var decelerationRate = .998;
function pickerPosition(centers, at) {
	const last = centers.length - 1;
	if (last < 1) return 0;
	let low = 0;
	let high = last - 1;
	while (low < high) {
		const middle = low + high + 1 >> 1;
		if (centers[middle] <= at) low = middle;
		else high = middle - 1;
	}
	const span = centers[low + 1] - centers[low];
	return span > 0 ? low + (at - centers[low]) / span : low;
}
function nearestEnabled(position, count, isDisabled) {
	const start = clamp(Math.round(position), 0, count - 1);
	const lean = position >= start ? 1 : -1;
	for (let distance = 0; distance < count; distance++) {
		const near = start + distance * lean;
		if (near >= 0 && near < count && !isDisabled(near)) return near;
		const far = start - distance * lean;
		if (far >= 0 && far < count && !isDisabled(far)) return far;
	}
	return -1;
}
var isDisabledOption = (el) => el.getAttribute("aria-disabled") === "true";
function bindScrollPicker(list, options = {}) {
	const doc = list.ownerDocument;
	const view = doc.defaultView ?? window;
	const supportsScrollEnd = "onscrollend" in list;
	const tracker = createVelocityTracker();
	let vertical = true;
	let rtl = false;
	let items = [];
	let centers = [];
	let sized = false;
	let painted = [];
	let position = 0;
	let selected = -1;
	let target = null;
	let scrolling = false;
	let touching = false;
	let restMissed = false;
	let lastEvent;
	let frame = 0;
	let restTimer = 0;
	let drag = null;
	let offDrag = [];
	const observed = /* @__PURE__ */ new Set();
	const overridden = /* @__PURE__ */ new Map();
	function override(name, value) {
		if (!overridden.has(name)) overridden.set(name, [list.style.getPropertyValue(name), list.style.getPropertyPriority(name)]);
		list.style.setProperty(name, value);
	}
	function restore(name) {
		const previous = overridden.get(name);
		if (previous) {
			overridden.delete(name);
			list.style.setProperty(name, ...previous);
		}
	}
	const scroll = () => {
		if (vertical) return list.scrollTop;
		return rtl ? -list.scrollLeft : list.scrollLeft;
	};
	const viewSize = () => vertical ? list.clientHeight : list.clientWidth;
	const maxScroll = () => vertical ? list.scrollHeight - list.clientHeight : list.scrollWidth - list.clientWidth;
	const along = (event) => vertical ? event.clientY : rtl ? -event.clientX : event.clientX;
	const isBusy = () => scrolling || touching || !!drag?.moved;
	function writeScroll(to, behavior = "instant") {
		if (vertical) list.scrollTo({
			top: to,
			behavior
		});
		else list.scrollTo({
			left: rtl ? -to : to,
			behavior
		});
	}
	function measure() {
		vertical = (options.orientation ?? list.getAttribute("aria-orientation")) !== "horizontal";
		rtl = !vertical && isRTL(list);
		items = [...list.querySelectorAll("[role=\"option\"]")];
		painted = [];
		const box = list.getBoundingClientRect();
		const size = vertical ? box.height : box.width;
		sized = size > 0;
		const layout = vertical ? list.offsetHeight : list.offsetWidth;
		const scale = sized && Math.abs(layout - size) > .5 ? layout / size : 1;
		const at = scroll();
		centers = items.map((item) => {
			const rect = item.getBoundingClientRect();
			const offset = vertical ? (rect.top + rect.height / 2 - box.top) * scale - list.clientTop : (rect.left + rect.width / 2 - box.left) * scale - list.clientLeft;
			return (rtl ? list.clientWidth - offset : offset) + at;
		});
		for (const item of items) if (!observed.has(item)) {
			observed.add(item);
			resizes?.observe(item);
		}
		for (const item of observed) if (!item.isConnected) {
			observed.delete(item);
			resizes?.unobserve(item);
		}
	}
	function paint() {
		frame = 0;
		const at = scroll() + viewSize() / 2;
		position = pickerPosition(centers, at);
		const nearest = Math.round(position);
		if (Math.abs((centers[nearest] ?? Infinity) - at) < 1) position = nearest;
		for (let index = 0; index < items.length; index++) {
			const offset = String(Math.round((index - position) * 1e3) / 1e3);
			if (painted[index] !== offset) {
				painted[index] = offset;
				items[index].style.setProperty("--picker-offset", offset);
			}
		}
	}
	function focusAlong(element) {
		const active = activeElement(doc);
		if (active && active !== element && items.includes(active) && element.hasAttribute("tabindex")) element.focus({ preventScroll: true });
	}
	function select(index, event) {
		selected = index;
		const element = items[index];
		options.onSelect?.(index, {
			element,
			event
		});
		focusAlong(element);
	}
	function centerOn(index, animate = true) {
		const to = clamp(centers[index] - viewSize() / 2, 0, maxScroll());
		if (Math.abs(to - scroll()) < 1) return arrive();
		target = to;
		writeScroll(to, animate && !prefersReducedMotion() ? "smooth" : "instant");
		waitForRest();
	}
	function arrive() {
		target = null;
		restore("scroll-snap-type");
	}
	function waitForRest() {
		view.clearTimeout(restTimer);
		if (!supportsScrollEnd || target !== null) restTimer = view.setTimeout(onRest, restTimeout);
	}
	function selectedIndex() {
		return items.findIndex((item) => item.getAttribute("aria-selected") === "true");
	}
	function follow() {
		paint();
		if (target !== null || !scrolling || !items.length) return;
		const index = clamp(Math.round(position), 0, items.length - 1);
		if (index !== selected && !isDisabledOption(items[index])) select(index, lastEvent);
	}
	function settleAt(at, event) {
		const index = nearestEnabled(at, items.length, (each) => isDisabledOption(items[each]));
		if (index === -1) return arrive();
		if (index !== selected) select(index, event);
		centerOn(index);
	}
	function onScroll(event) {
		if (!sized) return onResize();
		if (target !== null) if (Math.abs(scroll() - target) < 1) arrive();
		else waitForRest();
		else if (!drag?.moved) {
			scrolling = true;
			lastEvent = event;
			waitForRest();
		}
		frame ||= view.requestAnimationFrame(follow);
	}
	function onRest() {
		view.clearTimeout(restTimer);
		if (target !== null) return arrive();
		if (!scrolling || drag?.moved) return;
		if (touching) {
			restMissed = true;
			return;
		}
		scrolling = false;
		paint();
		settleAt(position, lastEvent);
	}
	function onScrollEnd() {
		if (target === null || Math.abs(scroll() - target) < 1) onRest();
	}
	function interrupt() {
		target = null;
	}
	function onTouchStart() {
		touching = true;
		restMissed = false;
		interrupt();
	}
	function onTouchEnd() {
		touching = false;
		if (restMissed) {
			restMissed = false;
			onRest();
		}
	}
	function onPointerDown(event) {
		if (event.pointerType === "touch" || event.button !== 0 || drag) return;
		if (event.target === list && (event.offsetX > list.clientWidth || event.offsetY > list.clientHeight)) return;
		interrupt();
		drag = {
			id: event.pointerId,
			from: along(event),
			scroll: scroll(),
			moved: false
		};
		tracker.reset();
		tracker.add(event.timeStamp, drag.from);
		offDrag = [
			on(doc, "pointermove", onPointerMove, { capture: true }),
			on(doc, "pointerup", onPointerUp, { capture: true }),
			on(doc, "pointercancel", onPointerUp, { capture: true })
		];
	}
	function onPointerMove(event) {
		if (!drag || event.pointerId !== drag.id) return;
		const at = along(event);
		if (!drag.moved) {
			if (Math.abs(at - drag.from) < 3) return;
			drag.moved = true;
			scrolling = true;
			override("scroll-snap-type", "none");
			override("user-select", "none");
			doc.getSelection()?.removeAllRanges();
			try {
				list.setPointerCapture(event.pointerId);
			} catch {}
		}
		tracker.add(event.timeStamp, at);
		lastEvent = event;
		writeScroll(drag.scroll - (at - drag.from));
	}
	function onPointerUp(event) {
		if (!drag || event.pointerId !== drag.id) return;
		const { moved } = drag;
		drag = null;
		offDrag.forEach((off) => off());
		offDrag = [];
		if (!moved) return;
		restore("user-select");
		swallowNextClick(doc);
		scrolling = false;
		const velocity = event.type === "pointercancel" ? 0 : tracker.velocity(event.timeStamp);
		const coast = clamp(scroll() - projectDistance(velocity, decelerationRate), 0, maxScroll());
		settleAt(pickerPosition(centers, coast + viewSize() / 2), event);
	}
	function onMouseDown(event) {
		if (event.target.closest("[role=\"option\"]")) event.preventDefault();
	}
	function onKeyDown(event) {
		const direction = event.key === "PageDown" ? 1 : event.key === "PageUp" ? -1 : 0;
		if (!direction || event.defaultPrevented || items.length < 2 || !list.contains(event.target)) return;
		event.preventDefault();
		const spacing = (centers[items.length - 1] - centers[0]) / (items.length - 1);
		const page = spacing > 0 ? Math.max(1, Math.round(viewSize() / spacing) - 1) : 1;
		settleAt(clamp((selected === -1 ? Math.round(position) : selected) + direction * page, 0, items.length - 1), event);
	}
	function onMutations(mutations2) {
		if (mutations2.some((mutation) => mutation.type === "childList" || mutation.attributeName !== "aria-selected")) {
			measure();
			paint();
		}
		const index = selectedIndex();
		if (index !== -1 && index !== selected && !isBusy()) {
			const animate = selected !== -1;
			selected = index;
			focusAlong(items[index]);
			centerOn(index, animate);
		}
	}
	function onResize() {
		measure();
		if (selected !== -1 && !isBusy() && target === null) centerOn(selected, false);
		paint();
	}
	const resizes = view.ResizeObserver ? new view.ResizeObserver(onResize) : void 0;
	const mutations = view.MutationObserver ? new view.MutationObserver(onMutations) : void 0;
	measure();
	resizes?.observe(list);
	mutations?.observe(list, {
		subtree: true,
		childList: true,
		attributeFilter: [
			"aria-selected",
			"aria-orientation",
			"role"
		]
	});
	selected = selectedIndex();
	if (selected !== -1) centerOn(selected, false);
	paint();
	pagedElsewhere.add(list);
	const offs = [
		on(list, "scroll", onScroll, { passive: true }),
		...supportsScrollEnd ? [on(list, "scrollend", onScrollEnd)] : [],
		on(list, "wheel", interrupt, { passive: true }),
		on(list, "touchstart", onTouchStart, { passive: true }),
		on(list, "touchend", onTouchEnd, { passive: true }),
		on(list, "touchcancel", onTouchEnd, { passive: true }),
		on(list, "pointerdown", onPointerDown),
		on(list, "mousedown", onMouseDown),
		on(doc, "keydown", onKeyDown)
	];
	return () => {
		pagedElsewhere.delete(list);
		offs.forEach((off) => off());
		offDrag.forEach((off) => off());
		resizes?.disconnect();
		mutations?.disconnect();
		view.cancelAnimationFrame(frame);
		view.clearTimeout(restTimer);
		restore("user-select");
		arrive();
		for (const item of items) item.style.removeProperty("--picker-offset");
	};
}
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/text/input-history.js
var recallableTypes = /* @__PURE__ */ new Set([
	"text",
	"search",
	"url",
	"tel"
]);
var textFieldOf = (event) => {
	const target = event.target;
	return target?.localName === "input" || target?.localName === "textarea" ? target : void 0;
};
function atTextEdge(direction, event) {
	const field = textFieldOf(event);
	if (!field) return true;
	if (field.localName === "input") return recallableTypes.has(field.type);
	const { value } = field;
	const caret = field.selectionStart ?? 0;
	if (caret !== field.selectionEnd) return false;
	const end = direction === "up" ? 0 : value.length;
	if (caret === end) return true;
	if ((direction === "up" ? value.slice(0, caret) : value.slice(caret)).includes("\n")) return false;
	const caretAt = createCaretRects(field);
	return caretAt(caret)?.y === caretAt(end)?.y;
}
var sameEntries = (a, b) => a.length === b.length && a.every((entry, index) => Object.is(entry, b[index]));
function createInputHistory(options) {
	const atEdge = options.atEdge ?? atTextEdge;
	let seen = [];
	let at = 0;
	const edits = /* @__PURE__ */ new Map();
	function reset() {
		seen = [...options.entries() ?? []];
		at = seen.length;
		edits.clear();
	}
	function follow(entries, key) {
		const shown = at < seen.length ? key(seen[at]) : void 0;
		const edited = /* @__PURE__ */ new Map();
		for (const [index2, value] of edits) if (index2 < seen.length) edited.set(key(seen[index2]), value);
		const draft = edits.get(seen.length);
		const typing = edits.has(seen.length);
		seen = [...entries];
		edits.clear();
		seen.forEach((entry, index2) => {
			const value = edited.get(key(entry));
			if (value !== void 0) edits.set(index2, value);
		});
		if (typing) edits.set(seen.length, draft);
		const index = seen.findIndex((entry) => key(entry) === shown);
		at = index === -1 ? seen.length : index;
	}
	function step(by, event) {
		const entries = options.entries() ?? [];
		if (!sameEntries(entries, seen)) if (options.getEntryKey) follow(entries, options.getEntryKey);
		else reset();
		const next = at + by;
		if (next < 0 || next > seen.length) return false;
		edits.set(at, options.read());
		const value = edits.has(next) ? edits.get(next) : seen[next];
		if (options.write(value, event) === false) return false;
		at = next;
		const field = textFieldOf(event);
		field?.setSelectionRange(field.value.length, field.value.length);
		return true;
	}
	return {
		keydown(event) {
			const direction = event.key === "ArrowUp" ? "up" : event.key === "ArrowDown" ? "down" : null;
			const field = event.target;
			if (!direction || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || isComposing(event) || field?.readOnly || field?.getAttribute("aria-expanded") === "true" || field?.hasAttribute("data-open") || !atEdge(direction, event)) return false;
			if (!step(direction === "up" ? -1 : 1, event)) return false;
			event.preventDefault();
			return true;
		},
		reset
	};
}
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/lists/inline-edit.js
function createInlineEdit(context, options) {
	const { store } = context;
	const editing = () => store.get()[options.key];
	let input;
	let origin;
	let start = {
		text: "",
		typed: false
	};
	let inputHolder = null;
	const set = (id) => store.set({ [options.key]: id });
	function finish(refocus) {
		set(null);
		const targets = [origin, inputHolder];
		origin = void 0;
		inputHolder = null;
		input = void 0;
		if (refocus) queueMicrotask(() => {
			const back = targets.find((el) => el?.isConnected);
			const active = back?.ownerDocument.activeElement;
			if (back && (!active || active === back.ownerDocument.body || !active.isConnected)) back.focus();
		});
	}
	const api = {
		editing(state) {
			return state[options.key];
		},
		start(id, details = { reason: "imperative" }) {
			if (options.disabled?.(id) || editing() === id) return false;
			const active = typeof document === "undefined" ? null : document.activeElement;
			origin = active instanceof HTMLElement ? active : void 0;
			start = details.text === void 0 ? {
				text: options.value(id),
				typed: false
			} : {
				text: details.text,
				typed: true
			};
			set(id);
			return true;
		},
		keydown(event, id) {
			if (event.defaultPrevented || editing() || event.ctrlKey || event.metaKey || event.altKey) return false;
			if (event.key === "Enter" || event.key === "F2") {
				event.preventDefault();
				return api.start(id, {
					reason: "edit-key",
					event
				});
			}
			if (event.key.length === 1 && event.key !== " ") {
				event.preventDefault();
				return api.start(id, {
					reason: "type",
					event,
					text: event.key
				});
			}
			return false;
		},
		dblclick(event, id) {
			return api.start(id, {
				reason: "double-click",
				event
			});
		},
		bindInput(el) {
			input = el;
			inputHolder = el.parentElement?.closest("a[href],button,input:not([type=\"hidden\"]),select,textarea,iframe,summary,[contenteditable]:not([contenteditable=\"false\"]),[tabindex]") ?? null;
			el.value = start.text;
			el.focus();
			if (start.typed) el.setSelectionRange(el.value.length, el.value.length);
			else el.select();
			return () => {
				if (input === el) input = void 0;
			};
		},
		inputKeydown(event) {
			if (isComposing(event)) return false;
			if (event.key === "Enter" && !(event.target instanceof HTMLTextAreaElement && event.shiftKey)) {
				event.preventDefault();
				return api.end("enter-key", event);
			}
			if (event.key === "Escape") {
				event.preventDefault();
				event.stopPropagation();
				api.cancel();
				return true;
			}
			if (event.key === "Tab") {
				event.preventDefault();
				return api.end("tab-key", event);
			}
			return false;
		},
		end(reason = "imperative", event) {
			const id = editing();
			if (!id) return false;
			const text = input?.value ?? start.text;
			if (!(text === options.value(id) || options.commit(id, text, {
				reason,
				event
			}))) {
				if (reason !== "focus-out") input?.focus();
				return false;
			}
			finish(reason !== "focus-out");
			return true;
		},
		cancel() {
			if (editing()) finish(true);
		}
	};
	return api;
}
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/direct-manipulation/area.js
var axisOf = (axis) => ({
	min: axis?.min ?? 0,
	max: axis?.max ?? 1,
	step: axis?.step ?? .01,
	label: axis?.label
});
function createArea(context, options) {
	const { store } = context;
	const x = () => axisOf(options.x?.());
	const y = () => axisOf(options.y?.());
	const value = () => options.value(store.get());
	const drags = createDragSession(context.onDestroy);
	const fraction = (n, axis) => axis.max === axis.min ? 0 : (n - axis.min) / (axis.max - axis.min);
	function set(next, details) {
		const snapped = {
			x: snapToStep(next.x, x()),
			y: snapToStep(next.y, y())
		};
		const current = value();
		if (snapped.x === current.x && snapped.y === current.y) return false;
		return options.set(snapped, details);
	}
	function at(el, clientX, clientY) {
		const rect = el.getBoundingClientRect();
		let fx = rect.width ? (clientX - rect.left) / rect.width : 0;
		if (isRTL(el)) fx = 1 - fx;
		const fy = rect.height ? 1 - (clientY - rect.top) / rect.height : 0;
		const ax = x();
		const ay = y();
		return {
			x: ax.min + Math.min(1, Math.max(0, fx)) * (ax.max - ax.min),
			y: ay.min + Math.min(1, Math.max(0, fy)) * (ay.max - ay.min)
		};
	}
	const api = {
		set: (next) => set(next, { reason: "imperative" }),
		pointerdown(event, el) {
			if (!drags.accepts(event) || options.disabled?.()) return;
			event.preventDefault();
			set(at(el, event.clientX, event.clientY), {
				reason: "track-press",
				event
			});
			el.querySelector("[data-area-thumb]")?.focus({ preventScroll: true });
			let reason = "track-press";
			const unsubscribe = store.subscribe(() => options.disabled?.() && drags.cancel());
			drags.start(el, event, {
				onMove: (sample) => {
					if (set(at(el, sample.x, sample.y), {
						reason: "drag",
						event: sample.event
					})) reason = "drag";
				},
				onEnd: (end) => {
					unsubscribe();
					if (!isDestroying()) options.onCommit?.(value(), {
						reason,
						event: end
					});
				}
			});
		},
		keydown(event) {
			if (event.defaultPrevented || options.disabled?.() || event.altKey || event.ctrlKey || event.metaKey) return false;
			const ax = x();
			const ay = y();
			const current = value();
			const times = event.shiftKey ? 10 : 1;
			const rtl = event.target instanceof Element && isRTL(event.target);
			let next;
			if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
				const sign = (event.key === "ArrowRight" ? 1 : -1) * (rtl ? -1 : 1);
				next = {
					...current,
					x: current.x + sign * ax.step * times
				};
			} else if (event.key === "ArrowUp" || event.key === "ArrowDown") next = {
				...current,
				y: current.y + (event.key === "ArrowUp" ? 1 : -1) * ay.step * times
			};
			else if (event.key === "PageUp" || event.key === "PageDown") next = {
				...current,
				y: current.y + (event.key === "PageUp" ? 1 : -1) * (ay.max - ay.min) / 10
			};
			else if (event.key === "Home") next = {
				...current,
				x: ax.min
			};
			else if (event.key === "End") next = {
				...current,
				x: ax.max
			};
			if (!next) return false;
			event.preventDefault();
			if (set(next, {
				reason: "step-key",
				event
			})) options.onCommit?.(value(), {
				reason: "step-key",
				event
			});
			return true;
		},
		fractions(state) {
			const current = options.value(state);
			return {
				x: fraction(current.x, x()),
				y: fraction(current.y, y())
			};
		},
		thumbStyle(state) {
			const { x: fx, y: fy } = api.fractions(state);
			const percent = (n) => Math.round(n * 1e4) / 100;
			return `position:absolute;inset-inline-start:${percent(fx)}%;top:${percent(1 - fy)}%;--area-x:${fx};--area-y:${fy}`;
		},
		thumbAttrs(state) {
			const current = options.value(state);
			const ax = x();
			const ay = y();
			const percent = (n, axis) => `${Math.round(fraction(n, axis) * 100)}%`;
			const text = options.valueText?.(current) ?? `${ax.label ?? "X"} ${percent(current.x, ax)}, ${ay.label ?? "Y"} ${percent(current.y, ay)}`;
			return {
				role: "slider",
				tabindex: options.disabled?.() ? "-1" : "0",
				"aria-roledescription": "2D slider",
				"aria-valuemin": String(ax.min),
				"aria-valuemax": String(ax.max),
				"aria-valuenow": String(current.x),
				"aria-valuetext": text,
				"aria-disabled": options.disabled?.() ? "true" : void 0,
				"data-area-thumb": ""
			};
		}
	};
	return api;
}
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/direct-manipulation/spans.js
function spansMessage({ type, label }) {
	if (type === "draw") return `Added ${label}.`;
	if (type === "delete") return `Deleted ${label}.`;
	if (type === "cancel") return `Put back ${label}.`;
	return `${label}.`;
}
function stackSpans(spans) {
	const result = /* @__PURE__ */ new Map();
	const byTrack = /* @__PURE__ */ new Map();
	for (const span of spans) byTrack.set(span.track, [...byTrack.get(span.track) ?? [], span]);
	for (const track of byTrack.values()) {
		track.sort((a, b) => a.start - b.start || b.end - a.end);
		let group = [];
		let lanes = [];
		let groupEnd = -Infinity;
		const close = () => {
			for (const span of group) result.get(span.id).lanes = lanes.length;
			group = [];
			lanes = [];
		};
		for (const span of track) {
			if (span.start >= groupEnd) close();
			let lane = lanes.findIndex((end) => end <= span.start);
			if (lane === -1) lane = lanes.push(span.end) - 1;
			else lanes[lane] = span.end;
			result.set(span.id, {
				lane,
				lanes: 0
			});
			group.push(span);
			groupEnd = Math.max(groupEnd === -Infinity ? span.end : groupEnd, span.end);
		}
		close();
	}
	return result;
}
function isSpanFree(spans, span) {
	return spans.every((other) => other.id === span.id || other.track !== span.track || other.end <= span.start || other.start >= span.end);
}
function createSpans(context, options) {
	const { store } = context;
	const tracks = /* @__PURE__ */ new Map();
	const elements = /* @__PURE__ */ new Map();
	const value = () => store.get()[options.key];
	const draft = () => store.get()[options.draft];
	const setDraft = (next) => store.set({ [options.draft]: next });
	const min = () => options.min?.() ?? 0;
	const max = () => options.max?.() ?? 100;
	const step = () => options.step?.() ?? 1;
	const minSize = () => Math.max(options.minSize?.() ?? step(), step());
	const axis = () => options.axis ?? "y";
	const snap = (n, round = Math.round) => onGrid(n, {
		min: min(),
		max: max(),
		step: step()
	}, round);
	function fit(span, keep) {
		let { start, end } = span;
		const lo = min();
		const hi = max();
		const longest = options.maxSize?.() ?? hi - lo;
		if (keep === "size") {
			const size = end - start;
			start = Math.min(Math.max(start, lo), hi - size);
			end = start + size;
		} else if (keep === "start") end = Math.min(hi, start + longest, Math.max(end, start + minSize()));
		else start = Math.max(lo, end - longest, Math.min(start, end - minSize()));
		return {
			...span,
			start,
			end
		};
	}
	const label = (span) => options.label?.(span) ?? `${span.track}, ${span.start} to ${span.end}`;
	const say = (type, span) => announce((options.message ?? spansMessage)({
		type,
		span,
		label: label(span)
	}));
	const order = () => {
		const given = options.tracks?.();
		if (given) return given;
		return [...tracks.entries()].filter(([, el]) => el.isConnected).sort(([, a], [, b]) => documentOrder(a, b)).map(([track]) => track);
	};
	function valueAt(track, x, y) {
		const el = tracks.get(track);
		if (!el) return min();
		const rect = el.getBoundingClientRect();
		let fraction = axis() === "y" ? rect.height ? (y - rect.top) / rect.height : 0 : rect.width ? (x - rect.left) / rect.width : 0;
		if (axis() === "x" && isRTL(el)) fraction = 1 - fraction;
		return min() + Math.min(1, Math.max(0, fraction)) * (max() - min());
	}
	function trackAt(x, y) {
		let best;
		for (const [track, el] of tracks) {
			if (!el.isConnected) continue;
			const rect = el.getBoundingClientRect();
			const [at, from, to] = axis() === "y" ? [
				x,
				rect.left,
				rect.right
			] : [
				y,
				rect.top,
				rect.bottom
			];
			const distance = at < from ? from - at : at > to ? at - to : 0;
			if (!best || distance < best.distance) best = {
				track,
				distance
			};
		}
		return best?.track;
	}
	const replaced = (spans2, span) => spans2.some((other) => other.id === span.id) ? spans2.map((other) => other.id === span.id ? span : other) : [...spans2, span];
	const allowed = (spans2, span) => options.overlap !== false || isSpanFree(spans2, span);
	const focusLater = (id) => keepFocus(() => elements.get(id));
	function commit(spans2, details) {
		const span = spans2.find((other) => other.id === details.id) ?? value().find((other) => other.id === details.id);
		if (!options.set(spans2, details)) return false;
		if (span) say(details.action, span);
		return true;
	}
	let held = false;
	let moved = false;
	deriveState(context, [options.draft], (state) => {
		const current = state[options.draft];
		const now = state[options.key];
		if (!current || !held) return;
		if (current.action !== "draw" && !now.some((span2) => span2.id === current.id)) return { [options.draft]: null };
		const span = moved ? current.spans.find((other) => other.id === current.id) : void 0;
		const spans2 = span ? replaced(now, span) : now;
		if (span && !allowed(spans2, span)) return { [options.draft]: null };
		if (spans2.length === current.spans.length && spans2.every((other, i) => other === current.spans[i])) return;
		return { [options.draft]: {
			...current,
			spans: spans2
		} };
	});
	const drags = createDragSession(context.onDestroy);
	function drag(el, event, id, action, next, click) {
		const before = value();
		let dragging = false;
		let last;
		let point = {
			x: event.clientX,
			y: event.clientY
		};
		const update = () => {
			const span = next(point.x, point.y);
			const current = draft();
			if (!span || !current) return;
			const spans2 = replaced(current.spans, span);
			if (!allowed(spans2, span)) return;
			moved = true;
			setDraft({
				id,
				action,
				spans: spans2
			});
		};
		const scroller = options.createAutoScroll === false ? void 0 : createAutoScroll({
			...options.createAutoScroll,
			ignore: () => elements.get(id),
			onScroll: update
		});
		drags.start(el, event, {
			threshold: 3,
			cancelOnEscape: true,
			onStart: () => {
				if (draft()) return false;
				dragging = true;
				held = true;
				moved = false;
				setDraft({
					id,
					action,
					spans: value()
				});
			},
			onMove: ({ x, y, event: moveEvent }) => {
				moveEvent.preventDefault();
				last = moveEvent;
				point = {
					x,
					y
				};
				scroller?.update(x, y);
				update();
			},
			onEnd: (endEvent, canceled) => {
				const dragged = dragging;
				scroller?.stop();
				dragging = false;
				held = false;
				if (!dragged) return canceled ? void 0 : click?.();
				const current = draft();
				if (canceled && action !== "draw") {
					const span = before.find((other) => other.id === id);
					if (span) say("cancel", span);
				}
				if (!current || canceled || !moved) return setDraft(null);
				const base = value();
				if (!commit(current.spans, {
					reason: "drag",
					event: last ?? endEvent,
					id,
					action
				})) setDraft(null);
				else settleDraft(store, value, base, () => {
					if (draft() === current) setDraft(null);
				});
			}
		});
	}
	const spans = {
		bindTrack(el, track) {
			tracks.set(track, el);
			return () => {
				if (tracks.get(track) === el) tracks.delete(track);
			};
		},
		bindSpan(el, id) {
			elements.set(id, el);
			return () => {
				if (elements.get(id) === el) elements.delete(id);
			};
		},
		spans(state) {
			return state[options.draft]?.spans ?? state[options.key];
		},
		spansOn(state, track) {
			return spans.spans(state).filter((span) => span.track === track);
		},
		action(state, id) {
			const current = state[options.draft];
			return current?.id === id ? current.action : void 0;
		},
		spanStyle(span, lane) {
			const range = max() - min() || 1;
			const from = (span.start - min()) / range;
			const size = (span.end - span.start) / range;
			const percent = (n) => `${Math.round(n * 1e4) / 100}%`;
			const [along, length, across, breadth] = axis() === "y" ? [
				"top",
				"height",
				"inset-inline-start",
				"width"
			] : [
				"inset-inline-start",
				"width",
				"top",
				"height"
			];
			const lanes = lane ? `;${across}:${percent(lane.lane / lane.lanes)};${breadth}:${percent(1 / lane.lanes)}` : "";
			return `position:absolute;${along}:${percent(from)};${length}:${percent(size)}${lanes};--span-start:${from};--span-size:${size}`;
		},
		spanAttrs(state, id) {
			const action = spans.action(state, id);
			return {
				"data-span-id": id,
				"data-dragging": action === "move" ? "" : void 0,
				"data-resizing": action === "resize" ? "" : void 0,
				"data-drawing": action === "draw" ? "" : void 0
			};
		},
		valueAt: (track, x, y) => snap(valueAt(track, x, y)),
		trackPointerdown(event, track) {
			const el = tracks.get(track);
			const target = event.target;
			if (!el || !drags.accepts(event) || !options.create || target?.closest("[data-span-id]")) return;
			const at = snap(valueAt(track, event.clientX, event.clientY), Math.floor);
			const base = options.create({
				id: "",
				track,
				start: at,
				end: at + step()
			});
			if (!base) return;
			const made = (start, end) => fit({
				...base,
				track,
				start,
				end
			}, "start");
			drag(el, event, base.id, "draw", (x, y) => {
				const v = valueAt(track, x, y);
				return v >= at ? made(at, snap(v, Math.ceil)) : fit({
					...base,
					start: snap(v, Math.floor),
					end: at + step()
				}, "end");
			}, () => {
				const size = options.size?.();
				if (size === void 0) return;
				const span = fit({
					...base,
					start: at,
					end: at + size
				}, "size");
				const next = replaced(value(), span);
				if (allowed(next, span)) commit(next, {
					reason: "drag",
					event,
					id: span.id,
					action: "draw"
				});
			});
			event.preventDefault();
		},
		spanPointerdown(event, id) {
			const el = elements.get(id);
			const span = value().find((other) => other.id === id);
			if (!el || !span || !drags.accepts(event) || options.disabled?.(span)) return;
			const edge = event.target?.closest("[data-span-edge]")?.dataset.spanEdge;
			const grabbed = valueAt(span.track, event.clientX, event.clientY) - span.start;
			if (edge === "start" || edge === "end") drag(el, event, id, "resize", (x, y) => {
				const v = snap(valueAt(span.track, x, y));
				return edge === "start" ? fit({
					...span,
					start: v
				}, "end") : fit({
					...span,
					end: v
				}, "start");
			});
			else drag(el, event, id, "move", (x, y) => {
				const track = trackAt(x, y) ?? span.track;
				const start = snap(valueAt(track, x, y) - grabbed);
				return fit({
					...span,
					track,
					start,
					end: start + span.end - span.start
				}, "size");
			});
		},
		keydown(event, id) {
			const span = value().find((other) => other.id === id);
			if (!span || event.defaultPrevented || draft() || event.altKey || event.ctrlKey || event.metaKey) return false;
			const target = event.target;
			if (options.disabled?.(span) || target?.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target?.tagName ?? "")) return false;
			const rtl = event.target instanceof Element && isRTL(event.target);
			const keys = axis() === "y" ? {
				back: "ArrowUp",
				forward: "ArrowDown",
				before: rtl ? "ArrowRight" : "ArrowLeft",
				after: rtl ? "ArrowLeft" : "ArrowRight"
			} : {
				back: rtl ? "ArrowRight" : "ArrowLeft",
				forward: rtl ? "ArrowLeft" : "ArrowRight",
				before: "ArrowUp",
				after: "ArrowDown"
			};
			let next;
			let action = "move";
			if (event.key === "Delete" || event.key === "Backspace") {
				event.preventDefault();
				return commit(value().filter((other) => other.id !== id), {
					reason: "remove-press",
					event,
					id,
					action: "delete"
				});
			} else if (event.key === keys.back || event.key === keys.forward) {
				const by = event.key === keys.forward ? step() : -step();
				if (event.shiftKey) {
					action = "resize";
					next = fit({
						...span,
						end: span.end + by
					}, "start");
				} else next = fit({
					...span,
					start: span.start + by,
					end: span.end + by
				}, "size");
			} else if ((event.key === keys.before || event.key === keys.after) && !event.shiftKey) {
				const names = order();
				const track = names[names.indexOf(span.track) + (event.key === keys.after ? 1 : -1)];
				if (track !== void 0) next = {
					...span,
					track
				};
			}
			if (!next) return false;
			event.preventDefault();
			const result = replaced(value(), next);
			if (next.start === span.start && next.end === span.end && next.track === span.track) return true;
			if (allowed(result, next) && commit(result, {
				reason: "move-key",
				event,
				id,
				action
			}) && next.track !== span.track) focusLater(id);
			return true;
		},
		update(id, patch) {
			const span = value().find((other) => other.id === id);
			if (!span) return false;
			const keep = patch.start === void 0 ? "start" : patch.end === void 0 ? "end" : "size";
			const next = fit({
				...span,
				...patch
			}, keep);
			const result = replaced(value(), next);
			return allowed(result, next) && commit(result, {
				reason: "imperative",
				id,
				action: "move"
			});
		},
		remove(id) {
			if (!value().some((other) => other.id === id)) return false;
			return commit(value().filter((other) => other.id !== id), {
				reason: "imperative",
				id,
				action: "delete"
			});
		},
		cancel() {
			drags.cancel();
			setDraft(null);
		}
	};
	return spans;
}
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/foundation/drag-and-drop/transfer.js
function transferMessage({ type, label, list, position, total }) {
	const at = `${list}, position ${position} of ${total}`;
	if (type === "grab") return `Picked up ${label}, ${at}.`;
	if (type === "move") return `${label}, ${at}.`;
	if (type === "drop") return `Dropped ${label} in ${at}.`;
	return `Moved ${label} back to ${at}.`;
}
function transferred(lists, key, list, index) {
	const next = {};
	for (const [name, keys] of Object.entries(lists)) next[name] = keys.filter((k) => k !== key);
	const target = [...next[list] ?? []];
	target.splice(Math.max(0, Math.min(target.length, index)), 0, key);
	next[list] = target;
	return next;
}
var listWith = (lists, key) => Object.keys(lists).find((list) => lists[list].includes(key));
var sameLists = (a, b) => {
	const keys = Object.keys(a);
	return keys.length === Object.keys(b).length && keys.every((list) => a[list].length === b[list]?.length && a[list].every((key, i) => b[list][i] === key));
};
function createTransfer(context, options) {
	const { store } = context;
	const items = /* @__PURE__ */ new Map();
	const lists = /* @__PURE__ */ new Map();
	const { draft, value, setDraft, focusLater, drop, cancel } = createDraftMove({
		store,
		draft: options.draft,
		value: options.key,
		shown: (current) => current.lists,
		same: sameLists,
		rebase(current, now, moved) {
			const from = listWith(now, current.key);
			if (from === void 0) return null;
			if (!moved) return {
				...current,
				from,
				lists: now
			};
			const list = listWith(current.lists, current.key);
			if (!now[list] || list !== from && options.accepts && !options.accepts(current.key, list)) return null;
			const keys = current.lists[list];
			const index = keys.slice(0, keys.indexOf(current.key)).filter((key) => now[list].includes(key)).length;
			return {
				...current,
				from,
				lists: transferred(now, current.key, list, index)
			};
		},
		commit(current, details) {
			const to = listWith(current.lists, current.key) ?? current.from;
			const index = current.lists[to]?.indexOf(current.key) ?? 0;
			return options.set(current.lists, {
				...details,
				key: current.key,
				from: current.from,
				to,
				index
			});
		},
		say: (type, current, lists2) => say(type, current.key, lists2),
		element: (key) => items.get(key)
	});
	const order = () => options.order?.() ?? Object.keys(value());
	function say(type, key, current) {
		const el = items.get(key);
		const list = listWith(current, key) ?? "";
		const message = {
			type,
			key,
			label: options.label?.(key) ?? (el ? labelOf(el) : key),
			list: options.listLabel?.(list) ?? list,
			position: (current[list]?.indexOf(key) ?? 0) + 1,
			total: current[list]?.length ?? 0
		};
		announce((options.message ?? transferMessage)(message), { priority: "assertive" });
	}
	function grab(key, pointer) {
		const from = listWith(value(), key);
		if (draft() || from === void 0 || options.disabled?.(key)) return false;
		setDraft({
			key,
			from,
			lists: value(),
			pointer
		});
		say("grab", key, value());
		return true;
	}
	function moveTo(list, index) {
		const current = draft();
		if (!current) return false;
		if (list !== listWith(current.lists, current.key) && options.accepts && !options.accepts(current.key, list)) return false;
		const next = transferred(current.lists, current.key, list, index);
		if (sameLists(next, current.lists)) return false;
		setDraft({
			...current,
			lists: next
		});
		say("move", current.key, next);
		if (!current.pointer) focusLater(current.key);
		return true;
	}
	function listAt(x, y) {
		let best;
		for (const [list, el] of lists) {
			if (!el.isConnected) continue;
			const rect = el.getBoundingClientRect();
			const dx = x < rect.left ? rect.left - x : x > rect.right ? x - rect.right : 0;
			const dy = y < rect.top ? rect.top - y : y > rect.bottom ? y - rect.bottom : 0;
			const distance = Math.hypot(dx, dy);
			if (!best || distance < best.distance) best = {
				list,
				distance
			};
		}
		return best?.list;
	}
	const drags = createDragSession(context.onDestroy);
	function pointerdown(event, key) {
		const start = items.get(key);
		if (!start || !drags.accepts(event) || draft()) return;
		let pointer = {
			x: event.clientX,
			y: event.clientY
		};
		let dragging = false;
		let focused = false;
		let lastMove;
		let preview;
		const track = () => {
			const current = draft();
			const list = listAt(pointer.x, pointer.y);
			if (!current || list === void 0) return;
			moveTo(list, dropIndex((current.lists[list] ?? []).filter((k) => k !== key).map((k) => {
				const rect = items.get(k)?.getBoundingClientRect();
				return rect ? rect.top + rect.height / 2 : 0;
			}), pointer.y));
		};
		const scroller = options.createAutoScroll === false ? void 0 : createAutoScroll({
			...options.createAutoScroll,
			ignore: () => items.get(key),
			onScroll: track
		});
		drags.start(start, event, {
			threshold: 3,
			cancelOnEscape: true,
			onStart: () => {
				if (!grab(key, true)) return false;
				preview = bindDragPreview(start, {
					x: event.clientX,
					y: event.clientY
				});
				preview.el.removeAttribute("data-moving");
				preview.el.removeAttribute("data-dragging");
				dragging = true;
				focused = start.contains(start.ownerDocument.activeElement);
			},
			onMove: ({ x, y, event: moveEvent }) => {
				moveEvent.preventDefault();
				lastMove = moveEvent;
				pointer = {
					x,
					y
				};
				preview?.move(x, y);
				scroller?.update(x, y);
				track();
			},
			onEnd: (endEvent, canceled) => {
				const dragged = dragging;
				scroller?.stop();
				preview?.remove();
				preview = void 0;
				dragging = false;
				if (!dragged) return;
				if (canceled) cancel();
				else drop("drag", lastMove ?? endEvent);
				if (focused) focusLater(key);
			}
		});
	}
	return {
		bindList(el, list) {
			lists.set(list, el);
			return () => {
				if (lists.get(list) === el) lists.delete(list);
			};
		},
		bindItem(el, key) {
			items.set(key, el);
			return () => {
				if (items.get(key) === el) items.delete(key);
			};
		},
		lists(state) {
			return state[options.draft]?.lists ?? state[options.key];
		},
		moving(state, key) {
			return state[options.draft]?.key === key;
		},
		dragging(state, key) {
			const current = state[options.draft];
			return current?.key === key && current.pointer;
		},
		keydown(event, key) {
			const current = draft();
			if (event.defaultPrevented || current?.pointer) return !!current;
			const modified = event.altKey || event.ctrlKey || event.metaKey;
			if (!current) {
				if (modified || event.key !== " " && event.key !== "Enter" || !grab(key, false)) return false;
				event.preventDefault();
				return true;
			}
			if (event.key === "Tab") {
				cancel(false);
				return true;
			}
			const list = listWith(current.lists, current.key) ?? current.from;
			const index = current.lists[list].indexOf(current.key);
			const rtl = event.target instanceof Element && isRTL(event.target);
			const across = event.key === "ArrowLeft" ? rtl ? 1 : -1 : event.key === "ArrowRight" ? rtl ? -1 : 1 : 0;
			if (event.key === " " || event.key === "Enter") {
				event.preventDefault();
				drop("move-key", event);
			} else if (event.key === "Escape") {
				event.preventDefault();
				event.stopPropagation();
				cancel();
			} else if (event.key === "ArrowUp" || event.key === "ArrowDown") {
				event.preventDefault();
				moveTo(list, index + (event.key === "ArrowUp" ? -1 : 1));
			} else if (event.key === "Home" || event.key === "End") {
				event.preventDefault();
				moveTo(list, event.key === "Home" ? 0 : current.lists[list].length);
			} else if (across && !modified) {
				event.preventDefault();
				const names = order();
				for (let i = names.indexOf(list) + across; i >= 0 && i < names.length; i += across) if (moveTo(names[i], index)) break;
			}
			return true;
		},
		pointerdown,
		grab: (key) => grab(key, false),
		moveTo,
		drop: (event) => drop("move-key", event),
		cancel: () => cancel(),
		move(key, list, index) {
			const from = listWith(value(), key);
			if (from === void 0 || from !== list && options.accepts && !options.accepts(key, list)) return false;
			const next = transferred(value(), key, list, index);
			if (sameLists(next, value())) return false;
			if (!options.set(next, {
				reason: "imperative",
				key,
				from,
				to: list,
				index
			})) return false;
			say("drop", key, next);
			return true;
		}
	};
}
//#endregion
export { bindAvoidKeyboard as $, bindLayer as A, bindDragPreview as B, createViewport as C, resizeMessage as D, createResize as E, treeReorderMessage as F, createPointerKind as G, createListbox as H, createReorder as I, preferencesScript as J, pointerKindOf as K, reorderMessage as L, spatialMove as M, createTreeReorder as N, createMove as O, subtreeEnd as P, inputHints as Q, settleDraft as R, createConnect as S, createLasso as T, colorSchemeOf as U, createAutoScroll as V, createColorScheme as W, createLocalStorage as X, createCookieStorage as Y, createSessionStorage as Z, textToCells as _, spansMessage as a, createVirtualizer as b, createInlineEdit as c, createStickToBottom as d, bindViewport as et, createSwipeActions as f, createCellRange as g, cellsToText as h, isSpanFree as i, nearestInDirection as j, moveMessage as k, createInputHistory as l, cellRangeMessage as m, transferMessage as n, stackSpans as o, byCellRange as p, createPreference as q, createSpans as r, createArea as s, createTransfer as t, bindScrollPicker as u, byCell as v, createPreview as w, connectMessage as x, createGridFocus as y, keepFocus as z };

//# sourceMappingURL=dist-C1EZt0Y-.js.map