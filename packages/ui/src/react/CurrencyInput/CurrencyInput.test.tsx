import { readFileSync } from "node:fs";
import { join } from "node:path";
import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TensquadsRenderer } from "../../openui/index.js";
import { Field, FieldLabel } from "../Field/Field.js";
import { CurrencyInput } from "./CurrencyInput.js";

afterEach(cleanup);

describe("CurrencyInput", () => {
	it("defaults to SAR, formats with locale digits, and parses typed values", () => {
		const onValueChange = vi.fn();
		const { getByRole, container } = render(
			<Field name="creditLimit">
				<FieldLabel>Credit limit</FieldLabel>
				<CurrencyInput defaultValue={1250.5} onValueChange={onValueChange} />
			</Field>,
		);
		expect(container.querySelector(".ts-currency-input__unit")).toHaveTextContent("SAR");
		const input = getByRole("textbox", { name: "Credit limit" }) as HTMLInputElement;
		expect(input.value).toBe("1,250.50");

		fireEvent.change(input, { target: { value: "2500.75" } });
		fireEvent.blur(input);
		expect(onValueChange).toHaveBeenCalledWith(2500.75, expect.anything());
		expect(input.value).toBe("2,500.75");
	});

	it("formats Arabic-Indic digits and SAR unit in Arabic locale", () => {
		const onValueChange = vi.fn();
		const { getByRole, container } = render(
			<CurrencyInput aria-label="حد الائتمان" defaultValue={1250.5} locale="ar" onValueChange={onValueChange} />,
		);
		expect(container.querySelector(".ts-currency-input__unit")).toHaveTextContent("ر.س.");
		const input = getByRole("textbox", { name: "حد الائتمان" }) as HTMLInputElement;
		expect(input.value).toBe("١٬٢٥٠٫٥٠");

		fireEvent.change(input, { target: { value: "٣٠٠٫٢٥" } });
		fireEvent.blur(input);
		expect(onValueChange).toHaveBeenCalledWith(300.25, expect.anything());
		expect(input.value).toBe("٣٠٠٫٢٥");
	});

	describe.each(["en", "ar"] as const)("one-sided SAR fraction overrides in %s", (locale) => {
		it.each([
			{ format: { maximumFractionDigits: 0 }, en: ["1,251", "2,501"], ar: ["١٬٢٥١", "٢٬٥٠١"] },
			{ format: { minimumFractionDigits: 3 }, en: ["1,250.500", "2,500.750"], ar: ["١٬٢٥٠٫٥٠٠", "٢٬٥٠٠٫٧٥٠"] },
		])("formats initial, controlled, and committed amounts with $format", ({ format, en, ar }) => {
			const expected = locale === "ar" ? ar : en;
			const view = render(
				<div dir={locale === "ar" ? "rtl" : "ltr"}>
					<CurrencyInput
						aria-label="Amount"
						currency="SAR"
						locale={locale}
						format={format}
						defaultValue={1250.5}
					/>
				</div>,
			);
			const input = view.getByRole("textbox", { name: "Amount" });
			expect(input).toHaveValue(expected[0]);
			fireEvent.change(input, { target: { value: locale === "ar" ? "٢٥٠٠٫٧٥" : "2500.75" } });
			fireEvent.blur(input);
			expect(input).toHaveValue(expected[1]);
			view.unmount();

			const controlled = render(
				<CurrencyInput aria-label="Amount" currency="SAR" locale={locale} format={format} value={1250.5} />,
			);
			expect(controlled.getByRole("textbox")).toHaveValue(expected[0]);
			controlled.rerender(
				<CurrencyInput aria-label="Amount" currency="SAR" locale={locale} format={format} value={2500.75} />,
			);
			expect(controlled.getByRole("textbox")).toHaveValue(expected[1]);
		});
	});

	it("supports keyboard stepping, invalid, and disabled states", () => {
		const onValueChange = vi.fn();
		const { getByRole, rerender } = render(
			<CurrencyInput
				aria-label="Amount"
				defaultValue={10}
				step={0.5}
				min={0}
				max={20}
				onValueChange={onValueChange}
			/>,
		);
		const input = getByRole("textbox", { name: "Amount" });
		fireEvent.keyDown(input, { key: "ArrowUp" });
		expect(onValueChange).toHaveBeenLastCalledWith(10.5, expect.objectContaining({ reason: "step-key" }));

		rerender(<CurrencyInput aria-label="Amount" defaultValue={10} invalid disabled />);
		expect(input).toHaveAttribute("aria-invalid", "true");
		expect(input).toBeDisabled();
	});

	it.each(["en", "ar"] as const)("renders OpenUI fixture in %s", (locale) => {
		const fixture = readFileSync(
			join(process.cwd(), `packages/ui/src/react/CurrencyInput/CurrencyInput.fixture.${locale}.txt`),
			"utf8",
		);
		const onError = vi.fn();
		const { getByRole } = render(<TensquadsRenderer stream={fixture} locale={locale} onError={onError} />);
		expect(onError).toHaveBeenCalledWith([]);
		const input = getByRole("textbox", {
			name: locale === "ar" ? "حد الائتمان" : "Credit limit",
		}) as HTMLInputElement;
		expect(input.value).toBe(locale === "ar" ? "١٬٢٥٠٫٥٠" : "1,250.50");
	});
});
