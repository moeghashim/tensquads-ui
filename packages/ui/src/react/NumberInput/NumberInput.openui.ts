"use client";

import { createElement, useContext } from "react";
import type { z } from "zod/v4";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { OpenUILocaleContext } from "../../openui/locale.js";
import { registerComponent } from "../../openui/registration-store.js";
import { useFormValue } from "../../openui/use-form-value.js";
import { Field, FieldLabel } from "../Field/Field.js";
import {
	NumberInput,
	NumberInputControl,
	NumberInputDecrement,
	NumberInputGroup,
	NumberInputIncrement,
} from "./NumberInput.js";
import { NumberInputOpenUISpec, numberInputProps } from "./NumberInput.openui.schema.js";

function StreamedNumberInput({ props }: { props: z.infer<typeof numberInputProps> }) {
	const locale = useContext(OpenUILocaleContext);
	const ar = locale === "ar";
	const name = props.name ?? props.label;
	const initial = props.value === undefined || props.value === null ? "" : String(props.value);
	const field = useFormValue(name, initial, "NumberInput", true);
	const parsed = field.value === "" ? null : Number(field.value);
	const currentValue = parsed !== null && Number.isFinite(parsed) ? parsed : null;
	const disabled = props.disabled || field.isStreaming;
	return createElement(
		Field,
		{ name, disabled },
		createElement(FieldLabel, null, props.label),
		createElement(
			NumberInput,
			{
				name,
				min: props.min,
				max: props.max,
				step: props.step,
				locale: ar ? "ar-EG-u-nu-arab" : "en-US",
				value: currentValue,
				onValueChange: (next) => field.onValueChange(next === null ? "" : String(next)),
				disabled,
				readOnly: props.readOnly,
			},
			createElement(
				NumberInputGroup,
				null,
				createElement(NumberInputControl),
				createElement(NumberInputDecrement, { "aria-label": ar ? "إنقاص" : "Decrease" }),
				createElement(NumberInputIncrement, { "aria-label": ar ? "زيادة" : "Increase" }),
			),
		),
	);
}

export const NumberInputOpenUI: OpenUIComponentDefinition = defineComponent({
	...NumberInputOpenUISpec,
	component: ({ props }) => {
		const parsed = numberInputProps.safeParse(props);
		return parsed.success ? createElement(StreamedNumberInput, { props: parsed.data }) : null;
	},
});

registerComponent(NumberInputOpenUI);
