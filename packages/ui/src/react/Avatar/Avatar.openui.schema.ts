import { z } from "zod/v4";
import { AgentSlugSchema, AgentStateSchema } from "../../schemas/index.js";

export const avatarPropsSchema = z.object({
	alt: z.string().nullable().optional().describe("Accessible name of the person or agent"),
	src: z.string().nullable().optional().describe("Image URL for the avatar"),
	initials: z.string().nullable().optional().describe("Fallback initials when no image or squadmate is shown"),
	squadmate: AgentSlugSchema.nullable().optional().describe("Squadmate character slug"),
	state: AgentStateSchema.nullable().optional().describe("Agent loop state when rendering a squadmate"),
	size: z.enum(["sm", "md", "lg"]).default("md").describe("Avatar size: sm (24 px), md (32 px), or lg (40 px)"),
	presence: z.enum(["online", "away", "offline"]).nullable().optional().describe("Optional presence indicator"),
});

export const AvatarOpenUISpec = {
	name: "Avatar",
	description: "An image, squadmate, or initials badge for a person or agent, with optional presence.",
	props: avatarPropsSchema,
};
