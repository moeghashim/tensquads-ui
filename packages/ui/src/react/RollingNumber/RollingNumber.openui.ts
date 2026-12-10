"use client";

import { createElement, useContext } from "react";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { OpenUILocaleContext } from "../../openui/locale.js";
import { registerComponent } from "../../openui/registration-store.js";
import { RollingNumber } from "./RollingNumber.js";
import { propsSchema, RollingNumberOpenUISpec } from "./RollingNumber.openui.schema.js";

export const RollingNumberOpenUI: OpenUIComponentDefinition = defineComponent({
	...RollingNumberOpenUISpec,
	component: function OpenUIRollingNumber({ props: rawProps }) {
		const locale = useContext(OpenUILocaleContext);
		const parsed = propsSchema.safeParse(rawProps);
		if (!parsed.success) return null;
		const props = parsed.data;
		const format: Intl.NumberFormatOptions = {
			style: props.style,
			...(props.style === "currency" ? { currency: props.currency ?? "SAR" } : {}),
			...(props.maximumFractionDigits !== undefined ? { maximumFractionDigits: props.maximumFractionDigits } : {}),
			...(props.minimumFractionDigits !== undefined ? { minimumFractionDigits: props.minimumFractionDigits } : {}),
		};
		return createElement(RollingNumber, {
			value: props.value,
			locale,
			format,
			label: props.label,
		});
	},
});

registerComponent(RollingNumberOpenUI);
