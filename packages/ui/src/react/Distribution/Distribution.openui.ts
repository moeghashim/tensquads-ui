"use client";

import { createElement } from "react";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { registerComponent } from "../../openui/registration-store.js";
import { Distribution } from "./Distribution.js";
import { DistributionOpenUISpec } from "./Distribution.openui.schema.js";

export const DistributionOpenUI: OpenUIComponentDefinition = defineComponent({
	...DistributionOpenUISpec,
	component: ({ props }) => createElement(Distribution, props),
});
registerComponent(DistributionOpenUI);
