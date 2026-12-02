"use client";

import { createElement, useState } from "react";
import { z } from "zod/v4";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { registerComponent } from "../../openui/registration-store.js";
import { Tree, TreeItem, type TreeItemData, TreeItemIndicator, TreeItemLabel, visibleTreeRows } from "./Tree.js";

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

const treePropsSchema = z.object({
	label: z.string().min(1).describe("Accessible name for the tree"),
	items: z.array(rootNodeSchema).min(1).describe("Nested tree nodes"),
	defaultExpanded: z.array(z.string().min(1)).optional().describe("Initially expanded branch values"),
	defaultValue: z.string().min(1).optional().describe("Initially selected item value"),
});

function StreamedTree({ props }: { props: z.infer<typeof treePropsSchema> }) {
	const [expanded, setExpanded] = useState<string[]>(props.defaultExpanded ?? []);
	const items = props.items as TreeItemData[];
	const rows = visibleTreeRows(items, expanded);
	return createElement(
		Tree,
		{
			"aria-label": props.label,
			items,
			expanded,
			onExpandedChange: setExpanded,
			defaultValue: props.defaultValue,
		},
		...rows.map(({ item }) => {
			const branch = Boolean(item.children?.length);
			return createElement(
				TreeItem,
				{ key: item.value, value: item.value, branch, disabled: item.disabled },
				createElement(
					TreeItemLabel,
					null,
					branch ? createElement(TreeItemIndicator) : null,
					createElement("span", null, item.label),
				),
			);
		}),
	);
}

export const TreeOpenUI: OpenUIComponentDefinition = defineComponent({
	name: "Tree",
	description: "Expandable hierarchy with inline-start indentation and RTL-mirrored chevrons.",
	props: treePropsSchema,
	component: ({ props }) => {
		const parsed = treePropsSchema.safeParse(props);
		return parsed.success ? createElement(StreamedTree, { props: parsed.data }) : null;
	},
});

registerComponent(TreeOpenUI);
