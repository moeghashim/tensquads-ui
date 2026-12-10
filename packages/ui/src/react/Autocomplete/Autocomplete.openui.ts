"use client";

import { createElement, useContext } from "react";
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
import { AutocompleteOpenUISpec } from "./Autocomplete.openui.schema.js";

export const AutocompleteOpenUI: OpenUIComponentDefinition = defineComponent({
	...AutocompleteOpenUISpec,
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
