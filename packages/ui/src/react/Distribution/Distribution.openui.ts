"use client";

import { createElement, useContext } from "react";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { OpenUILocaleContext } from "../../openui/locale.js";
import { registerComponent } from "../../openui/registration-store.js";
import { Distribution } from "./Distribution.js";
import { DistributionOpenUISpec } from "./Distribution.openui.schema.js";

export const DistributionOpenUI: OpenUIComponentDefinition = defineComponent({
	...DistributionOpenUISpec,
	component: function OpenUIDistribution({ props }) {
		const contextLocale = useContext(OpenUILocaleContext);
		return createElement(Distribution, {
			...props,
			locale: props.locale ?? contextLocale ?? "en",
		});
	},
});
registerComponent(DistributionOpenUI);
