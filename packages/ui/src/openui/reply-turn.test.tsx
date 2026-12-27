import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { inTimeOrder } from "../react/BarChart/time-order.js";
import { TensquadsRenderer } from "./TensquadsRenderer.js";

afterEach(cleanup);

const form = (fields: string) => `root = Form("Delivery", [${fields}], "Save", {type: "Save"})`;

async function submit(onAction: ReturnType<typeof vi.fn>) {
	const button = screen.getByRole("button", { name: "Save" });
	await waitFor(() => expect(button).toBeEnabled());
	fireEvent.click(button);
	return onAction.mock.calls.at(-1)?.[0].formState.Delivery;
}

describe("a submitted form", () => {
	it.each([true, false])("holds only the fields that the finished form shows, streaming flag %s", async (streams) => {
		const onAction = vi.fn();
		const view = (stream: string, isStreaming: boolean) => (
			<TensquadsRenderer stream={stream} onAction={onAction} {...(streams ? { isStreaming } : {})} />
		);
		const { rerender } = render(view(form('Input("Are", null, "1")'), true));
		rerender(view(form('Input("Area", null, "1")'), true));
		rerender(view(form('Input("Area", null, "1"), Input("Fee", null, "2")'), false));
		expect(Object.keys(await submit(onAction))).toEqual(["Area", "Fee"]);
	});

	it("treats empty text for an optional argument as absent", () => {
		const onError = vi.fn();
		render(<TensquadsRenderer stream={form('Input("Note", "", "", "")')} onError={onError} />);
		expect(screen.getByRole("textbox", { name: "Note" })).not.toHaveAttribute("placeholder");
	});

	it.each([
		["en", "Name"],
		["ar", "الاسم"],
	] as const)("shows a visible label for a control outside a form in %s", (locale, label) => {
		render(<TensquadsRenderer stream={`root = Input("${label}")`} locale={locale} />);
		expect(screen.getByText(label, { selector: "label" })).toBeVisible();
		expect(screen.getByRole("textbox", { name: label })).not.toHaveAttribute("aria-label");
	});
});

describe("the turn after an approval", () => {
	it.each([
		["en", "Approve", "Refund SAR 142 for order 1042"],
		["ar", "موافقة", "استرداد ١٤٢ ر.س للطلب ١٠٤٢"],
	] as const)("names the subject in %s", (locale, button, subject) => {
		const onAction = vi.fn();
		render(
			<TensquadsRenderer
				stream={`root = ApprovalCard("a1", "${subject}", "Arrived cold.", "sha256:1")`}
				locale={locale}
				onAction={onAction}
			/>,
		);
		fireEvent.click(screen.getByRole("button", { name: button }));
		expect(onAction.mock.calls[0]?.[0].humanFriendlyMessage).toBe(`${button}: ${subject}`);
	});
});

describe("the bars of a reply", () => {
	const points = (labels: string[]) => JSON.stringify(labels.map((label, value) => ({ label, value: value + 1 })));
	const strong = (stream: string) => {
		const { container, unmount } = render(<TensquadsRenderer stream={stream} />);
		const result = Array.from(container.querySelectorAll(".ts-bar-chart__column"), (column) =>
			Boolean(column.querySelector(".ts-bar-chart__segment--strong")),
		);
		unmount();
		return result;
	};

	it.each([
		["a number", "0", [true, false, false]],
		["a label", '"Tue"', [false, true, false]],
		["a pair", "[1, 2]", [false, true, true]],
		["nothing over days in order", "null", [false, false, true]],
	])("highlights by %s", (_, highlight, expected) => {
		expect(strong(`root = BarChart(${points(["Mon", "Tue", "Wed"])}, [], ${highlight})`)).toEqual(expected);
	});

	it("highlights no bar by default when the times are not in order", () => {
		expect(strong(`root = BarChart(${points(["20-23", "17-20", "12-14"])})`)).toEqual([false, false, false]);
	});

	it("reads the order of days, months, dates, hours and years", () => {
		expect(inTimeOrder(["Sat", "Sun", "Mon"])).toBe(true);
		expect(inTimeOrder(["الخميس", "الأربعاء"])).toBe(false);
		expect(inTimeOrder(["Nov", "Dec", "Jan"])).toBe(true);
		expect(inTimeOrder(["3 Dec", "11 Dec"])).toBe(true);
		expect(inTimeOrder(["١٢-١٤", "١٤-١٧"])).toBe(true);
		expect(inTimeOrder(["2026", "2025"])).toBe(false);
		expect(inTimeOrder(["Smash", "Fries"])).toBeUndefined();
	});
});

describe("the cards of a reply", () => {
	it("gives the children of a stat-grid group that are not tiles a row of their own", () => {
		const { container } = render(
			<TensquadsRenderer
				stream={
					'root = Card("Week", null, null, [StatTile("Sales", "1"), Badge("New"), Card("Inner", null, null, [])], null, false, "default", "stat-grid")'
				}
			/>,
		);
		const rows = Array.from(container.querySelectorAll(".ts-stat-grid > *"), (row) => [
			row.classList.contains("ts-card__row"),
			row.hasAttribute("data-surface"),
		]);
		expect(rows).toEqual([
			[false, false],
			[true, true],
			[true, false],
		]);
	});
});
