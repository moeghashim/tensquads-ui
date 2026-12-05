"use client";
import "./jsx-runtime-BvRwSEMA.js";
import { n as idPart } from "./attrs-CvYLpGET.js";
import { a as deriveFromOptions, s as createController, t as definePrimitive } from "./primitive-JJVGzFyN.js";
import { _ as subscribe, l as onProps, x as selects } from "./part-hGjkjwsP.js";
import { r as isRTL } from "./env-j5_44IuU.js";
import { n as createChange } from "./input-source-D3YsUL8V.js";
import { i as orientationOf, s as scrollToShow } from "./collection-H8lk_zh3.js";
import { t as createRovingFocus } from "./roving-focus-BLQv0d_r.js";
import { t as bindTabStop } from "./tabbable-B1gTevj0.js";
import { n as animateOut, t as animateIn } from "./presence-FZc5ckqM.js";
import { r as hiddenAttrs, t as bindFindable } from "./panel-CwNiJPNS.js";
import { r as live } from "./live-xs5RnzQz.js";
import { t as itemIconPart } from "./item-icon-Dq-tr85T.js";
import { o as opensElsewhere, t as buttonElement } from "./button-B5RCHwbx.js";
import { n as createParts } from "./use-primitive-ByaYthYR.js";
import { n as directionBetween, r as layoutBox, t as bindIndicator } from "./indicator-CRwKKl0Q.js";
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/components/tabs/tabs.js
function createTabsController() {
	return createController();
}
var indicatorVariables = [
	"left",
	"right",
	"top",
	"bottom",
	"width",
	"height"
];
function writeIndicator(el, rect) {
	for (const name of indicatorVariables) if (rect) el.style.setProperty(`--active-tab-${name}`, `${rect[name]}px`);
	else el.style.removeProperty(`--active-tab-${name}`);
}
function tabsApiBody(context) {
	const { id, store, options, element, props } = context;
	const change = createChange(context);
	const panels = /* @__PURE__ */ new Set();
	let changed = false;
	let checked = false;
	let awaited = options().defaultValue ?? null;
	let standIn = null;
	const tabsChanged = /* @__PURE__ */ new Set();
	const orientation = () => store.get().orientation;
	const controlled = () => options().value !== void 0;
	const enabled = (tab) => !tab.props?.disabled;
	const roving = createRovingFocus(context, {
		slot: "tab",
		key: "stop",
		orientation,
		loop: () => options().loop ?? true,
		remember: false,
		disabled: (tab) => !enabled(tab),
		preferred: (tab) => store.get().value === tab.key,
		claims: (state, tab) => state.value === null ? enabled(tab) : state.value === tab.key,
		onItemsChange: check
	});
	let navigation;
	const tabs2 = roving.items;
	function check() {
		const list = tabs2();
		if (list.length) {
			const initial = !checked;
			checked = true;
			const has = (key) => list.some((tab) => tab.key === key);
			let { value } = store.get();
			if (controlled()) awaited = null;
			if (awaited !== null && has(awaited)) {
				const from = value;
				value = awaited;
				awaited = standIn = null;
				if (from !== value) store.set({ value });
			}
			const streamed = awaited !== null && value === awaited && !!list[0].el.ownerDocument.getElementById(`${id}-tab-${idPart(awaited)}`);
			if (!controlled() && !has(value) && !streamed) {
				const first = list.find(enabled);
				if (first && initial) {
					standIn = awaited === null ? null : first.key;
					store.set({ value: first.key });
				} else if (first) change("value", first.key, { reason: "item-removed" });
			}
		}
		for (const listener of tabsChanged) listener();
	}
	function shows(state, key) {
		if (checked || state.value !== null || controlled()) return state.value === key;
		const tab = props("tab", key);
		return !!tab && roving.tabIndex(state, {
			key,
			props: tab
		}) === "0";
	}
	function reveal(value) {
		const list = element("list");
		const tab = value === null ? void 0 : element("tab", value);
		if (!list || !tab) return;
		if (list.scrollWidth <= list.clientWidth && list.scrollHeight <= list.clientHeight) return;
		const rect = layoutBox(tab, list);
		const rtl = isRTL(list);
		const scrolled = scrollToShow(rtl ? -list.scrollLeft : list.scrollLeft, list.clientWidth, rtl ? list.clientWidth - rect.left - rect.width : rect.left, rect.width);
		list.scrollLeft = rtl ? -scrolled : scrolled;
		list.scrollTop = scrollToShow(list.scrollTop, list.clientHeight, rect.top, rect.height);
	}
	function selecting(state, value) {
		const from = state.value;
		const rect = (key) => key === null ? void 0 : element("tab", key)?.getBoundingClientRect();
		return {
			direction: directionBetween(rect(from), rect(value), state.orientation),
			exiting: [...state.exiting.filter((key) => key !== value), ...from !== null && panels.has(from) && !state.exiting.includes(from) ? [from] : []]
		};
	}
	deriveFromOptions(context, [
		"direction",
		"exiting",
		"stop"
	], (synced, state) => {
		if (!("value" in synced) || synced.value === state.value) return;
		const value = synced.value ?? null;
		const stop = roving.stopFor((tab) => tab.key === value);
		return {
			...selecting(state, value),
			...stop !== void 0 && { stop }
		};
	});
	let previous = store.get().value;
	store.subscribe(() => {
		const state = store.get();
		if (state.value === previous) return;
		const from = previous;
		previous = state.value;
		if (state.value !== standIn) awaited = null;
		changed = true;
		store.set(selecting({
			...state,
			value: from
		}, state.value));
		roving.check();
		reveal(state.value);
	});
	function select(value, { reason = "imperative", event } = {}) {
		if (value !== null && props("tab", value)?.disabled) return false;
		return change("value", value, {
			reason,
			event
		});
	}
	return {
		getValue: () => store.get().value,
		setValue: select,
		select,
		focus: () => roving.focus(),
		internal: {
			id,
			options,
			orientation,
			shows,
			isChanged: () => changed,
			listElement: () => element("list"),
			tabElement: (value) => element("tab", value),
			onTabsChange(listener) {
				tabsChanged.add(listener);
				return () => tabsChanged.delete(listener);
			},
			roving,
			registerPanel(key) {
				panels.add(key);
				store.set({ panels: [...panels] });
				return () => {
					panels.delete(key);
					const { exiting } = store.get();
					store.set({
						panels: [...panels],
						exiting: exiting.filter((value) => value !== key)
					});
				};
			},
			setElement(key, el) {
				const element2 = buttonElement(el);
				const { elements } = store.get();
				if ((elements[key] ?? "button") !== element2) store.set({ elements: {
					...elements,
					[key]: element2
				} });
			},
			finishExit(key) {
				store.set({ exiting: store.get().exiting.filter((value) => value !== key) });
			},
			pressDetails: (event) => navigation ? {
				reason: "list-navigation",
				event: navigation
			} : {
				reason: "item-press",
				event
			},
			onKeyDown(event) {
				if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
				const current = tabs2().find((tab) => tab.el === event.target);
				if (!current) return;
				const el = current.el;
				if (event.key === "Enter" || event.key === " ") {
					if (el.tagName === "BUTTON" || event.key === "Enter" && el.matches("a[href]")) return;
					event.preventDefault();
					if (el.matches("a[href]")) el.click();
					else if (enabled(current)) select(current.key, {
						reason: "item-press",
						event
					});
					return;
				}
				const moved = roving.keydown(event, el);
				const next = moved && moved.key !== moved.from ? tabs2().find((tab) => tab.key === moved.key) : void 0;
				if (!next || options().activation === "manual" || !enabled(next)) return;
				if (next.el.matches("a[href]")) {
					navigation = event;
					try {
						next.el.click();
					} finally {
						navigation = void 0;
					}
				} else select(next.key, {
					reason: "list-navigation",
					event
				});
			}
		}
	};
}
var tabsApi = tabsApiBody;
var findable = (state, props) => props.hiddenUntilFound ?? state.hiddenUntilFound;
//#endregion
//#region node_modules/.pnpm/@ui-sdk+react@0.1.0-beta.17_@types+react@19.3.0_@ui-sdk+core@0.1.0-beta.17_react-dom@19.2.3_react@19.2.3__react@19.2.3/node_modules/@ui-sdk/react/dist/tabs.js
var parts = createParts(/* @__PURE__ */ definePrimitive({
	name: "tabs",
	options: {
		value: "string",
		defaultValue: "string",
		onValueChange: "callback",
		orientation: "string",
		activation: "string",
		loop: "boolean",
		hiddenUntilFound: "boolean",
		controller: "value"
	},
	state: (options) => ({
		value: options.defaultValue ?? null,
		orientation: orientationOf(options.orientation, "horizontal"),
		hiddenUntilFound: options.hiddenUntilFound ?? false,
		direction: "none",
		exiting: [],
		stop: null,
		panels: [],
		elements: {}
	}),
	live: ["panels"],
	sync: (options) => ({
		orientation: orientationOf(options.orientation, "horizontal"),
		hiddenUntilFound: options.hiddenUntilFound ?? false,
		...options.value === void 0 ? {} : { value: options.value }
	}),
	api: tabsApi,
	slots: (slot) => ({
		root: slot({
			state: (state, { api }) => ({
				value: state.value,
				orientation: api.internal.orientation(),
				direction: state.direction
			}),
			attrs: (state, { api }) => ({
				"data-orientation": api.internal.orientation(),
				"data-activation-direction": state.direction
			})
		}),
		list: slot({
			role: "tablist",
			keys: (state) => [
				...state.orientation === "vertical" ? ["ArrowUp", "ArrowDown"] : ["ArrowLeft", "ArrowRight"],
				"Home",
				"End",
				"Enter",
				" "
			],
			state: (state, { api }) => ({ orientation: api.internal.orientation() }),
			attrs: (state, { api }) => ({
				"aria-orientation": api.internal.orientation() === "vertical" ? "vertical" : void 0,
				"data-orientation": api.internal.orientation(),
				"data-activation-direction": state.direction
			}),
			on: { keydown: (event, { api }) => api.internal.onKeyDown(event) }
		}),
		tab: slot({
			role: "tab",
			focus: "roving",
			props: {
				value: "string",
				disabled: "boolean"
			},
			selects: selects({
				value: ({ key }) => [key, null],
				stop: ({ key }) => [key, null],
				exiting: [],
				panels: ({ key }) => [key],
				elements: ({ key }) => [key]
			}),
			state: (state, { key, props, api }) => ({
				selected: api.internal.shows(state, key),
				disabled: !!props.disabled
			}),
			attrs: (state, { id, key, props, api }) => {
				const selected = api.internal.shows(state, key);
				return {
					id: `${id}-tab-${idPart(key)}`,
					type: (state.elements[key] ?? "button") === "button" ? "button" : void 0,
					tabindex: api.internal.roving.tabIndex(state, {
						key,
						props
					}),
					"aria-selected": String(selected),
					"aria-disabled": props.disabled ? "true" : void 0,
					"data-selected": selected ? "" : void 0,
					"data-disabled": props.disabled ? "" : void 0,
					"data-orientation": api.internal.orientation(),
					"data-activation-direction": state.direction
				};
			},
			live: live((state, { id, key }) => ({ "aria-controls": state.panels.includes(key) ? `${id}-panel-${idPart(key)}` : void 0 })),
			press({ api, el, key, props }, event) {
				if (props.disabled) {
					event?.preventDefault();
					return;
				}
				if (opensElsewhere(event, el)) return;
				if (el && document.activeElement !== el) el.focus({ preventScroll: true });
				api.select(key, api.internal.pressDetails(event));
			},
			bind(el, part) {
				part.api.internal.setElement(part.key, el);
				return part.api.internal.roving.bind(el, part);
			}
		}),
		"tab-icon": slot(itemIconPart({
			component: "tabs",
			item: "[role=\"tab\"]",
			list: "[role=\"tablist\"]"
		})),
		indicator: slot({
			role: "presentation",
			state: (state, { api }) => ({
				orientation: api.internal.orientation(),
				direction: state.direction
			}),
			attrs: (state, { api }) => ({
				"data-orientation": api.internal.orientation(),
				"data-activation-direction": state.direction
			}),
			bind(el, { api, store }) {
				let value = store.get().value;
				return bindIndicator({
					list: () => api.internal.listElement() ?? el.parentElement,
					active: () => {
						const { value: value2 } = store.get();
						return value2 === null ? void 0 : api.internal.tabElement(value2);
					},
					itemSelector: "[role=\"tab\"]",
					subscribe(remeasure) {
						const unsubscribe = store.subscribe(() => {
							if (store.get().value === value) return;
							value = store.get().value;
							el.setAttribute("data-activation-direction", store.get().direction);
							remeasure();
						});
						const offTabsChange = api.internal.onTabsChange(remeasure);
						return () => {
							unsubscribe();
							offTabsChange();
						};
					},
					write: (box) => writeIndicator(el, box)
				});
			}
		}),
		panel: slot({
			role: "tabpanel",
			props: {
				value: "string",
				keepMounted: "boolean",
				hiddenUntilFound: "boolean"
			},
			selects: selects({
				value: ({ key }) => [key, null],
				stop: [],
				exiting: ({ key }) => [key],
				panels: [],
				elements: []
			}),
			present: (state, { key, props, api }) => !!props.keepMounted || findable(state, props) || api.internal.shows(state, key) || state.exiting.includes(key),
			state: (state, { key, api }) => ({ selected: api.internal.shows(state, key) }),
			attrs: (state, { id, key, props, api }) => ({
				id: `${id}-panel-${idPart(key)}`,
				"aria-labelledby": `${id}-tab-${idPart(key)}`,
				...hiddenAttrs(api.internal.shows(state, key) || state.exiting.includes(key), findable(state, props)),
				"data-selected": api.internal.shows(state, key) ? "" : void 0,
				"data-orientation": api.internal.orientation(),
				"data-activation-direction": state.direction
			}),
			bind(el, part) {
				const { api, key, store } = part;
				const cleanups = [api.internal.registerPanel(key)];
				const found = bindFindable(el, {
					shown: () => api.internal.shows(store.get(), key) || store.get().exiting.includes(key),
					findable: () => findable(store.get(), part.props),
					reveal: (event) => api.select(key, {
						reason: "find-in-page",
						event
					})
				});
				cleanups.push(found, subscribe(part, found.check), onProps(part, found.check));
				const tabStop = bindTabStop(el, () => true);
				cleanups.push(tabStop.stop);
				let stop;
				let selected = api.internal.shows(store.get(), key);
				if (selected && api.internal.isChanged()) stop = animateIn(el);
				cleanups.push(subscribe(part, () => {
					const { exiting } = store.get();
					if (api.internal.shows(store.get(), key) === selected) return;
					selected = !selected;
					stop?.();
					stop = void 0;
					el.toggleAttribute("data-selected", selected);
					if (selected) stop = animateIn(el);
					else if (exiting.includes(key)) stop = animateOut(el, () => {
						stop = void 0;
						api.internal.finishExit(key);
					});
				}));
				cleanups.push(() => stop?.());
				return () => cleanups.forEach((cleanup) => cleanup());
			}
		})
	}),
	agent: {
		actions: ["setValue"],
		closed: true,
		reveals: true
	}
}), {
	root: "div",
	list: "div",
	tab: "button",
	"tab-icon": "span",
	indicator: "span",
	panel: "div"
});
var Tabs = parts.Root;
var TabsList = parts.List;
var TabsTab = parts.Tab;
var TabsTabIcon = parts.TabIcon;
var TabsIndicator = parts.Indicator;
var TabsPanel = parts.Panel;
//#endregion
export { Tabs, TabsIndicator, TabsList, TabsPanel, TabsTab, TabsTabIcon, createTabsController };

//# sourceMappingURL=@ui-sdk_react_tabs.js.map