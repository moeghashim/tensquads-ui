import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
	Drawer,
	DrawerBackdrop,
	DrawerClose,
	DrawerContent,
	DrawerDescription,
	DrawerHandle,
	DrawerTitle,
	DrawerTrigger,
} from "./Drawer.js";

afterEach(cleanup);

beforeEach(() => {
	globalThis.ResizeObserver ??= class ResizeObserver {
		observe() {}
		unobserve() {}
		disconnect() {}
	};
	HTMLElement.prototype.showPopover = () => {};
	HTMLElement.prototype.hidePopover = () => {};
	Element.prototype.getAnimations = () => [];
	Element.prototype.getClientRects = () => [] as unknown as DOMRectList;
	Element.prototype.checkVisibility = () => true;
	if (!document.querySelector("style[data-drawer-test]")) {
		document.head.append(
			Object.assign(document.createElement("style"), {
				textContent: "[popover] { display: block !important }",
				"data-drawer-test": "",
			}),
		);
	}
});

describe("Drawer", () => {
	it("wraps UI SDK parts, defaults to inline-end, and preserves slots", () => {
		render(
			<Drawer defaultOpen>
				<DrawerTrigger data-testid="trigger">Order details</DrawerTrigger>
				<DrawerBackdrop data-testid="backdrop" />
				<DrawerContent data-testid="content">
					<DrawerHandle aria-label="Resize drawer" data-testid="handle" />
					<DrawerTitle>Order #1044</DrawerTitle>
					<DrawerDescription>Paid via Mada.</DrawerDescription>
					<DrawerClose>Close</DrawerClose>
				</DrawerContent>
			</Drawer>,
		);
		const dialog = screen.getByRole("dialog", { name: "Order #1044" });
		expect(dialog).toHaveAttribute("data-slot", "drawer-content");
		expect(dialog).toHaveAttribute("data-side", "right");
		expect(dialog.className).toContain("ts-drawer__content");
		expect(screen.getByTestId("backdrop")).toHaveAttribute("data-slot", "drawer-backdrop");
		expect(screen.getByTestId("handle")).toHaveAttribute("data-slot", "drawer-handle");
		expect(screen.getByText("Paid via Mada.")).toHaveAttribute("data-slot", "drawer-description");
	});

	it("supports inline-start and bottom sides", () => {
		const { unmount } = render(
			<Drawer defaultOpen side="inline-start">
				<DrawerContent>
					<DrawerTitle>Navigation</DrawerTitle>
				</DrawerContent>
			</Drawer>,
		);
		expect(screen.getByRole("dialog", { name: "Navigation" })).toHaveAttribute("data-side", "left");
		unmount();

		render(
			<Drawer defaultOpen side="bottom">
				<DrawerContent>
					<DrawerTitle>Actions</DrawerTitle>
				</DrawerContent>
			</Drawer>,
		);
		expect(screen.getByRole("dialog", { name: "Actions" })).toHaveAttribute("data-side", "bottom");
	});

	it("opens from the trigger and closes on Escape with focus return", async () => {
		const onOpenChange = vi.fn();
		render(
			<Drawer onOpenChange={onOpenChange}>
				<DrawerTrigger>Order details</DrawerTrigger>
				<DrawerBackdrop />
				<DrawerContent>
					<DrawerTitle>Order #1044</DrawerTitle>
					<DrawerDescription>Review order items.</DrawerDescription>
					<DrawerClose>Close</DrawerClose>
				</DrawerContent>
			</Drawer>,
		);
		const trigger = screen.getByRole("button", { name: "Order details" });
		fireEvent.click(trigger);
		const dialog = await screen.findByRole("dialog", { name: "Order #1044" });
		expect(document.activeElement).not.toBe(trigger);
		act(() => fireEvent.keyDown(document.activeElement ?? dialog, { key: "Escape", code: "Escape" }));
		await act(async () => Promise.resolve());
		expect(screen.queryByRole("dialog", { name: "Order #1044" })).not.toBeInTheDocument();
		expect(trigger).toHaveFocus();
		expect(onOpenChange).toHaveBeenCalledWith(false, expect.objectContaining({ reason: "escape-key" }));
	});
});
