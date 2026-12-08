import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { TensquadsRenderer } from "../../openui/TensquadsRenderer.js";
import { buildHourColumns, HoursGrid, type HoursGridRow, isHourInSpan } from "./HoursGrid.js";
import { HoursGridOpenUI } from "./HoursGrid.openui.js";

afterEach(cleanup);

const DEMO_ROWS: HoursGridRow[] = [
	{ id: "griddle", label: "Griddle & Co.", spans: [{ start: 12, end: 1 }] },
	{ id: "olaya-smash", label: "Olaya Smash House", spans: [{ start: 13, end: 0.5 }] },
	{ id: "stack-bun", label: "Stack & Bun", spans: [{ start: 11.5, end: 0 }] },
	{ id: "copper-grill", label: "Copper Grill", spans: [{ start: 16, end: 1 }] },
	{ id: "lane-9", label: "Lane 9 Burgers", spans: [{ start: 12, end: 23.5 }] },
	{ id: "cedar-patty", label: "Cedar Patty", spans: [{ start: 13, end: 0.5 }] },
	{ id: "your-spot", label: "Your spot", spans: [{ start: 18, end: 3 }] },
];

describe("HoursGrid logic", () => {
	it("builds hour columns across midnight from 11 to 03", () => {
		const cols = buildHourColumns(11, 3, { start: 1, end: 3, label: "0 open after 01:00" }, "en");
		expect(cols).toHaveLength(16);
		expect(cols.map((c) => c.shortLabel)).toEqual([
			"11",
			"12",
			"13",
			"14",
			"15",
			"16",
			"17",
			"18",
			"19",
			"20",
			"21",
			"22",
			"23",
			"00",
			"01",
			"02",
		]);
		expect(cols.filter((c) => c.isGap).map((c) => c.hour)).toEqual([1, 2]);
	});

	it("handles spans across midnight and fractional hours", () => {
		expect(isHourInSpan(11, { start: 12, end: 1 })).toBe(false);
		expect(isHourInSpan(12, { start: 12, end: 1 })).toBe(true);
		expect(isHourInSpan(24, { start: 12, end: 1 })).toBe(true);
		expect(isHourInSpan(25, { start: 12, end: 1 })).toBe(false);

		expect(isHourInSpan(24, { start: 13, end: 0.5 })).toBe(true);
		expect(isHourInSpan(25, { start: 13, end: 0.5 })).toBe(false);

		expect(isHourInSpan(11, { start: 11.5, end: 0 })).toBe(false);
		expect(isHourInSpan(12, { start: 11.5, end: 0 })).toBe(true);
		expect(isHourInSpan(24, { start: 11.5, end: 0 })).toBe(false);
	});

	it("rejects extended clock hours in spans, gaps, and view endpoints", () => {
		expect(isHourInSpan(25, { start: 18, end: 27 })).toBe(false);
		expect(isHourInSpan(25, { start: 24, end: 3 })).toBe(false);
		expect(buildHourColumns(24, 3)).toEqual([]);
		expect(buildHourColumns(18, 27)).toEqual([]);
		expect(buildHourColumns(0, 24, { start: 18, end: 27, label: "Gap" }).some((c) => c.isGap)).toBe(false);
	});

	it("accepts clock hours and rejects extended endpoints in the OpenUI schema", () => {
		const props = {
			caption: "Hours",
			startHour: 0,
			endHour: 24,
			rows: [{ id: "row", label: "Row", spans: [{ start: 12, end: 23.5 }] }],
			gap: { start: 9, end: 9, label: "Full-day gap" },
		};
		expect(HoursGridOpenUI.props.safeParse(props).success).toBe(true);
		for (const endpoint of ["start", "end"] as const) {
			expect(
				HoursGridOpenUI.props.safeParse({
					...props,
					rows: [{ id: "row", label: "Row", spans: [{ start: 12, end: 3, [endpoint]: 24 }] }],
				}).success,
			).toBe(false);
			expect(
				HoursGridOpenUI.props.safeParse({
					...props,
					gap: { ...props.gap, [endpoint]: 24 },
				}).success,
			).toBe(false);
		}
		expect(HoursGridOpenUI.props.safeParse({ ...props, startHour: 24 }).success).toBe(false);
		expect(HoursGridOpenUI.props.safeParse({ ...props, endHour: 27 }).success).toBe(false);
	});

	it("formats hours with Arabic-Indic digits for ar locale", () => {
		const cols = buildHourColumns(22, 2, undefined, "ar");
		expect(cols.map((c) => c.shortLabel)).toEqual(["٢٢", "٢٣", "٠٠", "٠١"]);
		expect(cols[0]?.minuteSuffix).toBe(":٠٠");
	});
});

