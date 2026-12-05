"use client";
import { r as __toESM } from "./chunk-BoAXSpZd.js";
import { t as require_react } from "./react.js";
import { t as require_jsx_runtime } from "./jsx-runtime-BvRwSEMA.js";
import { s as createController, t as definePrimitive } from "./primitive-JJVGzFyN.js";
import { n as on } from "./events-BafrhMsG.js";
import { n as createChange } from "./input-source-D3YsUL8V.js";
import { S as watchFieldsets, w as afterReset } from "./form-Bamgn5O7.js";
import { a as buttonRole, i as buttonKeyup, n as buttonElementAttrs, r as buttonKeydown, t as buttonElement } from "./button-B5RCHwbx.js";
import { f as usePart, n as createParts } from "./use-primitive-ByaYthYR.js";
import { a as useFieldControlId, i as useFieldControl, n as controlRender } from "./field-context-D3Lk3APG.js";
import { i as textFieldApi, n as initialText, r as syncText, t as focusFromSurroundings } from "./text-field-DXUyJYNg.js";
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/components/password-input/password-input.js
function createPasswordInputController() {
	return createController();
}
var settings = (options) => ({
	disabled: !!options.disabled,
	readOnly: !!options.readOnly,
	required: !!options.required,
	name: options.name,
	form: options.form,
	autoComplete: options.autoComplete ?? "current-password"
});
var isDisabled = (state) => state.disabled || state.formDisabled || state.controlDisabled;
function publicState(state) {
	return {
		visible: state.visible,
		capsLock: state.capsLock,
		filled: state.filled,
		disabled: isDisabled(state),
		readOnly: state.readOnly,
		required: state.required
	};
}
function dataAttrs(state) {
	return {
		"data-visible": state.visible ? "" : void 0,
		"data-capslock": state.capsLock ? "" : void 0,
		"data-filled": state.filled ? "" : void 0,
		"data-disabled": isDisabled(state) ? "" : void 0,
		"data-readonly": state.readOnly ? "" : void 0,
		"data-required": state.required ? "" : void 0
	};
}
var controlIdOf = (state, id) => state.controlId ?? `${id}-control`;
var typeOf = (visible) => visible ? "text" : "password";
function showText(el, visible) {
	const type = typeOf(visible);
	const focused = el.ownerDocument.activeElement === el;
	const { selectionStart: start, selectionEnd: end, selectionDirection: direction, value } = el;
	if (el.type !== type) el.type = type;
	if (!focused || start === null || end === null) return;
	const restore = () => {
		if (el.ownerDocument.activeElement === el && el.value === value && el.type === type) el.setSelectionRange(start, end, direction ?? void 0);
	};
	restore();
	requestAnimationFrame(restore);
}
function watchDisabled(el, onChange) {
	onChange(el.disabled);
	const observer = new MutationObserver(() => onChange(el.disabled));
	observer.observe(el, { attributeFilter: ["disabled"] });
	return () => observer.disconnect();
}
var passwordInput = /* @__PURE__ */ definePrimitive({
	name: "password-input",
	options: {
		value: "string",
		defaultValue: "string",
		onValueChange: "callback",
		visible: "boolean",
		defaultVisible: "boolean",
		onVisibleChange: "callback",
		autoComplete: "string",
		name: "string",
		form: "string",
		required: "boolean",
		disabled: "boolean",
		readOnly: "boolean",
		controller: "value",
		controlId: "string"
	},
	state: (options) => ({
		...initialText(options),
		visible: options.visible ?? options.defaultVisible ?? false,
		capsLock: false,
		formDisabled: false,
		controlDisabled: false,
		controlId: options.controlId ?? null,
		toggleElement: "unknown",
		...settings(options)
	}),
	live: ["value"],
	controlled: ["value", "visible"],
	sync: (options) => ({
		...syncText(options),
		...options.visible === void 0 ? {} : { visible: options.visible },
		...options.controlId === void 0 ? {} : { controlId: options.controlId },
		...settings(options)
	}),
	api: (context) => {
		const { store, element } = context;
		const change = createChange(context);
		const text = textFieldApi(context, change, "control");
		const control = () => element("control");
		let selection;
		function setVisible(visible, { reason = "imperative", event } = {}) {
			return change("visible", visible, {
				reason,
				event
			});
		}
		function hide(reason, event) {
			const el = control();
			if (!store.get().visible || !el) return;
			showText(el, false);
			setVisible(false, {
				reason,
				event
			});
			setTimeout(() => {
				if (el.type !== typeOf(store.get().visible)) showText(el, store.get().visible);
			});
		}
		return {
			...text,
			isVisible: () => store.get().visible,
			setVisible: (visible, { reason, event } = {}) => setVisible(visible, {
				reason,
				event
			}),
			toggleVisible: ({ reason, event } = {}) => setVisible(!store.get().visible, {
				reason,
				event
			}),
			internal: {
				...text.internal,
				control,
				togglePress(event) {
					if (isDisabled(store.get())) return;
					setVisible(!store.get().visible, {
						reason: "toggle-press",
						event
					});
					const el = control();
					if (!(!!event && event instanceof MouseEvent && event.detail > 0) || !el || el.ownerDocument.activeElement === el) return;
					el.focus({ preventScroll: true });
					if (selection) el.setSelectionRange(...selection);
				},
				capsLock(event) {
					store.set({ capsLock: !!event.getModifierState?.("CapsLock") });
				},
				blurred(el) {
					store.set({ capsLock: false });
					if (el && el.selectionStart !== null && el.selectionEnd !== null) selection = [
						el.selectionStart,
						el.selectionEnd,
						el.selectionDirection ?? "none"
					];
				},
				bindControl(el) {
					let shown = store.get().visible;
					if (el.type !== typeOf(shown)) showText(el, shown);
					const view = el.ownerDocument.defaultView;
					const onPageHide = (event) => hide("page-hide", event);
					view?.addEventListener("pagehide", onPageHide);
					const cleanups = [
						text.internal.bind(el),
						store.subscribe(() => {
							if (store.get().visible === shown) return;
							shown = store.get().visible;
							showText(el, shown);
						}),
						watchFieldsets(el, (formDisabled) => store.set({ formDisabled })),
						watchDisabled(el, (controlDisabled) => store.set({ controlDisabled })),
						on(el.ownerDocument, "submit", (event) => {
							if (event.target === el.form) hide("form-submit", event);
						}, { capture: true }),
						on(el.ownerDocument, "reset", (event) => {
							if (event.target === el.form) afterReset(event, () => hide("reset"));
						}, { capture: true }),
						() => view?.removeEventListener("pagehide", onPageHide)
					];
					return () => cleanups.forEach((cleanup) => cleanup());
				}
			}
		};
	},
	slots: (slot) => ({
		root: slot({
			state: publicState,
			attrs: dataAttrs,
			press: ({ api, el }, event) => focusFromSurroundings(event, el, api.internal.control())
		}),
		control: slot({
			props: { id: "string" },
			state: publicState,
			attrs: (state, { id, props }) => ({
				type: typeOf(state.visible),
				id: props.id ?? controlIdOf(state, id),
				name: state.name,
				form: state.form,
				autocomplete: state.autoComplete,
				autocapitalize: "off",
				autocorrect: "off",
				spellcheck: "false",
				required: state.required ? "" : void 0,
				disabled: state.disabled ? "" : void 0,
				readonly: state.readOnly ? "" : void 0,
				...dataAttrs(state)
			}),
			on: {
				keydown: (event, { api }) => api.internal.capsLock(event),
				keyup: (event, { api }) => api.internal.capsLock(event),
				mousedown: (event, { api }) => api.internal.capsLock(event),
				focusout: (event, { api }) => api.internal.blurred(event.target)
			},
			bind: (el, { api }) => api.internal.bindControl(el)
		}),
		toggle: slot({
			...buttonRole((state) => state.toggleElement),
			focus: "tab-stop",
			state: publicState,
			attrs: (state, { id }) => ({
				...buttonElementAttrs(state.toggleElement, {
					type: "button",
					disabled: isDisabled(state),
					focusable: false
				}),
				"aria-pressed": String(state.visible),
				"aria-controls": controlIdOf(state, id),
				...dataAttrs(state)
			}),
			on: {
				mousedown: (event) => {
					if (event.button === 0) event.preventDefault();
				},
				keydown: (event, { el }) => buttonKeydown(event, el),
				keyup: (event, { el }) => buttonKeyup(event, el)
			},
			press: ({ api }, event) => api.internal.togglePress(event),
			bind: (el, { store }) => {
				store.set({ toggleElement: buttonElement(el) });
			}
		})
	}),
	agent: {
		actions: [
			"setValue",
			"clear",
			"setVisible",
			"toggleVisible"
		],
		secret: true
	}
});
//#endregion
//#region node_modules/.pnpm/@ui-sdk+react@0.1.0-beta.17_@types+react@19.3.0_@ui-sdk+core@0.1.0-beta.17_react-dom@19.2.3_react@19.2.3__react@19.2.3/node_modules/@ui-sdk/react/dist/password-input.js
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var parts = createParts(passwordInput, {
	root: "div",
	toggle: "button"
});
var ControlContext = import_react.createContext({ field: null });
var ignore = () => {};
function PasswordInput({ value, defaultValue, name, disabled, ...props }) {
	const field = useFieldControl();
	const controlId = useFieldControlId();
	const control = import_react.useMemo(() => ({
		field,
		value,
		defaultValue
	}), [
		field,
		value,
		defaultValue
	]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ControlContext.Provider, {
		value: control,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(parts.Root, {
			...props,
			value,
			defaultValue,
			name: name ?? field?.name,
			disabled: disabled || field?.disabled,
			controlId
		})
	});
}
function PasswordInputControl({ id, render, ...props }) {
	const { field, value, defaultValue } = import_react.useContext(ControlContext);
	const element = {
		...props,
		value,
		defaultValue,
		onChange: props.onChange ?? (value === void 0 ? void 0 : ignore),
		render: controlRender(field, "input", render)
	};
	return usePart(passwordInput, "control", { id }, element, "input");
}
var PasswordInputToggle = parts.Toggle;
//#endregion
export { PasswordInput, PasswordInputControl, PasswordInputToggle, createPasswordInputController };

//# sourceMappingURL=@ui-sdk_react_password-input.js.map