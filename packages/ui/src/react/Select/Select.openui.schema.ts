import { z } from "zod/v4";

export const selectProps = z
	.object({
		label: z.string().min(1),
		options: z
			.array(z.string().min(1))
			.min(1)
			.max(20)
			.refine((options) => new Set(options).size === options.length, "Options must be distinct."),
		value: z.string().optional(),
		placeholder: z.string().optional(),
		disabled: z.boolean().default(false),
		name: z.string().min(1).optional(),
	})
	.refine(
		({ options, value }) => value === undefined || options.includes(value),
		"Initial value must be one of the options.",
	);

export const SelectOpenUISpec = {
	name: "Select",
	description:
		"An accessible dropdown select for choosing one option from a list. 1 to 20 distinct options; value must be one of them.",
	props: selectProps,
};
