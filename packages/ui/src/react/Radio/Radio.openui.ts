"use client";

import { createElement, useId } from "react";
import { z } from "zod/v4";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { registerComponent } from "../../openui/registration-store.js";
import { useFormValue } from "../../openui/use-form-value.js";
import { Radio, RadioGroup, RadioIndicator } from "./Radio.js";

const radioProps = z
	.object({
		label: z.string().min(1),
		options: z
			.array(z.string().min(1))
			.min(2)
			.max(6)
			.refine((options) => new Set(options).size === options.length, "Options must be distinct."),
		value: z.string().optional(),
		disabled: z.boolean().default(false),
		name: z.string().min(1).optional(),
	})
	.refine(
		({ options, value }) => value === undefined || options.includes(value),
		"Initial value must be one of the options.",
	);

function StreamedRadio({ props }: { props: z.infer<typeof radioProps> }) {
	const labelId = useId();
	const name = props.name ?? props.label;
	const options = props.options;
	const initial = props.value ?? options[0] ?? "";
	const field = useFormValue(name, initial, "Radio", true);
	const disabled = props.disabled || field.isStreaming;
	return createElement(
		"div",
		{ className: "ts-radio-field" },
		createElement("span", { id: labelId, className: "ts-field__label" }, props.label),
		createElement(
			RadioGroup,
			{
				name,
				"aria-labelledby": labelId,
				value: field.value || null,
				onValueChange: (next: string | null) => {
					if (next !== null) field.onValueChange(next);
				},
				disabled,
			},
			...options.map((option) =>
				createElement(
					"label",
					{ key: option, className: "ts-radio-option" },
					createElement(Radio, { value: option }, createElement(RadioIndicator)),
					createElement("span", null, option),
				),
			),
		),
	);
}

export const RadioOpenUI: OpenUIComponentDefinition = defineComponent({
	name: "Radio",
	description: "An accessible single-choice radio group. Inside a Form it submits the selected option by name.",
	props: radioProps,
	component: ({ props }) => {
		const parsed = radioProps.safeParse(props);
		return parsed.success ? createElement(StreamedRadio, { props: parsed.data }) : null;
	},
});

registerComponent(RadioOpenUI);
