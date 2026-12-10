import { z } from "zod/v4";

const propsSchema = z.object({
	label: z.string().min(1).describe("Accessible name for the currency input"),
	currency: z.string().min(3).max(3).default("SAR").describe("ISO 4217 currency code; defaults to SAR"),
	value: z.number().nullable().optional().describe("Initial numeric amount"),
	placeholder: z.string().optional(),
	min: z.number().optional(),
	max: z.number().optional(),
	disabled: z.boolean().default(false),
	readOnly: z.boolean().default(false),
	name: z.string().min(1).optional().describe("Form field name; defaults to the accessible label"),
});

export const CurrencyInputOpenUISpec = {
	name: "CurrencyInput",
	description: "A locale-formatted currency input defaulting to SAR, with Arabic-Indic digits in Arabic.",
	props: propsSchema,
};
