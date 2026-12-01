import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { HoverCard, HoverCardArrow, HoverCardContent, HoverCardTrigger } from "./HoverCard.js";

afterEach(cleanup);

beforeEach(() => {
	HTMLElement.prototype.showPopover = () => {};
	HTMLElement.prototype.hidePopover = () => {};
	Element.prototype.getAnimations = () => [];
	Element.prototype.getClientRects = () => [] as unknown as DOMRectList;
	Element.prototype.checkVisibility = () => true;
	if (!document.querySelector("style[data-hover-card-test]")) {
		document.head.append(
			Object.assign(document.createElement("style"), {
				textContent: "[popover] { display: block !important }",
				"data-hover-card-test": "",
			}),
		);
	}
});

describe("HoverCard", () => {
	it("wraps UI SDK parts, forwards props, and preserves slots", () => {
		render(
			<HoverCard defaultOpen>
				<HoverCardTrigger href="#pisa" data-testid="trigger">
					Pisa
				</HoverCardTrigger>
				<HoverCardContent data-testid="content">
					<HoverCardArrow data-testid="arrow" />
					<p>Handles order capture and carrier labels.</p>
				</HoverCardContent>
			</HoverCard>,
		);
		const trigger = screen.getByTestId("trigger");
		const content = screen.getByTestId("content");
		expect(trigger).toHaveAttribute("data-slot", "hover-card-trigger");
		expect(trigger.className).toContain("ts-hover-card__trigger");
		expect(trigger).toHaveAttribute("href", "#pisa");
		expect(content).toHaveAttribute("data-slot", "hover-card-content");
		expect(content.className).toContain("ts-hover-card__content");
		expect(screen.getByTestId("arrow")).toHaveAttribute("data-slot", "hover-card-arrow");
	});

	it("opens on hover after delay and closes on Escape", async () => {
		const onOpenChange = vi.fn();
		render(
			<HoverCard delay={0} closeDelay={0} onOpenChange={onOpenChange}>
				<HoverCardTrigger href="#pisa">Pisa</HoverCardTrigger>
				<HoverCardContent>
					<p>Orders squadmate</p>
				</HoverCardContent>
			</HoverCard>,
		);
		const trigger = screen.getByRole("link", { name: "Pisa" });
		fireEvent.pointerEnter(trigger, { pointerType: "mouse" });
		expect(await screen.findByText("Orders squadmate")).toBeInTheDocument();
		act(() => fireEvent.keyDown(trigger, { key: "Escape", code: "Escape" }));
		await act(async () => Promise.resolve());
		expect(screen.queryByText("Orders squadmate")).not.toBeInTheDocument();
		expect(onOpenChange).toHaveBeenCalledWith(false, expect.objectContaining({ reason: "escape-key" }));
	});
});
