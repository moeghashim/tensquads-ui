import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Field, FieldError, FieldLabel } from "../Field/Field.js";
import {
	NumberInput,
	NumberInputControl,
	NumberInputDecrement,
	NumberInputGroup,
	NumberInputIncrement,
} from "./NumberInput.js";

afterEach(cleanup);

describe("NumberInput", () => {
	it("steps with buttons and keyboard arrows and reports details", () => {
		const onValueChange = vi.fn();
		render(
			<Field name="cap">
				<FieldLabel>Daily cap</FieldLabel>
				<NumberInput defaultValue={500} min={50} max={5000} step={50} onValueChange={onValueChange}>
					<NumberInputGroup>
						<NumberInputControl />
						<NumberInputDecrement aria-label="Decrease" />
						<NumberInputIncrement aria-label="Increase" />
					</NumberInputGroup>
				</NumberInput>
			</Field>,
		);
		const input = screen.getByRole("textbox", { name: "Daily cap" });
		expect(input).toHaveAttribute("data-slot", "number-input-control");

		fireEvent.keyDown(input, { key: "ArrowUp" });
		expect(onValueChange).toHaveBeenCalledWith(550, expect.objectContaining({ reason: "step-key" }));

		fireEvent.keyDown(input, { key: "ArrowDown" });
		expect(onValueChange).toHaveBeenLastCalledWith(500, expect.objectContaining({ reason: "step-key" }));

		fireEvent.click(screen.getByRole("button", { name: "Increase" }));
		expect(onValueChange).toHaveBeenLastCalledWith(550, expect.objectContaining({ reason: "increment-press" }));
	});

	it("disables steppers at bounds and reflects disabled and invalid states", () => {
		render(
			<>
				<Field invalid>
					<FieldLabel>Invalid cap</FieldLabel>
					<NumberInput defaultValue={50} min={50} max={5000}>
						<NumberInputGroup>
							<NumberInputControl />
							<NumberInputDecrement aria-label="Decrease invalid" />
							<NumberInputIncrement aria-label="Increase invalid" />
						</NumberInputGroup>
					</NumberInput>
					<FieldError match>Out of range.</FieldError>
				</Field>
				<Field disabled>
					<FieldLabel>Disabled cap</FieldLabel>
					<NumberInput defaultValue={500}>
						<NumberInputGroup>
							<NumberInputControl />
							<NumberInputDecrement aria-label="Decrease disabled" />
							<NumberInputIncrement aria-label="Increase disabled" />
						</NumberInputGroup>
					</NumberInput>
				</Field>
			</>,
		);
		expect(screen.getByRole("button", { name: "Decrease invalid" })).toBeDisabled();
		expect(screen.getByRole("textbox", { name: "Invalid cap" })).toHaveAttribute("aria-invalid", "true");
		expect(screen.getByRole("textbox", { name: "Disabled cap" })).toBeDisabled();
		expect(screen.getByRole("button", { name: "Increase disabled" })).toBeDisabled();
	});
});
