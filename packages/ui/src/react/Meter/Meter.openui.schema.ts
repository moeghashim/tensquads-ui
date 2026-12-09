import { z } from "zod/v4";

export const meterPropsSchema = z.object({
	label: z.string().min(1).describe("Visible label describing the measurement"),
	value: z.number().describe("Current reading within the range"),
	min: z.number().nullable().optional().describe("Minimum range value (default 0)"),
	max: z.number().nullable().optional().describe("Maximum range value (default 100)"),
	low: z.number().nullable().optional().describe("Lower threshold for tone calculation"),
	high: z.number().nullable().optional().describe("Upper threshold for tone calculation"),
	optimum: z.number().nullable().optional().describe("Target value for tone calculation"),
	tone: z
		.enum(["neutral", "success", "warning", "danger"])
		.nullable()
		.optional()
		.describe("Optional explicit tone override"),
	note: z.string().min(1).nullable().optional().describe("Optional supporting note below the track"),
});

export const MeterOpenUISpec = {
	name: "Meter",
	description: "A measurement bar within a known range with threshold-derived or overridden tone.",
	props: meterPropsSchema,
};
