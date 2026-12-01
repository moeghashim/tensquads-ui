import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Feedback } from "./Feedback.js";

afterEach(cleanup);

describe("Feedback", () => {
	it("toggles helpful and not helpful without showing a note drawer when onNoteSubmit is omitted", () => {
		const onValueChange = vi.fn();
		const { getByRole, queryByRole } = render(<Feedback onValueChange={onValueChange} />);
		const up = getByRole("button", { name: "Helpful" });
		const down = getByRole("button", { name: "Not helpful" });

		fireEvent.click(up);
		expect(up).toHaveAttribute("aria-pressed", "true");
		expect(onValueChange).toHaveBeenLastCalledWith("up");
		expect(getByRole("status")).toHaveTextContent("Feedback recorded");

		fireEvent.click(down);
		expect(down).toHaveAttribute("aria-pressed", "true");
		expect(up).toHaveAttribute("aria-pressed", "false");
		expect(onValueChange).toHaveBeenLastCalledWith("down");
		expect(queryByRole("textbox")).toBeNull();

		fireEvent.click(down);
		expect(down).toHaveAttribute("aria-pressed", "false");
		expect(onValueChange).toHaveBeenLastCalledWith(null);
	});

	it("shows the opt-in note field when onNoteSubmit is set and down is selected", async () => {
		const onNoteSubmit = vi.fn();
		const { getByRole, queryByRole } = render(<Feedback onNoteSubmit={onNoteSubmit} />);

		fireEvent.click(getByRole("button", { name: "Not helpful" }));
		const input = getByRole("textbox", { name: "Add a short note (optional)" });
		expect(input).toBeInTheDocument();
		expect(queryByRole("status")).toBeNull();

		fireEvent.input(input, { target: { value: "  Missing order number  " } });
		await act(async () => {
			fireEvent.click(getByRole("button", { name: "Send feedback" }));
		});

		expect(onNoteSubmit).toHaveBeenCalledWith("Missing order number");
		expect(queryByRole("textbox")).toBeNull();
		expect(getByRole("status")).toHaveTextContent("Feedback recorded");
	});

	it("supports canceling the note drawer and Arabic labels", () => {
		const onNoteSubmit = vi.fn();
		const { getByRole, queryByRole } = render(
			<Feedback locale="ar" defaultValue="down" onNoteSubmit={onNoteSubmit} />,
		);
		expect(getByRole("button", { name: "مفيد" })).toBeInTheDocument();
		expect(getByRole("button", { name: "غير مفيد" })).toHaveAttribute("aria-pressed", "true");
		expect(getByRole("textbox", { name: "أضف ملاحظة قصيرة (اختياري)" })).toBeInTheDocument();

		fireEvent.click(getByRole("button", { name: "إلغاء" }));
		expect(queryByRole("textbox")).toBeNull();
		expect(onNoteSubmit).not.toHaveBeenCalled();
	});
});
