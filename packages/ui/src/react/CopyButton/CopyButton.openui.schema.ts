import { z } from "zod/v4";

const propsSchema = z.object({
	value: z.string().min(1).describe("Text copied to the clipboard"),
	label: z.string().min(1).optional().describe("Button label before copying"),
	copiedLabel: z.string().min(1).optional().describe("Button label after copying"),
	iconOnly: z.boolean().default(false).describe("Render only the copy icon"),
	variant: z.enum(["solid", "soft", "outline", "ghost", "danger"]).default("ghost"),
	size: z.enum(["sm", "md", "lg"]).default("sm"),
});

export const CopyButtonOpenUISpec = {
	name: "CopyButton",
	description:
		"A button that copies a string to the clipboard with a fixed-width icon swap and polite status announcement.",
	props: propsSchema,
};
