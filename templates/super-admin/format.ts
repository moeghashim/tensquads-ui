import type { Locale } from "@tensquads/ui/schemas";
import type { Localized } from "./types";

export const text = (value: Localized, locale: Locale) => (typeof value === "string" ? value : value[locale]);

export const fill = (template: string, values: Record<string, string>) =>
	template.replace(/\{(\w+)\}/g, (match, key: string) => values[key] ?? match);

export type Plural = Partial<Record<Intl.LDMLPluralRule, string>> & { other: string };

/** Two letters for a mark. Arabic letters are kept apart, without the article. */
export function initials(name: string, locale: Locale) {
	return name
		.split(/\s+/)
		.filter((word) => word && word !== "&")
		.slice(0, 2)
		.map((word) => (locale === "ar" ? word.replace(/^(و|ال)(?=..)/, "").charAt(0) : word.charAt(0)))
		.join(locale === "ar" ? "\u200c" : "");
}

export function formats(locale: Locale) {
	const tag = locale === "ar" ? "ar-EG-u-nu-arab" : "en-US";
	const dateTag = locale === "ar" ? tag : "en-GB";
	// An Arabic amount or time is isolated, so the bidi order cannot move its sign or its "$".
	const isolate = (value: string) => (locale === "ar" ? `\u2068${value}\u2069` : value);
	const number = (value: number) => new Intl.NumberFormat(tag).format(value);
	const money = (value: number, currency: string, digits = 0) =>
		isolate(
			new Intl.NumberFormat(tag, {
				style: "currency",
				currency,
				minimumFractionDigits: digits,
				maximumFractionDigits: digits,
			})
				.format(value)
				.replace("US$", "$"),
		);
	const percent = (share: number, digits = 0) =>
		new Intl.NumberFormat(tag, {
			style: "percent",
			minimumFractionDigits: digits,
			maximumFractionDigits: digits,
		}).format(share);
	const date = (time: number | string, options: Intl.DateTimeFormatOptions) =>
		new Intl.DateTimeFormat(dateTag, { timeZone: "UTC", ...options }).format(new Date(time));
	const clock = (time: number | string) => isolate(date(time, { hour: "2-digit", minute: "2-digit", hourCycle: "h23" }));
	const plural = (forms: Plural, count: number) =>
		fill(forms[new Intl.PluralRules(locale).select(count)] ?? forms.other, { n: number(count) });
	return {
		number,
		money,
		percent,
		date,
		clock,
		plural,
		when: (time: string) =>
			`${date(time, { day: "numeric", month: locale === "ar" ? "long" : "short" })}${locale === "ar" ? "،" : ","} ${clock(time)}`,
	};
}
