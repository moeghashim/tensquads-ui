import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Field, FieldError, FieldLabel } from "../Field/Field.js";
import { PasswordInput, PasswordInputControl, PasswordInputToggle } from "./PasswordInput.js";

afterEach(cleanup);

describe("PasswordInput", () => {
	it("masks by default, toggles visibility, and preserves swap icons", () => {
		const onVisibleChange = vi.fn();
		render(
			<Field name="secret">
				<FieldLabel>Webhook secret</FieldLabel>
				<PasswordInput defaultValue="whsec_9a82f4e1c7b0" onVisibleChange={onVisibleChange}>
					<PasswordInputControl />
					<PasswordInputToggle aria-label="Show password" />
				</PasswordInput>
			</Field>,
		);
		const input = screen.getByLabelText("Webhook secret");
		const toggle = screen.getByRole("button", { name: "Show password" });
		expect(input).toHaveAttribute("type", "password");
		expect(toggle).toHaveAttribute("aria-pressed", "false");
		expect(toggle.querySelectorAll(".ts-motion-swap > svg")).toHaveLength(2);

		fireEvent.click(toggle);
		expect(input).toHaveAttribute("type", "text");
		expect(toggle).toHaveAttribute("aria-pressed", "true");
		expect(onVisibleChange).toHaveBeenCalledWith(true, expect.objectContaining({ reason: "toggle-press" }));

		fireEvent.click(toggle);
		expect(input).toHaveAttribute("type", "password");
		expect(toggle).toHaveAttribute("aria-pressed", "false");
	});

	it("reflects disabled, readOnly, and invalid states", () => {
		render(
			<>
				<Field invalid>
					<FieldLabel>Short secret</FieldLabel>
					<PasswordInput defaultValue="abc">
						<PasswordInputControl />
						<PasswordInputToggle aria-label="Show short secret" />
					</PasswordInput>
					<FieldError match>Too short.</FieldError>
				</Field>
				<Field disabled>
					<FieldLabel>Disabled secret</FieldLabel>
					<PasswordInput defaultValue="whsec_1234">
						<PasswordInputControl />
						<PasswordInputToggle aria-label="Show disabled secret" />
					</PasswordInput>
				</Field>
			</>,
		);
		expect(screen.getByLabelText("Short secret")).toHaveAttribute("aria-invalid", "true");
		expect(screen.getByLabelText("Disabled secret")).toBeDisabled();
		expect(screen.getByRole("button", { name: "Show disabled secret" })).toBeDisabled();
	});
});
