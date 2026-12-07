// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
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
	fireEvent.click(screen.getByRole("button", { name: "Run Arabic description", exact: true }));
	fireEvent.contextMenu(cell("p-40"));
	fireEvent.click(screen.getByRole("menuitem", { name: "Delete product", exact: true }));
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
