"use client";

import { createElement } from "react";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { registerComponent } from "../../openui/registration-store.js";
import { EmptyState } from "./EmptyState.js";
import { EmptyStateOpenUISpec } from "./EmptyState.openui.schema.js";

export const EmptyStateOpenUI: OpenUIComponentDefinition = defineComponent({
	...EmptyStateOpenUISpec,
	component: ({ props }) => createElement(EmptyState, props),
});
registerComponent(EmptyStateOpenUI);
