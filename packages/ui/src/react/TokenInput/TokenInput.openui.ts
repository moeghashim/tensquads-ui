"use client";

import { createElement, useMemo } from "react";
import { z } from "zod/v4";
import { defineComponent, type OpenUIComponentDefinition } from "../../openui/define-component.js";
import { registerComponent } from "../../openui/registration-store.js";
import { useFormValue } from "../../openui/use-form-value.js";
import { Field, FieldLabel } from "../Field/Field.js";
import {
	fromText,
	TokenInput,
	TokenInputEditor,
	TokenInputToken,
	TokenInputTokenRemove,
	type TokenInputValue,
	toText,
} from "./TokenInput.js";

const tokenInputProps = z.object({
	label: z.string().min(1),
	tokens: z.array(z.string().min(1)).max(20).default([]),
	placeholder: z.string().optional(),
	disabled: z.boolean().default(false),
	readOnly: z.boolean().default(false),
	name: z.string().min(1).optional(),
});

function StreamedTokenInput({ props }: { props: z.infer<typeof tokenInputProps> }) {
	const name = props.name ?? props.label;
	const defaultTokens = useMemo<TokenInputValue>(
		() => props.tokens.map((tag) => ({ type: "tag", value: tag, label: tag })),
		[props.tokens],
	);
	const field = useFormValue(name, toText(defaultTokens), "TokenInput", true);
	const value = useMemo(() => fromText(field.value), [field.value]);
	const disabled = props.disabled || field.isStreaming;
	return createElement(
		Field,
		{ name, disabled },
		createElement(FieldLabel, null, props.label),
		createElement(
			TokenInput,
			{
				name,
				value,
				onValueChange: (next) => field.onValueChange(toText(next)),
				disabled,
				readOnly: props.readOnly,
				renderToken: (token) =>
					createElement(TokenInputToken, null, token.label, createElement(TokenInputTokenRemove)),
			},
			createElement(TokenInputEditor, { placeholder: props.placeholder }),
		),
	);
}

export const TokenInputOpenUI: OpenUIComponentDefinition = defineComponent({
	name: "TokenInput",
	description: "A text input that mixes editable text with removable tag tokens.",
	props: tokenInputProps,
	component: ({ props }) => {
		const parsed = tokenInputProps.safeParse(props);
		return parsed.success ? createElement(StreamedTokenInput, { props: parsed.data }) : null;
	},
});

registerComponent(TokenInputOpenUI);
