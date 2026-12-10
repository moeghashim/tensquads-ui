import { z } from "zod/v4";

export const progressPropsSchema = z.object({
	label: z.string().min(1).describe("Visible label describing the task"),
	value: z.number().nullable().optional().describe("Current progress value, or null while indeterminate"),
	min: z.number().nullable().optional().describe("Minimum range value (default 0)"),
	max: z.number().nullable().optional().describe("Maximum range value (default 100)"),
	tone: z.enum(["default", "success", "danger"]).default("default").describe("Status tone of the indicator"),
});

export const ProgressOpenUISpec = {
	name: "Progress",
	description: "A determinate or indeterminate progress bar for an ongoing task.",
	props: progressPropsSchema,
};
