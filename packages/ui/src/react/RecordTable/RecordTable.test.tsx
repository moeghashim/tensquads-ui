import { readFileSync } from "node:fs";
import { createParser } from "@openuidev/lang-core";
import { act, cleanup, fireEvent, render, renderHook, screen, waitFor, within } from "@testing-library/react";
import { useState } from "react";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { createTensquadsLibrary } from "../../openui/index.js";
import { TensquadsRenderer } from "../../openui/TensquadsRenderer.js";
import { Button } from "../Button/Button.js";
import { EmptyState } from "../EmptyState/EmptyState.js";
import { MenuItem } from "../Menu/Menu.js";
import { formatCellText } from "./cells.js";
import { FilterEditor } from "./filters.js";
import { computeAggregate, formatFilterValue, initialsFor, matchesFilter, operatorsFor, sortRows } from "./logic.js";
import { RecordTable } from "./RecordTable.js";
import { useColumnReorder } from "./reorder.js";
import type { AgentCellState, ColumnFilter, RecordColumn } from "./types.js";

Object.defineProperty(HTMLElement.prototype, "scrollIntoView", { configurable: true, value: vi.fn() });
Object.defineProperty(Element.prototype, "getAnimations", { configurable: true, value: () => [] });

const popoverStyle = document.createElement("style");
beforeAll(() => {
	popoverStyle.textContent = "[popover] { display: block !important; }";
	document.head.append(popoverStyle);
});
afterAll(() => popoverStyle.remove());

type Product = {
	id: string;
	name: string;
	price: number | null;
	stock: number;
	status: string;
	owner: string;
	url: string;
	updated: string;
	featured: boolean;
};

const SAMPLE_PRODUCTS: Product[] = [
	{
		id: "p1",
		name: "Oud Reserve",
		price: 1000,
		stock: 9,
		status: "Live",
		owner: "Noura Ali",
		url: "store.sa/oud",
		updated: "2026-12-04",
		featured: true,
	},
	{
		id: "p2",
		name: "Rose Attar",
		price: 95,
		stock: 100,
		status: "Draft",
		owner: "Khalid Omar",
		url: "store.sa/rose",
		updated: "2026-11-15",
		featured: false,
	},
	{
		id: "p3",
		name: "Amber Bukhoor",
		price: 250,
		stock: 20,
		status: "Out of stock",
		owner: "Sara Noor",
		url: "store.sa/amber",
		updated: "2026-12-10",
		featured: true,
	},
];

const COLUMNS: RecordColumn<Product>[] = [
	{ id: "name", header: "Product", type: "text", accessor: (r) => r.name, aggregate: "count" },
	{ id: "price", header: "Price", type: "currency", currency: "SAR", accessor: (r) => r.price, aggregate: "sum" },
	{ id: "stock", header: "Stock", type: "number", accessor: (r) => r.stock, aggregate: "avg" },
	{
		id: "status",
		header: "Status",
		type: "tag",
		accessor: (r) => r.status,
		options: [
			{ value: "Live", tone: "success" },
			{ value: "Draft", tone: "default" },
			{ value: "Out of stock", tone: "danger" },
		],
	},
	{ id: "owner", header: "Owner", type: "person", accessor: (r) => r.owner },
	{ id: "url", header: "URL", type: "url", accessor: (r) => r.url },
	{ id: "updated", header: "Updated", type: "date", accessor: (r) => r.updated },
	{ id: "featured", header: "Featured", type: "boolean", accessor: (r) => r.featured },
];

describe("RecordTable logic", () => {
	it("sorts numbers, dates, and text by value rather than formatted string", () => {
		const priceCol = COLUMNS[1]!;
		const byPriceAsc = sortRows(SAMPLE_PRODUCTS, priceCol, "asc", "en");
		// 95 < 250 < 1000 (lexicographic would put "1000" before "250" and "95").
		expect(byPriceAsc.map((r) => r.id)).toEqual(["p2", "p3", "p1"]);

		const byPriceDesc = sortRows(SAMPLE_PRODUCTS, priceCol, "desc", "en");
		expect(byPriceDesc.map((r) => r.id)).toEqual(["p1", "p3", "p2"]);

		const dateCol = COLUMNS[6]!;
		const byDateAsc = sortRows(SAMPLE_PRODUCTS, dateCol, "asc", "en");
		// Nov 15 < Dec 4 < Dec 10 (lexicographic formatted strings would put "Dec 10" before "Dec 4").
		expect(byDateAsc.map((r) => r.id)).toEqual(["p2", "p1", "p3"]);

		const nameCol = COLUMNS[0]!;
		const byNameAsc = sortRows(SAMPLE_PRODUCTS, nameCol, "asc", "en");
		expect(byNameAsc.map((r) => r.id)).toEqual(["p3", "p1", "p2"]);
	});

	it("places empty values last regardless of sort direction", () => {
		const withNull: Product[] = [...SAMPLE_PRODUCTS, { ...SAMPLE_PRODUCTS[0]!, id: "p4", price: null }];
		const priceCol = COLUMNS[1]!;
		expect(sortRows(withNull, priceCol, "asc", "en").at(-1)?.id).toBe("p4");
		expect(sortRows(withNull, priceCol, "desc", "en").at(-1)?.id).toBe("p4");
	});

	it("computes all aggregate kinds in English and Arabic", () => {
		const withNull: Product[] = [...SAMPLE_PRODUCTS, { ...SAMPLE_PRODUCTS[0]!, id: "p4", price: null }];
		const priceCol = COLUMNS[1]!;
		const stockCol = COLUMNS[2]!;

		expect(computeAggregate("none", priceCol, withNull, "en")).toBeNull();
		expect(computeAggregate("count", priceCol, withNull, "en")).toBe("4");
		expect(computeAggregate("empty", priceCol, withNull, "en")).toBe("1");
		expect(computeAggregate("filled", priceCol, withNull, "en")).toBe("3");
		expect(computeAggregate("percentFilled", priceCol, withNull, "en")).toBe("75%");
		expect(computeAggregate("sum", stockCol, SAMPLE_PRODUCTS, "en")).toBe("129");
		expect(computeAggregate("avg", stockCol, SAMPLE_PRODUCTS, "en")).toBe("43");
		expect(computeAggregate("min", stockCol, SAMPLE_PRODUCTS, "en")).toBe("9");
		expect(computeAggregate("max", stockCol, SAMPLE_PRODUCTS, "en")).toBe("100");

		// Arabic uses Arabic-Indic digits.
		expect(computeAggregate("count", priceCol, withNull, "ar")).toBe("٤");
		expect(computeAggregate("sum", stockCol, SAMPLE_PRODUCTS, "ar")).toBe("١٢٩");
		expect(computeAggregate("sum", priceCol, SAMPLE_PRODUCTS, "ar")).toMatch(/[٠-٩]/);
	});
});

