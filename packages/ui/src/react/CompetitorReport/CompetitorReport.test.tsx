import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { type CompetitorReportData, CompetitorReportSchema } from "../../schemas/report.js";
import { CompetitorReport, type CompetitorReportProps } from "./CompetitorReport.js";

declare global {
	var __UI_SDK_STRICT__: boolean | undefined;
}
globalThis.__UI_SDK_STRICT__ = true;

afterEach(cleanup);

const hours = (start: number, end: number) => [{ start, end }];

const full: CompetitorReportData = {
	id: "r1",
	area: "Olaya",
	checkedAt: "2026-12-28",
	radiusKm: 2,
	currency: "SAR",
	priceItem: "Classic burger",
	reviewsRead: 1240,
	owner: { name: "Mine", lat: 24.6935, lng: 46.685, rating: 4.3, price: 36, hours: hours(12, 0) },
	places: [
		{
			id: "a",
			name: "Griddle",
			lat: 24.6953,
			lng: 46.68157,
			rating: 4.6,
			reviewCount: 412,
			price: 41,
			hours: hours(12, 1),
			note: "Slow delivery",
			sourceIds: ["m"],
		},
		{ id: "b", name: "Olaya Smash", lat: 24.69966, lng: 46.68644, rating: 4.4, price: 38.5, hours: hours(13, 0.5) },
		{ id: "c", name: "Stack", lat: 24.68826, lng: 46.67577, rating: 4.2, price: 32, hours: hours(11.5, 0) },
	],
	complaints: [
		{ label: "Slow delivery", count: 148 },
		{ label: "Soggy buns", count: 119 },
	],
	praise: [
		{ label: "Crispy edges", count: 312 },
		{ label: "Soft bun", count: 224 },
	],
	sources: [{ id: "m", title: "Menu", url: "https://example.com/menu", quote: "Classic 41" }],
	title: "Burger places near you",
	summary: "Your price is right.",
	actions: [{ id: "late", title: "Stay open", finding: "All close by 01:00.", actionLabel: "Plan it" }],
	findings: [{ text: "Delivery is slow.", sourceIds: ["m"] }],
	gaps: ["No delivery fees."],
};
const words: CompetitorReportData = {
	id: "w",
	checkedAt: "2026-12-28",
	places: [],
	sources: [],
	title: "Words only",
	summary: "No facts.",
	actions: [{ id: "a", title: "Look again", finding: "Nothing to count." }],
	findings: [],
	gaps: [],
};

const draw = (report: CompetitorReportData, props: Partial<CompetitorReportProps> = {}) =>
	render(<CompetitorReport report={report} {...props} />);
const region = (name: string) => screen.queryByRole("region", { name });
const headings = () => screen.getAllByRole("heading").map((node) => `${node.tagName} ${node.textContent}`);
const table = () => within(screen.getByRole("table", { name: /^(All places|كل الأماكن)$/ }));
const columns = () =>
	table()
		.getAllByRole("columnheader")
		.map((node) => node.textContent);

