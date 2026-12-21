"use client";

import { definePrimitive } from "@ui-sdk/core";
import { createParts } from "@ui-sdk/react/primitive";
import type { ComponentPropsWithoutRef } from "react";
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
	/** Mascot motion on the feed's squadmate. Defaults to `true`. Set `false` when another squadmate on the screen is the performer (D33). */
	animated?: boolean;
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

function findStepState(steps: readonly ActivityFeedStep[], stepId: string): ActivityFeedStepState | undefined {
	return steps.find((step) => step.id === stepId)?.state;
}

type ActivityFeedPrimitiveOptions = {
	steps: readonly ActivityFeedStep[];
	locale: Locale;
};

const activityFeedPrimitive = definePrimitive({
	name: "activity-feed",
	options: {
		steps: "value",
		locale: "string",
	},
	state: (options: ActivityFeedPrimitiveOptions) => ({
		feedState: resolveFeedState(options.steps),
		steps: options.steps,
		announcement: "",
	}),
	sync: (options) => ({
		feedState: resolveFeedState(options.steps),
		steps: options.steps,
	}),
	api: (context) => {
		let prevStates = new Map(context.options().steps.map((step) => [step.id, step.state]));
		let announcedIds: string[] = [];

		context.onOptions((options) => {
			const nextMap = new Map(options.steps.map((step) => [step.id, step.state]));
			const newlyDone: ActivityFeedStep[] = [];
			for (const step of options.steps) {
				const prevState = prevStates.get(step.id);
				if (prevState !== undefined && prevState !== "done" && step.state === "done") {
					newlyDone.push(step);
				}
			}
			prevStates = nextMap;

			if (newlyDone.length > 0) {
				announcedIds = newlyDone.map((step) => step.id);
				context.store.set({
					announcement: formatDoneAnnouncement(
						newlyDone.map((step) => step.label),
						options.locale,
					),
				});
			} else if (announcedIds.some((id) => nextMap.get(id) !== "done")) {
				announcedIds = [];
				context.store.set({ announcement: "" });
			}
		});

		return {};
	},
	slots: (slot) => ({
		root: slot<{ label: string }>({
			props: { label: "string" },
			attrs: (state, { props }) => ({
				"aria-label": props.label,
				"data-state": state.feedState,
			}),
		}),
		step: slot<{ stepId: string }>({
			props: { stepId: "string" },
			attrs: (state, { props }) => ({
				"data-state": findStepState(state.steps, props.stepId),
			}),
		}),
		marker: slot<{ stepId: string }>({
			props: { stepId: "string" },
			attrs: (state, { props }) => ({
				"data-state": findStepState(state.steps, props.stepId),
				"aria-hidden": "true",
			}),
		}),
		state: slot<{ stepId: string }>({
			props: { stepId: "string" },
			attrs: (state, { props }) => ({
				"data-state": findStepState(state.steps, props.stepId),
			}),
		}),
		live: slot<object, { announcement: string }>({
			role: "status",
			attrs: () => ({
				"aria-live": "polite",
				"aria-atomic": "true",
			}),
			state: (state) => ({ announcement: state.announcement }),
		}),
	}),
});

const {
	Root: ActivityFeedRoot,
	Step: ActivityFeedStepPart,
	Marker: ActivityFeedMarker,
	State: ActivityFeedStatePart,
	Live: ActivityFeedLive,
} = createParts(activityFeedPrimitive, {
	root: "section",
	step: "li",
	marker: "span",
	state: "span",
	live: "div",
});

export function ActivityFeed({
	heading,
	steps,
	squadmate,
	subtitle,
	locale = "en",
	animated = true,
	className,
	"aria-label": ariaLabel,
	...props
}: ActivityFeedProps) {
	const overallState = resolveFeedState(steps);
	const overallLabel = activityFeedStateLabel(overallState, locale);
	const squadmateState = SQUADMATE_STATE[overallState];
	const animateSquadmate = animated && (overallState === "running" || overallState === "done");

	return (
		<ActivityFeedRoot
			{...props}
			steps={steps}
			locale={locale}
			label={ariaLabel ?? heading}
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
						<ActivityFeedStepPart key={step.id} stepId={step.id} className="ts-activity-feed__step">
							<ActivityFeedMarker stepId={step.id} className="ts-activity-feed__marker">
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
							</ActivityFeedMarker>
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
								<ActivityFeedStatePart stepId={step.id} className="ts-activity-feed__state">
									{stateLabel}
								</ActivityFeedStatePart>
							</div>
						</ActivityFeedStepPart>
					);
				})}
			</ol>

			<ActivityFeedLive className="ts-activity-feed__live">{({ announcement }) => announcement}</ActivityFeedLive>
		</ActivityFeedRoot>
	);
}
