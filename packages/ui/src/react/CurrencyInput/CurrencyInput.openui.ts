import { createElement, useContext } from "react";
import { z } from "zod/v4";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { OpenUILocaleContext } from "../../openui/locale.js";
import { registerComponent } from "../../openui/registration-store.js";
import { useFormValue } from "../../openui/use-form-value.js";
import { CurrencyInput } from "./CurrencyInput.js";

const propsSchema = z.object({
	label: z.string().min(1).describe("Accessible name for the currency input"),
	currency: z.string().min(3).max(3).default("SAR").describe("ISO 4217 currency code; defaults to SAR"),
	value: z.number().nullable().optional().describe("Initial numeric amount"),
	placeholder: z.string().optional(),
	min: z.number().optional(),
	max: z.number().optional(),
	disabled: z.boolean().default(false),
	readOnly: z.boolean().default(false),
	name: z.string().min(1).optional().describe("Form field name; defaults to the accessible label"),
});

export const CurrencyInputOpenUI: OpenUIComponentDefinition = defineComponent({
	name: "CurrencyInput",
	description: "A locale-formatted currency input defaulting to SAR, with Arabic-Indic digits in Arabic.",
	props: propsSchema,
	component: function OpenUICurrencyInput({ props }) {
		const locale = useContext(OpenUILocaleContext);
		const { label, value, name = label, disabled, ...rest } = props;
		const initial = value === undefined || value === null ? "" : String(value);
		const field = useFormValue(name, initial, "CurrencyInput");
		const parsed = field.value === "" ? null : Number(field.value);
		const numericValue = parsed !== null && Number.isFinite(parsed) ? parsed : null;
		return createElement(CurrencyInput, {
			...rest,
			locale,
			name,
			value: numericValue,
			onValueChange: (next) => field.onValueChange(next === null ? "" : String(next)),
			disabled: disabled || field.isStreaming,
			"aria-label": label,
		});
	},
});

registerComponent(CurrencyInputOpenUI);
