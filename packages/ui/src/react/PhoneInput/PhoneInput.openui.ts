"use client";

import { createElement } from "react";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { registerComponent } from "../../openui/registration-store.js";
import { useTextField } from "../../openui/use-text-field.js";
import { PhoneInput } from "./PhoneInput.js";
import { PhoneInputOpenUISpec } from "./PhoneInput.openui.schema.js";

export const PhoneInputOpenUI: OpenUIComponentDefinition = defineComponent({
	...PhoneInputOpenUISpec,
	component: function OpenUIPhoneInput({ props }) {
		const { label, value, name = label, disabled, ...rest } = props;
		const field = useTextField(name, value ?? "", "PhoneInput");
		return createElement(PhoneInput, {
			...rest,
			name,
			value: field.value,
			onValueChange: (next) => field.onValueChange(next),
			disabled: disabled || field.isStreaming,
			"aria-label": label,
		});
	},
});

registerComponent(PhoneInputOpenUI);
