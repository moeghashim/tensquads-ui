"use client";
import { r as __toESM } from "./chunk-BoAXSpZd.js";
import { t as require_react } from "./react.js";
import { t as require_jsx_runtime } from "./jsx-runtime-BvRwSEMA.js";
import { a as deriveFromOptions, o as deriveState, s as createController, t as definePrimitive } from "./primitive-JJVGzFyN.js";
import { C as heldState, E as sameValue, _ as subscribe, x as selects } from "./part-hGjkjwsP.js";
import { r as isRTL } from "./env-j5_44IuU.js";
import { n as createChange, r as createCommit } from "./input-source-D3YsUL8V.js";
import { n as localeOf, t as bindPageLocale } from "./locale-DscsmXUk.js";
import { i as orientationOf } from "./collection-H8lk_zh3.js";
import { n as createDragSession } from "./pointer-BUfBIBhu.js";
import { t as css } from "./inline-style-BikSWEpC.js";
import { o as snapToStep, r as maxOnGrid, s as stepOnGrid, t as clamp } from "./steps-DiSv2-de.js";
import { T as keepsValueOnReset, a as bindValueInput, c as dispatchChange, p as isDisabled, r as bindInternals, u as formInternals } from "./form-Bamgn5O7.js";
import { n as formatNumber, t as displayOptions } from "./format-CW_bN4ju.js";
import { i as parseRange, t as stepFromKey } from "./keys-BeHGsQUu.js";
import { f as usePart, n as createParts, p as usePrimitive, r as extendHandle } from "./use-primitive-ByaYthYR.js";
import { a as useFieldControlId, i as useFieldControl, n as controlRender } from "./field-context-D3Lk3APG.js";
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/components/slider/slider-values.js
function thumbBounds(values, index, range) {
	return boundsBetween(index > 0 ? values[index - 1] : void 0, values[index + 1], range);
}
function boundsBetween(before, after, range) {
	const gap = range.minStepsBetweenThumbs * range.step;
	const end = maxOnGrid(range);
	const lower = clamp(before === void 0 ? range.min : before + gap, range.min, end);
	return {
		lower,
		upper: clamp(after === void 0 ? end : after - gap, lower, end)
	};
}
function moveThumb(values, index, target, range) {
	const { lower, upper } = thumbBounds(values, index, range);
	const next = clamp(snapToStep(target, range), lower, upper);
	if (next === values[index]) return values;
	const result = values.slice();
	result[index] = next;
	return result;
}
function normalizeValues(values, range) {
	return values.map((value) => clamp(value, range.min, range.max)).sort((a, b) => a - b);
}
function keyTarget(key, { shiftKey = false, rtl = false, orientation = "horizontal" } = {}, value, bounds, range) {
	const move = stepFromKey({
		key,
		shiftKey
	}, {
		orientation,
		dir: rtl ? "rtl" : "ltr"
	});
	if (!move) return null;
	if ("bound" in move) return move.bound === "min" ? bounds.lower : bounds.upper;
	return stepOnGrid(value, move, range);
}
function thumbForPress(values, pressed) {
	let nearest = 0;
	for (let index = 1; index < values.length; index++) if (Math.abs(values[index] - pressed) < Math.abs(values[nearest] - pressed)) nearest = index;
	const stack = stackAt(values, nearest);
	if (stack.length === 1) return {
		index: nearest,
		stack
	};
	if (pressed < values[nearest]) return {
		index: stack[0],
		stack
	};
	if (pressed > values[nearest]) return {
		index: stack[stack.length - 1],
		stack
	};
	return {
		index: null,
		stack
	};
}
function stackAt(values, index) {
	const stack = [];
	for (let other = 0; other < values.length; other++) if (values[other] === values[index]) stack.push(other);
	return stack;
}
function thumbForDirection(stack, direction) {
	return direction < 0 ? stack[0] : stack[stack.length - 1];
}
function percentOf(value, range) {
	if (!(range.max > range.min)) return 0;
	return roundPercent((clamp(value, range.min, range.max) - range.min) / (range.max - range.min) * 100);
}
function roundPercent(percent) {
	return Math.round(percent * 1e4) / 1e4;
}
function fractionAlong(point, box, { rtl = false, vertical = false } = {}) {
	const fraction = vertical ? (box.top + box.height - point.y) / box.height : rtl ? (box.left + box.width - point.x) / box.width : (point.x - box.left) / box.width;
	return Number.isFinite(fraction) ? clamp(fraction, 0, 1) : 0;
}
function valueAt(fraction, range) {
	return range.min + clamp(fraction, 0, 1) * (range.max - range.min);
}
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/components/slider/slider-api.js
var isLocked = (state) => isDisabled(state) || state.readOnly;
var valuesOf = (value) => Array.isArray(value) ? value : [value];
function thumbValuesOf(value) {
	const record = {};
	valuesOf(value).forEach((item, index) => record[index] = item);
	return record;
}
function holdsValue(thumbValues, value) {
	if (!Array.isArray(value)) return Object.is(thumbValues[0], value) && thumbValues[1] === void 0;
	return thumbValues[value.length] === void 0 && value.every((item, index) => Object.is(thumbValues[index], item));
}
var shaped = (values, like) => Array.isArray(like) ? values : values[0];
function rangeOf(state) {
	return {
		min: state.min,
		max: state.max,
		step: state.step,
		largeStep: state.largeStep,
		minStepsBetweenThumbs: state.minStepsBetweenThumbs
	};
}
function bounds(options) {
	return {
		min: options.min ?? 0,
		max: options.max ?? 100,
		step: options.step && options.step > 0 ? options.step : 1
	};
}
function normalized(value, options) {
	const range = bounds(options);
	return Array.isArray(value) ? normalizeValues(value, range) : clamp(value, range.min, range.max);
}
function settings(options) {
	const range = bounds(options);
	return {
		...range,
		largeStep: options.largeStep ?? range.step * 10,
		minStepsBetweenThumbs: options.minStepsBetweenThumbs ?? 0,
		orientation: orientationOf(options.orientation, "horizontal"),
		disabled: !!options.disabled,
		readOnly: !!options.readOnly,
		required: !!options.required,
		name: options.name,
		form: options.form,
		format: options.format,
		locale: options.locale
	};
}
function formatValue(value, state) {
	const format = typeof state.format === "function" ? state.format : displayOptions(state.format, state.step);
	return formatNumber(value, localeOf(state), format);
}
function formatRange(values) {
	return values.join("/");
}
function submitted(state) {
	return Array.isArray(state.value) ? formatRange(state.value) : String(state.value);
}
function sliderApiBody(context) {
	const { store, options, element } = context;
	const change = createChange(context);
	const commitValue = createCommit(context);
	const drags = createDragSession(context.onDestroy);
	let gesture;
	let keys;
	const range = () => rangeOf(store.get());
	const values = () => valuesOf(store.get().value);
	const formElement = () => {
		const root = element("root");
		return formInternals(root) ? root : element("input");
	};
	function setValues(next, reason, event, thumb, notify = true) {
		if (next === values()) return false;
		const done = change("value", shaped(next, store.get().value), {
			reason,
			event,
			thumb
		});
		if (done) {
			if (thumb !== null) store.set({ last: thumb });
			if (notify) dispatchChange(formElement(), ["input"]);
		}
		return done;
	}
	function commit(start, reason, event, thumb = null, notify = true) {
		const value = store.get().value;
		if (sameValue(start, value)) return;
		commitValue("value", value, {
			reason,
			event,
			thumb
		});
		if (notify) dispatchChange(formElement(), ["change"]);
	}
	const thumbInput = (index) => element("thumb-input", String(index));
	function setValue(value, reason, event) {
		const sorted = valuesOf(normalized(value, options()));
		const next = sorted.reduce((result, item, index) => moveThumb(result, index, item, range()), sorted);
		if (sameValue(next, values())) return false;
		return change("value", shaped(next.slice(), store.get().value), {
			reason,
			event,
			thumb: null
		});
	}
	const api = {
		getValue: () => store.get().value,
		setValue: (value, { reason = "imperative", event } = {}) => !isLocked(store.get()) && setValue(value, reason, event),
		focus: (thumb = 0) => thumbInput(thumb)?.focus(),
		internal: {
			press(event, control) {
				if (!drags.accepts(event) || isLocked(store.get()) || gesture) return;
				const rect = (element("track") ?? control).getBoundingClientRect();
				const rtl = isRTL(control);
				const vertical = store.get().orientation === "vertical";
				const at = (x, y) => valueAt(fractionAlong({
					x,
					y
				}, rect, {
					rtl,
					vertical
				}), range());
				const pressedThumb = event.target.closest("[data-slot=\"slider-thumb\"]");
				const thumb = pressedThumb && control.contains(pressedThumb) ? Number(pressedThumb.getAttribute("data-index") ?? 0) : null;
				event.preventDefault();
				thumbInput(api.internal.begin(at(event.clientX, event.clientY), thumb, event))?.focus({ preventScroll: true });
				drags.start(control, event, {
					onMove: (sample) => api.internal.move(at(sample.x, sample.y), sample.event),
					onEnd: (end) => api.internal.end(end)
				});
			},
			begin(pressed, thumb, event) {
				const start = store.get().value;
				let index;
				let stack;
				let offset = 0;
				if (thumb !== null) {
					stack = stackAt(values(), thumb);
					index = stack.length > 1 ? null : thumb;
					offset = pressed - values()[thumb];
				} else {
					({index, stack} = thumbForPress(values(), pressed));
					if (index !== null) setValues(moveThumb(values(), index, pressed, range()), "track-press", event, index);
				}
				const focused = index ?? stack[0];
				gesture = {
					index,
					stack,
					offset,
					start,
					reason: "track-press",
					event
				};
				store.set({ active: focused });
				return focused;
			},
			move(pressed, event) {
				if (!gesture) return;
				const target = pressed - gesture.offset;
				if (gesture.index === null) {
					const direction = Math.sign(target - values()[gesture.stack[0]]);
					if (direction === 0) return;
					gesture.index = thumbForDirection(gesture.stack, direction);
					thumbInput(gesture.index)?.focus({ preventScroll: true });
					store.set({ active: gesture.index });
				}
				if (setValues(moveThumb(values(), gesture.index, target, range()), "drag", event, gesture.index)) {
					gesture.reason = "drag";
					gesture.event = event;
				}
			},
			end(event) {
				const ended = gesture;
				gesture = void 0;
				store.set({ active: null });
				if (ended) commit(ended.start, ended.reason, event, ended.index);
			},
			adjust(index, target, event) {
				if (store.get().readOnly) return;
				const start = store.get().value;
				setValues(moveThumb(values(), index, target, range()), "accessibility-adjust", event, index, false);
				commit(start, "accessibility-adjust", event, index, false);
			},
			keydown(event, index, input) {
				const state = store.get();
				if (isDisabled(state)) return;
				const current = values()[index] ?? state.min;
				const target = keyTarget(event.key, {
					shiftKey: event.shiftKey,
					rtl: isRTL(input),
					orientation: state.orientation
				}, current, thumbBounds(values(), index, range()), range());
				if (target === null) return;
				event.preventDefault();
				if (state.readOnly) return;
				keys ??= {
					start: state.value,
					thumb: index
				};
				keys.event = event;
				setValues(moveThumb(values(), index, target, range()), "step-key", event, index);
			},
			commitKeys(event) {
				if (!keys) return;
				const { start, thumb, event: last } = keys;
				keys = void 0;
				commit(start, "step-key", event ?? last, thumb);
			},
			reset() {
				if (keepsValueOnReset(options().value, options().defaultValue)) return;
				change("value", store.get().initial, {
					reason: "reset",
					thumb: null
				});
			},
			restore(saved) {
				const parsed = parseRange(saved);
				if (parsed) setValue(shaped(parsed, store.get().value), "restore");
			},
			setFormDisabled(formDisabled) {
				store.set({ formDisabled });
			},
			submitted: () => store.get().name === void 0 ? null : submitted(store.get()),
			syncInput(input, index) {
				const { lower, upper } = thumbBounds(values(), index, range());
				const min = String(lower);
				const max = String(upper);
				const value = String(values()[index] ?? store.get().min);
				if (input.min !== min) input.min = min;
				if (input.max !== max) input.max = max;
				if (input.value !== value) input.value = value;
			}
		}
	};
	deriveFromOptions(context, ["value"], (synced, state, arriving) => {
		const { min, max } = bounds(arriving);
		if (arriving.value !== void 0 || !(min <= max)) return;
		const value = normalized(state.value, arriving);
		if (!sameValue(value, state.value)) return { value };
	});
	let made = {
		value: store.get().value,
		thumbValues: store.get().thumbValues
	};
	deriveState(context, ["thumbValues"], ({ value }) => {
		if (holdsValue(heldState(store).thumbValues, value)) return;
		if (!sameValue(value, made.value)) made = {
			value,
			thumbValues: thumbValuesOf(value)
		};
		return { thumbValues: made.thumbValues };
	});
	store.subscribe(() => {
		if (!gesture || !isLocked(store.get())) return;
		drags.cancel();
		api.internal.end();
	});
	return api;
}
var sliderApi = sliderApiBody;
//#endregion
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/components/slider/slider.js
function createSliderController() {
	return createController();
}
function valueAttribute(attribute) {
	const values = attribute === null ? null : parseRange(attribute);
	if (!values) return;
	return values.length === 1 ? values[0] : values;
}
function sliderState(state) {
	return {
		value: state.value,
		...sharedState(state)
	};
}
function sharedState(state) {
	return {
		disabled: isDisabled(state),
		readOnly: state.readOnly,
		required: state.required,
		dragging: state.active !== null,
		orientation: state.orientation
	};
}
var thumbValue = (state, index) => state.thumbValues[index] ?? state.min;
function dataAttrs(state) {
	return {
		"data-orientation": state.orientation,
		"data-disabled": isDisabled(state) ? "" : void 0,
		"data-readonly": state.readOnly ? "" : void 0,
		"data-required": state.required ? "" : void 0,
		"data-dragging": state.active !== null ? "" : void 0
	};
}
function thumbStyle(state, index, percent) {
	percent ||= 0;
	return css({
		position: "absolute",
		...state.orientation === "vertical" ? {
			bottom: `${percent}%`,
			left: "50%",
			translate: "-50% 50%"
		} : {
			"inset-inline": `calc(${percent}% - 50%) calc(50% - ${percent}%)`,
			"margin-inline": "auto",
			"justify-self": "center",
			top: "50%",
			translate: "0 -50%"
		},
		"z-index": state.active === index ? 2 : state.last === index ? 1 : void 0,
		"--slider-thumb-position": `${percent}%`
	});
}
function indicatorStyle(state) {
	const range = rangeOf(state);
	const all = valuesOf(state.value);
	const start = all.length > 1 ? percentOf(all[0], range) : 0;
	const end = percentOf(all[all.length - 1], range);
	const size = Math.round((end - start) * 1e4) / 1e4;
	const vertical = state.orientation === "vertical";
	return css({
		position: "absolute",
		[vertical ? "bottom" : "inset-inline-start"]: `${start}%`,
		[vertical ? "height" : "width"]: `${size}%`,
		...vertical ? {
			left: 0,
			right: 0
		} : {
			top: 0,
			bottom: 0
		},
		"--slider-indicator-start": `${start}%`,
		"--slider-indicator-size": `${size}%`
	});
}
var rangeInputStyle = css({
	position: "absolute",
	inset: 0,
	width: "100%",
	height: "100%",
	margin: 0,
	padding: 0,
	border: 0,
	opacity: 0,
	overflow: "hidden",
	"clip-path": "inset(50%)",
	"white-space": "nowrap",
	"pointer-events": "none"
});
var thumbInputId = (state, id, index) => index === 0 && state.thumbInputId || `${id}-thumb-${index}`;
var slider = /* @__PURE__ */ definePrimitive({
	name: "slider",
	options: {
		value: valueAttribute,
		defaultValue: valueAttribute,
		onValueChange: "callback",
		onValueCommit: "callback",
		min: "number",
		max: "number",
		step: "number",
		largeStep: "number",
		minStepsBetweenThumbs: "number",
		orientation: "string",
		disabled: "boolean",
		readOnly: "boolean",
		required: "boolean",
		name: "string",
		form: "string",
		format: "value",
		locale: "string",
		controller: "value",
		thumbInputId: "string"
	},
	state: (options) => {
		const initial = normalized(options.value ?? options.defaultValue ?? options.min ?? 0, options);
		return {
			...settings(options),
			value: initial,
			initial: normalized(options.defaultValue ?? initial, options),
			formDisabled: false,
			pageLocale: null,
			active: null,
			last: null,
			thumbValues: thumbValuesOf(initial),
			thumbInputId: options.thumbInputId ?? null
		};
	},
	sync: (options) => ({
		...settings(options),
		...options.defaultValue === void 0 ? {} : { initial: normalized(options.defaultValue, options) },
		...options.value === void 0 ? {} : { value: normalized(options.value, options) },
		...options.thumbInputId === void 0 ? {} : { thumbInputId: options.thumbInputId }
	}),
	commits: ["value"],
	api: sliderApi,
	slots: (slot) => ({
		root: slot({
			role: "group",
			state: sliderState,
			attrs: (state, { id }) => ({
				id: state.thumbInputId && valuesOf(state.value).length > 1 ? `${id}-group` : void 0,
				...dataAttrs(state)
			}),
			bind: (el, { api, store }) => {
				bindPageLocale(el, (pageLocale) => store.set({ pageLocale }));
				return bindInternals(el, {
					value: api.internal.submitted,
					state: () => submitted(store.get()),
					restore: api.internal.restore,
					valueMissing: () => false,
					message: () => "",
					anchor: () => el.querySelector("[data-slot=\"slider-thumb-input\"]") ?? el,
					focus: () => api.focus(),
					reset: api.internal.reset,
					disabled: api.internal.setFormDisabled,
					subscribe: store.subscribe
				});
			}
		}),
		control: slot({
			state: sliderState,
			attrs: (state) => ({
				...dataAttrs(state),
				style: "touch-action:none"
			}),
			on: { pointerdown: (event, { api, el }) => el && api.internal.press(event, el) }
		}),
		track: slot({
			state: sliderState,
			attrs: (state) => ({
				...dataAttrs(state),
				style: "position:relative"
			})
		}),
		indicator: slot({
			state: sliderState,
			attrs: (state) => ({
				...dataAttrs(state),
				style: indicatorStyle(state)
			})
		}),
		thumb: slot({
			props: { index: "number" },
			selects: selects({
				value: [],
				thumbValues: ({ props }) => [String(props.index ?? 0)],
				last: ({ props }) => [props.index ?? 0]
			}),
			state: (state, { props }) => {
				const index = props.index ?? 0;
				const value = thumbValue(state, index);
				return {
					...sharedState(state),
					index,
					thumbValue: value,
					percent: percentOf(value, rangeOf(state))
				};
			},
			attrs: (state, { props }) => {
				const index = props.index ?? 0;
				const percent = percentOf(thumbValue(state, index), rangeOf(state));
				return {
					...dataAttrs(state),
					"data-index": String(index),
					"data-dragging": state.active === index ? "" : void 0,
					style: thumbStyle(state, index, percent)
				};
			}
		}),
		"thumb-input": slot({
			role: "slider",
			focus: "native",
			keys: [
				"ArrowUp",
				"ArrowDown",
				"ArrowLeft",
				"ArrowRight",
				"shift+ArrowUp",
				"shift+ArrowDown",
				"shift+ArrowLeft",
				"shift+ArrowRight",
				"PageUp",
				"PageDown",
				"Home",
				"End"
			],
			props: { index: {
				kind: "number",
				from: "thumb"
			} },
			selects: selects({
				value: [],
				thumbValues: ({ props }) => {
					const index = props.index ?? 0;
					return [
						String(index - 1),
						String(index),
						String(index + 1)
					];
				},
				active: [],
				last: []
			}),
			attrs: (state, { id, props }) => {
				const index = props.index ?? 0;
				const value = thumbValue(state, index);
				const { lower, upper } = boundsBetween(state.thumbValues[index - 1], state.thumbValues[index + 1], rangeOf(state));
				return {
					type: "range",
					id: thumbInputId(state, id, index),
					min: String(lower),
					max: String(upper),
					step: String(state.step),
					value: String(value),
					"aria-valuenow": void 0,
					"aria-valuetext": formatValue(value, state),
					"aria-orientation": state.orientation,
					disabled: isDisabled(state) ? "" : void 0,
					"aria-readonly": state.readOnly ? "true" : void 0,
					"data-disabled": isDisabled(state) ? "" : void 0,
					"data-readonly": state.readOnly ? "" : void 0,
					style: rangeInputStyle
				};
			},
			on: {
				keydown: (event, { api, el, props }) => el && api.internal.keydown(event, props.index ?? 0, el),
				keyup: (event, { api }) => api.internal.commitKeys(event),
				focusout: (_, { api }) => api.internal.commitKeys(),
				input: (event, { api, el, props }) => {
					const input = el;
					api.internal.adjust(props.index ?? 0, input.valueAsNumber, event);
					api.internal.syncInput(input, props.index ?? 0);
				}
			},
			bind: (el, part) => {
				const { api, props } = part;
				const input = el;
				const index = props.index ?? 0;
				const write = () => api.internal.syncInput(input, index);
				write();
				const cleanups = [subscribe(part, write)];
				return () => cleanups.forEach((cleanup) => cleanup());
			}
		}),
		value: slot({
			role: "status",
			state: (state) => ({
				...sliderState(state),
				text: valuesOf(state.value).map((value) => formatValue(value, state)).join(" – ")
			}),
			attrs: (state, { id }) => ({
				for: valuesOf(state.value).map((_, index) => thumbInputId(state, id, index)).join(" "),
				"aria-live": "off",
				...dataAttrs(state)
			})
		}),
		input: slot({
			attrs: (state) => ({
				type: "hidden",
				name: state.name,
				value: submitted(state),
				form: state.form,
				disabled: state.disabled ? "" : void 0
			}),
			bind: (el, { api, store }) => bindValueInput(el, {
				value: () => submitted(store.get()),
				subscribe: store.subscribe,
				focus: () => api.focus(),
				reset: api.internal.reset,
				disabled: api.internal.setFormDisabled
			})
		})
	}),
	agent: { actions: ["setValue"] }
});
//#endregion
//#region node_modules/.pnpm/@ui-sdk+react@0.1.0-beta.17_@types+react@19.3.0_@ui-sdk+core@0.1.0-beta.17_react-dom@19.2.3_react@19.2.3__react@19.2.3/node_modules/@ui-sdk/react/dist/slider.js
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var parts = createParts(slider, {
	control: "div",
	track: "div",
	indicator: "div",
	value: "output"
});
var SliderContext = import_react.createContext(null);
function useSlider(part) {
	const context = import_react.useContext(SliderContext);
	if (!context) throw new Error(`${part} must be used inside <Slider>.`);
	return context;
}
function withAfter(children, after) {
	return (state) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [typeof children === "function" ? children(state) : children, after] });
}
function Slider({ value, defaultValue, onValueChange, onValueCommit, min, max, step, largeStep, minStepsBetweenThumbs, orientation, disabled, readOnly, required, name, form, format, locale, controller, debug, render, children, ...props }) {
	const field = useFieldControl();
	const controlId = useFieldControlId();
	const slider$1 = usePrimitive(slider, {
		value,
		defaultValue,
		onValueChange,
		onValueCommit,
		min,
		max,
		step,
		largeStep,
		minStepsBetweenThumbs,
		orientation,
		disabled: disabled || field?.disabled,
		readOnly,
		required,
		name: name ?? field?.name,
		form,
		format,
		locale,
		controller,
		debug,
		thumbInputId: controlId
	});
	const shape = value ?? defaultValue;
	const range = Array.isArray(shape) && shape.length > 1;
	const context = import_react.useMemo(() => extendHandle(slider$1, { field: range ? null : field }), [
		slider$1,
		range,
		field
	]);
	const root = {
		...props,
		children: withAfter(children, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HiddenInput, {})),
		render: controlRender(range ? field : null, "div", render)
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SliderContext.Provider, {
		value: context,
		children: usePart(slider$1, "root", {}, root)
	});
}
function HiddenInput() {
	return usePart(slider, "input", {}, {}, "input");
}
var SliderControl = parts.Control;
var SliderTrack = parts.Track;
var SliderIndicator = parts.Indicator;
function SliderThumb({ index = 0, children, "aria-label": label, "aria-labelledby": labelledBy, "aria-describedby": describedBy, ...props }) {
	const thumb = {
		index,
		id: String(index)
	};
	const input = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ThumbInput, {
		...thumb,
		"aria-label": label,
		"aria-labelledby": labelledBy,
		"aria-describedby": describedBy
	});
	return usePart(slider, "thumb", thumb, {
		...props,
		children: withAfter(children, input)
	});
}
function ThumbInput({ index, id, ...named }) {
	const { field } = useSlider("SliderThumb");
	const render = (input) => {
		const { value, ...rest } = field ? field.props(input) : input;
		return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
			...rest,
			defaultValue: value
		});
	};
	return usePart(slider, "thumb-input", {
		index,
		id
	}, {
		...named,
		render
	}, "input");
}
function SliderValue({ children = text, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(parts.Value, {
		...props,
		children
	});
}
var text = (state) => state.text;
//#endregion
export { Slider, SliderControl, SliderIndicator, SliderThumb, SliderTrack, SliderValue, createSliderController };

//# sourceMappingURL=@ui-sdk_react_slider.js.map