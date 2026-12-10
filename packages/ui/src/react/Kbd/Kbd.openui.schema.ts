import { z } from "zod/v4";

export const kbdPropsSchema = z.object({
	keys: z.array(z.string().min(1)).min(1).describe('Ordered keycap labels, such as ["⌘", "K"] or ["Esc"]'),
	label: z.string().min(1).nullable().optional().describe("Optional accessible label describing the shortcut"),
});

export const KbdOpenUISpec = {
	name: "Kbd",
	description: "A left-to-right isolated keyboard shortcut keycap or key combination.",
	props: kbdPropsSchema,
};
