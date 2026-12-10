import type { Locale } from "../../../schemas/index.js";

export function formatRollingValue(value: number, locale: Locale, format?: Intl.NumberFormatOptions): string {
	if (!Number.isFinite(value)) return String(value);
	const intlLocale = locale === "ar" ? "ar-EG-u-nu-arab" : "en-US";
	return new Intl.NumberFormat(intlLocale, format).format(value);
}
