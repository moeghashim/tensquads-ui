"use client";

import { createElement, useContext } from "react";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { OpenUILocaleContext } from "../../openui/locale.js";
import { registerComponent } from "../../openui/registration-store.js";
import { BarChart, type BarChartPoint } from "./BarChart.js";
import { BarChartOpenUISpec } from "./BarChart.openui.schema.js";

const groupThousands = new Intl.NumberFormat("en-US", { maximumFractionDigits: 20 }).format;
/** A range that holds no bar: without a highlight in the stream, no bar is highlighted. */
const NONE: [number, number] = [-1, -1];

function range(highlight: unknown, points: BarChartPoint[]): [number, number] {
	// A range that still streams in has one end.
	if (Array.isArray(highlight)) return highlight.length === 2 ? (highlight as [number, number]) : NONE;
	if (typeof highlight === "number") return [highlight, highlight];
	if (typeof highlight !== "string") return NONE;
	const index = points.findIndex((point) => point.label === highlight);
	return [index, index];
}

export const BarChartOpenUI: OpenUIComponentDefinition = defineComponent({
	...BarChartOpenUISpec,
	component: function OpenUIBarChart({ props }) {
		const contextLocale = useContext(OpenUILocaleContext);
		const locale = props.locale ?? contextLocale ?? "en";
		const points = props.points.filter((point) => typeof point?.label === "string");
		const chart = createElement(BarChart, {
			...props,
			points,
			highlight: range(props.highlight, points),
			locale,
			formatValue: locale === "ar" ? undefined : groupThousands,
		});
		if (!props.label) return chart;
		// The chart has the label as its name already, so the caption that shows it is not read again.
		return createElement(
			"div",
			{ className: "ts-titled-chart" },
			createElement("span", { className: "ts-titled-chart__title", "aria-hidden": true }, props.label),
			chart,
		);
	},
});
registerComponent(BarChartOpenUI);
