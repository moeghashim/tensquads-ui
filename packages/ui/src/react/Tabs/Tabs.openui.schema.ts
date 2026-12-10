import { z } from "zod/v4";

const tabItemSchema = z.object({
	value: z.string().min(1),
	label: z.string().min(1),
	content: z.string().min(1),
	disabled: z.boolean().optional(),
});
export const tabsPropsSchema = z.object({
	label: z.string().min(1).describe("Accessible name for the tab list"),
	items: z.array(tabItemSchema).min(2).describe("Tabs and their panel text"),
	defaultValue: z.string().min(1).optional().describe("Initially selected tab value"),
});

export const TabsOpenUISpec = {
	name: "Tabs",
	description: "Underline tabs that switch between related panels with a sliding active indicator.",
	props: tabsPropsSchema,
};
