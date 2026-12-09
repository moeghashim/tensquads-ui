import { z } from "zod/v4";
import { AgentSlugSchema } from "../../schemas/index.js";

const runSchema = z.object({
	id: z.string().min(1),
	agent: AgentSlugSchema,
	title: z.string().min(1),
	meta: z.string().optional(),
	reference: z.string().optional(),
	state: z.enum(["running", "needs", "done", "failed"]),
	startedAt: z.union([z.string(), z.number()]).optional(),
	endedAt: z.union([z.string(), z.number()]).optional(),
	durationSeconds: z.number().nonnegative().optional(),
	mine: z.boolean().optional(),
});
export const propsSchema = z.object({
	runs: z.array(runSchema),
	now: z.union([z.string(), z.number()]).optional(),
	defaultFilter: z.enum(["all", "mine", "needs"]).optional(),
	title: z.string().min(1).optional(),
	emptyTitle: z.string().min(1).optional(),
	emptyDescription: z.string().min(1).optional(),
});

export const LiveRunsOpenUISpec = {
	name: "LiveRuns",
	description:
		"A live ticker of squadmate runs happening now, newest first, with All, Mine and Needs you filters, rolling timers and an Open action for runs awaiting approval.",
	props: propsSchema,
};
