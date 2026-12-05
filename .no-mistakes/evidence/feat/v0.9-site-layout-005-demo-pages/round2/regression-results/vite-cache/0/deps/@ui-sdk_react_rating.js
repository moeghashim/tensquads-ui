"use client";
import { r as __toESM } from "./chunk-BoAXSpZd.js";
import { t as require_react } from "./react.js";
import { t as require_jsx_runtime } from "./jsx-runtime-BvRwSEMA.js";
import { s as createController, t as definePrimitive } from "./primitive-JJVGzFyN.js";
import { p as isDisabled } from "./form-Bamgn5O7.js";
import { f as usePart, p as usePrimitive } from "./use-primitive-ByaYthYR.js";
import { n as controlRender, o as useJoinField, t as FieldContext } from "./field-context-D3Lk3APG.js";
import { c as syncRadioGroup, n as radioGroupAttrs, o as radioGroupApi, r as radioSlots, s as radioGroupState, t as bindRadioGroup } from "./radio-parts-D7Z646PI.js";
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/components/rating/rating.js
function createRatingController() {
	return createController();
}
var slotNames = {
	group: "root",
	item: "radio"
};
var defaultLabel = (value) => value === 1 ? "1 star" : `${value} stars`;
var keyOf = (value) => value === void 0 ? void 0 : value === null ? null : String(value);
var scoreOf = (key) => key == null ? null : Number(key);
function ratingItemValues(index, step = 1) {
	const parts = partsPerStar(step);
	return Array.from({ length: parts }, (_, part) => Number((index - 1 + (part + 1) / parts).toFixed(4)));
}
var partsPerStar = (step) => Math.max(1, Math.round(1 / step));
function radioOptions(options) {
	const { onValueChange } = options;
	return {
		value: keyOf(options.value),
		defaultValue: keyOf(options.defaultValue),
		onValueChange: onValueChange && ((key, details) => onValueChange(scoreOf(key), details)),
		disabled: options.disabled,
		readOnly: options.readOnly,
		required: options.required,
		name: options.name,
		form: options.form,
		loop: options.loop ?? false
	};
}
var fillOf = (state, index) => {
	const shown = scoreOf(state.highlighted) ?? scoreOf(state.value) ?? 0;
	return Math.min(1, Math.max(0, Number((shown - (index - 1)).toFixed(4))));
};
function itemState(state, index) {
	const highlighted = scoreOf(state.highlighted);
	return {
		index,
		fill: fillOf(state, index),
		checked: state.value !== null && Math.ceil(Number(state.value)) === index,
		highlighted: highlighted !== null && index <= Math.ceil(highlighted),
		disabled: isDisabled(state),
		readOnly: state.readOnly
	};
}
var labelSettings = (options) => ({
	max: options.max ?? 5,
	getValueLabel: options.getValueLabel
});
var labelOf = (state, value) => (state.getValueLabel ?? defaultLabel)(value, state.max);
var interactive = (state) => !isDisabled(state) && !state.readOnly;
function ratingApiBody(context) {
	const { store, options } = context;
	const radio = radioGroupApi({
		...context,
		options: () => radioOptions(options()),
		onOptions: (listener) => context.onOptions((next, synced) => listener(radioOptions(next), synced))
	}, slotNames);
	return {
		...radio,
		getValue: () => scoreOf(radio.getValue()),
		setValue: (value, details) => radio.setValue(keyOf(value) ?? null, details),
		internal: {
			...radio.internal,
			check: (key, details) => radio.setValue(key === store.get().value && options().deselectable ? null : key, details),
			highlight(key) {
				if (store.get().highlighted !== key) store.set({ highlighted: key });
			},
			max: () => options().max ?? 5,
			partsPerStar: () => partsPerStar(options().step ?? 1),
			values: (index) => ratingItemValues(index, options().step ?? 1)
		}
	};
}
var rating = /* @__PURE__ */ definePrimitive({
	name: "rating",
	options: {
		value: "number",
		defaultValue: "number",
		onValueChange: "callback",
		max: "number",
		step: "number",
		deselectable: "boolean",
		disabled: "boolean",
		readOnly: "boolean",
		required: "boolean",
		name: "string",
		form: "string",
		loop: "boolean",
		getValueLabel: "value",
		controller: "value"
	},
	state: (options) => ({
		...radioGroupState(radioOptions(options), { highlighted: null }),
		...labelSettings(options)
	}),
	sync: (options) => ({
		...syncRadioGroup(radioOptions(options)),
		...labelSettings(options)
	}),
	api: ratingApiBody,
	slots: (slot) => {
		const { item, input } = radioSlots(slot, () => ({}), (state, key, api) => {
			const parts = api.internal.partsPerStar();
			const value = Number(key);
			const part = Math.round((value - Math.ceil(value) + 1) * parts);
			return {
				"aria-label": labelOf(state, value),
				style: `position:absolute;inset-block:0;inset-inline-start:${(part - 1) / parts * 100}%;width:${100 / parts}%;margin:0;padding:0;border:0;background:none`,
				...state.readOnly ? {
					"aria-hidden": "true",
					tabindex: "-1"
				} : {}
			};
		});
		return {
			root: slot({
				role: (state) => state.readOnly ? "img" : "radiogroup",
				roles: ["radiogroup", "img"],
				keys: { none: "Focus stays on a star's radio, whose keydown handles them." },
				state: (state) => ({
					value: scoreOf(state.value),
					highlighted: scoreOf(state.highlighted),
					disabled: isDisabled(state),
					readOnly: state.readOnly,
					required: state.required
				}),
				attrs: (state, { api }) => state.readOnly ? {
					"aria-label": labelOf(state, scoreOf(state.value) ?? 0),
					"data-readonly": "",
					"data-disabled": isDisabled(state) ? "" : void 0,
					"data-required": state.required ? "" : void 0
				} : radioGroupAttrs(state),
				on: {
					pointermove: (event, { api, store }) => {
						if (event.pointerType === "touch" || !interactive(store.get())) return;
						const radio = event.target.closest?.("[role=\"radio\"]");
						const over = api.internal.roving.items().find((entry) => entry.el === radio);
						if (over && !api.internal.itemProps(over.key).disabled) api.internal.highlight(over.key);
					},
					pointerleave: (_event, { api }) => api.internal.highlight(null)
				},
				bind: (el, { api, store }) => bindRadioGroup(el, api, store)
			}),
			item: slot({
				props: { index: "number" },
				state: (state, { props }) => itemState(state, props.index),
				attrs: (state, { props }) => {
					const { fill, checked, highlighted, disabled, readOnly } = itemState(state, props.index);
					return {
						"data-filled": fill === 1 ? "" : void 0,
						"data-partial": fill > 0 && fill < 1 ? "" : void 0,
						"data-checked": checked ? "" : void 0,
						"data-highlighted": highlighted ? "" : void 0,
						"data-disabled": disabled ? "" : void 0,
						"data-readonly": readOnly ? "" : void 0,
						style: `position:relative;--rating-fill:${fill}`
					};
				}
			}),
			radio: item,
			input
		};
	},
	agent: {
		actions: ["setValue"],
		closed: true
	}
});
//#endregion
//#region node_modules/.pnpm/@ui-sdk+react@0.1.0-beta.17_@types+react@19.3.0_@ui-sdk+core@0.1.0-beta.17_react-dom@19.2.3_react@19.2.3__react@19.2.3/node_modules/@ui-sdk/react/dist/rating.js
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var ItemContext = import_react.createContext(null);
function Rating({ value, defaultValue, onValueChange, max = 5, step = 1, deselectable, disabled, readOnly, required, name, form, loop, getValueLabel, controller, debug, render, children, ...props }) {
	const field = useJoinField(import_react.useContext(FieldContext));
	const control = usePrimitive(rating, {
		value,
		defaultValue,
		onValueChange,
		max,
		step,
		deselectable,
		disabled: disabled || field?.disabled,
		readOnly,
		required,
		name: name ?? field?.name,
		form,
		loop,
		getValueLabel,
		controller,
		debug
	});
	const stars = Array.from({ length: max }, (_, at) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ItemContext.Provider, {
		value: {
			index: at + 1,
			step
		},
		children: children ?? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RatingItem, {})
	}, at));
	return usePart(control, "root", {}, {
		...props,
		render: controlRender(field, "div", render),
		children: stars
	});
}
function RatingRadio({ value }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [usePart(rating, "radio", { value }, {}, "button"), usePart(rating, "input", { value }, {}, "input")] });
}
function RatingItem({ children, ...props }) {
	const item = import_react.useContext(ItemContext);
	if (!item) throw new Error("RatingItem must be used inside <Rating>.");
	const radios = ratingItemValues(item.index, item.step).map((score) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RatingRadio, { value: String(score) }, score));
	return usePart(rating, "item", { index: item.index }, {
		...props,
		children: (state) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [typeof children === "function" ? children(state) : children, radios] })
	}, "span");
}
//#endregion
export { Rating, RatingItem, createRatingController };

//# sourceMappingURL=@ui-sdk_react_rating.js.map