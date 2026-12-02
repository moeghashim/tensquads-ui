"use client";

import { createElement, useContext } from "react";
import { z } from "zod/v4";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { arabicListAnnouncement } from "../../openui/list-announcement.js";
import { OpenUILocaleContext } from "../../openui/locale.js";
import { registerComponent } from "../../openui/registration-store.js";
import { useFormValue } from "../../openui/use-form-value.js";
import {
	Autocomplete,
	AutocompleteContent,
	AutocompleteInput,
	AutocompleteItem,
	AutocompleteLabel,
	AutocompleteList,
} from "./Autocomplete.js";

export const AutocompleteOpenUI: OpenUIComponentDefinition = defineComponent({
	name: "Autocomplete",
	description: "A free-text input with inline typeahead suggestions.",
	props: z.object({
		label: z.string().min(1),
		suggestions: z.array(z.string().min(1)).min(1).max(30),
		value: z.string().default(""),
		placeholder: z.string().optional(),
		disabled: z.boolean().default(false),
		name: z.string().min(1).optional(),
	}),
	component: function StreamedAutocomplete({ props }) {
		const locale = useContext(OpenUILocaleContext);
		const name = props.name ?? props.label;
		const suggestions = props.suggestions ?? [];
		const field = useFormValue(name, props.value ?? "", "Autocomplete", true);
		const disabled = props.disabled || field.isStreaming;
		return createElement(
			"div",
			{ className: "ts-autocomplete-field" },
			createElement(
				Autocomplete,
				{
					name,
					announcement: locale === "ar" ? arabicListAnnouncement : undefined,
					value: field.value,
					onValueChange: (next: string) => field.onValueChange(next),
					disabled,
				},
				createElement(AutocompleteLabel, null, props.label),
				createElement(AutocompleteInput, { placeholder: props.placeholder }),
				createElement(
					AutocompleteContent,
					null,
					createElement(
						AutocompleteList,
						null,
						...suggestions.map((suggestion) =>
							createElement(AutocompleteItem, { key: suggestion, value: suggestion }, suggestion),
						),
					),
				),
			),
		);
	},
});

registerComponent(AutocompleteOpenUI);
