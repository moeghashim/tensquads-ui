"use client";

import { AgentRun, type AgentRunStep, Badge, Squadmate } from "@tensquads/ui/react";
import type { AgentState } from "@tensquads/ui/schemas";
import { builderCopy, type WorkflowLocale } from "./copy";

export type PetraRunPhase = "planning" | "running" | "waiting" | "done" | "stopped";

const PETRA_SQUADMATE_STATE: Record<PetraRunPhase, AgentState> = {
	planning: "planning",
	running: "running",
	waiting: "waiting",
	done: "done",
	stopped: "idle",
};

export interface PetraRunPanelProps {
	locale: WorkflowLocale;
	phase: PetraRunPhase;
	steps: readonly AgentRunStep[];
	note?: string;
	reducedMotion: boolean;
	onStop: () => void;
	onReplay: () => void;
	onClose: () => void;
}

export function PetraRunPanel({
	locale,
	phase,
	steps,
	note,
	reducedMotion,
	onStop,
	onReplay,
	onClose,
}: PetraRunPanelProps) {
	const copy = builderCopy[locale];
	const active = phase === "planning" || phase === "running" || phase === "waiting";
	const squadmateState = PETRA_SQUADMATE_STATE[phase];
	const title =
		phase === "done" ? copy.petraDoneTitle : phase === "stopped" ? copy.petraStoppedTitle : copy.petraRunTitle;
	const runState = phase === "done" ? "done" : phase === "stopped" ? "paused" : "working";
	const phaseLabel =
		phase === "planning"
			? copy.petraPlanning
			: phase === "running"
				? copy.petraRunning
				: phase === "waiting"
					? copy.petraWaiting
					: phase === "stopped"
						? copy.petraStopped
						: copy.petraDone;
	const phaseTone =
		phase === "done" ? "success" : phase === "waiting" ? "warning" : phase === "stopped" ? "default" : "info";

	return (
		<aside
			className="builder-petra-log"
			aria-label={copy.petraPanelLabel}
			data-phase={phase}
			data-reduced-motion={reducedMotion ? "true" : undefined}
		>
			<div className="builder-petra-log__status">
				<Squadmate
					agent="petra"
					state={squadmateState}
					size={36}
					locale={locale}
					animated={!reducedMotion && (phase === "planning" || phase === "running")}
				/>
				<div className="builder-petra-log__meta">
					<strong>{title}</strong>
					<Badge tone={phaseTone} data-petra-phase={phase}>
						{phaseLabel}
					</Badge>
				</div>
			</div>
			<AgentRun
				agent="petra"
				title={title}
				state={runState}
				statusLabel={phaseLabel}
				steps={steps}
				note={note}
				compact
				locale={locale}
				action={
					active
						? { label: copy.petraStop, icon: "pause", onClick: onStop }
						: { label: copy.petraReplay, icon: "retry", onClick: onReplay }
				}
				secondaryAction={{ label: copy.petraClose, icon: "none", onClick: onClose }}
			/>
		</aside>
	);
}
