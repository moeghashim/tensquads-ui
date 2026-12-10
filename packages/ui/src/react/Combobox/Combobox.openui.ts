"use client";

import { createElement, useContext } from "react";
import type { z } from "zod/v4";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { arabicListAnnouncement } from "../../openui/list-announcement.js";
import { OpenUILocaleContext } from "../../openui/locale.js";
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
import { ComboboxOpenUISpec, comboboxProps } from "./Combobox.openui.schema.js";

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

function StreamedCombobox({ props }: { props: z.infer<typeof comboboxProps> }) {
	const locale = useContext(OpenUILocaleContext);
	const name = props.name ?? props.label;
	const options = props.options;
	const field = useFormValue(name, props.value ?? "", "Combobox", true);
	const disabled = props.disabled || field.isStreaming;
	return createElement(
		"div",
		{ className: "ts-combobox-field" },
		createElement(
			Combobox,
			{
				name,
				announcement: locale === "ar" ? arabicListAnnouncement : undefined,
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
				createElement(
					ComboboxEmpty,
					null,
					props.emptyText ?? (locale === "ar" ? "لا توجد نتائج مطابقة." : "No matches."),
				),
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
}

export const ComboboxOpenUI: OpenUIComponentDefinition = defineComponent({
	...ComboboxOpenUISpec,
	component: ({ props }) => {
		const parsed = comboboxProps.safeParse(props);
		return parsed.success ? createElement(StreamedCombobox, { props: parsed.data }) : null;
	},
});

registerComponent(ComboboxOpenUI);
