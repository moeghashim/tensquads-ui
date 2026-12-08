import type { ComponentPropsWithoutRef } from "react";
import type { AgentSlug, AgentState, Locale } from "../../schemas/index.js";
import { Badge } from "../Badge/Badge.js";
import { Squadmate } from "../Squadmate/Squadmate.js";

export type StageTrackStatus = "done" | "current" | "upcoming";

export type StageTrackStage = {
	id: string;
	label: string;
	owner?: AgentSlug;
};

export type StageTrackProps = Omit<ComponentPropsWithoutRef<"section">, "title"> & {
	stages: readonly StageTrackStage[];
	activeStageId: string;
	title?: string;
	ownerTag?: string;
	activeState?: AgentState;
	locale?: Locale;
};

const ENGLISH_STATUS: Record<StageTrackStatus, string> = {
	done: "done",
	current: "current",
	upcoming: "upcoming",
};

const ARABIC_STATUS: Record<StageTrackStatus, string> = {
	done: "تم",
	current: "حاليًا",
	upcoming: "لاحقًا",
};

export function stageTrackStatusLabel(status: StageTrackStatus, locale: Locale = "en"): string {
	return locale === "ar" ? ARABIC_STATUS[status] : ENGLISH_STATUS[status];
}

export function stageTrackAccessibleName(label: string, status: StageTrackStatus, locale: Locale = "en"): string {
	const separator = locale === "ar" ? "،" : ",";
	return `${label}${separator} ${stageTrackStatusLabel(status, locale)}`;
}

function resolveOwnerState(status: StageTrackStatus, activeState: AgentState): AgentState {
	if (status === "done") return "done";
	if (status === "current") return activeState;
	return "idle";
}

export function StageTrack({
	stages,
	activeStageId,
	title,
	ownerTag,
	activeState = "planning",
	locale = "en",
	className,
	"aria-label": ariaLabel,
	...props
}: StageTrackProps) {
	const activeIndex = stages.findIndex((stage) => stage.id === activeStageId);
	const defaultRegionLabel = locale === "ar" ? "مراحل التقدم" : "Stage progress";
	const hasHeader = Boolean(title) || Boolean(ownerTag);

	return (
		<section
			{...props}
			data-slot="stage-track"
			aria-label={ariaLabel ?? title ?? defaultRegionLabel}
			className={["ts-stage-track", className].filter(Boolean).join(" ")}
		>
			{hasHeader && (
				<div className="ts-stage-track__head" data-slot="stage-track-head">
					{title ? (
						<h2 className="ts-stage-track__title" data-slot="stage-track-title">
							{title}
						</h2>
					) : (
						<span />
					)}
					{ownerTag ? (
						<Badge tone="info" className="ts-stage-track__owner-tag">
							{ownerTag}
						</Badge>
					) : null}
				</div>
			)}
			<ol className="ts-stage-track__list" data-slot="stage-track-list">
				{stages.map((stage, index) => {
					const status: StageTrackStatus =
						activeIndex === -1
							? "upcoming"
							: index < activeIndex
								? "done"
								: index === activeIndex
									? "current"
									: "upcoming";
					const isCurrent = status === "current";
					const ownerState = resolveOwnerState(status, activeState);

					return (
						<li
							key={stage.id}
							className="ts-stage-track__item"
							data-slot="stage-track-item"
							data-state={status}
							aria-current={isCurrent ? "step" : undefined}
							aria-label={stageTrackAccessibleName(stage.label, status, locale)}
						>
							<span className="ts-stage-track__owner" data-slot="stage-track-owner">
								{stage.owner ? (
									<Squadmate
										agent={stage.owner}
										state={ownerState}
										size={36}
										locale={locale}
										animated={isCurrent}
									/>
								) : null}
							</span>
							<span className="ts-stage-track__rail" data-slot="stage-track-rail" aria-hidden="true">
								<span className="ts-stage-track__fill" data-slot="stage-track-fill" />
							</span>
							<span className="ts-stage-track__label" data-slot="stage-track-label" aria-hidden="true">
								{stage.label}
							</span>
						</li>
					);
				})}
			</ol>
		</section>
	);
}
