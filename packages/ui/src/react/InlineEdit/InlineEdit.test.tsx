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
