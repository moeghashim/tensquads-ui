import { z } from "zod/v4";
import { AgentSlugSchema } from "../../schemas/index.js";

const stageSchema = z.object({
	id: z.string().min(1).describe("Stable stage identifier"),
	label: z.string().min(1).describe("Short stage label, for example Market"),
	state: z.enum(["queued", "running", "done"]).describe("Stage state; at most one stage is running"),
	agent: AgentSlugSchema.optional().describe("Optional squadmate slug who owns the stage"),
	detail: z.string().min(1).optional().describe("Optional one-line result or plan for the Done or Next row"),
});

export const buildStatusPropsSchema = z.object({
	heading: z.string().min(1).describe("Panel heading, for example Build status"),
	stages: z
		.array(stageSchema)
		.min(1)
		.refine((stages) => new Set(stages.map((stage) => stage.id)).size === stages.length, {
			message: "Stage IDs must be unique",
		})
		.refine((stages) => stages.filter((stage) => stage.state === "running").length <= 1, {
			message: "At most one stage can be running",
		})
		.describe("Ordered stages"),
	title: z.string().min(1).describe("What the running squadmate does now"),
	status: z.string().min(1).optional().describe("Optional status line under the title"),
	progress: z
		.number()
		.min(0)
		.max(1)
		.optional()
		.describe(
			"Progress of the running stage from 0 to 1. Use 1 when the running stage has finished its work and is still current: its squadmate shows done and nothing loops. Omit for an indeterminate bar while a stage runs",
		),
	children: z
		.array(z.unknown())
		.optional()
		.describe("Optional work scene under the progress bar, such as one SearchActivity or SiteBuildMap"),
});

export const BuildStatusOpenUISpec = {
	name: "BuildStatus",
	description:
		"A read-only build status panel: step count, stage meter, a Now card with the working squadmate, title, status, progress and an optional work scene, then Done and Next lists.",
	props: buildStatusPropsSchema,
};
