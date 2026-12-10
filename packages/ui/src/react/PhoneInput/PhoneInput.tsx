"use client";

import { Input as UiInput, InputGroup as UiInputGroup } from "@ui-sdk/react/input";
import type { ComponentProps } from "react";
import { useState } from "react";

export type PhoneCountry = "SA";

export type PhoneInputChangeDetails = {
	e164: string | null;
	digits: string;
	valid: boolean;
	reason: string;
	source: string;
	cancel: () => void;
};

export type PhoneInputProps = Omit<
	ComponentProps<typeof UiInput>,
	"type" | "onValueChange" | "value" | "defaultValue"
> & {
	value?: string;
	defaultValue?: string;
	defaultCountry?: PhoneCountry;
	invalid?: boolean;
	onValueChange?: (value: string, details: PhoneInputChangeDetails) => void;
	onValidityChange?: (valid: boolean) => void;
};

const ARABIC_INDIC = "٠١٢٣٤٥٦٧٨٩";
const EXTENDED_ARABIC_INDIC = "۰۱۲۳۴۵۶۷۸۹";

function normalizeDigits(raw: string): string {
	let out = "";
	for (const ch of raw) {
		if (ch >= "0" && ch <= "9") {
			out += ch;
			continue;
		}
		const arabIndex = ARABIC_INDIC.indexOf(ch);
		if (arabIndex !== -1) {
			out += String(arabIndex);
			continue;
		}
		const extIndex = EXTENDED_ARABIC_INDIC.indexOf(ch);
		if (extIndex !== -1) {
			out += String(extIndex);
		}
	}
	if (out.startsWith("9665") && out.length > 9) {
		out = out.slice(3);
	}
	if (out.startsWith("05") && out.length === 10) {
		out = out.slice(1);
	}
	return out;
}

export function formatSaudiPhone(raw: string): string {
	const digits = normalizeDigits(raw);
	if (digits.length <= 2) return digits;
	if (digits.length <= 5) return `${digits.slice(0, 2)} ${digits.slice(2)}`;
	return `${digits.slice(0, 2)} ${digits.slice(2, 5)} ${digits.slice(5)}`;
}

export function isValidSaudiMobile(raw: string): boolean {
	return /^5\d{8}$/.test(normalizeDigits(raw));
}

export function toSaudiE164(raw: string): string | null {
	const digits = normalizeDigits(raw);
	return /^5\d{8}$/.test(digits) ? `+966${digits}` : null;
}

export function PhoneInput({
	value: controlledValue,
	defaultValue = "",
	defaultCountry = "SA",
	invalid = false,
	placeholder = "55 000 0000",
	onValueChange,
	onValidityChange,
	className,
	...props
}: PhoneInputProps) {
	const [uncontrolledValue, setUncontrolledValue] = useState(() => formatSaudiPhone(defaultValue));
	const current = controlledValue !== undefined ? formatSaudiPhone(controlledValue) : uncontrolledValue;
	const digits = normalizeDigits(current);
	const isEmpty = digits.length === 0;
	const valid = isEmpty || isValidSaudiMobile(digits);

	return (
		<UiInputGroup
			dir="ltr"
			data-country={defaultCountry}
			data-invalid={invalid || undefined}
			className={
				typeof className === "function"
					? (state) => ["ts-phone-input", className(state as never)].filter(Boolean).join(" ")
					: ["ts-phone-input", className].filter(Boolean).join(" ")
			}
		>
			<span className="ts-phone-input__code" aria-hidden="true">
				<span className="ts-phone-input__iso">{defaultCountry}</span>
				<span>+966</span>
			</span>
			<UiInput
				{...props}
				type="tel"
				inputMode="tel"
				autoComplete={props.autoComplete ?? "tel-national"}
				placeholder={placeholder}
				pattern={props.pattern ?? "^5\\d \\d{3} \\d{4}$"}
				value={current}
				aria-invalid={invalid || props["aria-invalid"] || undefined}
				className="ts-phone-input__control"
				onValueChange={(nextRaw, details) => {
					const nextDigits = normalizeDigits(nextRaw);
					const nextFormatted = formatSaudiPhone(nextDigits);
					const nextValid = nextDigits.length === 0 || isValidSaudiMobile(nextDigits);
					let canceled = false;
					onValueChange?.(nextFormatted, {
						e164: toSaudiE164(nextDigits),
						digits: nextDigits,
						valid: nextValid,
						reason: details.reason,
						source: details.source,
						cancel: () => {
							canceled = true;
							details.cancel();
						},
					});
					if (canceled) return;
					if (controlledValue === undefined) setUncontrolledValue(nextFormatted);
					if (nextValid !== valid) {
						onValidityChange?.(nextValid);
					}
				}}
			/>
		</UiInputGroup>
	);
}
