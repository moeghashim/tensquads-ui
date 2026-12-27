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
			.union([z.tuple([z.number(), z.number()]), z.number(), z.string()])
			.nullable()
			.optional()
			.describe("A bar to highlight: its label or 0-based index, or an inclusive [startIndex, endIndex] range"),
		label: z.string().optional(),
		locale: z.enum(["en", "ar"]).optional(),
	}),
};
