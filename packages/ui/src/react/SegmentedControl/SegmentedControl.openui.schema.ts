import { z } from "zod/v4";

const segmentedProps = z
	.object({
		label: z.string().min(1),
		options: z
			.array(z.string().min(1))
			.min(2)
			.max(4)
			.refine((options) => new Set(options).size === options.length, "Options must be distinct."),
		value: z.string().optional(),
		disabled: z.boolean().default(false),
		name: z.string().min(1).optional(),
	})
	.refine(
		({ options, value }) => value === undefined || options.includes(value),
		"Initial value must be one of the options.",
	);

export const SegmentedControlOpenUISpec = {
	name: "SegmentedControl",
	description:
		"An accessible exclusive selection control for two or more modes. Inside a Form it submits its selected value by name. 2 to 4 distinct options; value must be one of them.",
	props: segmentedProps,
};
