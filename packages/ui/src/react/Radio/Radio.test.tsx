import { readFileSync } from "node:fs";
import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TensquadsRenderer } from "../../openui/TensquadsRenderer.js";
import { Radio, RadioGroup, RadioIndicator } from "./Radio.js";

Object.defineProperty(Element.prototype, "getAnimations", { configurable: true, value: () => [] });

afterEach(cleanup);

describe("Radio", () => {
	it("wraps SDK slots, selection callbacks, and keyboard arrow navigation", () => {
		const onValueChange = vi.fn();
		const { getByRole } = render(
			<RadioGroup aria-label="Fulfillment channel" defaultValue="courier" onValueChange={onValueChange}>
				<label className="ts-radio-option" htmlFor="radio-courier">
					<Radio id="radio-courier" value="courier">
						<RadioIndicator />
					</Radio>
					<span>Courier</span>
				</label>
				<label className="ts-radio-option" htmlFor="radio-carrier">
					<Radio id="radio-carrier" value="carrier">
						<RadioIndicator />
					</Radio>
					<span>Carrier</span>
				</label>
				<label className="ts-radio-option" htmlFor="radio-express">
					<Radio id="radio-express" value="express" disabled>
						<RadioIndicator />
					</Radio>
					<span>Express</span>
				</label>
			</RadioGroup>,
		);
		const group = getByRole("radiogroup", { name: "Fulfillment channel" });
		const courier = getByRole("radio", { name: "Courier" });
		const carrier = getByRole("radio", { name: "Carrier" });
		const express = getByRole("radio", { name: "Express" });

		expect(group).toHaveAttribute("data-slot", "radio-group");
		expect(courier).toHaveAttribute("data-slot", "radio");
		expect(courier).toHaveAttribute("aria-checked", "true");
		expect(courier.querySelector('[data-slot="radio-indicator"]')).toBeInTheDocument();
		expect(express).toHaveAttribute("data-disabled");

		courier.focus();
		fireEvent.keyDown(courier, { key: "ArrowDown" });
		expect(onValueChange).toHaveBeenCalledWith("carrier", expect.objectContaining({ reason: "list-navigation" }));
		expect(carrier).toHaveAttribute("aria-checked", "true");
	});

	it("supports render prop and OpenUI fixtures in both locales", () => {
		const { getByRole, unmount } = render(
			<RadioGroup aria-label="Channel" defaultValue="a">
				<Radio value="a" aria-label="Option A" render={<div />}>
					<RadioIndicator />
				</Radio>
			</RadioGroup>,
		);
		expect(getByRole("radio", { name: "Option A" }).tagName).toBe("DIV");
		unmount();

		for (const locale of ["en", "ar"] as const) {
			const stream = readFileSync(`packages/ui/src/react/Radio/Radio.fixture.${locale}.txt`, "utf8");
			const view = render(<TensquadsRenderer stream={stream} locale={locale} />);
			expect(view.getByRole("radiogroup")).toBeInTheDocument();
			expect(view.getAllByRole("radio")).toHaveLength(3);
			view.unmount();
		}
	});
});
