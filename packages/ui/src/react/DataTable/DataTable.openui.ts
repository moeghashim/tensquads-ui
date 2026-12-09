"use client";

import { createElement } from "react";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { registerComponent } from "../../openui/registration-store.js";
import { DataTable } from "./DataTable.js";
import { DataTableOpenUISpec } from "./DataTable.openui.schema.js";

export const DataTableOpenUI: OpenUIComponentDefinition = defineComponent({
	...DataTableOpenUISpec,
	component: ({ props }) => createElement(DataTable, props),
});
registerComponent(DataTableOpenUI);