describe("RecordTable component", () => {
	afterEach(cleanup);
	it("renders semantic grid with ARIA coordinates, typed cells, and footer", () => {
		const onRowOpen = vi.fn();
		render(
			<RecordTable
				aria-label="Products"
				data={SAMPLE_PRODUCTS}
				getRowId={(r) => r.id}
				columns={COLUMNS}
				onRowOpen={onRowOpen}
			>
				<RecordTable.Footer>
					<button type="button">+ Add product</button>
				</RecordTable.Footer>
			</RecordTable>,
		);

		const grid = screen.getByRole("grid", { name: "Products" });
		expect(grid).toHaveAttribute("aria-rowcount", "5");
		expect(grid).toHaveAttribute("aria-colcount", "9");

		const firstCell = grid.querySelector<HTMLElement>('[data-cell="0:0"]')!;
		expect(firstCell).toHaveAttribute("role", "gridcell");
		expect(firstCell).toHaveAttribute("aria-colindex", "2");
		expect(firstCell.closest("tr")).toHaveAttribute("aria-rowindex", "2");

		// Typed cells
		expect(screen.getByText(/SAR\s*1,000\.00/)).toBeInTheDocument();
		expect(screen.getByText("store.sa/oud")).toBeInTheDocument();
		expect(screen.getByText("Noura Ali")).toBeInTheDocument();
		expect(screen.getByText("Live")).toBeInTheDocument();
		expect(screen.getByText("Dec 4, 2026")).toBeInTheDocument();
		expect(screen.getAllByRole("checkbox", { name: /Featured:/ })).toHaveLength(3);

		// Title chip opens row
		fireEvent.click(screen.getByRole("button", { name: "Oud Reserve" }));
		expect(onRowOpen).toHaveBeenCalledWith("p1");

		// Enter on first column cell also opens row
		fireEvent.keyDown(firstCell, { key: "Enter" });
		expect(onRowOpen).toHaveBeenCalledTimes(2);

		// Footer slot renders
		expect(screen.getByRole("button", { name: "+ Add product" })).toBeInTheDocument();
	});

	it("formats numbers, currency, and dates in Arabic with Arabic-Indic digits", () => {
		render(
			<RecordTable
				aria-label="المنتجات"
				data={SAMPLE_PRODUCTS}
				getRowId={(r) => r.id}
				columns={COLUMNS}
				locale="ar"
			/>,
		);

		const grid = screen.getByRole("grid", { name: "المنتجات" });
		expect(grid.textContent).toMatch(/١٬٠٠٠٫٠٠/);
		expect(grid.textContent).toMatch(/٢٠٢٦/);
	});

	it("sorts ascending and descending from the column menu and updates aria-sort", () => {
		render(<RecordTable aria-label="Products" data={SAMPLE_PRODUCTS} getRowId={(r) => r.id} columns={COLUMNS} />);

		const priceTh = screen.getByRole("columnheader", { name: "Price" });
		const priceBtn = within(priceTh).getByRole("button", { name: "Price" });
		expect(priceTh).toHaveAttribute("aria-sort", "none");

		fireEvent.click(priceBtn);
		fireEvent.click(screen.getByRole("menuitem", { name: "Sort ascending" }));
		expect(priceTh).toHaveAttribute("aria-sort", "ascending");
		let rows = screen.getAllByRole("row").slice(1, 4);
		expect(rows.map((r) => r.getAttribute("data-row-id"))).toEqual(["p2", "p3", "p1"]);

		fireEvent.click(priceBtn);
		fireEvent.click(screen.getByRole("menuitem", { name: "Sort descending" }));
		expect(priceTh).toHaveAttribute("aria-sort", "descending");
		rows = screen.getAllByRole("row").slice(1, 4);
		expect(rows.map((r) => r.getAttribute("data-row-id"))).toEqual(["p1", "p3", "p2"]);
	});

	it("supports row selection, mixed header checkbox, Space toggle, and Shift+click range", () => {
		const onSelectionChange = vi.fn();
		render(
			<RecordTable
				aria-label="Products"
				data={SAMPLE_PRODUCTS}
				getRowId={(r) => r.id}
				columns={COLUMNS}
				onSelectionChange={onSelectionChange}
			/>,
		);

		expect(screen.getByRole("grid")).toHaveAttribute("aria-multiselectable", "true");
		const selectAll = screen.getByRole("checkbox", { name: "Select all rows" });
		const row1Check = screen.getByRole("checkbox", { name: "Select Oud Reserve" });
		const row3Check = screen.getByRole("checkbox", { name: "Select Amber Bukhoor" });

		expect(selectAll).toHaveAttribute("aria-checked", "false");

		// Select row 1
		fireEvent.click(row1Check);
		expect(row1Check).toHaveAttribute("aria-checked", "true");
		expect(selectAll).toHaveAttribute("aria-checked", "mixed");

		// Shift+click row 3 selects range p1..p3
		fireEvent.pointerDown(row3Check, { shiftKey: true });
		fireEvent.click(row3Check, { shiftKey: true });
		expect(selectAll).toHaveAttribute("aria-checked", "true");
		expect(onSelectionChange).toHaveBeenLastCalledWith(["p1", "p2", "p3"]);

		// Space on cell toggles row 2 off
		const row2Cell = screen.getByRole("grid").querySelector<HTMLElement>('[data-cell="1:0"]')!;
		fireEvent.keyDown(row2Cell, { key: " " });
		expect(selectAll).toHaveAttribute("aria-checked", "mixed");
		expect(onSelectionChange).toHaveBeenLastCalledWith(["p1", "p3"]);
		expect(screen.getByRole("grid").querySelectorAll('tbody tr[aria-selected="true"]')).toHaveLength(2);
	});

	it("navigates cells with arrow keys, Home/End, Ctrl+Home/End, and mirrors arrows in RTL", () => {
		const { unmount } = render(
			<RecordTable aria-label="Products" data={SAMPLE_PRODUCTS} getRowId={(r) => r.id} columns={COLUMNS} />,
		);

		const grid = screen.getByRole("grid");
		const cell00 = grid.querySelector<HTMLElement>('[data-cell="0:0"]')!;
		const cell01 = grid.querySelector<HTMLElement>('[data-cell="0:1"]')!;
		const cell11 = grid.querySelector<HTMLElement>('[data-cell="1:1"]')!;
		const cell17 = grid.querySelector<HTMLElement>('[data-cell="1:7"]')!;
		const lastTotal = grid.querySelector<HTMLElement>('tfoot [data-grid-col="8"]')!;
		const firstHeader = grid.querySelector<HTMLElement>('thead [data-grid-col="0"]')!;

		// Only one Tab stop in the grid.
		expect(grid.querySelectorAll('[tabindex="0"]')).toHaveLength(1);

		cell00.focus();
		fireEvent.keyDown(cell00, { key: "ArrowRight" });
		expect(cell01).toHaveAttribute("data-active", "");

		fireEvent.keyDown(cell01, { key: "ArrowDown" });
		expect(cell11).toHaveAttribute("data-active", "");

		fireEvent.keyDown(cell11, { key: "End" });
		expect(cell17).toHaveAttribute("data-active", "");

		fireEvent.keyDown(cell17, { key: "End", ctrlKey: true });
		expect(lastTotal).toHaveAttribute("data-active", "");

		fireEvent.keyDown(lastTotal, { key: "Home", ctrlKey: true });
		expect(firstHeader).toHaveAttribute("data-active", "");

		unmount();

		// RTL arrow key mirroring: ArrowLeft moves to next column (0 -> 1).
		document.documentElement.dir = "rtl";
		try {
			render(
				<div dir="rtl">
					<RecordTable
						aria-label="المنتجات"
						data={SAMPLE_PRODUCTS}
						getRowId={(r) => r.id}
						columns={COLUMNS}
						locale="ar"
					/>
				</div>,
			);
			const rtlGrid = screen.getByRole("grid");
			const rtl00 = rtlGrid.querySelector<HTMLElement>('[data-cell="0:0"]')!;
			const rtl01 = rtlGrid.querySelector<HTMLElement>('[data-cell="0:1"]')!;
			rtl00.focus();
			fireEvent.keyDown(rtl00, { key: "ArrowLeft" });
			expect(rtl01).toHaveAttribute("data-active", "");
			fireEvent.keyDown(rtl01, { key: "ArrowRight" });
			expect(rtl00).toHaveAttribute("data-active", "");
		} finally {
			document.documentElement.dir = "ltr";
		}
	});

	it("opens rowMenu with Shift+F10 and preserves data-agent-confirm", () => {
		const onDelete = vi.fn();
		render(
			<RecordTable
				aria-label="Products"
				data={SAMPLE_PRODUCTS}
				getRowId={(r) => r.id}
				columns={COLUMNS}
				defaultSelection={["p1", "p2"]}
				defaultActiveCell={{ rowId: "p1", columnId: "name" }}
				rowMenu={({ rowIds }) => (
					<MenuItem data-agent-confirm={`Delete ${rowIds.length} products`} onSelect={() => onDelete(rowIds)}>
						Delete {rowIds.length} products
					</MenuItem>
				)}
			/>,
		);

		const cell00 = screen.getByRole("grid").querySelector<HTMLElement>('[data-cell="0:0"]')!;
		cell00.focus();
		fireEvent.keyDown(cell00, { key: "F10", shiftKey: true });

		const deleteItem = screen.getByRole("menuitem", { name: "Delete 2 products" });
		expect(deleteItem).toHaveAttribute("data-agent-confirm", "Delete 2 products");
		fireEvent.click(deleteItem);
		expect(onDelete).toHaveBeenCalledWith(["p1", "p2"]);
	});

	it("resolves range anchors by identity after sorting", () => {
		const onSelectionChange = vi.fn();
		const props = {
			"aria-label": "Products",
			getRowId: (row: Product) => row.id,
			columns: COLUMNS,
			onSelectionChange,
		};
		const { rerender } = render(<RecordTable {...props} data={SAMPLE_PRODUCTS} />);
		fireEvent.click(screen.getByRole("checkbox", { name: "Select Oud Reserve" }));
		rerender(<RecordTable {...props} data={SAMPLE_PRODUCTS} sort={{ columnId: "price", direction: "asc" }} />);
		const second = screen.getByRole("checkbox", { name: "Select Amber Bukhoor" });
		fireEvent.mouseDown(second, { shiftKey: true });
		fireEvent.click(second, { shiftKey: true });
		expect(onSelectionChange).toHaveBeenLastCalledWith(["p1", "p3"]);
	});

	it("starts a new range when the anchor row was removed", () => {
		const onSelectionChange = vi.fn();
		const props = {
			"aria-label": "Products",
			getRowId: (row: Product) => row.id,
			columns: COLUMNS,
			onSelectionChange,
		};
		const { rerender } = render(<RecordTable {...props} data={SAMPLE_PRODUCTS} />);
		fireEvent.click(screen.getByRole("checkbox", { name: "Select Rose Attar" }));
		rerender(<RecordTable {...props} data={SAMPLE_PRODUCTS.filter((row) => row.id !== "p2")} />);
		const remaining = screen.getByRole("checkbox", { name: "Select Oud Reserve" });
		fireEvent.mouseDown(remaining, { shiftKey: true });
		fireEvent.click(remaining, { shiftKey: true });
		expect(onSelectionChange).toHaveBeenLastCalledWith(["p2", "p1"]);
	});

	it("uses the event row for keyboard menus and ignores headers", () => {
		const rowMenu = vi.fn(({ rowId }: { rowId: string }) => <MenuItem>Open {rowId}</MenuItem>);
		render(
			<RecordTable
				aria-label="Products"
				data={SAMPLE_PRODUCTS}
				getRowId={(r) => r.id}
				columns={COLUMNS}
				defaultActiveCell={{ rowId: "p1", columnId: "name" }}
				rowMenu={rowMenu}
			/>,
		);
		const checkbox = screen.getByRole("checkbox", { name: "Select Amber Bukhoor" });
		fireEvent.keyDown(checkbox, { key: "F10", shiftKey: true });
		expect(screen.getByRole("menuitem", { name: "Open p3" })).toBeInTheDocument();
		fireEvent.keyDown(screen.getByRole("menuitem"), { key: "Escape" });
		fireEvent.keyDown(screen.getByRole("columnheader", { name: "Price" }), { key: "ContextMenu" });
		expect(screen.queryByRole("menuitem")).toBeNull();
	});

	it("keeps one Tab stop while navigating and activating grid controls", () => {
		render(<RecordTable aria-label="Products" data={SAMPLE_PRODUCTS} getRowId={(r) => r.id} columns={COLUMNS} />);
		const grid = screen.getByRole("grid");
		const first = grid.querySelector<HTMLElement>('[data-cell="0:0"]')!;
		first.focus();
		fireEvent.keyDown(first, { key: "ArrowUp" });
		const header = screen.getByRole("columnheader", { name: "Product" });
		expect(header).toHaveAttribute("data-active", "");
		fireEvent.keyDown(header, { key: "Enter" });
		fireEvent.click(screen.getByRole("menuitem", { name: "Sort ascending" }));
		expect(header).toHaveAttribute("aria-sort", "ascending");
		header.focus();
		fireEvent.keyDown(header, { key: "Home" });
		const selectAll = grid.querySelector<HTMLElement>('thead [data-grid-col="0"]')!;
		fireEvent.keyDown(selectAll, { key: " " });
		expect(screen.getByRole("checkbox", { name: "Select all rows" })).toHaveAttribute("aria-checked", "true");
		fireEvent.keyDown(selectAll, { key: "ArrowDown" });
		const selection = grid.querySelector<HTMLElement>('tbody [data-grid-row="1"][data-grid-col="0"]')!;
		fireEvent.keyDown(selection, { key: " " });
		expect(screen.getByRole("checkbox", { name: "Select all rows" })).toHaveAttribute("aria-checked", "mixed");
		fireEvent.keyDown(selection, { key: "End", ctrlKey: true });
		const total = grid.querySelector<HTMLElement>('tfoot [data-grid-col="8"]')!;
		expect(grid.querySelectorAll('[tabindex="0"]')).toHaveLength(1);
		fireEvent.keyDown(total, { key: "Enter" });
		expect(screen.getAllByRole("menuitemradio").length).toBeGreaterThan(0);
	});

	it.each(["header", "footer", "selection"] as const)(
		"honors controlled active-cell changes after navigating to %s",
		(area) => {
			const initial = { rowId: "p1", columnId: "name" };
			const requested = { rowId: "p3", columnId: "price" };
			const props = {
				"aria-label": "Products",
				data: SAMPLE_PRODUCTS,
				getRowId: (row: Product) => row.id,
				columns: COLUMNS,
			};
			const { rerender } = render(<RecordTable {...props} activeCell={initial} />);
			const grid = screen.getByRole("grid");
			const control = grid.querySelector<HTMLElement>(
				area === "header"
					? 'thead [data-grid-col="1"]'
					: area === "footer"
						? 'tfoot [data-grid-col="1"]'
						: 'tbody [data-grid-row="1"][data-grid-col="0"]',
			)!;
			fireEvent.focusIn(control);
			expect(control).toHaveAttribute("data-active", "");
			rerender(<RecordTable {...props} activeCell={{ ...initial }} />);
			expect(control).toHaveAttribute("data-active", "");

			rerender(<RecordTable {...props} activeCell={requested} />);
			const target = grid.querySelector<HTMLElement>('[data-cell="2:1"]')!;
			expect(target).toHaveAttribute("data-active", "");
			expect(target).toHaveAttribute("tabindex", "0");
			expect(control).not.toHaveAttribute("data-active");
			expect(grid.querySelectorAll('[tabindex="0"]')).toHaveLength(1);

			rerender(<RecordTable {...props} activeCell={initial} />);
			expect(grid.querySelector('[data-cell="0:0"]')).toHaveAttribute("data-active", "");
			expect(control).not.toHaveAttribute("data-active");
			fireEvent.focusIn(control);
			rerender(<RecordTable {...props} activeCell={null} />);
			expect(grid.querySelector('[data-cell="0:0"]')).toHaveAttribute("data-active", "");
			expect(control).not.toHaveAttribute("data-active");
		},
	);

	it("clears local control navigation when the host starts controlling an empty active cell", () => {
		const props = {
			"aria-label": "Products",
			data: SAMPLE_PRODUCTS,
			getRowId: (row: Product) => row.id,
			columns: COLUMNS,
		};
		const { rerender } = render(<RecordTable {...props} />);
		const header = screen.getByRole("columnheader", { name: "Product" });
		fireEvent.focusIn(header);
		expect(header).toHaveAttribute("data-active", "");
		rerender(<RecordTable {...props} activeCell={null} />);
		expect(header).not.toHaveAttribute("data-active");
		expect(screen.getByRole("grid").querySelector('[data-cell="0:0"]')).toHaveAttribute("tabindex", "0");
	});

	it("keeps selection-column navigation when a controlled host accepts the move", () => {
		function ControlledTable() {
			const [activeCell, setActiveCell] = useState({ rowId: "p1", columnId: "name" });
			return (
				<RecordTable
					aria-label="Products"
					data={SAMPLE_PRODUCTS}
					getRowId={(row) => row.id}
					columns={COLUMNS}
					activeCell={activeCell}
					onActiveCellChange={(next) => {
						if (next) setActiveCell(next);
					}}
				/>
			);
		}
		render(<ControlledTable />);
		const grid = screen.getByRole("grid");
		const selection = grid.querySelector<HTMLElement>('tbody [data-grid-row="1"][data-grid-col="0"]')!;
		fireEvent.focusIn(selection);
		fireEvent.keyDown(selection, { key: "ArrowDown" });
		const next = grid.querySelector<HTMLElement>('tbody [data-grid-row="2"][data-grid-col="0"]')!;
		expect(next).toHaveAttribute("data-active", "");
		expect(next).toHaveAttribute("tabindex", "0");
	});

	it("keeps header sorting interactive across streamed sort updates", () => {
		const prefix =
			'root = RecordTable("Stream products", [{id: "price", header: "Price", type: "number"}], [{id: "a", cells: {price: 20}}, {id: "b", cells: {price: 10}}]';
		const { rerender } = render(<TensquadsRenderer stream={`${prefix})`} />);
		const grid = screen.getByRole("grid", { name: "Stream products" });
		const rowIds = () =>
			Array.from(grid.querySelectorAll("tbody tr[data-row-id]"), (row) => row.getAttribute("data-row-id"));
		expect(rowIds()).toEqual(["a", "b"]);
		const header = within(grid).getByRole("columnheader", { name: "Price" });
		const button = within(header).getByRole("button", { name: "Price" });
		fireEvent.click(button);
		expect(rowIds()).toEqual(["b", "a"]);
		expect(header).toHaveAttribute("aria-sort", "ascending");
		fireEvent.click(button);
		expect(rowIds()).toEqual(["a", "b"]);
		expect(header).toHaveAttribute("aria-sort", "descending");
		fireEvent.click(button);
		expect(header).toHaveAttribute("aria-sort", "none");
		rerender(<TensquadsRenderer stream={`${prefix}, {columnId: "price", direction: "asc"})`} />);
		expect(screen.getByRole("grid", { name: "Stream products" })).toBe(grid);
		expect(rowIds()).toEqual(["b", "a"]);
		expect(header).toHaveAttribute("aria-sort", "ascending");
		fireEvent.keyDown(header, { key: "Enter" });
		expect(header).toHaveAttribute("aria-sort", "descending");
		expect(rowIds()).toEqual(["a", "b"]);
		rerender(<TensquadsRenderer stream={`${prefix}, {columnId: "price", direction: "asc"}, "en")`} />);
		expect(header).toHaveAttribute("aria-sort", "descending");
		expect(rowIds()).toEqual(["a", "b"]);
		rerender(<TensquadsRenderer stream={`${prefix}, {columnId: "price", direction: "desc"})`} />);
		expect(rowIds()).toEqual(["a", "b"]);
		expect(header).toHaveAttribute("aria-sort", "descending");
		fireEvent.click(button);
		fireEvent.click(button);
		expect(rowIds()).toEqual(["b", "a"]);
		expect(header).toHaveAttribute("aria-sort", "ascending");
		rerender(<TensquadsRenderer stream={`${prefix}, null)`} />);
		expect(rowIds()).toEqual(["a", "b"]);
		expect(header).toHaveAttribute("aria-sort", "none");
		fireEvent.click(button);
		expect(rowIds()).toEqual(["b", "a"]);
		expect(header).toHaveAttribute("aria-sort", "ascending");
	});

	it("updates multi-selection semantics when selection is disabled", () => {
		const props = {
			"aria-label": "Products",
			data: SAMPLE_PRODUCTS,
			getRowId: (row: Product) => row.id,
			columns: COLUMNS,
			selection: ["p1", "p2"],
		};
		const { rerender } = render(<RecordTable {...props} />);
		const grid = screen.getByRole("grid");
		expect(grid).toHaveAttribute("aria-multiselectable", "true");
		expect(grid.querySelectorAll('tbody tr[aria-selected="true"]')).toHaveLength(2);
		rerender(<RecordTable {...props} selectable={false} />);
		expect(grid).not.toHaveAttribute("aria-multiselectable");
		expect(grid.querySelectorAll("tbody tr[aria-selected]")).toHaveLength(0);
	});

	it("renders empty slot when data is empty", () => {
		render(
			<RecordTable
				aria-label="Empty"
				data={[]}
				getRowId={(r: Product) => r.id}
				columns={COLUMNS}
				empty={<EmptyState title="No products" description="Add one to begin." />}
			/>,
		);
		expect(screen.getByText("No products")).toBeInTheDocument();
	});

	it("renders first-column initials tile and optional detail line", () => {
		type Item = { id: string; name: string; sku: string };
		const items: Item[] = [
			{ id: "a", name: "Oud Reserve", sku: "OUD-0104" },
			{ id: "b", name: "Rose Attar", sku: "" },
		];
		const cols: RecordColumn<Item>[] = [
			{
				id: "name",
				header: "Product",
				type: "text",
				thumbnail: true,
				accessor: (r) => r.name,
				detail: (r) => r.sku,
				detailMono: true,
			},
		];
		render(
			<RecordTable aria-label="Products" data={items} getRowId={(r) => r.id} columns={cols} onRowOpen={vi.fn()} />,
		);
		const grid = screen.getByRole("grid", { name: "Products" });
		expect(grid.querySelectorAll('[data-slot="record-table-thumbnail"]')).toHaveLength(2);
		expect(grid.querySelectorAll('[data-slot="record-table-thumbnail"]')[0]).toHaveTextContent("O");
		expect(grid.querySelectorAll('[data-slot="record-table-thumbnail"]')[0]).toHaveAttribute("aria-hidden", "true");
		expect(screen.getByRole("button", { name: "Oud Reserve" })).toBeInTheDocument();
		const detail = screen.getByText("OUD-0104");
		expect(detail).toHaveClass("ts-rt-detail", "ts-rt-detail--mono");
		// Empty detail string renders no detail element on row b.
		expect(grid.querySelectorAll(".ts-rt-detail")).toHaveLength(1);
	});

	it("keeps empty totals cells quiet until hovered or focused while preserving accessible names", () => {
		render(<RecordTable aria-label="Products" data={SAMPLE_PRODUCTS} getRowId={(r) => r.id} columns={COLUMNS} />);
		const statusCalc = screen.getByRole("button", { name: "Calculate total for Status" });
		const statusTd = statusCalc.closest("td")!;
		expect(statusCalc).toHaveAttribute("data-empty", "");
		expect(statusCalc).not.toHaveAttribute("data-revealed");

		fireEvent.pointerEnter(statusTd);
		expect(statusCalc).toHaveAttribute("data-revealed", "");
		fireEvent.pointerLeave(statusTd);
		expect(statusCalc).not.toHaveAttribute("data-revealed");

		fireEvent.focus(statusTd);
		expect(statusCalc).toHaveAttribute("data-revealed", "");
		fireEvent.blur(statusTd);
		expect(statusCalc).not.toHaveAttribute("data-revealed");
	});

	it("preserves custom cell state across sorting by keying virtual rows on record id", () => {
		function CounterCell({ id }: { id: string }) {
			const [count, setCount] = useState(0);
			return (
				<button type="button" data-testid={`counter-${id}`} onClick={() => setCount((c) => c + 1)}>
					{count}
				</button>
			);
		}
		const cols: RecordColumn<Product>[] = [
			{ id: "name", header: "Product", type: "text", accessor: (r) => r.name },
			{ id: "price", header: "Price", type: "number", accessor: (r) => r.price },
			{ id: "notes", header: "Notes", type: "text", accessor: () => "", cell: (r) => <CounterCell id={r.id} /> },
		];
		render(<RecordTable aria-label="Products" data={SAMPLE_PRODUCTS} getRowId={(r) => r.id} columns={cols} />);

		const p1Counter = screen.getByTestId("counter-p1");
		fireEvent.click(p1Counter);
		fireEvent.click(p1Counter);
		expect(p1Counter).toHaveTextContent("2");

		// Sort by Price ascending: p1 (1000) moves from row 0 to row 2.
		const priceBtn = within(screen.getByRole("columnheader", { name: "Price" })).getByRole("button", {
			name: "Price",
		});
		fireEvent.click(priceBtn);
		fireEvent.click(screen.getByRole("menuitem", { name: "Sort ascending" }));

		const rows = screen.getAllByRole("row").slice(1, 4);
		expect(rows.map((r) => r.getAttribute("data-row-id"))).toEqual(["p2", "p3", "p1"]);
		expect(screen.getByTestId("counter-p1")).toHaveTextContent("2");
	});

	it("renders empty boolean cells without a checkbox and returns empty formatted text", () => {
		type FlagRow = { id: string; name: string; flag: boolean | string | null | undefined };
		const flagRows: FlagRow[] = [
			{ id: "f1", name: "Yes", flag: true },
			{ id: "f2", name: "No", flag: false },
			{ id: "f3", name: "Null", flag: null },
			{ id: "f4", name: "Undefined", flag: undefined },
			{ id: "f5", name: "Blank", flag: "" },
		];
		const flagCols: RecordColumn<FlagRow>[] = [
			{ id: "name", header: "Name", type: "text", accessor: (r) => r.name },
			{ id: "flag", header: "Flag", type: "boolean", accessor: (r) => r.flag },
		];
		render(
			<RecordTable
				aria-label="Flags"
				data={flagRows}
				getRowId={(r) => r.id}
				columns={flagCols}
				selectable={false}
			/>,
		);

		expect(screen.getAllByRole("checkbox", { name: /Flag:/ })).toHaveLength(2);
		expect(screen.getByRole("checkbox", { name: "Flag: True" })).toHaveAttribute("aria-checked", "true");
		expect(screen.getByRole("checkbox", { name: "Flag: False" })).toHaveAttribute("aria-checked", "false");

		const grid = screen.getByRole("grid", { name: "Flags" });
		for (const rowIdx of [2, 3, 4]) {
			const cell = grid.querySelector<HTMLElement>(`[data-cell="${rowIdx}:1"]`)!;
			expect(cell).toHaveAttribute("aria-label", "Flag: empty");
			expect(within(cell).queryByRole("checkbox")).toBeNull();
		}

		expect(formatCellText(flagRows[2]!, flagCols[1]!, "en")).toBe("");
		expect(formatCellText(flagRows[3]!, flagCols[1]!, "en")).toBe("");
		expect(formatCellText(flagRows[4]!, flagCols[1]!, "ar")).toBe("");
	});

	it("parses and renders read-only OpenUI fixtures in en and ar without selection or menus", () => {
		for (const locale of ["en", "ar"] as const) {
			const fixture = readFileSync(`packages/ui/src/react/RecordTable/RecordTable.fixture.${locale}.txt`, "utf8");
			const parsed = createParser(createTensquadsLibrary(locale).toJSONSchema()).parse(fixture);
			expect(parsed.root).toBeTruthy();
			expect(parsed.meta.errors).toEqual([]);

			const { container, unmount } = render(<TensquadsRenderer stream={fixture} locale={locale} />);
			const grid = within(container).getByRole("grid");
			expect(grid).toHaveAttribute("data-selectable", "false");
			expect(grid).not.toHaveAttribute("aria-multiselectable");
			// No selection checkboxes (only boolean display cells are readOnly checkboxes).
			expect(within(grid).queryByRole("checkbox", { name: /Select all|تحديد كل/ })).toBeNull();
			// No totals menu triggers in read-only OpenUI mode.
			expect(within(grid).queryByRole("button", { name: /Calculate|حساب الإجمالي/ })).toBeNull();
			unmount();
		}
	});
});

