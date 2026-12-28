import { readFileSync } from "node:fs";
import { join } from "node:path";
import { cleanup, fireEvent, render } from "@testing-library/react";
import { createRef } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TensquadsRenderer } from "../../openui";
import { buildSystemPrompt } from "../../openui/server";
import { CHAT_GROUPS } from "../../openui/server/prompt";
import { lineChartTicks } from "./axis.js";
import { LineChart, type LineChartSeries } from "./LineChart.js";

afterEach(() => {
	cleanup();
	vi.restoreAllMocks();
});

const series = (...all: (number | null)[][]): LineChartSeries[] =>
	all.map((values, index) => ({ key: `s${index}`, label: `Series ${index + 1}`, values }));
const labels = ["a", "b", "c", "d", "e"];
const paths = (container: HTMLElement, selector: string) =>
	[...container.querySelectorAll(selector)].map((path) => path.getAttribute("d") ?? "");

describe("the value axis", () => {
	it.each([
		["sales", [880, 1930], [0, 1000, 2000]],
		["ratings above two thirds", [4.1, 4.8], [4, 4.2, 4.4, 4.6, 4.8]],
		["negative values", [-30, 40], [-40, -20, 0, 20, 40]],
		["only negative values", [-90, -80], [-100, -50, 0]],
		["all zero", [0, 0], [0, 1, 2]],
		["one point", [1510], [1300, 1400, 1500, 1600, 1700]],
		["no point", [], []],
	])("is honest for %s", (_name, values, ticks) => {
		expect(lineChartTicks(values)).toEqual(ticks);
	});

	it.each([
		{ values: [-1e308, 1e308] },
		{ values: [1e308] },
		{ values: [Number.MAX_VALUE] },
		{ values: [5e-324] },
		{ values: [-5e-324] },
	])("keeps finite ticks and plot coordinates for $values", ({ values }) => {
		const ticks = lineChartTicks(values);
		expect(ticks.length).toBeGreaterThanOrEqual(3);
		expect(ticks.every(Number.isFinite)).toBe(true);
		expect(ticks.slice(1).every((tick, index) => tick > ticks[index]!)).toBe(true);
		expect(ticks[0]!).toBeLessThanOrEqual(Math.min(...values));
		expect(ticks.at(-1)!).toBeGreaterThanOrEqual(Math.max(...values));
		const { container } = render(<LineChart labels={labels} series={series(values)} highlight={0} />);
		const drawing = paths(container, "path");
		expect(drawing.length).toBeGreaterThan(0);
		for (const path of drawing) expect(path).not.toMatch(/NaN|Infinity/);
		for (const mark of container.querySelectorAll<HTMLElement>(".ts-line-chart__rule, .ts-line-chart__dot")) {
			const position = Number.parseFloat(mark.style.insetBlockStart);
			expect(position).toBeGreaterThanOrEqual(0);
			expect(position).toBeLessThanOrEqual(100);
		}
	});

	it("keeps zero and the fill at exactly two thirds of the maximum", () => {
		const values = [0.1, 0.15];
		expect(lineChartTicks(values)[0]).toBe(0);
		const { container } = render(<LineChart labels={labels} series={series(values)} />);
		expect(paths(container, ".ts-line-chart__area")).toHaveLength(1);
	});

	it("has 3 to 5 round ticks around the data, whole for whole data", () => {
		for (const high of [1, 2, 3, 5, 7, 9, 11, 14, 23, 99, 101, 1001, 40_310, 7_777_777]) {
			for (const low of [-high, 0, Math.floor(high / 2), Math.ceil(high * 0.9), high]) {
				for (const scale of [1, 0.01]) {
					const values = [low * scale, high * scale];
					const ticks = lineChartTicks(values);
					const note = JSON.stringify({ values, ticks });
					expect(ticks.length >= 3 && ticks.length <= 5, note).toBe(true);
					expect(ticks[0]!, note).toBeLessThanOrEqual(values[0]!);
					expect(ticks.at(-1)!, note).toBeGreaterThanOrEqual(values[1]!);
					if (scale === 1) expect(ticks.every(Number.isInteger), note).toBe(true);
					if (low * 3 <= high * 2) expect(ticks, note).toContain(0);
				}
			}
		}
	});
});

