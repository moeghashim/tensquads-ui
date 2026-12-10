"use client";

import { createElement } from "react";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { registerComponent } from "../../openui/registration-store.js";
import { Button } from "../Button/Button.js";
import { Tooltip, TooltipContent, TooltipTrigger } from "./Tooltip.js";
import { TooltipOpenUISpec } from "./Tooltip.openui.schema.js";

export const TooltipOpenUI: OpenUIComponentDefinition = defineComponent({
	...TooltipOpenUISpec,
	component: ({ props }) =>
		createElement(
			Tooltip,
			{},
			createElement(
				TooltipTrigger,
				{ render: createElement(Button, { iconOnly: true, "aria-label": props.label }) },
				createElement("span", { "aria-hidden": true }, "+"),
			),
			createElement(TooltipContent, { side: props.side }, props.hint),
		),
});

registerComponent(TooltipOpenUI);
