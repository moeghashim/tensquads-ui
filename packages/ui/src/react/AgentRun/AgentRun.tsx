"use client";

import { definePrimitive } from "@ui-sdk/core";
import { createParts } from "@ui-sdk/react/primitive";
import type { ComponentProps, ReactNode } from "react";
import type { AgentSlug, AgentState, Locale } from "../../schemas/index.js";
import { Badge, type BadgeTone } from "../Badge/Badge.js";
import { Button } from "../Button/Button.js";
import { useAutoHeight } from "../internal/motion/useAutoHeight.js";
import { Progress } from "../Progress/Progress.js";
import { Squadmate, squadmateCharacterName } from "../Squadmate/Squadmate.js";

export type AgentRunState = "working" | "paused" | "done" | "failed";
export type AgentRunStepStatus = "done" | "active" | "paused" | "failed" | "pending";
export type AgentRunActionIcon = "pause" | "play" | "ship" | "retry" | "none";

export type AgentRunStep = {
	id?: string;
	label: string;
	status: AgentRunStepStatus;
};

export type AgentRunAction = {
	label: string;
	name?: string;
	onClick?: () => void;
	disabled?: boolean;
	icon?: AgentRunActionIcon;
};

export type AgentRunActionEvent = {
	name: string;
	label: string;
	state: AgentRunState;
	title: string;
};

const RUN_TONE: Record<AgentRunState, BadgeTone> = {
	working: "info",
	paused: "warning",
	done: "success",
	failed: "danger",
};

const RUN_MATE_STATE: Record<AgentRunState, AgentState> = {
	working: "running",
	paused: "blocked",
	done: "done",
	failed: "escalated",
};

const DEFAULT_ACTION_ICON: Record<AgentRunState, AgentRunActionIcon> = {
	working: "pause",
	paused: "play",
	done: "ship",
	failed: "retry",
};

const STATE_LABELS: Record<Locale, Record<AgentRunState, string>> = {
	en: {
		working: "Working",
		paused: "Paused",
		done: "Done",
		failed: "Failed",
	},
	ar: {
		working: "قيد العمل",
		paused: "متوقف مؤقتًا",
		done: "تم",
		failed: "فشل",
	},
};

const STEP_STATUS_LABELS: Record<Locale, Record<AgentRunStepStatus, string>> = {
	en: {
		done: "Done",
		active: "In progress",
		paused: "Paused",
		failed: "Failed",
		pending: "Pending",
	},
	ar: {
		done: "مكتمل",
		active: "قيد التنفيذ",
		paused: "متوقف مؤقتًا",
		failed: "فشل",
		pending: "قادم",
	},
};

type AgentRunPrimitiveOptions = {
	runState: AgentRunState;
	compact: boolean;
};

const agentRunPrimitive = definePrimitive({
	name: "agent-run",
	options: { runState: "string", compact: "boolean" },
	state: (options: AgentRunPrimitiveOptions) => ({
		runState: options.runState,
		compact: options.compact,
	}),
	sync: (options) => ({
		runState: options.runState,
		compact: options.compact,
	}),
	api: () => ({}),
	slots: (slot) => ({
		root: slot<{ label: string }>({
			props: { label: "string" },
			attrs: (state, { props }) => ({
				"aria-label": props.label,
				"aria-busy": state.runState === "working" ? "true" : undefined,
				"data-state": state.runState,
				"data-compact": state.compact ? "" : undefined,
			}),
		}),
	}),
});

const { Root: AgentRunRoot } = createParts(agentRunPrimitive, { root: "article" });

function formatStepProgress(current: number, total: number, locale: Locale): string {
	const formatter = new Intl.NumberFormat(locale === "ar" ? "ar-EG-u-nu-arab" : "en-US");
	if (locale === "ar") return `${formatter.format(current)} من ${formatter.format(total)} خطوات`;
	return `${formatter.format(current)} of ${formatter.format(total)} steps`;
}

