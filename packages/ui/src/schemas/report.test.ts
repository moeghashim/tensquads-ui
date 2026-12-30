import { describe, expect, it } from "vitest";
import { z } from "zod/v4";
import {
	type CompetitorReportData,
	CompetitorReportSchema,
	CompetitorReportWordsSchema,
	findUnsupportedFigures,
} from "./index";

const report: CompetitorReportData = {
	id: "r1",
	area: "Olaya",
	checkedAt: "2026-12-28",
	radiusKm: 2,
	currency: "SAR",
	reviewsRead: 1240,
	owner: { name: "Your shop", lat: 24.69, lng: 46.68, rating: 4.3, price: 36, hours: [{ start: 12, end: 0 }] },
	places: [
		{
			id: "a",
			name: "Lane 9 Burgers",
			rating: 4.6,
			reviewCount: 412,
			price: 41,
			hours: [{ start: 12, end: 1 }],
			sourceIds: ["s"],
		},
		{ id: "b", name: "Stack", rating: 4.2, price: 32, hours: [{ start: 11.5, end: 0 }], note: "Slow after 22:00" },
	],
	complaints: [{ label: "Delivery took 45 minutes or more", count: 148 }],
	sources: [{ id: "s", title: "Menu", url: "https://example.com/menu", quote: "Open 7 days, 30% off on 2 burgers" }],
	title: "Burger places near you",
	summary: "Your price of SAR 36 is right.",
	actions: [],
	findings: [],
	gaps: [],
};

const issues = (data: unknown) => {
	const result = CompetitorReportSchema.safeParse(data);
	return result.success ? [] : result.error.issues.map((issue) => issue.path.join("."));
};

describe("CompetitorReportSchema", () => {
	it("accepts a report, also one with only words", () => {
		expect(issues(report)).toEqual([]);
		const words = { title: "T", summary: "S", actions: [], findings: [], gaps: [] };
		expect(issues({ id: "w", checkedAt: "2026-12-28", places: [], sources: [], ...words })).toEqual([]);
	});

	it.each([
		["a repeated place id", { places: [report.places[0], report.places[0]] }, "places.1.id"],
		[
			"a repeated action id",
			{
				actions: [
					{ id: "x", title: "a", finding: "b" },
					{ id: "x", title: "c", finding: "d" },
				],
			},
			"actions.1.id",
		],
		[
			"a source that does not exist",
			{ findings: [{ text: "x", sourceIds: ["s", "nope"] }] },
			"findings.0.sourceIds.1",
		],
		[
			"a place with an unknown source",
			{ places: [{ ...report.places[0], sourceIds: ["no"] }] },
			"places.0.sourceIds.0",
		],
		["a latitude without a longitude", { places: [{ id: "a", name: "A", lat: 1 }] }, "places.0.lng"],
		["a longitude of the owner without a latitude", { owner: { name: "Me", lng: 1 } }, "owner.lat"],
		["a rating above 5", { places: [{ id: "a", name: "A", rating: 5.1 }] }, "places.0.rating"],
		["a rating below 0", { owner: { name: "Me", rating: -1 } }, "owner.rating"],
		["a price without a currency", { currency: undefined, owner: undefined }, "places.0.price"],
		["a link that is not http", { sources: [{ id: "s", title: "x", url: "javascript:alert(1)" }] }, "sources.0.url"],
		["a day that is not a date", { checkedAt: "28 December" }, "checkedAt"],
		["more than 20 places", { places: Array.from({ length: 21 }, (_, i) => ({ id: `${i}`, name: "A" })) }, "places"],
		[
			"more than 3 actions",
			{ actions: [1, 2, 3, 4].map((i) => ({ id: `${i}`, title: "a", finding: "b" })) },
			"actions",
		],
	])("refuses %s, with its path", (_, change, path) => {
		expect(issues({ ...report, ...change })).toContain(path);
	});

	it("gives a model the words only, with a description for each field", () => {
		const schema = z.toJSONSchema(CompetitorReportWordsSchema) as unknown as { properties: Record<string, unknown> };
		expect(Object.keys(schema.properties)).toEqual(["title", "summary", "actions", "findings", "gaps"]);
		const missing: string[] = [];
		type Node = { description?: string; items?: Node; properties?: Record<string, Node> };
		const walk = (node: Node, path: string) => {
			for (const [name, child] of Object.entries(node.properties ?? {})) {
				if (!child.description) missing.push(`${path}${name}`);
				walk(child.items ?? child, `${path}${name}.`);
			}
		};
		walk(schema as Node, "");
		expect(missing).toEqual([]);
	});
});

