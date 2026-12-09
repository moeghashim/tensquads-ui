import { z } from "zod/v4";

export const BarsOpenUISpec = {
	name: "Bars",
	description: "Ranked horizontal bars or compact progress rows.",
	props: z.object({
		rows: z.array(
			z.object({
				label: z.string(),
				value: z.number().nonnegative(),
				display: z.string(),
				tone: z.enum(["default", "info"]).optional(),
			}),
		),
		style: z.enum(["ranked", "progress"]).optional(),
		caption: z.string().optional(),
	}),
};
