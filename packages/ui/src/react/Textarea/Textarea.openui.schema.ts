import { z } from "zod/v4";

export const textareaProps = z.object({
	label: z.string().min(1),
	placeholder: z.string().optional(),
	value: z.string().optional(),
	maxLength: z.number().int().positive().optional(),
	rows: z.number().int().min(1).max(20).optional(),
	disabled: z.boolean().default(false),
	readOnly: z.boolean().default(false),
	name: z.string().min(1).optional(),
});

export const TextareaOpenUISpec = {
	name: "Textarea",
	description: "A multi-line text input for notes, instructions, and descriptions.",
	props: textareaProps,
};
