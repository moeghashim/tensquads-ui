"use client";

import {
	createNumberInputController,
	NumberInput as UiNumberInput,
	NumberInputControl as UiNumberInputControl,
	NumberInputDecrement as UiNumberInputDecrement,
	NumberInputGroup as UiNumberInputGroup,
	NumberInputIncrement as UiNumberInputIncrement,
	NumberInputScrubArea as UiNumberInputScrubArea,
	NumberInputScrubAreaCursor as UiNumberInputScrubAreaCursor,
} from "@ui-sdk/react/number-input";
import type { ComponentProps } from "react";

export type NumberInputProps = ComponentProps<typeof UiNumberInput>;
export type NumberInputGroupProps = ComponentProps<typeof UiNumberInputGroup>;
export type NumberInputControlProps = ComponentProps<typeof UiNumberInputControl>;
export type NumberInputDecrementProps = ComponentProps<typeof UiNumberInputDecrement>;
export type NumberInputIncrementProps = ComponentProps<typeof UiNumberInputIncrement>;
export type NumberInputScrubAreaProps = ComponentProps<typeof UiNumberInputScrubArea>;
export type NumberInputScrubAreaCursorProps = ComponentProps<typeof UiNumberInputScrubAreaCursor>;

export { createNumberInputController };

export function NumberInput(props: NumberInputProps) {
	return <UiNumberInput {...props} className={joinClassName("ts-number-input", props.className)} />;
}

export function NumberInputGroup(props: NumberInputGroupProps) {
	return <UiNumberInputGroup {...props} className={joinClassName("ts-number-input__group", props.className)} />;
}

export function NumberInputControl(props: NumberInputControlProps) {
	return <UiNumberInputControl {...props} className={joinClassName("ts-number-input__control", props.className)} />;
}

export function NumberInputDecrement({ children, ...props }: NumberInputDecrementProps) {
	return (
		<UiNumberInputDecrement {...props} className={joinClassName("ts-number-input__stepper", props.className)}>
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
					<path d="M3.5 8h9" />
				</svg>
			)}
		</UiNumberInputDecrement>
	);
}

export function NumberInputIncrement({ children, ...props }: NumberInputIncrementProps) {
	return (
		<UiNumberInputIncrement {...props} className={joinClassName("ts-number-input__stepper", props.className)}>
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
					<path d="M8 3.5v9M3.5 8h9" />
				</svg>
			)}
		</UiNumberInputIncrement>
	);
}

export function NumberInputScrubArea(props: NumberInputScrubAreaProps) {
	return (
		<UiNumberInputScrubArea {...props} className={joinClassName("ts-number-input__scrub-area", props.className)} />
	);
}

export function NumberInputScrubAreaCursor(props: NumberInputScrubAreaCursorProps) {
	return (
		<UiNumberInputScrubAreaCursor
			{...props}
			className={joinClassName("ts-number-input__scrub-cursor", props.className)}
		/>
	);
}

function joinClassName<S>(
	base: string,
	className: string | ((state: S) => string | undefined) | undefined,
): string | ((state: S) => string) {
	if (typeof className === "function") return (state) => [base, className(state)].filter(Boolean).join(" ");
	return [base, className].filter(Boolean).join(" ");
}