function renderActionIcon(icon: AgentRunActionIcon) {
	if (icon === "none") return null;
	if (icon === "pause") {
		return (
			<span className="ts-agent-run__action-icon" aria-hidden="true">
				<svg
					aria-hidden="true"
					viewBox="0 0 16 16"
					fill="none"
					stroke="currentColor"
					strokeWidth="1.7"
					strokeLinecap="round"
				>
					<path d="M5.5 3.5v9M10.5 3.5v9" />
				</svg>
			</span>
		);
	}
	if (icon === "play") {
		return (
			<span className="ts-agent-run__action-icon" aria-hidden="true">
				<svg aria-hidden="true" viewBox="0 0 16 16" fill="currentColor">
					<path d="M5 3.5 12.5 8 5 12.5z" />
				</svg>
			</span>
		);
	}
	if (icon === "retry") {
		return (
			<span className="ts-agent-run__action-icon" aria-hidden="true">
				<svg
					aria-hidden="true"
					viewBox="0 0 16 16"
					fill="none"
					stroke="currentColor"
					strokeWidth="1.7"
					strokeLinecap="round"
					strokeLinejoin="round"
				>
					<path d="M13 8a5 5 0 1 1-1.4-3.5L13 6m0-3v3h-3" />
				</svg>
			</span>
		);
	}
	return (
		<span className="ts-agent-run__action-icon" data-mirror="" aria-hidden="true">
			<svg
				aria-hidden="true"
				viewBox="0 0 16 16"
				fill="none"
				stroke="currentColor"
				strokeWidth="1.7"
				strokeLinecap="round"
				strokeLinejoin="round"
			>
				<path d="M3 8h10M9.5 4.5 13 8l-3.5 3.5" />
			</svg>
		</span>
	);
}

function renderStepMark(status: AgentRunStepStatus) {
	if (status === "done") {
		return (
			<span
				className="ts-agent-run__mark ts-agent-run__mark--done ts-motion-mark"
				data-ts-play=""
				aria-hidden="true"
			>
				<svg
					aria-hidden="true"
					viewBox="0 0 16 16"
					fill="none"
					stroke="currentColor"
					strokeWidth="1.8"
					strokeLinecap="round"
					strokeLinejoin="round"
				>
					<path data-ts-stroke="" pathLength={1} d="M3.5 8.5 6.5 11.5 12.5 4.5" />
				</svg>
			</span>
		);
	}
	if (status === "active") {
		return (
			<span className="ts-agent-run__mark ts-agent-run__mark--active" aria-hidden="true">
				<span className="ts-agent-run__spinner ts-motion-loading" />
			</span>
		);
	}
	if (status === "paused") {
		return (
			<span className="ts-agent-run__mark ts-agent-run__mark--paused" aria-hidden="true">
				<svg
					aria-hidden="true"
					viewBox="0 0 16 16"
					fill="none"
					stroke="currentColor"
					strokeWidth="1.7"
					strokeLinecap="round"
				>
					<path d="M5.5 3.5v9M10.5 3.5v9" />
				</svg>
			</span>
		);
	}
	if (status === "failed") {
		return (
			<span className="ts-agent-run__mark ts-agent-run__mark--failed" aria-hidden="true">
				<svg
					aria-hidden="true"
					viewBox="0 0 16 16"
					fill="none"
					stroke="currentColor"
					strokeWidth="1.7"
					strokeLinecap="round"
					strokeLinejoin="round"
				>
					<circle cx="8" cy="8" r="6" />
					<path d="M8 5v3.5M8 11h.01" />
				</svg>
			</span>
		);
	}
	return <span className="ts-agent-run__mark ts-agent-run__mark--pending" aria-hidden="true" />;
}

export type AgentRunProps = Omit<ComponentProps<"article">, "title"> & {
	agent: AgentSlug;
	agentName?: string;
	title: string;
	state: AgentRunState;
	steps: readonly AgentRunStep[];
	elapsed?: string;
	statusLabel?: string;
	progress?: number | null;
	progressLabel?: string;
	note?: ReactNode;
	error?: ReactNode;
	action?: AgentRunAction;
	secondaryAction?: AgentRunAction;
	onAction?: (event: AgentRunActionEvent) => void;
	disabled?: boolean;
	compact?: boolean;
	animated?: boolean;
	locale?: Locale;
};

