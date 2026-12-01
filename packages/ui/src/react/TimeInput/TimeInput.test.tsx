import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Field, FieldError, FieldLabel } from "../Field/Field.js";
import { TimeInput } from "./TimeInput.js";

afterEach(cleanup);

describe("TimeInput", () => {
	it("steps segments with keyboard arrows and keeps digits LTR inside RTL", () => {
		const onValueChange = vi.fn();
		const { container } = render(
			<div dir="rtl">
				<Field name="cutoff">
					<FieldLabel>آخر موعد للشحن</FieldLabel>
					<TimeInput defaultValue="17:30" hourCycle={24} locale="en-US" onValueChange={onValueChange} />
				</Field>
			</div>,
		);
		expect(container.querySelector(".ts-time-input__segments")).toHaveAttribute("dir", "ltr");
		const segments = screen.getAllByRole("spinbutton");
		expect(segments.length).toBeGreaterThanOrEqual(2);

		fireEvent.keyDown(segments[0]!, { key: "ArrowUp" });
		expect(onValueChange).toHaveBeenCalledWith("18:30", expect.objectContaining({ reason: "step-key" }));
	});

	it("marks out-of-range values invalid and supports disabled state", () => {
		const { container } = render(
			<>
				<Field invalid>
					<FieldLabel>Late cutoff</FieldLabel>
					<TimeInput defaultValue="23:45" max="22:00" hourCycle={24} />
					<FieldError match>Cutoff must be before 22:00.</FieldError>
				</Field>
				<Field disabled>
					<FieldLabel>Disabled cutoff</FieldLabel>
					<TimeInput defaultValue="17:00" hourCycle={24} />
				</Field>
			</>,
		);
		const roots = container.querySelectorAll('[data-slot="time-input"]');
		expect(roots[0]).toHaveAttribute("data-invalid");
		expect(roots[1]).toHaveAttribute("data-disabled");
	});
});
