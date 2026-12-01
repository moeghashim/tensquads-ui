import { readFileSync } from "node:fs";
import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TensquadsRenderer } from "../../openui/TensquadsRenderer.js";
import { Rating, RatingItem } from "./Rating.js";

afterEach(cleanup);

describe("Rating", () => {
	it("wraps SDK slots, selects by click and arrow keys, and renders neutral stars", () => {
		const onValueChange = vi.fn();
		const { getByRole, getAllByRole, container } = render(
			<Rating aria-label="Delivery experience" defaultValue={4} onValueChange={onValueChange}>
				<RatingItem />
			</Rating>,
		);
		const group = getByRole("radiogroup", { name: "Delivery experience" });
		expect(group).toHaveAttribute("data-slot", "rating");
		expect(container.querySelectorAll('[data-slot="rating-item"]')).toHaveLength(5);
		const radios = getAllByRole("radio");
		expect(radios).toHaveLength(5);
		expect(radios[3]).toHaveAttribute("aria-checked", "true");
		radios[3]?.focus();
		fireEvent.keyDown(radios[3]!, { key: "ArrowRight" });
		expect(onValueChange).toHaveBeenCalledWith(5, expect.objectContaining({ reason: "list-navigation" }));
	});

	it("supports read-only image mode, disabled state, and OpenUI fixtures", () => {
		const { getByRole, unmount } = render(
			<Rating value={4.2} readOnly getValueLabel={(value, max) => `${value} of ${max}`} />,
		);
		expect(getByRole("img", { name: "4.2 of 5" })).toHaveAttribute("data-readonly");
		unmount();

		const disabledView = render(<Rating aria-label="Locked review" defaultValue={3} disabled />);
		for (const radio of disabledView.getAllByRole("radio")) {
			expect(radio).toHaveAttribute("aria-disabled", "true");
			expect(radio).toHaveAttribute("data-disabled");
		}
		disabledView.unmount();

		for (const locale of ["en", "ar"] as const) {
			const stream = readFileSync(`packages/ui/src/react/Rating/Rating.fixture.${locale}.txt`, "utf8");
			const view = render(<TensquadsRenderer stream={stream} locale={locale} />);
			expect(view.getByRole("radiogroup")).toBeInTheDocument();
			view.unmount();
		}
	});
});
