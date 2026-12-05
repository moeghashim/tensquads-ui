import { r as openAttrs } from "./attrs-CvYLpGET.js";
import { h as isDismissal } from "./primitive-JJVGzFyN.js";
import { l as onProps } from "./part-hGjkjwsP.js";
import { t as isBrowser } from "./env-j5_44IuU.js";
import { a as measureViewportEarly, o as trackKeyboard } from "./keyboard-C0OoBNrJ.js";
import { t as changeSource } from "./input-source-D3YsUL8V.js";
import { n as log } from "./change-zA2AoK4W.js";
import { n as ariaKeyshortcuts, t as activeElement } from "./platform-FRsfSue4.js";
import { i as isTabbable } from "./tabbable-B1gTevj0.js";
import { t as elements } from "./elements-CcYtK3K_.js";
import { n as ownsEvent, r as registerPopupElement } from "./popup-elements-DHOWeNk_.js";
import { t as createPopup } from "./create-popup-DI1kKczN.js";
import { d as measureScrollerEarly, s as popupContentAttrs } from "./popup-CnUmCOqH.js";
import { i as runAction, t as announcePending } from "./action-BK1QcUXY.js";
import { i as settleFlag } from "./bound-keys-Q_8AC9rG.js";
import { l as popupTitle, s as popupDescription, t as bindPopupContent, u as popupTrigger } from "./popup-slots-BZrn7QIK.js";
import { t as alertDialogPreset } from "./popup-presets-DXJG_Jn7.js";
import { i as shortcutSlot, n as bindPartShortcut, r as shortcutOf, t as adoptPlatform } from "./shortcut-slot-DnNR4lx1.js";
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/components/dialog/dialog-api.js
var dialogLayers = /* @__PURE__ */ new WeakMap();
var ownContent = [
	"[data-slot=\"dialog-content\"]",
	"[data-slot=\"alert-dialog-content\"]",
	"[data-slot=\"drawer-content\"]"
].join(",");
var closesWhilePending = [
	"imperative",
	"action",
	"parent-close"
];
function dialogRefusal(reason, policy) {
	const dismissal = isDismissal(reason);
	if (!(policy.pending && !closesWhilePending.includes(reason) || dismissal && (!policy.dismissible || reason === "outside-press" && !policy.outsidePress))) return;
	return dismissal && !(reason === "outside-press" && policy.beside) ? "attempt" : "silent";
}
function resolveElements(list) {
	if (!list || !isBrowser) return [];
	if (typeof list === "function") return list();
	return list.flatMap((item) => typeof item === "string" ? Array.from(document.querySelectorAll(item)) : [item]);
}
function dialogApiBody(context, alert, extra = {}) {
	const { store, element } = context;
	const options = context.options;
	announcePending(context, () => store.get().pending !== null);
	const modal = () => store.get().modal;
	let session = 0;
	const closesOnOutsidePress = () => !alert && (options().closeOnOutsidePress ?? modal() !== false);
	let parent;
	const children = /* @__PURE__ */ new Set();
	function restack() {
		const stack = children.size ? Math.max(...[...children].map((child) => child.stack() + 1)) : 0;
		if (stack === store.get().stack) return;
		store.set({ stack });
		parent?.add(nesting);
	}
	const nesting = {
		close: (reason) => control.hide({ reason }),
		stack: () => store.get().stack,
		add(child) {
			children.add(child);
			restack();
		},
		remove(child) {
			children.delete(child);
			restack();
		}
	};
	const popup = createPopup(context, {
		preset: extra.preset ?? alertDialogPreset,
		role: alert ? "alertdialog" : "dialog",
		rules: (core) => ({
			persistent: () => resolveElements(options().persistentElements),
			onEscape(event) {
				if (modal() === false && !core.popup.element()?.contains(activeElement())) return;
				core.control.hide({
					reason: "escape-key",
					event
				});
			},
			onShow(layer) {
				dialogLayers.set(layer, nesting);
				parent = void 0;
				for (let up = layer.parent; up && !parent; up = up.parent) parent = dialogLayers.get(up);
				parent?.add(nesting);
				store.set({ nested: !!parent });
				const cleanup = extra.onShow?.(layer);
				return () => {
					cleanup?.();
					dialogLayers.delete(layer);
				};
			},
			onOpenChange(open) {
				extra.onOpenChange?.(open);
				if (open) {
					if (isBrowser) {
						const doc = core.triggerElement()?.ownerDocument ?? document;
						if (modal() === true) measureScrollerEarly(doc);
						measureViewportEarly(doc.defaultView);
					}
					return;
				}
				session++;
				store.set({ pending: null });
				for (const child of [...children]) child.close("parent-close");
				parent?.remove(nesting);
				parent = void 0;
			},
			open(_, open) {
				store.set({ errors: {} });
				open();
			},
			refusal: (reason) => dialogRefusal(reason, {
				dismissible: options().dismissible !== false,
				outsidePress: closesOnOutsidePress(),
				pending: store.get().pending !== null,
				beside: modal() !== true && !alert
			}),
			refused: (reason) => extra.onRefuse?.(reason),
			dismiss(reason, details) {
				if (!extra.intercept?.(reason, details.event)) core.control.hide({
					reason,
					...details
				});
			},
			preferredFocus() {
				const auto = core.popup.element()?.querySelector("[autofocus], [data-autofocus]");
				if (auto && isTabbable(auto)) return auto;
				if (alert) return elements(context, "close").find(({ el }) => isTabbable(el))?.el;
			},
			bind: extra.bind
		})
	});
	const { control } = popup.internal;
	function closePress(key, props, event) {
		if (!store.get().open || store.get().pending !== null) return;
		const action = props.action;
		if (!action) return control.hide({
			reason: "close-press",
			event,
			returnValue: props.value
		});
		const { [key]: _, ...errors } = store.get().errors;
		store.set({ errors });
		const source = changeSource("action", event);
		let waited = false;
		const started = session;
		runAction((details) => action(event, details), source, {
			pending(pending) {
				if (started !== session) return;
				waited = true;
				store.set({ pending: pending ? key : null });
				log(context, "pending", pending, {
					reason: "action",
					source
				});
			},
			done() {
				if (started !== session) return;
				control.hide({
					reason: "action",
					event: waited ? void 0 : event,
					returnValue: props.value
				});
			},
			failed: (error) => {
				if (started !== session) return;
				store.set({ errors: {
					...store.get().errors,
					[key]: error
				} });
				log(context, "error", error, {
					reason: "action",
					source
				});
			}
		});
	}
	function shortcutPress(key, event) {
		const props = context.props("trigger", key) ?? {};
		if (props.disabled) return;
		if (store.get().open) return control.hide({
			reason: "shortcut",
			event
		});
		control.show({
			event,
			by: "keyboard",
			reason: "shortcut",
			trigger: key,
			payload: props.payload
		});
	}
	return {
		...popup,
		internal: Object.assign(popup.internal, {
			options,
			show: control.show,
			hide: control.hide,
			takeOver: control.takeOver,
			alert,
			initialFocus: () => {
				const { press, popup: layer, contentProps, rules } = popup.internal;
				return press.initialFocus(layer.element(), contentProps().initialFocus, rules?.preferredFocus);
			},
			closePress,
			shortcutPress,
			shortcutOf: (el) => shortcutOf(context, "trigger", el, { beside: true }),
			backdropElement: () => element("backdrop")
		})
	};
}
var dialogApi = dialogApiBody;
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/components/dialog/dialog-parts.js
function dialogSlots(slot, { name }) {
	const trigger = popupTrigger(slot);
	return {
		trigger: slot({
			props: {
				id: "id",
				disabled: "boolean",
				focusableWhenDisabled: "boolean",
				payload: "value",
				shortcut: "string"
			},
			state: trigger.state,
			attrs: (state, part) => ({
				...trigger.attrs(state, part),
				...state.modal === true && { "aria-expanded": void 0 },
				"aria-keyshortcuts": part.props.shortcut ? ariaKeyshortcuts(part.props.shortcut, state.apple) : void 0
			}),
			on: trigger.on,
			press: trigger.press,
			bind(el, part) {
				const { key, store, api } = part;
				const unbind = trigger.bind(el, part);
				adoptPlatform(store);
				const offShortcut = bindPartShortcut(() => part.props.shortcut, (event) => api.internal.shortcutPress(key, event), { layer: el }, (listener) => onProps(part, listener));
				return () => {
					offShortcut();
					unbind?.();
				};
			}
		}),
		backdrop: slot({
			state: (state) => ({
				open: state.open,
				nested: state.nested,
				nestedOpen: state.stack > 0
			}),
			present: (state, { api }) => state.mounted || !!api.internal.contentProps().keepMounted,
			role: "presentation",
			attrs: (state) => ({
				hidden: state.mounted ? void 0 : "",
				...openAttrs(state.open),
				"data-nested": state.nested ? "" : void 0,
				"data-nested-open": state.stack > 0 ? "" : void 0
			}),
			bind(el, { api }) {
				api.internal.preset.resetStyles?.bind(el);
				return api.internal.popup.backdrop(el);
			}
		}),
		content: slot({
			props: {
				container: "value",
				initialFocus: "string",
				finalFocus: "string",
				keepMounted: "boolean",
				inline: "boolean"
			},
			connect: registerPopupElement,
			role: (state, { api }) => api.internal.role,
			roles: ["dialog", "alertdialog"],
			state: (state) => ({
				open: state.open,
				modal: state.modal,
				nested: state.nested,
				nestedOpen: state.stack > 0,
				stack: state.stack,
				payload: state.payload,
				pending: state.pending !== null,
				presentation: state.presentation
			}),
			present: (state, { props }) => state.mounted || !!props.keepMounted,
			attrs: (state, { id, api }) => ({
				...popupContentAttrs(state, id),
				...api.internal.triggerName?.contentAttrs(state, id),
				"aria-describedby": state.described ? `${id}-description` : void 0,
				"data-nested": state.nested ? "" : void 0,
				"data-nested-open": state.stack > 0 ? "" : void 0,
				"data-presentation": api.internal.presentation && state.presentation
			}),
			on: { keydown(event, { api, el }) {
				if (ownsEvent(el, event, ownContent)) api.internal.popup.keydown(event);
			} },
			bind(el, { api, store, id, key }) {
				const stack = () => el.style.setProperty("--dialog-stack", String(store.get().stack));
				stack();
				const offStack = store.subscribe(stack);
				const unbind = bindPopupContent(el, api.internal, key);
				settleFlag(store, "titled");
				const offKeyboard = store.get().presentation === "sheet" ? void 0 : trackKeyboard(el);
				return () => {
					offStack();
					offKeyboard?.();
					unbind();
					el.style.removeProperty("--dialog-stack");
				};
			}
		}),
		title: popupTitle(slot),
		description: popupDescription(slot),
		close: slot({
			props: {
				id: "id",
				value: "string",
				action: "action"
			},
			state: (state, { key }) => ({
				pending: state.pending === key,
				error: state.errors[key]
			}),
			attrs: (state, { key }) => {
				const blocked = state.pending !== null && state.pending !== key;
				return {
					type: "button",
					"data-pending": state.pending === key ? "" : void 0,
					"aria-busy": state.pending === key ? "true" : void 0,
					"aria-disabled": state.pending !== null ? "true" : void 0,
					"data-disabled": blocked ? "" : void 0
				};
			},
			press: ({ api, key, props }, event) => api.internal.closePress(key, props, event)
		}),
		shortcut: shortcutSlot(slot, (_state, api, el) => el && api.internal.shortcutOf(el))
	};
}
//#endregion
export { dialogApi as n, ownContent as r, dialogSlots as t };

//# sourceMappingURL=dialog-parts-DimUN63C.js.map