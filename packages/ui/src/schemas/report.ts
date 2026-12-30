import { z } from "zod/v4";

// PLAN.md D86: the host fills the facts, a model writes only the words.

const id = z.string().min(1);
const text = z.string().min(1);
const rating = z.number().min(0).max(5);
const price = z.number().min(0);
const count = z.int().min(0);
const latitude = z.number().min(-90).max(90);
const longitude = z.number().min(-180).max(180);
const sourceIds = z.array(id).optional();

/** Spans as in `HoursGrid`: hours of the day. An end at or before the start passes midnight. */
const hours = z.array(z.strictObject({ start: z.number().min(0).lt(24), end: z.number().min(0).max(24) }));

const owner = z.object({
	name: text,
	lat: latitude.optional(),
	lng: longitude.optional(),
	rating: rating.optional(),
	price: price.optional(),
	hours: hours.optional(),
});

const place = z.object({
	id,
	name: text,
	lat: latitude.optional(),
	lng: longitude.optional(),
	rating: rating.optional(),
	reviewCount: count.optional(),
	price: price.optional(),
	priceLevel: z.int().min(1).max(4).optional(),
	hours: hours.optional(),
	note: text.optional(),
	sourceIds,
});

const tally = z.object({ label: text, count });

const source = z.object({
	id,
	title: text,
	url: z.url({ protocol: /^https?$/ }).optional(),
	quote: text.optional(),
});

const factShape = {
	id,
	area: text.optional(),
	checkedAt: z.iso.date(),
	radiusKm: z.number().positive().optional(),
	currency: z
		.string()
		.regex(/^[A-Z]{3}$/, "Use a three-letter currency code such as SAR")
		.optional(),
	priceItem: text.optional(),
	hoursDay: text.optional(),
	reviewsRead: count.optional(),
	owner: owner.optional(),
	places: z.array(place).max(20),
	complaints: z.array(tally).optional(),
	praise: z.array(tally).optional(),
	sources: z.array(source),
};

const timeFormat = "Write a time with its minutes, such as 21:00, or as 9 pm.";
const supportingSources = z.array(id).describe("Ids from `sources`, never ids of places").optional();

const action = z.object({
	id: id.describe("A short identifier of the action, unique in the report"),
	title: text.describe("What the owner should do, in a few words"),
	finding: text.describe(`Why, in one to three sentences. Use only figures that are in the facts. ${timeFormat}`),
	metric: z
		.object({
			value: text.describe(`One figure from the facts, as the reader should see it. ${timeFormat}`),
			label: text.describe("What the figure counts, in a few words"),
		})
		.describe("The figure that supports the action")
		.optional(),
	actionLabel: text.describe("The text of the button that starts the action, in a few words").optional(),
	sourceIds: supportingSources,
});

const finding = z.object({
	text: text.describe(`One finding in one or two sentences. Use only figures that are in the facts. ${timeFormat}`),
	sourceIds: supportingSources,
});

const wordShape = {
	title: text.describe("The title of the report, for example what was compared and where"),
	summary: text.describe("The answer in one to three sentences: what matters most for the owner"),
	actions: z.array(action).max(3).describe("Up to three things that the owner can do now, the most useful first"),
	findings: z.array(finding).max(6).describe("Up to six findings that are not actions"),
	gaps: z.array(text).max(5).describe("Up to five things that you could not find, one sentence each"),
};

/** The words of a report, with a description for each field, so that a host can give it to a model. */
export const CompetitorReportWordsSchema = z.object(wordShape);

type Report = z.infer<z.ZodObject<typeof factShape & typeof wordShape>>;
type Path = (string | number)[];

