"use client";

import {
	createPasswordInputController,
	PasswordInput as UiPasswordInput,
	PasswordInputControl as UiPasswordInputControl,
	PasswordInputToggle as UiPasswordInputToggle,
} from "@ui-sdk/react/password-input";
import type { ComponentProps } from "react";

export type PasswordInputProps = ComponentProps<typeof UiPasswordInput>;
export type PasswordInputControlProps = ComponentProps<typeof UiPasswordInputControl>;
export type PasswordInputToggleProps = ComponentProps<typeof UiPasswordInputToggle>;

export { createPasswordInputController };

export function PasswordInput(props: PasswordInputProps) {
	return <UiPasswordInput {...props} className={joinClassName("ts-password-input", props.className)} />;
}

export function PasswordInputControl(props: PasswordInputControlProps) {
	return (
		<UiPasswordInputControl {...props} className={joinClassName("ts-password-input__control", props.className)} />
	);
}

export function PasswordInputToggle({ children, ...props }: PasswordInputToggleProps) {
	return (
		<UiPasswordInputToggle {...props} className={joinClassName("ts-password-input__toggle", props.className)}>
			{children !== undefined
				? children
				: (state) => (
						<span className="ts-motion-swap ts-motion-swap--icon" aria-hidden="true">
							<svg
								aria-hidden="true"
								data-ts-off={state.visible ? "" : undefined}
								viewBox="0 0 16 16"
								fill="none"
								stroke="currentColor"
								strokeWidth="1.5"
								strokeLinecap="round"
								strokeLinejoin="round"
							>
								<path d="M1.5 8s2.5-4.5 6.5-4.5S14.5 8 14.5 8s-2.5 4.5-6.5 4.5S1.5 8 1.5 8z" />
								<circle cx="8" cy="8" r="1.8" />
							</svg>
							<svg
								aria-hidden="true"
								data-ts-off={state.visible ? undefined : ""}
								viewBox="0 0 16 16"
								fill="none"
								stroke="currentColor"
								strokeWidth="1.5"
								strokeLinecap="round"
								strokeLinejoin="round"
							>
								<path d="M2 2l12 12M6.7 6.7a1.8 1.8 0 0 0 2.6 2.6M4.2 4.7C2.6 5.8 1.5 8 1.5 8s2.5 4.5 6.5 4.5c1.3 0 2.5-.4 3.5-1M9.8 3.8A6.5 6.5 0 0 1 14.5 8s-.9 1.6-2.4 2.8" />
							</svg>
						</span>
					)}
		</UiPasswordInputToggle>
	);
}

function joinClassName<S>(
	base: string,
	className: string | ((state: S) => string | undefined) | undefined,
): string | ((state: S) => string) {
	if (typeof className === "function") return (state) => [base, className(state)].filter(Boolean).join(" ");
	return [base, className].filter(Boolean).join(" ");
}
