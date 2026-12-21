import { z } from "zod/v4";

const siteBuildMapSectionSchema = z.object({
	id: z.string().min(1).describe("Stable identifier for the section"),
	label: z.string().min(1).describe("Section name, such as Order & checkout"),
	shortLabel: z.string().nullable().optional().describe("Optional short chip text; defaults to the label"),
	state: z.enum(["queued", "building", "done"]).describe("Build state of the section"),
	kind: z
		.enum(["hero", "grid", "row", "map"])
		.nullable()
		.optional()
		.describe("Part layout; the first section defaults to hero, the others to row"),
});

export const siteBuildMapPropsSchema = z.object({
	sections: z
		.array(siteBuildMapSectionSchema)
		.min(1)
		.max(6)
		.refine((sections) => new Set(sections.map((section) => section.id)).size === sections.length, {
			message: "Section IDs must be unique",
		})
		.describe("Ordered page sections, one to six, whose states the host updates as the site builds"),
	address: z.string().nullable().optional().describe("Optional site address shown in the browser bar"),
	status: z.string().nullable().optional().describe("Optional status line, such as Placing the headline"),
});

export const SiteBuildMapOpenUISpec = {
	name: "SiteBuildMap",
	description:
		"A small page map that fills section by section as the host reports build progress, with a status line and one state chip for each section.",
	props: siteBuildMapPropsSchema,
};
