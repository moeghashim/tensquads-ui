import { z } from "zod/v4";
import { AgentSlugSchema, AgentStateSchema } from "../../schemas/index.js";

const avatarStackItemSchema = z.object({
	id: z.string().min(1).describe("Stable identifier for the member"),
	alt: z.string().nullable().optional().describe("Accessible name of the person or agent"),
	src: z.string().nullable().optional().describe("Image URL"),
	initials: z.string().nullable().optional().describe("Fallback initials"),
	squadmate: AgentSlugSchema.nullable().optional().describe("Squadmate character slug"),
	state: AgentStateSchema.nullable().optional().describe("Agent loop state"),
	presence: z.enum(["online", "away", "offline"]).nullable().optional().describe("Presence status"),
});
export const avatarStackPropsSchema = z.object({
	label: z.string().nullable().optional().describe("Accessible label for the avatar stack"),
	items: z.array(avatarStackItemSchema).min(1).describe("Members shown in the stack"),
	max: z.number().int().min(1).nullable().optional().describe("Maximum visible avatars before overflow"),
	overflow: z.number().int().min(0).nullable().optional().describe("Additional overflow count"),
	size: z.enum(["sm", "md", "lg"]).default("md").describe("Avatar size"),
});

export const AvatarStackOpenUISpec = {
	name: "AvatarStack",
	description: "An overlapping row of avatars with presence dots and an overflow count.",
	props: avatarStackPropsSchema,
};
