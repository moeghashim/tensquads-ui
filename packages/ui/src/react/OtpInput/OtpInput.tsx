"use client";

import {
	createOTPInputController,
	OTPInput as UiOTPInput,
	OTPInputGroup as UiOTPInputGroup,
	OTPInputSeparator as UiOTPInputSeparator,
	OTPInputSlot as UiOTPInputSlot,
} from "@ui-sdk/react/otp-input";
import type { ComponentProps } from "react";

export type OtpInputProps = ComponentProps<typeof UiOTPInput>;
export type OtpInputGroupProps = ComponentProps<typeof UiOTPInputGroup>;
export type OtpInputSeparatorProps = ComponentProps<typeof UiOTPInputSeparator>;
export type OtpInputSlotProps = ComponentProps<typeof UiOTPInputSlot>;

export { createOTPInputController, createOTPInputController as createOtpInputController };

export function OtpInput({ dir = "ltr", className, ...props }: OtpInputProps) {
	return <UiOTPInput {...props} dir={dir} className={joinClassName("ts-otp-input", className)} />;
}

export function OtpInputGroup(props: OtpInputGroupProps) {
	return <UiOTPInputGroup {...props} className={joinClassName("ts-otp-input__group", props.className)} />;
}

export function OtpInputSlot(props: OtpInputSlotProps) {
	return <UiOTPInputSlot {...props} className={joinClassName("ts-otp-input__slot", props.className)} />;
}

export function OtpInputSeparator({ children, ...props }: OtpInputSeparatorProps) {
	return (
		<UiOTPInputSeparator {...props} className={joinClassName("ts-otp-input__separator", props.className)}>
			{children !== undefined ? children : "–"}
		</UiOTPInputSeparator>
	);
}

export {
	OtpInput as OTPInput,
	OtpInputGroup as OTPInputGroup,
	OtpInputSeparator as OTPInputSeparator,
	OtpInputSlot as OTPInputSlot,
};

function joinClassName<S>(
	base: string,
	className: string | ((state: S) => string | undefined) | undefined,
): string | ((state: S) => string) {
	if (typeof className === "function") return (state) => [base, className(state)].filter(Boolean).join(" ");
	return [base, className].filter(Boolean).join(" ");
}
