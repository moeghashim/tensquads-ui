import { useIsStreaming } from "@openuidev/react-lang";
import { createElement, useContext } from "react";
import { z } from "zod/v4";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { OpenUILocaleContext } from "../../openui/locale.js";
import { registerComponent } from "../../openui/registration-store.js";
import { ScatterPlot } from "./ScatterPlot.js";

const pointSchema = z.object({
	id: z.string().min(1).describe("Stable identifier for the point"),
	label: z.string().min(1).describe("Point name"),
	x: z.number().describe("Numeric x-axis value"),
	y: z.number().describe("Numeric y-axis value"),
	detail: z.string().min(1).optional().describe("Optional short detail shown when the point is selected"),
});

const domainSchema = z.tuple([z.number(), z.number()]);

const highlightSchema = z.object({
	x: z.number().describe("Numeric x-axis value for the highlighted owner position"),
	y: z.number().describe("Numeric y-axis value for the highlighted owner position"),
	label: z.string().min(1).describe("Label for the highlighted position, such as 'Your spot'"),
});

const scatterPlotPropsSchema = z.object({
	points: z.array(pointSchema).min(1).describe("Data points plotted on the x and y axes"),
	xLabel: z.string().min(1).describe("Title for the horizontal axis"),
	yLabel: z.string().min(1).describe("Title for the vertical axis"),
	xDomain: domainSchema.nullable().optional().describe("Optional [min, max] range for the x axis"),
	yDomain: domainSchema.nullable().optional().describe("Optional [min, max] range for the y axis"),
	highlight: highlightSchema.nullable().optional().describe("Optional highlighted owner position"),
	selectedId: z.string().nullable().optional().describe("Optional initially selected point id"),
	label: z.string().nullable().optional().describe("Accessible name for the scatter plot region"),
});

function ScatterPlotOpenUIView({ props }: { props: z.infer<typeof scatterPlotPropsSchema> }) {
	const locale = useContext(OpenUILocaleContext);
	const streaming = useIsStreaming();
	const parsed = scatterPlotPropsSchema.safeParse(props);
	if (!parsed.success) {
		if (streaming) return null;
		throw parsed.error;
	}
	const data = parsed.data;
	return createElement(ScatterPlot, {
		key: JSON.stringify(data.selectedId),
		points: data.points,
		xLabel: data.xLabel,
		yLabel: data.yLabel,
		xDomain: data.xDomain ?? undefined,
		yDomain: data.yDomain ?? undefined,
		highlight: data.highlight ?? undefined,
		defaultSelectedId: data.selectedId,
		label: data.label ?? undefined,
		locale,
	});
}

export const ScatterPlotOpenUI: OpenUIComponentDefinition = defineComponent({
	name: "ScatterPlot",
	description:
		"A responsive scatter plot with HTML axis titles and tick labels, keyboard-selectable points in the chart data accent, and an optional highlighted owner position.",
	props: scatterPlotPropsSchema,
	component: ScatterPlotOpenUIView,
});

registerComponent(ScatterPlotOpenUI);
