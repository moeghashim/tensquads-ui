import { readFileSync } from "node:fs";
import { join } from "node:path";
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TensquadsRenderer } from "../../openui/index.js";
import { RollingNumber } from "./RollingNumber.js";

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
		const fade = container.querySelector(".ts-motion-rolling-fade");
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
