import { z } from "zod/v4";

export const BarChartOpenUISpec = {
	name: "BarChart",
	description: "A vertical chart of values over time, with optional stacked series.",
	props: z.object({
		points: z.array(
			z.object({
				label: z.string(),
				value: z.number().optional(),
				segments: z.array(z.object({ key: z.string(), value: z.number() })).optional(),
			}),
		),
		keys: z
			.array(
				z.object({
					key: z.string(),
					label: z.string(),
					tone: z.enum(["muted", "subtle", "strong", "success", "danger"]),
				}),
			)
			.optional(),
		highlight: z
			.tuple([z.number(), z.number()])
			.nullable()
			.optional()
			.describe("Inclusive 0-based [startIndex, endIndex] bar range to highlight"),
		label: z.string().optional(),
		locale: z.enum(["en", "ar"]).optional(),
	}),
};
