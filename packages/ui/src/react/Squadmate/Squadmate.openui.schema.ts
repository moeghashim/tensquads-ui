import { z } from "zod/v4";
import { AgentSlugSchema, AgentStateSchema, LocaleSchema } from "../../schemas/index.js";

export const SquadmateOpenUISpec = {
	name: "Squadmate",
	description: "An accessible image of a tensquads agent in a loop state.",
	props: z.object({
		agent: AgentSlugSchema.describe("Character slug"),
		state: AgentStateSchema.describe("Agent loop state"),
		size: z.number().positive().default(64).describe("Image width and height in pixels"),
		locale: LocaleSchema.default("en").describe("Locale for the accessible image name"),
		animated: z.boolean().default(false).describe("Animate a single active squadmate"),
	}),
};
