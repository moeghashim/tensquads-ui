"use client";

import { Icon } from "@tensquads/ui/icons";
import {
	Badge,
	Button,
	Card,
	Drawer,
	DrawerBackdrop,
	DrawerClose,
	DrawerContent,
	DrawerTitle,
	DrawerTrigger,
	Popover,
	PopoverContent,
	PopoverTitle,
	PopoverTrigger,
	Squadmate,
	Switch,
	SwitchThumb,
	squadmateCharacterName,
	type WebsiteBuildDevice,
} from "@tensquads/ui/react";
import type { AgentState, Locale } from "@tensquads/ui/schemas";
import { type CSSProperties, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { BuildRail, type BuildRailInput, buildRailModel } from "./BuildRail";
import {
	BUILD_TICKS,
	buildDelay,
	buildSnapshot,
	buildTickFromStep,
	RESEARCH_REPORT_HOLD,
	RESEARCH_TICKS,
	researchDelay,
	researchSnapshot,
} from "./build-progress";
import { getMenu, type MenuKind } from "./data/menus";
import {
	COMMON_COPY,
	getDefaultAppliedGapIds,
	getPathDataset,
	INITIAL_RUNNING_TASKS,
	INITIAL_SCHEDULED_TASKS,
	ONBOARDING_STAGES,
	type OnboardingStageId,
	type SquadRunningTask,
	type SquadScheduledTask,
} from "./data/onboarding-data";
import { useFindingTravel } from "./finding-travel";
import { appendTurn, INITIAL_INTERVIEW_STATE, InterviewStage, type InterviewState } from "./InterviewStage";
import { MenuKiosk } from "./menu/MenuKiosk";
import { formatOnboardingNumber, prefersReducedMotion, resolveWebsiteSections } from "./onboarding-logic";
import { PetraBar } from "./PetraBar";
import { type ResearchPhase, ResearchStage } from "./ResearchStage";
import { WebsiteStage } from "./WebsiteStage";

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

function stageIndex(stage: OnboardingStageId): number {
	return ONBOARDING_STAGES.findIndex((item) => item.id === stage);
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
	const [draft, setDraft] = useState("");
	const [interviewState, setInterviewState] = useState<InterviewState>(initialInterviewState);
	// A stage opened by URL shows the earlier stages as finished, so they never replay.
	const [researchPhase, setResearchPhase] = useState<ResearchPhase>(
		() => initialResearchPhase ?? (stageIndex(initialStage) > stageIndex("market") ? "result" : "live"),
	);
	const [researchTick, setResearchTick] = useState(0);
	const buildFrozen = typeof initialWebsiteBuildStep === "number";
	const initialBuildTick = buildTickFromStep(initialWebsiteBuildStep);
	const [buildTick, setBuildTick] = useState(() =>
		stageIndex(initialStage) > stageIndex("website") ? BUILD_TICKS : initialBuildTick,
	);
	const [appliedGapIds, setAppliedGapIds] = useState<string[]>(() => getDefaultAppliedGapIds(initialPath));
	const [published, setPublished] = useState(false);
	const [conversationOpen, setConversationOpen] = useState(false);
	const [statusOpen, setStatusOpen] = useState(false);

	const [squadOpen, setSquadOpen] = useState(initialSquadOpen);
	const [runningTasks, setRunningTasks] = useState<SquadRunningTask[]>(() => [...INITIAL_RUNNING_TASKS]);
	const [scheduledTasks, setScheduledTasks] = useState<SquadScheduledTask[]>(() => [...INITIAL_SCHEDULED_TASKS]);

	const contentRef = useRef<HTMLDivElement>(null);
	const scrollTop = useCallback(() => {
		if (contentRef.current) contentRef.current.scrollTop = 0;
	}, []);

	// Market: one timer moves the shared research tick. The feed, the stat tiles and the rail read it.
	useEffect(() => {
		if (stage !== "market" || researchPhase !== "live") return;
		if (prefersReducedMotion()) {
			setResearchPhase("result");
			return;
		}
		const finished = researchTick >= RESEARCH_TICKS;
		const timer = window.setTimeout(
			() => (finished ? setResearchPhase("result") : setResearchTick(researchTick + 1)),
			finished ? RESEARCH_REPORT_HOLD : researchDelay(researchTick),
		);
		return () => window.clearTimeout(timer);
	}, [stage, researchPhase, researchTick]);

	// Website: one timer moves the shared build tick. The frame and the rail's map read it.
	useEffect(() => {
		if (stage !== "website" || buildFrozen || buildTick >= BUILD_TICKS) return;
		if (prefersReducedMotion()) {
			setBuildTick(BUILD_TICKS);
			return;
		}
		const timer = window.setTimeout(() => setBuildTick(buildTick + 1), buildDelay(buildTick));
		return () => window.clearTimeout(timer);
	}, [stage, buildFrozen, buildTick]);

	const activeStageMeta = useMemo(
		() =>
			ONBOARDING_STAGES.find((item) => item.id === stage) ??
			(ONBOARDING_STAGES[0] as (typeof ONBOARDING_STAGES)[number]),
		[stage],
	);

	const workTitle = published ? common.publishedTitle : activeStageMeta[locale].title;
	const activeAgentState: AgentState = useMemo(() => {
		if (stage === "idea") return interviewState.answer3 ? "running" : "planning";
		if (stage === "market") return researchPhase === "live" ? "running" : "planning";
		if (stage === "website") return "running";
		if (stage === "launch") return "done";
		return "planning";
	}, [stage, interviewState.answer3, researchPhase]);

	const petraName = squadmateCharacterName("petra", locale);

	function handleStartResearch() {
		setResearchTick(0);
		setResearchPhase(prefersReducedMotion() ? "result" : "live");
		setBuildTick(initialBuildTick);
		navigate("market", true);
	}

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
		setDraft("");
		setAppliedGapIds(getDefaultAppliedGapIds("burgers"));
		setResearchTick(0);
		setResearchPhase("live");
		setBuildTick(initialBuildTick);
		setConversationOpen(false);
		setPublished(false);
	}, [initialBuildTick, scrollTop]);

	const ar = locale === "ar";
	const helperTitle = `${petraName} · ${ar ? "القائدة" : "Master"}`;
	const [expanded, setExpanded] = useState(false);
	const [phone, setPhone] = useState(false);
	const preview = stage === "website" || stage === "menu";
	const activeIndex = ONBOARDING_STAGES.indexOf(activeStageMeta);
	const barInput = useRef<HTMLInputElement>(null);
	const expandButton = useRef<HTMLButtonElement>(null);
	const backButton = useRef<HTMLButtonElement>(null);
	const returnFocus = useRef<"chat" | "preview" | null>(null);
	useLayoutEffect(() => {
		if (expanded) backButton.current?.focus();
		else if (returnFocus.current === "chat") barInput.current?.focus();
		else if (returnFocus.current === "preview") expandButton.current?.focus();
		returnFocus.current = null;
	}, [expanded]);
	function collapse(target: "chat" | "preview") {
		returnFocus.current = target;
		setExpanded(false);
	}
	function navigate(next: OnboardingStageId, newRun = false) {
		if (next === stage) return;
		if (stage === "idea" && interviewState.selectedPath && (newRun || interviewState.selectedPath !== path)) {
			setPath(interviewState.selectedPath);
			setAppliedGapIds(getDefaultAppliedGapIds(interviewState.selectedPath));
		}
		// Work that the owner leaves is finished, so it never replays on return.
		if (stage === "market") setResearchPhase("result");
		if (stage === "website" && !buildFrozen) setBuildTick(BUILD_TICKS);
		setPublished(false);
		setExpanded(false);
		setPhone(false);
		setStatusOpen(false);
		setStage(next);
		scrollTop();
	}

	const dataset = getPathDataset(path);
	const research = useMemo(
		() => researchSnapshot(researchPhase === "result" ? RESEARCH_TICKS : researchTick, dataset, locale),
		[researchPhase, researchTick, dataset, locale],
	);
	// A finding travels from the rail to its stat tile; the tile shows its number when it lands (D73).
	const shellRef = useRef<HTMLDivElement>(null);
	const travel = useFindingTravel(shellRef, stage === "market" && researchPhase === "live", research.statsLanded);
	const sections = useMemo(() => resolveWebsiteSections(path, locale, []), [path, locale]);
	const build = useMemo(() => buildSnapshot(buildTick, sections, locale), [buildTick, sections, locale]);
	const stageLine =
		stage === "market" && research.done
			? "marketDone"
			: stage === "website" && build.done
				? "websiteDone"
				: stage === "launch" && published
					? "published"
					: stage;
	useLayoutEffect(() => {
		if (stageLine === "idea") return;
		if ((stageLine === "market" || (stageLine === "website" && !buildFrozen)) && prefersReducedMotion()) return;
		setInterviewState((current) => appendTurn(current, { stage: stageLine }));
	}, [stageLine, buildFrozen]);

	const menuItemCount = useMemo(() => getMenu(path, locale).items.length, [path, locale]);
	const railInput: BuildRailInput = {
		locale,
		stage,
		path,
		interview: interviewState,
		research,
		build,
		appliedGapCount: appliedGapIds.length,
		menuItemCount,
		published,
	};
	const rail = buildRailModel(railInput);
	const nextStage = stage === "market" || stage === "website" ? ONBOARDING_STAGES[activeIndex + 1] : undefined;

	const squad = (
		<Popover open={squadOpen} onOpenChange={setSquadOpen}>
			<PopoverTrigger
				render={
					<button type="button" className="ob-agent-pill" aria-label={`${helperTitle}, ${common.openSquad}`} />
				}
			>
				<Squadmate agent="petra" state="idle" size={stage === "idea" ? 28 : 30} locale={locale} />
				<span className="ob-agent-pill__name">{helperTitle}</span>
				<span className="ob-agent-pill__chev">
					<Icon name="chevron" size={14} />
				</span>
			</PopoverTrigger>
			<PopoverContent className="ob-squad-popover">
				<PopoverTitle className="ob-sr-only">{common.activeSquad}</PopoverTitle>

				<section className="ob-squad-section" aria-label={common.running}>
					<div className="ob-squad-section__head">
						<h3 className="ob-squad-section__title">
							{common.running} ({formatOnboardingNumber(runningTasks.length, locale)})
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
							{common.scheduled} ({formatOnboardingNumber(scheduledTasks.length, locale)})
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
	);

	const fullLabel = ar ? "صفحة كاملة" : "Full page";
	return (
		<div
			ref={shellRef}
			className="ob-shell"
			data-expanded={expanded}
			dir={ar ? "rtl" : "ltr"}
			data-onboarding-stage={stage}
			data-onboarding-path={path}
		>
			{/* biome-ignore lint/a11y/useAriaPropsSupportedByRole: This header is the document banner (it is not inside a sectioning element). The docs page shows it next to its own banner, so it needs a name. */}
			<header hidden={expanded} className="ob-topbar" aria-label={common.brand} data-onboarding-topbar>
				<div className="ob-topbar__start">
					<span className="ob-brand">
						<SignalBrandMark size={20} />
						<span>{common.brand}</span>
					</span>
				</div>

				<nav className="ob-stages" aria-label={ar ? "مراحل الإعداد" : "Setup stages"}>
					{ONBOARDING_STAGES.map((item, index) => (
						<button
							type="button"
							key={item.id}
							aria-current={stage === item.id ? "step" : undefined}
							aria-label={item[locale].label}
							onClick={() => navigate(item.id)}
						>
							<span aria-hidden="true">
								<Squadmate
									agent={item.agent}
									size={24}
									state={index < activeIndex ? "done" : index === activeIndex ? activeAgentState : "idle"}
									locale={locale}
								/>
							</span>
							{item[locale].label}
						</button>
					))}
				</nav>
				<div className="ob-topbar__end">
					<Badge>{common.demoData}</Badge>
				</div>
			</header>

			<main className="ob-main" aria-label={workTitle}>
				<Drawer open={statusOpen} onOpenChange={setStatusOpen}>
					<DrawerTrigger
						render={<button type="button" className="ob-status-strip" hidden={expanded} />}
						aria-label={rail.stripName}
					>
						<span className="ob-status-strip__meter" aria-hidden="true">
							{rail.stages.map((item) => (
								<span
									key={item.id}
									data-state={item.state}
									style={
										item.state === "running"
											? ({ "--ob-strip-fill": `${rail.progress * 100}%` } as CSSProperties)
											: undefined
									}
								/>
							))}
						</span>
						<span className="ob-status-strip__title">{rail.title}</span>
						<span className="ob-status-strip__step">{rail.stepText}</span>
					</DrawerTrigger>
					<DrawerBackdrop />
					<DrawerContent className="ob-status-sheet">
						<DrawerTitle className="ob-sr-only">{rail.heading}</DrawerTitle>
						<div className="ob-status-sheet__actions">
							<DrawerClose render={<Button variant="outline" size="sm" />}>{ar ? "إغلاق" : "Close"}</DrawerClose>
						</div>
						<BuildRail model={rail} input={railInput} />
					</DrawerContent>
				</Drawer>

				<div className="ob-workspace" data-preview={preview}>
					{expanded ? (
						<div className="ob-tools">
							<Button ref={backButton} variant="outline" size="sm" onClick={() => collapse("preview")}>
								{ar ? "العودة إلى التقسيم" : "Back to split"}
							</Button>
							<Button size="sm" onClick={() => collapse("chat")}>
								{ar ? "اسأل بترا" : "Ask Petra"}
							</Button>
						</div>
					) : preview ? (
						<div className="ob-tools">
							<bdi dir="ltr">
								{dataset.domain}
								{stage === "menu" ? "/menu" : ""}
							</bdi>
							{stage === "menu" ? (
								<div className="ob-devices">
									<Button
										size="sm"
										variant={phone ? "ghost" : "soft"}
										aria-pressed={!phone}
										onClick={() => setPhone(false)}
									>
										{ar ? "حاسوب" : "Desktop"}
									</Button>
									<Button
										size="sm"
										variant={phone ? "soft" : "ghost"}
										aria-pressed={phone}
										onClick={() => setPhone(true)}
									>
										{ar ? "هاتف" : "Phone"}
									</Button>
								</div>
							) : null}
							<Button ref={expandButton} size="sm" variant="outline" onClick={() => setExpanded(true)}>
								{fullLabel} <span aria-hidden="true">↗</span>
							</Button>
						</div>
					) : null}
					<div
						ref={contentRef}
						className="ob-stage-content ob-work-content"
						data-phone={phone && !expanded && stage === "menu"}
					>
						{stage === "idea" ? (
							<div className="ob-idea">
								<div className="ob-idea__head">
									<h1 className="ob-page-title">{workTitle}</h1>
									{squad}
								</div>
								<InterviewStage
									locale={locale}
									state={interviewState}
									onStateChange={setInterviewState}
									draft={draft}
									onDraftChange={setDraft}
									onStartResearch={handleStartResearch}
								/>
							</div>
						) : null}
						{stage === "market" ? (
							<ResearchStage
								key={path}
								path={path}
								locale={locale}
								phase={researchPhase}
								research={research}
								travel={travel}
								onViewCompleted={() => setResearchPhase("result")}
								appliedGapIds={appliedGapIds}
								onToggleGap={handleToggleGap}
								onContinueToWebsite={() => navigate("website")}
							/>
						) : null}

						{stage === "website" ? (
							<WebsiteStage
								key={path}
								path={path}
								locale={locale}
								appliedGapIds={appliedGapIds}
								buildTick={buildTick}
								showSteps={expanded}
								onContinueToMenu={() => navigate("menu")}
								onBackToResearch={() => {
									setResearchPhase("result");
									navigate("market");
								}}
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
											<h1 className="ob-page-title">{workTitle}</h1>
										</div>
									</div>
									<p className="ob-launch-card__body">{common.publishedBody}</p>
									<Button type="button" variant="solid" size="md" onClick={handleRestart}>
										{common.restartDemo}
									</Button>
								</Card>
							) : (
								<>
									<h1 className="ob-sr-only">{workTitle}</h1>
									<MenuKiosk
										initialConfirmed={stage === "launch"}
										menu={path}
										locale={locale}
										onCheckout={() => navigate("launch")}
										onStartNewOrder={() => navigate("menu")}
										onPublish={() => {
											scrollTop();
											setPublished(true);
										}}
									/>
								</>
							)
						) : null}
					</div>
					{preview && !expanded ? (
						<button className="ob-expand" type="button" onClick={() => setExpanded(true)}>
							{ar ? "توسيع المعاينة" : "Expand preview"} ↗
						</button>
					) : null}
					{stage !== "idea" ? (
						<PetraBar
							locale={locale}
							stage={stage}
							state={interviewState}
							onStateChange={setInterviewState}
							draft={draft}
							onDraftChange={setDraft}
							open={conversationOpen}
							onOpenChange={setConversationOpen}
							nextLabel={nextStage?.[locale].label}
							onNext={nextStage ? () => navigate(nextStage.id) : undefined}
							squad={squad}
							inputRef={barInput}
							hidden={expanded}
						/>
					) : null}
				</div>
				<div className="ob-rail" hidden={expanded}>
					<BuildRail model={rail} input={railInput} />
				</div>
			</main>
		</div>
	);
}
