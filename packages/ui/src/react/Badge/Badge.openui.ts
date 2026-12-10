"use client";

import { createElement } from "react";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { registerComponent } from "../../openui/registration-store.js";
import { Badge } from "./Badge.js";
import { BadgeOpenUISpec } from "./Badge.openui.schema.js";

export const BadgeOpenUI: OpenUIComponentDefinition = defineComponent({
	...BadgeOpenUISpec,
	component: ({ props }) => {
		const { label, ...badgeProps } = props;
		return createElement(Badge, badgeProps, label);
	},
});

registerComponent(BadgeOpenUI);
