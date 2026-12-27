import { z } from "zod/v4";

export const radioProps = z
	.object({
		label: z.string().min(1),
		options: z
			.array(z.string().min(1))
			.min(2)
			.max(6)
			.refine((options) => new Set(options).size === options.length, "Options must be distinct."),
		value: z.string().optional(),
		disabled: z.boolean().default(false),
		name: z.string().min(1).optional(),
	})
	.refine(
		({ options, value }) => value === undefined || options.includes(value),
		"Initial value must be one of the options.",
	);

export const RadioOpenUISpec = {
	name: "Radio",
	description:
		"An accessible single-choice radio group. Inside a Form it submits the selected option by name. 2 to 6 distinct options; value must be one of them.",
	props: radioProps,
};
