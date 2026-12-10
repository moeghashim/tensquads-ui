import { z } from "zod/v4";

export const drawerPropsSchema = z.object({
	triggerLabel: z.string().min(1).describe("Visible label that opens the drawer"),
	title: z.string().min(1).describe("Drawer title"),
	description: z.string().min(1).describe("Short explanation shown under the title"),
	body: z.string().min(1).describe("Drawer body text"),
	closeLabel: z.string().min(1).describe("Label for the close button"),
	side: z.enum(["inline-end", "inline-start", "bottom"]).default("inline-end").describe("Edge the drawer opens from"),
});

export const DrawerOpenUISpec = {
	name: "Drawer",
	description: "A sliding side panel on desktop that becomes a bottom sheet on phones.",
	props: drawerPropsSchema,
};
