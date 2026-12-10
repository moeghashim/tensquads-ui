import { z } from "zod/v4";

export const SwitchOpenUISpec = {
	name: "Switch",
	description:
		"An accessible switch for turning a setting on or off. Inside a Form it submits its named boolean value.",
	props: z.object({
		label: z.string().min(1),
		checked: z.boolean().default(false),
		disabled: z.boolean().default(false),
		name: z.string().min(1).optional(),
	}),
};
