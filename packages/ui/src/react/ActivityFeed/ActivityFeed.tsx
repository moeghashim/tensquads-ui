"use client";

import { type ComponentPropsWithoutRef, useEffect, useRef, useState } from "react";
import { ICON_PATHS } from "../../icons/icons.js";
import type { AgentSlug, AgentState, Locale } from "../../schemas/index.js";
import { Badge, type BadgeTone } from "../Badge/Badge.js";
import { formatRollingValue } from "../internal/motion/format.js";
import { RollingDigits } from "../internal/motion/RollingDigits.js";
import { Squadmate } from "../Squadmate/Squadmate.js";

export type ActivityFeedStepState = "queued" | "running" | "done";

export type ActivityFeedStep = {
	id: string;
	label: string;
	state: ActivityFeedStepState;
	count?: number;
	countLabel?: string;
	detail?: string;
};

export type ActivityFeedProps = Omit<ComponentPropsWithoutRef<"section">, "title"> & {
	heading: string;
	steps: readonly ActivityFeedStep[];
	squadmate?: AgentSlug;
	subtitle?: string;
	locale?: Locale;
};

const STATE_LABELS: Record<Locale, Record<ActivityFeedStepState, string>> = {
	en: {
		queued: "Queued",
		running: "Running",
		done: "Done",
	},
	ar: {
		queued: "في الانتظار",
		running: "قيد العمل",
		done: "تم",
	},
};

const STATE_TONE: Record<ActivityFeedStepState, BadgeTone> = {
	queued: "default",
	running: "info",
	done: "success",
};

const SQUADMATE_STATE: Record<ActivityFeedStepState, AgentState> = {
	queued: "waiting",
	running: "running",
	done: "done",
};

const STEP_ICON = {
	queued: ICON_PATHS.more,
	running: ICON_PATHS.clock,
	done: ICON_PATHS.check,
} as const;

function activityFeedStateLabel(state: ActivityFeedStepState, locale: Locale): string {
	return STATE_LABELS[locale][state];
}

function resolveFeedState(steps: readonly ActivityFeedStep[]): ActivityFeedStepState {
	if (steps.some((step) => step.state === "running")) return "running";
	if (steps.length > 0 && steps.every((step) => step.state === "done")) return "done";
	return "queued";
}

function formatDoneAnnouncement(labels: readonly string[], locale: Locale): string {
	const doneWord = STATE_LABELS[locale].done;
	const separator = locale === "ar" ? "، " : ". ";
	return labels.map((label) => `${label}: ${doneWord}`).join(separator);
}

export function ActivityFeed({
	heading,
	steps,
	squadmate,
	subtitle,
	locale = "en",
	className,
	"aria-label": ariaLabel,
	...props
}: ActivityFeedProps) {
	const overallState = resolveFeedState(steps);
	const overallLabel = activityFeedStateLabel(overallState, locale);
	const squadmateState = SQUADMATE_STATE[overallState];
	const animateSquadmate = overallState === "running" || overallState === "done";

	const prevStatesRef = useRef<Map<string, ActivityFeedStepState> | null>(null);
	const announcedIdsRef = useRef<string[]>([]);
	const [announcement, setAnnouncement] = useState("");

	useEffect(() => {
		const previous = prevStatesRef.current;
		const nextMap = new Map(steps.map((step) => [step.id, step.state]));
		if (previous !== null) {
			const newlyDone: ActivityFeedStep[] = [];
			for (const step of steps) {
				const prevState = previous.get(step.id);
				if (prevState !== undefined && prevState !== "done" && step.state === "done") {
					newlyDone.push(step);
				}
			}
			if (newlyDone.length > 0) {
				announcedIdsRef.current = newlyDone.map((step) => step.id);
				setAnnouncement(
					formatDoneAnnouncement(
						newlyDone.map((step) => step.label),
						locale,
					),
				);
			} else if (announcedIdsRef.current.some((id) => nextMap.get(id) !== "done")) {
				announcedIdsRef.current = [];
				setAnnouncement("");
			}
		}
		prevStatesRef.current = nextMap;
	}, [steps, locale]);

	return (
		<section
			{...props}
			data-slot="activity-feed"
			data-state={overallState}
			aria-label={ariaLabel ?? heading}
			className={["ts-activity-feed", className].filter(Boolean).join(" ")}
		>
			<div className="ts-activity-feed__head" data-slot="activity-feed-head">
				<div className="ts-activity-feed__identity">
					{squadmate ? (
						<span className="ts-activity-feed__mate" data-slot="activity-feed-squadmate">
							<Squadmate
								agent={squadmate}
								state={squadmateState}
								size={36}
								locale={locale}
								animated={animateSquadmate}
							/>
						</span>
					) : null}
					<div className="ts-activity-feed__titles">
						<h2 className="ts-activity-feed__heading" data-slot="activity-feed-heading">
							{heading}
						</h2>
						{subtitle ? (
							<p className="ts-activity-feed__subtitle" data-slot="activity-feed-subtitle">
								{subtitle}
							</p>
						) : null}
					</div>
				</div>
				<Badge tone={STATE_TONE[overallState]} className="ts-activity-feed__badge">
					{overallLabel}
				</Badge>
			</div>

			<ol className="ts-activity-feed__list" data-slot="activity-feed-list">
				{steps.map((step) => {
					const stateLabel = activityFeedStateLabel(step.state, locale);
					const hasCount = typeof step.count === "number" && Number.isFinite(step.count);
					return (
						<li
							key={step.id}
							className="ts-activity-feed__step"
							data-slot="activity-feed-step"
							data-state={step.state}
						>
							<span
								className="ts-activity-feed__marker"
								data-slot="activity-feed-marker"
								data-state={step.state}
								aria-hidden="true"
							>
								<svg
									viewBox="0 0 16 16"
									width="12"
									height="12"
									fill="none"
									stroke="currentColor"
									strokeWidth="1.75"
									strokeLinecap="round"
									strokeLinejoin="round"
									aria-hidden="true"
								>
									<path d={STEP_ICON[step.state]} />
								</svg>
							</span>
							<div className="ts-activity-feed__body">
								<div className="ts-activity-feed__label" data-slot="activity-feed-label">
									{step.label}
								</div>
								{step.detail ? (
									<div className="ts-activity-feed__detail" data-slot="activity-feed-detail">
										{step.detail}
									</div>
								) : null}
							</div>
							<div className="ts-activity-feed__meta">
								{hasCount ? (
									<span className="ts-activity-feed__count" data-slot="activity-feed-count">
										<RollingDigits value={formatRollingValue(step.count as number, locale)} live="off" />
										{step.countLabel ? (
											<span className="ts-activity-feed__count-label">{step.countLabel}</span>
										) : null}
									</span>
								) : null}
								<span
									className="ts-activity-feed__state"
									data-slot="activity-feed-state"
									data-state={step.state}
								>
									{stateLabel}
								</span>
							</div>
						</li>
					);
				})}
			</ol>

			<div
				className="ts-activity-feed__live"
				data-slot="activity-feed-live"
				role="status"
				aria-live="polite"
				aria-atomic="true"
			>
				{announcement}
			</div>
		</section>
	);
}