const figuresIn = (summary: string) => findUnsupportedFigures({ ...report, summary }).map((item) => item.figure);

describe("findUnsupportedFigures", () => {
	it("accepts the facts, the counts and the lowest, highest and average price and rating", () => {
		expect(
			figuresIn(
				"2 places within 2 km, 1,240 reviews, 148 about 45 minutes. SAR 32 to 41, 36.5 on average. " +
					"Ratings 4.2 to 4.6, 4.4 on average. Until 01:00, from 11:30, after 22:00. 30% off.",
			),
		).toEqual([]);
	});

	it("lists a number that the facts do not have, with its field", () => {
		expect(
			findUnsupportedFigures({
				...report,
				summary: "Stay open until 03:00 with 94 reviews.",
				actions: [
					{ id: "x", title: "Try 50", finding: "1,500 guests", metric: { value: "0 of 2", label: "open" } },
				],
				gaps: ["7 fees"],
				findings: [{ text: "About 40% more." }],
			}),
		).toEqual([
			{ field: "summary", figure: "03:00" },
			{ field: "summary", figure: "94" },
			{ field: "actions.0.title", figure: "50" },
			{ field: "actions.0.finding", figure: "1,500" },
			{ field: "actions.0.metric.value", figure: "0" },
			{ field: "findings.0.text", figure: "40%" },
		]);
	});

	it("reads Arabic digits, separators, times and percent", () => {
		expect(figuresIn("يغلق ٠١:٠٠ وقرأ ١٬٢٤٠ مراجعة والمتوسط ٣٦٫٥ ر.س. وخصم ٣٠٪ و١٤٨ مراجعة خلال ٢ كم")).toEqual([]);
		expect(figuresIn("حتى ٠٣:٠٠ و٩٤ مراجعة و٥٠٪")).toEqual(["٠٣:٠٠", "٩٤", "٥٠٪"]);
	});

	it.each([
		["25:00", "00:60", "24:01", "13:00 am", "0 pm", "32 pm"],
		["٢٥:٠٠", "٠٠:٦٠", "٢٤:٠١", "١٣:٠٠ ص", "٠ صباحًا", "٣٢ مساءً"],
	])("rejects invalid times starting with %s even in quoted facts", (...invalid) => {
		const summary = invalid.join(", ");
		const sources = [{ id: "s", title: "Hours", quote: summary }];
		expect(findUnsupportedFigures({ ...report, sources, summary }).map((item) => item.figure)).toEqual(invalid);
		expect(figuresIn("24:00, ٢٤:٠٠, 12 am, ١٢ ص")).toEqual([]);
	});

	it("does not let an invalid quoted time support a valid time", () => {
		const sources = [{ id: "s", title: "Hours", quote: "27:00, ٠٤:٦٠" }];
		expect(findUnsupportedFigures({ ...report, sources, summary: "03:00, ٠٥:٠٠" })).toEqual([
			{ field: "summary", figure: "03:00" },
			{ field: "summary", figure: "٠٥:٠٠" },
		]);
	});

	it("keeps both minus signs on numbers and percentages in words and facts", () => {
		expect(figuresIn("-32, −٣٦٫٥, -30%, −٣٠٪")).toEqual(["-32", "−٣٦٫٥", "-30%", "−٣٠٪"]);
		const sources = [{ id: "s", title: "Changes", quote: "−48, -٣٠٪" }];
		expect(findUnsupportedFigures({ ...report, sources, summary: "-٤٨, −30%, 48, ٣٠٪" })).toEqual([
			{ field: "summary", figure: "48" },
			{ field: "summary", figure: "٣٠٪" },
		]);
	});

	it("keeps ranges, word hyphens and dates separate from signs", () => {
		expect(figuresIn("32-41, 32 – 41, ٣٢ -٤١, 12:00-01:00, 30%-30%, top-32, 2026-12-28")).toEqual([]);
		expect(figuresIn("32-48, 32 – 48, 2026-12-29")).toEqual(["48", "48", "12", "29"]);
	});

	it("reads an isolated م outside the clock range as metres", () => {
		const summary = "يبعد ١٥٠ م";
		const sources = [{ id: "s", title: "الموقع", quote: summary }];
		expect(findUnsupportedFigures({ ...report, summary, sources })).toEqual([]);
		expect(figuresIn(summary)).toEqual(["١٥٠"]);
		expect(figuresIn("٠ م، ١٣ م، ١٣:٠٠ م، ١٥٠ ص")).toEqual(["٠", "١٣", "١٣:٠٠ م", "١٥٠ ص"]);
	});

	it("keeps leading decimals distinct from integers and sentence endings", () => {
		const sources = [{ id: "s", title: "Menu", quote: "5 and 5%" }];
		const summary = "SAR .5, ٫٥, -.5, −٫٥, .5%, ٫٥٪, -.5%, −٫٥٪. Done.5%";
		expect(findUnsupportedFigures({ ...report, sources, summary }).map((item) => item.figure)).toEqual([
			".5",
			"٫٥",
			"-.5",
			"−٫٥",
			".5%",
			"٫٥٪",
			"-.5%",
			"−٫٥٪",
		]);
	});

	it("accepts the same leading decimals from quotes in either script", () => {
		const sources = [{ id: "s", title: "Menu", quote: "SAR .5, −٫٥٪" }];
		const summary = "٠٫٥, -0.5%, .5%, -.5";
		expect(findUnsupportedFigures({ ...report, sources, summary }).map((item) => item.figure)).toEqual([
			".5%",
			"-.5",
		]);
	});

	it.each(["rating", "price"])("rounds a %s average of 4.45 up to 4.5", (key) => {
		const places = [
			{ id: "a", name: "A", [key]: 4.6 },
			{ id: "b", name: "B", [key]: 4.3 },
		];
		expect(findUnsupportedFigures({ ...report, places, summary: "4.45, 4.5, 4.4" })).toEqual([
			{ field: "summary", figure: "4.4" },
		]);
	});

	it("accepts a whole rating average only when exact", () => {
		const check = (rating: number) =>
			findUnsupportedFigures({
				...report,
				places: [
					{ id: "a", name: "A", rating: 3.9 },
					{ id: "b", name: "B", rating },
				],
				summary: "4 or 4.0",
			});
		expect(check(4.08)).toEqual([{ field: "summary", figure: "4" }]);
		expect(check(4.1)).toEqual([]);
	});

	it("reads clocks immediately after a label in words and quoted facts", () => {
		const summary = "Closing:2 pm, Closing:12:00, الإغلاق:١٢:٠٠";
		const data = {
			...report,
			owner: undefined,
			places: [
				{ id: "a", name: "A" },
				{ id: "b", name: "B" },
			],
			summary,
		};
		expect(findUnsupportedFigures(data).map((item) => item.figure)).toEqual(["2 pm", "12:00", "١٢:٠٠"]);
		const sources = [{ id: "s", title: "Hours", quote: "Closing:2 pm, الإغلاق:١٢:٠٠" }];
		expect(findUnsupportedFigures({ ...data, sources, summary: "14:00, 12 pm" })).toEqual([]);
		expect(figuresIn("12:00:30")).toEqual(["12", "00", "30"]);
	});

	it("reads Arabic decimals attached to words in both directions", () => {
		const summary = "و٫٥٪ وبـ٫٥";
		const sources = [{ id: "s", title: "Menu", quote: "5%, 5" }];
		expect(findUnsupportedFigures({ ...report, sources, summary }).map((item) => item.figure)).toEqual(["٫٥٪", "٫٥"]);
		const quoted = [{ id: "s", title: "Menu", quote: summary }];
		expect(findUnsupportedFigures({ ...report, sources: quoted, summary: ".5%, 0.5" })).toEqual([]);
	});

	it("keeps percentages separate from counts across multiple spaces", () => {
		expect(figuresIn("2  % of guests, ٢  ٪ من الزبائن")).toEqual(["2  %", "٢  ٪"]);
		const sources = [{ id: "s", title: "Menu", quote: "30  %, ٤٠  ٪" }];
		expect(findUnsupportedFigures({ ...report, sources, summary: "٣٠٪, 40%" })).toEqual([]);
	});

	it("does not take one kind of figure for another", () => {
		// 2 is the number of places. It is not 2 percent, and 1 is not the closing time.
		expect(figuresIn("2% of guests, 1 more")).toEqual(["2%", "1"]);
		expect(figuresIn("Open at 1:00 pm")).toEqual(["1:00 pm"]);
		expect(figuresIn("Closed at 1:00 am")).toEqual([]);
	});

	it("does not take a whole rating for an average with decimals", () => {
		expect(figuresIn("Rated 4 on average")).toEqual(["4"]);
	});

	it.each([
		["en", "Open until 1 a.m. and after 10 pm, from 11:30 am, at 12 p.m.", []],
		["en", "Open until 11 pm, or 3am", ["11 pm", "3am"]],
		["ar", "يغلق ١ صباحًا ويفتح ١١:٣٠ ص، وبعد ١٠ م وعند ١٠:٠٠ مساءً", []],
		["ar", "يغلق ١١ مساءً أو ١١:٣٠ م أو ٣ صباحاً", ["١١ مساءً", "١١:٣٠ م", "٣ صباحاً"]],
	])("reads an hour with am or pm as a time (%s: %s)", (_, summary, listed) => {
		expect(figuresIn(summary)).toEqual(listed);
	});

	it.each([
		["In December 9 pm is the busiest time", "9 pm"],
		["In December 9 a.m. is the busiest time", "9 a.m."],
		["ديسمبر ٩ مساءً", "٩ مساءً"],
		["ديسمبر ٩ صباحًا", "٩ صباحًا"],
	])("keeps a clock after a month in %s", (summary, figure) => {
		expect(findUnsupportedFigures({ ...report, checkedAt: "2026-12-09", summary })).toEqual([
			{ field: "summary", figure },
		]);
	});

	it.each([
		["en", "Checked on 28 December 2026, December 28, 28th of Dec, 2026-12-28 and 28/12/2026. It is 2026.", []],
		["en", "On 28 December. December 28.", []],
		["en", "December 28, 2026 and December 28 2026 in Olaya", []],
		["en", "December 28, we checked (December 28) and December 28", []],
		["ar", "ديسمبر ٢٨، ٢٠٢٦ وديسمبر ٢٨ ٢٠٢٦ في العليا", []],
		["ar", "ديسمبر ٢٨، تحققنا (ديسمبر ٢٨) وديسمبر ٢٨", []],
		["en", "In December 28 guests complained", ["28"]],
		["ar", "في ديسمبر ٢٨ زبونًا", ["٢٨"]],
		["en", "Checked on December 28 in Olaya", ["28"]],
		["ar", "تم التحقق في ديسمبر ٢٨ في العليا", ["٢٨"]],
		["en", "In December 28,148 customers complained", ["28,148"]],
		["ar", "ديسمبر ٢٨٬١٤٨", ["٢٨٬١٤٨"]],
		["en", "2026-12-28,148", ["12", "28,148"]],
		["ar", "٢٠٢٦-١٢-٢٨٬١٤٨", ["١٢", "٢٨٬١٤٨"]],
		["en", "28/12/2026,148", ["28", "12", "2026,148"]],
		["ar", "٢٨/١٢/٢٠٢٦٬١٤٨", ["٢٨", "١٢", "٢٠٢٦٬١٤٨"]],
		["en", "28 December 2026,148", ["28", "2026,148"]],
		["ar", "٢٨ ديسمبر ٢٠٢٦٬١٤٨", ["٢٨", "٢٠٢٦٬١٤٨"]],
		["en", "In December 28% of guests complained. December 28.5 and December 28 %.", ["28%", "28.5", "28 %"]],
		["ar", "في ٢٨ ديسمبر. ديسمبر ٢٨.", []],
		["ar", "في ديسمبر ٢٨٪ من الزبائن. ديسمبر ٢٨٫٥ وديسمبر ٢٨ ٪.", ["٢٨٪", "٢٨٫٥", "٢٨ ٪"]],
		["en", "2026-12-28%", ["12", "28%"]],
		["ar", "٢٠٢٦-١٢-٢٨٫٥", ["١٢", "٢٨٫٥"]],
		["en", "28 guests came to 12 shops.", ["28", "12"]],
		["en", "Checked on 28 November 2026 or 28 December 2025.", ["28", "28", "2025"]],
		["ar", "تم التحقق في ٢٨ ديسمبر ٢٠٢٦ و٢٨/١٢/٢٠٢٦ و٢٨ من ديسمبر.", []],
		["ar", "جاء ٢٨ زبونًا إلى ١٢ محلًا.", ["٢٨", "١٢"]],
	])("accepts the day and the month of the check only in a date (%s: %s)", (_, summary, listed) => {
		expect(figuresIn(summary)).toEqual(listed);
	});

	it("does not take the price level for a number, because the page shows signs", () => {
		const places = [{ id: "a", name: "A", priceLevel: 3 }];
		expect(findUnsupportedFigures({ ...report, places, summary: "Level 3" })).toEqual([
			{ field: "summary", figure: "3" },
		]);
	});
});
