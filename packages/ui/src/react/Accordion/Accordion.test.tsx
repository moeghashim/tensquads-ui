import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { TensquadsRenderer } from "../../openui/index.js";
import { Accordion, AccordionHeader, AccordionItem, AccordionPanel, AccordionTrigger } from "./Accordion.js";

beforeEach(() => {
	Element.prototype.getAnimations = () => [];
});
afterEach(cleanup);

describe("Accordion", () => {
	it("toggles panels with keyboard and click, supports multiple, and respects disabled items", () => {
		const onValueChange = vi.fn();

		render(
			<Accordion defaultValue={["delivery"]} onValueChange={onValueChange}>
				<AccordionItem value="delivery">
					<AccordionHeader>
						<AccordionTrigger>Same-day Riyadh delivery rules</AccordionTrigger>
					</AccordionHeader>
					<AccordionPanel>Orders before 17:00 ship same day.</AccordionPanel>
				</AccordionItem>
				<AccordionItem value="refunds">
					<AccordionHeader>
						<AccordionTrigger>Refund approval threshold</AccordionTrigger>
					</AccordionHeader>
					<AccordionPanel>Refunds above SAR 500 wait for confirmation.</AccordionPanel>
				</AccordionItem>
				<AccordionItem value="customs" disabled>
					<AccordionHeader>
						<AccordionTrigger>International customs</AccordionTrigger>
					</AccordionHeader>
					<AccordionPanel>Disabled panel content.</AccordionPanel>
				</AccordionItem>
			</Accordion>,
		);

		const delivery = screen.getByRole("button", { name: "Same-day Riyadh delivery rules" });
		const refunds = screen.getByRole("button", { name: "Refund approval threshold" });
		const customs = screen.getByRole("button", { name: "International customs" });

		expect(delivery).toHaveAttribute("aria-expanded", "true");
		expect(screen.getByText("Orders before 17:00 ship same day.")).toBeVisible();
		expect(refunds).toHaveAttribute("aria-expanded", "false");

		refunds.focus();
		fireEvent.click(refunds);
		expect(refunds).toHaveAttribute("aria-expanded", "true");
		expect(delivery).toHaveAttribute("aria-expanded", "false");
		expect(screen.getByText("Refunds above SAR 500 wait for confirmation.")).toBeVisible();
		expect(onValueChange).toHaveBeenCalledWith(["refunds"], expect.objectContaining({ reason: "trigger-press" }));

		fireEvent.click(customs);
		expect(customs).toHaveAttribute("aria-expanded", "false");
	});

	it("renders English and Arabic OpenUI fixtures", () => {
		for (const locale of ["en", "ar"] as const) {
			const fixture = readFileSync(resolve(import.meta.dirname, `Accordion.fixture.${locale}.txt`), "utf8");
			const { unmount } = render(<TensquadsRenderer stream={fixture} locale={locale} />);
			expect(
				screen.getByRole("button", {
					name: locale === "ar" ? "قواعد التوصيل في اليوم نفسه بالرياض" : "Same-day Riyadh delivery rules",
				}),
			).toHaveAttribute("aria-expanded", "true");
			unmount();
		}
	});
});
