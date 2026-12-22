"use client";

import {
	NumberInput as UiNumberInput,
	NumberInputControl as UiNumberInputControl,
	NumberInputGroup as UiNumberInputGroup,
} from "@ui-sdk/react/number-input";
import type { ComponentProps } from "react";
import type { Locale } from "../../schemas/index.js";
import { isolateCurrency } from "../internal/currency.js";

export type CurrencyInputProps = Omit<ComponentProps<typeof UiNumberInput>, "children" | "locale"> & {
	currency?: string;
	locale?: Locale;
	placeholder?: string;
	invalid?: boolean;
	id?: string;
	"aria-label"?: string;
	"aria-labelledby"?: string;
	"aria-describedby"?: string;
	inputProps?: Omit<ComponentProps<typeof UiNumberInputControl>, "className">;
};

function intlLocaleFor(locale: Locale): string {
	return locale === "ar" ? "ar-EG-u-nu-arab" : "en-US";
}

function currencyUnit(currency: string, locale: Locale): string {
	try {
		const parts = new Intl.NumberFormat(intlLocaleFor(locale), { style: "currency", currency }).formatToParts(0);
		const unit = parts.find((part) => part.type === "currency")?.value;
		return unit ? unit.replace(/[\u200e\u200f]/g, "").trim() : currency;
	} catch {
		return currency;
	}
}

function currencyFractionDigits(currency: string): number {
	try {
		return (
			new Intl.NumberFormat("en-US", { style: "currency", currency }).resolvedOptions().maximumFractionDigits ?? 2
		);
	} catch {
		return 2;
	}
}

export function CurrencyInput({
	currency = "SAR",
	locale = "en",
	format,
	step,
	largeStep,
	placeholder,
	invalid = false,
	id,
	"aria-label": ariaLabel,
	"aria-labelledby": ariaLabelledby,
	"aria-describedby": ariaDescribedby,
	inputProps,
	className,
	...props
}: CurrencyInputProps) {
	const digits = currencyFractionDigits(currency);
	const resolvedStep = step ?? (digits > 0 ? 1 / 10 ** digits : 1);
	const resolvedLargeStep = largeStep ?? (digits > 0 ? 1 : 10);
	const unit = currencyUnit(currency, locale);
	const resolvedFormat: Intl.NumberFormatOptions = {
		style: "decimal",
		...format,
		minimumFractionDigits: format?.minimumFractionDigits ?? Math.min(digits, format?.maximumFractionDigits ?? digits),
		maximumFractionDigits: format?.maximumFractionDigits ?? Math.max(digits, format?.minimumFractionDigits ?? digits),
	};

	return (
		<UiNumberInput
			{...props}
			locale={intlLocaleFor(locale)}
			format={resolvedFormat}
			step={resolvedStep}
			largeStep={resolvedLargeStep}
			data-currency={currency}
			className={
				typeof className === "function"
					? (state) => ["ts-currency-input-root", className(state)].filter(Boolean).join(" ")
					: ["ts-currency-input-root", className].filter(Boolean).join(" ")
			}
		>
			<UiNumberInputGroup className="ts-currency-input" data-invalid={invalid ? "" : undefined}>
				<span className="ts-currency-input__unit" aria-hidden="true">
					{isolateCurrency(unit)}
				</span>
				<UiNumberInputControl
					{...inputProps}
					id={id ?? inputProps?.id}
					placeholder={placeholder ?? inputProps?.placeholder}
					aria-label={ariaLabel ?? inputProps?.["aria-label"]}
					aria-labelledby={ariaLabelledby ?? inputProps?.["aria-labelledby"]}
					aria-describedby={ariaDescribedby ?? inputProps?.["aria-describedby"]}
					aria-invalid={invalid || inputProps?.["aria-invalid"] || undefined}
					className="ts-currency-input__control"
				/>
			</UiNumberInputGroup>
		</UiNumberInput>
	);
}
