import { z } from "zod/v4";

export const comboboxProps = z
	.object({
		label: z.string().min(1),
		options: z
			.array(z.string().min(1))
			.min(1)
			.max(30)
			.refine((options) => new Set(options).size === options.length, "Options must be distinct."),
		value: z.string().optional(),
		placeholder: z.string().optional(),
		emptyText: z.string().optional(),
		disabled: z.boolean().default(false),
		name: z.string().min(1).optional(),
	})
	.refine(
		({ options, value }) => value === undefined || options.includes(value),
		"Initial value must be one of the options.",
	);

export const ComboboxOpenUISpec = {
	name: "Combobox",
	description: "A filterable combobox for searching and selecting an option from a list.",
	props: comboboxProps,
};
