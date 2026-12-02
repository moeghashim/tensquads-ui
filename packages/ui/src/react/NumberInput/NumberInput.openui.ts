"use client";

import { createElement, useContext } from "react";
import { z } from "zod/v4";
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

const numberInputProps = z
	.object({
		label: z.string().min(1),
		value: z.number().nullable().optional(),
		min: z.number().optional(),
		max: z.number().optional(),
		step: z.number().positive().default(1),
		disabled: z.boolean().default(false),
		readOnly: z.boolean().default(false),
		name: z.string().min(1).optional(),
	})
	.refine(({ min, max }) => min === undefined || max === undefined || min <= max, "Minimum must not exceed maximum.")
	.refine(
		({ value, min, max }) =>
			value === undefined ||
			value === null ||
			((min === undefined || value >= min) && (max === undefined || value <= max)),
		"Initial value must be within bounds.",
	);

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
	name: "NumberInput",
	description: "A numeric input with tabular digits and decrement and increment stepper buttons.",
	props: numberInputProps,
	component: ({ props }) => {
		const parsed = numberInputProps.safeParse(props);
		return parsed.success ? createElement(StreamedNumberInput, { props: parsed.data }) : null;
	},
});

registerComponent(NumberInputOpenUI);
