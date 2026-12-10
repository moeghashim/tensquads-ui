import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TensquadsRenderer } from "../../openui/index.js";
import {
	computeScatterDomain,
	computeScatterTicks,
	ScatterPlot,
	type ScatterPlotHighlight,
	type ScatterPlotPoint,
} from "./ScatterPlot.js";

declare global {
	var __UI_SDK_STRICT__: boolean | undefined;
}
globalThis.__UI_SDK_STRICT__ = true;

afterEach(cleanup);

const POINTS: ScatterPlotPoint[] = [
	{ id: "copper-grill", label: "Copper Grill", x: 48, y: 4.7, detail: "Premium wagyu brioche" },
	{ id: "stack-bun", label: "Stack & Bun", x: 32, y: 4.2, detail: "Budget single burger" },
	{ id: "griddle", label: "Griddle & Co.", x: 46, y: 4.4, detail: "412 reviews · closes 01:00" },
	{ id: "olaya-smash", label: "Olaya Smash House", x: 38, y: 4.5, detail: "Mid-tier double smash" },
];

const HIGHLIGHT: ScatterPlotHighlight = {
	x: 34,
	y: 4.65,
	label: "Your spot",
};

function* activeStyleRules(rules: CSSRuleList): Generator<CSSStyleRule> {
	for (const rule of Array.from(rules)) {
		if (rule instanceof CSSStyleRule) {
			yield rule;
		} else if ("cssRules" in rule) {
			if (rule instanceof CSSMediaRule && !window.matchMedia?.(rule.conditionText).matches) continue;
			yield* activeStyleRules((rule as CSSGroupingRule).cssRules);
		}
	}
}

function chartFontSize(element: Element): number {
	const rules = Array.from(document.styleSheets)
		.flatMap((sheet) => [...activeStyleRules(sheet.cssRules)])
		.reverse();
	const declaration = (target: Element, property: string): string => {
		for (const rule of rules) {
			if (target.matches(rule.selectorText)) {
				const value = rule.style.getPropertyValue(property).trim();
				if (value) return value;
			}
		}
		return target.parentElement ? declaration(target.parentElement, property) : "";
	};
	let size = declaration(element, "font-size");
	while (size.startsWith("var(")) {
		size = declaration(element, size.slice(4, -1).trim());
	}
	const length = /^(\d+(?:\.\d+)?)(px|rem)$/.exec(size);
	if (!length) throw new Error(`Unresolved chart font size: ${size}`);
	return Number(length[1]) * (length[2] === "rem" ? 16 : 1);
}

function expectReadableChartText(elements: Element[]) {
	expect(elements.length).toBeGreaterThan(0);
	for (const element of elements) {
		expect(element.closest("svg")).toBeNull();
		expect(chartFontSize(element), element.textContent ?? "").toBeGreaterThanOrEqual(12);
	}
}

