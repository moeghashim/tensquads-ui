"use client";

import { createElement } from "react";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { registerComponent } from "../../openui/registration-store.js";
import { BarChart } from "./BarChart.js";
import { BarChartOpenUISpec } from "./BarChart.openui.schema.js";

export const BarChartOpenUI: OpenUIComponentDefinition = defineComponent({
	...BarChartOpenUISpec,
	component: ({ props }) => createElement(BarChart, props),
});
registerComponent(BarChartOpenUI);
