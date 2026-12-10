"use client";

import { createElement, useState } from "react";
import type { z } from "zod/v4";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { registerComponent } from "../../openui/registration-store.js";
import { Tree, TreeItem, type TreeItemData, TreeItemIndicator, TreeItemLabel, visibleTreeRows } from "./Tree.js";
import { TreeOpenUISpec, treePropsSchema } from "./Tree.openui.schema.js";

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
	...TreeOpenUISpec,
	component: ({ props }) => {
		const parsed = treePropsSchema.safeParse(props);
		return parsed.success ? createElement(StreamedTree, { props: parsed.data }) : null;
	},
});

registerComponent(TreeOpenUI);
