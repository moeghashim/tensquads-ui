import { readFileSync } from "node:fs";
import { join } from "node:path";
import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { getRegisteredComponents, TensquadsRenderer } from "../../openui/index.js";
import { InsightCard } from "./InsightCard.js";

afterEach(cleanup);

describe("InsightCard", () => {
	it("renders title, finding, neutral metric, and squadmate attribution", () => {
		const { getByRole, getByText } = render(
			<InsightCard
				title="No late-night smash burgers within 2 km"
				finding="Every competitor closes by 01:00."
				metric={{ value: "01:00 – 03:00", label: "0 competitors open" }}
				squadmate="machu"
				locale="en"
			/>,
		);
		expect(getByRole("article")).toHaveAttribute("data-slot", "insight-card");
		expect(getByRole("heading", { name: "No late-night smash burgers within 2 km" })).toBeInTheDocument();
		expect(getByText("Every competitor closes by 01:00.")).toBeInTheDocument();
		expect(getByText("01:00 – 03:00")).toBeInTheDocument();
		expect(getByText("0 competitors open")).toBeInTheDocument();
		expect(getByText("Machu")).toBeInTheDocument();
		expect(getByRole("img", { name: "Machu, Done" })).toBeInTheDocument();
	});

	it("toggles aria-pressed while keeping the button name as actionLabel and showing the applied badge only when applied", () => {
		const onAppliedChange = vi.fn();
		const { getByRole, container } = render(
			<InsightCard
				title="Late-night gap"
				finding="Zero competitors after 01:00."
				actionLabel="Use this"
				appliedLabel="Used"
				onAppliedChange={onAppliedChange}
			/>,
		);

		const button = getByRole("button", { name: "Use this" });
		expect(button).not.toHaveAttribute("aria-label");
		expect(button).toHaveAttribute("aria-pressed", "false");
		expect(button).toHaveTextContent("Use this");
		expect(container.querySelector('[data-slot="insight-card-applied"]')).toBeNull();
		expect(container.querySelector("[aria-live]")).toBeNull();

		fireEvent.click(button);

		expect(onAppliedChange).toHaveBeenCalledWith(true);
		const pressedButton = getByRole("button", { name: "Use this" });
		expect(pressedButton).toHaveAttribute("aria-pressed", "true");
		expect(pressedButton).toHaveTextContent("Use this");
		const appliedBadge = container.querySelector('[data-slot="insight-card-applied"]');
		expect(appliedBadge).not.toBeNull();
		expect(appliedBadge).toHaveTextContent("Used");
		expect(appliedBadge?.querySelector('[data-slot="badge"]')).toHaveClass("ts-badge--success");
		expect(container.querySelector("[aria-live]")).toBeNull();
		expect(getByRole("article")).toHaveAttribute("data-applied", "true");

		fireEvent.click(pressedButton);
		expect(onAppliedChange).toHaveBeenCalledWith(false);
		expect(getByRole("button", { name: "Use this" })).toHaveAttribute("aria-pressed", "false");
		expect(container.querySelector('[data-slot="insight-card-applied"]')).toBeNull();
	});

	it("supports controlled applied state", () => {
		const onAppliedChange = vi.fn();
		const { getByRole, container, rerender } = render(
			<InsightCard
				title="Pricing edge"
				finding="SAR 34 undercuts the district average."
				actionLabel="Use this"
				appliedLabel="Used"
				applied={false}
				onAppliedChange={onAppliedChange}
			/>,
		);
		const button = getByRole("button", { name: "Use this" });
		fireEvent.click(button);
		expect(onAppliedChange).toHaveBeenCalledWith(true);
		expect(button).toHaveAttribute("aria-pressed", "false");
		expect(container.querySelector('[data-slot="insight-card-applied"]')).toBeNull();

		rerender(
			<InsightCard
				title="Pricing edge"
				finding="SAR 34 undercuts the district average."
				actionLabel="Use this"
				appliedLabel="Used"
				applied={true}
				onAppliedChange={onAppliedChange}
			/>,
		);
		expect(getByRole("button", { name: "Use this" })).toHaveAttribute("aria-pressed", "true");
		expect(container.querySelector('[data-slot="insight-card-applied"]')).toHaveTextContent("Used");
	});

	it("uses the localized Arabic default applied label when appliedLabel is omitted", () => {
		const { getByRole, container } = render(
			<InsightCard
				title="فجوة منتصف الليل"
				finding="لا منافس مفتوح بعد ٠١:٠٠."
				actionLabel="استخدم هذا"
				defaultApplied={true}
				locale="ar"
			/>,
		);
		const button = getByRole("button", { name: "استخدم هذا" });
		expect(button).toHaveAttribute("aria-pressed", "true");
		expect(button).toHaveTextContent("استخدم هذا");
		expect(container.querySelector('[data-slot="insight-card-applied"]')).toHaveTextContent("مُعتمد");
	});

	it("round trips both locale fixtures and sends an action turn when pressed", async () => {
		expect(getRegisteredComponents().map(({ name }) => name)).toContain("InsightCard");
		for (const locale of ["en", "ar"] as const) {
			const fixture = readFileSync(
				join(process.cwd(), "packages/ui/src/react/InsightCard", `InsightCard.fixture.${locale}.txt`),
				"utf8",
			);
			const onError = vi.fn();
			const onAction = vi.fn(() => true);
			const { getByRole, container } = render(
				<TensquadsRenderer stream={fixture} locale={locale} onError={onError} onAction={onAction} />,
			);
			expect(onError).toHaveBeenCalledWith([]);
			const actionName = locale === "en" ? "Use this" : "استخدم هذا";
			const button = getByRole("button", { name: actionName });
			expect(button).toHaveAttribute("aria-pressed", "false");
			expect(container.querySelector('[data-slot="insight-card-applied"]')).toBeNull();
			fireEvent.click(button);
			await waitFor(() => {
				expect(onAction).toHaveBeenCalledWith(
					expect.objectContaining({
						type: "InsightCardAction",
						formName: "InsightCard",
						params: expect.objectContaining({ applied: true }),
					}),
				);
			});
			expect(getByRole("button", { name: actionName })).toHaveAttribute("aria-pressed", "true");
			expect(container.querySelector('[data-slot="insight-card-applied"]')).toHaveTextContent(
				locale === "en" ? "Used" : "مُعتمد",
			);
			cleanup();
		}
	});
});
