import { z } from "zod/v4";
import { AgentSlugSchema, LocaleSchema } from "../../schemas/index.js";

const outputSchema = z.object({
	kind: z.enum(["source", "draft", "link", "file"]),
	label: z.string().min(1),
	url: z.string().min(1).nullable().optional(),
	meta: z.string().min(1).nullable().optional(),
});
const detailSchema = z.object({
	input: z.string().min(1).nullable().optional(),
	error: z.string().min(1).nullable().optional(),
	outputs: z.array(outputSchema).optional(),
	retryable: z.boolean().optional(),
});
const stepFields = {
	id: z.string().min(1),
	agent: AgentSlugSchema,
	title: z.string().min(1),
	kind: z.string().min(1).nullable().optional(),
	start: z.number().nonnegative().describe("Step start offset in the selected time unit"),
	duration: z.number().nonnegative().describe("Step duration in the selected time unit"),
	durationLabel: z.string().min(1).nullable().optional(),
	status: z.enum(["running", "paused", "done", "failed"]),
	defaultFolded: z.boolean().optional(),
	detail: detailSchema.nullable().optional(),
};
const childStepSchema = z.object({
	...stepFields,
	children: z.array(z.never()).max(0).optional(),
});
export const stepSchema = z.object({
	...stepFields,
	children: z.array(childStepSchema).optional(),
});
const statSchema = z.object({
	label: z.string().min(1),
	value: z.string().min(1),
});
export const runWaterfallPropsSchema = z.object({
	title: z.string().min(1).describe("Job title"),
	state: z.enum(["working", "paused", "done", "failed"]).describe("Current job state"),
	scale: z.number().positive().describe("Total axis span in the selected time unit"),
	steps: z.array(stepSchema).min(1).describe("Top-level steps with optional nested child steps (up to 2 levels deep)"),
	unit: z.enum(["minutes", "hours"]).default("minutes").describe("Time axis unit"),
	now: z
		.number()
		.nonnegative()
		.nullable()
		.optional()
		.describe("Current elapsed position in the selected time unit for the live playhead"),
	subtitle: z.string().min(1).nullable().optional().describe("Short job summary line"),
	stats: z.array(statSchema).optional().describe("Summary metric tiles"),
	ticks: z.array(z.number().nonnegative()).optional().describe("Axis tick positions in the selected time unit"),
	pauseNote: z.string().min(1).nullable().optional().describe("Reason the job is paused"),
	defaultSelectedStepId: z.string().min(1).nullable().optional().describe("Initially selected step ID"),
	locale: LocaleSchema.optional().describe("Display locale"),
});

export const RunWaterfallOpenUISpec = {
	name: "RunWaterfall",
	description:
		"A time-axis waterfall showing a background job's lanes, nested steps, live playhead, and step details.",
	props: runWaterfallPropsSchema,
};