describe("HoursGrid component", () => {
	it.each([0, 11])("covers every hour for equal span and gap endpoints from %i", (startHour) => {
		render(
			<HoursGrid
				caption="Full day"
				startHour={startHour}
				endHour={startHour === 0 ? 24 : startHour}
				rows={[
					{ id: "open", label: "Always open", spans: [{ start: 9, end: 9 }] },
					{ id: "plan", label: "Plan", spans: [{ start: 9, end: 9 }] },
					{ id: "closed", label: "Closed", spans: [] },
				]}
				highlightedRowId="plan"
				gap={{ start: 9, end: 9, label: "Full-day gap" }}
			/>,
		);
		const table = screen.getByRole("table", { name: "Full day" });
		const headers = within(table).getAllByRole("columnheader");
		expect(headers).toHaveLength(24);
		for (const header of headers) expect(header).toHaveAttribute("data-gap", "true");
		for (const [label, state] of [
			["Always open", "open"],
			["Plan", "highlighted"],
			["Closed", "gap"],
		] as const) {
			const row = screen.getByRole("rowheader", { name: label }).closest("tr") as HTMLTableRowElement;
			const cells = within(row).getAllByRole("cell");
			expect(cells).toHaveLength(24);
			for (const cell of cells) expect(cell).toHaveAttribute("data-state", state);
		}
	});

	it.each(["en", "ar"] as const)("renders full-day spans and gaps through OpenUI in %s", (locale) => {
		render(
			<TensquadsRenderer
				stream={
					'root = HoursGrid("Full day", 0, 24, [{id: "open", label: "Always open", spans: [{start: 9, end: 9}]}], null, {start: 9, end: 9, label: "Full-day gap"})'
				}
				locale={locale}
			/>,
		);
		const row = screen.getByRole("rowheader", { name: "Always open" }).closest("tr") as HTMLTableRowElement;
		const cells = within(row).getAllByRole("cell");
		expect(cells).toHaveLength(24);
		for (const cell of cells) {
			expect(cell).toHaveAttribute("data-state", "open");
			expect(cell).toHaveAttribute("data-gap", "true");
			expect(cell).toHaveTextContent(locale === "ar" ? "مفتوح" : "open");
		}
	});

	it("renders a real HTML table with col and row headers and readable cell states", () => {
		render(
			<HoursGrid
				caption="Competitor opening hours"
				startHour={11}
				endHour={3}
				rows={DEMO_ROWS}
				highlightedRowId="your-spot"
				gap={{ start: 1, end: 3, label: "0 open after 01:00" }}
				locale="en"
			/>,
		);

		const table = screen.getByRole("table", { name: "Competitor opening hours" });
		expect(table.tagName).toBe("TABLE");

		const col22 = within(table).getByRole("columnheader", { name: "22:00" });
		expect(col22).toHaveAttribute("scope", "col");

		const griddleHeader = within(table).getByRole("rowheader", { name: "Griddle & Co." });
		expect(griddleHeader).toHaveAttribute("scope", "row");

		const griddleRow = griddleHeader.closest("tr");
		expect(griddleRow).not.toBeNull();
		const griddleCells = within(griddleRow as HTMLTableRowElement).getAllByRole("cell");
		expect(griddleCells).toHaveLength(16);

		// Index 0 = 11:00 (closed), index 11 = 22:00 (open), index 13 = 00:00 (open), index 14 = 01:00 (gap)
		expect(griddleCells[0]).toHaveAttribute("data-state", "closed");
		expect(griddleCells[0]).toHaveTextContent("closed");
		expect(griddleCells[11]).toHaveAttribute("data-state", "open");
		expect(griddleCells[11]).toHaveTextContent("open");
		expect(griddleCells[13]).toHaveAttribute("data-state", "open");
		expect(griddleCells[14]).toHaveAttribute("data-state", "gap");
		expect(griddleCells[14]).toHaveTextContent("closed, gap");
	});

	it("marks the highlighted row with strong state even across gap columns", () => {
		render(
			<HoursGrid
				caption="Competitor opening hours"
				startHour={11}
				endHour={3}
				rows={DEMO_ROWS}
				highlightedRowId="your-spot"
				gap={{ start: 1, end: 3, label: "0 open after 01:00" }}
				locale="en"
			/>,
		);

		const yourSpotHeader = screen.getByRole("rowheader", { name: "Your spot" });
		const yourSpotRow = yourSpotHeader.closest("tr") as HTMLTableRowElement;
		expect(yourSpotRow).toHaveAttribute("data-highlighted", "true");
		const cells = within(yourSpotRow).getAllByRole("cell");
		// 17:00 (index 6) is closed, 18:00 (index 7) and 01:00 (index 14) are highlighted
		expect(cells[6]).toHaveAttribute("data-state", "closed");
		expect(cells[7]).toHaveAttribute("data-state", "highlighted");
		expect(cells[14]).toHaveAttribute("data-state", "highlighted");
		expect(cells[15]).toHaveAttribute("data-state", "highlighted");
	});

	it("renders visible text for the gap label using Badge", () => {
		render(
			<HoursGrid
				caption="Competitor opening hours"
				startHour={11}
				endHour={3}
				rows={DEMO_ROWS}
				gap={{ start: 1, end: 3, label: "0 open after 01:00" }}
				locale="en"
			/>,
		);

		const gapBadge = screen.getByText("0 open after 01:00");
		expect(gapBadge).toBeVisible();
		expect(gapBadge).toHaveAttribute("data-slot", "badge");
		expect(gapBadge).toHaveClass("ts-badge--success");
		expect(screen.getByRole("columnheader", { name: "01:00" })).toHaveAttribute("data-gap", "true");
		expect(screen.getByRole("columnheader", { name: "02:00" })).toHaveAttribute("data-gap", "true");
	});

	it("supports RTL and Arabic locale formatting", () => {
		render(
			<div dir="rtl" lang="ar">
				<HoursGrid
					caption="ساعات عمل المنافسين"
					startHour={11}
					endHour={3}
					rows={[{ id: "griddle", label: "غريدل آند كو", spans: [{ start: 12, end: 1 }] }]}
					gap={{ start: 1, end: 3, label: "لا أحد مفتوح بعد ٠١:٠٠" }}
					locale="ar"
				/>
			</div>,
		);

		const table = screen.getByRole("table", { name: "ساعات عمل المنافسين" });
		expect(within(table).getByRole("columnheader", { name: "٢٢:٠٠" })).toBeInTheDocument();
		expect(within(table).getByRole("columnheader", { name: "٠١:٠٠" })).toHaveAttribute("data-gap", "true");
		expect(screen.getByText("لا أحد مفتوح بعد ٠١:٠٠")).toBeVisible();

		const row = within(table).getByRole("rowheader", { name: "غريدل آند كو" }).closest("tr") as HTMLTableRowElement;
		const cells = within(row).getAllByRole("cell");
		expect(cells[11]).toHaveTextContent("مفتوح");
		expect(cells[14]).toHaveTextContent("مغلق، فجوة");
	});

	it("renders OpenUI English and Arabic fixtures without errors", () => {
		const enFixture = readFileSync(
			resolve(process.cwd(), "packages/ui/src/react/HoursGrid/HoursGrid.fixture.en.txt"),
			"utf8",
		);
		const arFixture = readFileSync(
			resolve(process.cwd(), "packages/ui/src/react/HoursGrid/HoursGrid.fixture.ar.txt"),
			"utf8",
		);

		const { rerender } = render(<TensquadsRenderer stream={enFixture} locale="en" />);
		expect(screen.getByRole("table", { name: "Competitor opening hours" })).toBeInTheDocument();
		expect(screen.getByText("0 open after 01:00")).toBeVisible();

		rerender(<TensquadsRenderer stream={arFixture} locale="ar" />);
		expect(screen.getByRole("table", { name: "ساعات عمل المنافسين" })).toBeInTheDocument();
		expect(screen.getByText("لا أحد مفتوح بعد ٠١:٠٠")).toBeVisible();
	});
});
