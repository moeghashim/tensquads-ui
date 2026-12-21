"use client";

import {
	BuildStatus,
	type BuildStatusStage,
	SearchActivity,
	SiteBuildMap,
	squadmateCharacterName,
} from "@tensquads/ui/react";
import type { AgentSlug, Locale } from "@tensquads/ui/schemas";
import { type ComponentProps, type ReactNode, useRef } from "react";
import type { BuildSnapshot, ResearchSnapshot } from "./build-progress";
import { researchFinding } from "./build-progress";
import type { MenuKind } from "./data/menus";
import {
	BUILD_STATUS_COPY,
	COMMON_COPY,
	getPathDataset,
	INTERVIEW_COPY,
	ONBOARDING_STAGES,
	type OnboardingStageId,
} from "./data/onboarding-data";
import { type InterviewState, interviewAnswers } from "./InterviewStage";
import { formatOnboardingNumber } from "./onboarding-logic";

export interface BuildRailInput {
	readonly locale: Locale;
	readonly stage: OnboardingStageId;
	readonly path: MenuKind;
	readonly interview: InterviewState;
	readonly research: ResearchSnapshot;
	readonly build: BuildSnapshot;
	readonly appliedGapCount: number;
	readonly menuItemCount: number;
	readonly published: boolean;
}

export interface BuildRailModel {
	readonly heading: string;
	readonly stages: BuildStatusStage[];
	readonly title: string;
	readonly status: string;
	readonly progress: number;
	/** "Step n of m", the same words as the panel. */
	readonly stepText: string;
	readonly stripName: string;
}

function named(template: string, agent: AgentSlug, locale: Locale): string {
	return template.replace("{name}", squadmateCharacterName(agent, locale));
}

/** The Idea stage's "Done" line: the owner's answers, typed or chosen. A missing answer uses the path's sample value. */
function briefSummary(interview: InterviewState, locale: Locale, samples: readonly [string, string, string]): string {
	const separator = locale === "ar" ? "، " : " · ";
	return interviewAnswers(interview, locale)
		.map((answer, index) => answer?.trim() || samples[index])
		.join(separator);
}

/** What the rail says for the current stage. The phone status strip reads the same model. */
export function buildRailModel(input: BuildRailInput): BuildRailModel {
	const { locale, stage, path, interview, research, build, published } = input;
	const copy = BUILD_STATUS_COPY[locale];
	const dataset = getPathDataset(path);
	const number = (value: number) => formatOnboardingNumber(value, locale);
	const activeIndex = ONBOARDING_STAGES.findIndex((item) => item.id === stage);
	const allDone = stage === "launch" && published;
	const pathChip = INTERVIEW_COPY[locale].q1Chips.find((chip) => chip.path === path)?.label ?? "";
	const separator = locale === "ar" ? "، " : " · ";

	const doneDetail: Record<OnboardingStageId, string> = {
		idea: briefSummary(interview, locale, [
			pathChip,
			dataset.districtLabel[locale],
			COMMON_COPY[locale].researchPriceLevel,
		]),
		market: copy.details.marketDone(
			[researchFinding(dataset, 0, locale), researchFinding(dataset, 1, locale)].join(separator),
			number(input.appliedGapCount),
		),
		website: copy.details.websiteDone(number(build.mapSections.length), dataset.domain),
		menu: copy.details.menuDone(number(input.menuItemCount)),
		launch: copy.details.launchDone,
	};
	const nextDetail: Record<OnboardingStageId, string> = {
		idea: doneDetail.idea,
		market: named(copy.details.market, "machu", locale),
		website: named(copy.details.website, "angkor", locale),
		menu: named(copy.details.menu, "pisa", locale),
		launch: named(copy.details.launch, "rio", locale),
	};

	const stages: BuildStatusStage[] = ONBOARDING_STAGES.map((item, index) => {
		const state = allDone || index < activeIndex ? "done" : index === activeIndex ? "running" : "queued";
		return {
			id: item.id,
			label: item[locale].label,
			state,
			agent: item.agent,
			detail: state === "queued" ? nextDetail[item.id] : doneDetail[item.id],
		};
	});

	let title = "";
	let status = "";
	let progress = 1;
	if (stage === "idea") {
		const count = interviewAnswers(interview, locale).filter(Boolean).length;
		const done = count === 3;
		title = named(done ? copy.briefDoneTitle : copy.briefTitle, "petra", locale);
		status = done ? copy.answersDone(number(3)) : copy.answers(number(count), number(3));
		progress = count / 3;
	} else if (stage === "market") {
		title = named(research.done ? copy.searchedTitle : copy.searchingTitle, "machu", locale);
		status = research.railStatus;
		progress = research.progress;
	} else if (stage === "website") {
		title = named(build.done ? copy.builtTitle : copy.buildingTitle, "angkor", locale);
		status = build.railStatus;
		progress = build.progress;
	} else if (stage === "menu") {
		title = copy.menuTitle;
		status = copy.menuStatus(number(input.menuItemCount));
	} else if (published) {
		title = named(copy.publishedTitle, "rio", locale);
		status = copy.publishedStatus(dataset.domain);
	} else {
		title = copy.launchTitle;
		status = copy.launchStatus;
	}

	const stepIndex = allDone ? ONBOARDING_STAGES.length - 1 : Math.max(0, activeIndex);
	const stepText =
		locale === "ar"
			? `الخطوة ${number(stepIndex + 1)} من ${number(ONBOARDING_STAGES.length)}`
			: `Step ${number(stepIndex + 1)} of ${number(ONBOARDING_STAGES.length)}`;

	const stripName = [copy.heading, stepText, title].join(separator);
	return { heading: copy.heading, stages, title, status, progress, stepText, stripName };
}