describe("computeScatterDomain and computeScatterTicks", () => {
	it("returns explicit domain when provided and valid", () => {
		expect(computeScatterDomain([32, 48], [28, 52])).toEqual([28, 52]);
		expect(computeScatterDomain([4.2, 4.7], [3.6, 5.0])).toEqual([3.6, 5.0]);
	});

	it.each([4, 5])("keeps explicit narrow large-domain ticks increasing with target %s", (targetCount) => {
		const [min, max] = computeScatterDomain([1e12, 1e12 + 1], [1e12, 1e12 + 1]);
		expect([min, max]).toEqual([1e12, 1e12 + 1]);
		const ticks = computeScatterTicks(min, max, targetCount);
		expect(ticks.length).toBeGreaterThanOrEqual(2);
		for (let i = 0; i < ticks.length; i++) {
			const tick = ticks[i]!;
			expect(Number.isFinite(tick)).toBe(true);
			expect(tick).toBeGreaterThanOrEqual(min);
			expect(tick).toBeLessThanOrEqual(max);
			if (i > 0) expect(tick).toBeGreaterThan(ticks[i - 1]!);
		}
	});

	it("pads the data range when no explicit domain is given", () => {
		const [min, max] = computeScatterDomain([32, 38, 46, 48]);
		expect(min).toBeLessThan(32);
		expect(max).toBeGreaterThan(48);
		expect(min).toBeGreaterThanOrEqual(0);
	});

	it("handles single-value and empty arrays safely", () => {
		expect(computeScatterDomain([])).toEqual([0, 10]);
		const [min, max] = computeScatterDomain([42]);
		expect(min).toBeLessThan(42);
		expect(max).toBeGreaterThan(42);
	});

	it("produces clean ascending ticks within the domain", () => {
		const ticks = computeScatterTicks(28, 52, 5);
		expect(ticks.length).toBeGreaterThanOrEqual(3);
		for (const tick of ticks) {
			expect(tick).toBeGreaterThanOrEqual(28);
			expect(tick).toBeLessThanOrEqual(52);
		}
		expect(ticks).toEqual([...ticks].sort((a, b) => a - b));
	});

	it.each([
		{ name: "very small positive values", values: [1e-12, 2e-12] },
		{ name: "very large positive values", values: [1e12, 3e12] },
		{ name: "large values with a narrow range", values: [1e12, 1e12 + 1] },
		{ name: "small negative range", values: [-5e-7, -1e-7] },
		{ name: "range across zero", values: [-2e-8, 3e-8] },
		{ name: "all-equal small nonzero values", values: [2e-9, 2e-9] },
		{ name: "all-equal zero values", values: [0, 0] },
	])("keeps domain and ticks valid for $name", ({ values }) => {
		const [min, max] = computeScatterDomain(values);
		expect(Number.isFinite(min)).toBe(true);
		expect(Number.isFinite(max)).toBe(true);
		expect(max).toBeGreaterThan(min);
		for (const value of values) {
			expect(value).toBeGreaterThanOrEqual(min);
			expect(value).toBeLessThanOrEqual(max);
		}

		const ticks = computeScatterTicks(min, max, 5);
		expect(ticks.length).toBeGreaterThanOrEqual(2);
		for (let i = 0; i < ticks.length; i++) {
			const tick = ticks[i]!;
			expect(Number.isFinite(tick)).toBe(true);
			expect(tick).toBeGreaterThanOrEqual(min);
			expect(tick).toBeLessThanOrEqual(max);
			if (i > 0) {
				expect(tick).toBeGreaterThan(ticks[i - 1]!);
			}
		}
	});
});

