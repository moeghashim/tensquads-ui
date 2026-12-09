import { z } from "zod/v4";
import { AgentSlugSchema, AgentStateSchema } from "../../schemas/index.js";

const stageSchema = z.object({
	id: z.string().min(1).describe("Stable stage identifier"),
	label: z.string().min(1).describe("Short stage label"),
	owner: AgentSlugSchema.optional().describe("Optional squadmate slug who owns the stage"),
});
export const stageTrackPropsSchema = z.object({
	stages: z.array(stageSchema).min(1).describe("Ordered list of stages"),
	activeStageId: z.string().min(1).describe("Identifier of the current active stage"),
	title: z.string().min(1).optional().describe("Optional heading for the current stage"),
	ownerTag: z.string().min(1).optional().describe("Optional owner label shown in an info badge"),
	activeState: AgentStateSchema.optional().describe("Optional loop state for the active stage owner"),
});

export const StageTrackOpenUISpec = {
	name: "StageTrack",
	description:
		"An ordered stage progress track with squadmate owners, filled completed segments, and an active stage.",
	props: stageTrackPropsSchema,
};
