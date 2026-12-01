"use client";

import { createElement } from "react";
import { z } from "zod/v4";
import { defineComponent } from "../../openui/define-component.js";
import { registerComponent } from "../../openui/registration-store.js";
import { useFormValue } from "../../openui/use-form-value.js";
import { Field, FieldLabel } from "../Field/Field.js";
import { Textarea } from "./Textarea.js";

const textareaProps = z.object({
	label: z.string().min(1),
	placeholder: z.string().optional(),
	value: z.string().optional(),
	maxLength: z.number().int().positive().optional(),
	rows: z.number().int().min(1).max(20).optional(),
	variant: z.enum(["soft", "outline"]).default("soft"),
	disabled: z.boolean().default(false),
	readOnly: z.boolean().default(false),
	name: z.string().min(1).optional(),
});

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
			variant: props.variant,
			disabled,
			readOnly: props.readOnly,
		}),
	);
}

export const TextareaOpenUI = defineComponent({
	name: "Textarea",
	description: "A multi-line text input for notes, instructions, and descriptions.",
	props: textareaProps,
	component: ({ props }) => {
		const parsed = textareaProps.safeParse(props);
		return parsed.success ? createElement(StreamedTextarea, { props: parsed.data }) : null;
	},
});

registerComponent(TextareaOpenUI);
