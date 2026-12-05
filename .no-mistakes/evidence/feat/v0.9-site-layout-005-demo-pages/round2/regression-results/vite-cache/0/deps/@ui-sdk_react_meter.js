"use client";
import { t as require_jsx_runtime } from "./jsx-runtime-BvRwSEMA.js";
import { t as definePrimitive } from "./primitive-JJVGzFyN.js";
import { t as bindPageLocale } from "./locale-DscsmXUk.js";
import { t as css } from "./inline-style-BikSWEpC.js";
import "./name-check-stub-bgRgLTFR.js";
import { t as flagWhileBound } from "./bound-keys-Q_8AC9rG.js";
import { n as createParts } from "./use-primitive-ByaYthYR.js";
import { a as gaugeSettings, c as labelledBy, i as gaugeAria, l as percentBetween, n as formatGaugeValue, o as indicatorStyle, r as gaugeApi, s as labelId, t as finite, u as roundPercent } from "./gauge-BC5fr2Ed.js";
//#region node_modules/.pnpm/@ui-sdk+core@0.1.0-beta.17/node_modules/@ui-sdk/core/dist/components/meter/meter.js
var percentOf = (state) => percentBetween(state.value, state.min, state.max);
function meterState(state) {
	return {
		value: state.value,
		percent: percentOf(state)
	};
}
function settings(options) {
	const shared = gaugeSettings(options);
	return {
		...shared,
		value: finite(options.value, shared.min)
	};
}
var meter = /* @__PURE__ */ definePrimitive({
	name: "meter",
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
			role: "meter",
			state: meterState,
			attrs: (state, { id }) => ({
				...gaugeAria(state.value, state),
				"aria-labelledby": labelledBy(state, id),
				style: css({ "--meter-value": `${roundPercent(percentOf(state))}%` })
			}),
			bind: (el, { store, id }) => {
				bindPageLocale(el, (pageLocale) => store.set({ pageLocale }));
				return flagWhileBound(store, "bound");
			}
		}),
		track: slot({ state: meterState }),
		indicator: slot({
			state: meterState,
			attrs: (state) => ({ style: indicatorStyle(percentOf(state)) })
		}),
		label: slot({
			state: meterState,
			attrs: (_, { id }) => ({ id: labelId(id) }),
			bind: (_, { api }) => api.internal.label()
		}),
		value: slot({
			state: (state) => ({
				...meterState(state),
				text: formatGaugeValue(state.value, state)
			}),
			attrs: () => ({ "aria-hidden": "true" })
		})
	})
});
//#endregion
//#region node_modules/.pnpm/@ui-sdk+react@0.1.0-beta.17_@types+react@19.3.0_@ui-sdk+core@0.1.0-beta.17_react-dom@19.2.3_react@19.2.3__react@19.2.3/node_modules/@ui-sdk/react/dist/meter.js
var import_jsx_runtime = require_jsx_runtime();
var parts = createParts(meter, {
	root: "div",
	track: "div",
	indicator: "div",
	label: "span",
	value: "span"
});
var Meter = parts.Root;
var MeterTrack = parts.Track;
var MeterIndicator = parts.Indicator;
var MeterLabel = parts.Label;
var text = (state) => state.text;
function MeterValue({ children = text, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(parts.Value, {
		...props,
		children
	});
}
//#endregion
export { Meter, MeterIndicator, MeterLabel, MeterTrack, MeterValue };

//# sourceMappingURL=@ui-sdk_react_meter.js.map