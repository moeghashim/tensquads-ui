import { readFileSync } from "node:fs";
import { join } from "node:path";
import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { TensquadsRenderer } from "../../openui/TensquadsRenderer.js";
import { SplitButton } from "./SplitButton.js";
import "./SplitButton.openui.js";

Object.defineProperty(HTMLElement.prototype, "scrollIntoView", { configurable: true, value: vi.fn() });
Object.defineProperty(Element.prototype, "getAnimations", { configurable: true, value: () => [] });

const popoverStyle = document.createElement("style");
beforeAll(() => {
	popoverStyle.textContent = "[popover] { display: block !important; }";
	document.head.append(popoverStyle);
});
afterAll(() => popoverStyle.remove());
afterEach(() => cleanup());

describe("SplitButton", () => {
	it("runs the primary action and opens the attached menu to select an option", () => {
		const onPrimaryClick = vi.fn();
		const onAction = vi.fn();
		const onCsvSelect = vi.fn();

		const { getByRole } = render(
			<SplitButton
				label="Export"
				menuLabel="More export options"
				onPrimaryClick={onPrimaryClick}
				onAction={onAction}
				items={[
					{ value: "csv", label: "Export CSV", onSelect: onCsvSelect },
					{ value: "pdf", label: "Export PDF" },
					{ value: "schedule", label: "Schedule weekly export", separatorBefore: true },
				]}
			/>,
		);

		fireEvent.click(getByRole("button", { name: "Export" }));
		expect(onPrimaryClick).toHaveBeenCalledTimes(1);

		const trigger = getByRole("button", { name: "More export options" });
		fireEvent.click(trigger);

		const csvItem = getByRole("menuitem", { name: "Export CSV" });
		expect(csvItem).toBeInTheDocument();
		expect(getByRole("separator")).toBeInTheDocument();

		fireEvent.click(csvItem);
		expect(onCsvSelect).toHaveBeenCalledTimes(1);
		expect(onAction).toHaveBeenCalledWith("csv");
	});

	it("disables both halves when disabled", () => {
		const { getByRole } = render(
			<SplitButton
				label="Export"
				menuLabel="More export options"
				disabled
				items={[{ value: "csv", label: "Export CSV" }]}
			/>,
		);
		expect(getByRole("button", { name: "Export" })).toBeDisabled();
		expect(getByRole("button", { name: "More export options" })).toBeDisabled();
	});

	it.each(["en", "ar"] as const)("renders OpenUI fixture in %s", (locale) => {
		const fixture = readFileSync(
			join(process.cwd(), `packages/ui/src/react/SplitButton/SplitButton.fixture.${locale}.txt`),
			"utf8",
		);
		const onError = vi.fn();
		const { getByRole } = render(<TensquadsRenderer stream={fixture} locale={locale} onError={onError} />);
		expect(onError).toHaveBeenCalledWith([]);
		expect(getByRole("button", { name: locale === "ar" ? "تصدير" : "Export" })).toBeInTheDocument();
		expect(
			getByRole("button", { name: locale === "ar" ? "خيارات تصدير إضافية" : "More export options" }),
		).toBeInTheDocument();
	});
});
