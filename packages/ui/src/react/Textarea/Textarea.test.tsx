import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Field, FieldDescription, FieldError, FieldLabel } from "../Field/Field.js";
import { Textarea } from "./Textarea.js";

afterEach(cleanup);

describe("Textarea", () => {
	it("preserves UI SDK slot, variants, and onValueChange details", () => {
		const onValueChange = vi.fn();
		render(
			<Field name="packingNote">
				<FieldLabel>Packing note</FieldLabel>
				<Textarea variant="outline" placeholder="Add handling instructions" onValueChange={onValueChange} />
				<FieldDescription>Visible to Giza.</FieldDescription>
			</Field>,
		);
		const textarea = screen.getByRole("textbox", { name: "Packing note" });
		expect(textarea).toHaveAttribute("data-slot", "textarea");
		expect(textarea).toHaveClass("ts-textarea", "ts-textarea--outline");
		expect(textarea).toHaveAccessibleDescription("Visible to Giza.");

		fireEvent.input(textarea, { target: { value: "Wrap carefully" } });
		expect(onValueChange).toHaveBeenCalledWith("Wrap carefully", expect.objectContaining({ reason: "input-change" }));
	});

	it("reflects disabled, readOnly, and invalid states", () => {
		render(
			<>
				<Field invalid>
					<FieldLabel>Invalid note</FieldLabel>
					<Textarea defaultValue="Too long" />
					<FieldError match>Keep under 160 characters.</FieldError>
				</Field>
				<Textarea aria-label="Disabled note" defaultValue="Locked" disabled />
				<Textarea aria-label="Readonly note" defaultValue="Fixed" readOnly />
			</>,
		);
		expect(screen.getByRole("textbox", { name: "Invalid note" })).toHaveAttribute("aria-invalid", "true");
		expect(screen.getByRole("textbox", { name: "Disabled note" })).toBeDisabled();
		expect(screen.getByRole("textbox", { name: "Readonly note" })).toHaveAttribute("readonly");
	});
});