describe("CompetitorReport", () => {
	it("uses data that the schema accepts", () => {
		expect(CompetitorReportSchema.safeParse(full).success).toBe(true);
		expect(CompetitorReportSchema.safeParse(words).success).toBe(true);
	});

	it("draws each part as a named region, with headings in order", () => {
		draw(full);
		for (const name of [
			"Report",
			"Summary",
			"What to do",
			"Also found",
			"Where they are",
			"Price against rating",
			"What guests complain about",
			"What guests love",
			"When they are open",
			"All places",
			"What Machu could not find",
			"How Machu made this",
		]) {
			expect(region(name), name).toBeInTheDocument();
		}
		expect(headings()).toEqual([
			"H1 Burger places near you",
			"H2 What to do",
			"H3 Stay open",
			"H2 Also found",
			"H2 Where they are",
			"H2 Price against rating",
			"H2 What guests complain about",
			"H2 What guests love",
			"H2 When they are open",
			"H2 All places",
			"H2 What Machu could not find",
			"H2 How Machu made this",
		]);
	});

	it("writes only what the facts carry", () => {
		draw(full);
		expect(screen.getByText("Machu compared 3 places within 2 km of your shop in Olaya")).toBeInTheDocument();
		expect(screen.getByText("28 December 2026")).toBeInTheDocument();
		expect(screen.getByText("1,240 reviews read")).toBeInTheDocument();
		expect(screen.getByText("All 3 places are closed from 01:00 to 11:30")).toBeInTheDocument();
		expect(screen.getByText(/^Checked on 28 December 2026\. 1,240 reviews read\. Prices/)).toBeInTheDocument();
		expect(table().getByText("0.4 km")).toBeInTheDocument();
		expect(table().getByText("SAR 38.50")).toBeInTheDocument();
		expect(table().getByText("SAR 41")).toBeInTheDocument();
	});

	it("draws only words for a report without facts", () => {
		draw(words);
		expect(headings()).toEqual(["H1 Words only", "H2 What to do", "H3 Look again", "H2 How Machu made this"]);
		expect(screen.queryByRole("table")).toBeNull();
		expect(screen.queryByText(/compared/)).toBeNull();
		expect(screen.getAllByRole("button").map((node) => node.textContent)).toEqual(["Save as PDF"]);
	});

	it("needs the owner's place and one place with coordinates for the map", () => {
		const { unmount } = draw({ ...full, owner: { name: "Mine" } });
		expect(region("Where they are")).toBeNull();
		unmount();
		draw({ ...full, places: full.places.map(({ lat: _lat, lng: _lng, ...place }) => place) });
		expect(region("Where they are")).toBeNull();
		expect(columns()).not.toContain("Distance");
	});

	it("claims a gap only when every place has coordinates", () => {
		const gap = /Machu found no place to the/;
		const { unmount } = draw(full);
		expect(screen.getByText(gap)).toBeInTheDocument();
		unmount();
		draw({ ...full, places: [...full.places, { id: "d", name: "Unknown" }] });
		expect(region("Where they are")).toBeInTheDocument();
		expect(screen.queryByText(gap)).toBeNull();
	});

	it.each([1.24, 0.04])("keeps the search radius of %s km in both descriptions", (radiusKm) => {
		const places = [
			{ id: "a", name: "A", lat: 24.6936, lng: 46.685 },
			{ id: "b", name: "B", lat: 24.6937, lng: 46.685 },
		];
		draw({ ...full, radiusKm, places });
		expect(screen.getByText(/Machu compared 2 places/)).toHaveTextContent(`within ${radiusKm} km`);
		expect(screen.getByText(/Machu found no place to the/)).toHaveTextContent(`within ${radiusKm} km`);
		expect(document.querySelector(".ts-area-map__ring")).toBeInTheDocument();
	});

	it.each([
		["en", "0.01 km", "0.02 km", "<0.01 km"],
		["ar", "٠٫٠١ كم", "٠٫٠٢ كم", "<٠٫٠١ كم"],
	] as const)("distinguishes nearby places in the %s table and map", (locale, first, second, closest) => {
		const places = [
			{ id: "a", name: "First", lat: 24.6936, lng: 46.685 },
			{ id: "b", name: "Second", lat: 24.6937, lng: 46.685 },
			{ id: "c", name: "Closest", lat: 24.69355, lng: 46.685 },
		];
		draw({ ...full, places }, { locale });
		for (const label of [first, second, closest]) {
			fireEvent.click(table().getByText(label));
			expect(document.querySelector(".ts-competitor-report__detail")).toHaveTextContent(label);
		}
	});

	it.each([
		["KWD", 1.255, "KWD 1.255", "KWD"],
		["KWD", 1.2, "KWD 1.200", "KWD"],
		["KWD", 36, "KWD 36", "KWD"],
		["JPY", 1.25, "¥1.25", "¥"],
		["SAR", 1.5, "SAR 1.50", "SAR"],
	] as const)("preserves %s price %s in the table, map and chart", (currency, price, expected, symbol) => {
		const places = full.places.map((place, index) => (index === 0 ? { ...place, price } : place));
		draw({ ...full, currency, places });
		expect(table().getByText(expected)).toBeInTheDocument();
		expect(document.querySelector(".ts-competitor-report__detail")).toHaveTextContent(expected);
		const axis = `Price: Classic burger (${symbol})`;
		expect(document.querySelector(".ts-scatter-plot__x-title")?.textContent).toBe(axis);
		expect(
			screen.getByRole("button", { name: `Griddle, Rating out of 5 4.6, ${axis} ${price}` }),
		).toBeInTheDocument();
		expect(document.querySelector(".ts-scatter-plot__detail-values")?.textContent).toBe(`${price} · 4.6`);
	});

	it("shows compact ticks for fractional dinar prices", () => {
		const places = [1.2, 1.25, 1.3].map((price, index) => ({ ...full.places[index]!, price }));
		draw({ ...full, places, owner: undefined, currency: "KWD" });
		const ticks = document.querySelectorAll(".ts-scatter-plot__x-tick");
		expect(ticks.length).toBeGreaterThan(1);
		for (const tick of ticks) expect(tick.textContent).toMatch(/^1\.\d{1,3}$/);
	});

	it("fits all places and describes the gap without an invalid search radius", () => {
		draw({ ...full, radiusKm: 0.1 });
		expect(screen.getByText(/Machu compared 3 places/)).not.toHaveTextContent("within");
		expect(screen.getByText(/Machu found no place to the/)).not.toHaveTextContent("within");
		expect(document.querySelector(".ts-area-map__ring")).toBeNull();
	});

	it("gives both lists the full row when there is no chart", () => {
		draw({ ...full, places: full.places.slice(0, 2) });
		expect(region("Price against rating")).toBeNull();
		expect(document.querySelector(".ts-competitor-report__pair")).toHaveAttribute("data-columns", "1");
		expect(document.querySelector(".ts-competitor-report__tallies")).toHaveAttribute("data-columns", "2");
	});

	it("needs three places with a price and a rating for the chart, and two rows for bars", () => {
		draw({
			...full,
			places: full.places.map((place, index) => (index === 2 ? { ...place, rating: undefined } : place)),
			praise: [{ label: "One", count: 1 }],
		});
		expect(region("Price against rating")).toBeNull();
		expect(region("What guests love")).toBeNull();
		expect(region("What guests complain about")).toBeInTheDocument();
		expect(document.querySelector(".ts-competitor-report__pair")).toHaveAttribute("data-columns", "1");
	});

	it("shows the hours of the known places only, and needs two", () => {
		const unknown = { id: "d", name: "Unknown" };
		const { unmount } = draw({ ...full, places: [...full.places, unknown], hoursDay: "Thursday" });
		expect(
			screen.getByText("Of the 3 places with known hours, all are closed from 01:00 to 11:30 on Thursday"),
		).toBeInTheDocument();
		expect(screen.queryByRole("rowheader", { name: "Unknown" })).toBeNull();
		expect(screen.getByRole("rowheader", { name: "Your shop" })).toBeInTheDocument();
		unmount();
		draw({ ...full, places: [full.places[0]!, unknown] });
		expect(region("When they are open")).toBeNull();
	});

	it.each([
		["en", "Thursday", "When they are open", "Hours, Thursday"],
		["ar", "الخميس", "متى يفتحون", "ساعات العمل، الخميس"],
	] as const)("labels the %s hours even without a common closing time", (locale, hoursDay, title, column) => {
		const places = [
			{ id: "a", name: "A", hours: hours(0, 24) },
			{ id: "b", name: "B", hours: hours(9, 17) },
		];
		const report = { ...full, hoursDay, places };
		const { rerender } = draw(report, { locale });
		expect(within(screen.getByRole("region", { name: title })).getByText(hoursDay)).toBeInTheDocument();
		expect(columns()).toContain(column);
		rerender(<CompetitorReport locale={locale} report={{ ...report, places: places.slice(1) }} />);
		expect(region(title)).toBeNull();
		expect(columns()).toContain(column);
	});

	it("says nothing about closed hours when one place never closes", () => {
		draw({ ...full, places: [{ ...full.places[0]!, hours: hours(0, 24) }, full.places[1]!] });
		expect(region("When they are open")).toBeInTheDocument();
		expect(screen.queryByText(/closed from|closed all day/)).toBeNull();
		expect(table().getByText("24 hours")).toBeInTheDocument();
	});

	it("says closed all day, and shows two spans of one place", () => {
		const { unmount } = draw({ ...full, places: full.places.slice(0, 2).map((place) => ({ ...place, hours: [] })) });
		expect(screen.getByText("Both places are closed all day")).toBeInTheDocument();
		expect(table().getAllByText("Closed")).toHaveLength(2);
		unmount();
		draw({
			...full,
			places: [{ ...full.places[0]!, hours: [...hours(7, 11), ...hours(17, 23)] }, full.places[1]!],
		});
		expect(table().getAllByRole("row")[1]).toHaveTextContent("07:00 – 11:00, 17:00 – 23:00");
	});

	it("leaves out a column without a value and says Not found in an empty cell", () => {
		draw({ ...full, places: [full.places[0]!, { id: "d", name: "Unknown" }] });
		expect(columns()).toEqual(["#", "Place", "Distance", "Rating", "Reviews", "Classic burger", "Hours", "Note"]);
		expect(table().getAllByText("Not found")).toHaveLength(6);
	});

	it("selects the same place on the map, in the chart and in the table", () => {
		draw(full);
		const selected = () => [
			table()
				.getAllByRole("row")
				.findIndex((row) => row.getAttribute("aria-selected") === "true"),
			screen.getByRole("button", { name: "2, Olaya Smash" }).getAttribute("aria-pressed"),
			screen.getByRole("button", { name: /^Olaya Smash, Rating/ }).getAttribute("aria-pressed"),
		];
		expect(selected()).toEqual([1, "false", "false"]);
		fireEvent.click(table().getByText("Olaya Smash"));
		expect(selected()).toEqual([2, "true", "true"]);
		fireEvent.click(screen.getByRole("button", { name: "1, Griddle" }));
		expect(selected()).toEqual([1, "false", "false"]);
		expect(document.querySelector(".ts-competitor-report__detail")).toHaveTextContent("0.4 km · Rating 4.6 · SAR 41");
	});

	it("draws a control only with its handler", () => {
		const { unmount } = draw(full);
		for (const name of ["Back to chat", "Plan it", "Check again"]) {
			expect(screen.queryByRole("button", { name })).toBeNull();
		}
		expect(screen.queryByRole("textbox")).toBeNull();
		unmount();
		const handlers = { onBack: vi.fn(), onAsk: vi.fn(), onCheckAgain: vi.fn(), onPrint: vi.fn(), onAction: vi.fn() };
		draw(full, { ...handlers, actions: <button type="button">Extra</button> });
		for (const name of ["Back to chat", "Plan it", "Check again", "Save as PDF"]) {
			fireEvent.click(screen.getByRole("button", { name }));
		}
		expect(screen.getByRole("button", { name: "Extra" })).toBeInTheDocument();
		const field = screen.getByRole("textbox", { name: "Ask Petra about this report" });
		fireEvent.input(field, { target: { value: "Why?" } });
		fireEvent.keyDown(field, { key: "Enter" });
		expect(handlers.onBack).toHaveBeenCalledOnce();
		expect(handlers.onCheckAgain).toHaveBeenCalledOnce();
		expect(handlers.onPrint).toHaveBeenCalledOnce();
		expect(handlers.onAction).toHaveBeenCalledWith("late");
		expect(handlers.onAsk).toHaveBeenCalledWith("Why?");
	});

	it("resets selection and local actions only when the report id changes", () => {
		const onAction = vi.fn(() => true);
		const { rerender } = draw(full, { onAction });
		const button = () => screen.getByRole("button", { name: "Plan it" });
		fireEvent.click(table().getByText("Olaya Smash"));
		fireEvent.click(button());
		rerender(<CompetitorReport report={{ ...full }} onAction={onAction} />);
		expect(button()).toHaveAttribute("aria-pressed", "true");
		expect(table().getAllByRole("row")[2]).toHaveAttribute("aria-selected", "true");
		rerender(<CompetitorReport report={{ ...full, id: "r2" }} onAction={onAction} />);
		expect(table().getAllByRole("row")[1]).toHaveAttribute("aria-selected", "true");
		expect(button()).toHaveAttribute("aria-pressed", "false");
		fireEvent.click(button());
		expect(onAction).toHaveBeenCalledTimes(2);
	});

	it("applies an action once, after the promise, and not on a refusal", async () => {
		const accept = vi.fn(() => Promise.resolve());
		const { unmount } = draw(full, { onAction: accept });
		const button = () => screen.getByRole("button", { name: "Plan it" });
		fireEvent.click(button());
		await waitFor(() => expect(button()).toHaveAttribute("aria-pressed", "true"));
		await act(async () => fireEvent.click(button()));
		expect(accept).toHaveBeenCalledOnce();
		expect(button()).toHaveAttribute("aria-pressed", "true");
		unmount();
		draw(full, { onAction: () => false });
		fireEvent.click(button());
		expect(button()).toHaveAttribute("aria-pressed", "false");
		cleanup();
		draw(full, { onAction: vi.fn(), appliedActionIds: ["late"] });
		expect(button()).toHaveAttribute("aria-pressed", "true");
	});

	it("opens a source link safely and never draws model text as HTML", () => {
		draw({
			...full,
			summary: "<img src=x onerror=alert(1)>",
			sources: [{ id: "m", title: "<b>Menu</b>", url: "javascript:alert(1)" }],
		});
		expect(screen.getByText("<img src=x onerror=alert(1)>")).toBeInTheDocument();
		expect(screen.getByText("<b>Menu</b>")).toBeInTheDocument();
		expect(screen.queryByRole("link", { name: "<b>Menu</b>" })).toBeNull();
		cleanup();
		draw(full);
		expect(screen.getByRole("link", { name: "Menu" })).toHaveAttribute("rel", "noreferrer noopener");
		expect(screen.getByRole("link", { name: "Menu" })).toHaveAttribute("target", "_blank");
	});

	it("is Arabic and right to left, with Arabic digits", () => {
		draw(full, { locale: "ar" });
		expect(document.querySelector(".ts-competitor-report")).toHaveAttribute("dir", "rtl");
		expect(screen.getByText("قارن ماتشو ٣ أماكن ضمن ٢ كم من محلك في Olaya")).toBeInTheDocument();
		expect(screen.getByText("كل الأماكن (٣) مغلقة من ٠١:٠٠ إلى ١١:٣٠")).toBeInTheDocument();
		expect(screen.getByText("٢٨ ديسمبر ٢٠٢٦")).toBeInTheDocument();
		expect(screen.getByRole("button", { name: "حفظ PDF" })).toBeInTheDocument();
		expect(table().getByText("٠٫٤ كم")).toBeInTheDocument();
	});

	it("is light and has the report title while the browser prints", () => {
		document.documentElement.setAttribute("data-theme", "dark");
		document.title = "App";
		const { unmount } = draw(full);
		window.dispatchEvent(new Event("beforeprint"));
		expect(document.title).toBe("Burger places near you");
		expect(document.documentElement).toHaveAttribute("data-theme", "light");
		window.dispatchEvent(new Event("afterprint"));
		expect(document.title).toBe("App");
		expect(document.documentElement).toHaveAttribute("data-theme", "dark");
		window.dispatchEvent(new Event("beforeprint"));
		unmount();
		expect(document.documentElement).toHaveAttribute("data-theme", "dark");
		document.documentElement.removeAttribute("data-theme");
	});

	it("draws a finding and a gap that a model wrote twice, without a repeated key", () => {
		const error = vi.spyOn(console, "error");
		const finding = { text: "Guests praise the bread." };
		const gap = "No delivery fees.";
		const report: CompetitorReportData = {
			id: "twice",
			checkedAt: "2026-12-28",
			places: [],
			sources: [],
			title: "Twice",
			summary: "Twice.",
			actions: [],
			findings: [finding, finding],
			gaps: [gap, gap],
		};
		render(<CompetitorReport report={report} />);
		expect(screen.getAllByText(finding.text)).toHaveLength(2);
		expect(screen.getAllByText(gap)).toHaveLength(2);
		expect(error).not.toHaveBeenCalled();
		error.mockRestore();
	});
});
