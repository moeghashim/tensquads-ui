import { z } from "zod/v4";

export const CheckboxOpenUISpec = {
	name: "Checkbox",
	description: "An accessible checkbox for toggling a choice. Inside a Form it submits its named boolean value.",
	props: z.object({
		label: z.string().min(1),
		checked: z.boolean().default(false),
		disabled: z.boolean().default(false),
		name: z.string().min(1).optional(),
	}),
};
