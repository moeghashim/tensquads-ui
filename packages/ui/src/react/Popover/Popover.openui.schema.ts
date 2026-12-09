import { z } from "zod/v4";

export const popoverPropsSchema = z.object({
	triggerLabel: z.string().min(1).describe("Visible label that opens the popover"),
	title: z.string().min(1).describe("Popover title"),
	description: z.string().min(1).describe("Short explanation shown in the popover"),
	closeLabel: z.string().min(1).describe("Label for the close button"),
});

export const PopoverOpenUISpec = {
	name: "Popover",
	description: "An anchored floating panel for inline controls and quick edits.",
	props: popoverPropsSchema,
};
