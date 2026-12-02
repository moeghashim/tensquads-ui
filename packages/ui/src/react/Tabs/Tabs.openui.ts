"use client";

import { createElement } from "react";
import { z } from "zod/v4";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { registerComponent } from "../../openui/registration-store.js";
import { Tabs, TabsIndicator, TabsList, TabsPanel, TabsTab } from "./Tabs.js";

const tabItemSchema = z.object({
	value: z.string().min(1),
	label: z.string().min(1),
	content: z.string().min(1),
	disabled: z.boolean().optional(),
});

const tabsPropsSchema = z.object({
	label: z.string().min(1).describe("Accessible name for the tab list"),
	items: z.array(tabItemSchema).min(2).describe("Tabs and their panel text"),
	defaultValue: z.string().min(1).optional().describe("Initially selected tab value"),
});

function StreamedTabs({ props }: { props: z.infer<typeof tabsPropsSchema> }) {
	const initial = props.defaultValue ?? props.items.find((item) => !item.disabled)?.value ?? props.items[0]?.value;
	return createElement(
		Tabs,
		{ defaultValue: initial },
		createElement(
			TabsList,
			{ "aria-label": props.label },
			...props.items.map((item) =>
				createElement(TabsTab, { key: item.value, value: item.value, disabled: item.disabled }, item.label),
			),
			createElement(TabsIndicator),
		),
		...props.items.map((item) => createElement(TabsPanel, { key: item.value, value: item.value }, item.content)),
	);
}

export const TabsOpenUI: OpenUIComponentDefinition = defineComponent({
	name: "Tabs",
	description: "Underline tabs that switch between related panels with a sliding active indicator.",
	props: tabsPropsSchema,
	component: ({ props }) => {
		const parsed = tabsPropsSchema.safeParse(props);
		return parsed.success ? createElement(StreamedTabs, { props: parsed.data }) : null;
	},
});

registerComponent(TabsOpenUI);
