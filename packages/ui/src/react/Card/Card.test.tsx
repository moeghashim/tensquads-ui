import { readFileSync } from "node:fs";
import { join } from "node:path";
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { getRegisteredComponents, TensquadsRenderer } from "../../openui";
import { Card } from "./Card.js";

afterEach(cleanup);

describe("Card", () => {
	it("renders its heading, count, actions, legend, body and footer", () => {
		const { getByText, getByTestId } = render(
			<Card
				title="Open orders"
				subtitle="This week"
				count="3"
				actions={<button type="button">Filter</button>}
				legend={[{ label: "Complete", value: "8" }]}
				footer="View all"
				data-testid="card"
			>
				Body
			</Card>,
		);
		expect(getByTestId("card")).toHaveAttribute("data-slot", "card");
		for (const text of ["Open orders", "This week", "3", "Filter", "Complete", "8", "Body", "View all"])
			expect(getByText(text)).toBeInTheDocument();
	});

	it("supports inset and flush variants", () => {
		const { getByTestId } = render(
			<Card variant="inset" flush data-testid="card">
				Rows
			</Card>,
		);
		expect(getByTestId("card")).toHaveAttribute("data-variant", "inset");
		expect(getByTestId("card")).toHaveClass("ts-card--flush");
	});

	it("renders a React title and subtitle", () => {
		const { getByRole, getByText } = render(<Card title={<span>Report</span>} subtitle={<em>This week</em>} />);
		expect(getByRole("heading", { name: "Report", level: 2 })).toContainElement(
			getByText("Report", { selector: "span" }),
		);
		expect(getByText("This week", { selector: "em" }).parentElement?.tagName).toBe("P");
	});

	it.each([0, 0n])("keeps %s in the heading and subtitle", (zero) => {
		const { getByRole, getByText } = render(<Card title={zero} subtitle={zero} />);
		expect(getByRole("heading", { name: "0", level: 2 })).toBeInTheDocument();
		expect(getByText("0", { selector: "p" })).toBeInTheDocument();
	});

	it("keeps an ordinary OpenUI body without a tile grid", () => {
		const onError = vi.fn();
		const { getByText, container } = render(
			<TensquadsRenderer stream={'root = Card("Report", null, null, ["Report body"])'} onError={onError} />,
		);
		expect(getByText("Report body")).toBeInTheDocument();
		expect(container.querySelector(".ts-stat-grid")).toBeNull();
		expect(onError).toHaveBeenCalledWith([]);
	});

	it("round trips English and Arabic OpenUI fixtures", () => {
		expect(getRegisteredComponents().map(({ name }) => name)).toContain("Card");
		for (const [locale, label, metric] of [
			["en", "Revenue", "Orders"],
			["ar", "الإيرادات", "الطلبات"],
		] as const) {
			const fixture = readFileSync(
				join(process.cwd(), "packages/ui/src/react/Card", `Card.fixture.${locale}.txt`),
				"utf8",
			);
			const onError = vi.fn();
			const { getByRole, getByText } = render(
				<TensquadsRenderer stream={fixture} locale={locale} onError={onError} />,
			);
			expect(getByRole("heading", { name: label })).toBeInTheDocument();
			expect(getByText(metric)).toBeInTheDocument();
			expect(getByText(metric).closest(".ts-stat-grid")).toBeInTheDocument();
			expect(onError).toHaveBeenCalledWith([]);
			cleanup();
		}
	});
});

describe("a chart in a card with the same title", () => {
	const line = (label: string) => `LineChart(["a"], [{label: "x", values: [1]}], null, "${label}")`;
	const bar = (label: string) => `BarChart([{label: "a", value: 1}], null, null, "${label}")`;
	const titles = (program: string) => {
		const view = render(<TensquadsRenderer stream={program} />);
		return [...view.container.querySelectorAll(".ts-card__title, .ts-titled-chart__title")].map(
			(element) => element.textContent,
		);
	};

	it.each([
		["LineChart", line],
		["BarChart", bar],
	])("shows the title of a %s one time, at any depth", (_name, chart) => {
		expect(titles(`root = Card("Sales", null, null, [${chart(" Sales ")}])`)).toEqual(["Sales"]);
		cleanup();
		expect(
			titles(`root = Card("Sales", null, null, [inner])\ninner = Card("By day", null, null, [${chart("Sales")}])`),
		).toEqual(["Sales", "By day"]);
		cleanup();
		expect(titles(`root = Card("Sales", null, null, [${chart("Orders")}])`)).toEqual(["Sales", "Orders"]);
	});

	it("keeps the accessible name of the chart", () => {
		const view = render(<TensquadsRenderer stream={`root = Card("Sales", null, null, [${line("Sales")}])`} />);
		expect(view.getByRole("slider", { name: "Sales" })).toBeTruthy();
	});

	it("hides no caption of a chart outside a card", () => {
		expect(titles(`root = ${bar("Sales")}`)).toEqual(["Sales"]);
	});
});

describe("a card inside a card", () => {
	it.each([
		["flush", { "data-variant": "default", className: "ts-card ts-card--flush" }],
		["inset", { "data-variant": "inset", className: "ts-card" }],
	])("keeps its padding inside a %s card", (_name, outer) => {
		const css = readFileSync(join(import.meta.dirname, "../../styles/card.css"), "utf8");
		// The selectors that take the padding away from a part of a card.
		const zero = [...css.matchAll(/^\s*([^{}@/]+?)\s*\{ (?:padding|padding-inline): 0; \}/gm)].map(
			(rule) => rule[1]!,
		);
		const { container } = render(
			<section {...outer}>
				<div className="ts-card__body">
					<section className="ts-card">
						<header className="ts-card__header" />
						<div className="ts-card__body" />
						<footer className="ts-card__footer" />
					</section>
				</div>
			</section>,
		);
		const inner = [...container.querySelectorAll(".ts-card .ts-card > *")];
		expect(zero.length).toBeGreaterThan(0);
		for (const part of inner) expect(zero.filter((selector) => part.matches(selector))).toEqual([]);
		const own = container.querySelector(".ts-card > .ts-card__body")!;
		expect(zero.some((selector) => own.matches(selector))).toBe(true);
	});
});