/** One brief field. A value that arrives after mount rises in once (DESIGN.md §5). */
function BriefValue({ value, placeholder }: { readonly value: string | null; readonly placeholder: string }) {
	const initial = useRef(value);
	const changed = useRef(false);
	if (value !== initial.current) changed.current = true;
	return (
		<span key={value ?? ""} className="ob-brief-sheet__value" data-fresh={value && changed.current ? "" : undefined}>
			{value ?? placeholder}
		</span>
	);
}

/** The Idea scene: the brief sheet that Petra fills from the owner's answers. */
export function BriefSheet({ locale, interview }: { readonly locale: Locale; readonly interview: InterviewState }) {
	const copy = BUILD_STATUS_COPY[locale];
	const values = interviewAnswers(interview, locale);
	const waiting = values.findIndex((value) => !value);
	return (
		<dl className="ob-brief-sheet">
			{copy.briefFields.map((label, index) => {
				const value = values[index] ?? null;
				const state = value ? "filled" : index === waiting ? "waiting" : "empty";
				return (
					<div key={label} className="ob-brief-sheet__field" data-state={state}>
						<dt>{label}</dt>
						<dd>
							<BriefValue value={value} placeholder={state === "waiting" ? copy.briefWaiting : "—"} />
						</dd>
					</div>
				);
			})}
		</dl>
	);
}

export type BuildRailProps = Omit<ComponentProps<"section">, "title" | "children"> & {
	readonly model: BuildRailModel;
	readonly input: BuildRailInput;
};

/** The read-only Build status panel of the inline-end rail (PLAN.md D70). */
export function BuildRail({ model, input, ...props }: BuildRailProps) {
	const { locale, stage, interview, research, build } = input;
	const dataset = getPathDataset(input.path);
	let scene: ReactNode = null;
	if (stage === "idea") scene = <BriefSheet locale={locale} interview={interview} />;
	else if (stage === "market")
		scene = (
			<SearchActivity
				state={research.done ? "done" : "searching"}
				query={research.query}
				sources={research.sources}
				sourceCount={research.sourceCount}
				status={research.sceneStatus}
				findings={research.findings}
				locale={locale}
			/>
		);
	else if (stage === "website")
		scene = <SiteBuildMap address={dataset.domain} sections={build.mapSections} locale={locale} />;

	return (
		<BuildStatus
			{...props}
			heading={model.heading}
			stages={model.stages}
			title={model.title}
			status={model.status}
			progress={model.progress}
			locale={locale}
		>
			{scene}
		</BuildStatus>
	);
}
