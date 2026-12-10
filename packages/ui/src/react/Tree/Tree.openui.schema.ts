import { z } from "zod/v4";

const leafNodeSchema = z.object({
	value: z.string().min(1),
	label: z.string().min(1),
	disabled: z.boolean().optional(),
	children: z.array(z.never()).optional(),
});
const midNodeSchema = leafNodeSchema.extend({
	children: z.array(leafNodeSchema).optional(),
});
const rootNodeSchema = leafNodeSchema.extend({
	children: z.array(midNodeSchema).optional(),
});
export const treePropsSchema = z.object({
	label: z.string().min(1).describe("Accessible name for the tree"),
	items: z.array(rootNodeSchema).min(1).describe("Nested tree nodes"),
	defaultExpanded: z.array(z.string().min(1)).optional().describe("Initially expanded branch values"),
	defaultValue: z.string().min(1).optional().describe("Initially selected item value"),
});

export const TreeOpenUISpec = {
	name: "Tree",
	description: "Expandable hierarchy with inline-start indentation and RTL-mirrored chevrons.",
	props: treePropsSchema,
};
