import { a as deriveFromOptions } from "./primitive-JJVGzFyN.js";
import { x as selects } from "./part-hGjkjwsP.js";
import { n as createChange } from "./input-source-D3YsUL8V.js";
import { a as radioStep, r as moveIndex } from "./collection-H8lk_zh3.js";
import { t as createRovingFocus } from "./roving-focus-BLQv0d_r.js";
import { t as elements } from "./elements-CcYtK3K_.js";
import { T as keepsValueOnReset, c as dispatchChange, d as hiddenInputStyle, g as nameFromLabels, n as bindHiddenInput, p as isDisabled, r as bindInternals, u as formInternals, x as valueMissingMessage, y as submitImplicitly } from "./form-Bamgn5O7.js";
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/components/radio/radio-api.js
function radioGroupState(options, extra = {}) {
	const value = options.value !== void 0 ? options.value : options.defaultValue ?? null;
	return {
		value,
		initial: value,
		disabled: !!options.disabled,
		readOnly: !!options.readOnly,
		required: !!options.required,
		name: options.name,
		form: options.form,
		formDisabled: false,
		stop: null,
		exiting: [],
		...extra
	};
}
function syncRadioGroup(options) {
	return {
		disabled: !!options.disabled,
		readOnly: !!options.readOnly,
		required: !!options.required,
		name: options.name,
		form: options.form,
		...options.defaultValue === void 0 ? {} : { initial: options.defaultValue },
		...options.value === void 0 ? {} : { value: options.value }
	};
}
var isNativeButton = (el) => el instanceof HTMLButtonElement;
function radioGroupApiBody(context, slots = {
	group: "group",
	item: "root"
}) {
	const { id, store, options, element, props } = context;
	const change = createChange(context);
	let changed = false;
	const enabled = (item) => !item.props?.disabled && !isDisabled(store.get());
	const roving = createRovingFocus(context, {
		slot: slots.item,
		key: "stop",
		remember: false,
		disabled: (item) => !enabled(item),
		focusable: enabled,
		preferred: (item) => store.get().value === item.key,
		claims: (state, item) => (state.value ?? item.key) === item.key,
		move(event, { from, items, rtl }) {
			if (event.shiftKey) return;
			const step = radioStep(event.key, rtl);
			if (step === void 0) return;
			return items[moveIndex(items.indexOf(from), step, items.length, options().loop ?? true)].key;
		}
	});
	const exitingAfter = (from, value, exiting) => [...exiting.filter((key) => key !== value), ...from !== null && hasIndicator(from) && !exiting.includes(from) ? [from] : []];
	deriveFromOptions(context, ["exiting", "stop"], (synced, state) => {
		if (!("value" in synced) || synced.value === state.value) return;
		const value = synced.value ?? null;
		const stop = roving.stopFor((item) => item.key === value);
		return {
			exiting: exitingAfter(state.value, value, state.exiting),
			...stop !== void 0 && { stop }
		};
	});
	let previous = store.get().value;
	store.subscribe(() => {
		const { value, exiting } = store.get();
		if (value === previous) return;
		const from = previous;
		previous = value;
		changed = true;
		store.set({ exiting: exitingAfter(from, value, exiting) });
		roving.check();
	});
	const hasIndicator = (value) => !!element("indicator", value)?.isConnected;
	const formElement = () => {
		const root = element(slots.group);
		if (formInternals(root)) return root;
		const { value } = store.get();
		return value === null ? void 0 : element("input", value);
	};
	const api = {
		id,
		getValue: () => store.get().value,
		isChanged: () => changed,
		setValue(value, { reason = "imperative", event } = {}) {
			const details = {
				reason,
				event
			};
			const state = store.get();
			if (isDisabled(state) || state.readOnly) return false;
			if (value !== null && props(slots.item, value)?.disabled) return false;
			const done = change("value", value, details);
			if (done && reason !== "restore") dispatchChange(formElement());
			return done;
		},
		focus: () => roving.focus(),
		form: () => formInternals(element(slots.group))?.form ?? elements(context, "input")[0]?.el?.form ?? null,
		internal: {
			check: (key, details) => api.setValue(key, details),
			reset() {
				if (keepsValueOnReset(options().value, options().defaultValue)) return;
				change("value", store.get().initial, { reason: "reset" });
			},
			restore(saved) {
				change("value", saved || null, { reason: "restore" });
			},
			setFormDisabled(formDisabled) {
				store.set({ formDisabled });
			},
			finishExit(key) {
				store.set({ exiting: store.get().exiting.filter((value) => value !== key) });
			},
			roving,
			group: () => element(slots.group),
			radio: (key) => element(slots.item, key),
			itemProps: (key) => props(slots.item, key) ?? {},
			anchor: () => (roving.items()[0] ?? elements(context, slots.item)[0])?.el,
			onKeyDown(event, el) {
				if (event.altKey || event.ctrlKey || event.metaKey) return;
				if (event.key === "Enter") {
					event.preventDefault();
					if (!event.repeat) submitImplicitly(api.form());
					return;
				}
				if (event.key === " ") {
					if (!isNativeButton(el)) event.preventDefault();
					return;
				}
				const moved = roving.keydown(event, el);
				if (moved && moved.key !== moved.from && !store.get().readOnly) api.setValue(moved.key, {
					reason: "list-navigation",
					event
				});
			}
		}
	};
	return api;
}
var radioGroupApi = radioGroupApiBody;
function itemState(state, key, props) {
	return {
		checked: state.value === key,
		disabled: !!props.disabled || isDisabled(state),
		readOnly: state.readOnly,
		required: state.required
	};
}
function itemData(state, key, props) {
	const { checked, disabled } = itemState(state, key, props);
	return {
		"data-checked": checked ? "" : void 0,
		"data-unchecked": checked ? void 0 : "",
		"data-disabled": disabled ? "" : void 0,
		"data-readonly": state.readOnly ? "" : void 0,
		"data-required": state.required ? "" : void 0
	};
}
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/components/radio/radio-parts.js
function bindRadioGroup(el, api, store) {
	const unbind = bindInternals(el, {
		value: () => store.get().value,
		state: () => store.get().value ?? "",
		restore: api.internal.restore,
		valueMissing: () => store.get().required && store.get().value === null,
		message: () => valueMissingMessage("radio"),
		anchor: api.internal.anchor,
		focus: api.focus,
		reset: api.internal.reset,
		disabled: api.internal.setFormDisabled,
		subscribe: store.subscribe
	});
	const onClick = (event) => {
		if (event.target === el) api.focus();
	};
	let pressedLabel = null;
	const onPointerDown = (event) => {
		pressedLabel = isDisabled(store.get()) ? event.target?.closest?.("label") ?? null : null;
	};
	const onFocusIn = (event) => {
		const label = pressedLabel;
		pressedLabel = null;
		const target = event.target;
		if (label?.control === target && target !== el) target.blur();
	};
	const doc = el.ownerDocument;
	el.addEventListener("click", onClick);
	el.addEventListener("focusin", onFocusIn);
	doc.addEventListener("pointerdown", onPointerDown, true);
	return () => {
		unbind();
		el.removeEventListener("click", onClick);
		el.removeEventListener("focusin", onFocusIn);
		doc.removeEventListener("pointerdown", onPointerDown, true);
	};
}
var radioGroupAttrs = (state) => ({
	"aria-orientation": state.orientation,
	"data-orientation": state.orientation,
	"aria-required": state.required ? "true" : void 0,
	"aria-readonly": state.readOnly ? "true" : void 0,
	"aria-disabled": isDisabled(state) ? "true" : void 0,
	"data-disabled": isDisabled(state) ? "" : void 0,
	"data-readonly": state.readOnly ? "" : void 0,
	"data-required": state.required ? "" : void 0
});
function radioSlots(slot, groupState, radioAttrs = () => ({})) {
	return {
		group: slot({
			role: "radiogroup",
			keys: { none: "Focus stays on a radio, whose keydown handles them." },
			state: groupState,
			attrs: radioGroupAttrs,
			bind: (el, { api, store }) => bindRadioGroup(el, api, store)
		}),
		item: slot({
			role: "radio",
			focus: "roving",
			keys: [
				"ArrowUp",
				"ArrowDown",
				"ArrowLeft",
				"ArrowRight",
				"Enter",
				" "
			],
			props: {
				value: "string",
				disabled: "boolean"
			},
			selects: selects({
				value: ({ key }) => [key, null],
				stop: ({ key }) => [key, null],
				exiting: []
			}),
			state: (state, { key, props }) => itemState(state, key, props),
			attrs: (state, { key, props, api }) => {
				const { checked, disabled } = itemState(state, key, props);
				return {
					type: "button",
					"aria-checked": String(checked),
					disabled: props.disabled ? "" : void 0,
					"aria-disabled": disabled ? "true" : void 0,
					tabindex: disabled ? props.disabled ? void 0 : "-1" : api.internal.roving.tabIndex(state, {
						key,
						props
					}),
					...itemData(state, key, props),
					...radioAttrs(state, key, api)
				};
			},
			press({ api, key, props }, event) {
				event?.preventDefault();
				if (props.disabled) return;
				api.internal.check(key, {
					reason: "item-press",
					event
				});
			},
			on: {
				mousedown: (event, { store, key, props }) => {
					if (itemState(store.get(), key, props).disabled) event.preventDefault();
				},
				keydown: (event, { api, el }) => api.internal.onKeyDown(event, el),
				keyup: (event, { api, el, key, props }) => {
					if (event.key === " " && !isNativeButton(el) && !props.disabled) api.internal.check(key, {
						reason: "item-press",
						event
					});
				}
			},
			bind(el, part) {
				const unregister = part.api.internal.roving.bind(el, part);
				const unname = nameFromLabels(el);
				return () => {
					unname();
					unregister();
				};
			}
		}),
		input: slot({
			props: {
				value: "string",
				disabled: "boolean"
			},
			attrs: (state, { id, key, props }) => ({
				type: "radio",
				name: state.name ?? (state.required ? id : void 0),
				value: key,
				form: state.form,
				checked: state.initial === key ? "" : void 0,
				required: state.required ? "" : void 0,
				disabled: state.disabled || props.disabled ? "" : void 0,
				"aria-hidden": "true",
				tabindex: "-1",
				style: hiddenInputStyle
			}),
			bind: (el, { api, store, key }) => bindHiddenInput(el, {
				checked: () => store.get().value === key,
				subscribe: store.subscribe,
				focus: api.focus,
				control: () => api.internal.radio(key),
				activate: (event) => {
					if (!api.internal.itemProps(key).disabled) api.internal.check(key, {
						reason: "item-press",
						event
					});
				},
				reset: api.internal.reset,
				disabled: api.internal.setFormDisabled
			})
		})
	};
}
//#endregion
export { itemState as a, syncRadioGroup as c, itemData as i, radioGroupAttrs as n, radioGroupApi as o, radioSlots as r, radioGroupState as s, bindRadioGroup as t };

//# sourceMappingURL=radio-parts-D7Z646PI.js.map