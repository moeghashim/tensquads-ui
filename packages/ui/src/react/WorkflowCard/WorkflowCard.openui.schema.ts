import { z } from "zod/v4";
import { WorkflowGraphSchema } from "../../schemas/workflow.js";

const stat = z.object({ label: z.string().min(1), value: z.string() });
export const propsSchema = z.object({
	name: z.string().min(1),
	status: z.enum(["draft", "live"]),
	meta: z.string(),
	stats: z.tuple([stat, stat, stat]),
	graph: WorkflowGraphSchema,
});

export const WorkflowCardOpenUISpec = {
	name: "WorkflowCard",
	description:
		"A workflow summary with a graph thumbnail and three stats in order: runs in the last seven days, grader pass rate, and last run.",
	props: propsSchema,
};
