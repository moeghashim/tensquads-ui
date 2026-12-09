"use client";

import { createElement } from "react";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { registerComponent } from "../../openui/registration-store.js";
import { Bars } from "./Bars.js";
import { BarsOpenUISpec } from "./Bars.openui.schema.js";

export const BarsOpenUI: OpenUIComponentDefinition = defineComponent({
	...BarsOpenUISpec,
	component: ({ props }) => createElement(Bars, props),
});
registerComponent(BarsOpenUI);
