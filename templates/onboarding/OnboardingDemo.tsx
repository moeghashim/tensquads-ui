"use client";

import { Icon } from "@tensquads/ui/icons";
import {
	Badge,
	Button,
	Card,
	Popover,
	PopoverContent,
	PopoverTitle,
	PopoverTrigger,
	Squadmate,
	StageTrack,
	type StageTrackStage,
	Switch,
	SwitchThumb,
	squadmateCharacterName,
	type WebsiteBuildDevice,
} from "@tensquads/ui/react";
import type { AgentState, Locale } from "@tensquads/ui/schemas";
import { useCallback, useMemo, useRef, useState } from "react";
import type { MenuKind } from "./data/menus.js";
import {
	AGENT_ROLES,
	COMMON_COPY,
	getDefaultAppliedGapIds,
	INITIAL_RUNNING_TASKS,
	INITIAL_SCHEDULED_TASKS,
	ONBOARDING_STAGES,
	type OnboardingStageId,
	type SquadRunningTask,
	type SquadScheduledTask,
} from "./data/onboarding-data.js";
import { INITIAL_INTERVIEW_STATE, InterviewStage, type InterviewState } from "./InterviewStage.js";
import { MenuKiosk } from "./menu/MenuKiosk.js";
import { formatOnboardingNumber, prefersReducedMotion } from "./onboarding-logic.js";
import { type ResearchPhase, ResearchStage } from "./ResearchStage.js";
import { WebsiteStage } from "./WebsiteStage.js";

// Signal brand mark from design/logo/logo.svg; ring adapts via currentColor
function SignalBrandMark({ size = 20 }: { readonly size?: number }) {
	return (
		<svg className="ob-brand-mark" width={size} height={size} viewBox="0 0 128 128" fill="none" aria-hidden="true">
			<g transform="matrix(1 0 -0.176327 1 11 0)">
				<circle cx="36.5" cy="23.5" r="9.5" className="ob-brand-mark__accent" />
				<path
					d="M18 56 Q18 48 25 45 L39 39 Q47 36 47 44 V89 C47 98 41 104 32.5 104 C24 104 18 98 18 89 Z"
					className="ob-brand-mark__accent"
				/>
				<path
					d="M90 32 C106 32 115 43 115 59 V74 C115 93 103 104 85 104 C67 104 56 93 56 77 V64 C56 49 65 41 77 37 L87 33 Q89 32 90 32 Z M85 49 C78 49 74 54 74 61 V74 C74 82 78 87 85 87 C92 87 97 82 97 74 V61 C97 54 92 49 85 49 Z"
					fill="currentColor"
					fillRule="evenodd"
				/>
			</g>
		</svg>
	);
}

export interface OnboardingDemoProps {
	readonly locale?: Locale;
	readonly initialStage?: OnboardingStageId;
	readonly initialPath?: MenuKind;
	readonly initialResearchPhase?: ResearchPhase;
	readonly initialWebsiteBuildStep?: number;
	readonly initialWebsiteDevice?: WebsiteBuildDevice;
	readonly initialWebsiteWhyId?: string | null;
	readonly initialSquadOpen?: boolean;
	readonly initialInterviewState?: InterviewState;
}

