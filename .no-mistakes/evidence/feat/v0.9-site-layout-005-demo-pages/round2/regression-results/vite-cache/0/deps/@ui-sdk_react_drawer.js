"use client";
import { r as __toESM } from "./chunk-BoAXSpZd.js";
import { t as require_react } from "./react.js";
import { t as require_jsx_runtime } from "./jsx-runtime-BvRwSEMA.js";
import { r as openAttrs } from "./attrs-CvYLpGET.js";
import { a as deriveFromOptions, o as deriveState, p as whenKept, t as definePrimitive } from "./primitive-JJVGzFyN.js";
import { E as sameValue } from "./part-hGjkjwsP.js";
import { n as createChange } from "./input-source-D3YsUL8V.js";
import { c as initialApple } from "./platform-FRsfSue4.js";
import { n as ownsEvent, r as registerPopupElement } from "./popup-elements-DHOWeNk_.js";
import { n as physicalSide } from "./sides-DlmWvVt8.js";
import { r as live } from "./live-xs5RnzQz.js";
import { s as popupContentAttrs, t as createPopupController } from "./popup-CnUmCOqH.js";
import { t as checkName } from "./name-check-stub-bgRgLTFR.js";
import { i as settleFlag } from "./bound-keys-Q_8AC9rG.js";
import { a as drawerPreset } from "./popup-presets-DXJG_Jn7.js";
import { r as renderElement } from "./render-element-8ndEyFLT.js";
import { d as useNearest, f as usePart, n as createParts, p as usePrimitive, t as HandleScope, u as useHandle } from "./use-primitive-ByaYthYR.js";
import { n as dialogApi, r as ownContent, t as dialogSlots } from "./dialog-parts-DimUN63C.js";
import { t as useControllerEntry } from "./controller-target-CkxnO51W.js";
import { c as usePopupContainer, i as renderPopup, o as sheetViewport, s as useOwnContainer, t as Connected } from "./popup-B9--O7Gu.js";
import { t as modalAttribute } from "./modal-attribute-CA5lRzFv.js";
import { a as prepareVariables, c as sheetPhysics, i as sheetLayers, n as isDragSurface, o as findSnapIndex, r as parentSheet, s as isAtOrBelow, t as attachSheet } from "./sheet-CKlmP1UD.js";
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/components/drawer/drawer-api.js
function defaultSnap(options) {
	return options.defaultSnapPoint ?? options.snapPoints?.[0] ?? "content";
}
function interactiveByOrder(options, point) {
	if (options.modalAbove === void 0 || point === null) return false;
	const points = options.snapPoints ?? ["content"];
	const above = points.findIndex((entry) => sameValue(entry, options.modalAbove));
	const index = points.findIndex((entry) => sameValue(entry, point));
	return above >= 0 && index >= 0 && index <= above;
}
var handleTouchAction = (handle) => handle.closest("[data-driver]")?.getAttribute("data-driver") === "scroll-snap" ? "pan-y" : "none";
var shapeOf = (options) => [
	options.side ?? "bottom",
	options.driver ?? "auto",
	!!options.preventEdgeSwipe,
	options.driver === void 0 || options.driver === "auto" ? [options.modalAbove === void 0, options.expandOnScroll !== false] : []
].join();
function stepSnapIndex(index, count, action) {
	if (count === 0) return -1;
	if (action === "first") return 0;
	if (action === "last") return count - 1;
	if (action === "cycle") return (index + 1) % count;
	if (action === "expand") return Math.min(count - 1, index + 1);
	return Math.max(0, index - 1);
}
function drawerApiBody(context) {
	const { store, options } = context;
	const change = createChange(context);
	let stackedOn;
	let resolved = [];
	let outlets = [];
	let sheet;
	whenKept(prepareVariables);
	const dialog = dialogApi(context, false, {
		preset: drawerPreset,
		onShow(layer) {
			sheetLayers.set(layer, () => sheet);
			stackedOn = parentSheet(layer);
			if (store.get().open) sheet?.open(popup.opener() !== "initial");
			return () => sheetLayers.delete(layer);
		},
		onOpenChange(open) {
			if (!open) sheet?.close();
		},
		intercept(reason, event) {
			if (reason !== "back") return false;
			const index = findSnapIndex(resolved, store.get().snapPoint);
			if (index <= 0) return false;
			snapTo(resolved[index - 1].value, "back", event);
			return true;
		},
		onRefuse: () => sheet?.nudge()
	});
	const { popup, hide, dismissal } = dialog.internal;
	function snapTo(point, reason, event) {
		return change("snapPoint", point, {
			reason,
			event
		});
	}
	function opened(state, given = options()) {
		const snapPoint = given.snapPoint === void 0 && state.snapPoint === null ? defaultSnap(given) : state.snapPoint;
		return {
			snapPoint,
			interactive: interactiveByOrder(given, snapPoint)
		};
	}
	const forgetsSnap = (state, given = options()) => given.snapPoint === void 0 && state.snapPoint !== null;
	deriveFromOptions(context, ["snapPoint", "interactive"], (synced, state, arriving) => {
		if (synced.open === void 0 || synced.open === state.open) return;
		const next = {
			...state,
			...synced
		};
		if (next.open) return opened(next, arriving);
		if (!next.mounted && forgetsSnap(next, arriving)) return { snapPoint: null };
	});
	deriveFromOptions(context, ["snapPoint"], (synced, state, arriving) => {
		const point = synced.snapPoint ?? state.snapPoint;
		if (arriving.snapPoint !== void 0 || point === null) return;
		const points2 = arriving.snapPoints ?? ["content"];
		const kept = (entry) => points2.some((other) => sameValue(other, entry));
		if (kept(point)) return;
		const fallback = defaultSnap(arriving);
		return { snapPoint: kept(fallback) || !points2.length ? fallback : points2[0] };
	});
	deriveState(context, ["modal"], ({ interactive, modalSetting }) => ({ modal: interactive ? false : modalSetting }));
	let wasOpen = store.get().open;
	let wasMounted = store.get().mounted;
	let lastSnap = store.get().snapPoint;
	let chosenWhileClosed = false;
	store.subscribe(() => {
		const state = store.get();
		if (state.open !== wasOpen) {
			wasOpen = state.open;
			if (state.open) {
				chosenWhileClosed = false;
				store.set(opened(state));
			}
		}
		if (state.snapPoint !== lastSnap) {
			lastSnap = state.snapPoint;
			if (!state.open) chosenWhileClosed = state.snapPoint !== null;
			else if (state.snapPoint !== null) sheet?.snapTo(state.snapPoint, "imperative");
		}
		const unmounted = wasMounted && !state.mounted;
		wasMounted = state.mounted;
		if (unmounted && !state.open && !chosenWhileClosed && forgetsSnap(state)) store.set({ snapPoint: null });
	});
	const events = {
		snap(point, reason, event) {
			if (sameValue(point, store.get().snapPoint)) return;
			lastSnap = point;
			if (change("snapPoint", point, {
				reason,
				event
			}) || !store.get().open) return;
			lastSnap = store.get().snapPoint;
			if (lastSnap !== null) sheet?.snapTo(lastSnap, "imperative");
		},
		rest(point) {
			if (point === null) return;
			store.set({
				interactive: isAtOrBelow(resolved, point, options().modalAbove),
				snapIndex: findSnapIndex(resolved, point),
				snapCount: resolved.length
			});
		},
		dismiss(event) {
			hide({
				reason: "swipe",
				event
			});
			requestAnimationFrame(() => {
				const snap = store.get().snapPoint;
				if (store.get().open && snap !== null) sheet?.snapTo(snap, "imperative");
			});
		},
		drag: (dragging) => store.set({ dragging }),
		layout(side, snapPoints) {
			resolved = snapPoints;
			store.set({
				side,
				snapCount: snapPoints.length,
				snapIndex: findSnapIndex(snapPoints, store.get().snapPoint)
			});
		}
	};
	let attached;
	function attach(el, host, backdrop) {
		attached = [
			el,
			host,
			backdrop
		];
		sheet?.destroy();
		sheet = attachSheet(el, {
			host,
			side: () => options().side ?? "bottom",
			snapPoints: () => options().snapPoints ?? ["content"],
			snapPoint: () => store.get().snapPoint,
			dismissible: dismissal.sheet.dismissible,
			modalAbove: () => options().modalAbove,
			driver: () => options().driver ?? "auto",
			expandOnScroll: () => options().expandOnScroll !== false,
			physics: () => options().physics,
			backdrop,
			outlets: () => outlets,
			parent: () => stackedOn?.(),
			themeColor: () => !!options().themeColor,
			preventEdgeSwipe: () => !!options().preventEdgeSwipe,
			canMouseDrag: (target) => !!target.closest("[data-slot=\"drawer-handle\"]") || isDragSurface(target),
			onSnap: events.snap,
			onRest: events.rest,
			onDismiss: events.dismiss,
			onDismissAttempt: dismissal.sheet.onDismissAttempt,
			onDragChange: events.drag,
			onLayout: ({ side, snapPoints }) => events.layout(side, snapPoints)
		});
		for (const handle of el.querySelectorAll("[data-slot=\"drawer-handle\"]")) handle.style.touchAction = handleTouchAction(handle);
	}
	function detach() {
		sheet?.destroy();
		sheet = void 0;
		attached = void 0;
	}
	let shape = shapeOf(options());
	let points = String(options().snapPoints);
	context.onOptions((next) => {
		const nextShape = shapeOf(next);
		const nextPoints = String(next.snapPoints);
		const reshaped = nextShape !== shape;
		const moved = nextPoints !== points;
		shape = nextShape;
		points = nextPoints;
		if (!reshaped && !moved) return;
		queueMicrotask(() => {
			if (!sheet || !attached) return;
			if (reshaped) {
				attach(...attached);
				if (store.get().open) sheet?.open(false);
			} else sheet.refresh();
		});
	});
	function stepHandle(action, reason, event) {
		const index = stepSnapIndex(findSnapIndex(resolved, store.get().snapPoint), resolved.length, action);
		if (index >= 0) snapTo(resolved[index].value, reason, event);
	}
	return {
		...dialog,
		getSnapPoint: () => store.get().snapPoint,
		setSnapPoint: (point, { reason = "imperative", event } = {}) => snapTo(point, reason, event),
		internal: {
			...dialog.internal,
			attach,
			detach,
			stepHandle,
			registerOutlet(el, key) {
				const outlet = {
					el,
					get keyframes() {
						return context.props("outlet", key)?.keyframes;
					}
				};
				outlets = [...outlets, outlet];
				return () => {
					outlets = outlets.filter((entry) => entry !== outlet);
				};
			}
		}
	};
}
var drawerApi = drawerApiBody;
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/components/drawer/drawer.js
function createDrawerController() {
	return createPopupController();
}
var handleKeys = {
	bottom: {
		ArrowUp: "expand",
		ArrowDown: "collapse"
	},
	top: {
		ArrowDown: "expand",
		ArrowUp: "collapse"
	},
	left: {
		ArrowRight: "expand",
		ArrowLeft: "collapse"
	},
	right: {
		ArrowLeft: "expand",
		ArrowRight: "collapse"
	}
};
function snapPointOf(value) {
	const trimmed = value.trim();
	return /^[\d.]+$/.test(trimmed) ? Number(trimmed) : trimmed;
}
var snapPointAttribute = (attribute) => attribute === null ? void 0 : snapPointOf(attribute);
var snapPointsAttribute = (attribute) => attribute?.split(",").map(snapPointOf);
function reuse(definition) {
	return definition;
}
var drawer = /* @__PURE__ */ definePrimitive({
	name: "drawer",
	options: {
		container: "value",
		open: "boolean",
		defaultOpen: "boolean",
		onOpenChangeComplete: "callback",
		dismissible: "boolean",
		onDismissAttempt: "callback",
		persistentElements: "list",
		pendingAnnouncement: "string",
		onOpenChange: "callback",
		onPayloadChange: "callback",
		modal: modalAttribute,
		closeOnOutsidePress: "boolean",
		controller: "value",
		snapPoints: snapPointsAttribute,
		snapPoint: snapPointAttribute,
		defaultSnapPoint: snapPointAttribute,
		onSnapPointChange: "callback",
		side: "string",
		modalAbove: snapPointAttribute,
		driver: "string",
		expandOnScroll: "boolean",
		physics: "value",
		themeColor: "boolean",
		preventEdgeSwipe: "boolean"
	},
	state: (options) => {
		const open = options.open ?? options.defaultOpen ?? false;
		const snapPoint = options.snapPoint !== void 0 ? options.snapPoint : open ? defaultSnap(options) : null;
		const interactive = open && interactiveByOrder(options, snapPoint);
		return {
			open,
			mounted: open,
			titled: null,
			described: false,
			trigger: null,
			payload: void 0,
			modal: interactive ? false : options.modal ?? true,
			nested: false,
			stack: 0,
			pending: null,
			errors: {},
			apple: initialApple(),
			presentation: "sheet",
			snapPoint,
			dragging: false,
			interactive,
			modalSetting: options.modal ?? true,
			side: physicalSide(options.side ?? "bottom", false),
			snapIndex: -1,
			snapCount: options.snapPoints?.length ?? 1
		};
	},
	live: ["dragging"],
	controlled: ["open", "snapPoint"],
	sync: (options) => ({
		...options.open !== void 0 && { open: options.open },
		...options.snapPoint !== void 0 && { snapPoint: options.snapPoint },
		modalSetting: options.modal ?? true
	}),
	api: (context) => drawerApi(context),
	slots: (slot) => {
		const shared = dialogSlots((definition) => definition, { name: "drawer" });
		return {
			trigger: reuse(shared.trigger),
			title: reuse(shared.title),
			description: reuse(shared.description),
			close: reuse(shared.close),
			shortcut: reuse(shared.shortcut),
			backdrop: slot({
				state: (state) => ({
					open: state.open,
					nested: state.nested,
					nestedOpen: state.stack > 0,
					interactive: state.interactive
				}),
				present: (state, { api }) => state.mounted || !!api.internal.contentProps().keepMounted,
				role: "presentation",
				attrs: (state) => ({
					hidden: state.mounted ? void 0 : "",
					...openAttrs(state.open),
					"data-nested": state.nested ? "" : void 0,
					"data-nested-open": state.stack > 0 ? "" : void 0,
					"data-interactive": state.interactive ? "" : void 0
				}),
				live: live((state) => ({ "data-dragging": state.dragging ? "" : void 0 })),
				bind(el, { api, store }) {
					api.internal.preset.resetStyles?.bind(el);
					const write = () => el.style.pointerEvents = store.get().interactive ? "none" : "";
					write();
					const off = store.subscribe(write);
					const unbind = api.internal.popup.backdrop(el);
					return () => {
						off();
						unbind();
						el.style.removeProperty("pointer-events");
					};
				}
			}),
			viewport: slot({
				present: (state, { api }) => state.mounted || !!api.internal.contentProps().keepMounted,
				attrs: (state) => ({
					hidden: state.mounted ? void 0 : "",
					"data-side": state.side,
					...openAttrs(state.open)
				})
			}),
			content: slot({
				props: {
					container: "value",
					initialFocus: "string",
					finalFocus: "string",
					keepMounted: "boolean"
				},
				connect: registerPopupElement,
				role: "dialog",
				state: (state) => ({
					open: state.open,
					modal: state.modal,
					nested: state.nested,
					nestedOpen: state.stack > 0,
					stack: state.stack,
					payload: state.payload,
					pending: state.pending !== null,
					snapPoint: state.snapPoint,
					expanded: state.snapCount > 0 && state.snapIndex === state.snapCount - 1,
					dragging: state.dragging,
					side: state.side,
					interactive: state.interactive
				}),
				present: (state, { props }) => state.mounted || !!props.keepMounted,
				attrs: (state, { id, api }) => ({
					...popupContentAttrs(state, id),
					...api.internal.triggerName?.contentAttrs(state, id),
					"aria-describedby": state.described ? `${id}-description` : void 0,
					"data-side": state.side,
					"data-snap-point": state.snapPoint === null ? void 0 : String(state.snapPoint),
					"data-expanded": state.snapCount > 0 && state.snapIndex === state.snapCount - 1 ? "" : void 0,
					"data-interactive": state.interactive ? "" : void 0,
					"data-nested": state.nested ? "" : void 0,
					"data-nested-open": state.stack > 0 ? "" : void 0
				}),
				live: live((state) => ({ "data-dragging": state.dragging ? "" : void 0 })),
				on: { keydown(event, { api, el }) {
					if (ownsEvent(el, event, ownContent)) api.internal.popup.keydown(event);
				} },
				bind(el, { api, id, store }) {
					settleFlag(store, "titled");
					let detach;
					let cancelled = false;
					const start = () => {
						const host = el.parentElement;
						if (!host) return;
						api.internal.attach(el, host, api.internal.backdropElement);
						const unbind = api.internal.popup.bind(el, {
							initialFocus: api.internal.initialFocus,
							backdrop: api.internal.backdropElement,
							host: () => host
						});
						detach = () => {
							unbind();
							api.internal.detach();
						};
					};
					if (el.parentElement) start();
					else queueMicrotask(() => {
						if (!cancelled) start();
					});
					return () => {
						cancelled = true;
						detach?.();
					};
				}
			}),
			handle: slot({
				state: (state) => ({
					snapPoint: state.snapPoint,
					canExpand: state.snapIndex >= 0 && state.snapIndex < state.snapCount - 1,
					canCollapse: state.snapIndex > 0
				}),
				attrs: (state, { id }) => ({
					type: "button",
					"aria-controls": state.mounted ? `${id}-content` : void 0,
					"data-snap-point": state.snapPoint === null ? void 0 : String(state.snapPoint),
					"data-expanded": state.snapCount > 0 && state.snapIndex === state.snapCount - 1 ? "" : void 0
				}),
				press: ({ api }, event) => api.internal.stepHandle("cycle", "handle-press", event),
				on: { keydown(event, { api, store }) {
					const action = event.key === "Home" ? "first" : event.key === "End" ? "last" : handleKeys[store.get().side][event.key];
					if (!action) return;
					event.preventDefault();
					api.internal.stepHandle(action, "handle-key", event);
				} },
				bind(el, { id }) {
					el.style.touchAction = handleTouchAction(el);
					checkName(el, "The handle", {
						component: "drawer",
						id
					});
					return () => el.style.removeProperty("touch-action");
				}
			}),
			outlet: slot({
				props: {
					id: "id",
					keyframes: "value"
				},
				state: (state) => ({ open: state.open }),
				attrs: (state) => openAttrs(state.open),
				bind(el, { api, key }) {
					return api.internal.registerOutlet(el, key);
				}
			})
		};
	},
	agent: { actions: ["setOpen", "setSnapPoint"] }
});
//#endregion
//#region node_modules/.pnpm/@ui-sdk+react@0.1.0-beta.17_@types+react@19.3.0_@ui-sdk+core@0.1.0-beta.17_react-dom@19.2.3_react@19.2.3__react@19.2.3/node_modules/@ui-sdk/react/dist/drawer.js
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var parts = createParts(drawer, {
	trigger: "button",
	handle: "button",
	title: "h2",
	description: "p",
	close: "button",
	outlet: "div"
});
var ContainerContext = import_react.createContext(void 0);
var TriggerContext = import_react.createContext(null);
function Drawer({ children, container, ...options }) {
	const handle = usePrimitive(drawer, options);
	useControllerEntry(options.controller, handle);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HandleScope, {
		handle,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ContainerContext.Provider, {
			value: container,
			children
		})
	});
}
function DrawerTrigger({ controller, ...props }) {
	const { disabled, focusableWhenDisabled, payload: _, shortcut, render, ...rest } = props;
	const unconnected = () => renderElement("button", {
		type: "button",
		disabled: disabled && !focusableWhenDisabled,
		"aria-disabled": disabled && focusableWhenDisabled || void 0,
		...rest
	}, render, {
		open: false,
		disabled: !!disabled
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriggerContext.Provider, {
		value: { shortcut },
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Connected, {
			primitive: drawer,
			controller,
			fallback: unconnected,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(parts.Trigger, { ...props })
		})
	});
}
function DrawerBackdrop(props) {
	const target = usePopupContainer(import_react.useContext(ContainerContext));
	const element = usePart(drawer, "backdrop", {}, props);
	return element && renderPopup(element, target);
}
function DrawerContent({ initialFocus, finalFocus, keepMounted, container, render, ...props }) {
	const handle = useHandle(drawer);
	const target = usePopupContainer(useOwnContainer(container, ContainerContext));
	const partProps = {
		...props,
		render: sheetViewport(handle, render)
	};
	const element = usePart(handle, "content", {
		initialFocus,
		finalFocus,
		keepMounted
	}, partProps);
	return element && renderPopup(element, target);
}
var DrawerHandle = parts.Handle;
var DrawerTitle = parts.Title;
var DrawerDescription = parts.Description;
var DrawerClose = parts.Close;
function DrawerShortcut(props) {
	const trigger = import_react.useContext(TriggerContext);
	if (useNearest(drawer)) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShortcutPart, {
		inherited: trigger?.shortcut,
		...props
	});
	if (trigger) return null;
	throw new Error("Drawer parts must be used inside <Drawer>.");
}
var text = (state) => state.text;
function ShortcutPart({ inherited, shortcut, children = text, ...props }) {
	return usePart(drawer, "shortcut", { shortcut: shortcut ?? inherited }, {
		...props,
		children
	}, "span");
}
function DrawerOutlet({ controller, ...props }) {
	const { keyframes: _, render, ...rest } = props;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Connected, {
		primitive: drawer,
		controller,
		fallback: () => renderElement("div", rest, render, { open: false }),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(parts.Outlet, { ...props })
	});
}
//#endregion
export { Drawer, DrawerBackdrop, DrawerClose, DrawerContent, DrawerDescription, DrawerHandle, DrawerOutlet, DrawerShortcut, DrawerTitle, DrawerTrigger, createDrawerController, sheetPhysics };

//# sourceMappingURL=@ui-sdk_react_drawer.js.map