export function AgentRun({
	agent,
	agentName,
	title,
	state,
	steps,
	elapsed,
	statusLabel,
	progress,
	progressLabel,
	note,
	error,
	action,
	secondaryAction,
	onAction,
	disabled = false,
	compact = false,
	animated = false,
	locale = "en",
	className,
	"aria-label": ariaLabel,
	...props
}: AgentRunProps) {
	const { outerRef, innerRef } = useAutoHeight("smooth");
	const resolvedAgentName = agentName ?? squadmateCharacterName(agent, locale);
	const resolvedStatusLabel = statusLabel ?? STATE_LABELS[locale][state];
	const showProgress = state === "working" || progress !== undefined;

	let progressValue: number | null = progress ?? null;
	let resolvedProgressLabel = progressLabel;
	if (showProgress && progress === undefined && steps.length > 0) {
		const doneCount = steps.filter((step) => step.status === "done").length;
		const hasActive = steps.some((step) => step.status === "active");
		const currentStep = Math.min(steps.length, doneCount + (hasActive ? 1 : 0));
		progressValue = Math.round((currentStep / steps.length) * 100);
		if (resolvedProgressLabel === undefined) {
			resolvedProgressLabel = formatStepProgress(currentStep, steps.length, locale);
		}
	}

	const invokeAction = (item: AgentRunAction) => {
		item.onClick?.();
		onAction?.({
			name: item.name ?? item.label,
			label: item.label,
			state,
			title,
		});
	};

	const primaryIcon = action ? (action.icon ?? DEFAULT_ACTION_ICON[state]) : "none";
	const secondaryIcon = secondaryAction ? (secondaryAction.icon ?? "none") : "none";

	return (
		<AgentRunRoot
			{...props}
			runState={state}
			compact={compact}
			label={ariaLabel ?? `${title} — ${resolvedAgentName}${locale === "ar" ? "، " : ", "}${resolvedStatusLabel}`}
			className={["ts-agent-run", `ts-agent-run--${state}`, compact && "ts-agent-run--compact", className]
				.filter(Boolean)
				.join(" ")}
		>
			<div ref={outerRef}>
				<div ref={innerRef} className="ts-agent-run__body">
					<header className="ts-agent-run__header">
						<div className="ts-agent-run__identity">
							<span className="ts-agent-run__mate">
								<Squadmate
									agent={agent}
									state={RUN_MATE_STATE[state]}
									size={24}
									locale={locale}
									animated={animated}
								/>
							</span>
							<div className="ts-agent-run__heading">
								<strong className="ts-agent-run__title">{title}</strong>
								<span className="ts-agent-run__agent">{resolvedAgentName}</span>
							</div>
						</div>
						<span className="ts-agent-run__meta">
							{elapsed && <time className="ts-agent-run__elapsed">{elapsed}</time>}
							<Badge key={state} tone={RUN_TONE[state]} className="ts-agent-run__badge">
								{resolvedStatusLabel}
							</Badge>
						</span>
					</header>

					{showProgress && (
						<div className="ts-agent-run__progress">
							<Progress
								value={progressValue}
								tone={state === "failed" ? "danger" : state === "done" ? "success" : "default"}
								locale={locale}
								aria-label={resolvedProgressLabel ?? title}
							/>
							{resolvedProgressLabel && (
								<span className="ts-agent-run__progress-label">{resolvedProgressLabel}</span>
							)}
						</div>
					)}

					{steps.length > 0 && (
						<ol className="ts-agent-run__steps">
							{steps.map((step) => (
								<li
									key={step.id ?? step.label}
									className={`ts-agent-run__step ts-agent-run__step--${step.status}`}
									data-status={step.status}
								>
									{renderStepMark(step.status)}
									<span className="ts-agent-run__step-label">
										<span className="ts-agent-run__sr">{STEP_STATUS_LABELS[locale][step.status]}: </span>
										<span>{step.label}</span>
									</span>
								</li>
							))}
						</ol>
					)}

					{note != null && <p className="ts-agent-run__note">{note}</p>}
					{error != null && (
						<p className="ts-agent-run__error" role="alert">
							{error}
						</p>
					)}

					{(action || secondaryAction) && (
						<footer className="ts-agent-run__footer">
							{action && (
								<Button
									type="button"
									variant={state === "done" ? "solid" : "soft"}
									size="sm"
									disabled={disabled || action.disabled}
									onClick={() => invokeAction(action)}
								>
									{primaryIcon !== "ship" && renderActionIcon(primaryIcon)}
									{action.label}
									{primaryIcon === "ship" && renderActionIcon(primaryIcon)}
								</Button>
							)}
							{secondaryAction && (
								<Button
									type="button"
									variant="ghost"
									size="sm"
									disabled={disabled || secondaryAction.disabled}
									onClick={() => invokeAction(secondaryAction)}
								>
									{renderActionIcon(secondaryIcon)}
									{secondaryAction.label}
								</Button>
							)}
						</footer>
					)}
				</div>
			</div>
		</AgentRunRoot>
	);
}
