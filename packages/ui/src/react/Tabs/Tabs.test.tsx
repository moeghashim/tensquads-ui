import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createRef, type Ref } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { TensquadsRenderer } from "../../openui/index.js";
import { Tabs, TabsIndicator, TabsList, TabsPanel, TabsTab } from "./Tabs.js";

beforeEach(() => {
	Element.prototype.getAnimations = () => [];
});
afterEach(cleanup);

describe("Tabs", () => {
	it("runs callback ref cleanup when the list ref changes and unmounts", () => {
		const firstCleanup = vi.fn();
		const secondCleanup = vi.fn();
		const firstRef = vi.fn((_node: HTMLElement | null) => firstCleanup);
		const secondRef = vi.fn((_node: HTMLElement | null) => secondCleanup);
		const view = (ref: Ref<HTMLDivElement>) => (
			<Tabs defaultValue="overview">
				<TabsList ref={ref} aria-label="Sections">
					<TabsTab value="overview">Overview</TabsTab>
				</TabsList>
			</Tabs>
		);
		const { rerender, unmount } = render(view(firstRef));
		const node = firstRef.mock.calls.at(-1);
		expect(node?.[0]).toBeInstanceOf(HTMLElement);
		expect(firstCleanup).not.toHaveBeenCalled();

		rerender(view(secondRef));
		expect(firstCleanup).toHaveBeenCalledTimes(1);
		expect(firstRef).not.toHaveBeenCalledWith(null);
		expect(secondRef).toHaveBeenCalledWith(node?.[0]);
		expect(secondCleanup).not.toHaveBeenCalled();

		unmount();
		expect(firstCleanup).toHaveBeenCalledTimes(1);
		expect(secondCleanup).toHaveBeenCalledTimes(1);
		expect(secondRef).not.toHaveBeenCalledWith(null);
	});

	it("clears legacy callback and object refs on detach", () => {
		const callbackRef = vi.fn((_node: HTMLElement | null) => {});
		const objectRef = createRef<HTMLDivElement>();
		const view = (ref: Ref<HTMLDivElement>) => (
			<Tabs defaultValue="overview">
				<TabsList ref={ref} aria-label="Sections">
					<TabsTab value="overview">Overview</TabsTab>
				</TabsList>
			</Tabs>
		);
		const { rerender, unmount } = render(view(callbackRef));
		expect(callbackRef.mock.calls.at(-1)?.[0]).toBeInstanceOf(HTMLElement);
		rerender(view(objectRef));
		expect(callbackRef).toHaveBeenLastCalledWith(null);
		expect(objectRef.current).toBeInstanceOf(HTMLElement);
		unmount();
		expect(objectRef.current).toBeNull();
	});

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
