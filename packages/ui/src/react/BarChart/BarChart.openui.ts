"use client";

import { createElement, useContext } from "react";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { OpenUILocaleContext } from "../../openui/locale.js";
import { registerComponent } from "../../openui/registration-store.js";
import { BarChart, type BarChartPoint } from "./BarChart.js";
import { BarChartOpenUISpec } from "./BarChart.openui.schema.js";
import { inTimeOrder } from "./time-order.js";

const groupThousands = new Intl.NumberFormat("en-US", { maximumFractionDigits: 20 }).format;
/** A range that holds no bar. */
const NONE: [number, number] = [-1, -1];

function range(highlight: unknown, points: BarChartPoint[]): [number, number] | undefined {
	if (Array.isArray(highlight)) return highlight as [number, number];
	if (typeof highlight === "number") return [highlight, highlight];
	const labels = points.map((point) => point.label);
	if (typeof highlight === "string") {
		const index = labels.indexOf(highlight);
		return [index, index];
	}
	return inTimeOrder(labels) === false ? NONE : undefined;
}

export const BarChartOpenUI: OpenUIComponentDefinition = defineComponent({
	...BarChartOpenUISpec,
	component: function OpenUIBarChart({ props }) {
		const contextLocale = useContext(OpenUILocaleContext);
		const locale = props.locale ?? contextLocale ?? "en";
		const points = props.points.filter((point) => typeof point?.label === "string");
		return createElement(BarChart, {
			...props,
			points,
			highlight: range(props.highlight, points),
			locale,
			formatValue: locale === "ar" ? undefined : groupThousands,
		});
	},
});
registerComponent(BarChartOpenUI);
