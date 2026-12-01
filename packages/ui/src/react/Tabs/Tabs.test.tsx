import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { TensquadsRenderer } from "../../openui/index.js";
import { Tabs, TabsIndicator, TabsList, TabsPanel, TabsTab } from "./Tabs.js";

beforeEach(() => {
	Element.prototype.getAnimations = () => [];
});
afterEach(cleanup);

describe("Tabs", () => {
	it("switches panels by keyboard, respects disabled tabs, and forwards render", () => {
		const onValueChange = vi.fn();

		render(
			<Tabs defaultValue="overview" onValueChange={onValueChange}>
				<TabsList aria-label="Catalog sections">
					<TabsTab value="overview">Overview</TabsTab>
					<TabsTab value="fulfillment">Fulfillment</TabsTab>
					<TabsTab value="returns" render={<a href="#returns" />}>
						Returns
					</TabsTab>
					<TabsTab value="audit" disabled>
						Audit log
					</TabsTab>
					<TabsIndicator />
				</TabsList>
				<TabsPanel value="overview">Overview panel</TabsPanel>
				<TabsPanel value="fulfillment">Fulfillment panel</TabsPanel>
				<TabsPanel value="returns">Returns panel</TabsPanel>
				<TabsPanel value="audit">Audit panel</TabsPanel>
			</Tabs>,
		);

		const overview = screen.getByRole("tab", { name: "Overview" });
		const fulfillment = screen.getByRole("tab", { name: "Fulfillment" });
		const returns = screen.getByRole("tab", { name: "Returns" });
		const audit = screen.getByRole("tab", { name: "Audit log" });

		expect(overview).toHaveAttribute("aria-selected", "true");
		expect(returns.tagName).toBe("A");
		expect(returns).toHaveAttribute("href", "#returns");
		expect(screen.getByText("Overview panel")).toBeVisible();

		overview.focus();
		fireEvent.keyDown(overview, { key: "ArrowRight" });
		expect(fulfillment).toHaveFocus();
		expect(fulfillment).toHaveAttribute("aria-selected", "true");
		expect(screen.getByText("Fulfillment panel")).toBeVisible();
		expect(onValueChange).toHaveBeenCalledWith("fulfillment", expect.objectContaining({ reason: "list-navigation" }));

		fireEvent.click(audit);
		expect(fulfillment).toHaveAttribute("aria-selected", "true");
	});

	it("renders English and Arabic OpenUI fixtures", () => {
		for (const locale of ["en", "ar"] as const) {
			const fixture = readFileSync(resolve(import.meta.dirname, `Tabs.fixture.${locale}.txt`), "utf8");
			const { unmount } = render(<TensquadsRenderer stream={fixture} locale={locale} />);
			expect(
				screen.getByRole("tablist", { name: locale === "ar" ? "أقسام الكتالوج" : "Catalog sections" }),
			).toBeVisible();
			expect(screen.getByRole("tab", { name: locale === "ar" ? "نظرة عامة" : "Overview" })).toHaveAttribute(
				"aria-selected",
				"true",
			);
			unmount();
		}
	});
});
