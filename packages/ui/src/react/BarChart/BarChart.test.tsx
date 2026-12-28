import { readFileSync } from "node:fs";
import { join } from "node:path";
import { act, cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { getRegisteredComponents, TensquadsRenderer } from "../../openui";
import { BarChart, resolveTickLayout } from "./BarChart.js";

afterEach(() => {
	cleanup();
	vi.restoreAllMocks();
	vi.unstubAllGlobals();
});

describe("BarChart", () => {
	it.each(["en", "ar"] as const)("keeps every date slot and accessible name in %s", (locale) => {
		for (const length of [14, 15, 30]) {
			const points = Array.from({ length }, (_, index) => ({ label: `Day ${index + 1}`, value: 1 }));
			const stream = `root = BarChart(${JSON.stringify(points)}, [], null, null, "${locale}")`;
			for (const chart of [
				<BarChart key="react" points={points} locale={locale} />,
				<TensquadsRenderer key="openui" stream={stream} locale={locale} />,
			]) {
				const { container, getAllByRole, unmount } = render(
					<div dir={locale === "ar" ? "rtl" : "ltr"}>{chart}</div>,
				);
				const ticks = Array.from(container.querySelectorAll(".ts-bar-chart__tick"));
				expect(ticks).toHaveLength(length);
				expect(getAllByRole("button").map((column) => column.getAttribute("aria-label"))).toEqual(
					points.map((point) => `${point.label}: ${locale === "ar" ? "١" : "1"}`),
				);
				unmount();
			}
		}
	});

	it("scales marks from zero, highlights a range, and moves focus with arrows", () => {
		const { getByRole, getAllByRole } = render(
			<BarChart
				label="Companies"
				points={[
					{ label: "Oct 26", value: 2 },
					{ label: "Oct 27", value: 4 },
					{ label: "Oct 28", value: 3 },
				]}
				highlight={[0, 1]}
			/>,
		);
		const columns = getAllByRole("button");
		expect(columns[0]).toHaveAttribute("aria-label", "Oct 26: 2");
		expect(columns[0]).toHaveAttribute("tabindex", "0");
		expect(columns[2]).toHaveAttribute("tabindex", "-1");
		fireEvent.keyDown(columns[0]!, { key: "ArrowRight" });
		expect(columns[1]).toHaveFocus();
		expect(getByRole("button", { name: "Oct 27: 4" })).toBeInTheDocument();
		expect(document.querySelector(".ts-visually-hidden")).toHaveTextContent("Oct 26: 2, Oct 27: 4, Oct 28: 3");
	});

	it.each(["ltr", "rtl"] as const)("uses whole-number nice ticks for integer data in %s", (dir) => {
		for (const points of [
			[
				{ label: "A", value: 2 },
				{ label: "B", value: 3 },
			],
			[
				{
					label: "A",
					segments: [
						{ key: "one", value: 1 },
						{ key: "two", value: 1 },
					],
				},
				{
					label: "B",
					segments: [
						{ key: "one", value: 1 },
						{ key: "two", value: 2 },
					],
				},
			],
		]) {
			const { container, getByRole, unmount } = render(
				<div dir={dir}>
					<BarChart locale={dir === "rtl" ? "ar" : "en"} points={points} />
				</div>,
			);
			expect(Array.from(container.querySelectorAll(".ts-bar-chart__gridline"), (tick) => tick.textContent)).toEqual(
				dir === "rtl" ? ["٤", "٢", "٠"] : ["4", "2", "0"],
			);
			const smaller = getByRole("button", { name: dir === "rtl" ? "A: ٢" : "A: 2" }).querySelector<HTMLElement>(
				".ts-bar-chart__stack",
			);
			expect(Number.parseFloat(smaller!.style.blockSize)).toBeCloseTo(50, 3);
			expect(
				getByRole("button", { name: dir === "rtl" ? "B: ٣" : "B: 3" }).querySelector(".ts-bar-chart__stack"),
			).toHaveStyle({
				blockSize: "75%",
			});
			unmount();
		}
	});

	it("uses a custom formatter for ticks, tooltip values, and the summary", () => {
		const formatValue = (value: number) => `$${value.toFixed(2)}`;
		const { container, getByRole, getByText } = render(
			<BarChart points={[{ label: "Today", value: 3 }]} formatValue={formatValue} />,
		);
		expect(Array.from(container.querySelectorAll(".ts-bar-chart__gridline"), (tick) => tick.textContent)).toEqual([
			"$4.00",
			"$2.00",
			"$0.00",
		]);
		fireEvent.focus(getByRole("button", { name: "Today: $3.00" }));
		expect(getByText("Today: $3.00")).toBeInTheDocument();
		expect(container.querySelector(".ts-visually-hidden")).toHaveTextContent("Chart: Today: $3.00");
	});

	it("resolves full, compact, and scrolled tick layouts from measured widths", () => {
		expect(
			resolveTickLayout({
				count: 14,
				availableWidth: 640,
				gap: 4,
				paddingInline: 8,
				fullLabelWidth: 40,
				compactLabelWidth: 14,
				canCompact: true,
			}),
		).toEqual({ compact: false, minPlotWidth: null });
		expect(
			resolveTickLayout({
				count: 14,
				availableWidth: 300,
				gap: 4,
				paddingInline: 8,
				fullLabelWidth: 40,
				compactLabelWidth: 14,
				canCompact: true,
			}),
		).toEqual({ compact: true, minPlotWidth: null });
		expect(
			resolveTickLayout({
				count: 14,
				availableWidth: 200,
				gap: 4,
				paddingInline: 8,
				fullLabelWidth: 40,
				compactLabelWidth: 14,
				canCompact: true,
			}),
		).toEqual({ compact: true, minPlotWidth: 256 });
		expect(
			resolveTickLayout({
				count: 14,
				availableWidth: 200,
				gap: 4,
				paddingInline: 8,
				fullLabelWidth: 40,
				compactLabelWidth: 40,
				canCompact: false,
			}),
		).toEqual({ compact: false, minPlotWidth: 620 });
		expect(
			resolveTickLayout({
				count: 0,
				availableWidth: 200,
				gap: 4,
				paddingInline: 8,
				fullLabelWidth: 40,
				compactLabelWidth: 14,
				canCompact: true,
			}),
		).toEqual({ compact: false, minPlotWidth: null });
	});

	it.each([
		["en", 14],
		["ar", 14],
		["en", 30],
		["ar", 30],
	] as const)(
		"keeps every %s date label across widths for %i points and scrolls when narrow",
		async (locale, length) => {
			let resize = () => {};
			let width = length * 50;
			vi.stubGlobal(
				"ResizeObserver",
				class {
					callback: () => void;
					constructor(callback: () => void) {
						this.callback = callback;
					}
					observe(element: Element) {
						if (element.classList.contains("ts-bar-chart__scroll")) resize = this.callback;
					}
					disconnect() {}
				},
			);
			vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
				return {
					width: this.classList.contains("ts-bar-chart__scroll")
						? width
						: this.hasAttribute("data-full")
							? 40
							: 12,
				} as DOMRect;
			});
			const points = Array.from({ length }, (_, index) => ({
				label:
					locale === "ar" ? `${new Intl.NumberFormat("ar-EG").format(index + 15)} أكتوبر` : `Oct ${index + 15}`,
				value: 1,
			}));
			const compactLabels = points.map((_, index) =>
				locale === "ar" ? new Intl.NumberFormat("ar-EG").format(index + 15) : String(index + 15),
			);
			const title = locale === "ar" ? "الإيرادات" : "Revenue";
			const { container, getAllByRole, getByRole } = render(
				<BarChart points={points} locale={locale} label={title} />,
			);
			const labels = () => Array.from(container.querySelectorAll(".ts-bar-chart__tick"), (tick) => tick.textContent);
			const canvas = container.querySelector<HTMLElement>(".ts-bar-chart__canvas")!;
			const scroll = getByRole("region", { name: title });
			expect(scroll).toHaveAttribute("tabindex", "0");
			expect(labels()).toEqual(points.map((point) => point.label));
			expect(canvas.style.minInlineSize).toBe("");
			act(() => {
				width = length * 17;
				resize();
			});
			expect(labels()).toEqual(compactLabels);
			expect(container.querySelector(".ts-bar-chart__month")).toHaveTextContent(locale === "ar" ? "أكتوبر" : "Oct");
			expect(canvas.style.minInlineSize).toBe("");
			act(() => {
				width = length * 6;
				resize();
			});
			expect(labels()).toEqual(compactLabels);
			expect(labels().filter(Boolean)).toHaveLength(length);
			expect(canvas.style.minInlineSize).toBe(`${length * 12}px`);
			expect(getAllByRole("button").map((column) => column.getAttribute("aria-label"))).toEqual(
				points.map((point) => `${point.label}: ${locale === "ar" ? "١" : "1"}`),
			);
			const column = getAllByRole("button")[1]!;
			fireEvent.focus(column);
			await waitFor(() => {
				expect(document.getElementById(column.getAttribute("aria-describedby")!)).toHaveTextContent(
					`${points[1]!.label}: ${locale === "ar" ? "١" : "1"}`,
				);
			});
			act(() => {
				width = length * 50;
				resize();
			});
			expect(labels()).toEqual(points.map((point) => point.label));
			expect(container.querySelector(".ts-bar-chart__month")).toBeNull();
			expect(canvas.style.minInlineSize).toBe("");
		},
	);

	it.each(["en", "ar"] as const)("allocates the full fractional stack in %s", (locale) => {
		const { container, getByRole } = render(
			<div dir={locale === "ar" ? "rtl" : "ltr"}>
				<BarChart
					locale={locale}
					points={[
						{ label: "Quarter", value: 0.25 },
						{ label: "Half", value: 0.5 },
						{
							label: "Stacked",
							segments: [
								{ key: "a", value: 0.125 },
								{ key: "b", value: 0.375 },
							],
						},
						{ label: "Zero", value: 0 },
					]}
				/>
			</div>,
		);
		for (const [name, height] of [
			[locale === "ar" ? "Quarter: ٠٫٢٥" : "Quarter: 0.25", "25%"],
			[locale === "ar" ? "Half: ٠٫٥" : "Half: 0.5", "50%"],
		] as const) {
			const stack = getByRole("button", { name }).querySelector<HTMLElement>(".ts-bar-chart__stack")!;
			expect(stack).toHaveStyle({ blockSize: height });
			expect(Number(getComputedStyle(stack.firstElementChild!).flexGrow)).toBeGreaterThanOrEqual(1);
		}
		const stacked = getByRole("button", { name: locale === "ar" ? "Stacked: ٠٫٥" : "Stacked: 0.5" });
		expect(stacked.querySelector(".ts-bar-chart__stack")).toHaveStyle({ blockSize: "50%" });
		const weights = Array.from(stacked.querySelectorAll(".ts-bar-chart__segment"), (part) =>
			Number(getComputedStyle(part).flexGrow),
		);
		expect(weights[0]! + weights[1]!).toBeGreaterThanOrEqual(1);
		expect(weights[1]! / weights[0]!).toBeCloseTo(3);
		expect(
			getByRole("button", { name: locale === "ar" ? "Zero: ٠" : "Zero: 0" }).querySelectorAll(
				".ts-bar-chart__segment",
			),
		).toHaveLength(0);
		expect(container.querySelectorAll(".ts-bar-chart__segment")).toHaveLength(4);
	});

	it("shows tooltip label and total on focus", () => {
		const { getByRole, getByText } = render(<BarChart points={[{ label: "Oct 26", value: 3 }]} />);
		fireEvent.focus(getByRole("button", { name: "Oct 26: 3" }));
		expect(getByText("Oct 26: 3")).toBeInTheDocument();
	});

	it("renders keyed stacked series, tones, and their legend", () => {
		const { getByText, container } = render(
			<BarChart
				points={[
					{
						label: "Oct 26",
						segments: [
							{ key: "previous", value: 3 },
							{ key: "current", value: 5 },
						],
					},
				]}
				keys={[
					{ key: "previous", label: "Previous week", tone: "muted" },
					{ key: "current", label: "This week", tone: "strong" },
				]}
			/>,
		);
		expect(getByText("Previous week")).toBeInTheDocument();
		expect(getByText("This week")).toBeInTheDocument();
		expect(container.querySelectorAll(".ts-bar-chart__columns .ts-bar-chart__segment--muted")).toHaveLength(1);
		expect(container.querySelectorAll(".ts-bar-chart__columns .ts-bar-chart__segment--strong")).toHaveLength(1);
	});

	it("keeps zero marks empty in scalar and stacked columns", () => {
		const { getByRole } = render(
			<BarChart
				points={[
					{ label: "Zero", value: 0 },
					{
						label: "Empty stack",
						segments: [
							{ key: "a", value: 0 },
							{ key: "b", value: 0 },
						],
					},
					{
						label: "Mixed",
						segments: [
							{ key: "a", value: 0 },
							{ key: "b", value: 4 },
						],
					},
				]}
			/>,
		);
		for (const name of ["Zero: 0", "Empty stack: 0"]) {
			const stack = getByRole("button", { name }).querySelector(".ts-bar-chart__stack");
			expect(stack).toHaveStyle({ blockSize: "0%" });
			expect(stack?.children).toHaveLength(0);
		}
		const mixed = getByRole("button", { name: "Mixed: 4" });
		expect(mixed.querySelector(".ts-bar-chart__stack")).toHaveStyle({ blockSize: "100%" });
		expect(mixed.querySelectorAll(".ts-bar-chart__segment")).toHaveLength(1);
		fireEvent.focus(mixed);
		expect(document.body).toHaveTextContent("a: 0");
	});

	it("retains one tab stop after shrinking, emptying and growing points", () => {
		const points = Array.from({ length: 14 }, (_, index) => ({ label: `Day ${index}`, value: index }));
		const { getAllByRole, rerender } = render(<BarChart points={points} />);
		fireEvent.focus(getAllByRole("button")[13]!);
		rerender(<BarChart points={points.slice(0, 7)} />);
		let columns = getAllByRole("button");
		expect(columns.filter((column) => column.tabIndex === 0)).toEqual([columns[6]]);
		fireEvent.keyDown(columns[6]!, { key: "ArrowLeft" });
		expect(columns[5]).toHaveFocus();
		rerender(<BarChart points={[]} />);
		rerender(<BarChart points={points.slice(0, 2)} />);
		columns = getAllByRole("button");
		expect(columns.filter((column) => column.tabIndex === 0)).toEqual([columns[1]]);
		fireEvent.keyDown(columns[1]!, { key: "ArrowLeft" });
		expect(columns[0]).toHaveFocus();
	});

	it.each(["en", "ar"] as const)("localizes the default %s summary in React and OpenUI", (locale) => {
		const label = locale === "ar" ? "رسم بياني" : "Chart";
		const { container, rerender } = render(<BarChart locale={locale} points={[{ label: "A", value: 1 }]} />);
		expect(container.querySelector(".ts-visually-hidden")).toHaveTextContent(
			`${label}: A: ${locale === "ar" ? "١" : "1"}`,
		);
		rerender(
			<TensquadsRenderer
				locale={locale}
				stream={`root = BarChart([{label: "A", value: 1}], [], null, null, "${locale}")`}
			/>,
		);
		expect(container.querySelector(".ts-visually-hidden")).toHaveTextContent(
			`${label}: A: ${locale === "ar" ? "١" : "1"}`,
		);
	});

	it("round trips both locale fixtures", () => {
		expect(getRegisteredComponents().map(({ name }) => name)).toContain("BarChart");
		for (const locale of ["en", "ar"] as const) {
			const fixture = readFileSync(
				join(process.cwd(), "packages/ui/src/react/BarChart", `BarChart.fixture.${locale}.txt`),
				"utf8",
			);
			const onError = vi.fn();
			const { container, getByText } = render(
				<TensquadsRenderer stream={fixture} locale={locale} onError={onError} />,
			);
			// The card has the title of the chart, so it shows one time (PLAN.md D84).
			expect(
				getByText(locale === "en" ? "Revenue" : "الإيرادات", { selector: ".ts-card__title" }),
			).toBeInTheDocument();
			expect(container.querySelector(".ts-titled-chart__title")).toBeNull();
			expect(onError).toHaveBeenCalledWith([]);
			cleanup();
		}
	});
});
