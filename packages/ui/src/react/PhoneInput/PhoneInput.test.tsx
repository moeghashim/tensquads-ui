import { readFileSync } from "node:fs";
import { join } from "node:path";
import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TensquadsRenderer } from "../../openui/index.js";
import { Field, FieldLabel } from "../Field/Field.js";
import { formatSaudiPhone, isValidSaudiMobile, PhoneInput, toSaudiE164 } from "./PhoneInput.js";

afterEach(cleanup);

describe("PhoneInput", () => {
	it("shows fixed +966 prefix, stays dir=ltr, and formats Saudi mobile numbers", () => {
		const onValueChange = vi.fn();
		const { getByRole, container } = render(
			<div dir="rtl">
				<Field name="mobile">
					<FieldLabel>رقم الجوال</FieldLabel>
					<PhoneInput defaultValue="554128890" onValueChange={onValueChange} />
				</Field>
			</div>,
		);
		const group = container.querySelector('[data-slot="input-group"]');
		expect(group).toHaveAttribute("dir", "ltr");
		expect(group).toHaveAttribute("data-country", "SA");
		expect(container.querySelector(".ts-phone-input__code")).toHaveTextContent("SA+966");

		const input = getByRole("textbox", { name: "رقم الجوال" }) as HTMLInputElement;
		expect(input.value).toBe("55 412 8890");

		fireEvent.input(input, { target: { value: "٥٠١٢٣٤٥٦٧" } });
		expect(input.value).toBe("50 123 4567");
		expect(onValueChange).toHaveBeenCalledWith(
			"50 123 4567",
			expect.objectContaining({
				e164: "+966501234567",
				digits: "501234567",
				valid: true,
			}),
		);
	});

	it("validates Saudi mobile length and normalizes pasted country code or leading zero", () => {
		expect(formatSaudiPhone("+966554128890")).toBe("55 412 8890");
		expect(formatSaudiPhone("0554128890")).toBe("55 412 8890");
		expect(isValidSaudiMobile("55 412 8890")).toBe(true);
		expect(isValidSaudiMobile("55 412")).toBe(false);
		expect(isValidSaudiMobile("45 412 8890")).toBe(false);
		expect(toSaudiE164("55 412 8890")).toBe("+966554128890");
		expect(toSaudiE164("55 412")).toBeNull();

		const onValidityChange = vi.fn();
		const { getByRole } = render(<PhoneInput aria-label="Mobile" onValidityChange={onValidityChange} />);
		const input = getByRole("textbox", { name: "Mobile" });
		fireEvent.input(input, { target: { value: "55412" } });
		expect(onValidityChange).toHaveBeenCalledWith(false);
		fireEvent.input(input, { target: { value: "554128890" } });
		expect(onValidityChange).toHaveBeenCalledWith(true);
	});

	it("supports invalid and disabled states", () => {
		const { getByRole } = render(<PhoneInput aria-label="Mobile" defaultValue="55 412" invalid disabled />);
		const input = getByRole("textbox", { name: "Mobile" });
		expect(input).toHaveAttribute("aria-invalid", "true");
		expect(input).toBeDisabled();
	});

	it.each(["en", "ar"] as const)("renders OpenUI fixture in %s", (locale) => {
		const fixture = readFileSync(
			join(process.cwd(), `packages/ui/src/react/PhoneInput/PhoneInput.fixture.${locale}.txt`),
			"utf8",
		);
		const onError = vi.fn();
		const { getByRole } = render(<TensquadsRenderer stream={fixture} locale={locale} onError={onError} />);
		expect(onError).toHaveBeenCalledWith([]);
		const input = getByRole("textbox", {
			name: locale === "ar" ? "رقم الجوال" : "Mobile number",
		}) as HTMLInputElement;
		expect(input.value).toBe("55 412 8890");
	});
});
