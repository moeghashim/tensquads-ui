"use client";

import { createElement } from "react";
import { z } from "zod/v4";
import { defineComponent } from "../../openui/define-component.js";
import { registerComponent } from "../../openui/registration-store.js";
import { useFormValue } from "../../openui/use-form-value.js";
import { Field, FieldLabel } from "../Field/Field.js";
import { OtpInput, OtpInputGroup, OtpInputSeparator, OtpInputSlot } from "./OtpInput.js";

const otpInputProps = z.object({
	label: z.string().min(1),
	length: z.number().int().min(4).max(8).default(6),
	value: z.string().optional(),
	disabled: z.boolean().default(false),
	readOnly: z.boolean().default(false),
	name: z.string().min(1).optional(),
});

function StreamedOtpInput({ props }: { props: z.infer<typeof otpInputProps> }) {
	const name = props.name ?? props.label;
	const field = useFormValue(name, props.value ?? "", "OtpInput", true);
	const disabled = props.disabled || field.isStreaming;
	const length = props.length;
	const split = length === 6 ? 3 : length === 8 ? 4 : 0;
	const indices = Array.from({ length }, (_, index) => index);

	return createElement(
		Field,
		{ name, disabled },
		createElement(FieldLabel, null, props.label),
		createElement(
			OtpInput,
			{
				name,
				maxLength: length,
				value: field.value,
				onValueChange: (next) => field.onValueChange(next),
				disabled,
				readOnly: props.readOnly,
			},
			split > 0
				? [
						createElement(
							OtpInputGroup,
							{ key: "start" },
							...indices.slice(0, split).map((index) => createElement(OtpInputSlot, { key: index, index })),
						),
						createElement(OtpInputSeparator, { key: "sep" }),
						createElement(
							OtpInputGroup,
							{ key: "end" },
							...indices.slice(split).map((index) => createElement(OtpInputSlot, { key: index, index })),
						),
					]
				: createElement(
						OtpInputGroup,
						null,
						...indices.map((index) => createElement(OtpInputSlot, { key: index, index })),
					),
		),
	);
}

export const OtpInputOpenUI = defineComponent({
	name: "OtpInput",
	description: "A one-time verification code input with discrete slots that stay left to right in both locales.",
	props: otpInputProps,
	component: ({ props }) => {
		const parsed = otpInputProps.safeParse(props);
		return parsed.success ? createElement(StreamedOtpInput, { props: parsed.data }) : null;
	},
});

registerComponent(OtpInputOpenUI);
