"use client";

import { createElement, useContext } from "react";
import { z } from "zod/v4";
import { defineComponent } from "../../openui/define-component.js";
import { OpenUILocaleContext } from "../../openui/locale.js";
import { registerComponent } from "../../openui/registration-store.js";
import { useFormValue } from "../../openui/use-form-value.js";
import { Field, FieldLabel } from "../Field/Field.js";
import { PasswordInput, PasswordInputControl, PasswordInputToggle } from "./PasswordInput.js";

const passwordInputProps = z.object({
	label: z.string().min(1),
	placeholder: z.string().optional(),
	value: z.string().optional(),
	autoComplete: z.enum(["current-password", "new-password", "off"]).default("current-password"),
	disabled: z.boolean().default(false),
	readOnly: z.boolean().default(false),
	name: z.string().min(1).optional(),
});

function StreamedPasswordInput({ props }: { props: z.infer<typeof passwordInputProps> }) {
	const locale = useContext(OpenUILocaleContext);
	const ar = locale === "ar";
	const name = props.name ?? props.label;
	const field = useFormValue(name, props.value ?? "", "PasswordInput", true);
	const disabled = props.disabled || field.isStreaming;
	return createElement(
		Field,
		{ name, disabled },
		createElement(FieldLabel, null, props.label),
		createElement(
			PasswordInput,
			{
				name,
				value: field.value,
				onValueChange: (next) => field.onValueChange(next),
				autoComplete: props.autoComplete,
				disabled,
				readOnly: props.readOnly,
			},
			createElement(PasswordInputControl, { placeholder: props.placeholder }),
			createElement(PasswordInputToggle, { "aria-label": ar ? "إظهار كلمة المرور" : "Show password" }),
		),
	);
}

export const PasswordInputOpenUI = defineComponent({
	name: "PasswordInput",
	description: "A masked password or secret input with an inline reveal toggle.",
	props: passwordInputProps,
	component: ({ props }) => {
		const parsed = passwordInputProps.safeParse(props);
		return parsed.success ? createElement(StreamedPasswordInput, { props: parsed.data }) : null;
	},
});

registerComponent(PasswordInputOpenUI);
