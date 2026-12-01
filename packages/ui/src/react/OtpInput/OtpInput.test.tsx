import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Field, FieldError, FieldLabel } from "../Field/Field.js";
import { OtpInput, OtpInputGroup, OtpInputSeparator, OtpInputSlot } from "./OtpInput.js";

afterEach(cleanup);

describe("OtpInput", () => {
	it("fills slots in order, fires onValueCommit when full, and stays LTR inside RTL", () => {
		const onValueChange = vi.fn();
		const onValueCommit = vi.fn();
		const { container } = render(
			<div dir="rtl">
				<Field name="code">
					<FieldLabel>رمز التحقق</FieldLabel>
					<OtpInput maxLength={6} onValueChange={onValueChange} onValueCommit={onValueCommit}>
						<OtpInputGroup>
							<OtpInputSlot index={0} />
							<OtpInputSlot index={1} />
							<OtpInputSlot index={2} />
						</OtpInputGroup>
						<OtpInputSeparator />
						<OtpInputGroup>
							<OtpInputSlot index={3} />
							<OtpInputSlot index={4} />
							<OtpInputSlot index={5} />
						</OtpInputGroup>
					</OtpInput>
				</Field>
			</div>,
		);
		const root = container.querySelector('[data-slot="otp-input"]');
		expect(root).toHaveAttribute("dir", "ltr");

		const input = screen.getByRole("textbox", { name: "رمز التحقق" });
		fireEvent.input(input, { target: { value: "482910" } });
		expect(onValueChange).toHaveBeenCalledWith("482910", expect.objectContaining({ reason: "input-change" }));
		expect(onValueCommit).toHaveBeenCalledWith("482910", expect.objectContaining({ reason: "input-change" }));
		const slots = container.querySelectorAll('[data-slot="otp-input-slot"]');
		expect(Array.from(slots).map((slot) => slot.textContent)).toEqual(["4", "8", "2", "9", "1", "0"]);
	});

	it("reflects disabled and invalid states", () => {
		render(
			<>
				<Field invalid>
					<FieldLabel>Expired code</FieldLabel>
					<OtpInput maxLength={4} defaultValue="4829">
						<OtpInputGroup>
							<OtpInputSlot index={0} />
							<OtpInputSlot index={1} />
							<OtpInputSlot index={2} />
							<OtpInputSlot index={3} />
						</OtpInputGroup>
					</OtpInput>
					<FieldError match>Code expired.</FieldError>
				</Field>
				<OtpInput aria-label="Disabled code" maxLength={4} defaultValue="1234" disabled>
					<OtpInputGroup>
						<OtpInputSlot index={0} />
						<OtpInputSlot index={1} />
						<OtpInputSlot index={2} />
						<OtpInputSlot index={3} />
					</OtpInputGroup>
				</OtpInput>
			</>,
		);
		expect(screen.getByRole("textbox", { name: "Expired code" })).toHaveAttribute("aria-invalid", "true");
		expect(screen.getByRole("textbox", { name: "Disabled code" })).toBeDisabled();
	});
});