describe("RecordTable editing, save marks, drag select, and selection bar", () => {
	afterEach(() => {
		vi.useRealTimers();
		cleanup();
	});

	const EDITABLE_COLUMNS: RecordColumn<Product>[] = [
		{ id: "name", header: "Product", type: "text", editable: true, accessor: (r) => r.name },
		{ id: "price", header: "Price", type: "currency", currency: "SAR", editable: true, accessor: (r) => r.price },
		{
			id: "stock",
			header: "Stock",
			type: "number",
			editable: true,
			inputType: "numeric",
			accessor: (r) => r.stock,
		},
		{
			id: "status",
			header: "Status",
			type: "tag",
			editable: true,
			accessor: (r) => r.status,
			options: [
				{ value: "Live", tone: "success" },
				{ value: "Draft", tone: "default" },
				{ value: "Out of stock", tone: "danger" },
			],
		},
		{
			id: "owner",
			header: "Owner",
			type: "person",
			editable: true,
			accessor: (r) => r.owner,
			options: [{ value: "Noura Ali" }, { value: "Khalid Omar" }, { value: "Sara Noor" }],
		},
		{ id: "url", header: "URL", type: "url", editable: true, accessor: (r) => r.url },
		{ id: "updated", header: "Updated", type: "date", editable: true, accessor: (r) => r.updated },
		{ id: "featured", header: "Featured", type: "boolean", editable: true, accessor: (r) => r.featured },
	];

	it("skips words that do not start with a letter in initialsFor", () => {
		expect(initialsFor("Amber & Musk Bukhoor 60g")).toBe("AM");
		expect(initialsFor("Royal Cambodian Oud 100ml")).toBe("RC");
		expect(initialsFor("عود & مسك ٦٠ جم")).toBe("عم");
		expect(initialsFor("— 2026 & Beta")).toBe("BE");
	});

	it("opens text, currency, number, url, and date editors with raw values and expected input attributes", () => {
		const onCommit = vi.fn();
		const rowsWithEmpty: Product[] = [
			...SAMPLE_PRODUCTS,
			{ ...SAMPLE_PRODUCTS[0]!, id: "p4", name: "Empty Price", price: null },
		];
		render(
			<RecordTable
				aria-label="Editable products"
				data={rowsWithEmpty}
				getRowId={(r) => r.id}
				columns={EDITABLE_COLUMNS}
				onCellCommit={onCommit}
			/>,
		);
		const grid = screen.getByRole("grid", { name: "Editable products" });

		// Currency shows raw number "1000" with decimal inputMode, not "SAR 1,000.00".
		const priceCell = grid.querySelector<HTMLElement>('[data-cell="0:1"]')!;
		fireEvent.click(priceCell);
		const priceInput = screen.getByRole("textbox", { name: "Price for Oud Reserve" });
		expect(priceInput).toHaveValue("1000");
		expect(priceInput).toHaveAttribute("inputmode", "decimal");
		fireEvent.keyDown(priceInput, { key: "Escape" });

		// Empty numeric cell opens empty.
		const emptyPriceCell = grid.querySelector<HTMLElement>('[data-cell="3:1"]')!;
		fireEvent.click(emptyPriceCell);
		const emptyPriceInput = screen.getByRole("textbox", { name: "Price for Empty Price" });
		expect(emptyPriceInput).toHaveValue("");
		fireEvent.keyDown(emptyPriceInput, { key: "Escape" });

		// Numeric inputType uses numeric inputMode.
		const stockCell = grid.querySelector<HTMLElement>('[data-cell="0:2"]')!;
		fireEvent.click(stockCell);
		const stockInput = screen.getByRole("textbox", { name: "Stock for Oud Reserve" });
		expect(stockInput).toHaveValue("9");
		expect(stockInput).toHaveAttribute("inputmode", "numeric");
		fireEvent.keyDown(stockInput, { key: "Escape" });

		// URL uses type="url" and inputMode="url".
		const urlCell = grid.querySelector<HTMLElement>('[data-cell="0:5"]')!;
		fireEvent.click(urlCell);
		const urlInput = screen.getByRole("textbox", { name: "URL for Oud Reserve" });
		expect(urlInput).toHaveAttribute("type", "url");
		expect(urlInput).toHaveAttribute("inputmode", "url");
		expect(urlInput).toHaveValue("store.sa/oud");
		fireEvent.keyDown(urlInput, { key: "Escape" });

		// Date uses type="date" and raw ISO date value.
		const dateCell = grid.querySelector<HTMLElement>('[data-cell="0:6"]')!;
		fireEvent.click(dateCell);
		const dateInput = grid.querySelector<HTMLInputElement>('input[type="date"]')!;
		expect(dateInput).toHaveValue("2026-12-04");
		fireEvent.change(dateInput, { target: { value: "2026-12-09" } });
		fireEvent.submit(dateInput.closest("form")!);
		expect(onCommit).toHaveBeenCalledWith("p1", "updated", "2026-12-09");
	});

	it("supports Enter, F2, typing, Tab, Shift+Tab, Escape, and blur commit", () => {
		const onCommit = vi.fn();
		render(
			<RecordTable
				aria-label="Editable products"
				data={SAMPLE_PRODUCTS}
				getRowId={(r) => r.id}
				columns={EDITABLE_COLUMNS}
				onCellCommit={onCommit}
			/>,
		);
		const grid = screen.getByRole("grid", { name: "Editable products" });

		// Enter starts edit; submit (Enter) commits and moves down.
		const priceCell0 = grid.querySelector<HTMLElement>('[data-cell="0:1"]')!;
		priceCell0.focus();
		fireEvent.keyDown(priceCell0, { key: "Enter" });
		const input0 = screen.getByRole("textbox", { name: "Price for Oud Reserve" });
		fireEvent.change(input0, { target: { value: "750" } });
		fireEvent.submit(input0.closest("form")!);
		expect(onCommit).toHaveBeenLastCalledWith("p1", "price", "750");
		expect(grid.querySelector<HTMLElement>('[data-cell="1:1"]')).toHaveAttribute("data-active", "");

		// F2 starts edit; Tab commits and moves to inline end.
		const priceCell1 = grid.querySelector<HTMLElement>('[data-cell="1:1"]')!;
		priceCell1.focus();
		fireEvent.keyDown(priceCell1, { key: "F2" });
		const input1 = screen.getByRole("textbox", { name: "Price for Rose Attar" });
		fireEvent.change(input1, { target: { value: "120" } });
		fireEvent.keyDown(input1, { key: "Tab" });
		expect(onCommit).toHaveBeenLastCalledWith("p2", "price", "120");
		expect(grid.querySelector<HTMLElement>('[data-cell="1:2"]')).toHaveAttribute("data-active", "");

		// Typing a character starts edit with that character; Shift+Tab commits and moves to inline start.
		const stockCell1 = grid.querySelector<HTMLElement>('[data-cell="1:2"]')!;
		stockCell1.focus();
		fireEvent.keyDown(stockCell1, { key: "5" });
		const stockInput = screen.getByRole("textbox", { name: "Stock for Rose Attar" });
		expect(stockInput).toHaveValue("5");
		fireEvent.keyDown(stockInput, { key: "Tab", shiftKey: true });
		expect(onCommit).toHaveBeenLastCalledWith("p2", "stock", "5");
		expect(grid.querySelector<HTMLElement>('[data-cell="1:1"]')).toHaveAttribute("data-active", "");

		// Escape cancels without committing.
		onCommit.mockClear();
		fireEvent.click(priceCell1);
		const cancelInput = screen.getByRole("textbox", { name: "Price for Rose Attar" });
		fireEvent.change(cancelInput, { target: { value: "9999" } });
		fireEvent.keyDown(cancelInput, { key: "Escape" });
		expect(onCommit).not.toHaveBeenCalled();

		// Blur commits.
		fireEvent.click(priceCell1);
		const blurInput = screen.getByRole("textbox", { name: "Price for Rose Attar" });
		fireEvent.change(blurInput, { target: { value: "210" } });
		fireEvent.blur(blurInput);
		expect(onCommit).toHaveBeenCalledWith("p2", "price", "210");
	});

	it("Enter edits an editable first-column cell when row opening is enabled", () => {
		const onRowOpen = vi.fn();
		render(
			<RecordTable data={SAMPLE_PRODUCTS} getRowId={(r) => r.id} columns={EDITABLE_COLUMNS} onRowOpen={onRowOpen} />,
		);
		const cell = screen.getByRole("grid").querySelector<HTMLElement>('[data-cell="0:0"]')!;
		fireEvent.keyDown(cell, { key: "Enter" });
		expect(screen.getByRole("textbox", { name: "Product for Oud Reserve" })).toHaveFocus();
		expect(onRowOpen).not.toHaveBeenCalled();
	});

	it("typing opens a native date editor and Escape preserves the old date", () => {
		const onCommit = vi.fn();
		render(
			<RecordTable
				data={SAMPLE_PRODUCTS}
				getRowId={(r) => r.id}
				columns={EDITABLE_COLUMNS}
				onCellCommit={onCommit}
			/>,
		);
		const cell = screen.getByRole("grid").querySelector<HTMLElement>('[data-cell="0:6"]')!;
		fireEvent.keyDown(cell, { key: "2" });
		const input = screen.getByLabelText("Updated for Oud Reserve");
		expect(input).toHaveAttribute("type", "date");
		expect(input).toHaveFocus();
		fireEvent.keyDown(input, { key: "Escape" });
		expect(onCommit).not.toHaveBeenCalled();
		expect(cell).toHaveTextContent("Dec 4, 2026");
	});

	it("Enter commits a native date exactly once and focuses the next row", async () => {
		const onCommit = vi.fn();
		render(
			<RecordTable
				data={SAMPLE_PRODUCTS}
				getRowId={(r) => r.id}
				columns={EDITABLE_COLUMNS}
				onCellCommit={onCommit}
			/>,
		);
		const grid = screen.getByRole("grid");
		fireEvent.click(grid.querySelector<HTMLElement>('[data-cell="0:6"]')!);
		const input = screen.getByLabelText("Updated for Oud Reserve");
		fireEvent.change(input, { target: { value: "2026-12-08" } });
		fireEvent.pointerDown(input);
		fireEvent.keyDown(input, { key: "Enter" });
		expect(onCommit).toHaveBeenCalledExactlyOnceWith("p1", "updated", "2026-12-08");
		expect(screen.queryByLabelText("Updated for Oud Reserve")).not.toBeInTheDocument();
		await waitFor(() => expect(grid.querySelector('[data-cell="1:6"]')).toHaveFocus());
	});

	it("ignores Enter, Escape, and Tab during IME composition and commits after composition ends", () => {
		const onCommit = vi.fn();
		render(
			<RecordTable
				aria-label="Editable products"
				data={SAMPLE_PRODUCTS}
				getRowId={(r) => r.id}
				columns={EDITABLE_COLUMNS}
				onCellCommit={onCommit}
			/>,
		);
		const grid = screen.getByRole("grid", { name: "Editable products" });
		const cell0 = grid.querySelector<HTMLElement>('[data-cell="0:0"]')!;
		fireEvent.click(cell0);

		const input = screen.getByRole("textbox", { name: "Product for Oud Reserve" });
		fireEvent.change(input, { target: { value: "日本語" } });

		for (const key of ["Enter", "Escape", "Tab"] as const) {
			expect(fireEvent.keyDown(input, { key, isComposing: true })).toBe(true);
			expect(fireEvent.keyDown(input, { key, keyCode: 229 })).toBe(true);
			expect(onCommit).not.toHaveBeenCalled();
			expect(screen.getByRole("textbox", { name: "Product for Oud Reserve" })).toBeInTheDocument();
		}

		// After composition ends, Enter commits and moves down.
		fireEvent.keyDown(input, { key: "Enter" });
		expect(onCommit).toHaveBeenCalledExactlyOnceWith("p1", "name", "日本語");
		expect(screen.queryByRole("textbox", { name: "Product for Oud Reserve" })).not.toBeInTheDocument();
		expect(grid.querySelector<HTMLElement>('[data-cell="1:0"]')).toHaveAttribute("data-active", "");
	});

	it("ignores IME composing keys in OptionPicker and on editable grid cells", () => {
		const onCommit = vi.fn();
		render(
			<RecordTable
				aria-label="Editable products"
				data={SAMPLE_PRODUCTS}
				getRowId={(r) => r.id}
				columns={EDITABLE_COLUMNS}
				onCellCommit={onCommit}
			/>,
		);
		const grid = screen.getByRole("grid", { name: "Editable products" });
		const nameCell = grid.querySelector<HTMLElement>('[data-cell="0:0"]')!;
		nameCell.focus();

		// Composing keys on a grid cell do not start inline editing.
		expect(fireEvent.keyDown(nameCell, { key: "Enter", isComposing: true })).toBe(true);
		expect(fireEvent.keyDown(nameCell, { key: "a", keyCode: 229 })).toBe(true);
		expect(grid.querySelector('[data-slot="record-table-editor"]')).toBeNull();

		// Open OptionPicker on the Status tag column.
		const statusCell = grid.querySelector<HTMLElement>('[data-cell="0:3"]')!;
		fireEvent.click(statusCell);
		const pickerInput = screen.getByRole("combobox", { name: "Status" });

		for (const key of ["Escape", "Tab"] as const) {
			expect(fireEvent.keyDown(pickerInput, { key, isComposing: true })).toBe(true);
			expect(fireEvent.keyDown(pickerInput, { key, keyCode: 229 })).toBe(true);
			expect(screen.getByRole("combobox", { name: "Status" })).toBeInTheDocument();
		}
		expect(onCommit).not.toHaveBeenCalled();

		// Escape after composition ends dismisses the picker.
		fireEvent.keyDown(pickerInput, { key: "Escape" });
		expect(screen.queryByRole("combobox", { name: "Status" })).not.toBeInTheDocument();
	});

	it("rejects invalid numbers with the Field error style and does not commit", () => {
		const onCommit = vi.fn();
		render(
			<RecordTable
				aria-label="Editable products"
				data={SAMPLE_PRODUCTS}
				getRowId={(r) => r.id}
				columns={EDITABLE_COLUMNS}
				onCellCommit={onCommit}
			/>,
		);
		const grid = screen.getByRole("grid", { name: "Editable products" });
		const priceCell = grid.querySelector<HTMLElement>('[data-cell="0:1"]')!;
		fireEvent.click(priceCell);
		const input = screen.getByRole("textbox", { name: "Price for Oud Reserve" });
		fireEvent.change(input, { target: { value: "abc" } });
		fireEvent.submit(input.closest("form")!);

		expect(onCommit).not.toHaveBeenCalled();
		expect(input).toHaveAttribute("aria-invalid", "true");
		expect(input.closest('[data-slot="field"]')).toHaveAttribute("data-invalid");
		expect(screen.getByText("Enter a valid number")).toHaveAttribute("data-slot", "field-error");

		// Typing a valid number clears the error and commits.
		fireEvent.change(input, { target: { value: "880.50" } });
		expect(input).not.toHaveAttribute("aria-invalid", "true");
		fireEvent.submit(input.closest("form")!);
		expect(onCommit).toHaveBeenCalledWith("p1", "price", "880.50");
	});

	it.each([
		[0, "Revised product"],
		[1, "1100"],
		[2, "12"],
		[5, "https://store.sa/revised"],
		[6, "2026-12-09"],
	] as const)("keeps the editor in column %s focused during pointer interaction", (ci, value) => {
		const onCommit = vi.fn();
		render(
			<RecordTable
				data={SAMPLE_PRODUCTS}
				getRowId={(r) => r.id}
				columns={EDITABLE_COLUMNS}
				onCellCommit={onCommit}
			/>,
		);
		const cell = screen.getByRole("grid").querySelector<HTMLElement>(`[data-cell="0:${ci}"]`)!;
		fireEvent.pointerDown(cell, { button: 0, pointerType: "mouse" });
		fireEvent.click(cell);
		const input = cell.querySelector<HTMLInputElement>("input:not([type=hidden])")!;
		fireEvent.change(input, { target: { value } });
		expect(input).toHaveFocus();
		fireEvent.pointerDown(input, { button: 0, pointerType: "mouse" });
		fireEvent.mouseDown(input, { button: 0 });
		fireEvent.pointerUp(input, { button: 0, pointerType: "mouse" });
		fireEvent.mouseUp(input, { button: 0 });
		fireEvent.click(input);
		expect(cell).toHaveAttribute("data-editing");
		expect(input).toHaveFocus();
		expect(input).toHaveValue(value);
		expect(onCommit).not.toHaveBeenCalled();
		fireEvent.submit(input.closest("form")!);
		expect(onCommit).toHaveBeenCalledExactlyOnceWith("p1", EDITABLE_COLUMNS[ci]!.id, value);
	});

	it("opens searchable tag and person pickers with checked current values", () => {
		const onCommit = vi.fn();
		render(
			<RecordTable
				aria-label="Editable products"
				data={SAMPLE_PRODUCTS}
				getRowId={(r) => r.id}
				columns={EDITABLE_COLUMNS}
				onCellCommit={onCommit}
			/>,
		);
		const grid = screen.getByRole("grid", { name: "Editable products" });

		// Tag picker
		const statusCell = grid.querySelector<HTMLElement>('[data-cell="0:3"]')!;
		fireEvent.click(statusCell);
		const combo = screen.getByRole("combobox", { name: "Status" });
		const liveOption = screen.getByRole("option", { name: "Live" });
		expect(liveOption).toHaveAttribute("aria-selected", "true");
		fireEvent.pointerDown(combo, { button: 0, pointerType: "mouse" });
		fireEvent.click(combo);
		expect(combo).toHaveFocus();
		expect(statusCell).toHaveAttribute("data-editing");
		expect(onCommit).not.toHaveBeenCalled();
		fireEvent.change(combo, { target: { value: "Out" } });
		const outOption = screen.getByRole("option", { name: "Out of stock" });
		fireEvent.pointerDown(outOption, { button: 0, pointerType: "mouse" });
		fireEvent.mouseDown(outOption, { button: 0 });
		fireEvent.pointerUp(outOption, { button: 0, pointerType: "mouse" });
		fireEvent.mouseUp(outOption, { button: 0 });
		fireEvent.click(outOption);
		expect(onCommit).toHaveBeenCalledWith("p1", "status", "Out of stock");

		// Person picker
		const ownerCell = grid.querySelector<HTMLElement>('[data-cell="0:4"]')!;
		fireEvent.click(ownerCell);
		const ownerCombo = screen.getByRole("combobox", { name: "Owner" });
		expect(screen.getByRole("option", { name: "Noura Ali" })).toHaveAttribute("aria-selected", "true");
		fireEvent.pointerDown(ownerCombo, { button: 0, pointerType: "mouse" });
		fireEvent.click(ownerCombo);
		expect(ownerCombo).toHaveFocus();
		expect(ownerCell).toHaveAttribute("data-editing");
		fireEvent.change(ownerCombo, { target: { value: "Sara" } });
		const saraOption = screen.getByRole("option", { name: "Sara Noor" });
		fireEvent.pointerDown(saraOption, { button: 0, pointerType: "mouse" });
		fireEvent.mouseDown(saraOption, { button: 0 });
		fireEvent.pointerUp(saraOption, { button: 0, pointerType: "mouse" });
		fireEvent.mouseUp(saraOption, { button: 0 });
		fireEvent.click(saraOption);
		expect(onCommit).toHaveBeenCalledWith("p1", "owner", "Sara Noor");
	});

	it("toggles editable boolean cells immediately on click or Space", () => {
		const onCommit = vi.fn();
		render(
			<RecordTable
				aria-label="Editable products"
				data={SAMPLE_PRODUCTS}
				getRowId={(r) => r.id}
				columns={EDITABLE_COLUMNS}
				onCellCommit={onCommit}
			/>,
		);
		const grid = screen.getByRole("grid", { name: "Editable products" });
		const boolCell0 = grid.querySelector<HTMLElement>('[data-cell="0:7"]')!;
		fireEvent.click(boolCell0);
		expect(onCommit).toHaveBeenLastCalledWith("p1", "featured", false);

		const boolCell1 = grid.querySelector<HTMLElement>('[data-cell="1:7"]')!;
		boolCell1.focus();
		fireEvent.keyDown(boolCell1, { key: " " });
		expect(onCommit).toHaveBeenLastCalledWith("p2", "featured", true);
	});

	it("shows the saving dot after 150 ms and the drawn saved check mark", () => {
		vi.useFakeTimers();
		const { rerender } = render(
			<RecordTable
				aria-label="Save marks"
				data={SAMPLE_PRODUCTS}
				getRowId={(r) => r.id}
				columns={EDITABLE_COLUMNS}
				cellStatus={{ "p1:price": "saving" }}
			/>,
		);

		// Before 150 ms: no saving dot.
		expect(screen.queryByRole("status", { name: "Saving" })).toBeNull();
		act(() => {
			vi.advanceTimersByTime(149);
		});
		expect(screen.queryByRole("status", { name: "Saving" })).toBeNull();
		act(() => {
			vi.advanceTimersByTime(1);
		});
		const savingMark = screen.getByRole("status", { name: "Saving" });
		expect(savingMark).toHaveAttribute("data-save-status", "saving");

		// Saved state shows drawn mark immediately.
		rerender(
			<RecordTable
				aria-label="Save marks"
				data={SAMPLE_PRODUCTS}
				getRowId={(r) => r.id}
				columns={EDITABLE_COLUMNS}
				cellStatus={{ "p1:price": "saved" }}
			/>,
		);
		const savedMark = screen.getByRole("status", { name: "Saved" });
		expect(savedMark).toHaveAttribute("data-save-status", "saved");
		expect(savedMark).toHaveAttribute("data-ts-play", "");
		expect(savedMark.querySelector("[data-ts-stroke]")).not.toBeNull();
	});

	it("supports drag to select and Shift+arrows on the checkbox column", () => {
		const onSelectionChange = vi.fn();
		render(
			<RecordTable
				aria-label="Selectable products"
				data={SAMPLE_PRODUCTS}
				getRowId={(r) => r.id}
				columns={EDITABLE_COLUMNS.slice(0, 3)}
				onSelectionChange={onSelectionChange}
			/>,
		);
		const grid = screen.getByRole("grid", { name: "Selectable products" });
		const row0CheckCell = grid.querySelector<HTMLElement>('tr[data-ri="0"] td.ts-rt-check-td')!;
		const row2Tr = grid.querySelector<HTMLElement>('tr[data-ri="2"]')!;

		// Drag from row 0 to row 2.
		fireEvent.pointerDown(row0CheckCell, { button: 0, pointerType: "mouse", clientX: 10, clientY: 10 });
		fireEvent.pointerMove(row2Tr, { clientX: 10, clientY: 80 });
		fireEvent.pointerUp(window);
		expect(onSelectionChange).toHaveBeenLastCalledWith(["p1", "p2", "p3"]);

		// Shift+ArrowDown on checkbox column extends selection.
		const onShiftSelect = vi.fn();
		cleanup();
		render(
			<RecordTable
				aria-label="Shift arrow products"
				data={SAMPLE_PRODUCTS}
				getRowId={(r) => r.id}
				columns={EDITABLE_COLUMNS.slice(0, 3)}
				onSelectionChange={onShiftSelect}
			/>,
		);
		const shiftGrid = screen.getByRole("grid", { name: "Shift arrow products" });
		const check0 = shiftGrid.querySelector<HTMLElement>('tr[data-ri="0"] td.ts-rt-check-td')!;
		check0.focus();
		fireEvent.keyDown(check0, { key: "ArrowDown", shiftKey: true });
		expect(onShiftSelect).toHaveBeenLastCalledWith(["p1", "p2"]);
	});

	it.each([
		["point", false],
		["point", true],
		["fallback", false],
		["fallback", true],
	] as const)("ignores foreign rows during %s hit-testing with selected=%s", (source, selected) => {
		vi.useFakeTimers();
		const descriptor = Object.getOwnPropertyDescriptor(document, "elementFromPoint");
		let hit: Element | null = null;
		Object.defineProperty(document, "elementFromPoint", {
			configurable: true,
			value: () => (source === "point" ? hit : null),
		});
		try {
			const onSelectionChange = vi.fn();
			const onOtherSelectionChange = vi.fn();
			render(
				<>
					<RecordTable
						aria-label="Origin"
						data={SAMPLE_PRODUCTS}
						getRowId={(r) => r.id}
						columns={COLUMNS}
						defaultSelection={selected ? ["p1", "p2", "p3"] : []}
						onSelectionChange={onSelectionChange}
					/>
					<RecordTable
						aria-label="Neighbor"
						data={SAMPLE_PRODUCTS}
						getRowId={(r) => r.id}
						columns={COLUMNS}
						onSelectionChange={onOtherSelectionChange}
					/>
				</>,
			);
			const origin = screen.getByRole("grid", { name: "Origin" });
			const neighbor = screen.getByRole("grid", { name: "Neighbor" });
			const start = within(origin).getByRole("checkbox", { name: "Select Oud Reserve" });
			hit = within(neighbor).getByRole("checkbox", { name: "Select Amber Bukhoor" });
			fireEvent.pointerDown(start, { button: 0, pointerType: "mouse", clientX: 10, clientY: 10 });
			fireEvent.pointerMove(hit, { clientX: 10, clientY: 80 });
			act(() => vi.advanceTimersToNextFrame());
			for (const row of origin.querySelectorAll("tr[aria-selected]")) {
				expect(row).toHaveAttribute("aria-selected", String(selected));
			}
			expect(onSelectionChange).not.toHaveBeenCalled();
			expect(onOtherSelectionChange).not.toHaveBeenCalled();

			hit = within(origin).getByRole("checkbox", { name: "Select Rose Attar" });
			fireEvent.pointerMove(hit, { clientX: 10, clientY: 50 });
			fireEvent.pointerUp(window);
			expect(onSelectionChange).toHaveBeenCalledExactlyOnceWith(selected ? ["p3"] : ["p1", "p2"]);
			expect(onOtherSelectionChange).not.toHaveBeenCalled();
			for (const row of neighbor.querySelectorAll("tr[aria-selected]")) {
				expect(row).toHaveAttribute("aria-selected", "false");
			}
		} finally {
			if (descriptor) Object.defineProperty(document, "elementFromPoint", descriptor);
			else Reflect.deleteProperty(document, "elementFromPoint");
		}
	});

	it("applies a held Shift+click once using the anchor's sorted position", () => {
		vi.useFakeTimers();
		render(<RecordTable data={SAMPLE_PRODUCTS} getRowId={(r) => r.id} columns={COLUMNS} />);
		const anchor = screen.getByRole("checkbox", { name: "Select Oud Reserve" });
		fireEvent.click(anchor);
		fireEvent.click(within(screen.getByRole("columnheader", { name: "Product" })).getByRole("button"));
		fireEvent.click(screen.getByRole("menuitem", { name: "Sort ascending" }));
		const target = screen.getByRole("checkbox", { name: "Select Amber Bukhoor" });
		fireEvent.pointerDown(target, { button: 0, pointerType: "mouse", shiftKey: true });
		fireEvent.mouseDown(target, { shiftKey: true });
		act(() => vi.advanceTimersByTime(100));
		fireEvent.pointerUp(target, { shiftKey: true });
		fireEvent.click(target, { shiftKey: true });
		expect(anchor).toHaveAttribute("aria-checked", "true");
		expect(target).toHaveAttribute("aria-checked", "true");
		expect(screen.getByRole("checkbox", { name: "Select Rose Attar" })).toHaveAttribute("aria-checked", "false");
	});

	it.each([
		["status", "Status", "D", "Draft", 3],
		["owner", "Owner", "S", "Sara Noor", 4],
	] as const)("supports typed search and all exit keys for %s pickers", async (columnId, header, key, choice, ci) => {
		const onCommit = vi.fn();
		render(
			<RecordTable
				data={SAMPLE_PRODUCTS}
				getRowId={(r) => r.id}
				columns={EDITABLE_COLUMNS}
				onCellCommit={onCommit}
			/>,
		);
		const grid = screen.getByRole("grid");
		const cell = grid.querySelector<HTMLElement>(`[data-cell="0:${ci}"]`)!;
		cell.focus();
		fireEvent.keyDown(cell, { key });
		const combo = screen.getByRole("combobox", { name: header });
		expect(combo).toHaveValue(key);
		const option = screen.getByRole("option", { name: choice });
		await waitFor(() => expect(combo).toHaveAttribute("aria-activedescendant", option.id));
		fireEvent.keyDown(combo, { key: "Enter" });
		expect(onCommit).toHaveBeenLastCalledWith("p1", columnId, choice);
		await waitFor(() => expect(grid.querySelector(`[data-cell="1:${ci}"]`)).toHaveFocus());

		fireEvent.click(cell);
		fireEvent.click(screen.getByRole("option", { name: choice }));
		await waitFor(() => expect(cell).toHaveFocus());
		fireEvent.click(cell);
		fireEvent.keyDown(screen.getByRole("combobox", { name: header }), { key: "Enter" });
		expect(onCommit).toHaveBeenLastCalledWith("p1", columnId, columnId === "status" ? "Live" : "Noura Ali");
		await waitFor(() => expect(grid.querySelector(`[data-cell="1:${ci}"]`)).toHaveFocus());
		for (const [exitKey, shiftKey, destination] of [
			["Escape", false, ci],
			["Tab", false, ci + 1],
			["Tab", true, ci - 1],
		] as const) {
			onCommit.mockClear();
			fireEvent.click(cell);
			fireEvent.keyDown(screen.getByRole("combobox", { name: header }), { key: exitKey, shiftKey });
			expect(onCommit).not.toHaveBeenCalled();
			await waitFor(() => expect(grid.querySelector(`[data-cell="0:${destination}"]`)).toHaveFocus());
		}
	});

	it.each([1796342400000, "2026-12-04T00:00:00Z", "2026-12-04"])(
		"initializes native date editing from %s",
		(value) => {
			const onCommit = vi.fn();
			const columns: RecordColumn<{ id: string; date: string | number }>[] = [
				{ id: "date", header: "Date", type: "date", editable: true, accessor: (r) => r.date },
			];
			render(
				<RecordTable
					data={[{ id: "date-row", date: value }]}
					getRowId={(r) => r.id}
					columns={columns}
					onCellCommit={onCommit}
				/>,
			);
			const cell = screen.getByRole("grid").querySelector<HTMLElement>('[data-cell="0:0"]')!;
			for (const key of ["click", "Enter", "F2"]) {
				if (key === "click") fireEvent.click(cell);
				else fireEvent.keyDown(cell, { key });
				const input = screen.getByLabelText("Date for Dec 4, 2026");
				expect(input).toHaveValue("2026-12-04");
				fireEvent.submit(input.closest("form")!);
				expect(onCommit).toHaveBeenLastCalledWith("date-row", "date", "2026-12-04");
			}
		},
	);

	it.each(["ArrowDown", "ArrowUp"])("reveals and focuses virtualized selection using %s", (key) => {
		vi.useFakeTimers();
		const height = vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(180);
		// jsdom has no layout; createVirtualizer (core beta.25) clamps scrollToIndex to scrollHeight - clientHeight.
		const scrollHeight = vi.spyOn(HTMLElement.prototype, "scrollHeight", "get").mockReturnValue(80 * 56 + 40);
		const scrollTo = vi.fn(function (this: HTMLElement, options: ScrollToOptions) {
			this.scrollTop = options.top ?? 0;
			fireEvent.scroll(this);
		});
		Object.defineProperty(HTMLElement.prototype, "scrollTo", { configurable: true, value: scrollTo });
		try {
			const data = Array.from({ length: 80 }, (_, i) => ({
				...SAMPLE_PRODUCTS[0]!,
				id: `row-${i}`,
				name: `Product ${i}`,
			}));
			const start = key === "ArrowDown" ? 0 : 79;
			render(
				<RecordTable
					data={data}
					getRowId={(r) => r.id}
					columns={COLUMNS}
					defaultActiveCell={{ rowId: `row-${start}`, columnId: "name" }}
					maxHeight={180}
				/>,
			);
			const grid = screen.getByRole("grid");
			const selectionCell = (index: number) =>
				grid.querySelector<HTMLElement>(`tr[data-row-id="row-${index}"] [data-grid-col="0"]`);
			act(() => vi.advanceTimersToNextFrame());
			expect(selectionCell(start)).not.toBeNull();
			selectionCell(start)!.focus();
			const direction = key === "ArrowDown" ? 1 : -1;
			let destination = start + direction;
			while (selectionCell(destination)) destination += direction;
			expect(data[destination]).toBeDefined();
			let index = start;
			while (index !== destination) {
				index += direction;
				fireEvent.keyDown(document.activeElement!, { key, shiftKey: true });
				act(() => vi.advanceTimersToNextFrame());
				expect(selectionCell(index)).toHaveFocus();
				expect(selectionCell(index)!.closest("tr")).toHaveAttribute("aria-selected", "true");
			}
			expect(scrollTo).toHaveBeenCalled();
		} finally {
			cleanup();
			height.mockRestore();
			scrollHeight.mockRestore();
			Reflect.deleteProperty(HTMLElement.prototype, "scrollTo");
		}
	});

	it("renders the selection bar with count, Clear, and data-agent-confirm on Delete", () => {
		function Harness() {
			const [sel, setSel] = useState<string[]>(["p1", "p2"]);
			return (
				<RecordTable
					aria-label="Bar table"
					data={SAMPLE_PRODUCTS}
					getRowId={(r) => r.id}
					columns={EDITABLE_COLUMNS.slice(0, 3)}
					selection={sel}
					onSelectionChange={setSel}
					selectionBar={({ rowIds }) => (
						<Button variant="danger" size="sm" data-agent-confirm={`Delete ${rowIds.length} products`}>
							Delete
						</Button>
					)}
				/>
			);
		}
		render(<Harness />);
		const bar = screen.getByRole("region", { name: "Selection actions" });
		expect(bar).toHaveAttribute("data-slot", "record-table-selection-bar");
		expect(within(bar).getByText("2 selected")).toBeInTheDocument();
		const delBtn = within(bar).getByRole("button", { name: "Delete" });
		expect(delBtn).toHaveAttribute("data-agent-confirm", "Delete 2 products");

		fireEvent.click(within(bar).getByRole("button", { name: "Clear" }));
		expect(screen.queryByRole("region", { name: "Selection actions" })).toBeNull();
	});

	it("renders localized Arabic count and Clear in the selection bar", () => {
		render(
			<RecordTable
				aria-label="جدول التحديد"
				locale="ar"
				data={SAMPLE_PRODUCTS}
				getRowId={(r) => r.id}
				columns={EDITABLE_COLUMNS.slice(0, 2)}
				defaultSelection={["p1", "p2", "p3"]}
				selectionBar={({ rowIds }) => (
					<Button variant="danger" size="sm" data-agent-confirm={`حذف ${rowIds.length} منتجات`}>
						حذف
					</Button>
				)}
			/>,
		);
		const bar = screen.getByRole("region", { name: "إجراءات التحديد" });
		expect(within(bar).getByText("٣ محدّدة")).toBeInTheDocument();
		expect(within(bar).getByRole("button", { name: "مسح" })).toBeInTheDocument();
	});

	it("sets scroll padding for pinned columns and sticky rows and reveals the destination cell after edit", () => {
		const scrollIntoView = HTMLElement.prototype.scrollIntoView as ReturnType<typeof vi.fn>;
		scrollIntoView.mockClear();

		const onCommit = vi.fn();
		const { rerender } = render(
			<RecordTable
				aria-label="Wide products"
				data={SAMPLE_PRODUCTS}
				getRowId={(r) => r.id}
				columns={EDITABLE_COLUMNS}
				onCellCommit={onCommit}
			/>,
		);

		const grid = screen.getByRole("grid", { name: "Wide products" });
		const scroll = grid.parentElement!;
		expect(scroll.style.getPropertyValue("--ts-rt-pinned-inline-start")).toBe("190px");
		expect(scroll.style.getPropertyValue("--ts-rt-sticky-block-start")).toBe("40px");
		expect(scroll.style.getPropertyValue("--ts-rt-sticky-block-end")).toBe("0px");

		// Tab from price (col 1) to stock (col 2) calls scrollIntoView on the destination cell.
		const priceCell = grid.querySelector<HTMLElement>('[data-cell="0:1"]')!;
		const stockCell = grid.querySelector<HTMLElement>('[data-cell="0:2"]')!;
		fireEvent.click(priceCell);
		const priceInput = screen.getByRole("textbox", { name: "Price for Oud Reserve" });
		scrollIntoView.mockClear();
		fireEvent.keyDown(priceInput, { key: "Tab" });
		expect(stockCell).toHaveFocus();
		expect(scrollIntoView).toHaveBeenCalledWith({ block: "nearest", inline: "nearest" });
		expect(scrollIntoView.mock.instances[0]).toBe(stockCell);

		// Shift+Tab from stock (col 2) back to price (col 1) calls scrollIntoView on price.
		fireEvent.click(stockCell);
		const stockInput = screen.getByRole("textbox", { name: "Stock for Oud Reserve" });
		scrollIntoView.mockClear();
		fireEvent.keyDown(stockInput, { key: "Tab", shiftKey: true });
		expect(priceCell).toHaveFocus();
		expect(scrollIntoView).toHaveBeenCalledWith({ block: "nearest", inline: "nearest" });
		expect(scrollIntoView.mock.instances[0]).toBe(priceCell);

		// Without selection column or rows, scroll padding reflects only the remaining sticky parts.
		rerender(
			<RecordTable
				aria-label="Wide products"
				data={[]}
				getRowId={(r) => r.id}
				columns={[{ ...EDITABLE_COLUMNS[0]!, width: 220 }, ...EDITABLE_COLUMNS.slice(1)]}
				selectable={false}
			/>,
		);
		expect(scroll.style.getPropertyValue("--ts-rt-pinned-inline-start")).toBe("220px");
		expect(scroll.style.getPropertyValue("--ts-rt-sticky-block-start")).toBe("40px");
		expect(scroll.style.getPropertyValue("--ts-rt-sticky-block-end")).toBe("0px");
	});
});

