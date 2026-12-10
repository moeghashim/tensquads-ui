"use client";

import { createElement } from "react";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { registerComponent } from "../../openui/registration-store.js";
import { useFormValue } from "../../openui/use-form-value.js";
import { Checkbox, CheckboxIndicator } from "./Checkbox.js";
import { CheckboxOpenUISpec } from "./Checkbox.openui.schema.js";

export const CheckboxOpenUI: OpenUIComponentDefinition = defineComponent({
	...CheckboxOpenUISpec,
	component: function StreamedCheckbox({ props }) {
		const name = props.name ?? props.label;
		const field = useFormValue(name, props.checked ?? false, "Checkbox", true);
		const disabled = props.disabled || field.isStreaming;
		return createElement(
			"label",
			{ className: "ts-checkbox-field" },
			createElement(
				Checkbox,
				{
					name,
					checked: field.value,
					onCheckedChange: (next) => field.onValueChange(next === true),
					disabled,
				},
				createElement(CheckboxIndicator),
			),
			createElement("span", null, props.label),
		);
	},
});

registerComponent(CheckboxOpenUI);
