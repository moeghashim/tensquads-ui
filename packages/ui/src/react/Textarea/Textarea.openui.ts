"use client";

import { createElement } from "react";
import type { z } from "zod/v4";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { registerComponent } from "../../openui/registration-store.js";
import { useFormValue } from "../../openui/use-form-value.js";
import { Field, FieldLabel } from "../Field/Field.js";
import { Textarea } from "./Textarea.js";
import { TextareaOpenUISpec, textareaProps } from "./Textarea.openui.schema.js";

function StreamedTextarea({ props }: { props: z.infer<typeof textareaProps> }) {
	const name = props.name ?? props.label;
	const field = useFormValue(name, props.value ?? "", "Textarea", true);
	const disabled = props.disabled || field.isStreaming;
	return createElement(
		Field,
		{ name, disabled },
		createElement(FieldLabel, null, props.label),
		createElement(Textarea, {
			name,
			placeholder: props.placeholder,
			value: field.value,
			onValueChange: (next) => field.onValueChange(next),
			maxLength: props.maxLength,
			rows: props.rows,
			disabled,
			readOnly: props.readOnly,
		}),
	);
}

export const TextareaOpenUI: OpenUIComponentDefinition = defineComponent({
	...TextareaOpenUISpec,
	component: ({ props }) => {
		const parsed = textareaProps.safeParse(props);
		return parsed.success ? createElement(StreamedTextarea, { props: parsed.data }) : null;
	},
});

registerComponent(TextareaOpenUI);
