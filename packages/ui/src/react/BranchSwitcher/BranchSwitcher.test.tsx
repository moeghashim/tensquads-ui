import { cleanup, fireEvent, render } from "@testing-library/react";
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
});
