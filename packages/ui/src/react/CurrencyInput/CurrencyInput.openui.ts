"use client";

import { createElement, useContext } from "react";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { OpenUILocaleContext } from "../../openui/locale.js";
import { registerComponent } from "../../openui/registration-store.js";
import { useFormValue } from "../../openui/use-form-value.js";
import { Field, FieldLabel } from "../Field/Field.js";
import { CurrencyInput } from "./CurrencyInput.js";
import { CurrencyInputOpenUISpec } from "./CurrencyInput.openui.schema.js";

export const CurrencyInputOpenUI: OpenUIComponentDefinition = defineComponent({
	...CurrencyInputOpenUISpec,
	component: function OpenUICurrencyInput({ props }) {
		const locale = useContext(OpenUILocaleContext);
		const { label, value, name = label, disabled, ...rest } = props;
		const initial = value === undefined || value === null ? "" : String(value);
		const field = useFormValue(name, initial, "CurrencyInput");
		const parsed = field.value === "" ? null : Number(field.value);
		const numericValue = parsed !== null && Number.isFinite(parsed) ? parsed : null;
		const off = disabled || field.isStreaming;
		return createElement(
			Field,
			{ name, disabled: off },
			createElement(FieldLabel, null, label),
			createElement(CurrencyInput, {
				...rest,
				locale,
				name,
				value: numericValue,
				onValueChange: (next) => field.onValueChange(next === null ? "" : String(next)),
				disabled: off,
			}),
		);
	},
});

registerComponent(CurrencyInputOpenUI);
