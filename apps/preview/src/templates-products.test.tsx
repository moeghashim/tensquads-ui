// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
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
