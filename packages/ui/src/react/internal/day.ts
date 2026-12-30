import type { Locale } from "../../schemas/index.js";

/** One text for a day on the report page and on the card that opens it. */
export function formatDay(time: Date, locale: Locale): string {
	return new Intl.DateTimeFormat(locale === "ar" ? "ar-EG-u-nu-arab" : "en-GB", {
		day: "numeric",
		month: "long",
		year: "numeric",
		timeZone: "UTC",
	}).format(time);
}
