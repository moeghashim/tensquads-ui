"use client";

import { createElement, useContext } from "react";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { OpenUILocaleContext } from "../../openui/locale.js";
import { registerComponent } from "../../openui/registration-store.js";
import { groupThousands, TitledChart } from "../../openui/titled-chart.js";
import { LineChart, type LineChartSeries } from "./LineChart.js";
import { LineChartOpenUISpec } from "./LineChart.openui.schema.js";

/** A stream can hold a series with no values yet, or a value that is not complete. */
function complete(series: unknown): LineChartSeries[] {
	if (!Array.isArray(series)) return [];
	return series.flatMap((item, index) =>
		item && Array.isArray(item.values)
			? [
					{
						key: typeof item.key === "string" ? item.key : String(index),
						label: typeof item.label === "string" ? item.label : "",
						values: item.values.map((value: unknown) => (typeof value === "number" ? value : null)),
					},
				]
			: [],
	);
}

export const LineChartOpenUI: OpenUIComponentDefinition = defineComponent({
	...LineChartOpenUISpec,
	component: function OpenUILineChart({ props }) {
		const contextLocale = useContext(OpenUILocaleContext);
		const locale = props.locale ?? contextLocale ?? "en";
		return createElement(
			TitledChart,
			{ label: props.label },
			createElement(LineChart, {
				labels: Array.isArray(props.labels) ? props.labels.filter((label) => typeof label === "string") : [],
				series: complete(props.series),
				highlight: props.highlight,
				label: props.label,
				locale,
				formatValue: locale === "ar" ? undefined : groupThousands,
			}),
		);
	},
});
registerComponent(LineChartOpenUI);
