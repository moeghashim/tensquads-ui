"use client";
import { t as require_jsx_runtime } from "./jsx-runtime-BvRwSEMA.js";
import { t as definePrimitive } from "./primitive-JJVGzFyN.js";
import { t as bindPageLocale } from "./locale-DscsmXUk.js";
import { t as css } from "./inline-style-BikSWEpC.js";
import "./name-check-stub-bgRgLTFR.js";
import { t as flagWhileBound } from "./bound-keys-Q_8AC9rG.js";
import { n as createParts } from "./use-primitive-ByaYthYR.js";
import { a as gaugeSettings, c as labelledBy, i as gaugeAria, l as percentBetween, n as formatGaugeValue, o as indicatorStyle, r as gaugeApi, s as labelId, t as finite, u as roundPercent } from "./gauge-BC5fr2Ed.js";
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/components/progress/progress.js
var valueOf = (options) => options.value === null || options.value === void 0 ? null : finite(options.value, 0);
function percentOf(state) {
	return state.value === null ? null : percentBetween(state.value, state.min, state.max);
}
function statusOf(state) {
	if (state.value === null) return "indeterminate";
	return state.value >= state.max ? "complete" : "progressing";
}
function progressState(state) {
	return {
		value: state.value,
		percent: percentOf(state),
		status: statusOf(state)
	};
}
function statusAttrs(state) {
	const status = statusOf(state);
	return {
		"data-indeterminate": status === "indeterminate" ? "" : void 0,
		"data-progressing": status === "progressing" ? "" : void 0,
		"data-complete": status === "complete" ? "" : void 0
	};
}
var settings = (options) => ({
	...gaugeSettings(options),
	value: valueOf(options)
});
var progress = /* @__PURE__ */ definePrimitive({
	name: "progress",
	options: {
		min: "number",
		max: "number",
		format: "value",
		locale: "string",
		getValueLabel: "value",
		value: "number"
	},
	state: (options) => ({
		...settings(options),
		labels: 0,
		bound: false,
		pageLocale: null
	}),
	sync: settings,
	controlled: [],
	api: ({ store }) => gaugeApi(store),
	slots: (slot) => ({
		root: slot({
			role: "progressbar",
			state: progressState,
			attrs: (state, { id }) => {
				const percent = percentOf(state);
				return {
					...gaugeAria(state.value, state),
					"aria-labelledby": labelledBy(state, id),
					...statusAttrs(state),
					style: percent === null ? void 0 : css({ "--progress-value": `${roundPercent(percent)}%` })
				};
			},
			bind: (el, { store, id }) => {
				bindPageLocale(el, (pageLocale) => store.set({ pageLocale }));
				return flagWhileBound(store, "bound");
			}
		}),
		track: slot({
			state: progressState,
			attrs: statusAttrs
		}),
		indicator: slot({
			state: progressState,
			attrs: (state) => ({
				...statusAttrs(state),
				style: indicatorStyle(percentOf(state))
			})
		}),
		label: slot({
			state: progressState,
			attrs: (state, { id }) => ({
				id: labelId(id),
				...statusAttrs(state)
			}),
			bind: (_, { api }) => api.internal.label()
		}),
		value: slot({
			state: (state) => ({
				...progressState(state),
				text: formatGaugeValue(state.value, state)
			}),
			attrs: (state) => ({
				...statusAttrs(state),
				"aria-hidden": "true"
			})
		})
	})
});
//#endregion
//#region node_modules/.pnpm/@ui-sdk+react@0.1.0-beta.17_@types+react@19.3.0_@ui-sdk+core@0.1.0-beta.17_react-dom@19.2.3_react@19.2.3__react@19.2.3/node_modules/@ui-sdk/react/dist/progress.js
var import_jsx_runtime = require_jsx_runtime();
var parts = createParts(progress, {
	root: "div",
	track: "div",
	indicator: "div",
	label: "span",
	value: "span"
});
var Progress = parts.Root;
var ProgressTrack = parts.Track;
var ProgressIndicator = parts.Indicator;
var ProgressLabel = parts.Label;
var text = (state) => state.text;
function ProgressValue({ children = text, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(parts.Value, {
		...props,
		children
	});
}
//#endregion
export { Progress, ProgressIndicator, ProgressLabel, ProgressTrack, ProgressValue };

//# sourceMappingURL=@ui-sdk_react_progress.js.map