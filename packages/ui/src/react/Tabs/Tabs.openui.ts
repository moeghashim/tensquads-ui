"use client";

import { createElement } from "react";
import type { z } from "zod/v4";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { registerComponent } from "../../openui/registration-store.js";
import { Tabs, TabsIndicator, TabsList, TabsPanel, TabsTab } from "./Tabs.js";
import { TabsOpenUISpec, tabsPropsSchema } from "./Tabs.openui.schema.js";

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
	...TabsOpenUISpec,
	component: ({ props }) => {
		const parsed = tabsPropsSchema.safeParse(props);
		return parsed.success ? createElement(StreamedTabs, { props: parsed.data }) : null;
	},
});

registerComponent(TabsOpenUI);
