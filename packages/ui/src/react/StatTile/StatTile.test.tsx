import { readFileSync } from "node:fs";
import { join } from "node:path";
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { getRegisteredComponents, TensquadsRenderer } from "../../openui";
import { StatTile } from "./StatTile.js";

afterEach(cleanup);

describe("StatTile", () => {
	it("renders every metric part and a sparkline with a useful name", () => {
		const { getByText, getByRole } = render(
			<StatTile
				label="Revenue"
				value="$24.8k"
				glyph="◷"
				unit="USD"
				delta={{ text: "+12% vs last week", tone: "positive" }}
				foot="Compared with last week"
				series={[3, 5, 4]}
			/>,
		);
		for (const text of ["Revenue", "$24.8k", "USD", "+12% vs last week", "Compared with last week"])
			expect(getByText(text)).toBeInTheDocument();
		expect(getByRole("img", { name: "Revenue" })).toBeInTheDocument();
	});

	it.each(["positive", "negative", "neutral"] as const)("styles %s delta text", (tone) => {
		const { getByText } = render(
			<StatTile label="Orders" value="42" delta={{ text: "Compared", tone }} series={null} />,
		);
		expect(getByText("Compared")).toHaveClass(`ts-stat-tile__delta--${tone}`);
		expect(document.querySelector("svg")).toBeNull();
	});

	it("suppresses the internal live region when aria-live is off", () => {
		const { container } = render(<StatTile label="Reviews read" value="1,240" aria-live="off" />);
		expect(container.querySelector("[aria-live]")).toBeNull();
	});

	it("round trips English and Arabic OpenUI fixtures", () => {
		expect(getRegisteredComponents().map(({ name }) => name)).toContain("StatTile");
		for (const [locale, label, value, unit, foot, delta] of [
			["en", "Revenue", "$24.8k", "USD", "Compared with last week", "+12% vs last week"],
			["ar", "الإيرادات", "٢٤٫٨ ألف", "دولار", "مقارنة بالأسبوع الماضي", "+١٢٪ مقارنة بالأسبوع الماضي"],
		] as const) {
			const fixture = readFileSync(
				join(process.cwd(), "packages/ui/src/react/StatTile", `StatTile.fixture.${locale}.txt`),
				"utf8",
			);
			const onError = vi.fn();
			const { container, getByText, getByRole } = render(
				<TensquadsRenderer stream={fixture} locale={locale} onError={onError} />,
			);
			for (const text of [label, value, unit, foot, delta]) expect(getByText(text)).toBeInTheDocument();
			expect(container.querySelector(".ts-stat-tile__glyph")).toBeNull();
			expect(getByRole("img", { name: label })).toBeInTheDocument();
			expect(onError).toHaveBeenCalledWith([]);
			cleanup();
		}
	});
});
