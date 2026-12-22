import { readFileSync } from "node:fs";
import { createParser } from "@openuidev/lang-core";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createTensquadsLibrary, TensquadsRenderer } from "../../openui/index.js";
import { ChatReply } from "../ChatReply/ChatReply.js";
import { GoalCard, type GoalCardProps } from "./GoalCard.js";

afterEach(cleanup);

const baseProps: GoalCardProps = {
	agent: "zurich",
	due: "Nov 30",
	goal: "Close November Mada settlements",
	subGoals: [
		{ id: "s1", label: "Match 4 Mada payout batches", progress: 1 },
		{ id: "s2", label: "Verify Aramex COD deposits", progress: 1 },
		{ id: "s3", label: "Reconcile fee variance on batch MADA-1128", progress: 0.45 },
		{ id: "s4", label: "Export VAT summary for Moe", progress: 0 },
	],
	nextStep: "Post journal adjustment for SAR 1,420.00",
	blockers: [
		{
			id: "b1",
			title: "Waiting on Moe to approve variance",
			detail: "Approval #APR-208 exceeds Zurich's auto-post limit.",
		},
	],
};

describe("GoalCard", () => {
	describe.each(["React", "OpenUI"] as const)("%s progress-derived state", (representation) => {
		it.each([
			{ progress: 0, status: "done", state: "todo", percent: "0", done: false, agentState: "Planning" },
			{ progress: 0.5, status: "todo", state: "active", percent: "50", done: false, agentState: "Running skill" },
			{ progress: 1, status: "active", state: "done", percent: "100", done: true, agentState: "Done" },
		])("uses progress $progress despite an extraneous $status status", (testCase) => {
			const subGoals = [{ id: "s1", label: "Publish copy", progress: testCase.progress, status: testCase.status }];
			if (representation === "React") {
				render(<GoalCard agent="rio" goal="Refresh copy" subGoals={subGoals} />);
			} else {
				const stream = `root = GoalCard("rio", "Refresh copy", ${JSON.stringify(subGoals)})`;
				render(<TensquadsRenderer stream={stream} />);
			}
			expect(screen.getByRole("listitem")).toHaveAttribute("data-state", testCase.state);
			expect(screen.getByRole("meter")).toHaveAttribute("aria-valuenow", testCase.percent);
			expect(screen.getByRole("meter")).toHaveAttribute("data-complete", String(testCase.done));
			expect(screen.getByRole("article")).toHaveAttribute("data-complete", String(testCase.done));
			expect(
				screen.getByText(testCase.done ? "1 of 1 sub-goals done" : "0 of 1 sub-goals done"),
			).toBeInTheDocument();
			expect(screen.getByText(testCase.done ? "Done" : "On track")).toBeInTheDocument();
			expect(screen.getByRole("img")).toHaveAccessibleName(`Rio, ${testCase.agentState}`);
			if (testCase.done) {
				expect(screen.getByText("All 1 sub-goals completed")).toBeInTheDocument();
			} else {
				expect(screen.queryByText("All 1 sub-goals completed")).not.toBeInTheDocument();
			}
			if (testCase.state === "active") {
				expect(screen.getByRole("progressbar", { name: "Publish copy" })).toHaveAttribute("aria-valuenow", "50");
			} else {
				expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
			}
		});
	});

	it("computes overall progress as the average of sub-goals and exposes a meter role", () => {
		render(<GoalCard {...baseProps} />);
		const meter = screen.getByRole("meter", { name: "Goal progress" });
		expect(meter).toHaveAttribute("aria-valuenow", "61");
		expect(meter).toHaveAttribute("aria-valuemin", "0");
		expect(meter).toHaveAttribute("aria-valuemax", "100");
		expect(meter).toHaveAttribute("aria-valuetext", "61% done, 2 of 4 sub-goals");
		expect(meter).toHaveAttribute("data-complete", "false");
		expect(screen.getByText("2 of 4 sub-goals done")).toBeInTheDocument();
		expect(screen.getByText("1 blocker")).toBeInTheDocument();
		expect(screen.getByRole("progressbar", { name: "Reconcile fee variance on batch MADA-1128" })).toHaveAttribute(
			"aria-valuenow",
			"45",
		);
	});

	it("marks the ring complete at 100% and renders the completion footer without a next step", () => {
		render(
			<GoalCard
				agent="rio"
				goal="Refresh bilingual product copy"
				subGoals={[
					{ id: "s1", label: "Audit 40 product pages", progress: 1 },
					{ id: "s2", label: "Draft Arabic and English descriptions", progress: 1 },
					{ id: "s3", label: "Publish approved copy to Store workspace", progress: 1 },
				]}
				completedText="All 3 sub-goals completed · Reviewed by Moe"
			/>,
		);
		const meter = screen.getByRole("meter", { name: "Goal progress" });
		expect(meter).toHaveAttribute("aria-valuenow", "100");
		expect(meter).toHaveAttribute("data-complete", "true");
		expect(screen.getByText("Done")).toBeInTheDocument();
		expect(screen.getByText("All 3 sub-goals completed · Reviewed by Moe")).toBeInTheDocument();
	});

	it.each(["en", "ar"] as const)("keeps rounded progress active until fully complete in %s", (locale) => {
		const props = {
			agent: "rio",
			goal: "Refresh bilingual product copy",
			locale,
			subGoals: [{ id: "s1", label: "Publish copy", progress: 0.996 }],
		};
		const { rerender } = render(<GoalCard {...props} />);
		const meter = screen.getByRole("meter");
		expect(meter).toHaveAttribute("aria-valuenow", "100");
		expect(meter).toHaveAttribute("data-complete", "false");
		expect(screen.getByRole("article")).toHaveAttribute("data-complete", "false");
		expect(screen.getByText(locale === "ar" ? "على المسار" : "On track")).toBeInTheDocument();
		expect(
			screen.getByText(locale === "ar" ? "اكتمل ٠ من ١ أهداف فرعية" : "0 of 1 sub-goals done"),
		).toBeInTheDocument();
		expect(screen.getByRole("img")).toHaveAccessibleName(locale === "ar" ? "ريو، قيد العمل" : "Rio, Running skill");
		expect(
			screen.queryByText(locale === "ar" ? "اكتملت الأهداف الفرعية (١)" : "All 1 sub-goals completed"),
		).not.toBeInTheDocument();

		rerender(<GoalCard {...props} subGoals={[{ id: "s1", label: "Publish copy", progress: 1 }]} />);
		expect(screen.getByRole("meter")).toHaveAttribute("data-complete", "true");
		expect(screen.getByRole("article")).toHaveAttribute("data-complete", "true");
		expect(screen.getByText(locale === "ar" ? "تم" : "Done")).toBeInTheDocument();
		expect(screen.getByRole("img")).toHaveAccessibleName(locale === "ar" ? "ريو، تم" : "Rio, Done");
		expect(
			screen.getByText(locale === "ar" ? "اكتملت الأهداف الفرعية (١)" : "All 1 sub-goals completed"),
		).toBeInTheDocument();
	});

	it("shows Run now and Skip only when their handlers are set, and keeps Run now pending while unsettled", async () => {
		const { rerender } = render(<GoalCard {...baseProps} />);
		expect(screen.queryByRole("button", { name: /Run now/ })).not.toBeInTheDocument();
		expect(screen.queryByRole("button", { name: /Skip/ })).not.toBeInTheDocument();

		let settleRun!: () => void;
		const onRunNow = vi.fn(
			() =>
				new Promise<void>((resolve) => {
					settleRun = resolve;
				}),
		);
		const onSkip = vi.fn();

		rerender(<GoalCard {...baseProps} onRunNow={onRunNow} onSkip={onSkip} />);
		const runButton = screen.getByRole("button", { name: /Run now/ });
		const skipButton = screen.getByRole("button", { name: /Skip/ });

		fireEvent.click(runButton);
		expect(onRunNow).toHaveBeenCalledWith({ label: "Post journal adjustment for SAR 1,420.00" });
		await waitFor(() => {
			expect(runButton).toHaveAttribute("data-pending");
		});
		expect(skipButton).toBeDisabled();

		settleRun();
		await waitFor(() => {
			expect(runButton).not.toHaveAttribute("data-pending");
		});

		fireEvent.click(skipButton);
		expect(onSkip).toHaveBeenCalledWith({ label: "Post journal adjustment for SAR 1,420.00" });
	});

	it("folds away a blocker once onResolve settles and keeps it if vetoed", async () => {
		const veto = vi.fn().mockResolvedValue(false);
		const { rerender } = render(<GoalCard {...baseProps} onResolve={veto} />);

		const reviewButton = screen.getByRole("button", { name: "Review" });
		fireEvent.click(reviewButton);
		await waitFor(() => {
			expect(veto).toHaveBeenCalledTimes(1);
		});
		expect(screen.getByText("Waiting on Moe to approve variance")).toBeInTheDocument();

		let settleResolve!: () => void;
		const onResolve = vi.fn(
			() =>
				new Promise<void>((resolve) => {
					settleResolve = resolve;
				}),
		);
		rerender(<GoalCard {...baseProps} onResolve={onResolve} />);
		fireEvent.click(screen.getByRole("button", { name: "Review" }));
		await waitFor(() => {
			expect(screen.getByRole("button", { name: "Review" })).toHaveAttribute("data-pending");
		});

		settleResolve();
		await waitFor(() => {
			expect(screen.queryByText("Waiting on Moe to approve variance")).not.toBeInTheDocument();
		});
		expect(screen.getByText("On track")).toBeInTheDocument();
	});

	it("animates the drawn check only for sub-goals that transition to done after mount", () => {
		const { container, rerender } = render(<GoalCard {...baseProps} />);
		expect(container.querySelectorAll(".ts-goal-card__sub-mark--done[data-ts-play]")).toHaveLength(0);

		rerender(
			<GoalCard
				{...baseProps}
				subGoals={[
					{ id: "s1", label: "Match 4 Mada payout batches", progress: 1 },
					{ id: "s2", label: "Verify Aramex COD deposits", progress: 1 },
					{ id: "s3", label: "Reconcile fee variance on batch MADA-1128", progress: 1 },
					{ id: "s4", label: "Export VAT summary for Moe", progress: 0 },
				]}
			/>,
		);
		expect(container.querySelectorAll(".ts-goal-card__sub-mark--done[data-ts-play]")).toHaveLength(1);
	});

	it("renders Arabic labels, Arabic-Indic numerals, and custom mark", () => {
		render(
			<GoalCard
				agent="Custom Agent"
				mark={<span data-testid="custom-mark">M</span>}
				goal="إقفال تسويات مدى لشهر نوفمبر"
				due="٣٠ نوفمبر"
				locale="ar"
				subGoals={[
					{ id: "s1", label: "مطابقة ٤ دفعات", progress: 1 },
					{ id: "s2", label: "معالجة فرق الرسوم", progress: 0.5 },
				]}
			/>,
		);
		expect(screen.getByTestId("custom-mark")).toBeInTheDocument();
		expect(screen.getByText("Custom Agent")).toBeInTheDocument();
		const meter = screen.getByRole("meter", { name: "تقدم الهدف" });
		expect(meter).toHaveAttribute("aria-valuenow", "75");
		expect(meter).toHaveAttribute("aria-valuetext", "اكتمل ٧٥٪، ١ من ٢ أهداف فرعية");
		expect(screen.getByText("على المسار")).toBeInTheDocument();
		expect(screen.getByRole("article").textContent).toContain("Custom Agent، الاستحقاق ٣٠ نوفمبر");
	});

	it.each(["en", "ar"] as const)("hides OpenUI actions without a host handler in %s", (locale) => {
		const fixture = readFileSync(`packages/ui/src/react/GoalCard/GoalCard.fixture.${locale}.txt`, "utf8");
		render(<TensquadsRenderer stream={fixture} locale={locale} />);
		expect(
			screen.queryByRole("button", { name: locale === "ar" ? "تشغيل الآن" : "Run now" }),
		).not.toBeInTheDocument();
		expect(screen.queryByRole("button", { name: locale === "ar" ? "تخطي" : "Skip" })).not.toBeInTheDocument();
		expect(screen.queryByRole("button", { name: locale === "ar" ? "مراجعة" : "Review" })).not.toBeInTheDocument();
		expect(
			screen.getByText(locale === "ar" ? "بانتظار موافقة مو على فرق الرسوم" : "Waiting on Moe to approve variance"),
		).toBeInTheDocument();
		expect(screen.getByText(locale === "ar" ? "عائق ١" : "1 blocker")).toBeInTheDocument();
	});

	it.each(["en", "ar"] as const)("hides ChatReply actions without a host handler in %s", (locale) => {
		const fixture = readFileSync(`packages/ui/src/react/GoalCard/GoalCard.fixture.${locale}.txt`, "utf8");
		render(<ChatReply reply={`\`\`\`openui\n${fixture}\n\`\`\``} locale={locale} />);
		expect(
			screen.queryByRole("button", { name: locale === "ar" ? "تشغيل الآن" : "Run now" }),
		).not.toBeInTheDocument();
		expect(screen.queryByRole("button", { name: locale === "ar" ? "تخطي" : "Skip" })).not.toBeInTheDocument();
		expect(screen.queryByRole("button", { name: locale === "ar" ? "مراجعة" : "Review" })).not.toBeInTheDocument();
		expect(
			screen.getByText(locale === "ar" ? "بانتظار موافقة مو على فرق الرسوم" : "Waiting on Moe to approve variance"),
		).toBeInTheDocument();
		expect(screen.getByText(locale === "ar" ? "عائق ١" : "1 blocker")).toBeInTheDocument();
	});

	it("parses and renders English and Arabic OpenUI fixtures and emits D23 actions", async () => {
		for (const locale of ["en", "ar"] as const) {
			const fixture = readFileSync(`packages/ui/src/react/GoalCard/GoalCard.fixture.${locale}.txt`, "utf8");
			const parsed = createParser(createTensquadsLibrary(locale).toJSONSchema()).parse(fixture);
			expect(parsed.root).toBeTruthy();
			expect(parsed.meta.errors).toEqual([]);

			const onAction = vi.fn();
			render(<TensquadsRenderer stream={fixture} locale={locale} onAction={onAction} />);
			const runButton = screen.getByRole("button", { name: locale === "ar" ? "تشغيل الآن" : "Run now" });
			fireEvent.click(runButton);
			expect(onAction).toHaveBeenCalledWith(
				expect.objectContaining({
					type: "GoalCardRunNow",
					formName: "GoalCard",
				}),
			);
			cleanup();
		}
	});

	it("locks Run now, Skip, and Review after OpenUI acceptance", async () => {
		const fixture = readFileSync("packages/ui/src/react/GoalCard/GoalCard.fixture.en.txt", "utf8");
		const onAction = vi.fn(() => true);
		render(<TensquadsRenderer stream={fixture} locale="en" onAction={onAction} />);

		const runButton = screen.getByRole("button", { name: "Run now" });
		const skipButton = screen.getByRole("button", { name: "Skip" });
		const reviewButton = screen.getByRole("button", { name: "Review" });

		await act(async () => {
			fireEvent.click(runButton);
		});

		expect(onAction).toHaveBeenCalledTimes(1);
		expect(runButton).toBeDisabled();
		expect(skipButton).toBeDisabled();
		expect(reviewButton).toBeDisabled();

		fireEvent.click(runButton);
		fireEvent.click(skipButton);
		fireEvent.click(reviewButton);
		expect(onAction).toHaveBeenCalledTimes(1);
	});

	it.each(["veto", "async-veto", "reject", "throw"] as const)(
		"releases the OpenUI action lock after host %s",
		async (mode) => {
			const fixture = readFileSync("packages/ui/src/react/GoalCard/GoalCard.fixture.en.txt", "utf8");
			const onAction = vi
				.fn()
				.mockImplementationOnce(() => {
					if (mode === "throw") throw new Error("Host error");
					if (mode === "reject") return Promise.reject(new Error("Host error"));
					if (mode === "async-veto") return Promise.resolve(false);
					return false;
				})
				.mockResolvedValue(true);

			render(<TensquadsRenderer stream={fixture} locale="en" onAction={onAction} />);
			const runButton = screen.getByRole("button", { name: "Run now" });
			const skipButton = screen.getByRole("button", { name: "Skip" });

			await act(async () => {
				fireEvent.click(runButton);
			});

			await waitFor(() => {
				expect(runButton).toBeEnabled();
				expect(skipButton).toBeEnabled();
			});

			await act(async () => {
				fireEvent.click(skipButton);
			});

			expect(onAction).toHaveBeenCalledTimes(2);
			expect(onAction).toHaveBeenLastCalledWith(expect.objectContaining({ type: "GoalCardSkip" }));
			expect(runButton).toBeDisabled();
			expect(skipButton).toBeDisabled();
		},
	);

	it("dispatches once on synchronous double click with async acceptance", async () => {
		const fixture = readFileSync("packages/ui/src/react/GoalCard/GoalCard.fixture.en.txt", "utf8");
		let accept!: (value: boolean) => void;
		const onAction = vi.fn(
			() =>
				new Promise<boolean>((resolve) => {
					accept = resolve;
				}),
		);

		render(<TensquadsRenderer stream={fixture} locale="en" onAction={onAction} />);
		const runButton = screen.getByRole("button", { name: "Run now" });
		const skipButton = screen.getByRole("button", { name: "Skip" });

		fireEvent.click(runButton);
		fireEvent.click(runButton);
		fireEvent.click(skipButton);
		expect(onAction).toHaveBeenCalledTimes(1);

		await act(async () => {
			accept(true);
		});

		expect(runButton).toBeDisabled();
		expect(skipButton).toBeDisabled();
		fireEvent.click(runButton);
		fireEvent.click(skipButton);
		expect(onAction).toHaveBeenCalledTimes(1);
	});
});
