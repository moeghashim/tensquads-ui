"use client";

import { createElement } from "react";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { registerComponent } from "../../openui/registration-store.js";
import { useTextField } from "../../openui/use-text-field.js";
import { Input } from "../Input/Input.js";
import { Field, FieldDescription, FieldError, FieldLabel } from "./Field.js";
import { FieldOpenUISpec } from "./Field.openui.schema.js";

export const FieldOpenUI: OpenUIComponentDefinition = defineComponent({
	...FieldOpenUISpec,
	component: ({ props }) => {
		const field = useTextField(props.name, props.value ?? "", "Field");
		const disabled = props.disabled || field.isStreaming;
		return createElement(
			Field,
			{ name: props.name, disabled, invalid: Boolean(props.error) },
			createElement(FieldLabel, null, props.label),
			createElement(Input, {
				name: props.name,
				placeholder: props.placeholder,
				value: field.value,
				onValueChange: field.onValueChange,
				disabled,
				readOnly: props.readOnly,
			}),
			props.description ? createElement(FieldDescription, null, props.description) : null,
			props.error ? createElement(FieldError, { match: true }, props.error) : null,
		);
	},
});

registerComponent(FieldOpenUI);
