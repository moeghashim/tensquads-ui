import { z } from "zod/v4";

export const alertDialogPropsSchema = z.object({
	triggerLabel: z.string().min(1).describe("Visible label that opens the alert dialog"),
	title: z.string().min(1).describe("Alert dialog question"),
	description: z.string().min(1).describe("Explanation of what confirming will do"),
	cancelLabel: z.string().min(1).describe("Label for the safe cancel action"),
	confirmLabel: z.string().min(1).describe("Label for the confirm action"),
	destructive: z.boolean().default(true).describe("Use a destructive style and require person confirmation"),
	agentConfirm: z.string().optional().describe("Sentence naming the effect for person confirmation"),
});

export const AlertDialogOpenUISpec = {
	name: "AlertDialog",
	description: "A modal confirmation dialog that waits for an explicit answer before continuing.",
	props: alertDialogPropsSchema,
};
