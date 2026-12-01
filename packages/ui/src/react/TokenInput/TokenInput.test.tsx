import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Field, FieldError, FieldLabel } from "../Field/Field.js";
import {
	TokenInput,
	TokenInputEditor,
	TokenInputToken,
	TokenInputTokenRemove,
	type TokenInputValue,
} from "./TokenInput.js";

afterEach(cleanup);

const initialZones: TokenInputValue = [
	{ type: "tag", value: "riyadh", label: "Riyadh" },
	{ type: "tag", value: "jeddah", label: "Jeddah" },
];

describe("TokenInput", () => {
	it("renders tokens with remove buttons and removes on click", () => {
		const onValueChange = vi.fn();
		const { container } = render(
			<Field name="zones">
				<FieldLabel>Allowed shipping zones</FieldLabel>
				<TokenInput
					defaultValue={initialZones}
					onValueChange={onValueChange}
					renderToken={(token) => (
						<TokenInputToken>
							{token.label}
							<TokenInputTokenRemove />
						</TokenInputToken>
					)}
				>
					<TokenInputEditor placeholder="Add a zone" />
				</TokenInput>
			</Field>,
		);
		expect(screen.getByText("Riyadh")).toBeInTheDocument();
		expect(screen.getByText("Jeddah")).toBeInTheDocument();
		const removeButtons = container.querySelectorAll('[data-slot="token-input-token-remove"]');
		expect(removeButtons).toHaveLength(2);

		fireEvent.click(removeButtons[0]!);
		expect(onValueChange).toHaveBeenCalledWith(
			expect.arrayContaining([expect.objectContaining({ value: "jeddah" })]),
			expect.objectContaining({ removed: [expect.objectContaining({ value: "riyadh" })] }),
		);
	});

	it("reflects disabled and invalid states", () => {
		const { container } = render(
			<>
				<Field invalid>
					<FieldLabel>Invalid zones</FieldLabel>
					<TokenInput defaultValue={[]}>
						<TokenInputEditor placeholder="Add a zone" />
					</TokenInput>
					<FieldError match>Add at least one zone.</FieldError>
				</Field>
				<Field disabled>
					<FieldLabel>Disabled zones</FieldLabel>
					<TokenInput defaultValue={initialZones}>
						<TokenInputEditor />
					</TokenInput>
				</Field>
			</>,
		);
		const editors = container.querySelectorAll('[data-slot="token-input-editor"]');
		expect(editors[0]).toHaveAttribute("aria-invalid", "true");
		expect(editors[1]).toHaveAttribute("data-disabled");
	});
});
