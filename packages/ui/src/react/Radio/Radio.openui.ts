"use client";

import { createElement, useId } from "react";
import type { z } from "zod/v4";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { registerComponent } from "../../openui/registration-store.js";
import { useFormValue } from "../../openui/use-form-value.js";
import { Radio, RadioGroup, RadioIndicator } from "./Radio.js";
import { RadioOpenUISpec, radioProps } from "./Radio.openui.schema.js";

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
	...RadioOpenUISpec,
	component: ({ props }) => {
		const parsed = radioProps.safeParse(props);
		return parsed.success ? createElement(StreamedRadio, { props: parsed.data }) : null;
	},
});

registerComponent(RadioOpenUI);
