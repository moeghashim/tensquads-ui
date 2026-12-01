import { readFileSync } from "node:fs";
import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TensquadsRenderer } from "../../openui/TensquadsRenderer.js";
import { Checkbox, CheckboxGroup, CheckboxIndicator } from "./Checkbox.js";

Object.defineProperty(Element.prototype, "getAnimations", { configurable: true, value: () => [] });

afterEach(cleanup);

describe("Checkbox", () => {
	it("wraps SDK slots, checked and indeterminate states, and callbacks", () => {
		const onCheckedChange = vi.fn();
		const { getByRole } = render(
			<label className="ts-checkbox-field" htmlFor="orders-check">
				<Checkbox id="orders-check" defaultChecked="indeterminate" name="orders" onCheckedChange={onCheckedChange}>
					<CheckboxIndicator />
				</Checkbox>
				<span>Order statuses</span>
			</label>,
		);
		const control = getByRole("checkbox", { name: "Order statuses" });
		expect(control).toHaveAttribute("data-slot", "checkbox");
		expect(control).toHaveAttribute("aria-checked", "mixed");
		expect(control).toHaveAttribute("data-indeterminate");
		expect(control.querySelector('[data-slot="checkbox-indicator"]')).toBeInTheDocument();
		fireEvent.click(control);
		expect(onCheckedChange).toHaveBeenCalledWith(true, expect.objectContaining({ reason: "press" }));
		expect(control).toHaveAttribute("aria-checked", "true");
	});

	it("supports group selection, disabled state, and render prop", () => {
		const onValueChange = vi.fn();
		const { getByRole } = render(
			<CheckboxGroup aria-label="Statuses" defaultValue={["paid"]} onValueChange={onValueChange}>
				<label className="ts-checkbox-field" htmlFor="paid-check">
					<Checkbox id="paid-check" value="paid" aria-label="Paid" render={<div />}>
						<CheckboxIndicator />
					</Checkbox>
					<span>Paid</span>
				</label>
				<label className="ts-checkbox-field" htmlFor="pending-check">
					<Checkbox id="pending-check" value="pending" disabled>
						<CheckboxIndicator />
					</Checkbox>
					<span>Pending</span>
				</label>
			</CheckboxGroup>,
		);
		const paid = getByRole("checkbox", { name: "Paid" });
		const pending = getByRole("checkbox", { name: "Pending" });
		expect(paid.tagName).toBe("DIV");
		expect(paid).toHaveAttribute("aria-checked", "true");
		expect(pending).toHaveAttribute("data-disabled");
		fireEvent.click(pending);
		expect(onValueChange).not.toHaveBeenCalled();
		fireEvent.click(paid);
		expect(onValueChange).toHaveBeenCalledWith([], expect.objectContaining({ reason: "item-press" }));
	});

	it("toggles with Space and renders OpenUI fixtures in both locales", () => {
		const { getByRole, unmount } = render(
			<Checkbox aria-label="Auto-assign" render={<div />}>
				<CheckboxIndicator />
			</Checkbox>,
		);
		const control = getByRole("checkbox");
		control.focus();
		expect(control).toHaveFocus();
		fireEvent.keyDown(control, { key: " " });
		fireEvent.keyUp(control, { key: " " });
		expect(control).toHaveAttribute("aria-checked", "true");
		unmount();

		for (const locale of ["en", "ar"] as const) {
			const stream = readFileSync(`packages/ui/src/react/Checkbox/Checkbox.fixture.${locale}.txt`, "utf8");
			const view = render(<TensquadsRenderer stream={stream} locale={locale} />);
			const streamed = view.getByRole("checkbox");
			expect(streamed).toHaveAttribute("aria-checked", "true");
			view.unmount();
		}
	});
});
