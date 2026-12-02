import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { TensquadsRenderer } from "../../openui/index.js";
import { Meter, MeterIndicator, MeterLabel, MeterTrack, MeterValue } from "./Meter.js";

afterEach(cleanup);

describe("Meter", () => {
	it("renders a labeled meter with threshold-derived tones", () => {
		const { rerender } = render(
			<Meter label="Same-day SLA compliance" value={94} low={60} high={90} optimum={95} note="On target" />,
		);

		const meter = screen.getByRole("meter", { name: "Same-day SLA compliance" });
		expect(meter).toHaveAttribute("aria-valuenow", "94");
		expect(meter).toHaveAttribute("aria-valuemin", "0");
		expect(meter).toHaveAttribute("aria-valuemax", "100");
		expect(meter).toHaveAttribute("data-tone", "success");
		expect(screen.getByText("On target")).toBeInTheDocument();

		rerender(<Meter label="Riyadh hub capacity" value={78} high={75} optimum={40} />);
		expect(screen.getByRole("meter", { name: "Riyadh hub capacity" })).toHaveAttribute("data-tone", "warning");

		rerender(<Meter label="Daily refund budget" value={96} low={50} high={80} optimum={25} />);
		expect(screen.getByRole("meter", { name: "Daily refund budget" })).toHaveAttribute("data-tone", "danger");
	});

	it("defaults to neutral without thresholds and respects explicit tone override", () => {
		const { rerender } = render(<Meter label="Monthly API quota" value={42} />);
		expect(screen.getByRole("meter", { name: "Monthly API quota" })).toHaveAttribute("data-tone", "neutral");

		rerender(<Meter label="Monthly API quota" value={96} low={50} high={80} optimum={25} tone="neutral" />);
		expect(screen.getByRole("meter", { name: "Monthly API quota" })).toHaveAttribute("data-tone", "neutral");
	});

	it("supports custom UI SDK part composition and Arabic locale formatting", () => {
		render(
			<Meter value={78} locale="ar" high={75} optimum={40}>
				<MeterLabel>سعة مركز الرياض</MeterLabel>
				<MeterValue />
				<MeterTrack>
					<MeterIndicator />
				</MeterTrack>
			</Meter>,
		);

		const meter = screen.getByRole("meter", { name: "سعة مركز الرياض" });
		expect(meter).toHaveAttribute("data-tone", "warning");
		expect(meter.querySelector('[data-slot="meter-indicator"]')).not.toBeNull();
		expect(meter.querySelector('[data-slot="meter-value"]')?.textContent).toContain("٧٨");
	});

	it.each(["en", "ar"] as const)("renders the %s OpenUI fixture", (locale) => {
		const fixture = readFileSync(resolve(import.meta.dirname, `Meter.fixture.${locale}.txt`), "utf8");
		render(<TensquadsRenderer stream={fixture} locale={locale} />);
		const meter = screen.getByRole("meter");
		expect(meter).toHaveAttribute("aria-valuenow", "94");
		expect(meter).toHaveAttribute("data-tone", "success");
	});
});
