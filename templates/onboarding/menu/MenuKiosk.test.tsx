// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MenuKiosk } from "./MenuKiosk.js";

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
	if (!document.querySelector("style[data-kiosk-test]")) {
		document.head.append(
			Object.assign(document.createElement("style"), {
				textContent: "[popover] { display: block !important }",
				"data-kiosk-test": "",
			}),
		);
	}
});

describe("MenuKiosk", () => {
	it("renders Burgers menu with WebP srcSet, width/height, and SAR totals", () => {
		render(<MenuKiosk menu="burgers" locale="en" />);

		expect(screen.getByRole("heading", { name: "Night Griddle" })).toBeInTheDocument();
		const img = screen.getByAltText("Classic Smash") as HTMLImageElement;
		expect(img).toHaveAttribute("width", "640");
		expect(img).toHaveAttribute("height", "640");
		expect(img.srcset).toContain("320w");
		expect(img.srcset).toContain("640w");
		expect(img.sizes).toBeTruthy();

		const summary = screen.getByRole("complementary", { name: "Your order" });
		expect(within(summary).getByText(/SAR\s*99/)).toBeInTheDocument();
		expect(within(summary).getByText(/SAR\s*14\.85/)).toBeInTheDocument();
		expect(within(summary).getByText(/SAR\s*113\.85/)).toBeInTheDocument();
	});

	it("renders Arabic copy and Arabic-Indic SAR formatting", () => {
		render(<MenuKiosk menu="burgers" locale="ar" />);

		expect(screen.getByRole("heading", { name: "نايت غريدل" })).toBeInTheDocument();
		const summary = screen.getByRole("complementary", { name: "طلبك" });
		expect(within(summary).getByText(/٩٩/)).toBeInTheDocument();
		expect(within(summary).getByText(/١١٣/)).toBeInTheDocument();
	});

	it("switches categories by keyboard on SegmentedControl", () => {
		render(<MenuKiosk menu="burgers" locale="en" />);

		const burgersRadio = screen.getByRole("radio", { name: "Burgers" });
		expect(burgersRadio).toHaveAttribute("aria-checked", "true");
		expect(screen.getByText("Classic Smash", { selector: "h3" })).toBeInTheDocument();
		expect(screen.queryByText("Crispy Fries", { selector: "h3" })).not.toBeInTheDocument();

		burgersRadio.focus();
		fireEvent.keyDown(burgersRadio, { key: "ArrowRight", code: "ArrowRight" });
		const sidesRadio = screen.getByRole("radio", { name: "Sides" });
		expect(sidesRadio).toHaveAttribute("aria-checked", "true");
		expect(screen.getByText("Crispy Fries", { selector: "h3" })).toBeInTheDocument();
		expect(screen.queryByText("Classic Smash", { selector: "h3" })).not.toBeInTheDocument();
	});

	it("updates quantities and disables checkout when all items are removed", () => {
		render(<MenuKiosk menu="burgers" locale="en" initialItems={[]} />);

		const checkoutBtn = screen.getByRole("button", { name: "Place order" });
		expect(checkoutBtn).toBeDisabled();

		fireEvent.click(screen.getByRole("button", { name: "Add Classic Smash" }));
		expect(checkoutBtn).toBeEnabled();

		const summary = screen.getByRole("complementary", { name: "Your order" });
		expect(within(summary).getByText(/SAR\s*34/)).toBeInTheDocument();

		fireEvent.click(screen.getByRole("button", { name: "Increase Classic Smash quantity" }));
		expect(within(summary).getByText(/SAR\s*68/)).toBeInTheDocument();

		fireEvent.click(screen.getByRole("button", { name: "Decrease Classic Smash quantity" }));
		fireEvent.click(screen.getByRole("button", { name: "Decrease Classic Smash quantity" }));
		expect(checkoutBtn).toBeDisabled();
	});

	it("opens the customise sheet, traps focus, updates options via keyboard, and returns focus on Escape", async () => {
		render(<MenuKiosk menu="burgers" locale="en" initialItems={[]} />);

		const customiseBtn = screen.getByRole("button", { name: "Customise Classic Smash" });
		customiseBtn.focus();
		fireEvent.click(customiseBtn);

		const dialog = await screen.findByRole("dialog", { name: "Classic Smash" });
		expect(dialog).toBeInTheDocument();
		expect(document.activeElement).not.toBe(customiseBtn);

		// Change patties to Triple via keyboard ArrowRight
		const doubleRadio = within(dialog).getByRole("radio", { name: "Double" });
		doubleRadio.focus();
		fireEvent.keyDown(doubleRadio, { key: "ArrowRight", code: "ArrowRight" });
		const tripleRadio = within(dialog).getByRole("radio", { name: /Triple/ });
		expect(tripleRadio).toHaveAttribute("aria-checked", "true");

		// Toggle Smoked beef bacon Switch
		const baconSwitch = within(dialog).getByRole("switch", { name: "Smoked beef bacon" });
		expect(baconSwitch).toHaveAttribute("aria-checked", "false");
		fireEvent.click(baconSwitch);
		expect(baconSwitch).toHaveAttribute("aria-checked", "true");

		// Price updated: 34 + 8 (triple) + 6 (bacon) = 48 SAR
		expect(within(dialog).getByRole("button", { name: /Add to order.*48/ })).toBeInTheDocument();

		// Escape closes the sheet and returns focus to the trigger button
		act(() => fireEvent.keyDown(document.activeElement ?? dialog, { key: "Escape", code: "Escape" }));
		await act(async () => Promise.resolve());
		expect(screen.queryByRole("dialog", { name: "Classic Smash" })).not.toBeInTheDocument();
		expect(customiseBtn).toHaveFocus();
	});

	it("adds a customised Café drink to the order and completes checkout", async () => {
		const onCheckout = vi.fn();
		render(<MenuKiosk menu="cafe" locale="en" initialItems={[]} onCheckout={onCheckout} />);

		fireEvent.click(screen.getByRole("button", { name: "Customise Ceremonial Matcha" }));
		const dialog = await screen.findByRole("dialog", { name: "Ceremonial Matcha" });

		// Matcha defaults to Oat (+3) -> 25 SAR; add Extra shot (+5) -> 30 SAR
		const caffeineGroup = within(dialog).getByRole("radiogroup", { name: "Caffeine" });
		const regularCaffeine = within(caffeineGroup).getByRole("radio", { name: "Regular" });
		fireEvent.click(within(caffeineGroup).getByRole("radio", { name: /Extra shot/ }));
		expect(regularCaffeine).toHaveAttribute("aria-checked", "false");

		fireEvent.click(within(dialog).getByRole("button", { name: /Add to order.*30/ }));
		await act(async () => Promise.resolve());

		fireEvent.click(screen.getByRole("button", { name: "Place order" }));
		expect(screen.getByText("Order confirmed")).toBeInTheDocument();
		expect(screen.getByRole("heading", { name: "Order #104" })).toBeInTheDocument();
		expect(onCheckout).toHaveBeenCalledTimes(1);
		expect(onCheckout.mock.calls[0]?.[0].totals.subtotal).toBe(30);
		expect(onCheckout.mock.calls[0]?.[0].totals.vat).toBe(4.5);
		expect(onCheckout.mock.calls[0]?.[0].totals.total).toBe(34.5);

		fireEvent.click(screen.getByRole("button", { name: "Start new order" }));
		expect(screen.getByRole("heading", { name: "Dunes Roastery" })).toBeInTheDocument();
	});

	it("toggles Cantina dietary and allergen filters to mark excluded dishes", () => {
		render(<MenuKiosk menu="cantina" locale="en" />);

		// Halal is active by default: Birria and Tres Leches are excluded
		const halalBtn = screen.getByRole("button", { name: "Halal" });
		expect(halalBtn).toHaveAttribute("aria-pressed", "true");
		expect(screen.getByText("Contains pork")).toBeInTheDocument();
		expect(screen.getByText("Contains alcohol")).toBeInTheDocument();

		// Activate No nuts allergen filter -> Chicken Mole Poblano becomes excluded
		const noNutsBtn = screen.getByRole("button", { name: "No nuts" });
		fireEvent.click(noNutsBtn);
		expect(noNutsBtn).toHaveAttribute("aria-pressed", "true");
		expect(screen.getByText("Contains nuts")).toBeInTheDocument();

		// Turn off Halal -> pork & alcohol exclusion badges disappear
		fireEvent.click(halalBtn);
		expect(halalBtn).toHaveAttribute("aria-pressed", "false");
		expect(screen.queryByText("Contains pork")).not.toBeInTheDocument();
		expect(screen.queryByText("Contains alcohol")).not.toBeInTheDocument();
	});
});
