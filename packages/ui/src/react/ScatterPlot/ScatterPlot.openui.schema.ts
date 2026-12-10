import { z } from "zod/v4";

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

export const scatterPlotPropsSchema = z.object({
	points: z.array(pointSchema).min(1).describe("Data points plotted on the x and y axes"),
	xLabel: z.string().min(1).describe("Title for the horizontal axis"),
	yLabel: z.string().min(1).describe("Title for the vertical axis"),
	xDomain: domainSchema.nullable().optional().describe("Optional [min, max] range for the x axis"),
	yDomain: domainSchema.nullable().optional().describe("Optional [min, max] range for the y axis"),
	highlight: highlightSchema.nullable().optional().describe("Optional highlighted owner position"),
	selectedId: z.string().nullable().optional().describe("Optional initially selected point id"),
	label: z.string().nullable().optional().describe("Accessible name for the scatter plot region"),
});

export const ScatterPlotOpenUISpec = {
	name: "ScatterPlot",
	description:
		"A responsive scatter plot with HTML axis titles and tick labels, keyboard-selectable points in the chart data accent, and an optional highlighted owner position.",
	props: scatterPlotPropsSchema,
};
