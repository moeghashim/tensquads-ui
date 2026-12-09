"use client";

import { createElement } from "react";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { registerComponent } from "../../openui/registration-store.js";
import { PageHeader } from "./PageHeader.js";
import { PageHeaderOpenUISpec } from "./PageHeader.openui.schema.js";

export const PageHeaderOpenUI: OpenUIComponentDefinition = defineComponent({
	...PageHeaderOpenUISpec,
	component: ({ props }) => createElement(PageHeader, props),
});

registerComponent(PageHeaderOpenUI);
