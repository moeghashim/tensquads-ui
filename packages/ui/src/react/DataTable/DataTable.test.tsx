import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Slider, SliderControl, SliderIndicator, SliderThumb, SliderTrack } from "../Slider/Slider.js";
import { DataTable, EntityCell, PersonCell, StackCell, StatusCell } from "./DataTable.js";

afterEach(cleanup);

describe("DataTable", () => {
	const columns = [
		{ key: "company", label: "Company" },
		{ key: "amount", label: "Amount", align: "end" as const },
	];
	const rows = [
		{
			id: "a",
			cells: {
				company: <EntityCell initials="AC" name="Acme" detail="DS / Demo store / Reach $1M in annual sales" />,
				amount: "$149",
			},
		},
	];
	it("selects by mouse and keyboard and exposes the full detail title", () => {
		const onRowSelect = vi.fn();
		render(<DataTable caption="Companies" columns={columns} rows={rows} onRowSelect={onRowSelect} />);
		const row = screen.getByRole("row", { name: /Acme/ });
		fireEvent.click(row);
		expect(onRowSelect).toHaveBeenCalledWith("a");
		fireEvent.keyDown(row, { key: "Enter" });
		expect(onRowSelect).toHaveBeenCalledTimes(2);
		expect(screen.getByText(/Reach \$1M/)).toHaveAttribute("title", "DS / Demo store / Reach $1M in annual sales");
	});

	it("derives entity initials from the first two words", () => {
		const { getByText } = render(<EntityCell initials="No" name="Northstar Goods" detail="Store" />);
		expect(getByText("NG")).toBeInTheDocument();
	});

	it("skips words that do not start with a letter when deriving initials", () => {
		render(
			<>
				<EntityCell name="Amber & Musk Bukhoor 60g" detail="Perfume" />
				<EntityCell name="عود & مسك ٦٠ جم" detail="عطور" />
			</>,
		);
		expect(screen.getByText("AM")).toBeInTheDocument();
		expect(screen.getByText("عم")).toBeInTheDocument();
	});

	it("renders an informational status as an info Badge", () => {
		render(<StatusCell label="Processing" tone="info" />);
		expect(screen.getByText("Processing")).toHaveAttribute("data-slot", "badge");
		expect(screen.getByText("Processing")).toHaveClass("ts-badge--info");
	});
	it.each(["ltr", "rtl"] as const)("preserves cell keyboard defaults and row selection in %s", (dir) => {
		const onRowSelect = vi.fn();
		render(
			<div dir={dir}>
				<DataTable
					caption="Companies"
					columns={columns}
					rows={[
						{
							id: "controls",
							cells: {
								company: <button type="button">Open company</button>,
								amount: <input aria-label="Company note" />,
							},
						},
					]}
					onRowSelect={onRowSelect}
				/>
			</div>,
		);
		const row = screen.getByRole("row", { name: /Open company/ });
		for (const control of [screen.getByRole("button"), screen.getByRole("textbox")]) {
			control.focus();
			for (const key of ["Enter", " "]) {
				expect(fireEvent.keyDown(control, { key })).toBe(true);
				expect(onRowSelect).not.toHaveBeenCalled();
			}
		}
		row.focus();
		for (const key of ["Enter", " "]) {
			onRowSelect.mockClear();
			expect(fireEvent.keyDown(row, { key })).toBe(false);
			expect(onRowSelect).toHaveBeenCalledExactlyOnceWith("controls");
		}
	});

	it("retains the full secondary text in every truncated cell helper", () => {
		render(
			<>
				<EntityCell initials="AC" name="Acme" detail="Full company description" />
				<PersonCell name="Maya" email="maya@example.com" />
				<StackCell primary="$149 / mo" secondary="Billed monthly under the company subscription" />
			</>,
		);
		for (const text of [
			"Full company description",
			"maya@example.com",
			"Billed monthly under the company subscription",
		]) {
			expect(screen.getByText(text)).toHaveAttribute("title", text);
		}
	});
});

describe("DataTable sort, pin and row controls", () => {
	const columns = [
		{ key: "store", label: "Store", sortable: true },
		{ key: "orders", label: "Orders", sortable: true },
		{ key: "action", label: "Action", pinned: "end" as const },
	];
	const rows = [{ id: "a", cells: { store: "Harbor Grill", orders: "894", action: "Open" } }];

	it("marks the sorted column and asks the host for the next sort", () => {
		const onSortChange = vi.fn();
		const view = render(
			<DataTable
				caption="Stores"
				columns={columns}
				rows={rows}
				sort={{ key: "orders", direction: "desc" }}
				onSortChange={onSortChange}
			/>,
		);
		const header = (name: string) => screen.getByRole("columnheader", { name });
		expect(header("Orders")).toHaveAttribute("aria-sort", "descending");
		expect(header("Store")).toHaveAttribute("aria-sort", "none");
		expect(header("Action")).not.toHaveAttribute("aria-sort");
		fireEvent.click(screen.getByRole("button", { name: "Orders" }));
		expect(onSortChange).toHaveBeenLastCalledWith({ key: "orders", direction: "asc" });
		fireEvent.click(screen.getByRole("button", { name: "Store" }));
		expect(onSortChange).toHaveBeenLastCalledWith({ key: "store", direction: "asc" });
		view.rerender(
			<DataTable caption="Stores" columns={columns} rows={rows} sort={{ key: "orders", direction: "asc" }} />,
		);
		expect(header("Orders")).toHaveAttribute("aria-sort", "ascending");
		expect(header("Action")).toHaveClass("is-pinned");
		expect(screen.getByRole("cell", { name: "Open" })).toHaveClass("is-pinned");
	});

	it("renders plain headers without the new props", () => {
		const { container } = render(
			<DataTable caption="Stores" columns={[{ key: "store", label: "Store" }]} rows={rows} />,
		);
		const header = screen.getByRole("columnheader", { name: "Store" });
		expect(header).toHaveAttribute("scope", "col");
		expect(header).not.toHaveAttribute("aria-sort");
		expect(screen.queryByRole("button")).not.toBeInTheDocument();
		expect(container.querySelector("[data-overflow], .is-pinned")).toBeNull();
	});

	it("does not select a row from a click on its control", () => {
		const onRowSelect = vi.fn();
		const onOpen = vi.fn();
		render(
			<DataTable
				caption="Stores"
				columns={columns}
				rows={[
					{
						id: "a",
						cells: {
							store: "Harbor Grill",
							orders: (
								<>
									<a href="#orders">Orders</a>
									<Slider defaultValue={1}>
										<SliderControl>
											<SliderTrack data-testid="track">
												<SliderIndicator data-testid="indicator" />
												<SliderThumb aria-label="Quantity" />
											</SliderTrack>
										</SliderControl>
									</Slider>
									<span contentEditable suppressContentEditableWarning>
										<span>Note</span>
									</span>
								</>
							),
							action: (
								<button type="button" onClick={onOpen}>
									<span>Open</span>
								</button>
							),
						},
					},
				]}
				onRowSelect={onRowSelect}
			/>,
		);
		fireEvent.click(screen.getByText("Open"));
		fireEvent.click(screen.getByRole("link"));
		fireEvent.click(screen.getByTestId("track"));
		fireEvent.click(screen.getByTestId("indicator"));
		fireEvent.click(screen.getByText("Note"));
		expect(onOpen).toHaveBeenCalledTimes(1);
		expect(onRowSelect).not.toHaveBeenCalled();
		fireEvent.click(screen.getByText("Harbor Grill"));
		expect(onRowSelect).toHaveBeenCalledWith("a");
	});
});
