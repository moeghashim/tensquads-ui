"use client";

import { createElement } from "react";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { registerComponent } from "../../openui/registration-store.js";
import { useFormValue } from "../../openui/use-form-value.js";
import { Switch, SwitchThumb } from "./Switch.js";
import { SwitchOpenUISpec } from "./Switch.openui.schema.js";

export const SwitchOpenUI: OpenUIComponentDefinition = defineComponent({
	...SwitchOpenUISpec,
	component: function StreamedSwitch({ props }) {
		const name = props.name ?? props.label;
		const field = useFormValue(name, props.checked ?? false, "Switch", true);
		const disabled = props.disabled || field.isStreaming;
		return createElement(
			"div",
			{ className: "ts-switch-field" },
			createElement("span", null, props.label),
			createElement(
				Switch,
				{
					name,
					checked: field.value,
					onCheckedChange: field.onValueChange,
					disabled,
					"aria-label": props.label,
				},
				createElement(SwitchThumb),
			),
		);
	},
});
registerComponent(SwitchOpenUI);
