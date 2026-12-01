import { readFileSync } from "node:fs";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { TensquadsRenderer } from "../../openui/TensquadsRenderer.js";
import {
	Autocomplete,
	AutocompleteContent,
	AutocompleteEmpty,
	AutocompleteInput,
	AutocompleteItem,
	AutocompleteLabel,
	AutocompleteList,
} from "./Autocomplete.js";

Object.defineProperty(HTMLElement.prototype, "scrollIntoView", { configurable: true, value: vi.fn() });
Object.defineProperty(Element.prototype, "getAnimations", { configurable: true, value: () => [] });

const popoverStyle = document.createElement("style");
beforeAll(() => {
	popoverStyle.textContent = "[popover] { display: block !important; }";
	document.head.append(popoverStyle);
});
afterAll(() => popoverStyle.remove());
afterEach(cleanup);

describe("Autocomplete", () => {
	it("wraps SDK slots, filters suggestions, and allows free text or selection", () => {
		const onValueChange = vi.fn();
		render(
			<Autocomplete onValueChange={onValueChange}>
				<AutocompleteLabel>Product</AutocompleteLabel>
				<AutocompleteInput placeholder="Search SKU" />
				<AutocompleteContent>
					<AutocompleteEmpty>No products match.</AutocompleteEmpty>
					<AutocompleteList>
						<AutocompleteItem value="Linen throw, sand">Linen throw, sand</AutocompleteItem>
						<AutocompleteItem value="Linen cushion cover, oat">Linen cushion cover, oat</AutocompleteItem>
					</AutocompleteList>
				</AutocompleteContent>
			</Autocomplete>,
		);
		const input = screen.getByRole("combobox", { name: "Product" });
		expect(input).toHaveAttribute("data-slot", "autocomplete-input");
		fireEvent.change(input, { target: { value: "Linen" } });
		expect(onValueChange).toHaveBeenCalledWith("Linen", expect.objectContaining({ reason: "input-change" }));
		const option = screen.getByRole("option", { name: "Linen throw, sand" });
		expect(option).toHaveAttribute("data-slot", "autocomplete-item");
		fireEvent.click(option);
		expect(onValueChange).toHaveBeenLastCalledWith(
			"Linen throw, sand",
			expect.objectContaining({ reason: "item-press" }),
		);
	});

	it("preserves disabled state and renders OpenUI fixtures in both locales", () => {
		const { getByRole, unmount } = render(
			<Autocomplete disabled defaultValue="Linen throw, sand">
				<AutocompleteLabel>Locked product</AutocompleteLabel>
				<AutocompleteInput />
			</Autocomplete>,
		);
		const input = getByRole("combobox", { name: "Locked product" });
		expect(input).toBeDisabled();
		expect(input).toHaveAttribute("data-disabled");
		unmount();

		for (const locale of ["en", "ar"] as const) {
			const stream = readFileSync(`packages/ui/src/react/Autocomplete/Autocomplete.fixture.${locale}.txt`, "utf8");
			const view = render(<TensquadsRenderer stream={stream} locale={locale} />);
			expect(view.getByRole("combobox")).toBeInTheDocument();
			view.unmount();
		}
	});
});
