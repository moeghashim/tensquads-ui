import { readFileSync } from "node:fs";
import { join } from "node:path";
import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TensquadsRenderer } from "../../openui/index.js";
import { StarterCards } from "./StarterCards.js";

afterEach(cleanup);

describe("StarterCards", () => {
	it("renders starter cards with icons and emits the selected prompt", () => {
		const onSelect = vi.fn();
		const { getByRole } = render(
			<StarterCards
				items={[
					{
						id: "revenue",
						icon: "bar-chart",
						title: "Review this week's revenue",
						description: "Compare daily SAR totals against last week.",
						prompt: "Review this week's revenue in SAR",
					},
					{
						id: "approvals",
						icon: "inbox",
						title: "Triage pending approvals",
					},
				]}
				onSelect={onSelect}
			/>,
		);
		expect(getByRole("group", { name: "Starter prompts" })).toBeInTheDocument();
		const first = getByRole("button", { name: /Review this week's revenue/ });
		expect(first.querySelector("svg")).not.toBeNull();
		fireEvent.click(first);
		expect(onSelect).toHaveBeenCalledWith(
			"Review this week's revenue in SAR",
			expect.objectContaining({ id: "revenue", title: "Review this week's revenue" }),
		);
	});

	it.each(["en", "ar"] as const)("renders OpenUI fixture and emits D23 action in %s", (locale) => {
		const fixture = readFileSync(
			join(process.cwd(), `packages/ui/src/react/StarterCards/StarterCards.fixture.${locale}.txt`),
			"utf8",
		);
		const onError = vi.fn();
		const onAction = vi.fn();
		const { getByRole } = render(
			<TensquadsRenderer stream={fixture} locale={locale} onError={onError} onAction={onAction} />,
		);
		expect(onError).toHaveBeenCalledWith([]);
		const firstTitle = locale === "ar" ? "مراجعة إيرادات الأسبوع" : "Review this week's revenue";
		fireEvent.click(getByRole("button", { name: new RegExp(firstTitle) }));
		expect(onAction).toHaveBeenCalledWith(
			expect.objectContaining({
				type: "starter",
				humanFriendlyMessage: firstTitle,
				formName: "StarterCards",
			}),
		);
	});
});
