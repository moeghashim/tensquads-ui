"use client";

import { createElement } from "react";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { registerComponent } from "../../openui/registration-store.js";
import { useUnsent } from "../../openui/unfinished.js";
import { Menu, MenuContent, MenuItem, MenuSeparator, MenuTrigger } from "./Menu.js";
import { MenuOpenUISpec, menuPropsSchema } from "./Menu.openui.schema.js";

export const MenuOpenUI: OpenUIComponentDefinition = defineComponent({
	...MenuOpenUISpec,
	component: function OpenUIMenu({ props }) {
		const unsent = useUnsent();
		const { label, items: actions } = menuPropsSchema.parse(props);
		const dangerItems = actions.filter((item) => item.danger);
		if (dangerItems.length > 1) throw new Error("Menu supports one destructive item");
		const dangerItem = dangerItems[0];
		const items = actions.filter((item) => !item.danger);
		const children = [
			...items.map((item) =>
				createElement(MenuItem, { key: item.value, value: item.value, disabled: item.disabled }, item.label),
			),
			...(dangerItem
				? [
						createElement(MenuSeparator, { key: "danger-separator" }),
						createElement(
							MenuItem,
							{
								key: dangerItem.value,
								value: dangerItem.value,
								disabled: dangerItem.disabled,
								destructive: true,
								"data-agent-confirm": dangerItem.label,
							},
							dangerItem.label,
						),
					]
				: []),
		];
		return createElement(
			Menu,
			{
				onAction: (value) => {
					if (unsent) return;
					document.dispatchEvent(new CustomEvent("tensquads:menu-action", { detail: { value } }));
				},
			},
			createElement(MenuTrigger, { "aria-label": label, disabled: unsent }, label),
			createElement(MenuContent, { side: "bottom", align: "start" }, ...children),
		);
	},
});

registerComponent(MenuOpenUI);
