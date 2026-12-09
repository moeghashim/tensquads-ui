"use client";

import { createElement } from "react";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { registerComponent } from "../../openui/registration-store.js";
import { Chip } from "./Chip.js";
import { ChipOpenUISpec } from "./Chip.openui.schema.js";

export const ChipOpenUI: OpenUIComponentDefinition = defineComponent({
	...ChipOpenUISpec,
	component: ({ props: { name, icon, href } }) =>
		createElement(Chip, { name, icon, render: createElement("a", { href }) }),
});

registerComponent(ChipOpenUI);
