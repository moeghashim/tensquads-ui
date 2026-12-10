import { z } from "zod/v4";

export const propsSchema = z
	.object({
		value: z.number().describe("Numeric value to display"),
		style: z.enum(["decimal", "currency", "percent"]).default("decimal").describe("Number formatting style"),
		currency: z
			.string()
			.regex(/^[A-Za-z]{3}$/)
			.optional()
			.describe("ISO 4217 currency code when style is currency"),
		maximumFractionDigits: z.number().int().min(0).max(20).optional().describe("Maximum fractional digits"),
		minimumFractionDigits: z.number().int().min(0).max(20).optional().describe("Minimum fractional digits"),
		label: z.string().min(1).optional().describe("Accessible context label read before the number"),
	})
	.refine(
		(props) =>
			props.minimumFractionDigits === undefined ||
			props.maximumFractionDigits === undefined ||
			props.minimumFractionDigits <= props.maximumFractionDigits,
		{ message: "Minimum fraction digits must not exceed maximum fraction digits", path: ["minimumFractionDigits"] },
	);

export const RollingNumberOpenUISpec = {
	name: "RollingNumber",
	description:
		"A tabular number that rolls changed digits vertically when its value updates, formatted for the locale.",
	props: propsSchema,
};
