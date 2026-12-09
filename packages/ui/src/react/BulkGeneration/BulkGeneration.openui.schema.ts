import { z } from "zod/v4";
import { AgentSlugSchema } from "../../schemas/index.js";

const rowSchema = z.object({
	id: z.string().min(1),
	name: z.string().min(1),
	meta: z.string().optional(),
	before: z.string().optional(),
	output: z.string().optional(),
	status: z.enum(["queued", "running", "done", "failed"]),
	error: z.string().optional(),
});
export const propsSchema = z.object({
	title: z.string().min(1),
	instruction: z.string().min(1),
	rows: z.array(rowSchema),
	status: z.enum(["running", "paused", "review", "applying", "applied"]).default("review"),
	costPerRow: z.number().nonnegative().optional(),
	agent: AgentSlugSchema.optional(),
	locale: z.enum(["en", "ar"]).default("en"),
	excludedIds: z.array(z.string()).optional(),
	applyProgress: z.number().min(0).max(100).optional(),
	appliedSummary: z.string().optional(),
});

export const BulkGenerationOpenUISpec = {
	name: "BulkGeneration",
	description:
		"A bulk generation job showing row status map, counts, SAR cost, review selection, retry, apply and undo.",
	props: propsSchema,
};