describe("RecordTable filters, column menu, hiding, and reordering", () => {
	afterEach(() => {
		cleanup();
		document.documentElement.removeAttribute("dir");
		document.documentElement.removeAttribute("lang");
	});

	it.each(["tag", "person"] as const)("preserves exact %s option identity in matching and chip labels", (type) => {
		const column: RecordColumn<string> = {
			id: "option",
			header: "Option",
			type,
			accessor: (value) => value,
			options: [
				{ value: "AbC", label: "Alice" },
				{ value: "abc", label: "Bob" },
				{ value: " AbC ", label: "Carol" },
				{ value: " ", label: "Space" },
			],
		};
		const values = ["AbC", "abc", " AbC ", " "];
		for (const value of values) {
			const filter: ColumnFilter = { id: "f", columnId: "option", operator: "is", value };
			expect(values.filter((row) => matchesFilter(row, column, filter))).toEqual([value]);
			expect(values.filter((row) => matchesFilter(row, column, { ...filter, operator: "isNot" }))).toEqual(
				values.filter((row) => row !== value),
			);
		}
		expect(formatFilterValue(column, { id: "f", columnId: "option", operator: "is", value: " AbC " }, "en")).toBe(
			"Carol",
		);
		expect(formatFilterValue(column, { id: "f", columnId: "option", operator: "is", value: " " }, "en")).toBe(
			"Space",
		);
	});

	it.each(["tag", "person"] as const)("applies whitespace %s option values through the editor and table", (type) => {
		const columns: RecordColumn<string>[] = [
			{ id: "name", header: "Name", type: "text", accessor: (value) => value },
			{
				id: "option",
				header: "Option",
				type,
				accessor: (value) => value,
				options: [
					{ value: " ", label: "Space" },
					{ value: "other", label: "Other" },
				],
			},
		];
		const filter: ColumnFilter = { id: "f", columnId: "option", operator: "is", value: " " };
		const onApply = vi.fn();
		render(
			<>
				<FilterEditor column={columns[1]!} initial={filter} locale="en" onApply={onApply} />
				<RecordTable
					data={[" ", "other"]}
					getRowId={(value) => value}
					columns={columns}
					defaultFilters={[filter]}
				/>
			</>,
		);
		fireEvent.click(screen.getByRole("button", { name: "Apply filter" }));
		expect(onApply).toHaveBeenCalledWith("option", "is", " ");
		const rows = screen.getByRole("grid").querySelectorAll("tbody tr[data-row-id]");
		expect(Array.from(rows, (row) => row.getAttribute("data-row-id"))).toEqual([" "]);
		expect(screen.getByRole("region", { name: "Active filters" })).toHaveTextContent("Space");
	});

	it("keeps US$ left-to-right in an Arabic price filter and matches the numeric threshold", () => {
		render(
			<RecordTable
				locale="ar"
				data={SAMPLE_PRODUCTS}
				getRowId={(row) => row.id}
				columns={[COLUMNS[0]!, { ...COLUMNS[1]!, currency: "USD" }]}
				defaultFilters={[{ id: "f", columnId: "price", operator: "gt", value: "250" }]}
			/>,
		);
		const chip = screen.getByRole("button", { name: /Price\s*أكبر من.*٢٥٠٫٠٠.*US\$/ });
		expect(chip.querySelector('bdi[dir="ltr"]')).toHaveTextContent("US$");
		const rows = screen.getByRole("grid").querySelectorAll("tbody tr[data-row-id]");
		expect(Array.from(rows, (row) => row.getAttribute("data-row-id"))).toEqual(["p1"]);
	});

	it("excludes unset boolean cells from both boolean filters", () => {
		const values = [true, false, null, undefined, ""];
		const column: RecordColumn<(typeof values)[number]> = {
			id: "flag",
			header: "Flag",
			type: "boolean",
			accessor: (value) => value,
		};
		expect(
			values.filter((row) =>
				matchesFilter(row, column, { id: "f", columnId: "flag", operator: "isFalse", value: "" }),
			),
		).toEqual([false]);
		expect(
			values.filter((row) =>
				matchesFilter(row, column, { id: "f", columnId: "flag", operator: "isTrue", value: "" }),
			),
		).toEqual([true]);
	});

	it.each(["horizontal", "vertical"] as const)(
		"reconciles rejected %s moves with authoritative order",
		(orientation) => {
			const value = ["price", "stock", "status"];
			const onCommit = vi.fn();
			const { result } = renderHook(() =>
				useColumnReorder({
					value,
					labels: { price: "Price", stock: "Stock", status: "Status" },
					orientation,
					preview: orientation === "horizontal",
					onCommit,
				}),
			);
			act(() => {
				result.current.reorder.move("price", 1);
			});
			expect(onCommit).toHaveBeenCalledWith(["stock", "price", "status"]);
			expect(result.current.order).toEqual(value);
		},
	);

	it("keeps panel order, headers and visibility when a controlled host rejects changes", () => {
		const order = COLUMNS.map((column) => column.id);
		const hidden: string[] = [];
		const onColumnOrderChange = vi.fn();
		const onHiddenColumnsChange = vi.fn();
		render(
			<>
				<RecordTable.ColumnsButton
					columns={COLUMNS}
					columnOrder={order}
					hiddenColumns={hidden}
					onColumnOrderChange={onColumnOrderChange}
					onHiddenColumnsChange={onHiddenColumnsChange}
				/>
				<RecordTable
					data={SAMPLE_PRODUCTS}
					getRowId={(row) => row.id}
					columns={COLUMNS}
					columnOrder={order}
					hiddenColumns={hidden}
					onColumnOrderChange={onColumnOrderChange}
					onHiddenColumnsChange={onHiddenColumnsChange}
				/>
			</>,
		);
		fireEvent.click(screen.getByRole("button", { name: "Columns" }));
		const handle = screen.getByRole("button", { name: "Reorder column Price" });
		for (const key of ["ArrowDown", "ArrowUp"]) {
			fireEvent.keyDown(handle, { key, altKey: true });
			expect(
				screen
					.getAllByRole("columnheader")
					.map((el) => el.getAttribute("data-th"))
					.filter(Boolean),
			).toEqual(order);
			expect(
				screen.getAllByRole("button", { name: /^Reorder column/ }).map((el) => el.getAttribute("aria-label")),
			).toEqual(COLUMNS.slice(1).map((column) => `Reorder column ${column.header}`));
		}
		expect(onColumnOrderChange).toHaveBeenCalledTimes(1);
		fireEvent.click(screen.getByRole("switch", { name: "Price" }));
		expect(onHiddenColumnsChange).toHaveBeenCalledWith(["price"]);
		expect(screen.getByRole("switch", { name: "Price" })).toHaveAttribute("aria-checked", "true");
		expect(screen.getByRole("columnheader", { name: "Price" })).toBeInTheDocument();
	});

	it("evaluates every filter type and operator including Arabic-Indic numbers and UTC dates", () => {
		const nameCol = COLUMNS[0]!;
		const priceCol = COLUMNS[1]!;
		const stockCol = COLUMNS[2]!;
		const statusCol = COLUMNS[3]!;
		const dateCol = COLUMNS[6]!;
		const boolCol = COLUMNS[7]!;
		const emptyPriceRow: Product = { ...SAMPLE_PRODUCTS[0]!, id: "p-empty", name: "", price: null, updated: "" };
		const all = [...SAMPLE_PRODUCTS, emptyPriceRow];

		// Text operators
		expect(operatorsFor("text")).toEqual(["contains", "notContains", "is", "isNot", "empty", "notEmpty"]);
		expect(
			all
				.filter((r) => matchesFilter(r, nameCol, { id: "1", columnId: "name", operator: "contains", value: "oud" }))
				.map((r) => r.id),
		).toEqual(["p1"]);
		expect(
			all
				.filter((r) =>
					matchesFilter(r, nameCol, { id: "2", columnId: "name", operator: "notContains", value: "oud" }),
				)
				.map((r) => r.id),
		).toEqual(["p2", "p3", "p-empty"]);
		expect(
			all
				.filter((r) =>
					matchesFilter(r, nameCol, { id: "3", columnId: "name", operator: "is", value: "rose attar" }),
				)
				.map((r) => r.id),
		).toEqual(["p2"]);
		expect(
			all
				.filter((r) =>
					matchesFilter(r, nameCol, { id: "4", columnId: "name", operator: "isNot", value: "rose attar" }),
				)
				.map((r) => r.id),
		).toEqual(["p1", "p3", "p-empty"]);
		expect(
			all
				.filter((r) => matchesFilter(r, nameCol, { id: "5", columnId: "name", operator: "empty", value: "" }))
				.map((r) => r.id),
		).toEqual(["p-empty"]);
		expect(
			all
				.filter((r) => matchesFilter(r, nameCol, { id: "6", columnId: "name", operator: "notEmpty", value: "" }))
				.map((r) => r.id),
		).toEqual(["p1", "p2", "p3"]);

		// Number & currency operators (including Arabic-Indic digits)
		expect(operatorsFor("number")).toEqual(["eq", "gt", "lt", "empty", "notEmpty"]);
		expect(operatorsFor("currency")).toEqual(["eq", "gt", "lt", "empty", "notEmpty"]);
		expect(
			all
				.filter((r) => matchesFilter(r, priceCol, { id: "7", columnId: "price", operator: "eq", value: "٢٥٠" }))
				.map((r) => r.id),
		).toEqual(["p3"]);
		expect(
			all
				.filter((r) => matchesFilter(r, priceCol, { id: "8", columnId: "price", operator: "gt", value: "250" }))
				.map((r) => r.id),
		).toEqual(["p1"]);
		expect(
			all
				.filter((r) => matchesFilter(r, stockCol, { id: "9", columnId: "stock", operator: "lt", value: "20" }))
				.map((r) => r.id),
		).toEqual(["p1", "p-empty"]);
		expect(
			all
				.filter((r) => matchesFilter(r, priceCol, { id: "10", columnId: "price", operator: "empty", value: "" }))
				.map((r) => r.id),
		).toEqual(["p-empty"]);
		expect(
			all
				.filter((r) => matchesFilter(r, priceCol, { id: "11", columnId: "price", operator: "notEmpty", value: "" }))
				.map((r) => r.id),
		).toEqual(["p1", "p2", "p3"]);

		// Tag operators
		expect(operatorsFor("tag")).toEqual(["is", "isNot"]);
		expect(
			SAMPLE_PRODUCTS.filter((r) =>
				matchesFilter(r, statusCol, { id: "12", columnId: "status", operator: "is", value: "Live" }),
			).map((r) => r.id),
		).toEqual(["p1"]);
		expect(
			SAMPLE_PRODUCTS.filter((r) =>
				matchesFilter(r, statusCol, { id: "13", columnId: "status", operator: "isNot", value: "Live" }),
			).map((r) => r.id),
		).toEqual(["p2", "p3"]);

		// Boolean operators
		expect(operatorsFor("boolean")).toEqual(["isTrue", "isFalse"]);
		expect(
			SAMPLE_PRODUCTS.filter((r) =>
				matchesFilter(r, boolCol, { id: "14", columnId: "featured", operator: "isTrue", value: "" }),
			).map((r) => r.id),
		).toEqual(["p1", "p3"]);
		expect(
			SAMPLE_PRODUCTS.filter((r) =>
				matchesFilter(r, boolCol, { id: "15", columnId: "featured", operator: "isFalse", value: "" }),
			).map((r) => r.id),
		).toEqual(["p2"]);

		// Date operators
		expect(operatorsFor("date")).toEqual(["is", "before", "after", "empty", "notEmpty"]);
		expect(
			all
				.filter((r) =>
					matchesFilter(r, dateCol, { id: "16", columnId: "updated", operator: "is", value: "2026-12-04" }),
				)
				.map((r) => r.id),
		).toEqual(["p1"]);
		expect(
			all
				.filter((r) =>
					matchesFilter(r, dateCol, { id: "17", columnId: "updated", operator: "before", value: "2026-12-04" }),
				)
				.map((r) => r.id),
		).toEqual(["p2"]);
		expect(
			all
				.filter((r) =>
					matchesFilter(r, dateCol, { id: "18", columnId: "updated", operator: "after", value: "2026-12-04" }),
				)
				.map((r) => r.id),
		).toEqual(["p3"]);
		expect(
			all
				.filter((r) => matchesFilter(r, dateCol, { id: "19", columnId: "updated", operator: "empty", value: "" }))
				.map((r) => r.id),
		).toEqual(["p-empty"]);
		expect(
			all
				.filter((r) =>
					matchesFilter(r, dateCol, { id: "20", columnId: "updated", operator: "notEmpty", value: "" }),
				)
				.map((r) => r.id),
		).toEqual(["p1", "p2", "p3"]);

		// Arabic localized chip value formatting
		expect(formatFilterValue(stockCol, { id: "f1", columnId: "stock", operator: "lt", value: "10" }, "ar")).toBe(
			"١٠",
		);
		expect(formatFilterValue(priceCol, { id: "f2", columnId: "price", operator: "gt", value: "500" }, "ar")).toMatch(
			/٥٠٠/,
		);
	});

	it("keeps the chip and skips client-side filtering when onColumnFilter returns true", () => {
		const onColumnFilter = vi.fn((colId: string) => colId === "status");
		render(
			<RecordTable
				aria-label="Products"
				data={SAMPLE_PRODUCTS}
				getRowId={(r) => r.id}
				columns={COLUMNS}
				defaultFilters={[{ id: "f1", columnId: "status", operator: "is", value: "Draft" }]}
				onColumnFilter={onColumnFilter}
			/>,
		);

		expect(onColumnFilter).toHaveBeenCalledTimes(1);
		expect(onColumnFilter).toHaveBeenCalledWith("status");
		// Chip stays in the filter bar
		const bar = screen.getByRole("region", { name: "Active filters" });
		expect(bar).toHaveTextContent("Status");
		expect(bar).toHaveTextContent("Draft");
		// All 3 rows remain unfiltered because host filters server-side
		const bodyRows = screen.getByRole("grid").querySelectorAll("tbody tr[data-row-id]");
		expect(bodyRows).toHaveLength(3);
	});

	it("opens column menu with Sort, Filter, Hide (disabled on first column), and Totals submenu", async () => {
		const onAggregatesChange = vi.fn();
		render(
			<RecordTable
				aria-label="Products"
				data={SAMPLE_PRODUCTS}
				getRowId={(r) => r.id}
				columns={COLUMNS}
				onAggregatesChange={onAggregatesChange}
			/>,
		);

		// First column cannot be hidden
		const productTh = screen.getByRole("columnheader", { name: "Product" });
		const productBtn = within(productTh).getByRole("button", { name: "Product" });
		fireEvent.click(productBtn);
		const hideFirst = screen.getByRole("menuitem", { name: "Hide column" });
		expect(hideFirst).toHaveAttribute("aria-disabled", "true");
		fireEvent.keyDown(hideFirst, { key: "Escape" });
		await waitFor(() => {
			expect(productBtn).toHaveFocus();
		});

		// Stock column can hide and change totals via submenu (single update, not double)
		const stockTh = screen.getByRole("columnheader", { name: "Stock" });
		fireEvent.click(within(stockTh).getByRole("button", { name: "Stock" }));
		const totalsTrigger = screen.getByRole("menuitem", { name: "Totals" });
		fireEvent.click(totalsTrigger);
		const sumItem = screen.getByRole("menuitemradio", { name: "Sum" });
		fireEvent.click(sumItem);
		expect(onAggregatesChange).toHaveBeenCalledTimes(1);
		expect(onAggregatesChange).toHaveBeenCalledWith({ stock: "sum" });
		// Stock sum: 9 + 100 + 20 = 129
		expect(screen.getByRole("grid").querySelector("tfoot")).toHaveTextContent("129");

		// Hide Stock from column menu
		fireEvent.click(within(stockTh).getByRole("button", { name: "Stock" }));
		fireEvent.click(screen.getByRole("menuitem", { name: "Hide column" }));
		expect(screen.queryByRole("columnheader", { name: "Stock" })).toBeNull();
	});

	it("shows empty slot while keeping header and filter bar when no rows match", () => {
		function Harness() {
			const [filters, setFilters] = useState<ColumnFilter[]>([
				{ id: "f1", columnId: "price", operator: "gt", value: "5000" },
			]);
			return (
				<div>
					<RecordTable.FilterBar columns={COLUMNS} filters={filters} onFiltersChange={setFilters} />
					<RecordTable
						aria-label="Products"
						data={SAMPLE_PRODUCTS}
						getRowId={(r) => r.id}
						columns={COLUMNS}
						filters={filters}
						onFiltersChange={setFilters}
						empty={
							<EmptyState
								title="No products match"
								description="Clear filters to see all products."
								action={
									<Button variant="soft" size="sm" onClick={() => setFilters([])}>
										Clear filters
									</Button>
								}
							/>
						}
					/>
				</div>
			);
		}

		render(<Harness />);

		// Filter button shows count 1
		expect(screen.getByRole("button", { name: /Filter/ })).toHaveTextContent("1");
		// Empty state is shown, header and filter bar stay visible
		expect(screen.getByText("No products match")).toBeInTheDocument();
		expect(screen.getByRole("columnheader", { name: "Product" })).toBeInTheDocument();
		expect(screen.getByRole("region", { name: "Active filters" })).toBeInTheDocument();

		// Clear filters restores all rows
		fireEvent.click(screen.getByRole("button", { name: "Clear filters" }));
		expect(screen.queryByText("No products match")).toBeNull();
		expect(screen.getByRole("grid").querySelectorAll("tbody tr[data-row-id]")).toHaveLength(3);
	});

	it("reorders columns with Alt+ArrowUp/Down in Columns panel with createReorder announcements in LTR and RTL", async () => {
		function Harness({ locale }: { locale: "en" | "ar" }) {
			const [order, setOrder] = useState(COLUMNS.map((c) => c.id));
			const [hidden, setHidden] = useState<string[]>([]);
			return (
				<div>
					<RecordTable.ColumnsButton
						columns={COLUMNS}
						columnOrder={order}
						onColumnOrderChange={setOrder}
						hiddenColumns={hidden}
						onHiddenColumnsChange={setHidden}
						locale={locale}
					/>
					<RecordTable
						aria-label="Products"
						data={SAMPLE_PRODUCTS}
						getRowId={(r) => r.id}
						columns={COLUMNS}
						columnOrder={order}
						onColumnOrderChange={setOrder}
						hiddenColumns={hidden}
						onHiddenColumnsChange={setHidden}
						locale={locale}
					/>
				</div>
			);
		}

		const { unmount } = render(<Harness locale="en" />);
		fireEvent.click(screen.getByRole("button", { name: "Columns" }));

		// First column Switch is disabled and cannot be toggled off
		const productSwitch = screen.getByRole("switch", { name: "Product" });
		expect(productSwitch).toBeDisabled();
		expect(productSwitch).toHaveAttribute("aria-checked", "true");

		// Hide Price via Switch
		const priceSwitch = screen.getByRole("switch", { name: "Price" });
		fireEvent.click(priceSwitch);
		expect(screen.queryByRole("columnheader", { name: "Price" })).toBeNull();
		fireEvent.click(priceSwitch);
		expect(screen.getByRole("columnheader", { name: "Price" })).toBeInTheDocument();

		// Move Status up with Alt+ArrowUp (from index 2 to 1 among movable -> column 3 of 8)
		const statusHandle = screen.getByRole("button", { name: "Reorder column Status" });
		statusHandle.focus();
		fireEvent.keyDown(statusHandle, { key: "ArrowUp", altKey: true });

		const headersAfterUp = screen
			.getAllByRole("columnheader")
			.map((th) => th.getAttribute("data-th"))
			.filter(Boolean);
		expect(headersAfterUp.slice(0, 4)).toEqual(["name", "price", "status", "stock"]);
		await waitFor(() => {
			const liveRegions = Array.from(document.querySelectorAll("[aria-live]"));
			expect(liveRegions.some((el) => el.textContent?.includes("Status"))).toBe(true);
		});

		// Move Status back down with Alt+ArrowDown
		fireEvent.keyDown(statusHandle, { key: "ArrowDown", altKey: true });
		const headersAfterDown = screen
			.getAllByRole("columnheader")
			.map((th) => th.getAttribute("data-th"))
			.filter(Boolean);
		expect(headersAfterDown.slice(0, 4)).toEqual(["name", "price", "stock", "status"]);
		unmount();

		// Arabic RTL announcement uses Arabic-Indic digits
		document.documentElement.setAttribute("dir", "rtl");
		document.documentElement.setAttribute("lang", "ar");
		render(<Harness locale="ar" />);
		fireEvent.click(screen.getByRole("button", { name: "الأعمدة" }));
		const arStatusHandle = screen.getByRole("button", { name: "إعادة ترتيب عمود Status" });
		arStatusHandle.focus();
		fireEvent.keyDown(arStatusHandle, { key: "ArrowUp", altKey: true });
		await waitFor(() => {
			const liveRegions = Array.from(document.querySelectorAll("[aria-live]"));
			expect(
				liveRegions.some(
					(el) => /نُقل عمود Status/.test(el.textContent ?? "") && /[٠-٩]/.test(el.textContent ?? ""),
				),
			).toBe(true);
		});
	});

	it("supports controlled and uncontrolled filters, columnOrder, and hiddenColumns", () => {
		const onFiltersChange = vi.fn();
		const onColumnOrderChange = vi.fn();
		const onHiddenColumnsChange = vi.fn();

		// Uncontrolled defaults
		const { unmount } = render(
			<RecordTable
				aria-label="Uncontrolled"
				data={SAMPLE_PRODUCTS}
				getRowId={(r) => r.id}
				columns={COLUMNS}
				defaultFilters={[{ id: "f1", columnId: "status", operator: "is", value: "Live" }]}
				defaultColumnOrder={["name", "stock", "price", "status"]}
				defaultHiddenColumns={["url", "owner"]}
				onFiltersChange={onFiltersChange}
				onColumnOrderChange={onColumnOrderChange}
				onHiddenColumnsChange={onHiddenColumnsChange}
			/>,
		);

		expect(screen.getByRole("grid").querySelectorAll("tbody tr[data-row-id]")).toHaveLength(1);
		const headers = screen
			.getAllByRole("columnheader")
			.map((th) => th.getAttribute("data-th"))
			.filter(Boolean);
		expect(headers.slice(0, 3)).toEqual(["name", "stock", "price"]);
		expect(headers).not.toContain("url");
		expect(headers).not.toContain("owner");

		fireEvent.click(screen.getByRole("button", { name: "Clear" }));
		expect(onFiltersChange).toHaveBeenCalledWith([]);
		expect(screen.getByRole("grid").querySelectorAll("tbody tr[data-row-id]")).toHaveLength(3);
		unmount();

		// Controlled state
		const filters: ColumnFilter[] = [{ id: "f2", columnId: "featured", operator: "isFalse", value: "" }];
		render(
			<RecordTable
				aria-label="Controlled"
				data={SAMPLE_PRODUCTS}
				getRowId={(r) => r.id}
				columns={COLUMNS}
				filters={filters}
				columnOrder={["name", "status", "price"]}
				hiddenColumns={["stock"]}
				onFiltersChange={onFiltersChange}
			/>,
		);
		expect(screen.getByRole("grid").querySelectorAll("tbody tr[data-row-id]")).toHaveLength(1);
		expect(screen.queryByRole("columnheader", { name: "Stock" })).toBeNull();
	});

	it("rejects empty values for text value operators in FilterEditor", () => {
		const onFiltersChange = vi.fn();
		render(
			<div>
				<RecordTable.FilterBar columns={COLUMNS} onFiltersChange={onFiltersChange} />
				<RecordTable
					aria-label="Products"
					data={SAMPLE_PRODUCTS}
					getRowId={(r) => r.id}
					columns={COLUMNS}
					onFiltersChange={onFiltersChange}
				/>
			</div>,
		);

		fireEvent.click(screen.getByRole("button", { name: "Filter" }));
		const input = screen.getByLabelText("Value for Product");
		// Submitting empty value shows Field error and does not add a chip
		fireEvent.click(screen.getByRole("button", { name: "Apply filter" }));
		expect(onFiltersChange).not.toHaveBeenCalled();
		expect(screen.getByText("Enter a value")).toBeInTheDocument();
		expect(input).toHaveAttribute("aria-invalid", "true");

		// Whitespace-only is also rejected
		fireEvent.change(input, { target: { value: "   " } });
		fireEvent.click(screen.getByRole("button", { name: "Apply filter" }));
		expect(onFiltersChange).not.toHaveBeenCalled();
		expect(screen.getByText("Enter a value")).toBeInTheDocument();

		// Valid non-empty value applies
		fireEvent.change(input, { target: { value: "Oud" } });
		fireEvent.click(screen.getByRole("button", { name: "Apply filter" }));
		expect(onFiltersChange).toHaveBeenCalledTimes(1);
	});
});

