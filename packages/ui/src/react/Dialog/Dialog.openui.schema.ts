import { z } from "zod/v4";

export const dialogPropsSchema = z.object({
	triggerLabel: z.string().min(1).describe("Visible label that opens the dialog"),
	title: z.string().min(1).describe("Dialog title"),
	description: z.string().min(1).describe("Short explanation of the task"),
	body: z.string().min(1).describe("Dialog body text"),
	cancelLabel: z.string().min(1).describe("Label for the cancel action"),
	actionLabel: z.string().min(1).describe("Label for the primary action"),
	destructive: z.boolean().default(false).describe("Use a destructive style for the primary action"),
});

export const DialogOpenUISpec = {
	name: "Dialog",
	description: "A focused modal window that explains a task and offers a clear action.",
	props: dialogPropsSchema,
};
