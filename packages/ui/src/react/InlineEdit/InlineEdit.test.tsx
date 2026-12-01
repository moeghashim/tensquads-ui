import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { InlineEdit } from "./InlineEdit.js";

afterEach(() => cleanup());

describe("InlineEdit", () => {
	it("opens editor on click, commits on Enter, and returns focus to the trigger", () => {
		const onValueChange = vi.fn();
		const { getByRole } = render(
			<InlineEdit label="Packing note" defaultValue="Wrap mugs individually" onValueChange={onValueChange} />,
		);

		const trigger = getByRole("button", { name: "Packing note: Wrap mugs individually" });
		fireEvent.click(trigger);

		const input = getByRole("textbox", { name: "Packing note" }) as HTMLInputElement;
		expect(input).toHaveFocus();
		fireEvent.input(input, { target: { value: "Include gift receipt" } });
		fireEvent.keyDown(input, { key: "Enter" });

		expect(onValueChange).toHaveBeenCalledWith("Include gift receipt");
		const updatedTrigger = getByRole("button", { name: "Packing note: Include gift receipt" });
		expect(updatedTrigger).toHaveFocus();
	});

	it.each([{ defaultEditing: true }, { editing: true }])("focuses an initially open editor: %o", (props) => {
		const { getByRole } = render(<InlineEdit label="Note" defaultValue="Initial" {...props} />);
		expect(getByRole("textbox", { name: "Note" })).toHaveValue("Initial");
		expect(getByRole("textbox", { name: "Note" })).toHaveFocus();
	});

	it.each(["en", "ar"] as const)("initializes each host-controlled entry in %s", (locale) => {
		const onValueChange = vi.fn();
		const { getByRole, rerender } = render(
			<InlineEdit label="Note" value="A" editing={false} locale={locale} onValueChange={onValueChange} />,
		);
		rerender(<InlineEdit label="Note" value="B" editing locale={locale} onValueChange={onValueChange} />);
		const input = getByRole("textbox", { name: "Note" });
		expect(input).toHaveValue("B");
		expect(input).toHaveFocus();
		fireEvent.keyDown(input, { key: "Enter" });
		expect(onValueChange).toHaveBeenLastCalledWith("B");

		rerender(<InlineEdit label="Note" value="B" editing={false} locale={locale} />);
		rerender(<InlineEdit label="Note" value="C" editing locale={locale} />);
		const reopenedInput = getByRole("textbox", { name: "Note" });
		expect(reopenedInput).toHaveValue("C");
		expect(reopenedInput).toHaveFocus();
		fireEvent.input(reopenedInput, { target: { value: "Draft" } });
		rerender(<InlineEdit label="Note" value="D" editing locale={locale} />);
		expect(reopenedInput).toHaveValue("Draft");
	});

	it("initializes and clears validation when a disabled editor is re-enabled", () => {
		const validate = () => "Invalid";
		const { getByRole, queryByRole, rerender } = render(
			<InlineEdit label="Note" value="A" editing validate={validate} />,
		);
		fireEvent.keyDown(getByRole("textbox"), { key: "Enter" });
		expect(getByRole("alert")).toHaveTextContent("Invalid");
		rerender(<InlineEdit label="Note" value="A" editing disabled validate={validate} />);
		rerender(<InlineEdit label="Note" value="B" editing validate={validate} />);
		expect(getByRole("textbox")).toHaveValue("B");
		expect(getByRole("textbox")).toHaveFocus();
		expect(queryByRole("alert")).toBeNull();
	});

	it.each([
		{ key: "Enter", isComposing: true },
		{ key: "Escape", isComposing: true },
		{ key: "Enter", keyCode: 229 },
		{ key: "Escape", keyCode: 229 },
	])("ignores composing shortcut %o", (keyboardEvent) => {
		const onValueChange = vi.fn();
		const onCancel = vi.fn();
		const { getByRole } = render(
			<InlineEdit
				label="Note"
				defaultValue="Initial"
				defaultEditing
				onValueChange={onValueChange}
				onCancel={onCancel}
			/>,
		);
		const input = getByRole("textbox", { name: "Note" });
		fireEvent.input(input, { target: { value: "Composed" } });
		expect(fireEvent.keyDown(input, keyboardEvent)).toBe(true);
		expect(getByRole("textbox", { name: "Note" })).toBe(input);
		expect(input).toHaveValue("Composed");
		expect(onValueChange).not.toHaveBeenCalled();
		expect(onCancel).not.toHaveBeenCalled();

		fireEvent.keyDown(input, { key: keyboardEvent.key });
		if (keyboardEvent.key === "Enter") {
			expect(onValueChange).toHaveBeenCalledWith("Composed");
			expect(onCancel).not.toHaveBeenCalled();
		} else {
			expect(onCancel).toHaveBeenCalledTimes(1);
			expect(onValueChange).not.toHaveBeenCalled();
		}
	});

	it("discards draft on Escape without committing", () => {
		const onValueChange = vi.fn();
		const onCancel = vi.fn();
		const { getByRole } = render(
			<InlineEdit
				label="Delivery note"
				defaultValue="Deliver after 17:00"
				onValueChange={onValueChange}
				onCancel={onCancel}
			/>,
		);

		fireEvent.click(getByRole("button", { name: "Delivery note: Deliver after 17:00" }));
		const input = getByRole("textbox", { name: "Delivery note" });
		fireEvent.input(input, { target: { value: "Changed" } });
		fireEvent.keyDown(input, { key: "Escape" });

		expect(onValueChange).not.toHaveBeenCalled();
		expect(onCancel).toHaveBeenCalledTimes(1);
		expect(getByRole("button", { name: "Delivery note: Deliver after 17:00" })).toHaveFocus();
	});

	it("blocks invalid commit and shows validation error with aria-invalid", () => {
		const onValueChange = vi.fn();
		const { getByRole } = render(
			<InlineEdit
				label="Delivery note"
				defaultValue="Deliver after 17:00"
				validate={(next) => (next.trim() ? null : "Note cannot be empty.")}
				onValueChange={onValueChange}
			/>,
		);

		fireEvent.click(getByRole("button", { name: "Delivery note: Deliver after 17:00" }));
		const input = getByRole("textbox", { name: "Delivery note" });
		fireEvent.input(input, { target: { value: "   " } });
		fireEvent.click(getByRole("button", { name: "Save" }));

		expect(onValueChange).not.toHaveBeenCalled();
		expect(input).toHaveAttribute("aria-invalid", "true");
		expect(getByRole("alert")).toHaveTextContent("Note cannot be empty.");
	});

	it("renders disabled trigger without entering edit mode", () => {
		const { getByRole, queryByRole } = render(
			<InlineEdit label="Status note" defaultValue="Locked after dispatch" disabled />,
		);
		const trigger = getByRole("button", { name: "Status note: Locked after dispatch" });
		expect(trigger).toBeDisabled();
		fireEvent.click(trigger);
		expect(queryByRole("textbox")).toBeNull();
	});
});
