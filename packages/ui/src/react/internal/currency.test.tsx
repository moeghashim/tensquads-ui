// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ApprovalCard } from "../ApprovalCard/ApprovalCard.js";
import { BarChart } from "../BarChart/BarChart.js";
import { StatTile } from "../StatTile/StatTile.js";
import { isolateCurrency } from "./currency.js";

afterEach(cleanup);

const money = new Intl.NumberFormat("ar-EG-u-nu-arab", { style: "currency", currency: "USD" });
const isolated = (root: ParentNode) => Array.from(root.querySelectorAll('bdi[dir="ltr"]'), (node) => node.textContent);

describe("isolateCurrency", () => {
	it("returns text with no letter currency as it is", () => {
		expect(isolateCurrency("$12.00")).toBe("$12.00");
		expect(isolateCurrency("١٢ ر.س.")).toBe("١٢ ر.س.");
		expect(isolateCurrency(undefined)).toBeUndefined();
	});

	it("isolates only the currency and keeps the text", () => {
		const text = `${money.format(1260)} + CA$ 4`;
		const { container } = render(<p>{isolateCurrency(text)}</p>);
		expect(isolated(container)).toEqual(["US$", "CA$"]);
		expect(container.textContent).toBe(text);
	});

	it("isolates amounts that components format or show", () => {
		const { container } = render(
			<>
				<ApprovalCard
					locale="ar"
					request={{
						approvalId: "a1",
						action: "refund",
						content: "نص",
						contentHash: "h",
						rule: "limit",
						limit: 500_000_000,
						amount: 120_000_000,
						bot: "petra",
						taskId: "1042",
					}}
				/>
				<StatTile label="المبيعات" value={money.format(1260)} />
				<BarChart locale="ar" points={[{ label: "١ مارس", value: 8 }]} formatValue={(v) => money.format(v)} />
			</>,
		);
		for (const part of [".ts-approval-card", ".ts-stat-tile", ".ts-bar-chart__axis"]) {
			const found = isolated(container.querySelector(part)!);
			expect(found.filter((text) => text === "US$").length).toBeGreaterThan(0);
		}
		expect(screen.getByRole("button", { name: `١ مارس: ${money.format(8)}` })).toBeTruthy();
	});
});
