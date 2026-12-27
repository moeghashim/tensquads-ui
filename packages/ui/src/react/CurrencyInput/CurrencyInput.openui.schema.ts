import { z } from "zod/v4";

const propsSchema = z.object({
	label: z.string().min(1).describe("Accessible name for the currency input"),
	currency: z.string().min(3).max(3).default("SAR").describe("ISO 4217 currency code; defaults to SAR"),
	value: z
		.number()
		.nullable()
		.optional()
		.describe("Initial numeric amount in major currency units; 1250.5 is 1,250.50 SAR"),
	placeholder: z.string().optional(),
	min: z.number().optional().describe("Minimum amount in major currency units"),
	max: z.number().optional().describe("Maximum amount in major currency units"),
	disabled: z.boolean().default(false),
	readOnly: z.boolean().default(false),
	name: z.string().min(1).optional().describe("Form field name; defaults to the accessible label"),
});

export const CurrencyInputOpenUISpec = {
	name: "CurrencyInput",
	description:
		"A locale-formatted currency input defaulting to SAR, with Arabic-Indic digits in Arabic. value is a number in the main unit: 10 is SAR 10.",
	props: propsSchema,
};