function check(report: Report, context: z.RefinementCtx) {
	const fail = (path: Path, message: string) => context.addIssue({ code: "custom", path, message });
	const unique = (items: readonly { id: string }[], field: string) => {
		const seen = new Set<string>();
		for (const [index, item] of items.entries()) {
			if (seen.has(item.id)) fail([field, index, "id"], `Repeated id "${item.id}"`);
			seen.add(item.id);
		}
	};
	unique(report.places, "places");
	unique(report.sources, "sources");
	unique(report.actions, "actions");

	const sources = new Set(report.sources.map((item) => item.id));
	const cites = (items: readonly { sourceIds?: string[] }[], field: string) => {
		for (const [index, item] of items.entries()) {
			for (const [position, sourceId] of (item.sourceIds ?? []).entries()) {
				if (!sources.has(sourceId))
					fail([field, index, "sourceIds", position], `No source has the id "${sourceId}"`);
			}
		}
	};
	cites(report.places, "places");
	cites(report.actions, "actions");
	cites(report.findings, "findings");

	type Located = { lat?: number; lng?: number; price?: number };
	const located: [Path, Located | undefined][] = [
		[["owner"], report.owner],
		...report.places.map((item, index): [Path, Located] => [["places", index], item]),
	];
	for (const [path, item] of located) {
		if (!item) continue;
		if (item.lat !== undefined && item.lng === undefined) fail([...path, "lng"], "A latitude needs a longitude");
		if (item.lng !== undefined && item.lat === undefined) fail([...path, "lat"], "A longitude needs a latitude");
		if (item.price !== undefined && report.currency === undefined) {
			fail([...path, "price"], "A price needs the currency of the report");
		}
	}
}

export const CompetitorReportSchema = z.object({ ...factShape, ...wordShape }).superRefine(check);

export type CompetitorReportData = z.infer<typeof CompetitorReportSchema>;

const ARABIC_DIGITS = /[\u0660-\u0669\u06f0-\u06f9]/g;

/** Arabic digits and separators as Latin ones, without the marks that hide inside formatted numbers. */
function normalize(value: string): string {
	return value
		.replace(/[\u061c\u200e\u200f\u2066-\u2069]/g, "")
		.replace(ARABIC_DIGITS, (digit) => String(digit.charCodeAt(0) & 0x0f))
		.replace(/(?<=[\p{L}\p{M}])[:.](?=\d)/gu, " ")
		.replace(/\u066b/g, ".")
		.replace(/\u066c/g, ",")
		.replace(/\u066a/g, "%");
}

const half = (name: string) =>
	`(?:(?<${name}>[ap])\\.?m\\.?(?![a-z])|(?<${name}Ar>صباح(?:\\u064b?\\u0627\\u064b?)?|مساء(?:\\u064b\\u0627?|\\u0627\\u064b?)?|ص|م)(?![\\u0621-\\u065f]))`;

// A time with minutes, an hour with am or pm, a number with thousands, or a plain number with its percent sign.
const sign = "(?:(?<![\\d%]\\s*)(?:−|(?<![\\p{L}\\p{M}])-))?";
const FIGURE = new RegExp(
	[
		`(?<time>(?<![\\d:])(?<hour>\\d+):(?<minute>\\d{2})(?![\\d:])(?:\\s*${half("half")})?)`,
		`(?<oclock>(?<![\\d:])(?<!\\d[.,])(?<only>\\d+)\\s*${half("end")})`,
		`(?<number>${sign}(?:\\d+(?:,\\d{3})*(?:\\.\\d+)?|\\.\\d+))(?<percent>\\s*%)?`,
	].join("|"),
	"giu",
);

const MONTHS = [
	["January", "يناير"],
	["February", "فبراير"],
	["March", "مارس"],
	["April", "[أا]بريل"],
	["May", "مايو"],
	["June", "يونيو"],
	["July", "يوليو"],
	["August", "[أا]غسطس"],
	["September", "سبتمبر"],
	["October", "[أا]كتوبر"],
	["November", "نوفمبر"],
	["December", "ديسمبر"],
] as const;

