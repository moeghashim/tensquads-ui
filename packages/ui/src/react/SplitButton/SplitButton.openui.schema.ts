import { z } from "zod/v4";

const itemSchema = z.object({
	label: z.string().min(1).describe("Menu option label"),
	value: z.string().min(1).describe("Option value emitted on selection"),
	destructive: z.boolean().default(false).describe("Marks a destructive option"),
	disabled: z.boolean().default(false).describe("Disables this option"),
	separatorBefore: z.boolean().default(false).describe("Draws a separator before this option"),
	confirm: z
		.string()
		.min(1)
		.optional()
		.describe("Sentence naming the effect; requires a person's confirmation before an agent runs this option"),
});
export const propsSchema = z.object({
	label: z.string().min(1).describe("Primary button label"),
	items: z.array(itemSchema).min(1).max(6).describe("Secondary menu options"),
	variant: z.enum(["solid", "soft"]).default("solid"),
	menuLabel: z.string().min(1).optional().describe("Accessible label for the dropdown trigger"),
	disabled: z.boolean().default(false),
});

export const SplitButtonOpenUISpec = {
	name: "SplitButton",
	description: "A primary action button paired with an attached dropdown menu of up to six secondary options.",
	props: propsSchema,
};
