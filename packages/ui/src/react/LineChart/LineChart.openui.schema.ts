import { z } from "zod/v4";

export const LineChartOpenUISpec = {
	name: "LineChart",
	description:
		"Lines over time. One or two series, never more: the period asked about, then the period it is compared with, drawn dashed. null is a missing value.",
	props: z.object({
		labels: z.array(z.string()).describe("One label for each place on the time axis, oldest first"),
		series: z
			.array(z.object({ key: z.string().optional(), label: z.string(), values: z.array(z.number().nullable()) }))
			.min(1)
			.max(2)
			.describe("One or two series; values are in the order of labels"),
		highlight: z
			.union([z.number(), z.string()])
			.nullable()
			.optional()
			.describe("A point to mark: its label or 0-based index"),
		label: z.string().optional(),
		locale: z.enum(["en", "ar"]).optional(),
	}),
};
