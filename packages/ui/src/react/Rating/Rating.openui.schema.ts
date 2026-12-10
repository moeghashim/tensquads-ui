import { z } from "zod/v4";

export const ratingProps = z
	.object({
		label: z.string().min(1),
		value: z.number().min(0).max(10).nullable().optional(),
		max: z.number().int().min(1).max(10).default(5),
		readOnly: z.boolean().default(false),
		disabled: z.boolean().default(false),
		name: z.string().min(1).optional(),
	})
	.refine(({ value, max }) => value == null || value <= max, "Initial value must not exceed maximum.")
	.refine(
		({ value, readOnly }) => value == null || readOnly || Number.isInteger(value),
		"Interactive ratings must use whole stars.",
	);

export const RatingOpenUISpec = {
	name: "Rating",
	description: "An accessible star rating control with neutral stars for collecting or displaying a score.",
	props: ratingProps,
};
