import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { useState } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { BranchSwitcher, BranchSwitcherContent } from "./BranchSwitcher.js";

afterEach(cleanup);

describe("BranchSwitcher", () => {
	it("steps between branches, enforces boundaries, and reports direction", () => {
		const onValueChange = vi.fn();
		const { getByRole, getByText } = render(
			<BranchSwitcher defaultValue={1} total={3} onValueChange={onValueChange} />,
		);
		const prev = getByRole("button", { name: "Previous version" });
		const next = getByRole("button", { name: "Next version" });

		expect(prev).toBeDisabled();
		expect(next).toBeEnabled();
		expect(getByText("1 of 3")).toBeInTheDocument();

		fireEvent.click(next);
		expect(onValueChange).toHaveBeenLastCalledWith(2, { direction: "next" });
		expect(getByText("2 of 3")).toBeInTheDocument();
		expect(prev).toBeEnabled();

		fireEvent.click(next);
		expect(onValueChange).toHaveBeenLastCalledWith(3, { direction: "next" });
		expect(getByText("3 of 3")).toBeInTheDocument();
		expect(next).toBeDisabled();

		fireEvent.click(prev);
		expect(onValueChange).toHaveBeenLastCalledWith(2, { direction: "prev" });
		expect(getByText("2 of 3")).toBeInTheDocument();
	});

	it("supports arrow keys and Arabic-Indic counter", () => {
		const onValueChange = vi.fn();
		const { getByRole, getByText } = render(
			<BranchSwitcher defaultValue={2} total={3} locale="ar" onValueChange={onValueChange} />,
		);
		const group = getByRole("group", { name: "نسخ الرد" });
		expect(getByText("٢ من ٣")).toBeInTheDocument();

		fireEvent.keyDown(group, { key: "ArrowRight" });
		expect(onValueChange).toHaveBeenCalledWith(3, { direction: "next" });
		expect(getByText("٣ من ٣")).toBeInTheDocument();
	});

	it("renders BranchSwitcherContent with direction attribute", () => {
		const { container } = render(
			<BranchSwitcherContent branchKey={2} direction="prev">
				<p>Draft 2</p>
			</BranchSwitcherContent>,
		);
		const wrapper = container.querySelector('[data-slot="branch-content"]');
		expect(wrapper).toHaveAttribute("data-direction", "prev");
		expect(wrapper).toHaveTextContent("Draft 2");
	});

	it.each(["ltr", "rtl"] as const)("keeps keyboard focus across both boundaries in %s", (direction) => {
		const { getByRole, getByText } = render(<BranchSwitcher defaultValue={2} total={3} style={{ direction }} />);
		const previous = getByRole("button", { name: "Previous version" });
		const next = getByRole("button", { name: "Next version" });
		const forward = direction === "rtl" ? "ArrowLeft" : "ArrowRight";
		const backward = direction === "rtl" ? "ArrowRight" : "ArrowLeft";
		next.focus();
		fireEvent.keyDown(next, { key: forward });
		expect(getByText("3 of 3")).toBeInTheDocument();
		expect(next).toBeDisabled();
		expect(previous).toHaveFocus();
		fireEvent.keyDown(previous, { key: backward });
		expect(getByText("2 of 3")).toBeInTheDocument();
		fireEvent.keyDown(previous, { key: backward });
		expect(getByText("1 of 3")).toBeInTheDocument();
		expect(previous).toBeDisabled();
		expect(next).toHaveFocus();
		fireEvent.keyDown(next, { key: forward });
		expect(getByText("2 of 3")).toBeInTheDocument();
	});

	it.each(["Previous version", "Next version"])("moves focus after clicking %s at its boundary", (name) => {
		const { getByRole } = render(<BranchSwitcher defaultValue={2} total={3} />);
		const button = getByRole("button", { name });
		const other = getByRole("button", { name: name === "Next version" ? "Previous version" : "Next version" });
		button.focus();
		fireEvent.click(button);
		expect(button).toBeDisabled();
		expect(other).toHaveFocus();
	});

	it("preserves focus for controlled value and total changes without stealing outside focus", () => {
		const { getByRole, rerender } = render(<BranchSwitcher value={2} total={3} />);
		const previous = getByRole("button", { name: "Previous version" });
		const next = getByRole("button", { name: "Next version" });
		next.focus();
		rerender(<BranchSwitcher value={3} total={3} />);
		expect(previous).toHaveFocus();
		rerender(<BranchSwitcher value={1} total={3} />);
		expect(next).toHaveFocus();
		rerender(<BranchSwitcher value={2} total={3} />);
		rerender(<BranchSwitcher value={2} total={2} />);
		expect(previous).toHaveFocus();
		rerender(<BranchSwitcher value={2} total={1} />);
		rerender(<BranchSwitcher value={2} total={3} />);
		expect(next).not.toHaveFocus();
		next.focus();
		next.blur();
		rerender(<BranchSwitcher value={3} total={3} />);
		expect(previous).not.toHaveFocus();
	});

	it("moves focus to previous when next was focused before hydration", () => {
		function ControlledSwitcher() {
			const [value, setValue] = useState(2);
			return <BranchSwitcher value={value} total={3} onValueChange={(next) => setValue(next)} />;
		}

		const container = document.createElement("div");
		document.body.appendChild(container);
		container.innerHTML = renderToString(<ControlledSwitcher />);
		const ssrNext = container.querySelector('button[aria-label="Next version"]') as HTMLButtonElement;
		ssrNext.focus();
		expect(document.activeElement).toBe(ssrNext);

		let root: ReturnType<typeof hydrateRoot> | undefined;
		try {
			act(() => {
				root = hydrateRoot(container, <ControlledSwitcher />);
			});
			const previous = container.querySelector('button[aria-label="Previous version"]') as HTMLButtonElement;
			const next = container.querySelector('button[aria-label="Next version"]') as HTMLButtonElement;
			expect(document.activeElement).toBe(next);

			fireEvent.keyDown(next, { key: "ArrowRight" });
			expect(next).toBeDisabled();
			expect(previous).toHaveFocus();
		} finally {
			act(() => {
				root?.unmount();
			});
			container.remove();
		}
	});

	it("moves focus from document.activeElement when focus tracking did not run", () => {
		const { container, getByRole } = render(<BranchSwitcher defaultValue={2} total={3} />);
		const previous = getByRole("button", { name: "Previous version" });
		const next = getByRole("button", { name: "Next version" });

		container.addEventListener("focus", (event) => event.stopPropagation(), { capture: true, once: true });
		next.focus();
		expect(next).toHaveFocus();

		fireEvent.keyDown(next, { key: "ArrowRight" });
		expect(next).toBeDisabled();
		expect(previous).toHaveFocus();
	});
});
