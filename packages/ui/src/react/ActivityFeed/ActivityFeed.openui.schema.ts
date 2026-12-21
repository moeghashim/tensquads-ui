import { z } from "zod/v4";
import { AgentSlugSchema } from "../../schemas/index.js";

const activityFeedStepSchema = z.object({
	id: z.string().min(1).describe("Stable identifier for the step"),
	label: z.string().min(1).describe("Short description of the step"),
	state: z.enum(["queued", "running", "done"]).describe("Current state of the step"),
	count: z.number().finite().nullable().optional().describe("Optional live count for the step"),
	countLabel: z.string().nullable().optional().describe("Optional unit or label shown beside the count"),
	detail: z.string().nullable().optional().describe("Optional secondary detail line such as a source"),
});

export const activityFeedPropsSchema = z.object({
	heading: z.string().min(1).describe("Heading for the activity feed"),
	steps: z
		.array(activityFeedStepSchema)
		.min(1)
		.describe("Ordered activity steps whose states and counts update as work progresses"),
	squadmate: AgentSlugSchema.nullable().optional().describe("Optional squadmate slug shown in the matching state"),
	subtitle: z.string().nullable().optional().describe("Optional subtitle shown under the heading"),
	animated: z
		.boolean()
		.nullable()
		.optional()
		.describe("Mascot motion on the squadmate; defaults to true. Use false when another squadmate is the performer"),
});

export const ActivityFeedOpenUISpec = {
	name: "ActivityFeed",
	description:
		"A host-driven live activity feed of queued, running, and done steps with rolling counts, state labels, and an optional squadmate.",
	props: activityFeedPropsSchema,
};
