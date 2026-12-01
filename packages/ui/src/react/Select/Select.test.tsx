import { readFileSync } from "node:fs";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { TensquadsRenderer } from "../../openui/TensquadsRenderer.js";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectItemIndicator,
	SelectLabel,
	SelectList,
	SelectTrigger,
	SelectValue,
} from "./Select.js";

Object.defineProperty(HTMLElement.prototype, "scrollIntoView", { configurable: true, value: vi.fn() });
Object.defineProperty(Element.prototype, "getAnimations", { configurable: true, value: () => [] });

const popoverStyle = document.createElement("style");
beforeAll(() => {
	popoverStyle.textContent = "[popover] { display: block !important; }";
	document.head.append(popoverStyle);
});
afterAll(() => popoverStyle.remove());
afterEach(cleanup);

describe("Select", () => {
	it("wraps SDK slots, opens popup, selects option, and emits onValueChange", () => {
		const onValueChange = vi.fn();
		render(
			<Select defaultValue="pisa" onValueChange={onValueChange}>
				<SelectLabel>Assigned squadmate</SelectLabel>
				<SelectTrigger>
					<SelectValue />
				</SelectTrigger>
				<SelectContent>
					<SelectList>
						<SelectItem value="petra">
							Petra
							<SelectItemIndicator />
						</SelectItem>
						<SelectItem value="pisa">
							Pisa
							<SelectItemIndicator />
						</SelectItem>
						<SelectItem value="giza" disabled>
							Giza
							<SelectItemIndicator />
						</SelectItem>
					</SelectList>
				</SelectContent>
			</Select>,
		);
		const trigger = screen.getByRole("combobox", { name: "Assigned squadmate" });
		expect(trigger).toHaveAttribute("data-slot", "select-trigger");
		fireEvent.click(trigger);
		expect(trigger).toHaveAttribute("aria-expanded", "true");
		const petra = screen.getByRole("option", { name: "Petra" });
		expect(petra).toHaveAttribute("data-slot", "select-item");
		fireEvent.click(petra);
		expect(onValueChange).toHaveBeenCalledWith("petra", expect.objectContaining({ reason: "item-press" }));
	});

	it("preserves disabled state and renders OpenUI fixtures in both locales", () => {
		const { getByRole, unmount } = render(
			<Select defaultValue="pisa" disabled>
				<SelectLabel>Locked squadmate</SelectLabel>
				<SelectTrigger>
					<SelectValue />
				</SelectTrigger>
				<SelectContent>
					<SelectList>
						<SelectItem value="pisa">Pisa</SelectItem>
					</SelectList>
				</SelectContent>
			</Select>,
		);
		const trigger = getByRole("combobox", { name: "Locked squadmate" });
		expect(trigger).toBeDisabled();
		expect(trigger).toHaveAttribute("data-disabled");
		unmount();

		for (const locale of ["en", "ar"] as const) {
			const stream = readFileSync(`packages/ui/src/react/Select/Select.fixture.${locale}.txt`, "utf8");
			const view = render(<TensquadsRenderer stream={stream} locale={locale} />);
			expect(view.getByRole("combobox")).toBeInTheDocument();
			view.unmount();
		}
	});
});