/** The day `checkedAt` as people write it: with the name of its month, or in digits with its year. */
function writtenDate(checkedAt: string): RegExp {
	const [year, month, day] = checkedAt.split("-").map(Number) as [number, number, number];
	const [english, arabic] = MONTHS[month - 1]!;
	const name = `(?:(?:${english}|${english.slice(0, 3)}\\.?)(?![A-Za-z])|${arabic}(?![\\u0621-\\u065f]))`;
	const end = `(?!\\d|[.,]\\d|\\s*%)`;
	const d = `0?${day}(?:st|nd|rd|th)?`;
	// A year that follows must be the year of the check.
	// A year that starts another date does not belong to this one.
	const checkedYear = `${year}${end}(?![-/]\\d)`;
	const noYear = `(?![,،]?\\s*\\d{4}(?![-/.]\\d))`;
	const punctuation = `(?=$|(?!%)\\p{P}(?:\\s|$))`;
	const m = `0?${month}`;
	return new RegExp(
		[
			`(?<![\\d:.,/-])${d}\\s+(?:of\\s+|من\\s+)?${name}(?:[,،]?\\s*${checkedYear}|${noYear})`,
			`${name}\\s+${d}(?:[,،]?\\s+${checkedYear}|${noYear}${punctuation})`,
			`(?<!\\d)${year}([-/.])${m}\\1(?:0)?${day}${end}`,
			`(?<![\\d/.-])0?${day}([-/.])${m}(?:\\2)${year}${end}`,
		].join("|"),
		"gu",
	);
}

type Figure =
	| { kind: "time"; value: number | null; written: string }
	| { kind: "number" | "percent"; value: number; decimals: number; written: string };

/** The figures of a text. A date that matches `date` is one whole and gives none. */
function figures(value: string, date?: RegExp): Figure[] {
	let normalized = normalize(value);
	// Blanks of the same length, so that each figure stays at its place.
	if (date) normalized = normalized.replace(date, (found) => " ".repeat(found.length));
	// The reported figure is the one that the writer wrote, with its own digits.
	const written = value.replace(/[\u061c\u200e\u200f\u2066-\u2069]/g, "");
	return [...normalized.matchAll(FIGURE)].map((match) => {
		const source = written.slice(match.index, match.index + match[0].length).trim();
		const groups = match.groups!;
		if (groups.time || groups.oclock) {
			let hour = Number(groups.hour ?? groups.only);
			const english = groups.half ?? groups.end;
			const arabic = groups.halfAr ?? groups.endAr;
			const minute = Number(groups.minute ?? 0);
			const invalidHour = english || arabic ? hour < 1 || hour > 12 : hour > 24 || (hour === 24 && minute !== 0);
			if (invalidHour && groups.endAr === "م") {
				return { kind: "number", value: hour, decimals: 0, written: source.slice(0, groups.only!.length) };
			}
			if (invalidHour || minute > 59) return { kind: "time", value: null, written: source };
			if (english || arabic) {
				const later = english ? english.toLowerCase() === "p" : arabic!.startsWith("م");
				hour = (hour % 12) + (later ? 12 : 0);
			}
			return { kind: "time", value: (hour % 24) * 60 + minute, written: source };
		}
		const digits = groups.number!.replace(/,/g, "").replace("−", "-");
		return {
			kind: groups.percent ? "percent" : "number",
			value: Number(digits),
			decimals: digits.split(".")[1]?.length ?? 0,
			written: source,
		};
	});
}

const equal = (a: number, b: number) => Math.abs(a - b) < 1e-9;

function decimalAverage(values: number[], minDecimals: number) {
	const parts = values.map((value) => {
		const [digits, exponent] = value.toString().split("e");
		const decimals = (digits!.split(".")[1]?.length ?? 0) - Number(exponent ?? 0);
		return { units: BigInt(digits!.replace(".", "")), decimals };
	});
	const precision = Math.max(0, ...parts.map((part) => part.decimals));
	const sum = parts.reduce((total, part) => total + part.units * 10n ** BigInt(precision - part.decimals), 0n);
	const divisor = BigInt(values.length) * 10n ** BigInt(precision);
	return (places: number) => {
		const decimals = Math.min(places, 324);
		const scaled = sum * 10n ** BigInt(decimals);
		if (decimals < minDecimals && scaled % divisor !== 0n) return undefined;
		const rounded = (scaled + divisor / 2n) / divisor;
		return Number(`${rounded}e-${decimals}`);
	};
}

