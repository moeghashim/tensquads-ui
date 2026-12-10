import { z } from "zod/v4";

export const hoverCardPropsSchema = z.object({
	triggerLabel: z.string().min(1).describe("Visible link label that opens the preview"),
	href: z.string().min(1).describe("Target URL for the link"),
	title: z.string().min(1).describe("Preview heading"),
	description: z.string().min(1).describe("Short read-only preview summary"),
});

export const HoverCardOpenUISpec = {
	name: "HoverCard",
	description: "A read-only preview shown when hovering or focusing a link.",
	props: hoverCardPropsSchema,
};
