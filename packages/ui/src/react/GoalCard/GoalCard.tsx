import { Meter } from "@ui-sdk/react/meter";
import { Progress, ProgressIndicator, ProgressTrack } from "@ui-sdk/react/progress";
import { type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { type AgentSlug, AgentSlugSchema, type AgentState, type Locale } from "../../schemas/index.js";
import { Badge } from "../Badge/Badge.js";
import { Button } from "../Button/Button.js";
import { Squadmate, squadmateCharacterName } from "../Squadmate/Squadmate.js";

export type GoalCardSubGoalStatus = "todo" | "active" | "done";

export type GoalCardSubGoal = {
	id: string;
	label: string;
	progress: number;
	status?: GoalCardSubGoalStatus;
};

export type GoalCardBlocker = {
	id: string;
	title: string;
	detail?: string;
	actionLabel?: string;
};

export type GoalCardNextStep = {
	id?: string;
	label: string;
};

export type GoalCardLabels = {
	duePrefix: string;
	onTrack: string;
	done: string;
	blockerCount: (count: number) => string;
	subGoalsDone: (done: number, total: number) => string;
	progressValueText: (percent: number, done: number, total: number) => string;
	progressLabel: string;
	nextStep: string;
	runNow: string;
	skip: string;
	resolve: string;
	completedSummary: (total: number) => string;
};

export type GoalCardProps = {
	agent: AgentSlug | string;
	mark?: ReactNode;
	goal: string;
	due?: string;
	subGoals: readonly GoalCardSubGoal[];
	nextStep?: GoalCardNextStep | string | null;
	blockers?: readonly GoalCardBlocker[];
	completedText?: string;
	locale?: Locale;
	labels?: Partial<GoalCardLabels>;
	disabled?: boolean;
	// biome-ignore lint/suspicious/noConfusingVoidType: Support async handlers returning void or false to veto.
	onRunNow?: (step: GoalCardNextStep) => void | boolean | Promise<void | boolean>;
	// biome-ignore lint/suspicious/noConfusingVoidType: Support async handlers returning void or false to veto.
	onSkip?: (step: GoalCardNextStep) => void | boolean | Promise<void | boolean>;
	// biome-ignore lint/suspicious/noConfusingVoidType: Support async handlers returning void or false to veto.
	onResolve?: (blocker: GoalCardBlocker) => void | boolean | Promise<void | boolean>;
	className?: string;
};

const RING_RADIUS = 22;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;
const FOLD_FALLBACK_MS = 160;

function clamp01(value: number): number {
	if (!Number.isFinite(value)) return 0;
	if (value <= 0) return 0;
	if (value >= 1) return 1;
	return value;
}

function resolveSubGoalStatus(subGoal: GoalCardSubGoal): GoalCardSubGoalStatus {
	if (subGoal.status) return subGoal.status;
	const clamped = clamp01(subGoal.progress);
	if (clamped >= 1) return "done";
	if (clamped > 0) return "active";
	return "todo";
}

function formatNumber(value: number, locale: Locale): string {
	return new Intl.NumberFormat(locale === "ar" ? "ar-EG-u-nu-arab" : "en-US").format(value);
}

function formatPercent(percent: number, locale: Locale): string {
	const num = formatNumber(percent, locale);
	return locale === "ar" ? `${num}٪` : `${num}%`;
}

function defaultLabels(locale: Locale): GoalCardLabels {
	if (locale === "ar") {
		return {
			duePrefix: "الاستحقاق",
			onTrack: "على المسار",
			done: "تم",
			blockerCount: (count) =>
				count === 1 ? `عائق ${formatNumber(count, "ar")}` : `${formatNumber(count, "ar")} عوائق`,
			subGoalsDone: (done, total) => `اكتمل ${formatNumber(done, "ar")} من ${formatNumber(total, "ar")} أهداف فرعية`,
			progressValueText: (percent, done, total) =>
				`اكتمل ${formatPercent(percent, "ar")}، ${formatNumber(done, "ar")} من ${formatNumber(total, "ar")} أهداف فرعية`,
			progressLabel: "تقدم الهدف",
			nextStep: "الخطوة التالية",
			runNow: "تشغيل الآن",
			skip: "تخطي",
			resolve: "مراجعة",
			completedSummary: (total) => `اكتملت الأهداف الفرعية (${formatNumber(total, "ar")})`,
		};
	}
	return {
		duePrefix: "Due",
		onTrack: "On track",
		done: "Done",
		blockerCount: (count) => (count === 1 ? "1 blocker" : `${count} blockers`),
		subGoalsDone: (done, total) => `${done} of ${total} sub-goals done`,
		progressValueText: (percent, done, total) => `${percent}% done, ${done} of ${total} sub-goals`,
		progressLabel: "Goal progress",
		nextStep: "Next step",
		runNow: "Run now",
		skip: "Skip",
		resolve: "Review",
		completedSummary: (total) => `All ${total} sub-goals completed`,
	};
}

function CheckIcon() {
	return (
		<svg
			viewBox="0 0 24 24"
			width="14"
			height="14"
			fill="none"
			stroke="currentColor"
			strokeWidth="2.1"
			strokeLinecap="round"
			strokeLinejoin="round"
			aria-hidden="true"
		>
			<path data-ts-stroke="" pathLength={1} d="M5 12.5 9.5 17 19 7.5" />
		</svg>
	);
}

function PlayIcon() {
	return (
		<svg
			viewBox="0 0 24 24"
			width="15"
			height="15"
			fill="none"
			stroke="currentColor"
			strokeWidth="1.9"
			strokeLinecap="round"
			strokeLinejoin="round"
			aria-hidden="true"
		>
			<path d="M8 6.5v11l9-5.5-9-5.5Z" />
		</svg>
	);
}

function SkipIcon() {
	return (
		<svg
			viewBox="0 0 24 24"
			width="15"
			height="15"
			fill="none"
			stroke="currentColor"
			strokeWidth="1.8"
			strokeLinecap="round"
			strokeLinejoin="round"
			aria-hidden="true"
		>
			<path d="M6 6.5v11l7.5-5.5L6 6.5Z" />
			<path d="M17 6.5v11" />
		</svg>
	);
}

function AlertIcon() {
	return (
		<svg
			viewBox="0 0 24 24"
			width="15"
			height="15"
			fill="none"
			stroke="currentColor"
			strokeWidth="1.8"
			strokeLinecap="round"
			strokeLinejoin="round"
			aria-hidden="true"
		>
			<path d="M12 4 3.5 19h17L12 4Z" />
			<path d="M12 10v4M12 17h.01" />
		</svg>
	);
}

export function GoalCard({
	agent,
	mark,
	goal,
	due,
	subGoals,
	nextStep,
	blockers = [],
	completedText,
	locale = "en",
	labels: labelOverrides,
	disabled = false,
	onRunNow,
	onSkip,
	onResolve,
	className,
}: GoalCardProps) {
	const labels = { ...defaultLabels(locale), ...labelOverrides };

	const resolvedSubs = useMemo(
		() =>
			subGoals.map((sub) => {
				const status = resolveSubGoalStatus(sub);
				const progress = clamp01(sub.progress);
				return {
					...sub,
					status,
					progress,
					percent: Math.round(progress * 100),
				};
			}),
		[subGoals],
	);

	// Track initially completed sub-goals so only newly ticked-off items animate their drawn check.
	const initialDoneIds = useRef<Set<string> | null>(null);
	if (initialDoneIds.current === null) {
		initialDoneIds.current = new Set(resolvedSubs.filter((s) => s.status === "done").map((s) => s.id));
	}

	const totalCount = resolvedSubs.length;
	const doneCount = resolvedSubs.filter((s) => s.status === "done").length;
	const averageProgress = totalCount === 0 ? 0 : resolvedSubs.reduce((sum, s) => sum + s.progress, 0) / totalCount;
	const overallPercent = Math.round(averageProgress * 100);
	const isComplete = totalCount > 0 && overallPercent === 100;
	const ringDashOffset = (RING_CIRCUMFERENCE * (100 - overallPercent)) / 100;

	const [runningNext, setRunningNext] = useState(false);
	const [skippingNext, setSkippingNext] = useState(false);
	const [foldingIds, setFoldingIds] = useState<ReadonlySet<string>>(() => new Set());
	const [resolvedIds, setResolvedIds] = useState<ReadonlySet<string>>(() => new Set());
	const foldTimers = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());

	useEffect(() => {
		const timers = foldTimers.current;
		return () => {
			for (const timer of timers.values()) clearTimeout(timer);
			timers.clear();
		};
	}, []);

	const visibleBlockers = blockers.filter((blocker) => !resolvedIds.has(blocker.id));
	const activeBlockers = visibleBlockers.filter((blocker) => !foldingIds.has(blocker.id));

	const finishFold = (id: string) => {
		const existing = foldTimers.current.get(id);
		if (existing !== undefined) {
			clearTimeout(existing);
			foldTimers.current.delete(id);
		}
		setFoldingIds((prev) => {
			if (!prev.has(id)) return prev;
			const next = new Set(prev);
			next.delete(id);
			return next;
		});
		setResolvedIds((prev) => {
			if (prev.has(id)) return prev;
			const next = new Set(prev);
			next.add(id);
			return next;
		});
	};

	const handleResolve = async (blocker: GoalCardBlocker) => {
		if (!onResolve || disabled || foldingIds.has(blocker.id)) return;
		try {
			const result = await onResolve(blocker);
			if (result === false) return;
			setFoldingIds((prev) => new Set(prev).add(blocker.id));
			const timer = setTimeout(() => finishFold(blocker.id), FOLD_FALLBACK_MS);
			foldTimers.current.set(blocker.id, timer);
		} catch {
			return;
		}
	};

	const normalizedNextStep: GoalCardNextStep | null =
		nextStep == null ? null : typeof nextStep === "string" ? { label: nextStep } : nextStep;

	const handleRunNow = async () => {
		if (!onRunNow || !normalizedNextStep || disabled || runningNext || skippingNext) return;
		setRunningNext(true);
		try {
			await onRunNow(normalizedNextStep);
		} catch {
			return;
		} finally {
			setRunningNext(false);
		}
	};

	const handleSkip = async () => {
		if (!onSkip || !normalizedNextStep || disabled || runningNext || skippingNext) return;
		setSkippingNext(true);
		try {
			await onSkip(normalizedNextStep);
		} catch {
			return;
		} finally {
			setSkippingNext(false);
		}
	};

	const parsedAgent = AgentSlugSchema.safeParse(agent);
	const agentName = parsedAgent.success ? squadmateCharacterName(parsedAgent.data, locale) : agent;
	const squadmateState: AgentState =
		activeBlockers.length > 0
			? "blocked"
			: isComplete
				? "done"
				: resolvedSubs.some((s) => s.status === "active")
					? "running"
					: "planning";

	const statusTone = activeBlockers.length > 0 ? "warning" : isComplete ? "success" : "info";
	const statusText =
		activeBlockers.length > 0
			? labels.blockerCount(activeBlockers.length)
			: isComplete
				? labels.done
				: labels.onTrack;

	const valueText = labels.progressValueText(overallPercent, doneCount, totalCount);

	return (
		<article
			className={["ts-goal-card", className].filter(Boolean).join(" ")}
			data-slot="goal-card"
			data-complete={isComplete ? "true" : "false"}
		>
			<div className="ts-goal-card__top">
				<div className="ts-goal-card__who">
					{mark ? (
						<span className="ts-goal-card__mark-slot">{mark}</span>
					) : parsedAgent.success ? (
						<span className="ts-goal-card__avatar">
							<Squadmate agent={parsedAgent.data} state={squadmateState} size={24} locale={locale} />
						</span>
					) : null}
					<strong className="ts-goal-card__agent">{agentName}</strong>
					{due ? (
						<span className="ts-goal-card__due">
							· {labels.duePrefix} {due}
						</span>
					) : null}
				</div>
				<Badge tone={statusTone}>{statusText}</Badge>
			</div>

			<div className="ts-goal-card__hero">
				<Meter
					className="ts-goal-card__ring"
					value={overallPercent}
					min={0}
					max={100}
					locale={locale === "ar" ? "ar-EG-u-nu-arab" : "en-US"}
					aria-label={labels.progressLabel}
					getValueLabel={() => valueText}
					data-complete={isComplete ? "true" : "false"}
				>
					<svg viewBox="0 0 56 56" aria-hidden="true">
						<circle className="ts-goal-card__ring-track" cx="28" cy="28" r={RING_RADIUS} />
						<circle
							className="ts-goal-card__ring-fill"
							cx="28"
							cy="28"
							r={RING_RADIUS}
							strokeDasharray={RING_CIRCUMFERENCE.toFixed(1)}
							strokeDashoffset={ringDashOffset.toFixed(1)}
						/>
					</svg>
					<span className="ts-goal-card__ring-val" aria-hidden="true">
						{formatPercent(overallPercent, locale)}
					</span>
				</Meter>
				<div className="ts-goal-card__hero-copy">
					<h3 className="ts-goal-card__title">{goal}</h3>
					<p className="ts-goal-card__summary">{labels.subGoalsDone(doneCount, totalCount)}</p>
				</div>
			</div>

			{resolvedSubs.length > 0 && (
				<ul className="ts-goal-card__subs">
					{resolvedSubs.map((sub) => {
						const animateCheck = sub.status === "done" && !initialDoneIds.current?.has(sub.id);
						return (
							<li key={sub.id} className="ts-goal-card__sub" data-state={sub.status}>
								<div className="ts-goal-card__sub-row">
									{sub.status === "done" ? (
										<span
											className="ts-goal-card__sub-mark ts-goal-card__sub-mark--done ts-motion-mark"
											data-ts-play={animateCheck ? "" : undefined}
											aria-hidden="true"
										>
											<CheckIcon />
										</span>
									) : sub.status === "active" ? (
										<span
											className="ts-goal-card__sub-mark ts-goal-card__sub-mark--active"
											aria-hidden="true"
										/>
									) : (
										<span
											className="ts-goal-card__sub-mark ts-goal-card__sub-mark--todo"
											aria-hidden="true"
										/>
									)}
									<span className="ts-goal-card__sub-label">{sub.label}</span>
									{sub.status === "active" && (
										<span className="ts-goal-card__sub-pct">{formatPercent(sub.percent, locale)}</span>
									)}
								</div>
								{sub.status === "active" && (
									<div className="ts-goal-card__sub-bar">
										<Progress
											className="ts-goal-card__progress"
											value={sub.percent}
											min={0}
											max={100}
											aria-label={sub.label}
										>
											<ProgressTrack className="ts-goal-card__bar">
												<ProgressIndicator className="ts-goal-card__bar-fill" />
											</ProgressTrack>
										</Progress>
									</div>
								)}
							</li>
						);
					})}
				</ul>
			)}

			{visibleBlockers.length > 0 && (
				<div className="ts-goal-card__blockers">
					{visibleBlockers.map((blocker) => {
						const isFolding = foldingIds.has(blocker.id);
						return (
							<div
								key={blocker.id}
								className="ts-goal-card__blocker-wrap"
								data-folding={isFolding ? "true" : undefined}
								onTransitionEnd={(event) => {
									if (isFolding && event.target === event.currentTarget) {
										finishFold(blocker.id);
									}
								}}
							>
								<div className="ts-goal-card__blocker-inner">
									<div className="ts-goal-card__blocker" data-slot="goal-card-blocker">
										<div className="ts-goal-card__blocker-copy">
											<AlertIcon />
											<div>
												<strong>{blocker.title}</strong>
												{blocker.detail ? <span>{blocker.detail}</span> : null}
											</div>
										</div>
										{onResolve && (
											<Button
												variant="outline"
												size="sm"
												disabled={disabled || isFolding}
												onClick={() => handleResolve(blocker)}
											>
												{blocker.actionLabel ?? labels.resolve}
											</Button>
										)}
									</div>
								</div>
							</div>
						);
					})}
				</div>
			)}

			{normalizedNextStep ? (
				<div className="ts-goal-card__next" data-slot="goal-card-next">
					<div className="ts-goal-card__next-copy">
						<span className="ts-goal-card__next-eyebrow">{labels.nextStep}</span>
						<span className="ts-goal-card__next-title">{normalizedNextStep.label}</span>
					</div>
					{(onRunNow || onSkip) && (
						<div className="ts-goal-card__next-acts">
							{onRunNow && (
								<Button
									variant="solid"
									size="sm"
									disabled={disabled || skippingNext}
									onClick={() => handleRunNow()}
								>
									<PlayIcon />
									<span>{labels.runNow}</span>
								</Button>
							)}
							{onSkip && (
								<Button
									variant="ghost"
									size="sm"
									disabled={disabled || runningNext}
									onClick={() => handleSkip()}
								>
									<SkipIcon />
									<span>{labels.skip}</span>
								</Button>
							)}
						</div>
					)}
				</div>
			) : isComplete ? (
				<div className="ts-goal-card__done-foot" data-slot="goal-card-done">
					<CheckIcon />
					<span>{completedText ?? labels.completedSummary(totalCount)}</span>
				</div>
			) : null}
		</article>
	);
}