describe("LineChart", () => {
	it("draws one path for each series, not one element for each point", () => {
		const long = Array.from({ length: 365 }, (_, index) => index);
		const { container } = render(<LineChart labels={long.map(String)} series={series(long, long)} />);
		expect(paths(container, ".ts-line-chart__line")).toHaveLength(2);
		expect(container.querySelectorAll("*").length).toBeLessThan(60);
	});

	it("measures every distinct label on its own line of one element", () => {
		const weeks = Array.from({ length: 26 }, (_, index) => `W${index + 1}`);
		const { container } = render(<LineChart labels={[...weeks, "W1", "a\r\nb\nc"]} series={series([1, 2])} />);
		const measure = container.querySelector(".ts-line-chart__measure")!;
		expect(measure.children).toHaveLength(0);
		expect(measure.textContent).toBe([...weeks, "a b c"].join("\n"));
	});

	it("fits three 72px time labels in a 240px chart shown at half scale", () => {
		vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(240);
		vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockImplementation(function (this: HTMLElement) {
			return this.classList.contains("ts-line-chart__measure") ? 72 : 240;
		});
		vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
			return new DOMRect(0, 0, this.clientWidth / 2, 100);
		});
		const { container } = render(<LineChart labels={["Jan", "Feb", "Mar"]} series={series([1, 2, 3])} />);
		const times = container.querySelectorAll(".ts-line-chart__times > span");
		expect(Array.from(times, (time) => time.textContent)).toEqual(["Jan", "Feb", "Mar"]);
	});

	it("leaves a gap for null, and shows a value between two gaps as a dot", () => {
		const { container } = render(<LineChart labels={labels} series={series([1, 2, null, 3, null])} />);
		expect(paths(container, ".ts-line-chart__line")[0]!.match(/M/g)).toHaveLength(1);
		expect(paths(container, ".ts-line-chart__points")[0]).toMatch(/^M750 \S+h0$/);
	});

	it("stops a short series, and ignores values past the last label", () => {
		const { container } = render(<LineChart labels={labels} series={series([1, 2, 3], [1, 2, 3, 4, 5, 900])} />);
		const [primary, comparison] = ['g[data-series="0"]', 'g[data-series="1"]'].map(
			(group) => paths(container, `${group} .ts-line-chart__line`)[0]!,
		);
		expect(primary).toMatch(/L500 \S+$/);
		expect(comparison).toMatch(/L1000 [0-9.]+$/);
	});

	it("fills only the first series, and only on an axis that holds zero", () => {
		const { container, rerender } = render(<LineChart labels={labels} series={series([1, 2, 3], [3, 2, 1])} />);
		expect(paths(container, ".ts-line-chart__area")).toHaveLength(1);
		rerender(<LineChart labels={labels} series={series([4.2, 4.5, 4.8])} />);
		expect(container.querySelector(".ts-line-chart__area")).toBeNull();
	});

	it.each([
		["an index", 2, 2],
		["a label", "c", 2],
		["nothing", undefined, 0],
		["an unknown label", "z", 0],
		["an index past the end", 9, 0],
	])("marks every line at %s", (_name, highlight, marks) => {
		const { container } = render(
			<LineChart labels={labels} series={series([1, 2, 3], [3, 2, 1])} highlight={highlight} />,
		);
		expect(container.querySelectorAll('.ts-line-chart__dot[data-kind="mark"]')).toHaveLength(marks);
	});

	it("draws two series at most and warns one time", () => {
		const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
		const three = series([1], [2], [3]);
		const { container, rerender } = render(<LineChart labels={labels} series={three} />);
		rerender(<LineChart labels={labels} series={[...three]} />);
		expect(container.querySelectorAll(".ts-line-chart__legend li")).toHaveLength(2);
		expect(warn).toHaveBeenCalledTimes(1);
	});

	it.each([
		["en", "No data yet"],
		["ar", "لا توجد بيانات بعد"],
	] as const)("says that there is no data in %s", (locale, text) => {
		const { container, queryByRole } = render(
			<LineChart locale={locale} labels={labels} series={series([null, null])} />,
		);
		expect(container.querySelector(".ts-line-chart__empty")?.textContent).toBe(text);
		expect(queryByRole("slider")).toBeNull();
		cleanup();
		render(<LineChart locale={locale} labels={[]} series={[]} />);
	});

	it("gives screen readers the first, last, lowest and highest value of each series", () => {
		const { container } = render(<LineChart label="Sales" labels={labels} series={series([3, 9, 1, 4, 5])} />);
		expect(container.querySelector(".ts-visually-hidden")?.textContent).toBe(
			"Sales: Series 1: first 3 (a), last 5 (e), lowest 1 (c), highest 9 (b)",
		);
	});

	it.each([
		["ltr", "ArrowRight", "ArrowLeft"],
		["rtl", "ArrowLeft", "ArrowRight"],
	])("is one slider that follows the %s direction", (direction, forward, back) => {
		const long = Array.from({ length: 40 }, (_, index) => String(index + 1));
		const view = render(
			<div dir={direction}>
				<LineChart label="Sales" labels={long} series={series(long.map(Number), [1, 2])} />
			</div>,
		);
		const slider = view.getByRole("slider", { name: "Sales" });
		const at = () => slider.getAttribute("aria-valuetext");
		expect(slider.tabIndex).toBe(0);
		expect(at()).toBe("40: Series 1 40, Series 2 No data");
		fireEvent.keyDown(slider, { key: "Home" });
		expect(at()).toBe("1: Series 1 1, Series 2 1");
		fireEvent.keyDown(slider, { key: forward });
		expect(slider.getAttribute("aria-valuenow")).toBe("1");
		fireEvent.keyDown(slider, { key: back });
		expect(slider.getAttribute("aria-valuenow")).toBe("0");
		fireEvent.keyDown(slider, { key: "PageUp" });
		expect(slider.getAttribute("aria-valuenow")).toBe("4");
		fireEvent.keyDown(slider, { key: "PageDown" });
		fireEvent.keyDown(slider, { key: "ArrowUp" });
		expect(slider.getAttribute("aria-valuenow")).toBe("1");
		fireEvent.keyDown(slider, { key: "End" });
		expect(slider.getAttribute("aria-valuenow")).toBe("39");
		expect(view.container.querySelector(".ts-line-chart__box")).not.toBeNull();
		fireEvent.keyDown(slider, { key: "Escape" });
		expect(view.container.querySelector(".ts-line-chart__box")).toBeNull();
	});

	it("forwards the props and the ref of the root, and draws its lines on the server", () => {
		const ref = createRef<HTMLDivElement>();
		const { container } = render(
			<LineChart ref={ref} id="chart" className="mine" labels={labels} series={series([1, 2])} />,
		);
		expect(ref.current).toBe(container.firstElementChild);
		expect(ref.current?.id).toBe("chart");
		expect(ref.current?.className).toBe("ts-line-chart mine");
		expect(renderToString(<LineChart labels={labels} series={series([1, 2])} />)).toContain(
			'class="ts-line-chart__line" d="M0 ',
		);
	});
});

