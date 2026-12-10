import { z } from "zod/v4";

export const buttonPropsSchema = z.object({
	label: z.string().min(1).describe("Visible button label"),
	variant: z.enum(["solid", "soft", "outline", "ghost", "danger"]).default("solid"),
	size: z.enum(["sm", "md", "lg"]).default("md"),
	pill: z.boolean().default(false),
	disabled: z.boolean().default(false),
	action: z
		.object({ type: z.string(), params: z.record(z.string(), z.unknown()).optional() })
		.optional()
		.describe("Action emitted when the button is pressed"),
});

export const ButtonOpenUISpec = {
	name: "Button",
	description: "An accessible button that runs an action.",
	props: buttonPropsSchema,
};
