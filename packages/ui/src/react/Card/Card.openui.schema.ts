import { z } from "zod/v4";

export const CardOpenUISpec = {
	name: "Card",
	description: "A dashboard panel with a title, one body, optional count and footer.",
	props: z.object({
		title: z.string().min(1),
		subtitle: z.string().optional(),
		count: z.string().optional(),
		children: z.array(z.unknown()).describe("One body, such as a row of StatTile components"),
		footer: z.string().optional(),
		flush: z.boolean().default(false),
		variant: z.enum(["default", "inset"]).default("default"),
		layout: z
			.enum(["default", "stat-grid"])
			.default("default")
			.describe("Use stat-grid for a responsive row of StatTiles"),
	}),
};
