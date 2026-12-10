import { z } from "zod/v4";
import { AgentSlugSchema } from "../../schemas/index.js";

const stepSchema = z.object({
	id: z.string().min(1).optional(),
	label: z.string().min(1),
	status: z.enum(["done", "active", "paused", "failed", "pending"]),
});
const actionSchema = z.object({
	label: z.string().min(1),
	name: z.string().min(1).optional(),
	icon: z.enum(["pause", "play", "ship", "retry", "none"]).optional(),
});
export const agentRunPropsSchema = z.object({
	agent: AgentSlugSchema.describe("Squadmate slug running the task"),
	title: z.string().min(1).describe("Short run title"),
	state: z.enum(["working", "paused", "done", "failed"]).describe("Current run state"),
	steps: z.array(stepSchema).min(1).describe("Ordered run steps with status"),
	elapsed: z.string().nullable().optional().describe("Formatted elapsed duration such as 00:18"),
	action: actionSchema.nullable().optional().describe("Primary run action button"),
	secondaryAction: actionSchema.nullable().optional().describe("Optional secondary action button"),
	note: z.string().nullable().optional().describe("Reason shown when a run is paused"),
	error: z.string().nullable().optional().describe("Error detail shown when a run fails"),
	progress: z
		.number()
		.min(0)
		.max(100)
		.nullable()
		.optional()
		.describe("Optional explicit progress percentage (0 to 100)"),
	progressLabel: z.string().nullable().optional().describe("Optional progress summary text"),
	statusLabel: z.string().nullable().optional().describe("Optional custom state badge label"),
	compact: z.boolean().nullable().optional().describe("Compact layout for narrow containers"),
});

export const AgentRunOpenUISpec = {
	name: "AgentRun",
	description: "A live run card showing a squadmate's steps, elapsed time, state, and optional action.",
	props: agentRunPropsSchema,
};
