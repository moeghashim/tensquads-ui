import { z } from "zod/v4";

const itemSchema = z.object({
	id: z.string().min(1).optional(),
	label: z.string().min(1).describe("Visible pill label"),
	prompt: z.string().min(1).optional().describe("Prompt sent as the next user turn when selected"),
});
const propsSchema = z.object({
	items: z.array(itemSchema).min(1).describe("Follow-up suggestion pills"),
	label: z.string().min(1).optional().describe("Accessible name for the suggestion group"),
});

export const SuggestionsOpenUISpec = {
	name: "Suggestions",
	description: "A row of follow-up prompt pills that send the chosen prompt as a chat action turn.",
	props: propsSchema,
};
