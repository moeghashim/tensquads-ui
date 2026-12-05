"use client";
import { r as __toESM } from "./chunk-BoAXSpZd.js";
import { t as require_react } from "./react.js";
import { t as require_jsx_runtime } from "./jsx-runtime-BvRwSEMA.js";
import { a as deriveFromOptions, s as createController, t as definePrimitive } from "./primitive-JJVGzFyN.js";
import "./part-hGjkjwsP.js";
import { n as createChange } from "./input-source-D3YsUL8V.js";
import { n as inOrder } from "./collection-H8lk_zh3.js";
import { n as documentOrder } from "./order-BnqfyhtZ.js";
import { n as animateOut, t as animateIn } from "./presence-FZc5ckqM.js";
import { r as live } from "./live-xs5RnzQz.js";
import { T as keepsValueOnReset, d as hiddenInputStyle, n as bindHiddenInput, p as isDisabled, r as bindInternals, u as formInternals, x as valueMissingMessage } from "./form-Bamgn5O7.js";
import { f as usePart, n as createParts, o as reading, p as usePrimitive } from "./use-primitive-ByaYthYR.js";
import { i as useFieldControl, n as controlRender } from "./field-context-D3Lk3APG.js";
import { a as toggleDataAttrs, i as toggleControl, n as switchState, o as toggleSlots, r as syncToggle, s as toggleState, t as checkedAttribute } from "./toggle-control-CjvqY3mW.js";
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/components/checkbox/checkbox-group.js
function groupChecked(selected, all) {
	const count = all.filter((value) => selected.includes(value)).length;
	if (count === 0) return false;
	return count === all.length ? true : "indeterminate";
}
function createCheckboxGroupController() {
	return createController();
}
var same = (a, b) => a.length === b.length && a.every((value, index) => value === b[index]);
var submitted = (state) => state.enabled.filter((value) => state.value.includes(value));
function checkboxGroupApiBody(context) {
	const { id, store, element } = context;
	const change = createChange(context);
	const children = /* @__PURE__ */ new Map();
	const disabled = () => isDisabled(store.get());
	const all = () => store.get().allValues ?? store.get().children;
	function firstEnabled() {
		for (const value of store.get().children) {
			const child = children.get(value);
			if (child?.el.isConnected && !child.disabled()) return child.el;
		}
	}
	function setValue(value, details) {
		if (same(value, store.get().value)) return true;
		return change("value", inOrder(value, all()), details);
	}
	function refreshChildren() {
		const ordered = [...children.entries()].filter(([, child]) => child.el.isConnected).sort(([, a], [, b]) => documentOrder(a.el, b.el)).map(([value]) => value);
		const enabled = ordered.filter((value) => !children.get(value).disabled());
		const ids = ordered.map((value) => children.get(value).el.id).join(" ");
		const state = store.get();
		store.set({
			...same(ordered, state.children) ? {} : { children: ordered },
			...same(enabled, state.enabled) ? {} : { enabled },
			ids
		});
	}
	return {
		id,
		getValue: () => store.get().value,
		setValue: (value, { reason = "imperative", event } = {}) => !disabled() && setValue(value, {
			reason,
			event
		}),
		focus: () => firstEnabled()?.focus(),
		name: () => store.get().name,
		form: () => store.get().form,
		disabled,
		readOnly: () => store.get().readOnly,
		checked: (value) => store.get().value.includes(value),
		parentChecked: () => groupChecked(store.get().value, all()),
		setChild(value, checked, details) {
			if (disabled()) return false;
			const current = store.get().value;
			return setValue(checked ? [...current.filter((item) => item !== value), value] : current.filter((item) => item !== value), details);
		},
		allEnabledChecked() {
			const current = store.get().value;
			return all().every((value) => children.get(value)?.disabled() || current.includes(value));
		},
		formOwner: () => formInternals(element("group"))?.form ?? element("group-input")?.form ?? null,
		setAll(checked, details) {
			if (disabled()) return false;
			const locked = (value) => children.get(value)?.disabled() ?? false;
			const current = store.get().value;
			return setValue(checked ? [.../* @__PURE__ */ new Set([...current, ...all().filter((value) => !locked(value))])] : current.filter((value) => locked(value)), details);
		},
		childIds: () => store.get().ids,
		register(value, el, isDisabled2) {
			if (!el.id) el.id = `${id}-${value.replace(/[\s%]/g, encodeURIComponent)}`;
			children.set(value, {
				el,
				disabled: isDisabled2
			});
			queueMicrotask(refreshChildren);
			return () => {
				if (children.get(value)?.el === el) children.delete(value);
				queueMicrotask(refreshChildren);
			};
		},
		subscribe: store.subscribe,
		internal: {
			reset() {
				const { value, defaultValue } = context.options();
				if (keepsValueOnReset(value, defaultValue)) return;
				change("value", store.get().initial, { reason: "reset" });
			},
			restore(saved) {
				setValue(saved ? saved.split("\n") : [], { reason: "restore" });
			},
			setFormDisabled(formDisabled) {
				store.set({ formDisabled });
			},
			refreshChildren: () => queueMicrotask(refreshChildren),
			anchor: firstEnabled
		}
	};
}
var checkboxGroup = /* @__PURE__ */ definePrimitive({
	name: "checkbox",
	label: "checkbox-group",
	options: {
		value: "list",
		defaultValue: "list",
		onValueChange: "callback",
		allValues: "list",
		disabled: "boolean",
		readOnly: "boolean",
		required: "boolean",
		name: "string",
		form: "string",
		controller: "value"
	},
	state: (options) => {
		const value = options.value ?? options.defaultValue ?? [];
		return {
			value,
			initial: value,
			allValues: options.allValues,
			disabled: !!options.disabled,
			readOnly: !!options.readOnly,
			required: !!options.required,
			name: options.name,
			form: options.form,
			formDisabled: false,
			children: [],
			enabled: [],
			ids: ""
		};
	},
	sync: (options) => ({
		allValues: options.allValues,
		disabled: !!options.disabled,
		readOnly: !!options.readOnly,
		required: !!options.required,
		name: options.name,
		form: options.form,
		...options.defaultValue === void 0 ? {} : { initial: options.defaultValue },
		...options.value === void 0 ? {} : { value: options.value }
	}),
	live: ["ids"],
	api: checkboxGroupApiBody,
	slots: (slot) => ({
		group: slot({
			role: "group",
			state: (state) => ({
				value: state.value,
				disabled: isDisabled(state),
				readOnly: state.readOnly,
				required: state.required
			}),
			attrs: (state) => ({
				"aria-disabled": isDisabled(state) ? "true" : void 0,
				"data-disabled": isDisabled(state) ? "" : void 0,
				"data-readonly": state.readOnly ? "" : void 0,
				"data-required": state.required ? "" : void 0
			}),
			bind: (el, { api, store }) => bindInternals(el, {
				value: () => submitted(store.get()),
				name: () => store.get().name,
				state: () => store.get().value.join("\n"),
				restore: api.internal.restore,
				valueMissing: () => store.get().required && submitted(store.get()).length === 0,
				message: () => valueMissingMessage("checkbox"),
				anchor: api.internal.anchor,
				focus: api.focus,
				reset: api.internal.reset,
				disabled: api.internal.setFormDisabled,
				subscribe: store.subscribe
			})
		}),
		"group-input": slot({
			attrs: (state) => ({
				type: "checkbox",
				form: state.form,
				checked: state.initial.length ? "" : void 0,
				required: state.required ? "" : void 0,
				disabled: state.disabled ? "" : void 0,
				"aria-hidden": "true",
				tabindex: "-1",
				style: hiddenInputStyle
			}),
			bind: (el, { api, store }) => bindHiddenInput(el, {
				checked: () => submitted(store.get()).length > 0,
				subscribe: store.subscribe,
				focus: api.focus,
				reset: api.internal.reset,
				disabled: api.internal.setFormDisabled
			})
		})
	}),
	agent: { actions: ["setValue", "setAll"] }
});
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/components/checkbox/checkbox.js
function createCheckboxController() {
	return createController();
}
function fromGroup(options) {
	const group = options.group?.();
	if (!group) return;
	const parent = !!options.parent;
	return {
		checked: parent ? group.parentChecked() : group.checked(options.value ?? "on"),
		name: parent ? void 0 : options.name ?? group.name(),
		disabled: !!options.disabled || group.disabled(),
		readOnly: !!options.readOnly || group.readOnly(),
		form: options.form ?? group.form()
	};
}
function checkboxSync(options) {
	const group = fromGroup(options);
	if (!group) return syncToggle(options);
	return {
		...group,
		required: !!options.required,
		value: options.value ?? "on"
	};
}
function checkboxApiBody(context) {
	const { store, element, options } = context;
	const change = createChange(context);
	const group = () => options().group?.();
	const isParent = () => !!options().parent;
	const control = toggleControl(context, change, {
		owner: group,
		write(owner, checked, details) {
			const { reason, event } = details;
			const forGroup = {
				reason: reason === "press" ? "item-press" : reason,
				event
			};
			if (!(isParent() ? owner.setAll(checked === true && !owner.allEnabledChecked(), forGroup) : owner.setChild(store.get().value, checked === true, forGroup))) return false;
			change("checked", isParent() ? owner.parentChecked() : owner.checked(store.get().value), details);
			return true;
		}
	});
	let changed = false;
	const exitingAfter = (was, checked) => checked === false && was !== false && !!element("indicator");
	deriveFromOptions(context, ["exiting"], (synced, state) => "checked" in synced && synced.checked !== state.checked ? { exiting: exitingAfter(state.checked, synced.checked) } : void 0);
	let previous = store.get().checked;
	store.subscribe(() => {
		const { checked } = store.get();
		if (checked === previous) return;
		const was = previous;
		previous = checked;
		changed = true;
		store.set({ exiting: exitingAfter(was, checked) });
	});
	return {
		...control,
		isChanged: () => changed,
		internal: {
			...control.internal,
			joinGroup(el) {
				const owner = group();
				if (!owner) return () => {};
				const follow = () => {
					const { name, disabled: disabled2, readOnly, form } = fromGroup(options());
					store.set({
						checked: isParent() ? owner.parentChecked() : owner.checked(store.get().value),
						controls: isParent() ? owner.childIds() || void 0 : void 0,
						name,
						disabled: disabled2,
						readOnly,
						form
					});
				};
				const unsubscribe = owner.subscribe(follow);
				follow();
				if (isParent()) return unsubscribe;
				const join = () => owner.register(store.get().value, el, () => isDisabled(store.get()));
				let leave = join();
				let { value } = store.get();
				let disabled = isDisabled(store.get());
				const unsubscribeSelf = store.subscribe(() => {
					const state = store.get();
					if (state.value !== value) {
						value = state.value;
						leave();
						leave = join();
					} else if (isDisabled(state) !== disabled) owner.internal.refreshChildren();
					disabled = isDisabled(state);
				});
				return () => {
					unsubscribe();
					unsubscribeSelf();
					leave();
				};
			},
			finishExit() {
				store.set({ exiting: false });
			}
		}
	};
}
var checkboxApi = checkboxApiBody;
var checkboxState = (state) => ({
	...switchState(state),
	indeterminate: state.checked === "indeterminate"
});
var checkbox = /* @__PURE__ */ definePrimitive({
	name: "checkbox",
	options: {
		checked: checkedAttribute,
		defaultChecked: checkedAttribute,
		onCheckedChange: "callback",
		disabled: "boolean",
		readOnly: "boolean",
		required: "boolean",
		name: "string",
		value: "string",
		form: "string",
		controller: "value",
		parent: "boolean",
		group: "value"
	},
	state: (options) => {
		const group = fromGroup(options);
		return {
			...toggleState(group ? {
				...options,
				...group
			} : options),
			exiting: false,
			controls: void 0
		};
	},
	controlled: ["checked"],
	live: ["controls"],
	sync: checkboxSync,
	api: checkboxApi,
	slots: (slot) => {
		const { root, input } = toggleSlots("checkbox", slot, checkboxState);
		return {
			root: slot({
				...root,
				live: live((state) => ({ "aria-controls": state.controls })),
				bind: (el, part) => {
					const leave = part.api.internal.joinGroup(el);
					const unbind = root.bind?.(el, part);
					return () => {
						unbind?.();
						leave();
					};
				}
			}),
			input,
			indicator: slot({
				props: { keepMounted: "boolean" },
				present: (state, { props }) => !!props.keepMounted || state.checked !== false || state.exiting,
				state: checkboxState,
				attrs: (state) => toggleDataAttrs(state),
				bind(el, { api, store, props }) {
					let stop;
					let shown = store.get().checked !== false;
					if (shown && api.isChanged()) stop = animateIn(el);
					const unsubscribe = store.subscribe(() => {
						const { checked, exiting } = store.get();
						el.toggleAttribute("data-checked", checked === true);
						el.toggleAttribute("data-unchecked", checked === false);
						el.toggleAttribute("data-indeterminate", checked === "indeterminate");
						if (checked !== false === shown) return;
						shown = checked !== false;
						stop?.();
						stop = void 0;
						if (shown) stop = animateIn(el);
						else if (exiting || props.keepMounted) stop = animateOut(el, () => {
							stop = void 0;
							api.internal.finishExit();
						});
					});
					return () => {
						unsubscribe();
						stop?.();
					};
				}
			})
		};
	},
	agent: { actions: ["setChecked"] }
});
//#endregion
//#region node_modules/.pnpm/@ui-sdk+react@0.1.0-beta.17_@types+react@19.3.0_@ui-sdk+core@0.1.0-beta.17_react-dom@19.2.3_react@19.2.3__react@19.2.3/node_modules/@ui-sdk/react/dist/checkbox.js
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var parts = createParts(checkbox, {
	root: "button",
	indicator: "span"
});
var CheckboxGroupContext = import_react.createContext(null);
function CheckboxInput() {
	return usePart(checkbox, "input", {}, {}, "input");
}
function GroupInput() {
	return usePart(checkboxGroup, "group-input", {}, {}, "input");
}
function Checkbox({ disabled, name, render, ...props }) {
	const group = import_react.useContext(CheckboxGroupContext);
	const field = useFieldControl();
	const fieldControl = group ? null : field;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(parts.Root, {
		...props,
		disabled: disabled || fieldControl?.disabled,
		name: name ?? fieldControl?.name,
		group: group ? reading(group, () => group.api) : void 0,
		render: controlRender(fieldControl, "button", render, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CheckboxInput, {}))
	});
}
var CheckboxIndicator = parts.Indicator;
function CheckboxGroup({ value, defaultValue, onValueChange, allValues, readOnly, disabled, required, name, form, controller, debug, render, ...props }) {
	const field = useFieldControl();
	const group = usePrimitive(checkboxGroup, {
		value,
		defaultValue,
		onValueChange,
		allValues,
		disabled: disabled || field?.disabled,
		readOnly,
		required,
		name: name ?? field?.name,
		form,
		controller,
		debug
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CheckboxGroupContext, {
		value: group,
		children: usePart(group, "group", {}, {
			...props,
			render: controlRender(field, "div", render, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GroupInput, {}))
		}, "div")
	});
}
//#endregion
export { Checkbox, CheckboxGroup, CheckboxIndicator, createCheckboxController, createCheckboxGroupController };

//# sourceMappingURL=@ui-sdk_react_checkbox.js.map