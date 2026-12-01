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
	it.each(["up", null] as const)("resets controlled note state through %s", async (otherValue) => {
		const onNoteSubmit = vi.fn();
		const { getByRole, queryByRole, rerender } = render(
			<Feedback value="down" onNoteSubmit={onNoteSubmit} />,
		);
		expect(getByRole("textbox")).toHaveValue("");
		fireEvent.input(getByRole("textbox"), { target: { value: "Old draft" } });
		rerender(<Feedback value={otherValue} onNoteSubmit={onNoteSubmit} />);
		expect(queryByRole("textbox")).toBeNull();
		rerender(<Feedback value="down" onNoteSubmit={onNoteSubmit} />);
		expect(getByRole("textbox")).toHaveValue("");
		await act(async () => {
			fireEvent.click(getByRole("button", { name: "Send feedback" }));
		});
		expect(getByRole("status")).toHaveTextContent("Feedback recorded");
		rerender(<Feedback value={otherValue} onNoteSubmit={onNoteSubmit} />);
		rerender(<Feedback value="down" onNoteSubmit={onNoteSubmit} />);
		expect(getByRole("textbox")).toHaveValue("");
		expect(queryByRole("status")).toBeNull();
	});

	it("keeps a controlled draft when the owner rejects a rating change", () => {
		const onValueChange = vi.fn();
		const { getByRole } = render(
			<Feedback value="down" onValueChange={onValueChange} onNoteSubmit={vi.fn()} />,
		);
		fireEvent.input(getByRole("textbox"), { target: { value: "Keep this draft" } });
		fireEvent.click(getByRole("button", { name: "Helpful" }));
		expect(onValueChange).toHaveBeenCalledWith("up");
		expect(getByRole("textbox")).toHaveValue("Keep this draft");
		expect(getByRole("button", { name: "Not helpful" })).toHaveAttribute("aria-pressed", "true");
	});

	it("blocks duplicate submission and editing while a note is pending", async () => {
		let resolve!: () => void;
		const onNoteSubmit = vi.fn(
			() =>
				new Promise<void>((done) => {
					resolve = done;
				}),
		);
		const { getByRole, queryByRole } = render(
			<Feedback defaultValue="down" onNoteSubmit={onNoteSubmit} />,
		);
		fireEvent.input(getByRole("textbox"), { target: { value: "Note A" } });
		const submit = getByRole("button", { name: "Send feedback" });
		fireEvent.click(submit);
		expect(getByRole("textbox")).toBeDisabled();
		expect(submit).toBeDisabled();
		fireEvent.click(submit);
		fireEvent.submit(submit.closest("form")!);
		expect(onNoteSubmit).toHaveBeenCalledTimes(1);
		await act(async () => resolve());
		expect(queryByRole("textbox")).toBeNull();
		expect(getByRole("status")).toHaveTextContent("Feedback recorded");
	});

	it("ignores a canceled submission after another draft is opened", async () => {
		let resolve!: () => void;
		const onNoteSubmit = vi.fn(
			() =>
				new Promise<void>((done) => {
					resolve = done;
				}),
		);
		const { getByRole, queryByRole } = render(
			<Feedback defaultValue="down" onNoteSubmit={onNoteSubmit} />,
		);
		fireEvent.input(getByRole("textbox"), { target: { value: "Note A" } });
		fireEvent.click(getByRole("button", { name: "Send feedback" }));
		fireEvent.click(getByRole("button", { name: "Cancel" }));
		fireEvent.click(getByRole("button", { name: "Not helpful" }));
		fireEvent.click(getByRole("button", { name: "Not helpful" }));
		fireEvent.input(getByRole("textbox"), { target: { value: "Note B" } });
		await act(async () => resolve());
		expect(getByRole("textbox")).toHaveValue("Note B");
		expect(getByRole("button", { name: "Send feedback" })).toBeEnabled();
		expect(queryByRole("status")).toBeNull();
	});
	it.each(["up", null] as const)("ignores pending completion after a controlled change to %s", async (value) => {
		let resolve!: () => void;
		const onNoteSubmit = vi.fn(
			() =>
				new Promise<void>((done) => {
					resolve = done;
				}),
		);
		const { getByRole, queryByRole, rerender } = render(
			<Feedback value="down" onNoteSubmit={onNoteSubmit} />,
		);
		fireEvent.click(getByRole("button", { name: "Send feedback" }));
		rerender(<Feedback value={value} onNoteSubmit={onNoteSubmit} />);
		rerender(<Feedback value="down" onNoteSubmit={onNoteSubmit} />);
		fireEvent.input(getByRole("textbox"), { target: { value: "New draft" } });
		await act(async () => resolve());
		expect(getByRole("textbox")).toHaveValue("New draft");
		expect(queryByRole("status")).toBeNull();
	});
	it.each([false, true])("preserves the draft after a failed callback (synchronous: %s)", async (synchronous) => {
		const onNoteSubmit = vi.fn((): Promise<void> => {
			if (synchronous) throw new Error("Offline");
			return Promise.reject(new Error("Offline"));
		});
		const { getByRole, queryByRole } = render(
			<Feedback defaultValue="down" onNoteSubmit={onNoteSubmit} />,
		);
		fireEvent.input(getByRole("textbox"), { target: { value: "Retry this note" } });
		await act(async () => {
			fireEvent.click(getByRole("button", { name: "Send feedback" }));
		});
		expect(getByRole("textbox")).toHaveValue("Retry this note");
		expect(getByRole("textbox")).toBeEnabled();
		expect(queryByRole("status")).toBeNull();
		onNoteSubmit.mockImplementation(() => Promise.resolve());
		await act(async () => {
			fireEvent.click(getByRole("button", { name: "Send feedback" }));
		});
		expect(onNoteSubmit).toHaveBeenLastCalledWith("Retry this note");
		expect(getByRole("status")).toHaveTextContent("Feedback recorded");
	});
});
