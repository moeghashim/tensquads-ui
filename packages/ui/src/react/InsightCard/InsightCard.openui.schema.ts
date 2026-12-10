import { z } from "zod/v4";
import { AgentSlugSchema } from "../../schemas/index.js";

const InsightCardMetricSchema = z.object({
	value: z.string().min(1).describe("Formatted headline fact or metric value in neutral text"),
	label: z.string().min(1).describe("Short label explaining the metric"),
});

export const InsightCardPropsSchema = z.object({
	title: z.string().min(1).describe("Short insight heading"),
	finding: z.string().min(1).describe("Evidence sentence supporting the insight"),
	metric: InsightCardMetricSchema.nullable().optional().describe("Optional neutral metric value and label"),
	squadmate: AgentSlugSchema.nullable().optional().describe("Optional squadmate slug who found the insight"),
	actionLabel: z
		.string()
		.min(1)
		.nullable()
		.optional()
		.describe("Optional toggle button label (accessible name stays fixed when pressed)"),
	appliedLabel: z
		.string()
		.min(1)
		.nullable()
		.optional()
		.describe("Optional visible label shown while the action is applied"),
	applied: z.boolean().nullable().optional().describe("Optional controlled applied state"),
	defaultApplied: z.boolean().nullable().optional().describe("Optional initial applied state"),
	locale: z
		.enum(["en", "ar"])
		.nullable()
		.optional()
		.describe("Locale for squadmate attribution and default applied text"),
});

export const InsightCardOpenUISpec = {
	name: "InsightCard",
	description:
		"A research finding card with title, evidence sentence, optional neutral metric, optional squadmate attribution, and an optional toggle action.",
	props: InsightCardPropsSchema,
};
