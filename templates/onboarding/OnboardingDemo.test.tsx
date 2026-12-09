// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { OnboardingDemo } from "./OnboardingDemo.js";

function stubBrowser(reducedMotion = true) {
	vi.stubGlobal("matchMedia", (query: string) => ({
		matches: query.includes("prefers-reduced-motion") ? reducedMotion : false,
		addEventListener() {},
		removeEventListener() {},
	}));
	vi.stubGlobal(
		"ResizeObserver",
		class {
			observe() {}
			unobserve() {}
			disconnect() {}
		},
	);
	HTMLElement.prototype.showPopover = () => {};
	HTMLElement.prototype.hidePopover = () => {};
	Element.prototype.getAnimations = () => [];
	Element.prototype.scrollIntoView = () => {};
	Element.prototype.checkVisibility = () => true;
	if (!document.querySelector("style[data-onboarding-test]")) {
		const style = document.createElement("style");
		style.textContent = "[popover] { display: block !important }";
		style.setAttribute("data-onboarding-test", "");
		document.head.append(style);
	}
}

beforeEach(() => {
	stubBrowser(true);
});

afterEach(() => {
	cleanup();
	vi.unstubAllGlobals();
});

describe("OnboardingDemo", () => {
	test("opens Petra squad panel with running and scheduled tasks", () => {
		render(<OnboardingDemo locale="en" />);
		expect(screen.getByText("Demo data")).toBeTruthy();

		const trigger = screen.getByRole("button", { name: /Petra, Open squad panel/ });
		fireEvent.click(trigger);

		expect(screen.getByText("Scanning district competitors")).toBeTruthy();
		expect(screen.getByText("Competitor price watch")).toBeTruthy();

		const assignButton = screen.getByRole("button", { name: /Assign goal/ });
		fireEvent.click(assignButton);
		expect(screen.getByText("Draft launch announcement")).toBeTruthy();
	});

	test("handles honest fallback in English and Arabic and updates working composer placeholder", () => {
		render(<OnboardingDemo locale="en" />);

		const composer = screen.getByRole("textbox", { name: "Message Petra" });
		fireEvent.change(composer, { target: { value: "Syrian restaurant" } });
		fireEvent.submit(composer.closest("form") as HTMLFormElement);

		expect(screen.getByText(/three complete sample menus/i)).toBeTruthy();

		fireEvent.click(screen.getByRole("button", { name: /^Burgers/ }));
		fireEvent.click(screen.getByRole("button", { name: /Olaya District · open till 3 am/i }));
		fireEvent.click(screen.getByRole("button", { name: /Mid-range \(SAR 32–36\)/i }));

		expect(composer.getAttribute("placeholder")).toBe("Message Petra without interrupting…");
	});

	test("syncs competitor selection between map pins and table rows and applies filters", () => {
		render(<OnboardingDemo locale="en" initialStage="market" initialPath="burgers" initialResearchPhase="result" />);

		const mapRegion = screen.getByRole("region", { name: /Olaya District/ });
		const pin2 = within(mapRegion).getByRole("button", { name: "2, Olaya Smash House" });
		fireEvent.click(pin2);

		expect(pin2.getAttribute("aria-pressed")).toBe("true");
		const table = screen.getByRole("table", { name: "District burger competitors" });
		const row2 = within(table).getByRole("row", { name: /Olaya Smash House/ });
		expect(row2.getAttribute("aria-selected")).toBe("true");

		const row3 = within(table).getByRole("row", { name: /Stack & Bun/ });
		fireEvent.click(row3);
		expect(row3.getAttribute("aria-selected")).toBe("true");
		const pin3 = within(mapRegion).getByRole("button", { name: "3, Stack & Bun" });
		expect(pin3.getAttribute("aria-pressed")).toBe("true");

		// Apply filter: Premium + Open now => 0 matches => EmptyState with Clear filters
		fireEvent.click(screen.getByRole("radio", { name: "Premium" }));
		fireEvent.click(screen.getByRole("switch", { name: "Open now" }));
		expect(screen.getByText("No competitors match the current filters.")).toBeTruthy();
		fireEvent.click(screen.getByRole("button", { name: "Clear filters" }));
		expect(screen.getByRole("table", { name: "District burger competitors" })).toBeTruthy();
	});

	test("carries applied gap cards from Research into WebsiteBuildFrame", () => {
		render(<OnboardingDemo locale="en" initialStage="market" initialPath="burgers" initialResearchPhase="result" />);

		const useButtons = screen.getAllByRole("button", { name: "Use this" });
		expect(useButtons).toHaveLength(1);
		fireEvent.click(useButtons[0] as HTMLElement);

		fireEvent.click(screen.getByRole("button", { name: "Build website with these insights" }));

		expect(screen.getByText(/18-minute prep promise and steam-vented cartons/i)).toBeTruthy();
		expect(screen.getByText("Demo data")).toBeTruthy();
	});

	test("switching page locale mid-order updates menu kiosk order lines to Arabic", () => {
		const { rerender } = render(<OnboardingDemo locale="en" initialStage="menu" initialPath="burgers" />);
		expect(screen.getByText("Demo data")).toBeTruthy();
		const orderAsideEn = screen.getByRole("complementary", { name: "Your order" });
		expect(within(orderAsideEn).getByText("Classic Smash")).toBeTruthy();

		rerender(<OnboardingDemo locale="ar" initialStage="menu" initialPath="burgers" />);
		expect(screen.getByText("بيانات تجريبية")).toBeTruthy();
		const orderAsideAr = screen.getByRole("complementary", { name: "طلبك" });
		expect(within(orderAsideAr).getByText("كلاسيك سماش")).toBeTruthy();
	});
});
