import { z } from "zod/v4";

export const BarsPropsSchema = z.object({
	rows: z.array(
		z.object({
			label: z.string(),
			value: z.number().nonnegative(),
			display: z.string(),
			tone: z.enum(["default", "info"]).optional(),
			highlight: z.boolean().optional(),
		}),
	),
	style: z.enum(["ranked", "progress"]).nullable().optional(),
	caption: z.string().nullable().optional(),
	target: z
		.object({
			value: z.number().nonnegative(),
			label: z.string().min(1),
		})
		.nullable()
		.optional(),
	highlightLabel: z.string().min(1).nullable().optional(),
	locale: z.enum(["en", "ar"]).nullable().optional(),
});

export const BarsOpenUISpec = {
	name: "Bars",
	description: "Ranked horizontal bars or compact progress rows, with optional highlighted row and target marker. highlightLabel is a word such as \"You\" or \"Best\", not the name of the row.",
	props: BarsPropsSchema,
};
