import { z } from "zod/v4";

export const AutocompleteOpenUISpec = {
	name: "Autocomplete",
	description: "A free-text input with inline typeahead suggestions.",
	props: z.object({
		label: z.string().min(1),
		suggestions: z.array(z.string().min(1)).min(1).max(30),
		value: z.string().default(""),
		placeholder: z.string().optional(),
		disabled: z.boolean().default(false),
		name: z.string().min(1).optional(),
	}),
};
