import { readFileSync } from "node:fs";
import { join } from "node:path";
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TensquadsRenderer } from "../../openui/index.js";
import { RollingNumber } from "./RollingNumber.js";
import { RollingNumberOpenUI } from "./RollingNumber.openui.js";

afterEach(cleanup);

describe("RollingNumber", () => {
	it("formats Latin and Arabic-Indic numbers and rolls changed digits", () => {
		const { container, rerender } = render(<RollingNumber value={127} locale="en" label="Open orders" />);
		const root = container.querySelector('[data-slot="rolling-number"]');
		expect(root).toHaveTextContent("Open orders: 127");
		const live = container.querySelector('[aria-live="polite"]');
		expect(live).toHaveTextContent("127");

		rerender(<RollingNumber value={128} locale="en" label="Open orders" />);
		expect(live).toHaveTextContent("128");
		const fade = live?.querySelector("bdi");
		expect(fade).toHaveAttribute("data-ts-play", "");

		rerender(
			<RollingNumber
				value={14820.5}
				locale="ar"
				format={{ style: "currency", currency: "SAR" }}
				label="إيرادات اليوم"
			/>,
		);
		expect(live?.textContent).toContain("١٤٬٨٢٠٫٥٠");
		expect(live?.textContent).toContain("ر.س.");
	});

	it.each([
		{ currency: "123" },
		{ currency: "SA" },
		{ minimumFractionDigits: 2, maximumFractionDigits: 0 },
		{ minimumFractionDigits: -1 },
		{ minimumFractionDigits: 1.5 },
		{ maximumFractionDigits: 21 },
		{ maximumFractionDigits: 1.5 },
	])("rejects unsafe OpenUI formatting options %j", (options) => {
		expect(RollingNumberOpenUI.props.safeParse({ value: 12, style: "currency", ...options }).success).toBe(false);
	});

	it.each(["en", "ar"] as const)("guards streamed formatting options in %s", (locale) => {
		const view = render(
			<TensquadsRenderer stream={'root = RollingNumber(12, "currency", "SAR", 2, 2)'} locale={locale} />,
		);
		expect(view.container.querySelector('[aria-live="polite"]')).toHaveTextContent(
			locale === "ar" ? "١٢٫٠٠" : "12.00",
		);
		for (const stream of [
			'root = RollingNumber(12, "currency", "123", 2, 2)',
			'root = RollingNumber(12, "decimal", "SAR", 0, 2)',
			'root = RollingNumber(12, "decimal", "SAR", 21, 0)',
			'root = RollingNumber(12, "decimal", "SAR", 2, -1)',
		]) {
			view.rerender(<TensquadsRenderer stream={stream} locale={locale} />);
			expect(view.container.querySelector('[data-slot="rolling-number"]')).toBeNull();
		}
		view.rerender(<TensquadsRenderer stream={'root = RollingNumber(13, "decimal", "SAR", 2, 2)'} locale={locale} />);
		expect(view.container.querySelector('[aria-live="polite"]')).toHaveTextContent(
			locale === "ar" ? "١٣٫٠٠" : "13.00",
		);
	});

	it.each(["en", "ar"] as const)("renders OpenUI fixture in %s", (locale) => {
		const fixture = readFileSync(
			join(process.cwd(), `packages/ui/src/react/RollingNumber/RollingNumber.fixture.${locale}.txt`),
			"utf8",
		);
		const onError = vi.fn();
		const { container } = render(<TensquadsRenderer stream={fixture} locale={locale} onError={onError} />);
		expect(onError).toHaveBeenCalledWith([]);
		const live = container.querySelector('[aria-live="polite"]');
		expect(live?.textContent).toContain(locale === "ar" ? "١٤٬٨٢٠٫٥٠" : "14,820.50");
	});
});
