import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
	Popover,
	PopoverArrow,
	PopoverClose,
	PopoverContent,
	PopoverDescription,
	PopoverTitle,
	PopoverTrigger,
} from "./Popover.js";

afterEach(cleanup);

beforeEach(() => {
	HTMLElement.prototype.showPopover = () => {};
	HTMLElement.prototype.hidePopover = () => {};
	Element.prototype.getAnimations = () => [];
	Element.prototype.getClientRects = () => [] as unknown as DOMRectList;
	Element.prototype.checkVisibility = () => true;
	if (!document.querySelector("style[data-popover-test]")) {
		document.head.append(
			Object.assign(document.createElement("style"), {
				textContent: "[popover] { display: block !important }",
				"data-popover-test": "",
			}),
		);
	}
});

describe("Popover", () => {
	it("wraps UI SDK parts, forwards props, and preserves slots", () => {
		const { getByRole, getByText } = render(
			<Popover defaultOpen>
				<PopoverTrigger data-testid="trigger">Assign courier</PopoverTrigger>
				<PopoverContent data-testid="content">
					<PopoverArrow data-testid="arrow" />
					<PopoverTitle>Dispatch settings</PopoverTitle>
					<PopoverDescription>Changes apply to order #1044 only.</PopoverDescription>
					<PopoverClose>Done</PopoverClose>
				</PopoverContent>
			</Popover>,
		);
		expect(getByRole("dialog", { name: "Dispatch settings" })).toHaveAttribute("data-slot", "popover-content");
		expect(getByText("Changes apply to order #1044 only.")).toHaveAttribute("data-slot", "popover-description");
		expect(screen.getByTestId("trigger").className).toContain("ts-popover__trigger");
		expect(screen.getByTestId("content").className).toContain("ts-popover__content");
		expect(screen.getByTestId("arrow")).toHaveAttribute("data-slot", "popover-arrow");
	});

	it("opens from the trigger and closes on Escape with focus return", async () => {
		const onOpenChange = vi.fn();
		const { getByRole, queryByRole } = render(
			<Popover onOpenChange={onOpenChange}>
				<PopoverTrigger>Assign courier</PopoverTrigger>
				<PopoverContent>
					<PopoverTitle>Dispatch settings</PopoverTitle>
					<PopoverDescription>Set the courier window.</PopoverDescription>
					<PopoverClose>Done</PopoverClose>
				</PopoverContent>
			</Popover>,
		);
		const trigger = getByRole("button", { name: "Assign courier" });
		fireEvent.click(trigger);
		const popover = await screen.findByRole("dialog", { name: "Dispatch settings" });
		expect(document.activeElement).not.toBe(trigger);
		act(() => fireEvent.keyDown(document.activeElement ?? popover, { key: "Escape", code: "Escape" }));
		await act(async () => Promise.resolve());
		expect(queryByRole("dialog", { name: "Dispatch settings" })).not.toBeInTheDocument();
		expect(trigger).toHaveFocus();
		expect(onOpenChange).toHaveBeenCalledWith(false, expect.objectContaining({ reason: "escape-key" }));
	});
});