describe("RecordTable agent column", () => {
	afterEach(cleanup);

	type AgentRow = {
		id: string;
		name: string;
		desc: string;
		state: AgentCellState;
	};

	const AGENT_ROWS: AgentRow[] = [
		{ id: "r1", name: "Royal Cambodian Oud", desc: "Rich woody oud for formal occasions.", state: "done" },
		{ id: "r2", name: "Najdi Bisht Abaya", desc: "", state: "running" },
		{ id: "r3", name: "Amber Bukhoor", desc: "", state: "queued" },
		{ id: "r4", name: "Khawlani Arabica", desc: "", state: "failed" },
	];

	function makeColumns(overrides?: Partial<RecordColumn<AgentRow>>): RecordColumn<AgentRow>[] {
		return [
			{ id: "name", header: "Product", type: "text", accessor: (r) => r.name },
			{
				id: "arabicDesc",
				header: "Arabic description",
				type: "agent",
				squadmate: "alexandria",
				accessor: (r) => r.desc,
				agentState: (r) => r.state,
				...overrides,
			},
		];
	}

	it("renders done, running, queued, and failed states in words with title and controls", () => {
		const { container } = render(
			<RecordTable aria-label="Products" data={AGENT_ROWS} getRowId={(r) => r.id} columns={makeColumns()} />,
		);

		const doneText = screen.getByText("Rich woody oud for formal occasions.");
		expect(doneText).toHaveAttribute("dir", "auto");
		expect(doneText).toHaveAttribute("title", "Rich woody oud for formal occasions.");

		const runningCell = container.querySelector('[data-agent-state="running"]') as HTMLElement;
		expect(runningCell).not.toBeNull();
		expect(runningCell.querySelector('[data-slot="skeleton"]')).not.toBeNull();
		expect(within(runningCell).getByText("Running")).toBeInTheDocument();

		const queuedCell = container.querySelector('[data-agent-state="queued"]') as HTMLElement;
		expect(queuedCell).not.toBeNull();
		expect(queuedCell.querySelector("svg")).not.toBeNull();
		expect(within(queuedCell).getByText("Queued")).toBeInTheDocument();

		const failedCell = container.querySelector('[data-agent-state="failed"]') as HTMLElement;
		expect(failedCell).not.toBeNull();
		expect(within(failedCell).getByText("Failed")).toBeInTheDocument();
		expect(within(failedCell).getByRole("button", { name: /Retry/ })).toBeInTheDocument();
	});

	it('gives done-state agent text dir="auto" and preserves full text in title', () => {
		const arabicDesc = "عود كمبودي فاخر بعبق خشبي دافئ يدوم طويلاً للمناسبات الرسمية.";
		render(
			<RecordTable
				aria-label="Products"
				data={[{ id: "r1", name: "Royal Cambodian Oud", desc: arabicDesc, state: "done" }]}
				getRowId={(r) => r.id}
				columns={makeColumns()}
				locale="en"
			/>,
		);

		const doneText = screen.getByText(arabicDesc);
		expect(doneText).toHaveAttribute("dir", "auto");
		expect(doneText).toHaveAttribute("title", arabicDesc);
	});

	it("uses one polite live region per table and announces state changes", () => {
		const { container, rerender } = render(
			<RecordTable aria-label="Products" data={AGENT_ROWS} getRowId={(r) => r.id} columns={makeColumns()} />,
		);

		const liveRegions = container.querySelectorAll('[data-slot="record-table-agent-live"]');
		expect(liveRegions).toHaveLength(1);
		const live = liveRegions[0] as HTMLElement;
		expect(live).toHaveAttribute("role", "status");
		expect(live).toHaveAttribute("aria-live", "polite");
		expect(live.textContent).toBe("");

		const updated: AgentRow[] = AGENT_ROWS.map((row) =>
			row.id === "r2" ? { ...row, state: "done", desc: "Flowing Najdi bisht abaya." } : row,
		);
		rerender(<RecordTable aria-label="Products" data={updated} getRowId={(r) => r.id} columns={makeColumns()} />);
		expect(live.textContent).toContain("Najdi Bisht Abaya");
		expect(live.textContent).toContain("Arabic description");
		expect(live.textContent).toContain("Done");
	});

	it("renders localized Arabic coverage and agent state labels", () => {
		const { container } = render(
			<RecordTable
				aria-label="المنتجات"
				locale="ar"
				data={AGENT_ROWS}
				getRowId={(r) => r.id}
				columns={makeColumns({ header: "الوصف العربي", running: true })}
			/>,
		);

		const coverage = container.querySelector('[data-slot="record-table-agent-coverage"]');
		expect(coverage?.textContent).toBe("١/٤");
		expect(screen.getByRole("button", { name: "إيقاف الوصف العربي، ١/٤" })).toBeInTheDocument();
		expect(screen.getByText("قيد العمل")).toBeInTheDocument();
		expect(screen.getByText("في الانتظار")).toBeInTheDocument();
		expect(screen.getByText("فشل")).toBeInTheDocument();
		expect(screen.getByRole("button", { name: /إعادة/ })).toBeInTheDocument();
	});

	it("calls host onRun, onPause, and onCellRetry without mutating state itself", () => {
		const onRun = vi.fn();
		const onPause = vi.fn();
		const onCellRetry = vi.fn();

		const { container, rerender } = render(
			<RecordTable
				aria-label="Products"
				data={AGENT_ROWS}
				getRowId={(r) => r.id}
				columns={makeColumns({ running: false, onRun, onPause })}
				onCellRetry={onCellRetry}
			/>,
		);

		const coverage = container.querySelector('[data-slot="record-table-agent-coverage"]');
		expect(coverage?.textContent).toBe("1/4");

		const runBtn = screen.getByRole("button", { name: "Run Arabic description, 1/4" });
		fireEvent.click(runBtn);
		expect(onRun).toHaveBeenCalledTimes(1);
		expect(onPause).not.toHaveBeenCalled();
		// Still shows Run because the table never starts work by itself
		expect(screen.getByRole("button", { name: "Run Arabic description, 1/4" })).toBeInTheDocument();

		const retryBtn = screen.getByRole("button", { name: "Retry Arabic description for Khawlani Arabica" });
		fireEvent.click(retryBtn);
		expect(onCellRetry).toHaveBeenCalledWith("r4", "arabicDesc");
		expect(container.querySelector('[data-agent-state="failed"]')).not.toBeNull();

		rerender(
			<RecordTable
				aria-label="Products"
				data={AGENT_ROWS}
				getRowId={(r) => r.id}
				columns={makeColumns({ running: true, onRun, onPause })}
				onCellRetry={onCellRetry}
			/>,
		);
		const pauseBtn = screen.getByRole("button", { name: "Pause Arabic description, 1/4" });
		expect(pauseBtn).toHaveAttribute("data-running", "");
		fireEvent.click(pauseBtn);
		expect(onPause).toHaveBeenCalledTimes(1);
	});

	it("activates Run/Pause and Retry via keyboard within one grid Tab stop and ignores editing", () => {
		const onRun = vi.fn();
		const onCellRetry = vi.fn();
		const onCellCommit = vi.fn();

		const { container } = render(
			<RecordTable
				aria-label="Products"
				data={AGENT_ROWS}
				getRowId={(r) => r.id}
				columns={makeColumns({ editable: true, running: false, onRun })}
				onCellRetry={onCellRetry}
				onCellCommit={onCellCommit}
			/>,
		);

		// Buttons inside grid cells keep tabIndex=-1 so the grid stays one Tab stop
		const runBtn = screen.getByRole("button", { name: "Run Arabic description, 1/4" });
		const retryBtn = screen.getByRole("button", { name: "Retry Arabic description for Khawlani Arabica" });
		expect(runBtn).toHaveAttribute("tabindex", "-1");
		expect(retryBtn).toHaveAttribute("tabindex", "-1");

		// Enter and Space on agent header activate Run
		const agentTh = container.querySelector('th[data-th="arabicDesc"]') as HTMLElement;
		fireEvent.keyDown(agentTh, { key: "Enter" });
		fireEvent.keyDown(agentTh, { key: " " });
		expect(onRun).toHaveBeenCalledTimes(2);

		// Enter and Space on failed agent cell activate Retry
		const failedTd = container.querySelector('tr[data-row-id="r4"] td[data-col="arabicDesc"]') as HTMLElement;
		expect(failedTd).not.toHaveAttribute("data-editable");
		fireEvent.keyDown(failedTd, { key: "Enter" });
		fireEvent.keyDown(failedTd, { key: " " });
		expect(onCellRetry).toHaveBeenCalledTimes(2);
		expect(onCellRetry).toHaveBeenCalledWith("r4", "arabicDesc");

		// Editing never opens on an agent cell (click, Enter, F2, typing)
		const doneTd = container.querySelector('tr[data-row-id="r1"] td[data-col="arabicDesc"]') as HTMLElement;
		fireEvent.click(doneTd);
		fireEvent.keyDown(doneTd, { key: "Enter" });
		fireEvent.keyDown(doneTd, { key: "F2" });
		fireEvent.keyDown(doneTd, { key: "a" });
		expect(container.querySelector('[data-slot="record-table-editor"]')).toBeNull();
		expect(onCellCommit).not.toHaveBeenCalled();
	});

	it("preserves header title and accessible name at both default wide and explicit narrow widths", () => {
		const { container, rerender } = render(
			<RecordTable aria-label="Products" data={AGENT_ROWS} getRowId={(r) => r.id} columns={makeColumns()} />,
		);

		const wideHeader = screen.getByRole("columnheader", { name: /Arabic description/ });
		expect(wideHeader).toBeInTheDocument();
		const wideName = container.querySelector(".ts-rt-th__agent-name");
		expect(wideName).toHaveAttribute("title", "Arabic description");
		expect(wideName?.textContent).toBe("Arabic description");

		// Default agent col width is wider than standard columns
		const cols = container.querySelectorAll("colgroup col");
		const agentCol = cols[cols.length - 1] as HTMLElement;
		const regularCol = cols[1] as HTMLElement;
		const regularWidth = Number.parseInt(
			regularCol.style.inlineSize || regularCol.style.getPropertyValue("--ts-rt-col-width"),
			10,
		);
		expect(Number.parseInt(agentCol.style.inlineSize, 10)).toBeGreaterThan(regularWidth);

		// Narrow width still keeps full title and accessible name
		rerender(
			<RecordTable
				aria-label="Products"
				data={AGENT_ROWS}
				getRowId={(r) => r.id}
				columns={makeColumns({ width: 160 })}
			/>,
		);
		const narrowHeader = screen.getByRole("columnheader", { name: /Arabic description/ });
		expect(narrowHeader).toBeInTheDocument();
		const narrowName = container.querySelector(".ts-rt-th__agent-name");
		expect(narrowName).toHaveAttribute("title", "Arabic description");
		expect(screen.getByRole("button", { name: "Run Arabic description, 1/4" })).toBeInTheDocument();
		expect(container.querySelector('[data-slot="record-table-agent-coverage"]')?.textContent).toBe("1/4");
	});

	it("calls column and table onCellRetry when clicking Retry in a first-column agent cell", () => {
		const tableRetry = vi.fn();
		const columnRetry = vi.fn();
		const onRowOpen = vi.fn();

		const makeFirstColAgent = (overrides?: Partial<RecordColumn<AgentRow>>): RecordColumn<AgentRow>[] => {
			const [nameCol, agentCol] = makeColumns(overrides);
			return [agentCol!, nameCol!];
		};

		const { rerender } = render(
			<RecordTable
				aria-label="Products"
				data={AGENT_ROWS}
				getRowId={(r) => r.id}
				columns={makeFirstColAgent()}
				onCellRetry={tableRetry}
			/>,
		);

		fireEvent.click(screen.getByRole("button", { name: "Retry Arabic description" }));
		expect(tableRetry).toHaveBeenCalledExactlyOnceWith("r4", "arabicDesc");

		tableRetry.mockClear();
		rerender(
			<RecordTable
				aria-label="Products"
				data={AGENT_ROWS}
				getRowId={(r) => r.id}
				columns={makeFirstColAgent({ onCellRetry: columnRetry })}
				onCellRetry={tableRetry}
				onRowOpen={onRowOpen}
			/>,
		);

		fireEvent.click(screen.getByRole("button", { name: "Retry Arabic description" }));
		expect(columnRetry).toHaveBeenCalledExactlyOnceWith("r4", "arabicDesc");
		expect(tableRetry).not.toHaveBeenCalled();
		expect(onRowOpen).not.toHaveBeenCalled();
	});
});

