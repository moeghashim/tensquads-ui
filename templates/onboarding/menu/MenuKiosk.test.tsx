// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getMenu } from "../data/menus.js";
import { MenuKiosk } from "./MenuKiosk.js";
import { formatSar } from "./menu-logic.js";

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
	it.each(["en", "ar"] as const)("combines voice and typed orders in %s", (locale) => {
		const menu = getMenu("burgers", locale);
		const onCheckout = vi.fn();
		render(<MenuKiosk menu="burgers" initialItems={[]} locale={locale} onCheckout={onCheckout} />);
		fireEvent.click(
			screen.getByRole("button", { name: locale === "en" ? "Simulate voice order" : "محاكاة طلب صوتي" }),
		);
		expect(screen.getByRole("status")).toHaveTextContent(menu.items[0]!.name);
		fireEvent.click(screen.getByRole("button", { name: locale === "en" ? "Keyboard" : "لوحة المفاتيح" }));
		const field = screen.getByRole("textbox");
		fireEvent.change(field, { target: { value: menu.items[0]!.name } });
		fireEvent.submit(field.closest("form")!);
		fireEvent.click(screen.getByRole("button", { name: menu.ui.checkout }));
		expect(onCheckout.mock.calls[0]?.[0].totals.itemCount).toBe(2);
	});
	it.each(["en", "ar"] as const)("charges the displayed Matcha default price in %s", (locale) => {
		const menu = getMenu("cafe", locale);
		const matcha = menu.items.find((item) => item.id === "matcha")!;
		const onCheckout = vi.fn();
		render(<MenuKiosk menu="cafe" locale={locale} initialItems={[]} onCheckout={onCheckout} />);
		const card = screen.getByRole("heading", { name: matcha.name }).closest("article")!;
		expect(within(card).getByText(formatSar(25, locale), { normalizer: (text) => text })).toBeInTheDocument();
		fireEvent.click(within(card).getByRole("button", { name: `${menu.ui.add} ${matcha.name}` }));
		fireEvent.click(screen.getByRole("button", { name: menu.ui.checkout }));
		expect(onCheckout.mock.calls[0]?.[0].lines[0].unitPrice).toBe(25);
		expect(onCheckout.mock.calls[0]?.[0].totals.subtotal).toBe(25);
	});

	it.each(["en", "ar"] as const)("charges the SAR 46 Birria demo price with 15% VAT in %s", async (locale) => {
		const menu = getMenu("cantina", locale);
		const item = menu.items.find((entry) => entry.id === "birria_tacos")!;
		const onCheckout = vi.fn();
		render(<MenuKiosk menu="cantina" locale={locale} initialItems={[]} onCheckout={onCheckout} />);
		const card = screen.getByRole("heading", { name: item.name }).closest("article")!;
		expect(within(card).getByText(formatSar(46, locale), { normalizer: (text) => text })).toBeInTheDocument();
		fireEvent.click(within(card).getByRole("button", { name: `${menu.ui.add} ${item.name}` }));
		fireEvent.click(within(card).getByRole("button", { name: `${menu.ui.customise} ${item.name}` }));
		const dialog = await screen.findByRole("dialog", { name: item.name });
		fireEvent.click(
			within(dialog).getByRole("button", {
				name: `${menu.ui.addToOrder}${locale === "ar" ? "، " : " · "}${formatSar(46, locale)}`,
			}),
		);
		await act(async () => Promise.resolve());
		fireEvent.click(screen.getByRole("button", { name: menu.ui.checkout }));
		expect(onCheckout.mock.calls[0]?.[0].lines[0].unitPrice).toBe(46);
		expect(onCheckout.mock.calls[0]?.[0].totals).toEqual({ itemCount: 2, subtotal: 92, vat: 13.8, total: 105.8 });
	});

	it.each(["en", "ar"] as const)("prices every burger Triple label against its default in %s", async (locale) => {
		const menu = getMenu("burgers", locale);
		for (const [itemId, increase, price] of [
			["classic_smash", 8, 42],
			["truffle_swiss", 12, 54],
			["nashville_chicken", 12, 50],
			["smoky_bbq", 12, 56],
		] as const) {
			const item = menu.items.find((entry) => entry.id === itemId)!;
			const onCheckout = vi.fn();
			const view = render(<MenuKiosk menu="burgers" locale={locale} initialItems={[]} onCheckout={onCheckout} />);
			fireEvent.click(screen.getByRole("button", { name: `${menu.ui.customise} ${item.name}` }));
			const dialog = await screen.findByRole("dialog", { name: item.name });
			const label = `${locale === "en" ? "Triple" : "تريبل"} (+${formatSar(increase, locale)})`;
			fireEvent.click(within(dialog).getByRole("radio", { name: label }));
			fireEvent.click(
				within(dialog).getByRole("button", {
					name: `${menu.ui.addToOrder}${locale === "ar" ? "، " : " · "}${formatSar(price, locale)}`,
				}),
			);
			await act(async () => Promise.resolve());
			fireEvent.click(screen.getByRole("button", { name: menu.ui.checkout }));
			expect(onCheckout.mock.calls[0]?.[0].lines[0].unitPrice).toBe(price);
			view.unmount();
		}
	});

	it.each([
		["en", "burgers", "classic_smash", "pickles", "No House pickles"],
		["ar", "burgers", "classic_smash", "pickles", "بدون مخلل البيت"],
		["en", "cantina", "mole_poblano", "extra_tortillas", "No Extra corn tortillas"],
		["ar", "cantina", "mole_poblano", "extra_tortillas", "بدون تورتيلا ذرة إضافية"],
	] as const)(
		"retains %s %s removals in the order and confirmation",
		async (locale, kind, itemId, toggleId, removal) => {
			const menu = getMenu(kind, locale);
			const item = menu.items.find((entry) => entry.id === itemId)!;
			const toggle = menu.toggles.find((entry) => entry.id === toggleId)!;
			render(<MenuKiosk menu={kind} locale={locale} initialItems={[]} />);
			fireEvent.click(screen.getByRole("button", { name: `${menu.ui.add} ${item.name}` }));
			fireEvent.click(screen.getByRole("button", { name: `${menu.ui.customise} ${item.name}` }));
			const dialog = await screen.findByRole("dialog", { name: item.name });
			fireEvent.click(within(dialog).getByRole("switch", { name: toggle.label }));
			fireEvent.click(within(dialog).getByRole("button", { name: new RegExp(menu.ui.addToOrder) }));
			await act(async () => Promise.resolve());
			const summary = screen.getByRole("complementary", { name: menu.ui.orderSummary });
			const rows = within(summary).getAllByRole("listitem");
			expect(rows).toHaveLength(2);
			expect(rows[0]).not.toHaveTextContent(removal);
			expect(rows[1]).toHaveTextContent(removal);
			fireEvent.click(screen.getByRole("button", { name: menu.ui.checkout }));
			expect(screen.getByText(new RegExp(removal))).toBeInTheDocument();
		},
	);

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
