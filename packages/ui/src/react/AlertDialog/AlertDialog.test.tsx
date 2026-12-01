import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Button } from "../Button/Button.js";
import {
	AlertDialog,
	AlertDialogBackdrop,
	AlertDialogClose,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogTitle,
	AlertDialogTrigger,
} from "./AlertDialog.js";

afterEach(cleanup);

beforeEach(() => {
	HTMLElement.prototype.showPopover = () => {};
	HTMLElement.prototype.hidePopover = () => {};
	Element.prototype.getAnimations = () => [];
	Element.prototype.getClientRects = () => [] as unknown as DOMRectList;
	Element.prototype.checkVisibility = () => true;
	if (!document.querySelector("style[data-alert-dialog-test]")) {
		document.head.append(
			Object.assign(document.createElement("style"), {
				textContent: "[popover] { display: block !important }",
				"data-alert-dialog-test": "",
			}),
		);
	}
});

describe("AlertDialog", () => {
	it("wraps UI SDK parts, preserves slots, and forwards data-agent-confirm", () => {
		render(
			<AlertDialog defaultOpen>
				<AlertDialogTrigger data-testid="trigger">Refund order</AlertDialogTrigger>
				<AlertDialogBackdrop data-testid="backdrop" />
				<AlertDialogContent data-testid="content">
					<AlertDialogTitle>Refund order #1044?</AlertDialogTitle>
					<AlertDialogDescription>This returns the full amount to the customer card.</AlertDialogDescription>
					<div data-slot="alert-dialog-actions">
						<AlertDialogClose render={<Button variant="soft" />}>Keep order</AlertDialogClose>
						<AlertDialogClose
							value="confirm"
							data-agent-confirm="Refund SAR 779.70 for order #1044"
							render={<Button variant="danger" />}
						>
							Refund order
						</AlertDialogClose>
					</div>
				</AlertDialogContent>
			</AlertDialog>,
		);
		const dialog = screen.getByRole("alertdialog", { name: "Refund order #1044?" });
		expect(dialog).toHaveAttribute("data-slot", "alert-dialog-content");
		expect(dialog.className).toContain("ts-alert-dialog__content");
		expect(screen.getByTestId("backdrop")).toHaveAttribute("data-slot", "alert-dialog-backdrop");
		expect(screen.getByText("This returns the full amount to the customer card.")).toHaveAttribute(
			"data-slot",
			"alert-dialog-description",
		);
		const confirmButton = within(dialog).getByRole("button", { name: "Refund order" });
		expect(confirmButton).toHaveAttribute("data-agent-confirm", "Refund SAR 779.70 for order #1044");
	});

	it("focuses the safe action on open and returns focus to the trigger after Escape", async () => {
		const onOpenChange = vi.fn();
		render(
			<AlertDialog onOpenChange={onOpenChange}>
				<AlertDialogTrigger>Refund order</AlertDialogTrigger>
				<AlertDialogBackdrop />
				<AlertDialogContent>
					<AlertDialogTitle>Refund order #1044?</AlertDialogTitle>
					<AlertDialogDescription>This action cannot be undone.</AlertDialogDescription>
					<div data-slot="alert-dialog-actions">
						<AlertDialogClose render={<Button variant="soft" />}>Keep order</AlertDialogClose>
						<AlertDialogClose value="confirm" render={<Button variant="danger" />}>
							Confirm refund
						</AlertDialogClose>
					</div>
				</AlertDialogContent>
			</AlertDialog>,
		);
		const trigger = screen.getByRole("button", { name: "Refund order" });
		fireEvent.click(trigger);
		const dialog = await screen.findByRole("alertdialog", { name: "Refund order #1044?" });
		const safeAction = screen.getByRole("button", { name: "Keep order" });
		expect(safeAction).toHaveFocus();
		act(() => fireEvent.keyDown(document.activeElement ?? dialog, { key: "Escape", code: "Escape" }));
		await act(async () => Promise.resolve());
		expect(screen.queryByRole("alertdialog", { name: "Refund order #1044?" })).not.toBeInTheDocument();
		expect(trigger).toHaveFocus();
		expect(onOpenChange).toHaveBeenCalledWith(false, expect.objectContaining({ reason: "escape-key" }));
	});
});
