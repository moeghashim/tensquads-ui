import { readFileSync } from "node:fs";
import { join } from "node:path";
import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { createAgent } from "@ui-sdk/react/agent";
import { afterEach, describe, expect, it, vi } from "vitest";
import { getRegisteredComponents, TensquadsRenderer } from "../../openui/index.js";
import { InsightCard } from "./InsightCard.js";

const seenSteps: Array<{ ref: string; action: string; confirm?: string }> = [];
const agent = createAgent({
	allow: (step) => {
		seenSteps.push({ ref: step.ref, action: step.action, confirm: step.confirm });
		return !step.confirm;
	},
});

afterEach(() => {
	seenSteps.length = 0;
	cleanup();
});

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

	it.each(["en", "ar"] as const)("renders all optional OpenUI arguments as null in %s", (locale) => {
		const onError = vi.fn();
		const stream =
			'root = InsightCard("Late-night gap", "Zero competitors after 01:00.", null, null, null, null, null, null, null)';
		const { getByRole, getByText, queryByRole } = render(
			<TensquadsRenderer stream={stream} locale={locale} onError={onError} />,
		);
		expect(getByRole("heading", { name: "Late-night gap" })).toBeInTheDocument();
		expect(getByText("Zero competitors after 01:00.")).toBeInTheDocument();
		expect(getByRole("article")).toHaveAttribute("data-applied", "false");
		expect(queryByRole("button")).toBeNull();
		expect(onError).toHaveBeenCalledWith([]);
	});

	it.each(["en", "ar"] as const)(
		"inherits %s locale and uncontrolled state with null OpenUI props",
		async (locale) => {
			const stream =
				'root = InsightCard("Late-night gap", "Zero competitors after 01:00.", null, null, "Use this", null, null, true, null)';
			const { getByRole, container } = render(<TensquadsRenderer stream={stream} locale={locale} />);
			const button = getByRole("button", { name: "Use this" });
			expect(button).toHaveAttribute("aria-pressed", "true");
			expect(container.querySelector('[data-slot="insight-card-applied"]')).toHaveTextContent(
				locale === "en" ? "Used" : "مُعتمد",
			);
			fireEvent.click(button);
			await waitFor(() => expect(button).toHaveAttribute("aria-pressed", "false"));
		},
	);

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

	it("exposes the action as a toggle in the agent snapshot and toggles via agent without confirmation", async () => {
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

		const entries = agent.snapshot().filter((entry) => !entry.offPage && entry.component !== "more");
		expect(entries).toEqual([
			expect.objectContaining({
				component: "toggle",
				label: "Use this",
				pressed: false,
			}),
		]);

		const press = await agent.act({ steps: [{ ref: "Use this", action: "setPressed", args: [true] }] });
		expect(press.ok, press.error?.message).toBe(true);
		expect(seenSteps.at(-1)?.confirm).toBeUndefined();
		expect(onAppliedChange).toHaveBeenCalledWith(true);
		expect(getByRole("button", { name: "Use this" })).toHaveAttribute("aria-pressed", "true");
		expect(container.querySelector('[data-slot="insight-card-applied"]')).toHaveTextContent("Used");

		const unpress = await agent.act({ steps: [{ ref: "Use this", action: "setPressed", args: [false] }] });
		expect(unpress.ok, unpress.error?.message).toBe(true);
		expect(seenSteps.at(-1)?.confirm).toBeUndefined();
		expect(onAppliedChange).toHaveBeenCalledWith(false);
		expect(getByRole("button", { name: "Use this" })).toHaveAttribute("aria-pressed", "false");
		expect(container.querySelector('[data-slot="insight-card-applied"]')).toBeNull();
	});

	it("respects sync veto, async pending/veto/rejection, and disabled state", async () => {
		const veto = vi.fn(() => false);
		const view = render(
			<InsightCard title="Gap" finding="Evidence." actionLabel="Use this" onAppliedChange={veto} />,
		);
		const button = view.getByRole("button", { name: "Use this" });
		fireEvent.click(button);
		expect(veto).toHaveBeenCalledWith(true);
		expect(button).toHaveAttribute("aria-pressed", "false");

		let resolveAsync!: (value: boolean) => void;
		const asyncHandler = vi.fn(
			() =>
				new Promise<boolean>((resolve) => {
					resolveAsync = resolve;
				}),
		);
		view.rerender(
			<InsightCard title="Gap" finding="Evidence." actionLabel="Use this" onAppliedChange={asyncHandler} />,
		);
		fireEvent.click(button);
		expect(button).toBeDisabled();
		resolveAsync(false);
		await waitFor(() => expect(button).not.toBeDisabled());
		expect(button).toHaveAttribute("aria-pressed", "false");

		let rejectAsync!: (reason?: unknown) => void;
		const rejectingHandler = vi.fn(
			() =>
				new Promise<boolean>((_, reject) => {
					rejectAsync = reject;
				}),
		);
		view.rerender(
			<InsightCard title="Gap" finding="Evidence." actionLabel="Use this" onAppliedChange={rejectingHandler} />,
		);
		fireEvent.click(button);
		expect(button).toBeDisabled();
		rejectAsync(new Error("network"));
		await waitFor(() => expect(button).not.toBeDisabled());
		expect(button).toHaveAttribute("aria-pressed", "false");

		const disabledHandler = vi.fn();
		view.rerender(
			<InsightCard
				title="Gap"
				finding="Evidence."
				actionLabel="Use this"
				disabled
				onAppliedChange={disabledHandler}
			/>,
		);
		expect(button).toBeDisabled();
		fireEvent.click(button);
		expect(disabledHandler).not.toHaveBeenCalled();
	});
});
