import { s as createController, t as definePrimitive } from "./primitive-JJVGzFyN.js";
import { b as select } from "./part-hGjkjwsP.js";
import { a as inputSource, n as createChange } from "./input-source-D3YsUL8V.js";
import { l as isApple } from "./platform-FRsfSue4.js";
import { D as writeValue, E as watchValue, S as watchFieldsets } from "./form-Bamgn5O7.js";
import { a as textFields, i as textFieldApi, n as initialText, r as syncText, t as focusFromSurroundings } from "./text-field-DXUyJYNg.js";
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/components/input/input.js
function createInputController() {
	return createController();
}
function textState(state, props) {
	return {
		filled: state.filled,
		disabled: !!props.disabled,
		readOnly: !!props.readOnly,
		required: !!props.required
	};
}
function textAttrs(state, props) {
	return {
		"data-filled": state.filled ? "" : void 0,
		"data-disabled": props.disabled ? "" : void 0,
		"data-readonly": props.readOnly ? "" : void 0,
		"data-required": props.required ? "" : void 0
	};
}
var input = /* @__PURE__ */ definePrimitive({
	name: "input",
	options: {
		value: "string",
		defaultValue: "string",
		onValueChange: "callback",
		controller: "value"
	},
	state: (options) => initialText(options),
	live: ["value"],
	sync: syncText,
	api: (context) => textFieldApi(context, createChange(context), "root"),
	slots: (slot) => ({ root: slot({
		props: {
			disabled: "boolean",
			readOnly: "boolean",
			required: "boolean"
		},
		state: (state, { props }) => textState(state, props),
		attrs: (state, { props }) => textAttrs(state, props),
		bind: (el, { api }) => api.internal.bind(el)
	}) }),
	agent: { actions: ["setValue", "clear"] }
});
function fitContent(el) {
	if (typeof CSS !== "undefined" && CSS.supports("field-sizing", "content")) {
		el.style.setProperty("field-sizing", "content");
		return () => el.style.removeProperty("field-sizing");
	}
	let width = -1;
	const fit = () => {
		el.style.height = "auto";
		const borders = el.offsetHeight - el.clientHeight;
		el.style.height = `${el.scrollHeight + borders}px`;
	};
	fit();
	const unwatch = watchValue(el, fit);
	const observer = typeof ResizeObserver === "undefined" ? void 0 : new ResizeObserver(([entry]) => {
		if (entry.contentRect.width === width) return;
		width = entry.contentRect.width;
		fit();
	});
	observer?.observe(el);
	return () => {
		unwatch();
		observer?.disconnect();
		el.style.removeProperty("height");
	};
}
var textarea = /* @__PURE__ */ definePrimitive({
	name: "textarea",
	options: {
		value: "string",
		defaultValue: "string",
		onValueChange: "callback",
		controller: "value",
		autoResize: "boolean",
		onSubmit: "callback",
		submitShortcut: "string"
	},
	state: (options) => ({
		...initialText(options),
		autoResize: !!options.autoResize
	}),
	live: ["value"],
	sync: (options) => ({
		...syncText(options),
		autoResize: !!options.autoResize
	}),
	api: (context) => {
		const field = textFieldApi(context, createChange(context), "root");
		const { options, store, element } = context;
		function submitKey(event) {
			const shortcut = options().submitShortcut;
			if (!shortcut || event.key !== "Enter") return;
			const mod = isApple() ? event.metaKey : event.ctrlKey;
			if (!(shortcut === "enter" ? !event.shiftKey && !mod && !event.altKey : mod && !event.shiftKey)) return;
			const { onSubmit } = options();
			const form = element("root")?.form;
			if (!onSubmit && !form) return;
			event.preventDefault();
			if (onSubmit) onSubmit(store.get().value, { event });
			else form?.requestSubmit();
		}
		return {
			...field,
			internal: {
				...field.internal,
				submitKey
			}
		};
	},
	slots: (slot) => ({ root: slot({
		props: {
			disabled: "boolean",
			readOnly: "boolean",
			required: "boolean"
		},
		state: (state, { props }) => textState(state, props),
		attrs: (state, { props }) => textAttrs(state, props),
		on: { keydown: (event, { api }) => api.internal.submitKey(event) },
		bind: (el, { api, store }) => {
			const unbind = api.internal.bind(el);
			let unfit;
			const follow = () => {
				const { autoResize } = store.get();
				if (autoResize && !unfit) unfit = fitContent(el);
				else if (!autoResize && unfit) {
					unfit();
					unfit = void 0;
				}
			};
			follow();
			const unfollow = select(store, "autoResize", true, follow);
			return () => {
				unbind();
				unfollow();
				unfit?.();
			};
		}
	}) }),
	agent: { actions: ["setValue", "clear"] }
});
var fieldSelector = "input:not([type=\"hidden\"]), textarea";
function groupAttrs(state) {
	return {
		"data-filled": state.filled ? "" : void 0,
		"data-disabled": state.disabled ? "" : void 0,
		"data-readonly": state.readOnly ? "" : void 0
	};
}
var inputGroup = /* @__PURE__ */ definePrimitive({
	name: "input",
	state: (_options) => ({
		filled: false,
		disabled: false,
		readOnly: false
	}),
	api: ({ store, element }) => {
		inputSource();
		const control = () => element("group")?.querySelector(fieldSelector) ?? void 0;
		return {
			control,
			clear(event) {
				const el = control();
				if (!el || store.get().disabled || store.get().readOnly) return;
				const field = textFields.get(el);
				if (field) field.internal.clearPress(event);
				else writeValue(el, "", { asUser: true });
				el.focus();
			},
			internal: { update: (state) => store.set(state) }
		};
	},
	slots: (slot) => ({
		group: slot({
			state: (state) => state,
			attrs: (state) => groupAttrs(state),
			press: ({ api, el }, event) => focusFromSurroundings(event, el, api.control()),
			bind: (el, { store, api }) => {
				let field;
				let fieldsetDisabled = false;
				let cleanups = [];
				let active = true;
				const update = () => {
					if (!field) return;
					store.set({
						filled: field.value !== "",
						disabled: field.disabled || fieldsetDisabled,
						readOnly: field.readOnly
					});
				};
				const find = () => {
					if (!active) return;
					const next = api.control();
					if (next === field) return;
					cleanups.forEach((cleanup) => cleanup());
					cleanups = [];
					field = next;
					if (!field) return;
					const observer = new MutationObserver(update);
					observer.observe(field, { attributeFilter: ["disabled", "readonly"] });
					cleanups = [
						watchValue(field, update),
						watchFieldsets(field, (disabled) => {
							fieldsetDisabled = disabled;
							update();
						}),
						() => observer.disconnect()
					];
					update();
				};
				queueMicrotask(find);
				const children = new MutationObserver(find);
				children.observe(el, {
					childList: true,
					subtree: true
				});
				return () => {
					active = false;
					children.disconnect();
					cleanups.forEach((cleanup) => cleanup());
				};
			}
		}),
		clear: slot({
			present: (state) => state.filled && !state.disabled && !state.readOnly,
			state: (state) => state,
			attrs: (state) => ({
				type: "button",
				...groupAttrs(state)
			}),
			press: ({ api }, event) => api.clear(event)
		})
	}),
	agent: { shown: () => false }
});
//#endregion
//#region node_modules/.pnpm/@ui-sdk+react@0.1.0-beta.17_@types+react@19.3.0_@ui-sdk+core@0.1.0-beta.17_react-dom@19.2.3_react@19.2.3__react@19.2.3/node_modules/@ui-sdk/react/dist/text-control.js
var ignore = () => {};
function controlProps(props, field) {
	return {
		disabled: props.disabled || field?.disabled,
		readOnly: props.readOnly,
		required: props.required
	};
}
function elementProps(props, field, value, defaultValue) {
	return {
		name: field?.name,
		...props,
		value,
		defaultValue,
		onChange: props.onChange ?? (value === void 0 ? void 0 : ignore)
	};
}
//#endregion
export { inputGroup as a, input as i, elementProps as n, textarea as o, createInputController as r, controlProps as t };

//# sourceMappingURL=text-control-BziNLoL6.js.map