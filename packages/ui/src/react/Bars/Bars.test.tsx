import { readFileSync } from "node:fs";
import { join } from "node:path";
import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { getRegisteredComponents, TensquadsRenderer } from "../../openui/index.js";
import { Bars } from "./Bars.js";

afterEach(cleanup);

describe("Bars", () => {
	it("scales progress rows and shows the caption without a legend by default", () => {
		const { getByText, container } = render(
			<Bars
				style="progress"
				caption="Average of 7.3 squads per company"
				rows={[
					{ label: "Growth", value: 4, display: "4 companies, 27 squads", tone: "info" },
					{ label: "Starter", value: 2, display: "2 companies, 5 squads" },
				]}
			/>,
		);
		expect(getByText("Average of 7.3 squads per company")).toBeInTheDocument();
		expect(container.querySelector(".ts-bars__fill")).toHaveStyle({ inlineSize: "100%" });
		expect(container.querySelector(".ts-bars__fill--info")).toBeInTheDocument();
		expect(container.querySelector('[data-slot="bars-legend"]')).toBeNull();
		expect(container.querySelector('[data-slot="bars-target"]')).toBeNull();
	});

	it.each(["ranked", "progress"] as const)("scales fractional values to the maximum in %s style", (style) => {
		const { container, rerender } = render(
			<Bars
				style={style}
				rows={[
					{ label: "Fast", value: 0.25, display: "0.25 s" },
					{ label: "Slow", value: 0.5, display: "0.5 s" },
				]}
			/>,
		);
		const fills = container.querySelectorAll(".ts-bars__fill");
		expect(fills[0]).toHaveStyle({ inlineSize: "100%" });
		expect(fills[1]).toHaveStyle({ inlineSize: "50%" });
		rerender(<Bars style={style} rows={[{ label: "Zero", value: 0, display: "0 s" }]} />);
		expect(container.querySelector(".ts-bars__fill")).toHaveStyle({ inlineSize: "0%" });
		rerender(<Bars style={style} rows={[]} />);
		expect(container.querySelectorAll(".ts-bars__fill")).toHaveLength(0);
	});

	it("shows bar label and value in a tooltip on keyboard focus", () => {
		const { getByRole, getByText } = render(<Bars rows={[{ label: "Orders", value: 58, display: "58 tasks" }]} />);
		fireEvent.focus(getByRole("button", { name: "Orders: 58 tasks" }));
		expect(getByText("Orders: 58 tasks")).toBeInTheDocument();
	});

	it("keeps a highlighted row in its ranked sorted place with a text label and legend", () => {
		const { container, getByRole } = render(
			<Bars
				rows={[
					{ label: "Stack & Bun", value: 31, display: "SAR 31" },
					{ label: "Your plan", value: 34, display: "SAR 34", highlight: true },
					{ label: "Copper Grill", value: 44, display: "SAR 44" },
				]}
			/>,
		);
		const items = Array.from(container.querySelectorAll(".ts-bars__row"));
		expect(items).toHaveLength(3);
		expect(items[0]).not.toHaveAttribute("data-highlight");
		expect(items[1]).toHaveAttribute("data-highlight", "true");
		expect(items[2]).not.toHaveAttribute("data-highlight");
		expect(container.querySelector('[data-slot="bars-highlight-label"]')).toHaveTextContent("You");
		expect(getByRole("button", { name: "Your plan (You): SAR 34" })).toBeInTheDocument();
		expect(container.querySelector(".ts-bars__fill--highlight")).toBeInTheDocument();
		expect(container.querySelector('[data-slot="bars-legend"]')).toHaveTextContent("You");
	});

	it("reads Arabic page locale for the default highlight label and supports highlightLabel override", () => {
		const { container, rerender } = render(
			<div lang="ar" dir="rtl">
				<Bars rows={[{ label: "خطتك", value: 34, display: "٣٤ ر.س.", highlight: true }]} />
			</div>,
		);
		expect(container.querySelector('[data-slot="bars-highlight-label"]')).toHaveTextContent("أنت");
		expect(container.querySelector('[data-slot="bars-legend"]')).toHaveTextContent("أنت");

		rerender(
			<div lang="ar" dir="rtl">
				<Bars highlightLabel="علامتك" rows={[{ label: "خطتك", value: 34, display: "٣٤ ر.س.", highlight: true }]} />
			</div>,
		);
		expect(container.querySelector('[data-slot="bars-highlight-label"]')).toHaveTextContent("علامتك");
	});

	it("draws target markers across tracks and lists target in the legend", () => {
		const { container } = render(
			<Bars
				rows={[
					{ label: "Copper Grill", value: 40, display: "SAR 40" },
					{ label: "Stack & Bun", value: 20, display: "SAR 20" },
				]}
				target={{ value: 30, label: "Target spot" }}
			/>,
		);
		const markers = container.querySelectorAll('[data-slot="bars-target"]');
		expect(markers).toHaveLength(2);
		expect((markers[0] as HTMLElement).style.getPropertyValue("--ts-bars-target")).toBe("75%");
		expect(container.querySelector('[data-slot="bars-legend"]')).toHaveTextContent("Target spot");
	});

	it.each(["en", "ar"] as const)("renders null OpenUI placeholders with inherited %s locale", (locale) => {
		const onError = vi.fn();
		const stream =
			'root = Bars([{label: "Orders", value: 1, display: "1", highlight: true}], null, null, null, null, null)';
		const { getByRole, container } = render(<TensquadsRenderer stream={stream} locale={locale} onError={onError} />);
		// No badge without a highlightLabel in the stream.
		expect(getByRole("button", { name: "Orders: 1" })).toBeInTheDocument();
		expect(container.querySelector('[data-slot="bars-highlight-label"]')).toBeNull();
		expect(container.querySelector('[data-slot="bars-target"]')).toBeNull();
		expect(onError).toHaveBeenCalledWith([]);
	});

	it("round trips both locale fixtures and supports highlight and target in OpenUI", () => {
		expect(getRegisteredComponents().map(({ name }) => name)).toContain("Bars");
		for (const locale of ["en", "ar"] as const) {
			const fixture = readFileSync(
				join(process.cwd(), "packages/ui/src/react/Bars", `Bars.fixture.${locale}.txt`),
				"utf8",
			);
			const onError = vi.fn();
			const { getByText } = render(<TensquadsRenderer stream={fixture} locale={locale} onError={onError} />);
			expect(getByText(locale === "en" ? "Companies by plan" : "الشركات حسب الخطة")).toBeInTheDocument();
			expect(onError).toHaveBeenCalledWith([]);
			cleanup();
		}

		const onError = vi.fn();
		const stream =
			'root = Bars([{label: "Copper Grill", value: 44, display: "SAR 44"}, {label: "Your plan", value: 34, display: "SAR 34", highlight: true}], "ranked", null, {value: 34, label: "Target price"}, "You", "en")';
		const { container } = render(<TensquadsRenderer stream={stream} locale="en" onError={onError} />);
		expect(onError).toHaveBeenCalledWith([]);
		expect(container.querySelector('[data-slot="bars-target"]')).toBeInTheDocument();
		expect(container.querySelector('[data-slot="bars-legend"]')).toHaveTextContent("Target price");
	});
});
