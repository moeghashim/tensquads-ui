"use client";

import { createElement } from "react";
import { z } from "zod/v4";
import { defineComponent } from "../../openui/define-component.js";
import { registerComponent } from "../../openui/registration-store.js";
import { useFormValue } from "../../openui/use-form-value.js";
import {
	Combobox,
	ComboboxContent,
	ComboboxEmpty,
	ComboboxInput,
	ComboboxItem,
	ComboboxItemIndicator,
	ComboboxLabel,
	ComboboxList,
	ComboboxTrigger,
} from "./Combobox.js";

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

export const ComboboxOpenUI = defineComponent({
	name: "Combobox",
	description: "A filterable combobox for searching and selecting an option from a list.",
	props: z.object({
		label: z.string().min(1),
		options: z.array(z.string().min(1)).min(1).max(30),
		value: z.string().optional(),
		placeholder: z.string().optional(),
		emptyText: z.string().optional(),
		disabled: z.boolean().default(false),
		name: z.string().min(1).optional(),
	}),
	component: function StreamedCombobox({ props }) {
		const name = props.name ?? props.label;
		const options = props.options ?? [];
		const field = useFormValue(name, props.value ?? "", "Combobox", true);
		const disabled = props.disabled || field.isStreaming;
		return createElement(
			"div",
			{ className: "ts-combobox-field" },
			createElement(
				Combobox,
				{
					name,
					items: options,
					value: field.value || null,
					onValueChange: (next) => field.onValueChange(typeof next === "string" ? next : ""),
					disabled,
				},
				createElement(ComboboxLabel, null, props.label),
				createElement(
					"div",
					{ className: "ts-combobox-control" },
					createElement(ComboboxInput, { placeholder: props.placeholder }),
					createElement(ComboboxTrigger, { "aria-label": props.label }, createElement(ChevronIcon)),
				),
				createElement(
					ComboboxContent,
					null,
					createElement(ComboboxEmpty, null, props.emptyText ?? "No matches."),
					createElement(
						ComboboxList,
						null,
						...options.map((option) =>
							createElement(
								ComboboxItem,
								{ key: option, value: option, label: option },
								option,
								createElement(ComboboxItemIndicator),
							),
						),
					),
				),
			),
		);
	},
});

registerComponent(ComboboxOpenUI);
