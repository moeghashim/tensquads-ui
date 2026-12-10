import { z } from "zod/v4";
import { AgentSlugSchema } from "../../schemas/index.js";

const taskSchema = z.object({
	id: z.string().min(1),
	agent: AgentSlugSchema,
	title: z.string().min(1),
	step: z.string().optional(),
	meta: z.string().optional(),
	state: z.enum(["running", "paused", "queued", "done", "failed", "canceled"]),
	progress: z
		.number()
		.min(0)
		.max(100)
		.nullable()
		.optional()
		.describe("Optional task progress percentage (0 to 100), or null for indeterminate"),
});
export const propsSchema = z.object({
	tasks: z.array(taskSchema),
	concurrency: z.number().int().positive().optional(),
	finishedLimit: z.number().int().positive().optional(),
	title: z.string().min(1).optional(),
	emptyTitle: z.string().min(1).optional(),
	emptyDescription: z.string().min(1).optional(),
});

export const TaskQueueOpenUISpec = {
	name: "TaskQueue",
	description:
		"A squadmate task queue split into running tasks with progress and pause or cancel controls, a reorderable queue, and finished tasks where failed or canceled work can retry.",
	props: propsSchema,
};
