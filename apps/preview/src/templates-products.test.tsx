// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import { afterEach, expect, test, vi } from "vitest";
import { type Product, Products } from "../../../templates/products/Products";

function stubBrowser() {
	vi.stubGlobal("matchMedia", () => ({
		matches: false,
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
	if (!document.querySelector("style[data-products-test]")) {
		const style = document.createElement("style");
		style.textContent = "[popover] { display: block !important }";
		style.setAttribute("data-products-test", "");
		document.head.append(style);
	}
}

afterEach(() => {
	cleanup();
	vi.useRealTimers();
	vi.unstubAllGlobals();
});

test("derives unique product IDs on Add product and Duplicate when initialProducts contains p-41", () => {
	stubBrowser();
	const initialProducts: Product[] = [
		{
			id: "p-41",
			sku: "HOST-0041",
			name: { en: "Host Oud Reserve", ar: "عود المضيف الفاخر" },
			price: 500,
			stock: 10,
			status: "live",
			category: "perfume",
			updated: "2026-12-04",
			featured: true,
			description: "عود فاخر",
			draftDescription: "عود فاخر",
			descState: "done",
		},
	];

	render(<Products locale="en" initialProducts={initialProducts} />);

	const grid = screen.getByRole("grid", { name: "Products" });
	const rowIds = () =>
		Array.from(grid.querySelectorAll("tbody tr[data-row-id]"), (row) => row.getAttribute("data-row-id"));

	expect(rowIds()).toEqual(["p-41"]);

	fireEvent.click(screen.getByRole("button", { name: "Add product" }));
	const afterAdd = rowIds();
	expect(afterAdd).toHaveLength(2);
	expect(new Set(afterAdd).size).toBe(2);
	expect(afterAdd).toContain("p-41");
	expect(afterAdd).toContain("p-42");

	const hostCell = grid.querySelector<HTMLElement>('tbody tr[data-row-id="p-41"] td[data-col="product"]')!;
	fireEvent.contextMenu(hostCell);
	fireEvent.click(screen.getByRole("menuitem", { name: "Duplicate" }));

	const afterDuplicate = rowIds();
	expect(afterDuplicate).toHaveLength(3);
	expect(new Set(afterDuplicate).size).toBe(3);
	expect(afterDuplicate).toContain("p-41");
	expect(afterDuplicate).toContain("p-42");
	expect(afterDuplicate).toContain("p-43");
});

test.each(["Add product", "Duplicate"])("%s never reuses a deleted product ID with pending work", (action) => {
	stubBrowser();
	vi.useFakeTimers();
	const product: Product = {
		id: "p-40",
		sku: "HOST-0040",
		name: { en: "Pending product", ar: "منتج" },
		price: 500,
		stock: 10,
		status: "live",
		category: "perfume",
		updated: "2026-12-04",
		featured: false,
		description: "",
		draftDescription: "وصف المنتج",
		descState: "queued",
	};
	render(<Products initialProducts={[product, { ...product, id: "p-01", descState: "done" }]} />);
	const grid = screen.getByRole("grid", { name: "Products" });
	const cell = (id: string) => grid.querySelector<HTMLElement>(`tr[data-row-id="${id}"] td[data-col="product"]`)!;
	fireEvent.click(screen.getByRole("button", { name: "Run Arabic description, 0/2" }));
	fireEvent.contextMenu(cell("p-40"));
	fireEvent.click(screen.getByRole("menuitem", { name: "Delete product" }));
	if (action === "Duplicate") {
		fireEvent.contextMenu(cell("p-01"));
		fireEvent.click(screen.getByRole("menuitem", { name: "Duplicate" }));
	} else {
		fireEvent.click(screen.getByRole("button", { name: "Add product" }));
	}
	const ids = Array.from(grid.querySelectorAll("tbody tr[data-row-id]"), (row) => row.getAttribute("data-row-id"));
	expect(ids).toHaveLength(2);
	expect(ids).toContain("p-41");
	expect(ids).not.toContain("p-40");
	const newState = () =>
		grid.querySelector('tr[data-row-id="p-41"] [data-agent-state]')!.getAttribute("data-agent-state");
	const expectedState = action === "Duplicate" ? "done" : "queued";
	expect(newState()).toBe(expectedState);
	act(() => vi.advanceTimersByTime(500));
	expect(newState()).toBe(expectedState);
});

test.each(["en", "ar"] as const)(
	"marks bulk Set status, Change price, and Delete with data-agent-confirm and refuses them without allow (%s)",
	async (locale) => {
		stubBrowser();
		const initialProducts: Product[] = [
			{
				id: "p-01",
				sku: "OUD-0104",
				name: { en: "Royal Cambodian Oud", ar: "عود كمبودي ملكي" },
				price: 890,
				stock: 14,
				status: "draft",
				category: "perfume",
				updated: "2026-12-04",
				featured: true,
				description: "عود فاخر",
				draftDescription: "عود فاخر",
				descState: "done",
			},
			{
				id: "p-02",
				sku: "OUD-0118",
				name: { en: "Taif Rose Attar", ar: "دهن ورد طائفي" },
				price: 640,
				stock: 4,
				status: "draft",
				category: "perfume",
				updated: "2026-12-03",
				featured: false,
				description: "دهن ورد",
				draftDescription: "دهن ورد",
				descState: "done",
			},
		];

		render(<Products locale={locale} initialProducts={initialProducts} />);
		const navLabel = locale === "ar" ? "تنقّل مساحة العمل" : "Workspace navigation";
		const nav = screen.getByRole("navigation", { name: navLabel });
		expect(nav.querySelector(".ts-sidebar-user strong")?.textContent).toBe(locale === "ar" ? "سام" : "Sam");
		expect(nav.querySelector(".ts-sidebar-brand-icon")?.textContent).toBe(locale === "ar" ? "م" : "N");

		const grid = screen.getByRole("grid", { name: locale === "ar" ? "المنتجات" : "Products" });
		const row1Check = grid.querySelector<HTMLElement>('tbody tr[data-row-id="p-01"] [role="checkbox"]')!;
		const row2Check = grid.querySelector<HTMLElement>('tbody tr[data-row-id="p-02"] [role="checkbox"]')!;

		// 1 selected row
		fireEvent.click(row1Check);

		const setStatusLabel = locale === "ar" ? "تعيين الحالة" : "Set status";
		const changePriceLabel = locale === "ar" ? "تغيير السعر" : "Change price";
		const deleteLabel = locale === "ar" ? "حذف" : "Delete";

		const setStatusBtn = screen.getByRole("button", { name: setStatusLabel });
		const changePriceBtn = screen.getByRole("button", { name: changePriceLabel });
		const deleteBtn = screen.getByRole("button", { name: deleteLabel });

		expect(setStatusBtn.getAttribute("data-agent-confirm")).toBe(
			locale === "ar" ? "تعيين حالة منتج واحد إلى نشط" : "Set status of 1 selected product to Live",
		);
		expect(changePriceBtn.getAttribute("data-agent-confirm")).toBe(
			locale === "ar" ? "إضافة ١٠ ر.س. إلى سعر منتج واحد" : "Add SAR 10 to the price of 1 selected product",
		);
		expect(deleteBtn.getAttribute("data-agent-confirm")).toBe(
			locale === "ar" ? "حذف منتج واحد من الكتالوج" : "Delete 1 selected product from the catalog",
		);

		// 2 selected rows
		fireEvent.click(row2Check);

		expect(setStatusBtn.getAttribute("data-agent-confirm")).toBe(
			locale === "ar" ? "تعيين حالة ٢ منتجات إلى نشط" : "Set status of 2 selected products to Live",
		);
		expect(changePriceBtn.getAttribute("data-agent-confirm")).toBe(
			locale === "ar" ? "إضافة ١٠ ر.س. إلى سعر ٢ منتجات" : "Add SAR 10 to the price of 2 selected products",
		);
		expect(deleteBtn.getAttribute("data-agent-confirm")).toBe(
			locale === "ar" ? "حذف ٢ منتجات من الكتالوج" : "Delete 2 selected products from the catalog",
		);

		// Agent cannot run these actions without allow
		const agent = createAgent();
		for (const label of [setStatusLabel, changePriceLabel, deleteLabel]) {
			const result = await agent.act({ steps: [{ ref: label, action: "press" }] });
			expect(result.ok).toBe(false);
			expect(result.error?.message).toMatch(/needs a person/i);
		}

		// Rows remain unchanged
		expect(grid.querySelectorAll("tbody tr[data-row-id]")).toHaveLength(2);
		expect(grid.querySelector('tbody tr[data-row-id="p-01"] td[data-col="price"]')?.textContent).toContain(
			locale === "ar" ? "٨٩٠" : "890",
		);
	},
);
