"use client";
import "./jsx-runtime-BvRwSEMA.js";
import { t as definePrimitive } from "./primitive-JJVGzFyN.js";
import { E as sameValue } from "./part-hGjkjwsP.js";
import { a as inputSource } from "./input-source-D3YsUL8V.js";
import { n as log } from "./change-zA2AoK4W.js";
import { i as runAction, t as announcePending } from "./action-BK1QcUXY.js";
import { C as watchFormDisabled, p as isDisabled } from "./form-Bamgn5O7.js";
import { a as buttonRole, i as buttonKeyup, n as buttonElementAttrs, r as buttonKeydown, t as buttonElement } from "./button-B5RCHwbx.js";
import { r as renderElement } from "./render-element-8ndEyFLT.js";
import { f as usePart, p as usePrimitive } from "./use-primitive-ByaYthYR.js";
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/components/button/button.js
function buttonApiBody(context) {
	const { store, options } = context;
	const changeSource = inputSource();
	const write = (key, value, source) => {
		if (sameValue(store.get()[key], value)) return;
		store.set({ [key]: value });
		log(context, key, value, {
			reason: "action",
			source
		});
	};
	announcePending(context, () => store.get().pending);
	return { internal: { press(event, action = (details) => options().action?.(event, details)) {
		const state = store.get();
		if (isDisabled(state) || state.pending) return event?.preventDefault();
		const source = changeSource("action", event);
		write("error", void 0, source);
		runAction(action, source, {
			pending: (pending) => write("pending", pending, source),
			done: () => {},
			failed: (error) => write("error", error, source)
		});
	} } };
}
var buttonApi = buttonApiBody;
var button = /* @__PURE__ */ definePrimitive({
	name: "button",
	options: {
		disabled: "boolean",
		focusableWhenDisabled: "boolean",
		type: "string",
		pendingAnnouncement: "string",
		action: "action"
	},
	state: (options) => ({
		disabled: !!options.disabled,
		formDisabled: false,
		focusableWhenDisabled: !!options.focusableWhenDisabled,
		type: options.type ?? "button",
		element: "unknown",
		pending: false,
		error: void 0
	}),
	sync: (options) => ({
		disabled: !!options.disabled,
		focusableWhenDisabled: !!options.focusableWhenDisabled,
		type: options.type ?? "button"
	}),
	api: (context) => buttonApi(context),
	slots: (slot) => ({ root: slot({
		...buttonRole((state) => state.element),
		focus: "tab-stop",
		state: (state) => ({
			disabled: isDisabled(state),
			pending: state.pending,
			error: state.error
		}),
		attrs: (state) => ({
			...buttonElementAttrs(state.element, {
				type: state.type,
				disabled: isDisabled(state),
				focusable: state.focusableWhenDisabled
			}),
			...state.pending && !isDisabled(state) && { "aria-disabled": "true" },
			"aria-busy": state.pending ? "true" : void 0,
			"data-disabled": isDisabled(state) ? "" : void 0,
			"data-pending": state.pending ? "" : void 0
		}),
		press: ({ api }, event) => api.internal.press(event),
		on: {
			keydown: (event, { el }) => buttonKeydown(event, el),
			keyup: (event, { el }) => buttonKeyup(event, el)
		},
		bind(el, { store }) {
			store.set({ element: buttonElement(el) });
			return watchFormDisabled(el, store);
		}
	}) })
});
//#endregion
//#region node_modules/.pnpm/@ui-sdk+react@0.1.0-beta.17_@types+react@19.3.0_@ui-sdk+core@0.1.0-beta.17_react-dom@19.2.3_react@19.2.3__react@19.2.3/node_modules/@ui-sdk/react/dist/button.js
function Button({ disabled, focusableWhenDisabled, type, pendingAnnouncement, debug, onClick, render, ...props }) {
	const button$1 = usePrimitive(button, {
		disabled,
		focusableWhenDisabled,
		type,
		pendingAnnouncement,
		debug
	});
	const press = (event) => {
		button$1.api.internal.press(event.nativeEvent, (details) => onClick?.(event, details));
		if (event.nativeEvent.defaultPrevented && !event.isDefaultPrevented()) event.preventDefault();
	};
	return usePart(button$1, "root", {}, {
		...props,
		render: (root, state) => renderElement("button", {
			...root,
			onClick: press
		}, render, state)
	}, "button");
}
//#endregion
export { Button };

//# sourceMappingURL=@ui-sdk_react_button.js.map