describe("LineChart in OpenUI", () => {
	const fixture = (locale: string) =>
		readFileSync(join(import.meta.dirname, `LineChart.fixture.${locale}.txt`), "utf8");

	it.each(["en", "ar"] as const)("never throws while the %s fixture streams", (locale) => {
		const program = fixture(locale);
		const errors: unknown[] = [];
		const onError = (found: unknown[]) => errors.push(...found);
		const view = render(<TensquadsRenderer stream="" isStreaming locale={locale} />);
		for (let end = 1; end < program.length; end += 7) {
			view.rerender(<TensquadsRenderer stream={program.slice(0, end)} isStreaming locale={locale} />);
		}
		view.rerender(<TensquadsRenderer stream={program} locale={locale} onError={onError} />);
		expect(view.getByRole("slider")).toBeTruthy();
		expect(errors).toEqual([]);
	});

	it.each([
		'root = LineChart(["a", "b"]',
		'root = LineChart(["a", "b"], [',
		'root = LineChart(["a", "b"], [{label: "x"',
		'root = LineChart(["a", "b"], [{label: "x", values: [',
		'root = LineChart(["a", "b"], [{label: "x", values: [1, -',
		'root = LineChart(["a", "b"], [{label: "x", values: [1, nu',
	])("renders the half-written program %s", (program) => {
		expect(() => render(<TensquadsRenderer stream={program} isStreaming />)).not.toThrow();
	});

	it("keeps the same drawing when a stream or a prop adds values, so the reveal does not replay", () => {
		const start = 'root = LineChart(["a", "b"], [{label: "x", values: [1, 2]}';
		const view = render(<TensquadsRenderer stream={start} isStreaming />);
		const drawing = view.container.querySelector(".ts-line-chart__lines");
		expect(drawing).not.toBeNull();
		view.rerender(<TensquadsRenderer stream={`${start}, {label: "y", values: [2, 1]}])`} />);
		expect(view.container.querySelector(".ts-line-chart__lines")).toBe(drawing);
		cleanup();
		const react = render(<LineChart labels={labels} series={series([1])} />);
		const first = react.container.querySelector(".ts-line-chart__lines");
		react.rerender(<LineChart labels={labels} series={series([1, 2, 3])} />);
		expect(react.container.querySelector(".ts-line-chart__lines")).toBe(first);
	});

	it("groups thousands", () => {
		const view = render(<TensquadsRenderer stream={'root = LineChart(["a"], [{label: "x", values: [1500]}])'} />);
		expect(view.getByRole("slider").getAttribute("aria-valuetext")).toBe("a: x 1,500");
	});
});

describe("the prompt", () => {
	const prompt = (components?: string[]) => buildSystemPrompt({ locale: "en", mode: "chat", components });

	it("lists LineChart with the figures and in the choice table", () => {
		expect(CHAT_GROUPS[0]?.[1].map(([name]) => name)).toContain("LineChart");
		expect(prompt()).toContain(
			"| More than about 14 points over time, or this period against the last | LineChart, below the tiles",
		);
		expect(prompt()).toContain("| A change over days or hours, up to about 14 points | BarChart.");
	});

	it("is true with one of the two charts only", () => {
		expect(prompt(["BarChart"])).not.toContain("LineChart");
		expect(prompt(["LineChart"])).not.toContain("BarChart");
	});
});
