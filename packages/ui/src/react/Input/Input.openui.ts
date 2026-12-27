"use client";

import { createElement } from "react";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { registerComponent } from "../../openui/registration-store.js";
import { useTextField } from "../../openui/use-text-field.js";
import { Field, FieldLabel } from "../Field/Field.js";
import { Input } from "./Input.js";
import { InputOpenUISpec } from "./Input.openui.schema.js";

export const InputOpenUI: OpenUIComponentDefinition = defineComponent({
	...InputOpenUISpec,
	component: ({ props }) => {
		const { label, value, name = label, disabled, ...rest } = props;
		const field = useTextField(name, value ?? "", "Input");
		const off = disabled || field.isStreaming;
		return createElement(
			Field,
			{ name, disabled: off },
			createElement(FieldLabel, null, label),
			createElement(Input, { ...rest, name, value: field.value, onValueChange: field.onValueChange, disabled: off }),
		);
	},
});

registerComponent(InputOpenUI);