describe("RecordTable Calm look (D54)", () => {
	afterEach(cleanup);

	type CalmRow = {
		id: string;
		name: string;
		img?: string | null;
		price: number;
		status: string;
		category: string;
		featured: boolean;
	};

	const CALM_ROWS: CalmRow[] = [
		{
			id: "c1",
			name: "Royal Cambodian Oud",
			img: "https://example.com/oud.webp",
			price: 890,
			status: "live",
			category: "perfume",
			featured: true,
		},
		{
			id: "c2",
			name: "Taif Rose Attar",
			img: null,
			price: 640,
			status: "oos",
			category: "low",
			featured: false,
		},
	];

	const CALM_COLUMNS: RecordColumn<CalmRow>[] = [
		{ id: "product", header: "Product", type: "text", thumbnail: (r) => r.img, accessor: (r) => r.name },
		{
			id: "price",
			header: "Price",
			type: "currency",
			currency: "SAR",
			currencyInHeader: true,
			editable: true,
			accessor: (r) => r.price,
		},
		{
			id: "status",
			header: "Status",
			type: "tag",
			status: true,
			editable: true,
			accessor: (r) => r.status,
			options: [
				{ value: "live", label: "Live", tone: "success" },
				{ value: "oos", label: "Out of stock", tone: "danger" },
			],
		},
		{
			id: "category",
			header: "Category",
			type: "tag",
			editable: true,
			accessor: (r) => r.category,
			options: [
				{ value: "perfume", label: "Perfume", tone: "default" },
				{ value: "low", label: "Low stock", tone: "warning" },
			],
		},
		{ id: "featured", header: "Featured", type: "boolean", editable: true, accessor: (r) => r.featured },
	];

	it("supports uncontrolled and controlled density with comfortable as default", () => {
		const { rerender } = render(
			<RecordTable aria-label="Calm products" data={CALM_ROWS} getRowId={(r) => r.id} columns={CALM_COLUMNS} />,
		);
		expect(screen.getByRole("grid", { name: "Calm products" })).toHaveAttribute("data-density", "comfortable");

		const onDensityChange = vi.fn();
		function ControlledWrapper() {
			const [density, setDensity] = useState<"comfortable" | "compact">("comfortable");
			return (
				<div>
					<RecordTable.ColumnsButton
						columns={CALM_COLUMNS}
						density={density}
						onDensityChange={(next) => {
							setDensity(next);
							onDensityChange(next);
						}}
					/>
					<RecordTable
						aria-label="Controlled density"
						data={CALM_ROWS}
						getRowId={(r) => r.id}
						columns={CALM_COLUMNS}
						density={density}
						onDensityChange={setDensity}
					/>
				</div>
			);
		}
		rerender(<ControlledWrapper />);
		const grid = screen.getByRole("grid", { name: "Controlled density" });
		expect(grid).toHaveAttribute("data-density", "comfortable");

		fireEvent.click(screen.getByRole("button", { name: "Columns" }));
		const group = screen.getByRole("radiogroup", { name: "Row density" });
		expect(group).toHaveAttribute("data-slot", "segmented-control");
		expect(group.closest('[data-slot="record-table-density-group"]')).not.toBeNull();
		expect(group.querySelector('[data-slot="segmented-control-indicator"]')).toBeInTheDocument();
		const comfortableRadio = within(group).getByRole("radio", { name: "Comfortable" });
		const compactRadio = within(group).getByRole("radio", { name: "Compact" });
		expect(comfortableRadio).toHaveAttribute("aria-checked", "true");
		expect(comfortableRadio).toHaveAttribute("tabindex", "0");
		expect(compactRadio).toHaveAttribute("aria-checked", "false");
		expect(compactRadio).toHaveAttribute("tabindex", "-1");

		fireEvent.click(compactRadio);
		expect(onDensityChange).toHaveBeenCalledTimes(1);
		expect(onDensityChange).toHaveBeenCalledWith("compact");
		expect(grid).toHaveAttribute("data-density", "compact");
		expect(compactRadio).toHaveAttribute("aria-checked", "true");
		expect(compactRadio).toHaveAttribute("tabindex", "0");
		expect(comfortableRadio).toHaveAttribute("aria-checked", "false");
		expect(comfortableRadio).toHaveAttribute("tabindex", "-1");
	});

	it.each(["ltr", "rtl"] as const)(
		"switches density with direction-aware arrow keys and context path in %s",
		async (dir) => {
			const locale = dir === "rtl" ? "ar" : "en";
			const onDensityChange = vi.fn();
			render(
				<div dir={dir}>
					<RecordTable
						aria-label="Context density"
						locale={locale}
						data={CALM_ROWS}
						getRowId={(r) => r.id}
						columns={CALM_COLUMNS}
						onDensityChange={onDensityChange}
					>
						<RecordTable.Footer>
							<RecordTable.ColumnsButton />
						</RecordTable.Footer>
					</RecordTable>
				</div>,
			);

			const grid = screen.getByRole("grid", { name: "Context density" });
			expect(grid).toHaveAttribute("data-density", "comfortable");

			fireEvent.click(screen.getByRole("button", { name: dir === "rtl" ? "الأعمدة" : "Columns" }));
			const group = screen.getByRole("radiogroup", { name: dir === "rtl" ? "كثافة الصفوف" : "Row density" });
			const comfortable = within(group).getByRole("radio", { name: dir === "rtl" ? "مريح" : "Comfortable" });
			const compact = within(group).getByRole("radio", { name: dir === "rtl" ? "مضغوط" : "Compact" });

			expect(comfortable).toHaveAttribute("aria-checked", "true");
			expect(comfortable).toHaveAttribute("tabindex", "0");
			expect(compact).toHaveAttribute("tabindex", "-1");

			comfortable.focus();
			fireEvent.keyDown(comfortable, { key: dir === "ltr" ? "ArrowRight" : "ArrowLeft" });
			await waitFor(() => expect(compact).toHaveFocus());
			expect(compact).toHaveAttribute("aria-checked", "true");
			expect(comfortable).toHaveAttribute("aria-checked", "false");
			expect(grid).toHaveAttribute("data-density", "compact");
			expect(onDensityChange).toHaveBeenCalledTimes(1);
			expect(onDensityChange).toHaveBeenLastCalledWith("compact");

			fireEvent.keyDown(compact, { key: dir === "ltr" ? "ArrowLeft" : "ArrowRight" });
			await waitFor(() => expect(comfortable).toHaveFocus());
			expect(comfortable).toHaveAttribute("aria-checked", "true");
			expect(compact).toHaveAttribute("aria-checked", "false");
			expect(grid).toHaveAttribute("data-density", "comfortable");
			expect(onDensityChange).toHaveBeenCalledTimes(2);
			expect(onDensityChange).toHaveBeenLastCalledWith("comfortable");
		},
	);

	it("renders image thumbnail when provided and falls back to one-letter tile when missing or broken", () => {
		render(<RecordTable aria-label="Thumbs" data={CALM_ROWS} getRowId={(r) => r.id} columns={CALM_COLUMNS} />);
		const grid = screen.getByRole("grid", { name: "Thumbs" });
		const thumbs = grid.querySelectorAll<HTMLElement>('[data-slot="record-table-thumbnail"]');
		expect(thumbs).toHaveLength(2);
		const img = thumbs[0]!.querySelector("img");
		expect(img).not.toBeNull();
		expect(img).toHaveAttribute("src", "https://example.com/oud.webp");
		expect(thumbs[1]).toHaveTextContent("T");

		// Broken image falls back to one-letter tile
		fireEvent.error(img!);
		expect(thumbs[0]!.querySelector("img")).toBeNull();
		expect(thumbs[0]).toHaveTextContent("R");
	});

	it("uses Badge only for status tag columns and plain coloured text for other tag columns", () => {
		render(<RecordTable aria-label="Tags" data={CALM_ROWS} getRowId={(r) => r.id} columns={CALM_COLUMNS} />);
		const grid = screen.getByRole("grid", { name: "Tags" });
		const statusCell = grid.querySelector('[data-row-id="c1"] [data-col="status"]')!;
		expect(statusCell.querySelector('[data-slot="badge"]')).toHaveTextContent("Live");

		const catCell1 = grid.querySelector('[data-row-id="c1"] [data-col="category"]')!;
		expect(catCell1.querySelector('[data-slot="badge"]')).toBeNull();
		expect(catCell1).toHaveTextContent("Perfume");

		const catCell2 = grid.querySelector('[data-row-id="c2"] [data-col="category"]')!;
		expect(catCell2.querySelector('[data-slot="badge"]')).toBeNull();
		expect(catCell2.querySelector(".ts-rt-tag-text")).toHaveAttribute("data-tone", "warning");
	});

	it("renders muted check for true boolean, blank for false, and toggles via pointer and keyboard", () => {
		const onCommit = vi.fn();
		render(
			<RecordTable
				aria-label="Booleans"
				data={CALM_ROWS}
				getRowId={(r) => r.id}
				columns={CALM_COLUMNS}
				onCellCommit={onCommit}
			/>,
		);
		const grid = screen.getByRole("grid", { name: "Booleans" });
		const trueCell = grid.querySelector<HTMLElement>('[data-row-id="c1"] [data-col="featured"]')!;
		const falseCell = grid.querySelector<HTMLElement>('[data-row-id="c2"] [data-col="featured"]')!;

		expect(trueCell.querySelector('[data-slot="record-table-bool-mark"]')).not.toBeNull();
		expect(within(trueCell).getByRole("checkbox", { name: "Featured: True" })).toHaveAttribute(
			"aria-checked",
			"true",
		);

		expect(falseCell.querySelector('[data-slot="record-table-bool-mark"]')).toBeNull();
		expect(within(falseCell).getByRole("checkbox", { name: "Featured: False" })).toHaveAttribute(
			"aria-checked",
			"false",
		);

		fireEvent.click(trueCell);
		expect(onCommit).toHaveBeenCalledWith("c1", "featured", false);

		fireEvent.keyDown(falseCell, { key: " " });
		expect(onCommit).toHaveBeenCalledWith("c2", "featured", true);
	});

	it("shows no active-cell ring at rest and shows it after click or keyboard focus", () => {
		render(<RecordTable aria-label="Ring" data={CALM_ROWS} getRowId={(r) => r.id} columns={CALM_COLUMNS} />);
		const grid = screen.getByRole("grid", { name: "Ring" });
		// No active-cell ring at rest, but one Tab stop still exists
		expect(grid.querySelectorAll("[data-active]")).toHaveLength(0);
		expect(grid.querySelectorAll('[tabindex="0"]')).toHaveLength(1);

		// Clicking a cell activates the ring
		const cell = grid.querySelector<HTMLElement>('[data-cell="0:0"]')!;
		fireEvent.click(cell);
		expect(cell).toHaveAttribute("data-active", "");
	});

	it("shows a controlled active-cell ring only after interaction", () => {
		render(
			<RecordTable
				aria-label="Controlled ring"
				data={CALM_ROWS}
				getRowId={(r) => r.id}
				columns={CALM_COLUMNS}
				activeCell={{ rowId: "c1", columnId: "product" }}
			/>,
		);
		const grid = screen.getByRole("grid", { name: "Controlled ring" });
		expect(grid.querySelectorAll("[data-active]")).toHaveLength(0);
		expect(grid.querySelectorAll('[tabindex="0"]')).toHaveLength(1);

		const cell = grid.querySelector<HTMLElement>('[data-cell="0:0"]')!;
		fireEvent.click(cell);
		expect(cell).toHaveAttribute("data-active", "");
	});

	it("places currency unit in header with plain numbers in cells in English and Arabic", () => {
		const { rerender } = render(
			<RecordTable aria-label="Prices" data={CALM_ROWS} getRowId={(r) => r.id} columns={CALM_COLUMNS} locale="en" />,
		);
		const enGrid = screen.getByRole("grid", { name: "Prices" });
		expect(enGrid.querySelector('th[data-th="price"]')).toHaveTextContent("Price · SAR");
		expect(enGrid.querySelector('[data-row-id="c1"] [data-col="price"]')).toHaveTextContent("890.00");
		expect(enGrid.querySelector('[data-row-id="c1"] [data-col="price"]')?.textContent).not.toContain("SAR");

		rerender(
			<RecordTable
				aria-label="الأسعار"
				data={CALM_ROWS}
				getRowId={(r) => r.id}
				columns={CALM_COLUMNS.map((c) => (c.id === "price" ? { ...c, header: "السعر" } : c))}
				locale="ar"
			/>,
		);
		const arGrid = screen.getByRole("grid", { name: "الأسعار" });
		expect(arGrid.querySelector('th[data-th="price"]')).toHaveTextContent("السعر · ر.س.");
		expect(arGrid.querySelector('[data-row-id="c1"] [data-col="price"]')).toHaveTextContent("٨٩٠٫٠٠");
	});

	it("keeps totals off by default until host or user enables an aggregate", () => {
		const { rerender } = render(
			<RecordTable aria-label="No totals" data={CALM_ROWS} getRowId={(r) => r.id} columns={CALM_COLUMNS} />,
		);
		const grid = screen.getByRole("grid", { name: "No totals" });
		expect(grid.querySelector("tfoot")).toBeNull();

		rerender(
			<RecordTable
				aria-label="No totals"
				data={CALM_ROWS}
				getRowId={(r) => r.id}
				columns={CALM_COLUMNS}
				aggregates={{ price: "avg" }}
			/>,
		);
		expect(grid.querySelector("tfoot")).not.toBeNull();
		expect(grid.querySelector("tfoot")).toHaveTextContent("Avg 765.00");
	});

	it("caps narrow pinned first-column CSS variables at 184px while keeping desktop width and full text title", () => {
		const wideColumns: RecordColumn<CalmRow>[] = [{ ...CALM_COLUMNS[0]!, width: 244 }, ...CALM_COLUMNS.slice(1)];
		const { container } = render(
			<RecordTable aria-label="Wide products" data={CALM_ROWS} getRowId={(r) => r.id} columns={wideColumns} />,
		);
		const scroll = container.querySelector(".ts-rt-scroll") as HTMLElement;
		const table = container.querySelector(".ts-rt-table") as HTMLElement;
		const firstCol = container.querySelector("colgroup col.ts-rt-col-first") as HTMLElement;
		expect(firstCol.style.getPropertyValue("--ts-rt-col-width")).toBe("244px");
		expect(scroll.style.getPropertyValue("--ts-rt-pinned-inline-start")).toBe("284px");
		expect(scroll.style.getPropertyValue("--ts-rt-pinned-inline-start-narrow")).toBe("224px");
		const wideMin = Number.parseInt(table.style.getPropertyValue("--ts-rt-table-min-inline"), 10);
		const narrowMin = Number.parseInt(table.style.getPropertyValue("--ts-rt-table-min-inline-narrow"), 10);
		expect(wideMin - narrowMin).toBe(60);

		const titleEl = container.querySelector(`[data-row-id="c1"] [data-col="${wideColumns[0]!.id}"] .ts-rt-trunc`);
		expect(titleEl).toHaveAttribute("title", "Royal Cambodian Oud");
	});
});
