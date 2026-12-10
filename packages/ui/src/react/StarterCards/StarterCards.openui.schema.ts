import { z } from "zod/v4";

const starterItemSchema = z.object({
	id: z.string().min(1).optional(),
	title: z.string().min(1).describe("Short starter prompt title"),
	description: z.string().min(1).optional().describe("One-line description of the task"),
	prompt: z.string().min(1).optional().describe("Prompt sent as the next user turn when selected"),
	icon: z.enum(["bar-chart", "inbox", "shield", "file-text", "code", "clock"]).optional(),
});
const propsSchema = z.object({
	items: z.array(starterItemSchema).min(1).describe("Starter prompt cards"),
	label: z.string().min(1).optional().describe("Accessible name for the starter cards group"),
});

export const StarterCardsOpenUISpec = {
	name: "StarterCards",
	description: "A grid of starting prompt cards for an empty chat that send the chosen prompt as a chat action turn.",
	props: propsSchema,
};
