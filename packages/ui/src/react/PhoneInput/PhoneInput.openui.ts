"use client";

import { createElement } from "react";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { registerComponent } from "../../openui/registration-store.js";
import { useTextField } from "../../openui/use-text-field.js";
import { Field, FieldLabel } from "../Field/Field.js";
import { PhoneInput } from "./PhoneInput.js";
import { PhoneInputOpenUISpec } from "./PhoneInput.openui.schema.js";

export const PhoneInputOpenUI: OpenUIComponentDefinition = defineComponent({
	...PhoneInputOpenUISpec,
	component: function OpenUIPhoneInput({ props }) {
		const { label, value, name = label, disabled, ...rest } = props;
		const field = useTextField(name, value ?? "", "PhoneInput");
		const off = disabled || field.isStreaming;
		return createElement(
			Field,
			{ name, disabled: off },
			createElement(FieldLabel, null, label),
			createElement(PhoneInput, {
				...rest,
				name,
				value: field.value,
				onValueChange: (next) => field.onValueChange(next),
				disabled: off,
			}),
		);
	},
});

registerComponent(PhoneInputOpenUI);
