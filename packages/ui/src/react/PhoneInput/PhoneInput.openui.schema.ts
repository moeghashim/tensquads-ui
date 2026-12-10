import { z } from "zod/v4";

const propsSchema = z.object({
	label: z.string().min(1).describe("Accessible name for the phone input"),
	value: z.string().optional().describe("Saudi mobile number without country code"),
	placeholder: z.string().optional(),
	defaultCountry: z.literal("SA").default("SA").describe("Fixed Saudi Arabia country code in v0.6"),
	disabled: z.boolean().default(false),
	readOnly: z.boolean().default(false),
	name: z.string().min(1).optional().describe("Form field name; defaults to the accessible label"),
});

export const PhoneInputOpenUISpec = {
	name: "PhoneInput",
	description: "A Saudi mobile phone input with a fixed +966 prefix that stays left to right in RTL.",
	props: propsSchema,
};
