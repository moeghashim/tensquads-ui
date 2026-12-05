"use client";
import { r as __toESM } from "./chunk-BoAXSpZd.js";
import { t as require_react } from "./react.js";
import { t as require_jsx_runtime } from "./jsx-runtime-BvRwSEMA.js";
import { m as createDetails, s as createController, t as definePrimitive } from "./primitive-JJVGzFyN.js";
import { n as createChange, t as changeSource } from "./input-source-D3YsUL8V.js";
import { i as orientationOf, n as inOrder } from "./collection-H8lk_zh3.js";
import { t as createOrder } from "./order-BnqfyhtZ.js";
import { t as createRovingFocus } from "./roving-focus-BLQv0d_r.js";
import { C as watchFormDisabled } from "./form-Bamgn5O7.js";
import { t as itemIconPart } from "./item-icon-Dq-tr85T.js";
import { a as buttonRole, i as buttonKeyup, n as buttonElementAttrs, r as buttonKeydown, t as buttonElement } from "./button-B5RCHwbx.js";
import { f as usePart, n as createParts, o as reading, p as usePrimitive } from "./use-primitive-ByaYthYR.js";
import { a as memberDisabled, i as followStop, o as memberFocusable, r as useToolbarScope, s as queued } from "./toolbar-context-I5aWQmY0.js";
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/components/toggle/toggle-group.js
function createToggleGroupController() {
	return createController();
}
var isGroupDisabled = (state) => state.disabled || state.formDisabled || state.scopeDisabled;
function nextValue(value, key, pressed, { multiple, order }) {
	if (!multiple) return pressed ? [key] : [];
	const others = value.filter((item) => item !== key);
	return inOrder(pressed ? [...others, key] : others, order);
}
function toggleGroupApiBody(context) {
	const { store, options } = context;
	const change = createChange(context);
	const items = createOrder();
	const ordered = items.list;
	const isPressed = (key) => store.get().value.includes(key);
	const roving = createRovingFocus(context, {
		slot: "toggle",
		key: "stop",
		orientation: () => store.get().orientation,
		loop: () => options().loop ?? true,
		disabled: memberDisabled,
		focusable: memberFocusable,
		preferred: (toggle) => !!toggle.props.preferred?.(),
		claims: (state, toggle) => isGroupDisabled(state) || !memberDisabled(toggle) && (!state.value.length || !!toggle.props.preferred?.())
	});
	const own = {
		bind: roving.bind,
		claim: (toggle) => roving.tabIndex(store.get(), toggle) === "0",
		queueCheck: queued(roving.check),
		keydown(event, el) {
			if (!event.shiftKey) roving.keydown(event, el);
		},
		stop: () => store.get().stop,
		follow: (key, listener) => followStop(store, key, listener),
		orientation: () => store.get().orientation,
		disabled: () => isGroupDisabled(store.get())
	};
	const scope = () => options().toolbar?.() ?? own;
	let previous = store.get();
	store.subscribe(() => {
		const state = store.get();
		if (scope() !== own && (state.value !== previous.value || isGroupDisabled(state) !== isGroupDisabled(previous) || state.scopeDisabled !== previous.scopeDisabled)) scope().queueCheck();
		previous = state;
	});
	function allows(key, pressed) {
		const { multiple, deselectable } = store.get();
		if (api.internal.disabled() || items.get(key)?.disabled()) return false;
		if (pressed === isPressed(key)) return false;
		return pressed || multiple || deselectable;
	}
	function press(key, pressed, details) {
		if (!allows(key, pressed)) return false;
		const { value, multiple } = store.get();
		return change("value", nextValue(value, key, pressed, {
			multiple,
			order: ordered().map((item) => item.key)
		}), {
			reason: details.reason ?? "imperative",
			event: details.event
		});
	}
	const api = {
		getValue: () => store.get().value,
		setValue(value, { reason = "imperative", event } = {}) {
			const order = ordered().map((item) => item.key);
			return change("value", store.get().multiple ? inOrder(value, order) : value.slice(0, 1), {
				reason,
				event
			});
		},
		isPressed,
		toggle: (value, details = {}) => press(value, !isPressed(value), details),
		focus(value) {
			if (value !== void 0) items.get(value)?.el.focus();
			else if (scope() === own) roving.focus();
			else ordered()[0]?.el.focus();
		},
		internal: {
			allows,
			press,
			disabled: () => isGroupDisabled(store.get()),
			orientation: () => store.get().orientation,
			subscribe: store.subscribe,
			scope,
			inToolbar: () => scope() !== own,
			elementOf: (key) => items.get(key)?.el,
			register(key, rovingKey, el, disabled) {
				const remove = items.add({
					key,
					el,
					disabled
				});
				const leave = scope().bind(el, {
					key: rovingKey,
					props: {
						disabled,
						preferred: () => isPressed(key)
					}
				});
				return () => {
					remove();
					leave();
				};
			}
		}
	};
	return api;
}
var toggleGroup = /* @__PURE__ */ definePrimitive({
	name: "toggle",
	options: {
		value: "list",
		defaultValue: "list",
		onValueChange: "callback",
		multiple: "boolean",
		deselectable: "boolean",
		disabled: "boolean",
		orientation: "string",
		loop: "boolean",
		controller: "value",
		toolbar: "value"
	},
	state: (options) => ({
		value: options.value ?? options.defaultValue ?? [],
		multiple: !!options.multiple,
		deselectable: options.deselectable ?? true,
		disabled: !!options.disabled,
		formDisabled: false,
		orientation: orientationOf(options.orientation, "horizontal"),
		stop: null,
		scopeDisabled: !!options.toolbar?.()?.disabled()
	}),
	sync: (options) => ({
		multiple: !!options.multiple,
		deselectable: options.deselectable ?? true,
		disabled: !!options.disabled,
		orientation: orientationOf(options.orientation, "horizontal"),
		scopeDisabled: !!options.toolbar?.()?.disabled(),
		...options.value === void 0 ? {} : { value: options.value }
	}),
	api: toggleGroupApiBody,
	slots: (slot) => ({ group: slot({
		role: "group",
		state: (state) => ({
			value: state.value,
			multiple: state.multiple,
			disabled: isGroupDisabled(state),
			orientation: state.orientation
		}),
		attrs: (state) => ({
			"data-orientation": state.orientation,
			"data-disabled": isGroupDisabled(state) ? "" : void 0
		}),
		bind: (el, { store }) => watchFormDisabled(el, store)
	}) }),
	agent: {
		actions: ["setValue", "toggle"],
		closed: true
	}
});
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/components/toggle/toggle.js
function createToggleController() {
	return createController();
}
var isDisabled = (state) => state.disabled || state.groupDisabled || state.formDisabled;
var keyOf = (options) => options.value ?? options.id;
var scopeOf = (options) => options.group?.()?.internal.scope() ?? options.toolbar?.();
function fromGroup(group, key, toolbar) {
	return {
		roving: true,
		focusableWhenDisabled: true,
		pressed: group.isPressed(key),
		groupDisabled: group.internal.disabled() || !!toolbar?.disabled(),
		orientation: group.internal.orientation()
	};
}
function fromToolbar(toolbar) {
	return {
		roving: true,
		focusableWhenDisabled: true,
		groupDisabled: toolbar.disabled(),
		orientation: toolbar.orientation()
	};
}
function toggleState(options) {
	const group = options.group?.();
	const toolbar = options.toolbar?.();
	const disabled = !!options.disabled;
	const scope = scopeOf(options);
	const own = {
		pressed: options.pressed ?? options.defaultPressed ?? false,
		disabled,
		formDisabled: false,
		focusableWhenDisabled: !!options.focusableWhenDisabled,
		element: "unknown",
		roving: false,
		groupDisabled: false,
		tabStop: false,
		orientation: void 0
	};
	if (!scope) return own;
	const joined = group ? fromGroup(group, keyOf(options), toolbar) : {
		...own,
		...fromToolbar(toolbar)
	};
	return {
		...own,
		...joined,
		tabStop: scope.claim({
			key: options.id,
			props: {
				disabled: () => disabled,
				preferred: () => !!joined.pressed
			}
		})
	};
}
function toggleApiBody(context) {
	const { id, store, options, element } = context;
	const change = createChange(context);
	const group = () => options().group?.();
	const scope = () => scopeOf(options());
	const key = () => options().value ?? id;
	const api = {
		isPressed: () => store.get().pressed,
		setPressed(pressed, { reason = "imperative", event } = {}) {
			if (isDisabled(store.get())) return false;
			const owner = group();
			if (!owner) return change("pressed", pressed, {
				reason,
				event
			});
			if (!owner.internal.allows(key(), pressed)) return false;
			const details = createDetails({
				reason,
				event
			}, changeSource(reason, event));
			options().onPressedChange?.(pressed, details);
			if (details.canceled) return false;
			return owner.internal.press(key(), pressed, {
				reason: reason === "press" ? "item-press" : reason,
				event
			});
		},
		toggle: (details) => api.setPressed(!store.get().pressed, details),
		focus: () => element("root")?.focus(),
		internal: {
			join(el) {
				const roving = scope();
				if (!roving) return () => {};
				const owner = group();
				const disabled = () => isDisabled(store.get());
				const follow = () => {
					const stop = roving.stop();
					const toolbar = options().toolbar?.();
					store.set({
						...owner ? fromGroup(owner, key(), toolbar) : fromToolbar(toolbar ?? roving),
						tabStop: stop === null ? store.get().tabStop : stop === id
					});
				};
				const leave = owner ? owner.internal.register(key(), id, el, disabled) : roving.bind(el, {
					key: id,
					props: { disabled }
				});
				const unfollow = [roving.follow(id, follow)];
				if (owner?.internal.inToolbar()) unfollow.push(owner.internal.subscribe(follow));
				let wasDisabled = disabled();
				const unwatch = store.subscribe(() => {
					if (disabled() === wasDisabled) return;
					wasDisabled = disabled();
					roving.queueCheck();
				});
				follow();
				return () => {
					leave();
					unfollow.forEach((stop) => stop());
					unwatch();
				};
			},
			keydown(event, el) {
				buttonKeydown(event, el);
				scope()?.keydown(event, el);
			}
		}
	};
	return api;
}
var toggle = /* @__PURE__ */ definePrimitive({
	name: "toggle",
	options: {
		pressed: "boolean",
		defaultPressed: "boolean",
		onPressedChange: "callback",
		value: "string",
		disabled: "boolean",
		focusableWhenDisabled: "boolean",
		controller: "value",
		group: "value",
		toolbar: "value"
	},
	state: toggleState,
	controlled: ["pressed"],
	sync: (options) => {
		const group = options.group?.();
		if (group) return {
			...fromGroup(group, keyOf(options), options.toolbar?.()),
			disabled: !!options.disabled
		};
		const toolbar = options.toolbar?.();
		if (toolbar) return {
			...fromToolbar(toolbar),
			disabled: !!options.disabled,
			...options.pressed === void 0 ? {} : { pressed: options.pressed }
		};
		return {
			disabled: !!options.disabled,
			focusableWhenDisabled: !!options.focusableWhenDisabled,
			...options.pressed === void 0 ? {} : { pressed: options.pressed }
		};
	},
	api: toggleApiBody,
	slots: (slot) => ({
		root: slot({
			...buttonRole((state) => state.element),
			focus: "tab-stop",
			state: (state) => ({
				pressed: state.pressed,
				disabled: isDisabled(state)
			}),
			attrs: (state) => ({
				...buttonElementAttrs(state.element, {
					type: "button",
					disabled: isDisabled(state),
					focusable: state.focusableWhenDisabled,
					tabindex: state.roving ? state.tabStop ? "0" : "-1" : void 0
				}),
				"aria-pressed": String(state.pressed),
				"data-pressed": state.pressed ? "" : void 0,
				"data-disabled": isDisabled(state) ? "" : void 0,
				"data-orientation": state.orientation
			}),
			press({ api, el, store }, event) {
				if (isDisabled(store.get())) return event?.preventDefault();
				if (store.get().roving && el && document.activeElement !== el) el.focus({ preventScroll: true });
				api.toggle({
					reason: "press",
					event
				});
			},
			on: {
				keydown: (event, { api, el }) => api.internal.keydown(event, el),
				keyup: (event, { el }) => buttonKeyup(event, el)
			},
			bind(el, { api, store }) {
				store.set({ element: buttonElement(el) });
				const cleanups = [watchFormDisabled(el, store), api.internal.join(el)];
				return () => cleanups.forEach((cleanup) => cleanup());
			}
		}),
		icon: slot(itemIconPart({
			component: "toggle",
			item: "[data-slot=\"toggle\"]",
			list: "[data-slot=\"toggle-group\"]"
		}))
	}),
	agent: { actions: ["setPressed"] }
});
//#endregion
//#region node_modules/.pnpm/@ui-sdk+react@0.1.0-beta.17_@types+react@19.3.0_@ui-sdk+core@0.1.0-beta.17_react-dom@19.2.3_react@19.2.3__react@19.2.3/node_modules/@ui-sdk/react/dist/toggle.js
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var parts = createParts(toggle, {
	root: "button",
	icon: "span"
});
var ToggleGroupContext = import_react.createContext(null);
function Toggle(props) {
	const group = import_react.useContext(ToggleGroupContext);
	const toolbar = useToolbarScope();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(parts.Root, {
		...props,
		group: group ? reading(group, () => group.api) : void 0,
		toolbar
	});
}
var ToggleIcon = parts.Icon;
function ToggleGroup({ value, defaultValue, onValueChange, multiple, deselectable, disabled, orientation, loop, controller, debug, ...props }) {
	const group = usePrimitive(toggleGroup, {
		value,
		defaultValue,
		onValueChange,
		multiple,
		deselectable,
		disabled,
		orientation,
		loop,
		controller,
		debug,
		toolbar: useToolbarScope()
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ToggleGroupContext, {
		value: group,
		children: usePart(group, "group", {}, props, "div")
	});
}
//#endregion
export { Toggle, ToggleGroup, ToggleIcon, createToggleController, createToggleGroupController };

//# sourceMappingURL=@ui-sdk_react_toggle.js.map