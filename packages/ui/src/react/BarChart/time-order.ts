// Whether chart labels are in time order, for the default highlight of the newest bar.

const WEEKDAYS = [
	["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"],
	["sun", "mon", "tue", "wed", "thu", "fri", "sat"],
	["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"],
];
const MONTHS = [
	[
		"january",
		"february",
		"march",
		"april",
		"may",
		"june",
		"july",
		"august",
		"september",
		"october",
		"november",
		"december",
	],
	["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"],
	["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"],
];

function western(label: string): string {
	return label
		.trim()
		.toLowerCase()
		.replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)));
}

/** The place of a label in a repeating list of names, such as weekdays. */
function named(lists: string[][], label: string): number | undefined {
	for (const list of lists) {
		const index = list.indexOf(label.replace(/\.$/, "").replace("الإثنين", "الاثنين"));
		if (index >= 0) return index;
	}
	return undefined;
}

/** A day with a month, such as "3 Dec" or "Dec 3". */
function date(label: string): number | undefined {
	const match = label.match(/^(?:(\d{1,2}) (\p{L}+)\.?|(\p{L}+)\.? (\d{1,2}))$/u);
	const month = match && named(MONTHS, match[2] ?? match[3]!);
	return match && month !== undefined && month !== null ? month * 31 + Number(match[1] ?? match[4]) - 1 : undefined;
}

/** The start of a time of day or of a range of hours, such as "14:00" or "12-14". */
function hour(label: string): number | undefined {
	const match = label.match(/^(\d{1,2})(?::(\d{2}))?(?:\s*[-–]\s*\d{1,2}(?::\d{2})?)$|^(\d{1,2}):(\d{2})$/);
	const start = match && Number(match[1] ?? match[3]) * 60 + Number(match[2] ?? match[4] ?? 0);
	return start === null || start >= 24 * 60 ? undefined : start;
}

type Family = { read: (label: string) => number | undefined; cycle?: number };

const FAMILIES: Family[] = [
	{ read: (label) => named(WEEKDAYS, label), cycle: 7 },
	{ read: (label) => named(MONTHS, label), cycle: 12 },
	{ read: date, cycle: 12 * 31 },
	{ read: hour, cycle: 24 * 60 },
	{ read: (label) => (/^\d{4}(-\d{2}(-\d{2})?)?$/.test(label) ? Date.parse(label) : undefined) },
];

/** False for time labels out of order. Undefined when the labels do not say what they are. */
export function inTimeOrder(labels: readonly string[]): boolean | undefined {
	const values = labels.map(western);
	for (const { read, cycle } of FAMILIES) {
		const places = values.map(read);
		if (places.some((place) => place === undefined)) continue;
		const steps = (places as number[]).slice(1).map((place, index) => place - (places[index] as number));
		if (!cycle) return steps.every((step) => step > 0);
		// Time goes forward in steps of at most half a cycle, and it passes the end of the cycle one time at most.
		const forward = steps.map((step) => (step + cycle) % cycle);
		return (
			forward.every((step) => step > 0 && step <= cycle / 2) && forward.reduce((sum, step) => sum + step, 0) < cycle
		);
	}
	return undefined;
}
