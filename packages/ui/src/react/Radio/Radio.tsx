"use client";

import {
	createRadioGroupController,
	Radio as UiRadio,
	RadioGroup as UiRadioGroup,
	RadioIndicator as UiRadioIndicator,
} from "@ui-sdk/react/radio";
import type { ComponentProps } from "react";

export type RadioProps = ComponentProps<typeof UiRadio>;
export type RadioGroupProps<T extends string = string> = ComponentProps<typeof UiRadioGroup<T>>;
export type RadioIndicatorProps = ComponentProps<typeof UiRadioIndicator>;

export { createRadioGroupController };

export function RadioGroup<T extends string = string>(props: RadioGroupProps<T>) {
	return <UiRadioGroup {...props} className={joinClassName("ts-radio-group", props.className)} />;
}

export function Radio(props: RadioProps) {
	return <UiRadio {...props} className={joinClassName("ts-radio", props.className)} />;
}

export function RadioIndicator(props: RadioIndicatorProps) {
	return <UiRadioIndicator {...props} className={joinClassName("ts-radio__indicator", props.className)} />;
}

function joinClassName<S>(
	base: string,
	className: string | ((state: S) => string | undefined) | undefined,
): string | ((state: S) => string) {
	if (typeof className === "function") return (state) => [base, className(state)].filter(Boolean).join(" ");
	return [base, className].filter(Boolean).join(" ");
}
