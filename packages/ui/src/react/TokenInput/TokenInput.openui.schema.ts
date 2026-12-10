import { z } from "zod/v4";

export const tokenInputProps = z.object({
	label: z.string().min(1),
	tokens: z.array(z.string().min(1)).max(20).default([]),
	placeholder: z.string().optional(),
	disabled: z.boolean().default(false),
	readOnly: z.boolean().default(false),
	name: z.string().min(1).optional(),
});

export const TokenInputOpenUISpec = {
	name: "TokenInput",
	description: "A text input that mixes editable text with removable tag tokens.",
	props: tokenInputProps,
};
