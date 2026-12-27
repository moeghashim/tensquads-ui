"use client";

import { useIsStreaming } from "@openuidev/react-lang";
import { createElement, useContext } from "react";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { registerComponent } from "../../openui/registration-store.js";
import { UnsentContext, useUnsent } from "../../openui/unfinished.js";
import { Menu, MenuContent, MenuItem, MenuSeparator, MenuTrigger } from "./Menu.js";
import { MenuOpenUISpec, menuPropsSchema } from "./Menu.openui.schema.js";

export const MenuOpenUI: OpenUIComponentDefinition = defineComponent({
	...MenuOpenUISpec,
	component: function OpenUIMenu({ props }) {
		const streaming = useIsStreaming();
		const noteId = useContext(UnsentContext)?.noteId;
		const { label, items: actions } = menuPropsSchema.parse(props);
		const available = actions.some((item) => !item.disabled);
		const unsent = useUnsent(available);
		const disabled = streaming || unsent;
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
					if (disabled) return;
					document.dispatchEvent(new CustomEvent("tensquads:menu-action", { detail: { value } }));
				},
			},
			createElement(
				MenuTrigger,
				{ "aria-label": label, disabled, "aria-describedby": available ? noteId : undefined },
				label,
			),
			createElement(MenuContent, { side: "bottom", align: "start" }, ...children),
		);
	},
});

registerComponent(MenuOpenUI);
