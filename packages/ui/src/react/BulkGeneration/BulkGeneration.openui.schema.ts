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
	costPerRow: z
		.number()
		.nonnegative()
		.optional()
		.describe("Cost per completed row in SAR major units; 0.22 is SAR 0.22"),
	agent: AgentSlugSchema.optional(),
	locale: z.enum(["en", "ar"]).optional(),
	excludedIds: z.array(z.string()).optional(),
	applyProgress: z.number().min(0).max(100).optional().describe("Optional apply progress percentage (0 to 100)"),
	appliedSummary: z.string().optional(),
});

export const BulkGenerationOpenUISpec = {
	name: "BulkGeneration",
	description:
		"A bulk generation job showing row status map, counts, SAR cost, review selection, retry, apply and undo.",
	props: propsSchema,
};
