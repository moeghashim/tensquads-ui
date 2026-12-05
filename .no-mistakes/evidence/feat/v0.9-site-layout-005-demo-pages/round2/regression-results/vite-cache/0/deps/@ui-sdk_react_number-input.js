"use client";
import { r as __toESM } from "./chunk-BoAXSpZd.js";
import { t as require_react } from "./react.js";
import { t as require_jsx_runtime } from "./jsx-runtime-BvRwSEMA.js";
import { a as deriveFromOptions, s as createController, t as definePrimitive } from "./primitive-JJVGzFyN.js";
import { E as sameValue } from "./part-hGjkjwsP.js";
import { n as isIOS, t as isBrowser } from "./env-j5_44IuU.js";
import { n as createChange, r as createCommit } from "./input-source-D3YsUL8V.js";
import { n as localeOf, r as pageLocale, t as bindPageLocale } from "./locale-DscsmXUk.js";
import { i as orientationOf } from "./collection-H8lk_zh3.js";
import { i as isDrag, n as createDragSession } from "./pointer-BUfBIBhu.js";
import { a as roundTo, c as stepValue, n as decimalsOf, o as snapToStep, r as maxOnGrid, t as clamp } from "./steps-DiSv2-de.js";
import { n as bindRepeatPresses } from "./repeat-CxJN2h3M.js";
import { r as live } from "./live-xs5RnzQz.js";
import { T as keepsValueOnReset, a as bindValueInput, b as takeTypedText, c as dispatchChange, p as isDisabled, r as bindInternals, u as formInternals } from "./form-Bamgn5O7.js";
import { n as formatNumber, r as numberFormatter, t as displayOptions } from "./format-CW_bN4ju.js";
import { n as isPartialNumber, r as parseNumber, t as stepFromKey } from "./keys-BeHGsQUu.js";
import { r as renderElement } from "./render-element-8ndEyFLT.js";
import { f as usePart, n as createParts, p as usePrimitive, r as extendHandle } from "./use-primitive-ByaYthYR.js";
import { t as require_react_dom } from "./react-dom.js";
import { n as useControllerTarget, t as useControllerEntry } from "./controller-target-CkxnO51W.js";
import { a as useFieldControlId, i as useFieldControl, r as ownDescription } from "./field-context-D3Lk3APG.js";
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/components/number-input/number-input-api.js
function settings(options) {
	const { style, maximumFractionDigits, minimumFractionDigits } = options.format ?? {};
	const fallback = style === "percent" ? 10 ** -(2 + (maximumFractionDigits ?? minimumFractionDigits ?? 0)) : 1;
	const step = options.step && options.step > 0 ? options.step : fallback;
	return {
		min: options.min ?? -Infinity,
		max: options.max ?? Infinity,
		step,
		largeStep: options.largeStep && options.largeStep > 0 ? options.largeStep : step * 10,
		smallStep: options.smallStep && options.smallStep > 0 ? options.smallStep : roundTo(step / 10, decimalsOf(step) + 1),
		format: options.format,
		locale: options.locale,
		wheel: !!options.wheel,
		disabled: !!options.disabled,
		readOnly: !!options.readOnly,
		required: !!options.required,
		name: options.name,
		form: options.form
	};
}
var rangeOf = (state) => ({
	min: state.min,
	max: state.max,
	step: state.step
});
var readFormat = (state) => displayOptions(state.format, state.step);
var display = (value, state) => formatNumber(value, localeOf(state), readFormat(state));
var isLocked = (state) => isDisabled(state) || state.readOnly;
function inputMode(state) {
	const negative = state.min < 0;
	const decimal = decimalsOf(state.step) > 0 || state.format !== void 0 && (numberFormatter(localeOf(state), state.format).resolvedOptions().maximumFractionDigits ?? 0) > 0;
	if (state.platform === "ios" && negative) return "text";
	if (state.platform === "android" && negative) return "numeric";
	return decimal ? "decimal" : "numeric";
}
function canStep(state, direction, step = state.step) {
	return !isLocked(state) && !atBound(state, direction, step);
}
function atBound(state, direction, step = state.step) {
	if (state.value === null) return false;
	return direction > 0 ? state.value >= maxOnGrid({
		...rangeOf(state),
		step
	}) : state.value <= state.min;
}
function stepSize(event) {
	return event.shiftKey ? "large" : event.altKey ? "small" : "step";
}
function isAndroid() {
	return isBrowser && /Android/i.test(navigator.userAgent);
}
function numberInputApiBody(context) {
	const { store, element, options } = context;
	const drags = createDragSession(context.onDestroy);
	const change = createChange(context);
	const commitValue = createCommit(context);
	let startValue = store.get().value;
	let pending;
	let wheelTimer;
	let edited = false;
	const input = () => element("control");
	const formElement = () => {
		const root = element("root");
		return formInternals(root) ? root : element("hidden-input");
	};
	const current = () => {
		const state = store.get();
		if (state.text.trim() === "") return null;
		return parseNumber(state.text, localeOf(state), readFormat(state)) ?? state.value;
	};
	const showValue = () => store.set({ text: display(store.get().value, store.get()) });
	function setValue(value, reason, event) {
		const before = store.get().value;
		const done = change("value", value, {
			reason,
			event
		});
		if (done) {
			if (!pending) startValue = before;
			pending = {
				reason,
				event
			};
			dispatchChange(formElement(), ["input"]);
		}
		return done;
	}
	function commit(end, value = store.get().value) {
		clearTimeout(wheelTimer);
		const last = pending;
		pending = void 0;
		if (sameValue(startValue, value) || !last) return;
		const event = end && end.constructor === last.event?.constructor ? end : last.event;
		commitValue("value", value, {
			reason: last.reason,
			event
		});
		dispatchChange(formElement(), ["change"]);
	}
	function stepBy(steps, size, reason, event) {
		const state = store.get();
		if (!canStep(state, steps, size === "small" ? state.smallStep : state.step)) return false;
		const range = rangeOf(state);
		const from = current();
		const done = setValue(from === null ? stepValue(0, steps, range) : size === "large" ? snapToStep(clamp(from + steps * state.largeStep, state.min, state.max), range) : size === "small" ? stepValue(from, steps, {
			...range,
			step: state.smallStep
		}) : stepValue(from, steps, range), reason, event);
		edited = false;
		showValue();
		return done;
	}
	function stepFromCode(steps, size, reason, event) {
		const interaction = pending;
		const done = stepBy(steps, size, reason, event);
		pending = interaction;
		return done;
	}
	const api = {
		getValue: () => store.get().value,
		setValue(value, { reason = "imperative", event } = {}) {
			const state = store.get();
			return change("value", value === null ? null : snapToStep(clamp(value, state.min, state.max), rangeOf(state)), {
				reason,
				event
			});
		},
		increment: ({ reason = "imperative", event, large = false } = {}) => stepFromCode(1, large ? "large" : "step", reason, event),
		decrement: ({ reason = "imperative", event, large = false } = {}) => stepFromCode(-1, large ? "large" : "step", reason, event),
		focus: () => input()?.focus(),
		internal: {
			beforeinput(event, el) {
				if (event.isComposing || !event.inputType.startsWith("insert") || event.data === null) return;
				const state = store.get();
				const start = el.selectionStart ?? el.value.length;
				const end = el.selectionEnd ?? start;
				if (!isPartialNumber(el.value.slice(0, start) + event.data + el.value.slice(end), localeOf(state), readFormat(state), { allowNegative: state.min < 0 })) event.preventDefault();
			},
			type(text, event) {
				const state = store.get();
				edited = true;
				store.set({ text });
				if (text.trim() === "") return setValue(null, "input-change", event);
				const parsed = parseNumber(text, localeOf(state), readFormat(state));
				if (parsed !== null && parsed >= state.min && parsed <= state.max) setValue(parsed, "input-change", event);
			},
			commitText(event) {
				const state = store.get();
				if (isLocked(state)) return;
				if (!edited) {
					store.set({ text: display(state.value, state) });
					return commit(event);
				}
				edited = false;
				let asked = state.value;
				const isEmpty = state.text.trim() === "";
				const parsed = isEmpty ? null : parseNumber(state.text, localeOf(state), readFormat(state));
				const next = parsed !== null ? snapToStep(clamp(parsed, state.min, state.max), rangeOf(state)) : isEmpty ? null : asked;
				if (!sameValue(next, asked) && setValue(next, "input-commit", event)) asked = next;
				showValue();
				commit(event, options().value === void 0 ? void 0 : asked);
			},
			keydown(event) {
				const state = store.get();
				if (event.key === "Enter") return api.internal.commitText(event);
				if (event.ctrlKey || event.metaKey) return;
				const move = stepFromKey(event, { arrows: "vertical" });
				if (!move || event.altKey && !event.key.startsWith("Arrow")) return;
				if (!("bound" in move)) {
					event.preventDefault();
					return stepBy(move.direction, move.size, "step-key", event);
				}
				const bound = move.bound === "min" ? state.min : maxOnGrid(rangeOf(state));
				if (!Number.isFinite(bound) || isLocked(state)) return;
				event.preventDefault();
				setValue(bound, "step-key", event);
				showValue();
			},
			keyup: (event) => {
				if (pending?.reason === "step-key") commit(event);
			},
			wheel(event, el) {
				if (!store.get().wheel || el.ownerDocument.activeElement !== el || event.ctrlKey) return;
				if (Math.abs(event.deltaX) > Math.abs(event.deltaY) || event.deltaY === 0) return;
				event.preventDefault();
				stepBy(event.deltaY < 0 ? 1 : -1, stepSize(event), "wheel", event);
				clearTimeout(wheelTimer);
				wheelTimer = setTimeout(() => commit(event), 300);
			},
			bindButton(el, direction, disabled) {
				const reason = direction > 0 ? "increment-press" : "decrement-press";
				return bindRepeatPresses(el, {
					keys: [],
					disabled: () => disabled() || el.hasAttribute("disabled"),
					onPress: (press) => {
						const event = press.event;
						if (!drags.accepts(event) || !canStep(store.get(), direction)) return false;
						event.preventDefault();
						if (press.input === "mouse") input()?.focus({ preventScroll: true });
					},
					onStep: ({ event }) => stepBy(direction, event.shiftKey ? "large" : "step", reason, event) && canStep(store.get(), direction),
					onEnd: ({ event }) => commit(event)
				});
			},
			clickButton(event, direction) {
				if (event.detail !== 0) return;
				stepBy(direction, event.shiftKey ? "large" : "step", direction > 0 ? "increment-press" : "decrement-press", event);
				commit(event);
			},
			scrub(event, el, props) {
				if (!drags.accepts(event) || isLocked(store.get())) return;
				event.preventDefault();
				const doc = el.ownerDocument;
				const size = props.pixelsPerStep && props.pixelsPerStep > 0 ? props.pixelsPerStep : 2;
				const vertical = props.orientation === "vertical";
				let distance = 0;
				let dragged = false;
				const view = doc.defaultView ?? window;
				const cursor = {
					x: event.clientX,
					y: event.clientY
				};
				const blockSelection = (select) => select.preventDefault();
				doc.addEventListener("selectstart", blockSelection);
				store.set({ scrubbing: true });
				drags.start(el, event, {
					lock: true,
					onMove: (sample) => {
						dragged ||= isDrag(sample.x - event.clientX, sample.y - event.clientY) || sample.locked;
						if (sample.locked) {
							cursor.x = wrap(cursor.x + sample.movementX, view.innerWidth);
							cursor.y = wrap(cursor.y + sample.movementY, view.innerHeight);
							store.set({ cursor: { ...cursor } });
						} else {
							cursor.x = sample.x;
							cursor.y = sample.y;
						}
						distance += vertical ? -sample.movementY : sample.movementX;
						const steps = Math.trunc(distance / size);
						if (steps === 0) return;
						distance -= steps * size;
						stepBy(steps, stepSize(sample.event), "scrub", sample.event);
					},
					onEnd: (end, canceled) => {
						doc.removeEventListener("selectstart", blockSelection);
						store.set({
							scrubbing: false,
							cursor: null
						});
						commit(end);
						if (!dragged && !canceled) api.internal.focusAndSelect();
					}
				});
			},
			focusAndSelect() {
				const el = input();
				if (!el) return;
				el.focus({ preventScroll: true });
				el.select();
			},
			reset() {
				if (keepsValueOnReset(options().value, options().defaultValue)) return;
				edited = false;
				pending = void 0;
				change("value", store.get().initial, { reason: "reset" });
				showValue();
			},
			restore(saved) {
				const value = saved === "" ? null : Number(saved);
				if (value === null || Number.isFinite(value)) api.setValue(value, { reason: "restore" });
			},
			setFormDisabled(formDisabled) {
				store.set({ formDisabled });
			},
			readPlatform() {
				store.set({ platform: isIOS() ? "ios" : isAndroid() ? "android" : "other" });
			},
			submitted: () => {
				const { value, name } = store.get();
				return name === void 0 ? null : value === null ? "" : String(value);
			}
		}
	};
	const formatKey = (state) => JSON.stringify([
		state.format,
		localeOf(state),
		state.step
	]);
	deriveFromOptions(context, ["text"], (synced, state) => {
		if (!("value" in synced) || sameValue(synced.value, state.value)) return;
		const next = {
			...state,
			...synced
		};
		if (!sameValue(next.text.trim() === "" ? null : parseNumber(next.text, localeOf(next), readFormat(next)), next.value)) return { text: display(next.value, next) };
	});
	let shown = store.get().value;
	let shownState = store.get();
	let shownFormat = formatKey(shownState);
	store.subscribe(() => {
		const state = store.get();
		const settingsChanged = state.format !== shownState.format || localeOf(state) !== localeOf(shownState) || state.step !== shownState.step;
		shownState = state;
		const format = settingsChanged ? formatKey(state) : shownFormat;
		if (format !== shownFormat) {
			shownFormat = format;
			if (!edited) return showValue();
		}
		if (sameValue(state.value, shown)) return;
		shown = state.value;
		if (!sameValue(state.text.trim() === "" ? null : parseNumber(state.text, localeOf(state), readFormat(state)), state.value)) store.set({ text: display(state.value, state) });
	});
	context.onDestroy(() => clearTimeout(wheelTimer));
	return api;
}
var numberInputApi = numberInputApiBody;
function wrap(position, size) {
	return (position % size + size) % size;
}
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/components/number-input/number-input.js
function createNumberInputController() {
	return createController();
}
function valueAttribute(attribute) {
	if (attribute === null) return;
	const number = attribute.trim() === "" ? NaN : Number(attribute);
	return Number.isFinite(number) ? number : null;
}
function fieldState(state) {
	return {
		value: state.value,
		disabled: isDisabled(state),
		readOnly: state.readOnly,
		required: state.required,
		scrubbing: state.scrubbing
	};
}
function dataAttrs(state) {
	return {
		"data-disabled": isDisabled(state) ? "" : void 0,
		"data-readonly": state.readOnly ? "" : void 0,
		"data-required": state.required ? "" : void 0,
		"data-scrubbing": state.scrubbing ? "" : void 0
	};
}
var controlIdOf = (state, id) => state.controlId ?? `${id}-control`;
function isBlocked(state, props, direction) {
	return !!props.disabled || !canStep(state, direction);
}
function button(direction) {
	return {
		state: (state, { props }) => ({
			...fieldState(state),
			disabled: isBlocked(state, props, direction),
			atBound: atBound(state, direction)
		}),
		attrs: (state, { id, props }) => {
			const blocked = isBlocked(state, props, direction);
			return {
				type: "button",
				tabindex: "-1",
				"aria-controls": controlIdOf(state, id),
				disabled: props.disabled || blocked && !state.readOnly ? "" : void 0,
				"aria-disabled": blocked ? "true" : void 0,
				...dataAttrs(state),
				"data-disabled": blocked ? "" : void 0,
				"data-at-bound": atBound(state, direction) ? "" : void 0,
				style: "user-select:none;-webkit-user-select:none;touch-action:manipulation"
			};
		}
	};
}
var numberInput = /* @__PURE__ */ definePrimitive({
	name: "number-input",
	options: {
		value: valueAttribute,
		defaultValue: valueAttribute,
		onValueChange: "callback",
		onValueCommit: "callback",
		min: "number",
		max: "number",
		step: "number",
		largeStep: "number",
		smallStep: "number",
		format: "value",
		locale: "string",
		wheel: "boolean",
		disabled: "boolean",
		readOnly: "boolean",
		required: "boolean",
		name: "string",
		form: "string",
		controller: "value",
		controlId: "string"
	},
	state: (options) => {
		const value = options.value !== void 0 ? options.value : options.defaultValue ?? null;
		const base = {
			...settings(options),
			pageLocale: null
		};
		return {
			...base,
			value,
			initial: options.defaultValue ?? value,
			text: display(value, base),
			formDisabled: false,
			controlId: options.controlId ?? null,
			scrubbing: false,
			platform: "other",
			cursor: null
		};
	},
	live: ["cursor"],
	sync: (options) => ({
		...settings(options),
		...options.defaultValue === void 0 ? {} : { initial: options.defaultValue },
		...options.value === void 0 ? {} : { value: options.value },
		...options.controlId === void 0 ? {} : { controlId: options.controlId }
	}),
	commits: ["value"],
	api: numberInputApi,
	slots: (slot) => ({
		root: slot({
			state: fieldState,
			attrs: dataAttrs,
			bind: (el, { api, store }) => {
				bindPageLocale(el, (pageLocale2) => store.set({ pageLocale: pageLocale2 }));
				return bindInternals(el, {
					value: () => isDisabled(store.get()) ? null : api.internal.submitted(),
					state: () => String(store.get().value ?? ""),
					restore: api.internal.restore,
					valueMissing: () => false,
					message: () => "",
					focus: api.focus,
					reset: api.internal.reset,
					disabled: api.internal.setFormDisabled,
					subscribe: store.subscribe
				});
			}
		}),
		group: slot({
			role: "group",
			state: fieldState,
			attrs: dataAttrs
		}),
		control: slot({
			state: fieldState,
			attrs: (state, { id }) => ({
				type: "text",
				id: controlIdOf(state, id),
				value: state.text,
				inputmode: inputMode(state),
				autocomplete: "off",
				autocorrect: "off",
				spellcheck: "false",
				required: state.required ? "" : void 0,
				disabled: state.disabled ? "" : void 0,
				readonly: state.readOnly ? "" : void 0,
				...dataAttrs(state)
			}),
			on: {
				input: (event, { api, el }) => el && api.internal.type(el.value, event),
				keydown: (event, { api }) => api.internal.keydown(event),
				keyup: (event, { api }) => api.internal.keyup(event),
				focusout: (event, { api }) => api.internal.commitText(event)
			},
			bind: (el, { api, store }) => {
				const input = el;
				api.internal.readPlatform();
				const write = () => {
					if (input.value !== store.get().text) input.value = store.get().text;
				};
				takeTypedText(input, () => [store.get().text], () => {
					if (store.get().pageLocale === null) store.set({ pageLocale: pageLocale(input) ?? null });
					api.internal.type(input.value);
					if (!input.matches(":focus")) api.internal.commitText();
				});
				write();
				const onWheel = (event) => {
					if (!event.defaultPrevented) api.internal.wheel(event, input);
				};
				const onBeforeInput = (event) => {
					if (!event.defaultPrevented) api.internal.beforeinput(event, input);
				};
				input.addEventListener("wheel", onWheel, { passive: false });
				input.addEventListener("beforeinput", onBeforeInput);
				const cleanups = [
					store.subscribe(write),
					() => input.removeEventListener("wheel", onWheel),
					() => input.removeEventListener("beforeinput", onBeforeInput)
				];
				return () => cleanups.forEach((cleanup) => cleanup());
			}
		}),
		increment: slot({
			props: { disabled: "boolean" },
			...button(1),
			on: { click: (event, { api, props }) => !props.disabled && api.internal.clickButton(event, 1) },
			bind: (el, part) => part.api.internal.bindButton(el, 1, () => !!part.props.disabled)
		}),
		decrement: slot({
			props: { disabled: "boolean" },
			...button(-1),
			on: { click: (event, { api, props }) => !props.disabled && api.internal.clickButton(event, -1) },
			bind: (el, part) => part.api.internal.bindButton(el, -1, () => !!part.props.disabled)
		}),
		"scrub-area": slot({
			props: {
				orientation: "string",
				pixelsPerStep: "number"
			},
			state: fieldState,
			attrs: (state, { props }) => ({
				...dataAttrs(state),
				"data-orientation": orientationOf(props.orientation, "horizontal"),
				style: "touch-action:none;user-select:none;-webkit-user-select:none"
			}),
			on: { pointerdown: (event, { api, el, props }) => el && api.internal.scrub(event, el, props) }
		}),
		"scrub-area-cursor": slot({
			present: (state) => state.scrubbing,
			state: fieldState,
			attrs: dataAttrs,
			live: live((state) => ({ style: state.cursor ? `position:fixed;top:0;left:0;pointer-events:none;translate:${state.cursor.x}px ${state.cursor.y}px` : "position:fixed;top:0;left:0;pointer-events:none;visibility:hidden" }))
		}),
		"hidden-input": slot({
			attrs: (state) => ({
				type: "hidden",
				name: state.name,
				value: state.value === null ? "" : String(state.value),
				form: state.form,
				disabled: state.disabled ? "" : void 0
			}),
			bind: (el, { api, store }) => bindValueInput(el, {
				value: () => store.get().value === null ? "" : String(store.get().value),
				subscribe: store.subscribe,
				focus: api.focus,
				reset: api.internal.reset,
				disabled: api.internal.setFormDisabled
			})
		})
	}),
	agent: { actions: [
		"setValue",
		"increment",
		"decrement"
	] }
});
//#endregion
//#region node_modules/.pnpm/@ui-sdk+react@0.1.0-beta.17_@types+react@19.3.0_@ui-sdk+core@0.1.0-beta.17_react-dom@19.2.3_react@19.2.3__react@19.2.3/node_modules/@ui-sdk/react/dist/number-input.js
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_react_dom = require_react_dom();
var import_jsx_runtime = require_jsx_runtime();
var parts = createParts(numberInput, {
	group: "div",
	increment: "button",
	decrement: "button"
});
var NumberInputContext = import_react.createContext(null);
function useNumberInput(part) {
	const context = import_react.useContext(NumberInputContext);
	if (!context) throw new Error(`${part} must be used inside <NumberInput>.`);
	return context;
}
function NumberInput({ value, defaultValue, onValueChange, onValueCommit, min, max, step, largeStep, smallStep, format, locale, wheel, disabled, readOnly, required, name, form, controller, debug, children, ...props }) {
	const field = useFieldControl();
	const controlId = useFieldControlId();
	const numberInput$1 = usePrimitive(numberInput, {
		value,
		defaultValue,
		onValueChange,
		onValueCommit,
		min,
		max,
		step,
		largeStep,
		smallStep,
		format,
		locale,
		wheel,
		disabled: disabled || field?.disabled,
		readOnly,
		required,
		name: name ?? field?.name,
		form,
		controller,
		debug,
		controlId
	});
	const context = import_react.useMemo(() => extendHandle(numberInput$1, { field }), [numberInput$1, field]);
	useControllerEntry(controller, context);
	const content = (current) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [typeof children === "function" ? children(current) : children, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HiddenInput, {})] });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NumberInputContext.Provider, {
		value: context,
		children: usePart(numberInput$1, "root", {}, {
			...props,
			children: content
		})
	});
}
function HiddenInput() {
	return usePart(numberInput, "hidden-input", {}, {}, "input");
}
var NumberInputGroup = parts.Group;
function NumberInputControl({ render, ...props }) {
	const numberInput = useNumberInput("NumberInputControl");
	const control = (input, state) => {
		const { field } = numberInput;
		const [own, element] = field ? ownDescription(input, render) : [input, render];
		const { value, ...rest } = field ? field.props(own) : own;
		return renderElement("input", {
			...rest,
			defaultValue: value
		}, element, state);
	};
	return usePart(numberInput, "control", {}, {
		...props,
		render: control
	}, "input");
}
var NumberInputIncrement = parts.Increment;
var NumberInputDecrement = parts.Decrement;
var unconnected = {
	value: null,
	disabled: false,
	readOnly: false,
	required: false,
	scrubbing: false
};
function NumberInputScrubArea({ orientation, pixelsPerStep, controller, render, ...props }) {
	const numberInput = useControllerTarget(controller, import_react.useContext(NumberInputContext));
	if (!numberInput) return renderElement("span", props, render, unconnected);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NumberInputContext.Provider, {
		value: numberInput,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScrubAreaPart, {
			numberInput,
			scrub: {
				orientation,
				pixelsPerStep
			},
			props,
			render
		})
	});
}
function ScrubAreaPart({ numberInput, scrub, props, render }) {
	return usePart(numberInput, "scrub-area", scrub, {
		...props,
		render
	}, "span");
}
function NumberInputScrubAreaCursor(props) {
	const numberInput = import_react.useContext(NumberInputContext);
	return numberInput ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CursorPart, {
		numberInput,
		...props
	}) : null;
}
function CursorPart({ numberInput, ...props }) {
	const cursor = usePart(numberInput, "scrub-area-cursor", {}, props, "span");
	return cursor && (0, import_react_dom.createPortal)(cursor, document.body);
}
//#endregion
export { NumberInput, NumberInputControl, NumberInputDecrement, NumberInputGroup, NumberInputIncrement, NumberInputScrubArea, NumberInputScrubAreaCursor, createNumberInputController };

//# sourceMappingURL=@ui-sdk_react_number-input.js.map