export function OnboardingDemo({
	locale = "en",
	initialStage = "idea",
	initialPath = "burgers",
	initialResearchPhase,
	initialWebsiteBuildStep,
	initialWebsiteDevice = "desktop",
	initialWebsiteWhyId = null,
	initialSquadOpen = false,
	initialInterviewState = INITIAL_INTERVIEW_STATE,
}: OnboardingDemoProps) {
	const common = COMMON_COPY[locale];

	const [stage, setStage] = useState<OnboardingStageId>(initialStage);
	const [path, setPath] = useState<MenuKind>(initialPath);
	const [interviewState, setInterviewState] = useState<InterviewState>(initialInterviewState);
	const [researchPhase, setResearchPhase] = useState<ResearchPhase>(
		() => initialResearchPhase ?? (prefersReducedMotion() ? "result" : "live"),
	);
	const [appliedGapIds, setAppliedGapIds] = useState<string[]>(() => getDefaultAppliedGapIds(initialPath));
	const [published, setPublished] = useState(false);

	const [squadOpen, setSquadOpen] = useState(initialSquadOpen);
	const [runningTasks, setRunningTasks] = useState<SquadRunningTask[]>(() => [...INITIAL_RUNNING_TASKS]);
	const [scheduledTasks, setScheduledTasks] = useState<SquadScheduledTask[]>(() => [...INITIAL_SCHEDULED_TASKS]);

	const contentRef = useRef<HTMLDivElement>(null);
	const scrollTop = useCallback(() => {
		if (contentRef.current) contentRef.current.scrollTop = 0;
	}, []);

	const activeStageMeta = useMemo(
		() =>
			ONBOARDING_STAGES.find((item) => item.id === stage) ??
			(ONBOARDING_STAGES[0] as (typeof ONBOARDING_STAGES)[number]),
		[stage],
	);

	const trackStages: StageTrackStage[] = useMemo(
		() =>
			ONBOARDING_STAGES.map((item) => ({
				id: item.id,
				label: item[locale].label,
				owner: item.agent,
			})),
		[locale],
	);

	const activeAgentState: AgentState = useMemo(() => {
		if (stage === "idea") return interviewState.answer3 ? "running" : "planning";
		if (stage === "market") return researchPhase === "live" ? "running" : "planning";
		if (stage === "website") return "running";
		if (stage === "launch") return "done";
		return "planning";
	}, [stage, interviewState.answer3, researchPhase]);

	const roleLabel = AGENT_ROLES[activeStageMeta.agent]?.[locale] ?? "";
	const ownerTag = roleLabel
		? `${squadmateCharacterName(activeStageMeta.agent, locale)} · ${roleLabel}`
		: squadmateCharacterName(activeStageMeta.agent, locale);
	const petraName = squadmateCharacterName("petra", locale);

	const handleStartResearch = useCallback(
		(chosenPath: MenuKind) => {
			setPath(chosenPath);
			setAppliedGapIds(getDefaultAppliedGapIds(chosenPath));
			setResearchPhase(prefersReducedMotion() ? "result" : "live");
			setStage("market");
			scrollTop();
		},
		[scrollTop],
	);

	const handleToggleGap = useCallback((gapId: string) => {
		setAppliedGapIds((current) =>
			current.includes(gapId) ? current.filter((id) => id !== gapId) : [...current, gapId],
		);
	}, []);

	const handleToggleScheduled = useCallback((taskId: string, nextChecked: boolean) => {
		setScheduledTasks((current) =>
			current.map((task) => (task.id === taskId ? { ...task, enabled: nextChecked } : task)),
		);
	}, []);

	const handleAssignGoal = useCallback(() => {
		setRunningTasks((current) => {
			if (current.some((task) => task.id === "r-goal")) return current;
			return [
				...current,
				{
					id: "r-goal",
					agent: "rio",
					state: "planning",
					en: { title: "Draft launch announcement", detail: COMMON_COPY.en.goalAssigned },
					ar: { title: "إعداد إعلان الإطلاق", detail: COMMON_COPY.ar.goalAssigned },
				},
			];
		});
	}, []);

	const handleRestart = useCallback(() => {
		setStage("idea");
		scrollTop();
		setPath("burgers");
		setInterviewState(INITIAL_INTERVIEW_STATE);
		setAppliedGapIds(getDefaultAppliedGapIds("burgers"));
		setPublished(false);
	}, [scrollTop]);

	const isNarrow = stage === "idea";
	const isWorking = stage === "market" || stage === "website";

	return (
		<div className="ob-shell" data-onboarding-stage={stage} data-onboarding-path={path}>
			<div className="ob-topbar" data-onboarding-topbar>
				<div className="ob-topbar__start">
					<span className="ob-brand">
						<SignalBrandMark size={20} />
						<span>{common.brand}</span>
					</span>
				</div>

				<div className="ob-topbar__center">
					<Popover open={squadOpen} onOpenChange={setSquadOpen}>
						<PopoverTrigger
							render={
								<button
									type="button"
									className="ob-agent-pill"
									aria-label={`${petraName}, ${common.openSquad}`}
								/>
							}
						>
							<Squadmate agent="petra" state="running" size={28} locale={locale} />
							<span>{petraName}</span>
							<span className="ob-agent-pill__chev">
								<Icon name="chevron" size={14} />
							</span>
						</PopoverTrigger>
						<PopoverContent className="ob-squad-popover">
							<PopoverTitle className="ob-sr-only">{common.activeSquad}</PopoverTitle>

							<section className="ob-squad-section" aria-label={common.running}>
								<div className="ob-squad-section__head">
									<h3 className="ob-squad-section__title">
										{common.running} · {formatOnboardingNumber(runningTasks.length, locale)}
									</h3>
									<Button type="button" variant="outline" size="sm" onClick={handleAssignGoal}>
										<Icon name="plus" size={14} />
										{common.assignGoal}
									</Button>
								</div>
								<div className="ob-squad-list">
									{runningTasks.map((task) => (
										<div key={task.id} className="ob-squad-row">
											<Squadmate agent={task.agent} state={task.state} size={32} locale={locale} />
											<div className="ob-squad-row__body">
												<div className="ob-squad-row__title">{task[locale].title}</div>
												<div className="ob-squad-row__meta">{task[locale].detail}</div>
											</div>
											<Badge tone={task.state === "running" ? "info" : "default"}>
												{task.state === "running" ? common.statusRunning : common.statusPlanning}
											</Badge>
										</div>
									))}
								</div>
							</section>

							<section className="ob-squad-section" aria-label={common.scheduled}>
								<div className="ob-squad-section__head">
									<h3 className="ob-squad-section__title">
										{common.scheduled} · {formatOnboardingNumber(scheduledTasks.length, locale)}
									</h3>
								</div>
								<div className="ob-squad-list">
									{scheduledTasks.map((task) => (
										<div key={task.id} className="ob-squad-row">
											<span className="ob-squad-icon-tile" aria-hidden="true">
												<Icon name="clock" size={16} />
											</span>
											<div className="ob-squad-row__body">
												<div className="ob-squad-row__title">{task[locale].title}</div>
												<div className="ob-squad-row__meta">{task[locale].nextRun}</div>
											</div>
											<Switch
												aria-label={task[locale].title}
												checked={task.enabled}
												onCheckedChange={(checked) => handleToggleScheduled(task.id, checked)}
											>
												<SwitchThumb />
											</Switch>
										</div>
									))}
								</div>
							</section>
						</PopoverContent>
					</Popover>
				</div>

				<div className="ob-topbar__end">
					<Badge>{common.demoData}</Badge>
				</div>
			</div>

			<main
				className={`ob-main${isNarrow ? " ob-main--narrow" : ""}${isWorking ? " ob-main--working" : ""}`}
				aria-label={activeStageMeta[locale].title}
			>
				<StageTrack
					className="ob-stage-track"
					stages={trackStages}
					activeStageId={stage}
					title={activeStageMeta[locale].title}
					ownerTag={ownerTag}
					activeState={activeAgentState}
					locale={locale}
				/>

				<div ref={contentRef} className={`ob-stage-content${isWorking ? " ob-work-content" : ""}`}>
					{stage === "idea" ? (
						<>
							<h1 className="ob-sr-only">{activeStageMeta[locale].title}</h1>
							<InterviewStage
								locale={locale}
								state={interviewState}
								onStateChange={setInterviewState}
								onStartResearch={handleStartResearch}
							/>
						</>
					) : null}

					{stage === "market" ? (
						<ResearchStage
							key={path}
							path={path}
							locale={locale}
							phase={researchPhase}
							onPhaseChange={setResearchPhase}
							appliedGapIds={appliedGapIds}
							onToggleGap={handleToggleGap}
							onContinueToWebsite={() => {
								setStage("website");
								scrollTop();
							}}
						/>
					) : null}

					{stage === "website" ? (
						<WebsiteStage
							key={path}
							path={path}
							locale={locale}
							appliedGapIds={appliedGapIds}
							onContinueToMenu={() => {
								setPublished(false);
								setStage("menu");
								scrollTop();
							}}
							onBackToResearch={() => {
								setResearchPhase("result");
								setStage("market");
								scrollTop();
							}}
							initialBuildStep={initialWebsiteBuildStep}
							initialDevice={initialWebsiteDevice}
							initialSelectedSectionId={initialWebsiteWhyId}
						/>
					) : null}
					{stage === "menu" || stage === "launch" ? (
						published ? (
							<Card className="ob-launch-card">
								<div className="ob-launch-card__head">
									<Squadmate agent="rio" state="done" size={48} locale={locale} />
									<div>
										<Badge tone="success">
											<Icon name="check" size={14} />
											{activeStageMeta[locale].label}
										</Badge>
										<h1 className="ob-page-title">{common.publishedTitle}</h1>
									</div>
								</div>
								<p className="ob-launch-card__body">{common.publishedBody}</p>
								<Button type="button" variant="solid" size="md" onClick={handleRestart}>
									{common.restartDemo}
								</Button>
							</Card>
						) : (
							<>
								<h1 className="ob-sr-only">{activeStageMeta[locale].title}</h1>
								<MenuKiosk
									menu={path}
									locale={locale}
									onCheckout={() => {
										setStage("launch");
										scrollTop();
									}}
									onStartNewOrder={() => {
										setStage("menu");
										scrollTop();
									}}
									onPublish={() => {
										setStage("launch");
										scrollTop();
										setPublished(true);
									}}
								/>
							</>
						)
					) : null}
				</div>
				{isWorking ? (
					<div className="ob-petra-dock">
						<InterviewStage
							locale={locale}
							state={interviewState}
							onStateChange={setInterviewState}
							onStartResearch={handleStartResearch}
							working
						/>
					</div>
				) : null}
			</main>
		</div>
	);
}
