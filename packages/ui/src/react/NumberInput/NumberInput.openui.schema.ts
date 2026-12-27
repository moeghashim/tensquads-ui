import { z } from "zod/v4";

export const numberInputProps = z
	.object({
		label: z.string().min(1),
		value: z.number().nullable().optional(),
		min: z.number().optional(),
		max: z.number().optional(),
		step: z.number().positive().default(1),
		disabled: z.boolean().default(false),
		readOnly: z.boolean().default(false),
		name: z.string().min(1).optional(),
	})
	.refine(({ min, max }) => min === undefined || max === undefined || min <= max, "Minimum must not exceed maximum.")
	.refine(
		({ value, min, max }) =>
			value === undefined ||
			value === null ||
			((min === undefined || value >= min) && (max === undefined || value <= max)),
		"Initial value must be within bounds.",
	);

export const NumberInputOpenUISpec = {
	name: "NumberInput",
	description:
		"A numeric input with tabular digits and decrement and increment stepper buttons. value must be between min and max.",
	props: numberInputProps,
};
