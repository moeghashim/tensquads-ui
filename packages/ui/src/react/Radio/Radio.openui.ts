"use client";

import { createElement, useId } from "react";
import { z } from "zod/v4";
import { defineComponent } from "../../openui/define-component.js";
import { registerComponent } from "../../openui/registration-store.js";
import { useFormValue } from "../../openui/use-form-value.js";
import { Radio, RadioGroup, RadioIndicator } from "./Radio.js";

export const RadioOpenUI = defineComponent({
	name: "Radio",
	description: "An accessible single-choice radio group. Inside a Form it submits the selected option by name.",
	props: z.object({
		label: z.string().min(1),
		options: z.array(z.string().min(1)).min(2).max(6),
		value: z.string().optional(),
		disabled: z.boolean().default(false),
		name: z.string().min(1).optional(),
	}),
	component: function StreamedRadio({ props }) {
		const labelId = useId();
		const name = props.name ?? props.label;
		const options = props.options ?? [];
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
	},
});

registerComponent(RadioOpenUI);
