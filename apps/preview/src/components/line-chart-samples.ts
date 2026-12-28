import type { Locale } from "../../../../packages/ui/src/schemas/index";

const digits = (locale: Locale) => new Intl.NumberFormat(locale === "ar" ? "ar-EG-u-nu-arab" : "en-US");

/** Sales by day in SAR. 1 December 2026 is a Tuesday, and November has 30 days. */
export const DECEMBER = [
	900, 1000, 1170, 1760, 1650, 1110, 1000, 990, 1010, 1270, 1800, 1680, 1200, 1000, 990, 1100, 1280, 1920, 1800, 1210,
	1090, 990, 1100, 1380, 1960, 1840, 1310, 1100,
];
export const NOVEMBER = [
	960, 870, 760, 840, 1060, 1500, 1400, 1050, 880, 830, 840, 1080, 1600, 1430, 1060, 960, 830, 930, 1170, 1630, 1530,
	1070, 960, 910, 930, 1170, 1750, 1560, 1160, 1040,
];
/** 90 days of sales, 29 September to 27 December 2026. */
export const QUARTER = [
	650, 730, 930, 1400, 1310, 920, 820, 770, 850, 1060, 1540, 1440, 1050, 760, 710, 790, 1000, 1500, 1400, 990, 890,
	830, 910, 1130, 1640, 1540, 940, 830, 770, 850, 1070, 1600, 1490, 1060, 950, 890, 970, 1200, 1740, 1450, 1010, 890,
	830, 910, 1150, 1700, 1580, 1130, 1010, 950, 1040, 1270, 1660, 1540, 1070, 950, 890, 970, 1220, 1800, 1680, 1200,
	1070, 1010, 1100, 1160, 1760, 1630, 1140, 1010, 940, 1040, 1290, 1900, 1770, 1270, 1130, 1060, 980, 1230, 1860, 1720,
	1210, 1070, 1000, 1100, 1360, 2000, 1860, 1340,
];
/** Average rating of each week, from Monday 2 November 2026. The fourth week had no reviews. */
export const RATINGS = [4.3, 4.4, 4.2, null, 4.5, 4.6, 4.6, 4.8];

/** Average rating of each of the 26 weeks of half a year. */
export const HALF_YEAR_RATINGS = [
	4.1, 4.2, 4.2, 4.3, 4.1, 4.4, 4.3, 4.5, 4.4, 4.4, 4.6, 4.5, 4.3, 4.4, 4.6, 4.7, 4.5, 4.6, 4.8, 4.7, 4.7, 4.9, 4.8,
	4.6, 4.7, 4.8,
];

export const monthDays = (locale: Locale) => Array.from({ length: 31 }, (_, index) => digits(locale).format(index + 1));

function dates(locale: Locale, start: number, count: number, step: number) {
	const format = new Intl.DateTimeFormat(locale === "ar" ? "ar-EG-u-nu-arab" : "en-US", {
		month: "short",
		day: "numeric",
		timeZone: "UTC",
	});
	return Array.from({ length: count }, (_, index) => format.format(start + index * step * 86_400_000));
}

export const quarterDays = (locale: Locale) => dates(locale, Date.UTC(2026, 8, 29), QUARTER.length, 1);
export const ratingWeeks = (locale: Locale) => dates(locale, Date.UTC(2026, 10, 2), RATINGS.length, 7);
export const halfYearWeeks = (locale: Locale) =>
	HALF_YEAR_RATINGS.map((_, index) => `${locale === "ar" ? "أ" : "W"}${digits(locale).format(index + 1)}`);
