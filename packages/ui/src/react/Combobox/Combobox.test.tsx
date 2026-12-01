import { readFileSync } from "node:fs";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { TensquadsRenderer } from "../../openui/TensquadsRenderer.js";
import {
	Combobox,
	ComboboxContent,
	ComboboxEmpty,
	ComboboxInput,
	ComboboxItem,
	ComboboxItemIndicator,
	ComboboxLabel,
	ComboboxList,
	ComboboxTrigger,
} from "./Combobox.js";

Object.defineProperty(HTMLElement.prototype, "scrollIntoView", { configurable: true, value: vi.fn() });
Object.defineProperty(Element.prototype, "getAnimations", { configurable: true, value: () => [] });

const popoverStyle = document.createElement("style");
beforeAll(() => {
	popoverStyle.textContent = "[popover] { display: block !important; }";
	document.head.append(popoverStyle);
});
afterAll(() => popoverStyle.remove());
afterEach(cleanup);

describe("Combobox", () => {
	it("wraps SDK slots, filters options, and selects on click", () => {
		const onValueChange = vi.fn();
		render(
			<Combobox onValueChange={onValueChange}>
				<ComboboxLabel>Destination city</ComboboxLabel>
				<div className="ts-combobox-control">
					<ComboboxInput placeholder="Search cities" />
					<ComboboxTrigger aria-label="Show cities" />
				</div>
				<ComboboxContent>
					<ComboboxEmpty>No cities match.</ComboboxEmpty>
					<ComboboxList>
						<ComboboxItem value="riyadh" label="Riyadh">
							Riyadh
							<ComboboxItemIndicator />
						</ComboboxItem>
						<ComboboxItem value="jeddah" label="Jeddah">
							Jeddah
							<ComboboxItemIndicator />
						</ComboboxItem>
					</ComboboxList>
				</ComboboxContent>
			</Combobox>,
		);
		const input = screen.getByRole("combobox", { name: "Destination city" });
		expect(input).toHaveAttribute("data-slot", "combobox-input");
		fireEvent.change(input, { target: { value: "Riy" } });
		const riyadh = screen.getByRole("option", { name: "Riyadh" });
		expect(riyadh).toHaveAttribute("data-slot", "combobox-item");
		expect(screen.queryByRole("option", { name: "Jeddah" })).toBeNull();
		fireEvent.click(riyadh);
		expect(onValueChange).toHaveBeenCalledWith("riyadh", expect.objectContaining({ reason: "item-press" }));
	});

	it("preserves disabled state and renders OpenUI fixtures in both locales", () => {
		const { getByRole, unmount } = render(
			<Combobox disabled defaultValue="riyadh">
				<ComboboxLabel>Locked city</ComboboxLabel>
				<ComboboxInput />
			</Combobox>,
		);
		const input = getByRole("combobox", { name: "Locked city" });
		expect(input).toBeDisabled();
		expect(input).toHaveAttribute("data-disabled");
		unmount();

		for (const locale of ["en", "ar"] as const) {
			const stream = readFileSync(`packages/ui/src/react/Combobox/Combobox.fixture.${locale}.txt`, "utf8");
			const view = render(<TensquadsRenderer stream={stream} locale={locale} />);
			expect(view.getByRole("combobox")).toBeInTheDocument();
			view.unmount();
		}
	});
});
