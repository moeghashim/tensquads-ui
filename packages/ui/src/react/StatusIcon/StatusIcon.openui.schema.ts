import { z } from "zod/v4";
import { WORKFLOW_STATUSES } from "./status.js";

const propsSchema = z.object({
	status: z.enum(WORKFLOW_STATUSES).describe("Workflow task status"),
	size: z.number().int().min(12).max(32).default(16).describe("Icon size in pixels"),
	label: z.string().min(1).optional().describe("Optional custom accessible status label"),
	showLabel: z.boolean().default(false).describe("Show the status word beside the icon"),
});

export const StatusIconOpenUISpec = {
	name: "StatusIcon",
	description:
		"A workflow status icon for backlog, todo, in-progress, in-review, ready, done, canceled, or blocked, with a localized screen-reader label.",
	props: propsSchema,
};
