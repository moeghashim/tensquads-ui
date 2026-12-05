import { r as __toESM } from "./chunk-BoAXSpZd.js";
import { t as require_react } from "./react.js";
import { t as require_jsx_runtime } from "./jsx-runtime-BvRwSEMA.js";
import { c as isControllerAttached, t as definePrimitive } from "./primitive-JJVGzFyN.js";
import { c as initialApple } from "./platform-FRsfSue4.js";
import { t as createPopupController } from "./popup-CnUmCOqH.js";
import { t as overlays } from "./overlays-DbscLU75.js";
import { r as renderElement } from "./render-element-8ndEyFLT.js";
import { d as useNearest, f as usePart, n as createParts, p as usePrimitive, t as HandleScope, u as useHandle } from "./use-primitive-ByaYthYR.js";
import { n as dialogApi, t as dialogSlots } from "./dialog-parts-DimUN63C.js";
import { t as useControllerEntry } from "./controller-target-CkxnO51W.js";
import { c as usePopupContainer, i as renderPopup, s as useOwnContainer, t as Connected } from "./popup-B9--O7Gu.js";
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/components/dialog/dialog-primitive.js
function defineDialog(name, alert, options, extension) {
	return definePrimitive({
		name,
		options: {
			container: "value",
			open: "boolean",
			defaultOpen: "boolean",
			onOpenChangeComplete: "callback",
			dismissible: "boolean",
			onDismissAttempt: "callback",
			persistentElements: "list",
			pendingAnnouncement: "string",
			...options
		},
		state: (options2) => ({
			open: options2.defaultOpen ?? false,
			mounted: options2.open ?? options2.defaultOpen ?? false,
			titled: null,
			described: false,
			trigger: null,
			payload: void 0,
			modal: true,
			nested: false,
			stack: 0,
			pending: null,
			errors: {},
			apple: initialApple(),
			presentation: "dialog"
		}),
		sync: (options2) => ({
			...options2.open !== void 0 && { open: options2.open },
			modal: alert ? true : options2.modal ?? true
		}),
		api: (context) => dialogApi(context, alert, extension?.rules(context.store, context.options)),
		slots: (slot) => ({
			...dialogSlots(slot, { name }),
			...extension?.slots(slot)
		}),
		agent: { actions: ["setOpen"] }
	});
}
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/components/dialog/alert-dialog.js
function createAlertDialogController() {
	return createPopupController();
}
function createConfirm({ overlays: overlays$1 = overlays } = {}) {
	const controller = createAlertDialogController();
	let previous = Promise.resolve();
	let unanswered = 0;
	let hosted = false;
	const own = () => isControllerAttached(controller) && !hosted;
	const ask = (payload) => new Promise((resolve) => {
		let opened = false;
		const id = overlays$1.mount("confirm", {
			controller,
			payload,
			open: () => {
				if (opened) return;
				opened = true;
				controller.open({ payload }).then(({ returnValue }) => resolve(returnValue === "confirm"));
			},
			done: () => {
				hosted = false;
				overlays$1.unmount(id);
				if (!opened) resolve(false);
			}
		});
		hosted = true;
	});
	const answer = (payload) => own() ? controller.open({ payload }).then(({ returnValue }) => returnValue === "confirm") : ask(payload);
	const confirm2 = (payload) => {
		const asked = !unanswered && own() ? answer(payload) : previous.then(() => answer(payload));
		unanswered++;
		asked.then(() => unanswered--);
		previous = asked;
		return asked;
	};
	return Object.assign(confirm2, { controller });
}
var confirm = /* @__PURE__ */ createConfirm();
var alertDialog = /* @__PURE__ */ defineDialog("alert-dialog", true, {
	onOpenChange: "callback",
	onPayloadChange: "callback",
	controller: "value"
});
//#endregion
//#region node_modules/.pnpm/@ui-sdk+react@0.1.0-beta.17_@types+react@19.3.0_@ui-sdk+core@0.1.0-beta.17_react-dom@19.2.3_react@19.2.3__react@19.2.3/node_modules/@ui-sdk/react/dist/dialog-parts.js
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var TriggerContext = import_react.createContext(null);
var text = (state) => state.text;
function dialogParts(primitive, name, viewport) {
	const parts = createParts(primitive, {
		title: "h2",
		description: "p",
		close: "button",
		trigger: "button"
	});
	const ContainerContext = import_react.createContext(void 0);
	function Root({ children, container, ...options }) {
		const handle = usePrimitive(primitive, options);
		useControllerEntry(options.controller, handle);
		return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HandleScope, {
			handle,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ContainerContext.Provider, {
				value: container,
				children
			})
		});
	}
	function Trigger({ controller, ...props }) {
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
				primitive,
				controller,
				fallback: unconnected,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(parts.Trigger, { ...props })
			})
		});
	}
	function Backdrop(props) {
		const target = usePopupContainer(import_react.useContext(ContainerContext));
		const element = usePart(primitive, "backdrop", {}, props);
		return element && renderPopup(element, target);
	}
	function Content({ initialFocus, finalFocus, keepMounted, inline, container, render, ...props }) {
		const handle = useHandle(primitive);
		const target = usePopupContainer(useOwnContainer(container, ContainerContext));
		const partProps = {
			...props,
			render: viewport ? viewport(handle, render) : render
		};
		const element = usePart(handle, "content", {
			initialFocus,
			finalFocus,
			keepMounted,
			inline
		}, partProps);
		return element && (inline ? element : renderPopup(element, target));
	}
	function Shortcut(props) {
		const trigger = import_react.useContext(TriggerContext);
		if (useNearest(primitive)) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShortcutPart, {
			inherited: trigger?.shortcut,
			...props
		});
		if (trigger) return null;
		throw new Error(`${name} parts must be used inside <${name}>.`);
	}
	function ShortcutPart({ inherited, shortcut, children = text, ...props }) {
		return usePart(primitive, "shortcut", { shortcut: shortcut ?? inherited }, {
			...props,
			children
		}, "span");
	}
	return {
		Root,
		Trigger,
		Backdrop,
		Content,
		Title: parts.Title,
		Description: parts.Description,
		Close: parts.Close,
		Shortcut
	};
}
//#endregion
export { createConfirm as a, createAlertDialogController as i, alertDialog as n, defineDialog as o, confirm as r, dialogParts as t };

//# sourceMappingURL=dialog-parts-D8CWZIiV.js.map