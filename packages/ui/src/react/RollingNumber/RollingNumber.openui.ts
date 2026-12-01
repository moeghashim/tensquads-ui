import { createElement, useContext } from "react";
import { z } from "zod/v4";
import { defineComponent } from "../../openui/define-component.js";
import { OpenUILocaleContext } from "../../openui/locale.js";
import { registerComponent } from "../../openui/registration-store.js";
import { RollingNumber } from "./RollingNumber.js";

const propsSchema = z.object({
	value: z.number().describe("Numeric value to display"),
	style: z.enum(["decimal", "currency", "percent"]).default("decimal").describe("Number formatting style"),
	currency: z.string().min(3).max(3).optional().describe("ISO 4217 currency code when style is currency"),
	maximumFractionDigits: z.number().int().min(0).max(20).optional().describe("Maximum fractional digits"),
	minimumFractionDigits: z.number().int().min(0).max(20).optional().describe("Minimum fractional digits"),
	label: z.string().min(1).optional().describe("Accessible context label read before the number"),
});

export const RollingNumberOpenUI = defineComponent({
	name: "RollingNumber",
	description:
		"A tabular number that rolls changed digits vertically when its value updates, formatted for the locale.",
	props: propsSchema,
	component: function OpenUIRollingNumber({ props }) {
		const locale = useContext(OpenUILocaleContext);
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
