"use client";

import {
	createTokenInputController,
	defaultCodec,
	fromText,
	type Token,
	type TokenCodec,
	type TokenDeletion,
	type TokenInputValue,
	toLabel,
	toText,
	TokenInput as UiTokenInput,
	TokenInputEditor as UiTokenInputEditor,
	TokenInputToken as UiTokenInputToken,
	TokenInputTokenRemove as UiTokenInputTokenRemove,
} from "@ui-sdk/react/token-input";
import type { ComponentProps } from "react";

export type TokenInputProps = ComponentProps<typeof UiTokenInput>;
export type TokenInputEditorProps = ComponentProps<typeof UiTokenInputEditor>;
export type TokenInputTokenProps = ComponentProps<typeof UiTokenInputToken>;
export type TokenInputTokenRemoveProps = ComponentProps<typeof UiTokenInputTokenRemove>;
export type { Token, TokenCodec, TokenDeletion, TokenInputValue };

export { createTokenInputController, defaultCodec, fromText, toLabel, toText };

export const TokenInput = UiTokenInput;

export function TokenInputEditor(props: TokenInputEditorProps) {
	return <UiTokenInputEditor {...props} className={joinClassName("ts-token-input__editor", props.className)} />;
}

export function TokenInputToken(props: TokenInputTokenProps) {
	return <UiTokenInputToken {...props} className={joinClassName("ts-token-input__token", props.className)} />;
}

export function TokenInputTokenRemove({ children, ...props }: TokenInputTokenRemoveProps) {
	return (
		<UiTokenInputTokenRemove {...props} className={joinClassName("ts-token-input__remove", props.className)}>
			{children !== undefined ? (
				children
			) : (
				<svg
					aria-hidden="true"
					viewBox="0 0 16 16"
					fill="none"
					stroke="currentColor"
					strokeWidth="1.5"
					strokeLinecap="round"
				>
					<path d="M4.5 4.5l7 7M11.5 4.5l-7 7" />
				</svg>
			)}
		</UiTokenInputTokenRemove>
	);
}

function joinClassName<S>(
	base: string,
	className: string | ((state: S) => string | undefined) | undefined,
): string | ((state: S) => string) {
	if (typeof className === "function") return (state) => [base, className(state)].filter(Boolean).join(" ");
	return [base, className].filter(Boolean).join(" ");
}
