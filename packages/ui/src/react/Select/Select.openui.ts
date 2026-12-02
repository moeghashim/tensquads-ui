"use client";

import { createElement } from "react";
import { z } from "zod/v4";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { registerComponent } from "../../openui/registration-store.js";
import { useFormValue } from "../../openui/use-form-value.js";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectItemIndicator,
	SelectLabel,
	SelectList,
	SelectTrigger,
	SelectValue,
} from "./Select.js";

function ChevronIcon() {
	return createElement(
		"svg",
		{
			"aria-hidden": "true",
			viewBox: "0 0 16 16",
			fill: "none",
			stroke: "currentColor",
			strokeWidth: "1.5",
			strokeLinecap: "round",
			strokeLinejoin: "round",
		},
		createElement("path", { d: "M4.5 6.5L8 10l3.5-3.5" }),
	);
}

const selectProps = z
	.object({
		label: z.string().min(1),
		options: z
			.array(z.string().min(1))
			.min(1)
			.max(20)
			.refine((options) => new Set(options).size === options.length, "Options must be distinct."),
		value: z.string().optional(),
		placeholder: z.string().optional(),
		disabled: z.boolean().default(false),
		name: z.string().min(1).optional(),
	})
	.refine(
		({ options, value }) => value === undefined || options.includes(value),
		"Initial value must be one of the options.",
	);

function StreamedSelect({ props }: { props: z.infer<typeof selectProps> }) {
	const name = props.name ?? props.label;
	const options = props.options;
	const field = useFormValue(name, props.value ?? "", "Select", true);
	const disabled = props.disabled || field.isStreaming;
	return createElement(
		"div",
		{ className: "ts-select-field" },
		createElement(
			Select,
			{
				name,
				items: options,
				placeholder: props.placeholder,
				value: field.value || null,
				onValueChange: (next) => field.onValueChange(typeof next === "string" ? next : ""),
				disabled,
			},
			createElement(SelectLabel, null, props.label),
			createElement(SelectTrigger, null, createElement(SelectValue), createElement(ChevronIcon)),
			createElement(
				SelectContent,
				null,
				createElement(
					SelectList,
					null,
					...options.map((option) =>
						createElement(SelectItem, { key: option, value: option }, option, createElement(SelectItemIndicator)),
					),
				),
			),
		),
	);
}

export const SelectOpenUI: OpenUIComponentDefinition = defineComponent({
	name: "Select",
	description: "An accessible dropdown select for choosing one option from a list.",
	props: selectProps,
	component: ({ props }) => {
		const parsed = selectProps.safeParse(props);
		return parsed.success ? createElement(StreamedSelect, { props: parsed.data }) : null;
	},
});

registerComponent(SelectOpenUI);