describe("ScatterPlot", () => {
	it("renders HTML axis titles, HTML tick labels, points in ascending x order, and the highlight", () => {
		const { container } = render(
			<ScatterPlot
				points={POINTS}
				xLabel="Price (SAR)"
				yLabel="Rating"
				xDomain={[28, 52]}
				yDomain={[3.6, 5.0]}
				formatX={(value) => `SAR ${value}`}
				formatY={(value) => value.toFixed(1)}
				highlight={HIGHLIGHT}
			/>,
		);

		expect(container.querySelector("svg")).toBeNull();
		expect(screen.getByRole("region", { name: "Rating by Price (SAR)" })).toBeInTheDocument();
		expect(screen.getByText("Price (SAR)")).toBeInTheDocument();
		expect(screen.getByText("Rating")).toBeInTheDocument();
		expect(screen.getByText("Your spot")).toBeInTheDocument();

		const region = screen.getByRole("region", { name: "Rating by Price (SAR)" });
		expect(region).toHaveAccessibleDescription("Your spot: Rating 4.7, Price (SAR) SAR 34");

		const buttons = screen.getAllByRole("button");
		expect(buttons.map((button) => button.getAttribute("aria-label"))).toEqual([
			"Stack & Bun, Rating 4.2, Price (SAR) SAR 32",
			"Olaya Smash House, Rating 4.5, Price (SAR) SAR 38",
			"Griddle & Co., Rating 4.4, Price (SAR) SAR 46",
			"Copper Grill, Rating 4.7, Price (SAR) SAR 48",
		]);

		// HTML tick labels exist inside the axis containers
		expect(container.querySelectorAll(".ts-scatter-plot__x-tick").length).toBeGreaterThanOrEqual(3);
		expect(container.querySelectorAll(".ts-scatter-plot__y-tick").length).toBeGreaterThanOrEqual(3);
	});

	it.each(["en", "ar"] as const)("enforces task 008's 12 px chart text minimum at 390 px in %s", (locale) => {
		const styles = document.createElement("style");
		styles.textContent = ["tokens/tokens.css", "styles/scatter-plot.css"]
			.map((path) => readFileSync(resolve(process.cwd(), "packages/ui/src", path), "utf8"))
			.join("\n");
		document.head.append(styles);
		try {
			const arabic = locale === "ar";
			const xLabel = arabic ? "السعر" : "Price (SAR)";
			const yLabel = arabic ? "التقييم" : "Rating";
			const name = arabic ? "غريدل آند كو" : "Griddle & Co.";
			const detail = arabic ? "٤١٢ مراجعة" : "412 reviews";
			const highlight = arabic ? "موقعك المقترح" : "Your spot";
			const view = render(
				<div style={{ width: "390px" }} lang={locale} dir={arabic ? "rtl" : "ltr"}>
					<ScatterPlot
						locale={locale}
						points={[{ id: "griddle", label: name, detail, x: 46, y: 4.4 }]}
						xLabel={xLabel}
						yLabel={yLabel}
						xDomain={[28, 52]}
						yDomain={[3.6, 5.0]}
						highlight={{ ...HIGHLIGHT, label: highlight }}
						defaultSelectedId="griddle"
					/>
				</div>,
			);
			expect(view.container.querySelector("svg")).toBeNull();
			const region = screen.getByRole("region");
			const text = within(region).getAllByText(
				(content, element) => content.trim().length > 0 && element?.id !== region.getAttribute("aria-describedby"),
			);
			for (const label of [xLabel, yLabel, name, detail, highlight]) {
				expect(text).toContain(screen.getByText(label));
			}
			expect(within(region).getAllByText(/^[0-9٠-٩]+(?:[.٫][0-9٠-٩]+)?$/).length).toBeGreaterThanOrEqual(6);
			expectReadableChartText(text);
		} finally {
			styles.remove();
		}
	});

	it("rejects rendered chart text when its loaded font token is below 12 px", () => {
		const styles = document.createElement("style");
		styles.textContent = ["tokens/tokens.css", "styles/scatter-plot.css"]
			.map((path) => readFileSync(resolve(process.cwd(), "packages/ui/src", path), "utf8"))
			.join("\n")
			.replaceAll("--ts-text-xs-font-size: 12px", "--ts-text-xs-font-size: 0.6875rem");
		document.head.append(styles);
		try {
			render(<ScatterPlot style={{ width: "390px" }} points={POINTS} xLabel="Price" yLabel="Rating" />);
			const title = screen.getByText("Price");
			expect(chartFontSize(title)).toBe(11);
			expect(() => expectReadableChartText([title])).toThrow();
		} finally {
			styles.remove();
		}
	});

	it("formats values with Intl.NumberFormat by default in English and Arabic", () => {
		const { container: enContainer } = render(
			<ScatterPlot points={[{ id: "p1", label: "Griddle & Co.", x: 46, y: 4.4 }]} xLabel="Price" yLabel="Rating" />,
		);
		expect(screen.getByRole("button", { name: "Griddle & Co., Rating 4.4, Price 46" })).toBeInTheDocument();
		expect(enContainer.querySelector(".ts-scatter-plot__x-tick")?.textContent).toMatch(/^\d/);

		cleanup();

		const { container: arContainer } = render(
			<div dir="rtl" lang="ar">
				<ScatterPlot
					locale="ar"
					points={[{ id: "p1", label: "غريدل آند كو", x: 46, y: 4.4 }]}
					xLabel="السعر"
					yLabel="التقييم"
					highlight={{ x: 34, y: 4.65, label: "موقعك المقترح" }}
				/>
			</div>,
		);
		expect(screen.getByRole("region", { name: "التقييم مقابل السعر" })).toBeInTheDocument();
		expect(screen.getByRole("button", { name: "غريدل آند كو، التقييم ٤٫٤، السعر ٤٦" })).toBeInTheDocument();
		const arTicks = Array.from(arContainer.querySelectorAll(".ts-scatter-plot__x-tick")).map(
			(element) => element.textContent ?? "",
		);
		expect(arTicks.some((text) => /[٠-٩]/.test(text))).toBe(true);
	});

	it("supports uncontrolled selection and displays the selected point detail", () => {
		const onSelectedChange = vi.fn();
		render(
			<ScatterPlot
				points={POINTS}
				xLabel="Price"
				yLabel="Rating"
				defaultSelectedId="stack-bun"
				onSelectedChange={onSelectedChange}
			/>,
		);

		const stackBun = screen.getByRole("button", { name: /Stack & Bun/ });
		const griddle = screen.getByRole("button", { name: /Griddle & Co\./ });
		expect(stackBun).toHaveAttribute("aria-pressed", "true");
		expect(screen.getByText("Budget single burger")).toBeInTheDocument();

		fireEvent.click(griddle);
		expect(onSelectedChange).toHaveBeenCalledWith("griddle");
		expect(griddle).toHaveAttribute("aria-pressed", "true");
		expect(stackBun).toHaveAttribute("aria-pressed", "false");
		expect(screen.getByText("412 reviews · closes 01:00")).toBeInTheDocument();
	});

	it("supports controlled selection synced with an external host control", () => {
		function ControlledHost() {
			const [selectedId, setSelectedId] = useState<string | null>("stack-bun");
			return (
				<div>
					<ScatterPlot
						points={POINTS}
						xLabel="Price"
						yLabel="Rating"
						selectedId={selectedId}
						onSelectedChange={setSelectedId}
					/>
					<button type="button" onClick={() => setSelectedId("copper-grill")}>
						Select Copper Grill
					</button>
				</div>
			);
		}

		render(<ControlledHost />);
		expect(screen.getByRole("button", { name: /Stack & Bun/ })).toHaveAttribute("aria-pressed", "true");

		fireEvent.click(screen.getByRole("button", { name: "Select Copper Grill" }));
		expect(screen.getByRole("button", { name: /^Copper Grill,/ })).toHaveAttribute("aria-pressed", "true");
		expect(screen.getByRole("button", { name: /^Stack & Bun,/ })).toHaveAttribute("aria-pressed", "false");
	});

	it("uses one roving tab stop in ascending x order and selects on activation", () => {
		const onSelectedChange = vi.fn();
		render(<ScatterPlot points={POINTS} xLabel="Price" yLabel="Rating" onSelectedChange={onSelectedChange} />);

		const buttons = screen.getAllByRole("button");
		expect(buttons.map((button) => button.tabIndex)).toEqual([0, -1, -1, -1]);

		buttons[0]?.focus();
		fireEvent.keyDown(buttons[0]!, { key: "ArrowRight" });
		expect(document.activeElement).toBe(buttons[1]);
		expect(onSelectedChange).not.toHaveBeenCalled();

		// Enter / Space on native button triggers click in browsers
		fireEvent.click(buttons[1]!);
		expect(onSelectedChange).toHaveBeenCalledWith("olaya-smash");
		expect(buttons[1]).toHaveAttribute("aria-pressed", "true");

		fireEvent.keyDown(buttons[1]!, { key: "End" });
		expect(document.activeElement).toBe(buttons[3]);

		fireEvent.click(buttons[3]!);
		expect(onSelectedChange).toHaveBeenCalledWith("copper-grill");
		expect(buttons[3]).toHaveAttribute("aria-pressed", "true");

		fireEvent.keyDown(buttons[3]!, { key: "Home" });
		expect(document.activeElement).toBe(buttons[0]);
	});

	it("mirrors arrow navigation and inline-start positioning in RTL", () => {
		render(
			<div dir="rtl" lang="ar">
				<ScatterPlot
					locale="ar"
					points={[
						{ id: "low", label: "منخفض", x: 30, y: 4.0 },
						{ id: "high", label: "مرتفع", x: 50, y: 5.0 },
					]}
					xLabel="السعر"
					yLabel="التقييم"
					xDomain={[30, 50]}
					yDomain={[4.0, 5.0]}
				/>
			</div>,
		);

		const low = screen.getByRole("button", { name: /منخفض/ });
		const high = screen.getByRole("button", { name: /مرتفع/ });
		expect(low.style.getPropertyValue("--ts-scatter-x")).toBe("0.000%");
		expect(low.style.getPropertyValue("--ts-scatter-y")).toBe("100.000%");
		expect(high.style.getPropertyValue("--ts-scatter-x")).toBe("100.000%");
		expect(high.style.getPropertyValue("--ts-scatter-y")).toBe("0.000%");

		low.focus();
		fireEvent.keyDown(low, { key: "ArrowLeft" });
		expect(document.activeElement).toBe(high);

		fireEvent.keyDown(high, { key: "ArrowRight" });
		expect(document.activeElement).toBe(low);
	});

	it("is operable through UI SDK createAgent", async () => {
		const onSelectedChange = vi.fn();
		render(<ScatterPlot points={POINTS} xLabel="Price" yLabel="Rating" onSelectedChange={onSelectedChange} />);
		const agent = createAgent();
		await act(async () => {
			const result = await agent.act({ steps: [{ ref: "Rating by Price", action: "select", args: ["griddle"] }] });
			expect(result.ok).toBe(true);
		});
		expect(onSelectedChange).toHaveBeenCalledWith("griddle");
		expect(screen.getByRole("button", { name: /^Griddle & Co\.,/ })).toHaveAttribute("aria-pressed", "true");
	});

	it("renders small-scale points and ticks without NaN in styles or attributes", () => {
		const { container } = render(
			<ScatterPlot
				points={[
					{ id: "small-a", label: "Sample A", x: 1e-12, y: 1e-12 },
					{ id: "small-b", label: "Sample B", x: 2e-12, y: 2e-12 },
				]}
				xLabel="Concentration"
				yLabel="Signal"
			/>,
		);

		const points = screen.getAllByRole("button");
		const xTicks = Array.from(container.querySelectorAll(".ts-scatter-plot__x-tick"));
		const yTicks = Array.from(container.querySelectorAll(".ts-scatter-plot__y-tick"));
		const gridlines = Array.from(container.querySelectorAll(".ts-scatter-plot__gridline"));

		expect(points).toHaveLength(2);
		expect(xTicks.length).toBeGreaterThanOrEqual(2);
		expect(yTicks.length).toBeGreaterThanOrEqual(2);

		for (const element of [...points, ...xTicks, ...yTicks, ...gridlines]) {
			expect(element.getAttribute("style") ?? "").not.toContain("NaN");
			for (const attr of Array.from(element.attributes)) {
				expect(attr.value).not.toContain("NaN");
			}
		}
	});

	it.each(["ltr", "rtl"])("renders narrow large ranges with finite positions in %s", (dir) => {
		const points = [
			{ id: "low", label: "Low", x: 1e12, y: 1e12 },
			{ id: "high", label: "High", x: 1e12 + 1, y: 1e12 + 1 },
		];
		const { container, rerender } = render(
			<ScatterPlot
				dir={dir}
				points={points}
				xLabel="X"
				yLabel="Y"
				highlight={{ x: 1e12 + 0.5, y: 1e12 + 0.5, label: "Middle" }}
			/>,
		);
		for (const explicit of [false, true]) {
			if (explicit) {
				rerender(
					<ScatterPlot
						dir={dir}
						points={points}
						xLabel="X"
						yLabel="Y"
						xDomain={[1e12, 1e12 + 1]}
						yDomain={[1e12, 1e12 + 1]}
						highlight={{ x: 1e12 + 0.5, y: 1e12 + 0.5, label: "Middle" }}
					/>,
				);
			}
			for (const element of container.querySelectorAll("*")) {
				for (const attr of Array.from(element.attributes)) {
					expect(attr.value).not.toMatch(/NaN|Infinity/);
				}
			}
			const buttons = screen.getAllByRole("button");
			const low = buttons[0]!.style;
			const high = buttons[1]!.style;
			expect(Number.parseFloat(low.getPropertyValue("--ts-scatter-x"))).toBeLessThan(
				Number.parseFloat(high.getPropertyValue("--ts-scatter-x")),
			);
			expect(Number.parseFloat(low.getPropertyValue("--ts-scatter-y"))).toBeGreaterThan(
				Number.parseFloat(high.getPropertyValue("--ts-scatter-y")),
			);
		}
	});

	it("renders OpenUI fixtures in English and Arabic", () => {
		const enFixture = readFileSync(
			resolve(process.cwd(), "packages/ui/src/react/ScatterPlot/ScatterPlot.fixture.en.txt"),
			"utf8",
		);
		const enView = render(<TensquadsRenderer stream={enFixture} locale="en" />);
		expect(screen.getByRole("region", { name: "Price against rating" })).toBeInTheDocument();
		expect(screen.getByRole("button", { name: /Griddle & Co\./ })).toHaveAttribute("aria-pressed", "true");
		expect(screen.getByText("Your spot")).toBeInTheDocument();
		enView.unmount();

		const arFixture = readFileSync(
			resolve(process.cwd(), "packages/ui/src/react/ScatterPlot/ScatterPlot.fixture.ar.txt"),
			"utf8",
		);
		render(<TensquadsRenderer stream={arFixture} locale="ar" />);
		expect(screen.getByRole("region", { name: "السعر مقابل التقييم" })).toBeInTheDocument();
		expect(screen.getByRole("button", { name: /غريدل آند كو/ })).toHaveAttribute("aria-pressed", "true");
		expect(screen.getByText("موقعك المقترح")).toBeInTheDocument();
	});
});
