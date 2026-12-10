"use client";

import { createElement, useContext } from "react";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { OpenUILocaleContext } from "../../openui/locale.js";
import { registerComponent } from "../../openui/registration-store.js";
import { BarChart } from "./BarChart.js";
import { BarChartOpenUISpec } from "./BarChart.openui.schema.js";

export const BarChartOpenUI: OpenUIComponentDefinition = defineComponent({
	...BarChartOpenUISpec,
	component: function OpenUIBarChart({ props }) {
		const contextLocale = useContext(OpenUILocaleContext);
		return createElement(BarChart, {
			...props,
			locale: props.locale ?? contextLocale ?? "en",
		});
	},
});
registerComponent(BarChartOpenUI);