/**
 * Each number in the words of a report that is not in its facts, with the field that holds it. It reads Latin and
 * Arabic digits, separators, percent and times, also "11 pm". It accepts the day and the month of `checkedAt` only
 * in a written date. It cannot see a right number in a wrong sentence, or a number that is written as a word.
 */
export function findUnsupportedFigures(report: CompetitorReportData): { field: string; figure: string }[] {
	const numbers: number[] = [];
	const percents: number[] = [];
	const times: number[] = [];
	const addNumber = (...values: (number | undefined)[]) => {
		for (const value of values) if (value !== undefined) numbers.push(value);
	};
	const addText = (...values: (string | undefined)[]) => {
		for (const value of values) {
			for (const figure of figures(value ?? "")) {
				if (figure.value === null) continue;
				if (figure.kind === "time") times.push(figure.value);
				else if (figure.kind === "percent") percents.push(figure.value);
				else numbers.push(figure.value);
			}
		}
	};

	addNumber(report.radiusKm, report.reviewsRead, report.places.length);
	// The day and the month count only in a written date. The year is also a plain number.
	addNumber(Number(report.checkedAt.slice(0, 4)));
	const date = writtenDate(report.checkedAt);
	addText(report.area, report.priceItem, report.hoursDay, report.owner?.name);
	addNumber(report.owner?.rating, report.owner?.price);
	for (const span of [report.owner, ...report.places].flatMap((item) => item?.hours ?? [])) {
		times.push(...[span.start, span.end].map((hour) => Math.round(hour * 60) % (24 * 60)));
	}
	for (const item of report.places) {
		addNumber(item.rating, item.reviewCount, item.price);
		addText(item.name, item.note);
	}
	for (const item of [...(report.complaints ?? []), ...(report.praise ?? [])]) {
		addNumber(item.count);
		addText(item.label);
	}
	for (const item of report.sources) addText(item.title, item.quote);

	const averages: ReturnType<typeof decimalAverage>[] = [];
	for (const [key, minDecimals] of [
		["price", 0],
		// A rating of 4 is not the average of 4.4 and 4.1.
		["rating", 1],
	] as const) {
		const values = report.places.map((item) => item[key]).filter((value) => value !== undefined);
		if (values.length === 0) continue;
		averages.push(decimalAverage(values, minDecimals));
	}

	const supported = (figure: Figure) => {
		if (figure.kind === "time") return figure.value !== null && times.includes(figure.value);
		if (figure.kind === "percent") return percents.some((value) => equal(value, figure.value));
		if (numbers.some((value) => equal(value, figure.value))) return true;
		return averages.some((rounded) => rounded(figure.decimals) === figure.value);
	};

	const fields: [string, string | undefined][] = [
		["title", report.title],
		["summary", report.summary],
		...report.actions.flatMap((item, index): [string, string | undefined][] => [
			[`actions.${index}.title`, item.title],
			[`actions.${index}.finding`, item.finding],
			[`actions.${index}.metric.value`, item.metric?.value],
			[`actions.${index}.metric.label`, item.metric?.label],
			[`actions.${index}.actionLabel`, item.actionLabel],
		]),
		...report.findings.map((item, index): [string, string] => [`findings.${index}.text`, item.text]),
		...report.gaps.map((item, index): [string, string] => [`gaps.${index}`, item]),
	];
	return fields.flatMap(([field, value]) =>
		figures(value ?? "", date)
			.filter((figure) => !supported(figure))
			.map((figure) => ({ field, figure: figure.written })),
	);
}
