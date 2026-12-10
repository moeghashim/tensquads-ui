import { z } from "zod/v4";

export const FieldOpenUISpec = {
	name: "Field",
	description: "A labeled text input with optional description and validation message.",
	props: z.object({
		label: z.string().min(1).describe("Visible field label"),
		name: z.string().min(1),
		placeholder: z.string().optional(),
		value: z.string().optional(),
		description: z.string().optional(),
		error: z.string().optional(),
		disabled: z.boolean().default(false),
		readOnly: z.boolean().default(false),
	}),
};
