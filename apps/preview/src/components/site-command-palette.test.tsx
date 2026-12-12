// @vitest-environment jsdom
import { createMemoryHistory, createRootRoute, createRouter, RouterContextProvider } from "@tanstack/react-router";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { commandId, type GalleryTask } from "../task-index";
import { taskLabel } from "../task-search";
import { SiteCommandPalette } from "./site-command-palette";

afterEach(cleanup);

test.each(["en", "ar"] as const)(
	"selecting a registered example shows its task and destination in %s",
	async (locale) => {
		HTMLElement.prototype.showPopover = () => {};
		HTMLElement.prototype.hidePopover = () => {};
		Element.prototype.getAnimations = () => [];
		Element.prototype.checkVisibility = () => true;
		Element.prototype.scrollIntoView = () => {};
		const router = createRouter({ routeTree: createRootRoute(), history: createMemoryHistory() });
		const base: GalleryTask = {
			kind: "component",
			name: "RecordTable",
			route: "/components/RecordTable",
			phrases: { en: ["edit prices", "update inventory"], ar: ["تعديل الأسعار", "تحديث المخزون"] },
		};
		const example: GalleryTask = {
			...base,
			example: "stock",
			phrases: { en: ["inspect stock", "count stock"], ar: ["فحص المخزون", "عد المخزون"] },
		};
		const items = [base, example].map((task) => ({
			task,
			id: commandId(task),
			label: taskLabel(task, locale),
			onSelect: vi.fn(),
		}));
		render(
			<RouterContextProvider router={router}>
				<style>{"[popover] { display: block !important }"}</style>
				<SiteCommandPalette
					open
					onOpenChange={vi.fn()}
					groups={[{ id: "components", label: "Components", items }]}
					locale={locale}
					search={{}}
				/>
			</RouterContextProvider>,
		);
		const input = await screen.findByRole("combobox");
		fireEvent.change(input, { target: { value: "RecordTable" } });
		const label = locale === "en" ? "RecordTable — Inspect stock" : "RecordTable — فحص المخزون";
		expect(screen.getByRole("option", { name: label })).toBeDefined();
		fireEvent.keyDown(input, { key: "ArrowDown" });
		const preview = within(screen.getByRole("region", { name: locale === "en" ? "Preview" : "معاينة" }));
		expect(await preview.findByRole("heading", { name: label })).toBeDefined();
		expect(preview.getByText(locale === "en" ? "count stock" : "عد المخزون")).toBeDefined();
		fireEvent.change(input, { target: { value: label } });
		expect(screen.getAllByRole("option")).toHaveLength(1);
		expect(await preview.findByRole("heading", { name: label })).toBeDefined();
		expect(preview.queryByRole("table")).toBeNull();
		expect(
			preview.getByRole("link", { name: locale === "en" ? "Try it" : "تجربة المثال" }).getAttribute("href"),
		).toBe("/components/RecordTable?example=stock");
		fireEvent.change(input, { target: { value: "—" } });
		expect(screen.queryAllByRole("option")).toHaveLength(0);
	},
);
