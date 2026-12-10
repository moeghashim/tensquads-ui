# عرض التأسيس التفاعلي

رحلة تأسيس من خمس مراحل: مقابلة بترا، ودراسة السوق من ماتشو، وبناء الموقع من أنغكور، وقائمة تفاعلية باللمس.

## متى تستخدمه

الحالات التي صُمّم لها قالب عرض التأسيس التفاعلي، ومتى يناسب قالب آخر.

### استخدمه عندما

- لعرض رحلة كاملة لعمل الفريق من فكرة المشروع إلى دراسة السوق وبناء الموقع وإتمام الطلب.
- للجمع بين المحادثة الإرشادية والخرائط التفاعلية والمخططات وبطاقات الفجوات والقائمة التفاعلية.

### متى لا تستخدمه

- لمحادثة فردية بمرحلة واحدة مع نماذج OpenUI المضمنة، استخدم قالب المحادثة بدلًا منه.
- للتعاون المستمر في محادثة الفريق مع RunWaterfall، استخدم لوحة الفريق بدلًا منه.

## المكوّنات المستخدمة

- `StageTrack` — five-stage progress track with squadmate owners.
- `CompetitorMap` — interactive SVG district map with numbered pins synced to the table and detail card.
- `HoursGrid` — hourly opening coverage with highlighted uncovered gap window.
- `WebsiteBuildFrame` — browser frame assembling website sections with research "why" notes.
- `StatTile`, `DataTable`, `BarChart` — headline metrics, competitor table and price comparisons.
- `Squadmate` — portraits for Petra, Machu, Angkor, Alexandria, Pisa and Rio.
- `Popover`, `Drawer` — Petra's squad task panel and the menu item customisation sheet.
- `SegmentedControl`, `Switch`, `Card`, `Badge`, `Button`, `Input`, `Skeleton`, `EmptyState` — filters, toggles, surfaces, composer and fallbacks.
- `Icon` (`@tensquads/ui/icons`) — UI glyphs (`back`, `check`, `chevron`, `clock`, `more`, `plus`, `send`).

## الشيفرة

Copy the complete `templates/onboarding/` folder, including `data/`, `menu/` and `assets/`. Keep all relative paths intact. This template does not require `templates/app-shell/`. Import both template stylesheets after the library styles following the [consumer stylesheet setup](https://github.com/moeghashim/tensquads-ui/blob/main/README.md#styles-locale-and-theme):

```css
@import "./menu/menu-kiosk.css";
@import "./onboarding.css";
```

Then mount `<OnboardingDemo locale="en" />` from `./OnboardingDemo`.

- [عرض على GitHub](https://github.com/moeghashim/tensquads-ui/tree/main/templates/onboarding)

### OnboardingDemo.tsx

```tsx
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
```

### InterviewStage.tsx

```tsx
import { Icon } from "@tensquads/ui/icons";
import { Button, Input, Squadmate } from "@tensquads/ui/react";
import type { Locale } from "@tensquads/ui/schemas";
import { type FormEvent, useEffect, useRef, useState } from "react";
import type { MenuKind } from "./data/menus.js";
import { COMMON_COPY, getPathDataset, INTERVIEW_COPY } from "./data/onboarding-data.js";
import { classifyBusinessIdea } from "./onboarding-logic.js";

export interface ExtraInterviewNote {
	readonly id: string;
	readonly text: string;
}

export interface InterviewState {
	readonly selectedPath: MenuKind | null;
	readonly fallbackQuery: string | null;
	readonly answer1: string | null;
	readonly answer2: string | null;
	readonly answer3: string | null;
	readonly extraNotes: readonly ExtraInterviewNote[];
}

export const INITIAL_INTERVIEW_STATE: InterviewState = {
	selectedPath: null,
	fallbackQuery: null,
	answer1: null,
	answer2: null,
	answer3: null,
	extraNotes: [],
};

export interface InterviewStageProps {
	readonly locale: Locale;
	readonly state: InterviewState;
	readonly onStateChange: (next: InterviewState) => void;
	readonly onStartResearch: (path: MenuKind) => void;
	readonly working?: boolean;
}

export function InterviewStage({
	locale,
	state,
	onStateChange,
	onStartResearch,
	working = false,
}: InterviewStageProps) {
	const [draft, setDraft] = useState("");
	const logRef = useRef<HTMLDivElement>(null);
	useEffect(() => {
		if (working && state.extraNotes.length > 0 && logRef.current)
			logRef.current.scrollTop = logRef.current.scrollHeight;
	}, [working, state.extraNotes.length]);
	const common = COMMON_COPY[locale];
	const copy = INTERVIEW_COPY[locale];
	const pathCopy = state.selectedPath ? copy.byPath[state.selectedPath] : null;
	const isWorking = working || Boolean(state.selectedPath && state.answer3);
	const sampleNote = state.selectedPath
		? copy.sampleNote(getPathDataset(state.selectedPath).districtLabel[locale])
		: null;

	const handleSelectPath = (path: MenuKind, answerText: string) => {
		onStateChange({
			selectedPath: path,
			fallbackQuery: state.fallbackQuery,
			answer1: answerText,
			answer2: null,
			answer3: null,
			extraNotes: [],
		});
	};

	const handleSelectAnswer2 = (value: string) => {
		onStateChange({
			...state,
			answer2: value,
			answer3: null,
		});
	};

	const handleSelectAnswer3 = (value: string) => {
		onStateChange({
			...state,
			answer3: value,
		});
	};

	const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		const text = draft.trim();
		if (!text) return;
		setDraft("");

		if (isWorking) {
			onStateChange({
				...state,
				extraNotes: [...state.extraNotes, { id: `note-${state.extraNotes.length + 1}`, text }],
			});
			return;
		}

		if (!state.selectedPath) {
			const matched = classifyBusinessIdea(text);
			if (matched) {
				onStateChange({
					selectedPath: matched,
					fallbackQuery: null,
					answer1: text,
					answer2: null,
					answer3: null,
					extraNotes: [],
				});
			} else {
				onStateChange({
					selectedPath: null,
					fallbackQuery: text,
					answer1: null,
					answer2: null,
					answer3: null,
					extraNotes: [],
				});
			}
			return;
		}

		if (!state.answer2) {
			handleSelectAnswer2(text);
			return;
		}

		handleSelectAnswer3(text);
	};

	return (
		<div className={`ob-interview${working ? " ob-interview--working" : ""}`}>
			<div ref={logRef} className="ob-chat-log" role="log" aria-live="polite" aria-label={common.composerLabel}>
				{!working ? (
					<>
						<div className="ob-turn">
							<Squadmate agent="petra" state="idle" size={32} locale={locale} />
							<div className="ob-bubble-agent">
								<p>{copy.greeting}</p>
								<p>{copy.q1}</p>
								<div className="ob-chips-row">
									{copy.q1Chips.map((chip) => {
										const selected = state.selectedPath === chip.path && state.answer1 === chip.label;
										return (
											<Button
												key={chip.path}
												type="button"
												size="sm"
												pill
												variant={selected ? "solid" : "outline"}
												aria-pressed={selected}
												onClick={() => handleSelectPath(chip.path, chip.label)}
											>
												{chip.label}
											</Button>
										);
									})}
								</div>
							</div>
						</div>

						{state.fallbackQuery && !state.selectedPath ? (
							<>
								<div className="ob-turn ob-turn--user">
									<div className="ob-bubble-user">{state.fallbackQuery}</div>
								</div>
								<div className="ob-turn">
									<Squadmate agent="petra" state="waiting" size={32} locale={locale} />
									<div className="ob-bubble-agent">
										<p>{copy.fallbackReply(state.fallbackQuery)}</p>
										<div className="ob-fallback-grid">
											{copy.fallbackOptions.map((option) => (
												<button
													key={option.path}
													type="button"
													className="ob-fallback-card"
													onClick={() => handleSelectPath(option.path, option.label)}
												>
													<strong>{option.label}</strong>
													<span>{option.sub}</span>
												</button>
											))}
										</div>
									</div>
								</div>
							</>
						) : null}

						{state.answer1 && pathCopy ? (
							<>
								<div className="ob-turn ob-turn--user">
									<div className="ob-bubble-user">{state.answer1}</div>
								</div>
								<div className="ob-turn">
									<Squadmate agent="petra" state="idle" size={32} locale={locale} />
									<div className="ob-bubble-agent">
										<p>{pathCopy.q2}</p>
										<div className="ob-chips-row">
											{pathCopy.q2Chips.map((chip) => {
												const selected = state.answer2 === chip;
												return (
													<Button
														key={chip}
														type="button"
														size="sm"
														pill
														variant={selected ? "solid" : "outline"}
														aria-pressed={selected}
														onClick={() => handleSelectAnswer2(chip)}
													>
														{chip}
													</Button>
												);
											})}
										</div>
									</div>
								</div>
							</>
						) : null}

						{state.answer2 && pathCopy ? (
							<>
								<div className="ob-turn ob-turn--user">
									<div className="ob-bubble-user">{state.answer2}</div>
								</div>
								<div className="ob-turn">
									<Squadmate agent="petra" state="idle" size={32} locale={locale} />
									<div className="ob-bubble-agent">
										<p>{sampleNote}</p>
										<p>{pathCopy.q3}</p>
										<div className="ob-chips-row">
											{pathCopy.q3Chips.map((chip) => {
												const selected = state.answer3 === chip;
												return (
													<Button
														key={chip}
														type="button"
														size="sm"
														pill
														variant={selected ? "solid" : "outline"}
														aria-pressed={selected}
														onClick={() => handleSelectAnswer3(chip)}
													>
														{chip}
													</Button>
												);
											})}
										</div>
									</div>
								</div>
							</>
						) : null}

						{state.answer3 && state.selectedPath && pathCopy ? (
							<>
								<div className="ob-turn ob-turn--user">
									<div className="ob-bubble-user">{state.answer3}</div>
								</div>
								<div className="ob-turn">
									<Squadmate agent="petra" state="running" size={32} locale={locale} />
									<div className="ob-bubble-agent">
										<p>{sampleNote}</p>
										<p>{pathCopy.handoff}</p>
										<div className="ob-chips-row">
											<Button
												type="button"
												variant="solid"
												size="md"
												onClick={() => onStartResearch(state.selectedPath as MenuKind)}
											>
												{common.startResearch}
												<span className="ob-icon ob-icon--fwd" aria-hidden="true">
													<Icon name="back" size={14} />
												</span>
											</Button>
										</div>
									</div>
								</div>
								<div className="ob-working-row">
									<span className="ob-working-dot" aria-hidden="true" />
									<span>{common.working}</span>
								</div>
							</>
						) : null}
					</>
				) : null}

				{state.extraNotes.map((note) => (
					<div key={note.id} className="ob-extra-pair">
						<div className="ob-turn ob-turn--user">
							<div className="ob-bubble-user">{note.text}</div>
						</div>
						<div className="ob-turn">
							<Squadmate agent="petra" state="done" size={32} locale={locale} />
							<div className="ob-bubble-agent">
								<p>{copy.noteAck}</p>
							</div>
						</div>
					</div>
				))}
			</div>

			<form className="ob-composer" onSubmit={handleSubmit}>
				<Input
					value={draft}
					onChange={(event) => setDraft(event.target.value)}
					placeholder={isWorking ? common.composerWorking : common.composerIdle}
					aria-label={common.composerLabel}
					className="ob-composer__input"
				/>
				<Button type="submit" variant="solid" size="sm" pill aria-label={common.send} className="ob-composer__send">
					<Icon name="send" size={16} />
				</Button>
			</form>
		</div>
	);
}
```

### ResearchStage.tsx

```tsx
import { Icon } from "@tensquads/ui/icons";
import {
	Badge,
	Button,
	Card,
	CompetitorMap,
	type CompetitorMapPlace,
	DataTable,
	type DataTableColumn,
	type DataTableRow,
	EmptyState,
	HoursGrid,
	type HoursGridRow,
	SegmentedControl,
	SegmentedControlIndicator,
	SegmentedControlItem,
	Skeleton,
	StatTile,
	Switch,
	SwitchThumb,
	squadmateCharacterName,
} from "@tensquads/ui/react";
import type { Locale } from "@tensquads/ui/schemas";
import { useEffect, useId, useMemo, useState } from "react";
import type { MenuKind } from "./data/menus.js";
import {
	AGENT_ROLES,
	COMMON_COPY,
	type CompetitorRecord,
	getPathDataset,
	type PathDataset,
	type PriceFilter,
} from "./data/onboarding-data.js";
import {
	filterCompetitors,
	formatOnboardingDecimal,
	formatOnboardingNumber,
	formatOnboardingSar,
	prefersReducedMotion,
	resolveSelectedCompetitorId,
} from "./onboarding-logic.js";

export type ResearchPhase = "live" | "result";

export interface ResearchStageProps {
	readonly path: MenuKind;
	readonly locale: Locale;
	readonly phase: ResearchPhase;
	readonly onPhaseChange: (phase: ResearchPhase) => void;
	readonly appliedGapIds: readonly string[];
	readonly onToggleGap: (gapId: string) => void;
	readonly onContinueToWebsite: () => void;
	readonly initialSelectedCompetitorId?: string | null;
}

const LIVE_TICK_TOTAL = 10;

function PriceRatingScatter({
	dataset,
	competitors,
	selectedId,
	onSelect,
	locale,
}: {
	readonly dataset: PathDataset;
	readonly competitors: readonly CompetitorRecord[];
	readonly selectedId: string | null;
	readonly onSelect: (id: string) => void;
	readonly locale: Locale;
}) {
	const copy = dataset.copy[locale];
	const planDescriptionId = useId();
	const planPrice = formatOnboardingSar(dataset.yourTargetPrice, locale);
	const planRating = formatOnboardingDecimal(dataset.yourTargetRating, locale, 2);
	const planDescription =
		locale === "ar" ? `خطتك: ${planPrice} بتقييم ${planRating}` : `Your plan: ${planPrice} at a ${planRating} rating`;
	const [minPrice, maxPrice] = dataset.priceDomain;
	const xPos = (price: number) => 46 + ((price - minPrice) / (maxPrice - minPrice)) * 368;
	const yPos = (rating: number) => 186 - ((rating - 3.6) / (5.0 - 3.6)) * 162;

	const youX = xPos(dataset.yourTargetPrice);
	const youY = yPos(dataset.yourTargetRating);

	return (
		<section
			className="ob-scatter-wrap"
			dir="ltr"
			aria-label={copy.scatterTitle}
			aria-describedby={planDescriptionId}
		>
			<p id={planDescriptionId} className="ob-sr-only">
				{planDescription}
			</p>
			<svg className="ob-scatter-svg" viewBox="0 0 440 226" aria-hidden="true">
				{[3.8, 4.2, 4.6, 5.0].map((rating) => {
					const y = yPos(rating);
					return (
						<g key={rating}>
							<line x1="46" y1={y} x2="414" y2={y} className="ob-scatter-grid" />
							<text x="38" y={y + 4} textAnchor="end" className="ob-scatter-axis">
								{formatOnboardingDecimal(rating, locale, 1)}
							</text>
						</g>
					);
				})}
				{dataset.priceTicks.map((price) => {
					const x = xPos(price);
					return (
						<g key={price}>
							<line x1={x} y1="24" x2={x} y2="186" className="ob-scatter-grid" />
							<text x={x} y="206" textAnchor="middle" className="ob-scatter-axis">
								{formatOnboardingNumber(price, locale)}
							</text>
						</g>
					);
				})}

				<circle cx={youX} cy={youY} r="11" className="ob-scatter-you" />
				<circle cx={youX} cy={youY} r="16" className="ob-scatter-you-ring" />
				<text x={youX} y={youY - 21} textAnchor="middle" className="ob-scatter-label">
					{copy.yourSpot}
				</text>
			</svg>

			{competitors.map((comp) => {
				const cxPct = (xPos(comp.price) / 440) * 100;
				const cyPct = (yPos(comp.rating) / 226) * 100;
				const selected = comp.id === selectedId;
				const price = formatOnboardingSar(comp.price, locale);
				const rating = formatOnboardingDecimal(comp.rating, locale, 1);
				const label =
					locale === "ar"
						? `${formatOnboardingNumber(comp.pin, locale)}، ${comp[locale].name}، ${price}، التقييم ${rating}`
						: `${formatOnboardingNumber(comp.pin, locale)}, ${comp[locale].name}, ${price}, rating ${rating}`;
				return (
					<button
						key={comp.id}
						type="button"
						className="ob-scatter-pin"
						data-selected={selected ? "true" : "false"}
						aria-pressed={selected}
						aria-label={label}
						style={{
							insetInlineStart: `${cxPct.toFixed(2)}%`,
							insetBlockStart: `${cyPct.toFixed(2)}%`,
						}}
						onClick={() => onSelect(comp.id)}
					>
						{formatOnboardingNumber(comp.pin, locale)}
					</button>
				);
			})}
		</section>
	);
}

export function ResearchStage({
	path,
	locale,
	phase,
	onPhaseChange,
	appliedGapIds,
	onToggleGap,
	onContinueToWebsite,
	initialSelectedCompetitorId,
}: ResearchStageProps) {
	const dataset = getPathDataset(path);
	const copy = dataset.copy[locale];
	const common = COMMON_COPY[locale];
	const openNowId = useId();

	const [tickStep, setTickStep] = useState<number>(() => (prefersReducedMotion() ? LIVE_TICK_TOTAL : 1));
	const [priceFilter, setPriceFilter] = useState<PriceFilter>("all");
	const [openNowOnly, setOpenNowOnly] = useState(false);
	const [selectedId, setSelectedId] = useState<string | null>(
		() => initialSelectedCompetitorId ?? dataset.competitors[0]?.id ?? null,
	);

	// Deterministic ticking counts for the live research feed; reduced motion resolves immediately.
	useEffect(() => {
		if (phase !== "live") return;
		if (prefersReducedMotion()) {
			setTickStep(LIVE_TICK_TOTAL);
			onPhaseChange("result");
			return;
		}
		setTickStep(1);
		let current = 1;
		const timer = window.setInterval(() => {
			current += 1;
			setTickStep(Math.min(LIVE_TICK_TOTAL, current));
			if (current >= LIVE_TICK_TOTAL + 2) {
				window.clearInterval(timer);
				onPhaseChange("result");
			}
		}, 180);
		return () => window.clearInterval(timer);
	}, [phase, onPhaseChange]);

	const filteredCompetitors = useMemo(
		() => filterCompetitors(dataset.competitors, { priceLevel: priceFilter, openNow: openNowOnly }),
		[dataset.competitors, priceFilter, openNowOnly],
	);

	const resolvedSelectedId = useMemo(
		() => resolveSelectedCompetitorId(filteredCompetitors, selectedId),
		[filteredCompetitors, selectedId],
	);

	if (phase === "live") {
		const ratio = 0.55 + (tickStep / LIVE_TICK_TOTAL) * 0.45;
		const machuLabel = `${squadmateCharacterName("machu", locale)} · ${AGENT_ROLES.machu?.[locale] ?? ""}`;

		return (
			<div className="ob-research" data-research-phase="live">
				<div className="ob-page-head">
					<div>
						<h1 className="ob-page-title">
							{copy.liveTitle} · {common.researchPriceLevel}
						</h1>
						<p className="ob-page-sub">{copy.liveSubtitle}</p>
					</div>
					<div className="ob-page-actions">
						<Button type="button" variant="solid" size="md" onClick={() => onPhaseChange("result")}>
							{common.viewCompletedResearch}
						</Button>
					</div>
				</div>

				<div className="ts-stat-grid ob-research-stats">
					{copy.liveStats.map((stat) => {
						const liveVal = Math.max(1, Math.round(stat.target * ratio));
						return (
							<StatTile
								key={stat.label}
								label={stat.label}
								value={formatOnboardingNumber(liveVal, locale)}
								delta={stat.tone === "success" ? { text: stat.delta, tone: "positive" } : null}
								foot={stat.tone === "neutral" ? stat.delta : undefined}
							/>
						);
					})}
				</div>

				<div className="ob-grid-2">
					<Card
						title={copy.liveFeedTitle}
						subtitle={machuLabel}
						actions={<Badge tone="info">{common.statusRunning}</Badge>}
					>
						<div className="ob-feed-list">
							{dataset.liveSteps.map((step, index) => {
								const status =
									index === 0 || tickStep >= LIVE_TICK_TOTAL
										? "done"
										: index <= Math.ceil((tickStep / LIVE_TICK_TOTAL) * 3)
											? "running"
											: "queued";
								const stepCount =
									status === "done"
										? step.count
										: status === "running"
											? Math.max(1, Math.round(step.count * ratio))
											: Math.max(1, Math.round(step.count * 0.35));
								const iconName = status === "done" ? "check" : status === "running" ? "clock" : "more";
								const localized = step[locale];
								return (
									<div key={step.id} className="ob-feed-row" data-step-status={status}>
										<span className={`ob-feed-status ob-feed-status--${status}`}>
											<Icon name={iconName} size={14} />
										</span>
										<div className="ob-feed-body">
											<div className="ob-feed-text">{localized.text}</div>
											<div className="ob-feed-meta">{localized.source}</div>
										</div>
										<div className="ob-feed-count">
											{formatOnboardingNumber(stepCount, locale)} {localized.unit}
										</div>
									</div>
								);
							})}
						</div>
					</Card>

					<Card
						title={common.mapResolving}
						subtitle={`${dataset.districtLabel[locale]} · ${dataset.radiusLabel[locale]}`}
						actions={<Badge>{common.statusLoading}</Badge>}
					>
						<div className="ob-live-skels">
							<Skeleton variant="rect" height="10rem" />
							<Skeleton variant="text" width="65%" />
							<Skeleton variant="text" width="90%" />
							<Skeleton variant="text" width="76%" />
						</div>
					</Card>
				</div>

				<div className="ob-grid-3">
					{[0, 1, 2].map((slot) => (
						<Card key={slot} title={copy.gapsTitle}>
							<div className="ob-live-skels">
								<Skeleton variant="text" width="45%" />
								<Skeleton variant="text" width="85%" />
								<Skeleton variant="rect" height="3.25rem" />
							</div>
						</Card>
					))}
				</div>
			</div>
		);
	}

	const mapPlaces: CompetitorMapPlace[] = filteredCompetitors.map((comp) => ({
		id: comp.id,
		number: comp.pin,
		name: comp[locale].name,
		position: { x: comp.x, y: comp.y },
		details: {
			badge: comp[locale].priceLabel,
			facts: [
				{
					label: copy.detailSignature,
					value: `${comp[locale].signature} · ${formatOnboardingSar(comp.price, locale)}`,
				},
				{
					label: copy.detailReviews,
					value: `${formatOnboardingDecimal(comp.rating, locale, 1)} (${formatOnboardingNumber(comp.reviews, locale)})`,
				},
				{ label: copy.detailHours, value: comp[locale].hours },
			],
			notes: [
				{ label: copy.detailPraise, value: comp[locale].praise, tone: "success" },
				{ label: copy.detailComplaint, value: comp[locale].complaint, tone: "danger" },
			],
		},
	}));

	const tableColumns: DataTableColumn[] = [
		{ key: "name", label: copy.tableCols.name },
		{ key: "distance", label: copy.tableCols.distance },
		{ key: "rating", label: copy.tableCols.rating },
		{ key: "price", label: copy.tableCols.price, align: "end" },
		{ key: "hours", label: copy.tableCols.hours },
	];

	const tableRows: DataTableRow[] = filteredCompetitors.map((comp) => ({
		id: comp.id,
		cells: {
			name: (
				<div className="ob-table-name">
					<span className="ob-pin-num">{formatOnboardingNumber(comp.pin, locale)}</span>
					<div>
						<div>{comp[locale].name}</div>
						<div className="ob-table-sub">{comp[locale].signature}</div>
					</div>
				</div>
			),
			distance: `${formatOnboardingDecimal(comp.distanceKm, locale, 1)} ${locale === "ar" ? "كم" : "km"}`,
			rating: `${formatOnboardingDecimal(comp.rating, locale, 1)} (${formatOnboardingNumber(comp.reviews, locale)})`,
			price: formatOnboardingSar(comp.price, locale),
			hours: comp[locale].hours,
		},
	}));

	const priceRows = [
		{ id: "your-spot", name: copy.yourSpot, price: dataset.yourTargetPrice, isYou: true },
		...filteredCompetitors.map((comp) => ({
			id: comp.id,
			name: comp[locale].name,
			price: comp.price,
			isYou: false,
		})),
	];

	const maxPrice = Math.max(dataset.yourTargetPrice, ...dataset.competitors.map((comp) => comp.price), 1);
	const targetPct = (dataset.yourTargetPrice / maxPrice) * 100;
	const yourPlanLegend =
		locale === "ar"
			? `خطتك (${formatOnboardingSar(dataset.yourTargetPrice, locale)})`
			: `Your plan (${formatOnboardingSar(dataset.yourTargetPrice, locale)})`;
	const competitorsLegend = locale === "ar" ? "المنافسون" : "Competitors";

	const hoursRows: readonly HoursGridRow[] = [
		...filteredCompetitors.map((comp) => ({
			id: comp.id,
			label: comp[locale].name,
			spans: [{ start: comp.openHour, end: comp.closeHour }],
		})),
		{
			id: "your-spot",
			label: copy.yourSpot,
			spans: [dataset.yourOpenSpan],
		},
	];

	const maxThemeCount = Math.max(
		...dataset.praiseThemes.map((t) => t.count),
		...dataset.complaintThemes.map((t) => t.count),
		1,
	);

	const clearFilters = () => {
		setPriceFilter("all");
		setOpenNowOnly(false);
	};

	return (
		<div className="ob-research" data-research-phase="result">
			<div className="ob-page-head">
				<div>
					<h1 className="ob-page-title">
						{copy.pageTitle} · {common.researchPriceLevel}
					</h1>
					<p className="ob-page-sub">{copy.pageSubtitle}</p>
				</div>
				<div className="ob-page-actions">
					<Button type="button" variant="solid" size="md" onClick={onContinueToWebsite}>
						{common.buildWebsite}
					</Button>
				</div>
			</div>

			<div className="ts-stat-grid ob-research-stats">
				{copy.stats.map((stat) => (
					<StatTile
						key={stat.label}
						label={stat.label}
						value={stat.value}
						delta={stat.tone === "success" ? { text: stat.delta, tone: "positive" } : null}
						foot={stat.tone === "neutral" ? stat.delta : undefined}
					/>
				))}
			</div>

			<div className="ob-filter-bar">
				<SegmentedControl
					aria-label={common.filterPriceLabel}
					value={priceFilter}
					onValueChange={(value) => {
						if (value === "all" || value === "budget" || value === "mid" || value === "premium") {
							setPriceFilter(value);
						}
					}}
				>
					<SegmentedControlIndicator />
					<SegmentedControlItem value="all">{copy.filterAll}</SegmentedControlItem>
					<SegmentedControlItem value="budget">{copy.filterBudget}</SegmentedControlItem>
					<SegmentedControlItem value="mid">{copy.filterMid}</SegmentedControlItem>
					<SegmentedControlItem value="premium">{copy.filterPremium}</SegmentedControlItem>
				</SegmentedControl>

				<div className="ob-toggle-pill">
					<label htmlFor={openNowId}>{copy.filterOpenNow}</label>
					<Switch
						id={openNowId}
						aria-label={copy.filterOpenNow}
						checked={openNowOnly}
						onCheckedChange={setOpenNowOnly}
					>
						<SwitchThumb />
					</Switch>
				</div>
			</div>

			<div className="ob-grid-2">
				<Card
					title={copy.mapTitle}
					subtitle={copy.mapSubtitle}
					count={formatOnboardingNumber(filteredCompetitors.length, locale)}
				>
					<CompetitorMap
						areaLabel={dataset.districtLabel[locale]}
						radius={dataset.radiusLabel[locale]}
						spot={{ position: { x: 50, y: 50 }, label: copy.yourSpot }}
						places={mapPlaces}
						selectedId={resolvedSelectedId}
						onSelectedChange={(id) => {
							if (id) setSelectedId(id);
						}}
						locale={locale}
					/>
				</Card>

				<Card title={copy.tableTitle} subtitle={copy.mapSubtitle} flush>
					{filteredCompetitors.length === 0 ? (
						<EmptyState
							title={common.noMatchingCompetitors}
							description={copy.mapSubtitle}
							action={
								<Button type="button" variant="soft" size="sm" onClick={clearFilters}>
									{common.clearFilters}
								</Button>
							}
						/>
					) : (
						<div className="ob-table-scroll">
							<DataTable
								caption={copy.tableCaption}
								columns={tableColumns}
								rows={tableRows}
								selectedId={resolvedSelectedId ?? undefined}
								onRowSelect={(id) => setSelectedId(id)}
							/>
						</div>
					)}
				</Card>
			</div>

			<div className="ob-grid-2">
				<Card title={copy.priceChartTitle} subtitle={copy.priceChartSubtitle}>
					<ul className="ob-price-list" aria-label={copy.priceChartTitle}>
						{priceRows.map((row) => {
							const widthPct = (row.price / maxPrice) * 100;
							const priceText = formatOnboardingSar(row.price, locale);
							const itemLabel = locale === "ar" ? `${row.name}، ${priceText}` : `${row.name}, ${priceText}`;
							return (
								<li key={row.id} className="ob-price-row" aria-label={itemLabel}>
									<span className="ob-price-row__label">{row.name}</span>
									<div className="ob-price-row__track" aria-hidden="true">
										<div
											className={
												row.isYou ? "ob-price-row__fill ob-price-row__fill--you" : "ob-price-row__fill"
											}
											style={{ inlineSize: `${widthPct.toFixed(1)}%` }}
										/>
										<span
											className="ob-price-row__target"
											style={{ insetInlineStart: `${targetPct.toFixed(1)}%` }}
										/>
									</div>
									<span className="ob-price-row__val">{priceText}</span>
								</li>
							);
						})}
					</ul>
					<div className="ob-price-legend">
						<span className="ob-price-legend__item">
							<span className="ob-price-legend__swatch ob-price-legend__swatch--you" aria-hidden="true" />
							{yourPlanLegend}
						</span>
						<span className="ob-price-legend__item">
							<span className="ob-price-legend__swatch" aria-hidden="true" />
							{competitorsLegend}
						</span>
						<span className="ob-price-legend__item">
							<span className="ob-price-legend__swatch ob-price-legend__swatch--target" aria-hidden="true" />
							{copy.yourSpot}
						</span>
					</div>
				</Card>

				<Card title={copy.scatterTitle} subtitle={copy.scatterSubtitle}>
					<PriceRatingScatter
						dataset={dataset}
						competitors={filteredCompetitors}
						selectedId={resolvedSelectedId}
						onSelect={(id) => setSelectedId(id)}
						locale={locale}
					/>
				</Card>
			</div>

			<Card title={copy.hoursTitle} subtitle={copy.hoursSubtitle} className="ob-section-card">
				<HoursGrid
					caption={copy.hoursCaption}
					startHour={dataset.hoursStart}
					endHour={dataset.hoursEnd}
					rows={hoursRows}
					highlightedRowId="your-spot"
					gap={{
						start: dataset.hoursGap.start,
						end: dataset.hoursGap.end,
						label: dataset.hoursGap.label[locale],
					}}
					locale={locale}
				/>
			</Card>

			<Card title={copy.themesTitle} subtitle={copy.themesSubtitle} className="ob-section-card">
				<div className="ob-themes-cols">
					<div>
						<h3 className="ob-theme-group-title">{copy.praiseHeading}</h3>
						<div className="ob-theme-list">
							{dataset.praiseThemes.map((theme) => (
								<div key={theme.id} className="ob-theme-row">
									<div className="ob-theme-row__top">
										<span className="ob-theme-quote">{theme[locale]}</span>
										<span className="ob-theme-count">{formatOnboardingNumber(theme.count, locale)}</span>
									</div>
									<div className="ob-theme-bar" aria-hidden="true">
										<div
											className="ob-theme-bar__fill"
											style={{ inlineSize: `${Math.round((theme.count / maxThemeCount) * 100)}%` }}
										/>
									</div>
								</div>
							))}
						</div>
					</div>
					<div>
						<h3 className="ob-theme-group-title">{copy.complaintHeading}</h3>
						<div className="ob-theme-list">
							{dataset.complaintThemes.map((theme) => (
								<div key={theme.id} className="ob-theme-row">
									<div className="ob-theme-row__top">
										<span className="ob-theme-quote">{theme[locale]}</span>
										<span className="ob-theme-count">{formatOnboardingNumber(theme.count, locale)}</span>
									</div>
									<div className="ob-theme-bar" aria-hidden="true">
										<div
											className="ob-theme-bar__fill ob-theme-bar__fill--complaint"
											style={{ inlineSize: `${Math.round((theme.count / maxThemeCount) * 100)}%` }}
										/>
									</div>
								</div>
							))}
						</div>
					</div>
				</div>
			</Card>

			<div className="ob-gaps-head">
				<h2 className="ob-gaps-title">{copy.gapsTitle}</h2>
				<p className="ob-gaps-sub">{copy.gapsSubtitle}</p>
			</div>

			<div className="ob-grid-3">
				{dataset.gaps.map((gap) => {
					const applied = appliedGapIds.includes(gap.id);
					const localized = gap[locale];
					return (
						<article
							key={gap.id}
							className="ob-gap-card"
							data-gap-id={gap.id}
							data-applied={applied ? "true" : "false"}
						>
							<div className="ob-gap-card__badges">
								<Badge tone="info">{localized.badge}</Badge>
								{applied ? (
									<Badge tone="success">
										<Icon name="check" size={14} />
										{copy.usedLabel}
									</Badge>
								) : null}
							</div>
							<h3 className="ob-gap-card__title">{localized.title}</h3>
							<p className="ob-gap-card__body">{localized.body}</p>
							<div className="ob-gap-card__foot">
								<Button
									type="button"
									size="sm"
									variant={applied ? "soft" : "solid"}
									aria-pressed={applied}
									onClick={() => onToggleGap(gap.id)}
								>
									{applied ? <Icon name="check" size={14} /> : null}
									{applied ? copy.usedLabel : copy.useThis}
								</Button>
							</div>
						</article>
					);
				})}
			</div>
		</div>
	);
}
```

### WebsiteStage.tsx

```tsx
import { Icon } from "@tensquads/ui/icons";
import {
	Button,
	type WebsiteBuildDevice,
	WebsiteBuildFrame,
	type WebsiteBuildSection,
	type WebsiteBuildSectionState,
} from "@tensquads/ui/react";
import type { Locale } from "@tensquads/ui/schemas";
import { useEffect, useMemo, useState } from "react";
import { getMenu, type MenuKind } from "./data/menus.js";
import { COMMON_COPY, getPathDataset } from "./data/onboarding-data.js";
import { calculateUnitPrice } from "./menu/menu-logic.js";
import { formatOnboardingSar, prefersReducedMotion, resolveWebsiteSections } from "./onboarding-logic.js";

export interface WebsiteStageProps {
	readonly path: MenuKind;
	readonly locale: Locale;
	readonly appliedGapIds: readonly string[];
	readonly onContinueToMenu: () => void;
	readonly onBackToResearch: () => void;
	readonly initialBuildStep?: number;
	readonly initialDevice?: WebsiteBuildDevice;
	readonly initialSelectedSectionId?: string | null;
}

const TOTAL_SECTIONS = 4;

function resolveSectionState(index: number, buildStep: number): WebsiteBuildSectionState {
	if (index < buildStep) return "done";
	if (index === buildStep) return "building";
	return "queued";
}

export function WebsiteStage({
	path,
	locale,
	appliedGapIds,
	onContinueToMenu,
	onBackToResearch,
	initialBuildStep,
	initialDevice = "desktop",
	initialSelectedSectionId = null,
}: WebsiteStageProps) {
	const dataset = getPathDataset(path);
	const copy = dataset.copy[locale];
	const common = COMMON_COPY[locale];

	const [buildStep, setBuildStep] = useState<number>(() => {
		if (typeof initialBuildStep === "number") return initialBuildStep;
		return prefersReducedMotion() ? TOTAL_SECTIONS : 2;
	});
	const [device, setDevice] = useState<WebsiteBuildDevice>(initialDevice);
	const [frameLocale, setFrameLocale] = useState<Locale>(locale);
	const [selectedSectionId, setSelectedSectionId] = useState<string | null>(initialSelectedSectionId);

	useEffect(() => {
		setFrameLocale(locale);
	}, [locale]);

	// Deterministic section-by-section assembly; skipped under reduced motion.
	useEffect(() => {
		if (typeof initialBuildStep === "number") return;
		if (prefersReducedMotion()) {
			setBuildStep(TOTAL_SECTIONS);
			return;
		}
		if (buildStep >= TOTAL_SECTIONS) return;
		const timer = window.setInterval(() => {
			setBuildStep((current) => {
				if (current >= TOTAL_SECTIONS) {
					window.clearInterval(timer);
					return TOTAL_SECTIONS;
				}
				return current + 1;
			});
		}, 450);
		return () => window.clearInterval(timer);
	}, [buildStep, initialBuildStep]);

	const isReady = buildStep >= TOTAL_SECTIONS;
	const resolvedSections = useMemo(
		() => resolveWebsiteSections(path, frameLocale, appliedGapIds),
		[path, frameLocale, appliedGapIds],
	);
	const previewMenu = useMemo(() => getMenu(path, frameLocale), [path, frameLocale]);

	const frameSections: WebsiteBuildSection[] = useMemo(
		() =>
			resolvedSections.map((section, index) => {
				const state = resolveSectionState(index, buildStep);
				const appliedCallouts =
					section.appliedInsights.length > 0 ? (
						<div key={`${section.id}-applied`} className="ob-site-applied-list">
							{section.appliedInsights.map((insight) => (
								<div key={insight.id} className="ob-site-applied" data-applied-gap={insight.id}>
									<Icon name="check" size={14} />
									<span>{insight.highlight}</span>
								</div>
							))}
						</div>
					) : null;

				if (section.id === "hero") {
					return {
						id: section.id,
						tag: section.tag,
						tagTone: section.tagTone,
						title: section.headline,
						stepLabel: section.label,
						body: section.body,
						why: section.why,
						state,
						variant: "hero",
						children: (
							<>
								{appliedCallouts}
								{section.cta ? (
									<div className="ob-chips-row">
										<Button type="button" variant="solid" size="sm" onClick={onContinueToMenu}>
											{section.cta}
										</Button>
									</div>
								) : null}
							</>
						),
					};
				}

				if (section.id === "story") {
					return {
						id: section.id,
						tag: section.tag,
						tagTone: section.tagTone,
						title: section.headline,
						stepLabel: section.label,
						body: section.body,
						why: section.why,
						state,
						children: appliedCallouts,
					};
				}

				if (section.id === "menu") {
					const items = state === "done" ? previewMenu.items.slice(0, 4) : previewMenu.items.slice(0, 1);
					return {
						id: section.id,
						tag: section.tag,
						tagTone: section.tagTone,
						title: section.headline,
						stepLabel: section.label,
						why: section.why,
						state,
						children: (
							<>
								{appliedCallouts}
								<div className="ob-site-menu-mini">
									{items.map((item) => (
										<div key={item.id} className="ob-mini-dish">
											<img src={item.photo.src320} width={52} height={52} alt={item.name} loading="lazy" />
											<div>
												<div className="ob-mini-dish__name">{item.name}</div>
												<div className="ob-mini-dish__price">
													{formatOnboardingSar(
														calculateUnitPrice(previewMenu, item, item.defaults),
														frameLocale,
													)}
												</div>
											</div>
										</div>
									))}
								</div>
							</>
						),
					};
				}

				return {
					id: section.id,
					tag: section.tag,
					tagTone: section.tagTone,
					title: section.headline,
					stepLabel: section.label,
					why: section.why,
					state,
					children: (
						<div className="ob-site-location">
							{section.address ? <p className="ob-site-location__address">{section.address}</p> : null}
							{section.hours ? <p className="ob-site-location__line">{section.hours}</p> : null}
							{section.pickup ? <p className="ob-site-location__line">{section.pickup}</p> : null}
							{appliedCallouts}
						</div>
					),
				};
			}),
		[resolvedSections, buildStep, previewMenu, frameLocale, onContinueToMenu],
	);

	return (
		<div className="ob-website" data-website-status={isReady ? "ready" : "building"}>
			<div className="ob-page-head">
				<div>
					<h1 className="ob-page-title">{isReady ? copy.websiteDoneTitle : copy.websiteBuildingTitle}</h1>
					<p className="ob-page-sub">{isReady ? copy.websiteDoneSubtitle : copy.websiteBuildingSubtitle}</p>
				</div>
				<div className="ob-page-actions">
					<Button type="button" variant="outline" size="md" onClick={onBackToResearch}>
						{common.backToResearch}
					</Button>
					<Button type="button" variant="solid" size="md" onClick={onContinueToMenu}>
						{common.viewMenu}
					</Button>
				</div>
			</div>

			<WebsiteBuildFrame
				address={dataset.domain}
				status={isReady ? "ready" : "building"}
				agent="angkor"
				device={device}
				onDeviceChange={setDevice}
				frameLocale={frameLocale}
				onFrameLocaleChange={setFrameLocale}
				selectedSectionId={selectedSectionId}
				onSelectedSectionChange={setSelectedSectionId}
				sections={frameSections}
				locale={locale}
			/>
		</div>
	);
}
```

### onboarding-logic.ts

```ts
import type { Locale } from "@tensquads/ui/schemas";
import type { MenuKind } from "./data/menus.js";
import {
	type CompetitorRecord,
	getPathDataset,
	type PriceFilter,
	type WebsiteSectionId,
} from "./data/onboarding-data.js";

const BURGER_KEYWORDS = [
	"burger",
	"burgers",
	"smash",
	"patty",
	"patties",
	"cheeseburger",
	"sliders",
	"fries",
	"برجر",
	"برغر",
	"برقر",
	"سماش",
];

const CAFE_KEYWORDS = [
	"cafe",
	"café",
	"coffee",
	"espresso",
	"latte",
	"matcha",
	"karak",
	"tea",
	"roastery",
	"cortado",
	"barista",
	"مقهى",
	"قهوة",
	"كافيه",
	"كافي",
	"ماتشا",
	"كرك",
	"شاي",
	"إسبريسو",
	"اسبريسو",
	"لاتيه",
	"محمصة",
];

const CANTINA_KEYWORDS = [
	"mexican",
	"taco",
	"tacos",
	"cantina",
	"burrito",
	"burritos",
	"quesadilla",
	"mole",
	"birria",
	"guacamole",
	"churros",
	"taqueria",
	"elote",
	"مكسيكي",
	"مكسيكية",
	"تاكو",
	"تاكوز",
	"كانتينا",
	"بوريتو",
	"مولي",
	"بيريا",
	"غواكامولي",
	"تشوروز",
	"كاساديا",
];

function matchesAnyKeyword(normalized: string, keywords: readonly string[]): boolean {
	return keywords.some((keyword) => {
		if (/^[a-z]/i.test(keyword)) {
			const escaped = keyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
			return new RegExp(`(^|[^a-z])${escaped}([^a-z]|$)`, "i").test(normalized);
		}
		return normalized.includes(keyword);
	});
}

export function classifyBusinessIdea(input: string): MenuKind | null {
	const normalized = input.trim().toLowerCase();
	if (!normalized) return null;
	if (matchesAnyKeyword(normalized, BURGER_KEYWORDS)) return "burgers";
	if (matchesAnyKeyword(normalized, CAFE_KEYWORDS)) return "cafe";
	if (matchesAnyKeyword(normalized, CANTINA_KEYWORDS)) return "cantina";
	return null;
}

export interface CompetitorFilterState {
	readonly priceLevel: PriceFilter;
	readonly openNow: boolean;
}

export function filterCompetitors(
	competitors: readonly CompetitorRecord[],
	filters: CompetitorFilterState,
): CompetitorRecord[] {
	return competitors.filter((comp) => {
		const matchesPrice = filters.priceLevel === "all" || comp.priceLevel === filters.priceLevel;
		const matchesOpen = !filters.openNow || comp.openNow;
		return matchesPrice && matchesOpen;
	});
}

export function resolveSelectedCompetitorId(
	filteredCompetitors: readonly CompetitorRecord[],
	selectedId: string | null,
): string | null {
	if (filteredCompetitors.length === 0) return null;
	if (selectedId && filteredCompetitors.some((comp) => comp.id === selectedId)) {
		return selectedId;
	}
	return filteredCompetitors[0]?.id ?? null;
}

export interface ResolvedWebsiteSection {
	readonly id: WebsiteSectionId;
	readonly tagTone: "discovery" | "info" | "success" | "default";
	readonly label: string;
	readonly tag: string;
	readonly headline: string;
	readonly body?: string;
	readonly cta?: string;
	readonly address?: string;
	readonly hours?: string;
	readonly pickup?: string;
	readonly why: string;
	readonly appliedInsights: readonly {
		readonly id: string;
		readonly badge: string;
		readonly highlight: string;
	}[];
}

export function resolveWebsiteSections(
	path: MenuKind,
	locale: Locale,
	appliedGapIds: readonly string[],
): ResolvedWebsiteSection[] {
	const dataset = getPathDataset(path);
	const appliedSet = new Set(appliedGapIds);

	return dataset.websiteSections.map((section) => {
		const base = section[locale];
		const matchingGaps = dataset.gaps.filter(
			(gap) => gap.targetSection === section.id && appliedSet.has(gap.id),
		);
		const leadGap = matchingGaps[0]?.[locale];

		return {
			id: section.id,
			tagTone: section.tagTone,
			label: base.label,
			tag: leadGap ? leadGap.websiteTag : base.tag,
			headline: base.headline,
			body: base.body,
			cta: base.cta,
			address: base.address,
			hours: base.hours,
			pickup: base.pickup,
			why: leadGap ? leadGap.websiteWhy : base.why,
			appliedInsights: matchingGaps.map((gap) => ({
				id: gap.id,
				badge: gap[locale].badge,
				highlight: gap[locale].websiteHighlight,
			})),
		};
	});
}

export function formatOnboardingNumber(value: number, locale: Locale): string {
	return new Intl.NumberFormat(locale === "ar" ? "ar-EG-u-nu-arab" : "en-US").format(value);
}

export function formatOnboardingDecimal(value: number, locale: Locale, digits = 1): string {
	return new Intl.NumberFormat(locale === "ar" ? "ar-EG-u-nu-arab" : "en-US", {
		minimumFractionDigits: digits,
		maximumFractionDigits: digits,
	}).format(value);
}

export function formatOnboardingSar(value: number, locale: Locale): string {
	const isInteger = Number.isInteger(value);
	return new Intl.NumberFormat(locale === "ar" ? "ar-EG-u-nu-arab" : "en-US", {
		style: "currency",
		currency: "SAR",
		minimumFractionDigits: isInteger ? 0 : 2,
		maximumFractionDigits: isInteger ? 0 : 2,
	}).format(value);
}

export function prefersReducedMotion(): boolean {
	if (typeof document !== "undefined" && document.documentElement.hasAttribute("data-ts-motion-reduced")) {
		return true;
	}
	if (typeof window !== "undefined" && typeof window.matchMedia === "function") {
		return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
	}
	return false;
}
```

### onboarding.css

```css
/* Onboarding demo template — tokens only, logical CSS properties, D51 surfaces, D52 type, D57 touch fields. */

.ob-shell,
.ob-shell *,
.ob-shell *::before,
.ob-shell *::after {
	box-sizing: border-box;
}

.ob-shell {
	block-size: 100dvh;
	min-block-size: 0;
	overflow: hidden;
	display: flex;
	flex-direction: column;
	background: var(--ts-canvas);
	color: var(--ts-text);
	font-family: var(--ts-font-sans);
	font-size: var(--ts-text-sm-font-size);
	line-height: var(--ts-text-sm-line-height);
}

.ob-sr-only {
	position: absolute;
	inline-size: 1px;
	block-size: 1px;
	padding: 0;
	margin: -1px;
	overflow: hidden;
	clip-path: inset(50%);
	white-space: nowrap;
	border: 0;
}

.ob-tabular {
	font-variant-numeric: tabular-nums;
}

.ob-icon {
	display: inline-block;
	flex: none;
	vertical-align: middle;
}

[dir="rtl"] .ob-icon--mirror {
	transform: scaleX(-1);
}

.ob-icon--fwd {
	transform: scaleX(-1);
}

[dir="rtl"] .ob-icon--fwd {
	transform: none;
}

.ob-brand-mark {
	flex: none;
	display: block;
}

.ob-brand-mark__accent {
	fill: var(--ts-danger-solid);
}

/* Top bar */
.ob-topbar {
	position: sticky;
	inset-block-start: 0;
	z-index: 30;
	display: grid;
	grid-template-columns: 1fr auto 1fr;
	align-items: center;
	gap: var(--ts-space-3);
	padding-block: var(--ts-space-3);
	padding-inline: var(--ts-space-6);
	background: var(--ts-canvas);
	border-block-end: 1px solid var(--ts-border-subtle);
}

.ob-topbar__start {
	display: flex;
	align-items: center;
	gap: var(--ts-space-2);
	min-inline-size: 0;
}

.ob-topbar__center {
	display: flex;
	justify-content: center;
}

.ob-topbar__end {
	display: flex;
	align-items: center;
	justify-content: flex-end;
	gap: var(--ts-space-2);
	min-inline-size: 0;
}

.ob-brand {
	display: inline-flex;
	align-items: center;
	gap: var(--ts-space-2);
	color: var(--ts-text-emphasis);
	font-size: var(--ts-text-sm-font-size);
	line-height: var(--ts-text-sm-line-height);
	font-weight: 500;
	padding-block: var(--ts-space-1);
	padding-inline: var(--ts-space-2);
	border-radius: var(--ts-radius-md);
}

.ob-agent-pill {
	display: inline-flex;
	align-items: center;
	gap: var(--ts-space-2);
	padding-block: var(--ts-space-1);
	padding-inline-start: var(--ts-space-2);
	padding-inline-end: var(--ts-space-3);
	border-radius: var(--ts-radius-full);
	background: var(--ts-surface);
	border: 1px solid var(--ts-border-subtle);
	box-shadow: var(--ts-shadow-100);
	color: var(--ts-text-emphasis);
	font-family: var(--ts-font-sans);
	font-size: var(--ts-text-sm-font-size);
	line-height: var(--ts-text-sm-line-height);
	font-weight: 500;
	cursor: pointer;
	transition: background var(--ts-duration-basic) var(--ts-ease-basic);
}

.ob-agent-pill:hover {
	background: var(--ts-surface-secondary);
}

.ob-agent-pill:focus-visible {
	outline: 2px solid var(--ts-ring);
	outline-offset: 2px;
}

.ob-agent-pill__chev {
	display: inline-flex;
	transition: transform var(--ts-duration-basic) var(--ts-ease-basic);
}

.ob-agent-pill[aria-expanded="true"] .ob-agent-pill__chev {
	transform: rotate(180deg);
}

/* Squad popover panel */
.ob-squad-popover {
	inline-size: min(26rem, calc(100vw - var(--ts-space-8)));
	max-inline-size: calc(100vw - var(--ts-space-8));
	padding: var(--ts-space-4);
}

.ob-squad-section + .ob-squad-section {
	margin-block-start: var(--ts-space-4);
	padding-block-start: var(--ts-space-4);
	border-block-start: 1px solid var(--ts-border-subtle);
}

.ob-squad-section__head {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: var(--ts-space-2);
	margin-block-end: var(--ts-space-3);
}

.ob-squad-section__title {
	margin: 0;
	font-size: var(--ts-text-xs-font-size);
	line-height: var(--ts-text-xs-line-height);
	font-weight: 600;
	color: var(--ts-text-secondary);
}

.ob-squad-list {
	display: flex;
	flex-direction: column;
	gap: var(--ts-space-2);
}

.ob-squad-row {
	display: flex;
	align-items: center;
	gap: var(--ts-space-3);
	padding: var(--ts-space-3);
	border-radius: var(--ts-radius-xl);
	background: var(--ts-surface-secondary);
}

.ob-squad-row__body {
	flex: 1;
	min-inline-size: 0;
}

.ob-squad-row__title {
	font-size: var(--ts-text-sm-font-size);
	line-height: var(--ts-text-sm-line-height);
	font-weight: 500;
	color: var(--ts-text-emphasis);
}

.ob-squad-row__meta {
	font-size: var(--ts-text-xs-font-size);
	line-height: var(--ts-text-xs-line-height);
	color: var(--ts-text-secondary);
	margin-block-start: var(--ts-space-1);
}

.ob-squad-icon-tile {
	inline-size: var(--ts-control-sm);
	block-size: var(--ts-control-sm);
	border-radius: var(--ts-radius-lg);
	background: var(--ts-surface);
	border: 1px solid var(--ts-border-subtle);
	display: grid;
	place-items: center;
	color: var(--ts-text-secondary);
	flex: none;
}

/* Main frame */
.ob-main {
	display: flex;
	flex-direction: column;
	min-block-size: 0;
	inline-size: 100%;
	max-inline-size: 76rem;
	margin-inline: auto;
	padding-block-start: var(--ts-space-6);
	padding-block-end: var(--ts-space-12);
	padding-inline: var(--ts-space-6);
	flex: 1;
}

.ob-main--working {
	padding-block-end: var(--ts-space-4);
}

.ob-stage-content {
	flex: 1;
	min-block-size: 0;
	overflow: auto;
	padding: var(--ts-space-1);
}

.ob-petra-dock {
	flex: none;
	margin-block-start: var(--ts-space-3);
}

.ob-main--narrow {
	max-inline-size: 48rem;
}

.ob-stage-track {
	position: sticky;
	inset-block-start: 0;
	z-index: 20;
	background: var(--ts-canvas);
	flex: none;
	margin-block-end: var(--ts-space-6);
}

/* Stage page header (D52 Compact scale: 24 / 14 / 12) */
.ob-page-head {
	display: flex;
	align-items: flex-start;
	justify-content: space-between;
	gap: var(--ts-space-4);
	flex-wrap: wrap;
	margin-block-end: var(--ts-space-5);
}

.ob-page-title {
	margin: 0;
	font-size: var(--ts-heading-lg-font-size);
	line-height: var(--ts-heading-lg-line-height);
	font-weight: var(--ts-heading-lg-font-weight);
	letter-spacing: var(--ts-heading-lg-letter-spacing);
	color: var(--ts-text-emphasis);
}

.ob-page-sub {
	margin-block-start: var(--ts-space-1);
	margin-block-end: 0;
	font-size: var(--ts-text-sm-font-size);
	line-height: var(--ts-text-sm-line-height);
	color: var(--ts-text-secondary);
}

.ob-page-actions {
	display: flex;
	align-items: center;
	gap: var(--ts-space-2);
	flex-wrap: wrap;
}

/* Stage 1: Interview */
.ob-chat-log {
	display: flex;
	flex-direction: column;
	gap: var(--ts-space-4);
	margin-block-end: var(--ts-space-6);
}

.ob-interview--working .ob-chat-log {
	max-block-size: 25dvh;
	overflow: auto;
	margin-block-end: var(--ts-space-3);
	overflow-wrap: anywhere;
}

.ob-interview--working .ob-chat-log:empty {
	display: none;
}

.ob-extra-pair {
	display: flex;
	flex-direction: column;
	gap: var(--ts-space-4);
}

.ob-turn {
	display: flex;
	align-items: flex-start;
	gap: var(--ts-space-3);
}

.ob-turn--user {
	justify-content: flex-end;
}

.ob-bubble-agent {
	background: var(--ts-surface);
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-2xl);
	box-shadow: var(--ts-shadow-100);
	padding-block: var(--ts-space-4);
	padding-inline: var(--ts-space-5);
	max-inline-size: min(100%, 40rem);
	color: var(--ts-text);
}

.ob-bubble-agent p {
	margin: 0;
}

.ob-bubble-agent p + p {
	margin-block-start: var(--ts-space-3);
}

.ob-bubble-user {
	background: var(--ts-primary-solid);
	color: var(--ts-text-inverse);
	border-radius: var(--ts-radius-2xl);
	padding-block: var(--ts-space-3);
	padding-inline: var(--ts-space-4);
	max-inline-size: min(85%, 32rem);
}

.ob-chips-row {
	display: flex;
	flex-wrap: wrap;
	gap: var(--ts-space-2);
	margin-block-start: var(--ts-space-3);
}

.ob-fallback-grid {
	display: grid;
	grid-template-columns: repeat(3, minmax(0, 1fr));
	gap: var(--ts-space-3);
	margin-block-start: var(--ts-space-4);
}

.ob-fallback-card {
	display: flex;
	flex-direction: column;
	align-items: flex-start;
	gap: var(--ts-space-1);
	padding: var(--ts-space-3);
	border-radius: var(--ts-radius-xl);
	background: var(--ts-surface-secondary);
	border: 1px solid var(--ts-border-subtle);
	color: inherit;
	font-family: var(--ts-font-sans);
	text-align: start;
	cursor: pointer;
	transition:
		background var(--ts-duration-basic) var(--ts-ease-basic),
		border-color var(--ts-duration-basic) var(--ts-ease-basic);
}

.ob-fallback-card:hover {
	background: var(--ts-ghost-hover);
	border-color: var(--ts-border);
}

.ob-fallback-card:focus-visible {
	outline: 2px solid var(--ts-ring);
	outline-offset: 2px;
}

.ob-fallback-card strong {
	font-size: var(--ts-text-sm-font-size);
	line-height: var(--ts-text-sm-line-height);
	font-weight: 600;
	color: var(--ts-text-emphasis);
}

.ob-fallback-card span {
	font-size: var(--ts-text-xs-font-size);
	line-height: var(--ts-text-xs-line-height);
	color: var(--ts-text-secondary);
}

.ob-working-row {
	display: inline-flex;
	align-items: center;
	gap: var(--ts-space-2);
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-sm-font-size);
	padding-inline-start: calc(32px + var(--ts-space-3));
}

@keyframes ob-pulse-soft {
	0%,
	100% {
		opacity: 0.45;
	}
	50% {
		opacity: 0.95;
	}
}

.ob-working-dot {
	inline-size: var(--ts-space-2);
	block-size: var(--ts-space-2);
	border-radius: var(--ts-radius-full);
	background: var(--ts-discovery-solid);
	animation: ob-pulse-soft 1.4s ease-in-out infinite;
}

.ob-composer {
	display: flex;
	align-items: center;
	gap: var(--ts-space-2);
	padding-block: var(--ts-space-2);
	padding-inline-start: var(--ts-space-4);
	padding-inline-end: var(--ts-space-2);
	background: var(--ts-surface);
	border: 1px solid var(--ts-border);
	border-radius: var(--ts-radius-full);
	box-shadow: var(--ts-shadow-100);
}

.ob-composer:focus-within {
	border-color: var(--ts-input-border-focus);
	outline: 2px solid var(--ts-ring);
	outline-offset: 2px;
}

.ob-composer__input {
	flex: 1;
	min-inline-size: 0;
	border: 0;
	background: transparent;
	box-shadow: none;
}

.ob-composer__input:focus-visible {
	outline: none;
}

.ob-composer__send {
	inline-size: var(--ts-control-sm);
	block-size: var(--ts-control-sm);
	padding: 0;
	flex: none;
}

/* Stage 2: Market Research */
.ob-research-stats {
	margin-block-end: var(--ts-space-5);
}

.ob-filter-bar {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: var(--ts-space-3);
	flex-wrap: wrap;
	margin-block-end: var(--ts-space-4);
}

.ob-toggle-pill {
	display: inline-flex;
	align-items: center;
	gap: var(--ts-space-2);
	padding-block: var(--ts-space-2);
	padding-inline: var(--ts-space-3);
	border-radius: var(--ts-radius-lg);
	background: var(--ts-surface);
	border: 1px solid var(--ts-border-subtle);
	font-size: var(--ts-text-xs-font-size);
	line-height: var(--ts-text-xs-line-height);
	font-weight: 500;
	color: var(--ts-text-emphasis);
}

.ob-grid-2 {
	display: grid;
	grid-template-columns: minmax(0, 1.05fr) minmax(0, 1fr);
	gap: var(--ts-space-4);
	margin-block-end: var(--ts-space-4);
}

.ob-grid-3 {
	display: grid;
	grid-template-columns: repeat(3, minmax(0, 1fr));
	gap: var(--ts-space-4);
	margin-block-end: var(--ts-space-5);
}

.ob-section-card {
	margin-block-end: var(--ts-space-4);
}

.ob-table-scroll {
	overflow-x: auto;
	inline-size: 100%;
}

.ob-table-name {
	display: flex;
	align-items: center;
	gap: var(--ts-space-2);
	font-weight: 500;
	color: var(--ts-text-emphasis);
}

.ob-table-sub {
	font-size: var(--ts-text-xs-font-size);
	line-height: var(--ts-text-xs-line-height);
	color: var(--ts-text-secondary);
	margin-block-start: var(--ts-space-1);
}

.ob-pin-num {
	inline-size: var(--ts-control-3xs);
	block-size: var(--ts-control-3xs);
	border-radius: var(--ts-radius-full);
	background: var(--ts-primary-solid);
	color: var(--ts-text-inverse);
	font-size: var(--ts-text-xs-font-size);
	font-weight: 600;
	display: inline-grid;
	place-items: center;
	font-variant-numeric: tabular-nums;
	flex: none;
}

/* Live feed */
.ob-feed-list {
	display: flex;
	flex-direction: column;
	gap: var(--ts-space-3);
}

.ob-feed-row {
	display: flex;
	align-items: center;
	gap: var(--ts-space-3);
	padding-block: var(--ts-space-3);
	padding-inline: var(--ts-space-4);
	border-radius: var(--ts-radius-xl);
	background: var(--ts-surface-secondary);
}

.ob-feed-status {
	inline-size: var(--ts-control-3xs);
	block-size: var(--ts-control-3xs);
	border-radius: var(--ts-radius-full);
	display: grid;
	place-items: center;
	flex: none;
}

.ob-feed-status--done {
	background: var(--ts-success-surface);
	color: var(--ts-success-surface-text);
}

.ob-feed-status--running {
	background: var(--ts-info-surface);
	color: var(--ts-info-surface-text);
}

.ob-feed-status--queued {
	background: var(--ts-surface);
	color: var(--ts-text-tertiary);
	border: 1px solid var(--ts-border-subtle);
}

.ob-feed-body {
	flex: 1;
	min-inline-size: 0;
}

.ob-feed-text {
	font-size: var(--ts-text-sm-font-size);
	line-height: var(--ts-text-sm-line-height);
	color: var(--ts-text-emphasis);
	font-weight: 500;
}

.ob-feed-meta {
	font-size: var(--ts-text-xs-font-size);
	line-height: var(--ts-text-xs-line-height);
	color: var(--ts-text-secondary);
	margin-block-start: var(--ts-space-1);
}

.ob-feed-count {
	font-size: var(--ts-text-sm-font-size);
	font-weight: 600;
	color: var(--ts-text-emphasis);
	font-variant-numeric: tabular-nums;
	white-space: nowrap;
}

.ob-live-skels {
	display: flex;
	flex-direction: column;
	gap: var(--ts-space-3);
}

/* Scatter SVG (D43 purple data accent) */
.ob-scatter-wrap {
	position: relative;
	inline-size: 100%;
	direction: ltr;
}

.ob-scatter-svg {
	inline-size: 100%;
	block-size: auto;
	display: block;
}

.ob-scatter-pin {
	position: absolute;
	transform: translate(-50%, -50%);
	inline-size: var(--ts-control-3xs);
	block-size: var(--ts-control-3xs);
	border-radius: var(--ts-radius-full);
	background: var(--ts-purple-50);
	border: 2px solid var(--ts-purple-500);
	color: var(--ts-text-emphasis);
	font-family: var(--ts-font-sans);
	font-size: var(--ts-text-xs-font-size);
	font-weight: 600;
	font-variant-numeric: tabular-nums;
	display: grid;
	place-items: center;
	padding: 0;
	cursor: pointer;
}

[data-theme="dark"] .ob-scatter-pin {
	background: var(--ts-purple-a50);
	border-color: var(--ts-purple-300);
}

.ob-scatter-pin[data-selected="true"] {
	background: var(--ts-primary-solid);
	border-color: var(--ts-primary-solid);
	color: var(--ts-text-inverse);
}

.ob-scatter-pin:focus-visible {
	outline: 2px solid var(--ts-ring);
	outline-offset: 2px;
}

.ob-scatter-label {
	fill: var(--ts-text-emphasis);
	font-family: var(--ts-font-sans);
	font-size: var(--ts-text-xs-font-size);
	font-weight: 600;
}

.ob-scatter-you {
	fill: var(--ts-primary-solid);
}

.ob-scatter-you-ring {
	fill: none;
	stroke: var(--ts-primary-solid);
	stroke-width: 1.5;
	stroke-dasharray: 3 3;
	opacity: 0.5;
}

.ob-scatter-axis {
	fill: var(--ts-text-tertiary);
	font-family: var(--ts-font-sans);
	font-size: var(--ts-text-xs-font-size);
}

.ob-scatter-grid {
	stroke: var(--ts-border-subtle);
	stroke-width: 1;
}

/* Review themes */
.ob-themes-cols {
	display: grid;
	grid-template-columns: repeat(2, minmax(0, 1fr));
	gap: var(--ts-space-5);
}

.ob-theme-group-title {
	margin-block-start: 0;
	margin-block-end: var(--ts-space-3);
	font-size: var(--ts-text-xs-font-size);
	line-height: var(--ts-text-xs-line-height);
	font-weight: 600;
	color: var(--ts-text-secondary);
}

.ob-theme-list {
	display: flex;
	flex-direction: column;
	gap: var(--ts-space-3);
}

.ob-theme-row {
	display: flex;
	flex-direction: column;
	gap: var(--ts-space-1);
}

.ob-theme-row__top {
	display: flex;
	align-items: baseline;
	justify-content: space-between;
	gap: var(--ts-space-2);
}

.ob-theme-quote {
	font-size: var(--ts-text-sm-font-size);
	line-height: var(--ts-text-sm-line-height);
	color: var(--ts-text-emphasis);
}

.ob-theme-count {
	font-size: var(--ts-text-xs-font-size);
	line-height: var(--ts-text-xs-line-height);
	color: var(--ts-text-secondary);
	font-variant-numeric: tabular-nums;
	white-space: nowrap;
}

.ob-theme-bar {
	block-size: 6px;
	border-radius: var(--ts-radius-full);
	background: var(--ts-surface-secondary);
	overflow: hidden;
}

.ob-theme-bar__fill {
	block-size: 100%;
	border-radius: var(--ts-radius-full);
	background: var(--ts-success-solid);
}

.ob-theme-bar__fill--complaint {
	background: var(--ts-warning-solid);
}

/* Horizontal price comparison bars */
.ob-price-list {
	display: flex;
	flex-direction: column;
	gap: var(--ts-space-3);
	margin: 0;
	padding: 0;
	list-style: none;
}

.ob-price-row {
	display: grid;
	grid-template-columns: minmax(7rem, 9rem) minmax(0, 1fr) minmax(4.25rem, max-content);
	align-items: center;
	gap: var(--ts-space-3);
}

.ob-price-row__label {
	font-size: var(--ts-text-xs-font-size);
	line-height: var(--ts-text-xs-line-height);
	color: var(--ts-text);
	white-space: nowrap;
	overflow: hidden;
	text-overflow: ellipsis;
}

.ob-price-row__track {
	position: relative;
	block-size: var(--ts-space-5);
	border-radius: var(--ts-radius-md);
	background: var(--ts-surface-secondary);
}

.ob-price-row__fill {
	block-size: 100%;
	border-radius: var(--ts-radius-md);
	background: var(--ts-chart-accent, var(--ts-purple-500));
}

.ob-price-row__fill--you {
	background: var(--ts-primary-solid);
}

.ob-price-row__target {
	position: absolute;
	inset-block: -3px;
	inline-size: 2px;
	border-radius: var(--ts-radius-full);
	background: var(--ts-success-solid);
	pointer-events: none;
}

.ob-price-row__val {
	font-size: var(--ts-text-xs-font-size);
	line-height: var(--ts-text-xs-line-height);
	font-weight: 500;
	color: var(--ts-text-emphasis);
	text-align: end;
	font-variant-numeric: tabular-nums;
	white-space: nowrap;
}

.ob-price-legend {
	display: flex;
	align-items: center;
	gap: var(--ts-space-4);
	flex-wrap: wrap;
	margin-block-start: var(--ts-space-3);
	padding-block-start: var(--ts-space-3);
	border-block-start: 1px solid var(--ts-border-subtle);
	font-size: var(--ts-text-xs-font-size);
	line-height: var(--ts-text-xs-line-height);
	color: var(--ts-text-secondary);
}

.ob-price-legend__item {
	display: inline-flex;
	align-items: center;
	gap: var(--ts-space-2);
}

.ob-price-legend__swatch {
	inline-size: var(--ts-space-2);
	block-size: var(--ts-space-2);
	border-radius: var(--ts-radius-full);
	background: var(--ts-chart-accent, var(--ts-purple-500));
	flex: none;
}

.ob-price-legend__swatch--you {
	background: var(--ts-primary-solid);
}

.ob-price-legend__swatch--target {
	background: var(--ts-success-solid);
}

/* Gap cards */
.ob-gaps-head {
	margin-block-end: var(--ts-space-3);
}

.ob-gaps-title {
	margin: 0;
	font-size: var(--ts-heading-xs-font-size);
	line-height: var(--ts-heading-xs-line-height);
	font-weight: 600;
	color: var(--ts-text-emphasis);
}

.ob-gaps-sub {
	margin-block-start: var(--ts-space-1);
	margin-block-end: 0;
	font-size: var(--ts-text-xs-font-size);
	line-height: var(--ts-text-xs-line-height);
	color: var(--ts-text-secondary);
}

.ob-gap-card {
	background: var(--ts-surface);
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-2xl);
	box-shadow: var(--ts-shadow-100);
	padding: var(--ts-space-5);
	display: flex;
	flex-direction: column;
	gap: var(--ts-space-3);
}

.ob-gap-card[data-applied="true"] {
	border-color: var(--ts-success-solid);
}

.ob-gap-card__badges {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: var(--ts-space-2);
	flex-wrap: wrap;
}

.ob-gap-card__title {
	margin: 0;
	font-size: var(--ts-text-sm-font-size);
	line-height: var(--ts-text-sm-line-height);
	font-weight: 600;
	color: var(--ts-text-emphasis);
}

.ob-gap-card__body {
	margin: 0;
	font-size: var(--ts-text-sm-font-size);
	line-height: var(--ts-text-sm-line-height);
	color: var(--ts-text-secondary);
	flex: 1;
}

.ob-gap-card__foot {
	display: flex;
	align-items: center;
	padding-block-start: var(--ts-space-2);
}

/* Stage 3: Website section contents */
.ob-site-applied {
	margin-block-start: var(--ts-space-3);
	padding-block: var(--ts-space-2);
	padding-inline: var(--ts-space-3);
	border-radius: var(--ts-radius-lg);
	background: var(--ts-success-surface);
	color: var(--ts-success-surface-text);
	font-size: var(--ts-text-xs-font-size);
	line-height: var(--ts-text-xs-line-height);
	display: flex;
	align-items: center;
	gap: var(--ts-space-2);
}

.ob-site-menu-mini {
	display: grid;
	grid-template-columns: repeat(2, minmax(0, 1fr));
	gap: var(--ts-space-3);
	margin-block-start: var(--ts-space-3);
}

[data-device="mobile"] .ob-site-menu-mini {
	grid-template-columns: 1fr;
}

.ob-mini-dish {
	display: flex;
	align-items: center;
	gap: var(--ts-space-3);
	padding: var(--ts-space-3);
	border-radius: var(--ts-radius-lg);
	background: var(--ts-surface);
	border: 1px solid var(--ts-border-subtle);
}

.ob-mini-dish img {
	inline-size: 52px;
	block-size: 52px;
	border-radius: var(--ts-radius-md);
	object-fit: cover;
	flex: none;
}

.ob-mini-dish__name {
	font-size: var(--ts-text-sm-font-size);
	line-height: var(--ts-text-sm-line-height);
	font-weight: 500;
	color: var(--ts-text-emphasis);
}

.ob-mini-dish__price {
	font-size: var(--ts-text-xs-font-size);
	line-height: var(--ts-text-xs-line-height);
	color: var(--ts-text-secondary);
	font-variant-numeric: tabular-nums;
}

.ob-site-location {
	display: flex;
	flex-direction: column;
	gap: var(--ts-space-1);
	margin-block-start: var(--ts-space-2);
}

.ob-site-location__address {
	margin: 0;
	color: var(--ts-text-emphasis);
	font-weight: 500;
}

.ob-site-location__line {
	margin: 0;
}

/* Stage 5: Published confirmation */
.ob-launch-card {
	max-inline-size: 36rem;
	margin-inline: auto;
}

.ob-launch-card__head {
	display: flex;
	align-items: center;
	gap: var(--ts-space-4);
	margin-block-end: var(--ts-space-4);
}

.ob-launch-card__body {
	margin-block-start: 0;
	margin-block-end: var(--ts-space-5);
	color: var(--ts-text-secondary);
}

/* Touch inputs (D57: 16px on coarse pointers to prevent iOS Safari zoom) */
@media (pointer: coarse) {
	.ob-composer__input {
		font-size: var(--ts-text-md-font-size);
		line-height: var(--ts-text-md-line-height);
	}
}

/* Reduced motion (D36) */
@media (prefers-reduced-motion: reduce) {
	.ob-working-dot {
		animation: none;
	}
}

[data-ts-motion-reduced] .ob-working-dot {
	animation: none;
}

/* Responsive (390 px — zero horizontal overflow) */
@media (max-width: 60rem) {
	.ob-grid-2,
	.ob-grid-3,
	.ob-themes-cols,
	.ob-fallback-grid {
		grid-template-columns: 1fr;
	}
}

@media (max-width: 40rem) {
	.ob-topbar {
		grid-template-columns: auto 1fr auto;
		gap: var(--ts-space-2);
		padding-inline: var(--ts-space-4);
	}
	.ob-brand {
		padding-inline: var(--ts-space-1);
	}
	.ob-main {
		padding-inline: var(--ts-space-4);
		padding-block-start: var(--ts-space-4);
	}
	.ob-price-row {
		grid-template-columns: minmax(0, 6rem) minmax(0, 1fr) minmax(3.5rem, max-content);
		gap: var(--ts-space-2);
	}
	.ob-site-menu-mini {
		grid-template-columns: 1fr;
	}
}
```

### data/onboarding-data.ts

```ts
import type { AgentSlug, Locale } from "@tensquads/ui/schemas";
import type { MenuKind } from "./menus.js";

export type OnboardingStageId = "idea" | "market" | "website" | "menu" | "launch";
export type PriceLevel = "budget" | "mid" | "premium";
export type PriceFilter = "all" | PriceLevel;

export interface OnboardingStageMeta {
	readonly id: OnboardingStageId;
	readonly agent: AgentSlug;
	readonly en: { readonly label: string; readonly title: string };
	readonly ar: { readonly label: string; readonly title: string };
}

export const ONBOARDING_STAGES: readonly OnboardingStageMeta[] = [
	{
		id: "idea",
		agent: "petra",
		en: { label: "Idea", title: "Getting to know your idea" },
		ar: { label: "الفكرة", title: "التعرّف على فكرة مشروعك" },
	},
	{
		id: "market",
		agent: "machu",
		en: { label: "Market", title: "Researching your market" },
		ar: { label: "السوق", title: "دراسة السوق والمنافسين" },
	},
	{
		id: "website",
		agent: "angkor",
		en: { label: "Website", title: "Building your website" },
		ar: { label: "الموقع", title: "بناء موقعك الإلكتروني" },
	},
	{
		id: "menu",
		agent: "alexandria",
		en: { label: "Menu", title: "Interactive menu" },
		ar: { label: "القائمة", title: "القائمة التفاعلية" },
	},
	{
		id: "launch",
		agent: "rio",
		en: { label: "Launch", title: "Ready to launch" },
		ar: { label: "الإطلاق", title: "جاهز للإطلاق" },
	},
];

export const AGENT_ROLES: Partial<Record<AgentSlug, Record<Locale, string>>> = {
	petra: { en: "Lead", ar: "القائدة" },
	machu: { en: "Market researcher", ar: "باحث السوق" },
	angkor: { en: "Website builder", ar: "باني الموقع" },
	alexandria: { en: "Catalog", ar: "القائمة والمنتجات" },
	rio: { en: "Marketing", ar: "التسويق" },
	pisa: { en: "Orders", ar: "الطلبات" },
};

export interface CommonCopy {
	readonly demoData: string;
	readonly brand: string;
	readonly working: string;
	readonly composerIdle: string;
	readonly composerWorking: string;
	readonly composerLabel: string;
	readonly researchPriceLevel: string;
	readonly send: string;
	readonly assignGoal: string;
	readonly goalAssigned: string;
	readonly running: string;
	readonly scheduled: string;
	readonly activeSquad: string;
	readonly openSquad: string;
	readonly viewMenu: string;
	readonly buildWebsite: string;
	readonly startResearch: string;
	readonly viewCompletedResearch: string;
	readonly restartDemo: string;
	readonly backToResearch: string;
	readonly backToWebsite: string;
	readonly publishedTitle: string;
	readonly publishedBody: string;
	readonly statusRunning: string;
	readonly statusPlanning: string;
	readonly statusReady: string;
	readonly statusLoading: string;
	readonly mapResolving: string;
	readonly filterPriceLabel: string;
	readonly noMatchingCompetitors: string;
	readonly clearFilters: string;
	readonly appliedInsightLabel: string;
}

export const COMMON_COPY: Record<Locale, CommonCopy> = {
	en: {
		demoData: "Demo data",
		brand: "tensquads",
		working: "Working on it…",
		composerIdle: "Describe your idea in a sentence",
		composerWorking: "Message Petra without interrupting…",
		composerLabel: "Message Petra",
		researchPriceLevel: "Mid-range",
		send: "Send",
		assignGoal: "Assign goal",
		goalAssigned: "Goal queued for Petra",
		running: "Running",
		scheduled: "Scheduled",
		activeSquad: "Squad activity",
		openSquad: "Open squad panel",
		viewMenu: "Try interactive menu",
		buildWebsite: "Build website with these insights",
		startResearch: "Start market research",
		viewCompletedResearch: "View completed research",
		restartDemo: "Start over",
		backToResearch: "Back to research",
		backToWebsite: "Back to website",
		publishedTitle: "Your store is ready to launch",
		publishedBody:
			"Petra, Machu, Angkor, Alexandria, and Rio finished your demo launch kit. Start over to try another path.",
		statusRunning: "Running",
		statusPlanning: "Planning",
		statusReady: "Ready",
		statusLoading: "Loading",
		mapResolving: "District map and competitor profiles",
		filterPriceLabel: "Price level filter",
		noMatchingCompetitors: "No competitors match the current filters.",
		clearFilters: "Clear filters",
		appliedInsightLabel: "Applied from research",
	},
	ar: {
		demoData: "بيانات تجريبية",
		brand: "بنّاء",
		working: "قيد العمل…",
		composerIdle: "صف فكرة مشروعك في جملة واحدة",
		composerWorking: "أرسل رسالة إلى بترا دون مقاطعة العمل…",
		composerLabel: "راسل بترا",
		researchPriceLevel: "متوسط",
		send: "إرسال",
		assignGoal: "تعيين هدف",
		goalAssigned: "أُضيف الهدف إلى قائمة بترا",
		running: "قيد العمل",
		scheduled: "مجدول",
		activeSquad: "نشاط الفريق",
		openSquad: "فتح لوحة الفريق",
		viewMenu: "جرّب القائمة التفاعلية",
		buildWebsite: "ابنِ الموقع بهذه النتائج",
		startResearch: "ابدأ دراسة السوق",
		viewCompletedResearch: "عرض نتائج البحث المكتملة",
		restartDemo: "ابدأ من جديد",
		backToResearch: "العودة إلى البحث",
		backToWebsite: "العودة إلى الموقع",
		publishedTitle: "متجرك جاهز للإطلاق",
		publishedBody:
			"أكملت بترا وماتشو وأنغكور والإسكندرية وريو حزمة الإطلاق التجريبية. ابدأ من جديد لتجربة مسار آخر.",
		statusRunning: "قيد العمل",
		statusPlanning: "تخطيط",
		statusReady: "جاهز",
		statusLoading: "جاري التحميل",
		mapResolving: "خريطة الحي وملفات المنافسين",
		filterPriceLabel: "تصفية مستوى السعر",
		noMatchingCompetitors: "لا يوجد منافسون يطابقون عوامل التصفية الحالية.",
		clearFilters: "مسح التصفية",
		appliedInsightLabel: "معتمد من البحث",
	},
};

export interface SquadRunningTask {
	readonly id: string;
	readonly agent: AgentSlug;
	readonly state: "running" | "planning";
	readonly en: { readonly title: string; readonly detail: string };
	readonly ar: { readonly title: string; readonly detail: string };
}

export interface SquadScheduledTask {
	readonly id: string;
	readonly enabled: boolean;
	readonly en: { readonly title: string; readonly nextRun: string };
	readonly ar: { readonly title: string; readonly nextRun: string };
}

export const INITIAL_RUNNING_TASKS: readonly SquadRunningTask[] = [
	{
		id: "r1",
		agent: "machu",
		state: "running",
		en: { title: "Scanning district competitors", detail: "Public listings · prices and hours" },
		ar: { title: "مسح المنافسين في الحي", detail: "القوائم العامة · الأسعار وساعات العمل" },
	},
	{
		id: "r2",
		agent: "angkor",
		state: "planning",
		en: { title: "Preparing one-page site draft", detail: "Waiting for gap insights" },
		ar: { title: "تجهيز مسودة الموقع", detail: "بانتظار نتائج الفجوات" },
	},
];

export const INITIAL_SCHEDULED_TASKS: readonly SquadScheduledTask[] = [
	{
		id: "s1",
		enabled: true,
		en: { title: "Competitor price watch", nextRun: "Next run Tue 15 Dec, 09:30" },
		ar: { title: "مراقبة أسعار المنافسين", nextRun: "التشغيل القادم الثلاثاء ١٥ ديسمبر، ٠٩:٣٠" },
	},
	{
		id: "s2",
		enabled: true,
		en: { title: "Weekly market digest", nextRun: "Next run Sun 20 Dec, 08:00" },
		ar: { title: "ملخص السوق الأسبوعي", nextRun: "التشغيل القادم الأحد ٢٠ ديسمبر، ٠٨:٠٠" },
	},
	{
		id: "s3",
		enabled: false,
		en: { title: "Late-night review monitor", nextRun: "Next run Wed 16 Dec, 03:00" },
		ar: { title: "متابعة مراجعات آخر الليل", nextRun: "التشغيل القادم الأربعاء ١٦ ديسمبر، ٠٣:٠٠" },
	},
];

export interface InterviewPathCopy {
	readonly q2: string;
	readonly q2Chips: readonly string[];
	readonly q3: string;
	readonly q3Chips: readonly string[];
	readonly handoff: string;
}

export interface InterviewCopy {
	readonly greeting: string;
	readonly q1: string;
	readonly q1Chips: readonly { readonly path: MenuKind; readonly label: string }[];
	readonly fallbackReply: (userText: string) => string;
	readonly fallbackOptions: readonly {
		readonly path: MenuKind;
		readonly label: string;
		readonly sub: string;
	}[];
	readonly noteAck: string;
	readonly sampleNote: (district: string) => string;
	readonly byPath: Record<MenuKind, InterviewPathCopy>;
}

export const INTERVIEW_COPY: Record<Locale, InterviewCopy> = {
	en: {
		greeting:
			"I'm Petra. Tell me what you want to open and I'll coordinate the squad to research your district, build your site, and set up your menu.",
		q1: "What kind of place are you opening?",
		q1Chips: [
			{ path: "burgers", label: "Late-night smash burgers" },
			{ path: "cafe", label: "Specialty coffee & matcha café" },
			{ path: "cantina", label: "Modern Mexican cantina" },
		],
		fallbackReply: (userText: string) =>
			`I'd love to help with “${userText}”. This interactive demo includes three complete sample menus so you can explore the full flow from market research to tap-to-order checkout. Which of these is closest to what you'd like to preview?`,
		fallbackOptions: [
			{ path: "burgers", label: "Burgers", sub: "Smash burgers, sides & drinks" },
			{ path: "cafe", label: "Café", sub: "Matcha, karak, espresso & cold drinks" },
			{ path: "cantina", label: "Cantina", sub: "Tacos, mole & dietary filters" },
		],
		noteAck: "Noted — I've shared that with the squad without interrupting their work.",
		sampleNote: (district) => `This demo researches ${district} at mid-range prices; with your real store, Machu researches the district and price you choose.`,
		byPath: {
			burgers: {
				q2: "Great choice. Where in the city will it be, and what makes it different?",
				q2Chips: ["Olaya District · open till 3 am"],
				q3: "Last question before Machu scans the district: what price level fits your classic burger?",
				q3Chips: ["Mid-range (SAR 32–36)"],
				handoff:
					"Got it. I've briefed Machu to scan burger spots within 2 km of Olaya District, compare menu prices, and map opening hours. You can watch the findings stream in or keep messaging me here.",
			},
			cafe: {
				q2: "Great choice. Where will your café sit, and what is its daily rhythm?",
				q2Chips: ["Cedar Quarter · open from 6 am"],
				q3: "Last question before Machu scans the district: what price level fits your signature latte or matcha?",
				q3Chips: ["Mid-range (SAR 20–24)"],
				handoff:
					"Got it. I've briefed Machu to scan cafés within 2 km of Cedar Quarter, compare specialty drink prices, and check early-morning opening hours.",
			},
			cantina: {
				q2: "Great choice. Where will your cantina open, and who are you cooking for?",
				q2Chips: ["Palm Promenade · clear Halal & allergen labels"],
				q3: "Last question before Machu scans the district: what price level fits your signature main?",
				q3Chips: ["Mid-range (SAR 44–50)"],
				handoff:
					"Got it. I've briefed Machu to scan cantina and grill spots within 2 km of Palm Promenade, compare dish prices, and review dietary clarity.",
			},
		},
	},
	ar: {
		greeting:
			"أنا بترا. أخبرني بالمشروع الذي تريد إطلاقه، وسأنسّق مع الفريق لدراسة حيك، وبناء موقعك، وتجهيز قائمتك التفاعلية.",
		q1: "ما نوع المشروع الذي تخطط لافتتاحه؟",
		q1Chips: [
			{ path: "burgers", label: "برجر سماش لآخر الليل" },
			{ path: "cafe", label: "مقهى قهوة مختصة وماتشا" },
			{ path: "cantina", label: "مطعم مكسيكي حديث" },
		],
		fallbackReply: (userText: string) =>
			`يسعدني مساعدتك في «${userText}». يضم هذا العرض التفاعلي ثلاث قوائم تجريبية كاملة لتجربة المسار من دراسة السوق حتى إتمام الطلب. أي منها الأقرب لما تود معاينته؟`,
		fallbackOptions: [
			{ path: "burgers", label: "برجر", sub: "برجر سماش وإضافات ومشروبات" },
			{ path: "cafe", label: "مقهى", sub: "ماتشا وكرك وإسبريسو ومشروبات باردة" },
			{ path: "cantina", label: "كانتينا", sub: "تاكو ومولي وفلاتر غذائية وحساسية" },
		],
		noteAck: "وصلت ملاحظتك — شاركتها مع الفريق دون إيقاف العمل الجاري.",
		sampleNote: (district) => `يدرس هذا العرض التجريبي ${district} بأسعار متوسطة؛ أما لمتجرك الحقيقي، فيدرس ماتشو الحي والفئة السعرية اللذين تختارهما.`,
		byPath: {
			burgers: {
				q2: "اختيار موفق. في أي حي سيكون الموقع، وما الذي يميّزه عن غيره؟",
				q2Chips: ["حي العليا · مفتوح حتى ٣ فجراً"],
				q3: "سؤال أخير قبل أن يبدأ ماتشو مسح الحي: ما الفئة السعرية المناسبة للبرجر الكلاسيكي؟",
				q3Chips: ["متوسط (٣٢–٣٦ ر.س)"],
				handoff:
					"تم. أبلغت ماتشو بمسح مطاعم البرجر ضمن نطاق ٢ كم في حي العليا، ومقارنة أسعار القوائم وساعات العمل. يمكنك متابعة النتائج مباشرة أو مراسلتي هنا في أي وقت.",
			},
			cafe: {
				q2: "اختيار موفق. أين سيكون المقهى، وما إيقاع العمل اليومي الذي تستهدفه؟",
				q2Chips: ["حي الأرز · يفتح من ٦ صباحاً"],
				q3: "سؤال أخير قبل أن يبدأ ماتشو مسح الحي: ما الفئة السعرية المناسبة للاتيه أو الماتشا؟",
				q3Chips: ["متوسط (٢٠–٢٤ ر.س)"],
				handoff:
					"تم. أبلغت ماتشو بمسح المقاهي ضمن نطاق ٢ كم في حي الأرز، ومقارنة أسعار المشروبات المختصة وساعات الفتح الصباحية.",
			},
			cantina: {
				q2: "اختيار موفق. أين سيقع المطعم، وما الذي يهم ضيوفك أكثر؟",
				q2Chips: ["ممشى النخيل · بطاقات حلال ومسببات حساسية واضحة"],
				q3: "سؤال أخير قبل أن يبدأ ماتشو مسح الحي: ما الفئة السعرية المناسبة للطبق الرئيسي؟",
				q3Chips: ["متوسط (٤٤–٥٠ ر.س)"],
				handoff:
					"تم. أبلغت ماتشو بمسح المطاعم المكسيكية والمشاوي ضمن نطاق ٢ كم في ممشى النخيل، ومقارنة الأسعار ووضوح البطاقات الغذائية.",
			},
		},
	},
};

export interface CompetitorRecord {
	readonly id: string;
	readonly pin: number;
	readonly x: number;
	readonly y: number;
	readonly distanceKm: number;
	readonly rating: number;
	readonly reviews: number;
	readonly priceLevel: PriceLevel;
	readonly price: number;
	readonly openHour: number;
	readonly closeHour: number;
	readonly openNow: boolean;
	readonly en: {
		readonly name: string;
		readonly priceLabel: string;
		readonly signature: string;
		readonly hours: string;
		readonly praise: string;
		readonly complaint: string;
	};
	readonly ar: {
		readonly name: string;
		readonly priceLabel: string;
		readonly signature: string;
		readonly hours: string;
		readonly praise: string;
		readonly complaint: string;
	};
}

export interface LiveFeedStep {
	readonly id: string;
	readonly count: number;
	readonly en: { readonly text: string; readonly source: string; readonly unit: string };
	readonly ar: { readonly text: string; readonly source: string; readonly unit: string };
}

export interface ReviewTheme {
	readonly id: string;
	readonly count: number;
	readonly en: string;
	readonly ar: string;
}

export type WebsiteSectionId = "hero" | "story" | "menu" | "location";

export interface GapInsight {
	readonly id: string;
	readonly defaultApplied: boolean;
	readonly targetSection: WebsiteSectionId;
	readonly en: {
		readonly badge: string;
		readonly title: string;
		readonly body: string;
		readonly websiteTag: string;
		readonly websiteHighlight: string;
		readonly websiteWhy: string;
	};
	readonly ar: {
		readonly badge: string;
		readonly title: string;
		readonly body: string;
		readonly websiteTag: string;
		readonly websiteHighlight: string;
		readonly websiteWhy: string;
	};
}

export interface WebsiteSectionBase {
	readonly id: WebsiteSectionId;
	readonly tagTone: "discovery" | "info" | "success" | "default";
	readonly en: {
		readonly label: string;
		readonly tag: string;
		readonly headline: string;
		readonly body?: string;
		readonly cta?: string;
		readonly address?: string;
		readonly hours?: string;
		readonly pickup?: string;
		readonly why: string;
	};
	readonly ar: {
		readonly label: string;
		readonly tag: string;
		readonly headline: string;
		readonly body?: string;
		readonly cta?: string;
		readonly address?: string;
		readonly hours?: string;
		readonly pickup?: string;
		readonly why: string;
	};
}

export interface PathDataset {
	readonly id: MenuKind;
	readonly domain: string;
	readonly radiusLabel: Record<Locale, string>;
	readonly districtLabel: Record<Locale, string>;
	readonly yourTargetPrice: number;
	readonly yourTargetRating: number;
	readonly areaAvgPrice: number;
	readonly priceDomain: readonly [number, number];
	readonly priceTicks: readonly number[];
	readonly hoursStart: number;
	readonly hoursEnd: number;
	readonly yourOpenSpan: { readonly start: number; readonly end: number };
	readonly hoursGap: {
		readonly start: number;
		readonly end: number;
		readonly label: Record<Locale, string>;
	};
	readonly competitors: readonly CompetitorRecord[];
	readonly liveSteps: readonly LiveFeedStep[];
	readonly praiseThemes: readonly ReviewTheme[];
	readonly complaintThemes: readonly ReviewTheme[];
	readonly gaps: readonly GapInsight[];
	readonly websiteSections: readonly WebsiteSectionBase[];
	readonly copy: Record<
		Locale,
		{
			readonly brandName: string;
			readonly pageTitle: string;
			readonly pageSubtitle: string;
			readonly liveTitle: string;
			readonly liveSubtitle: string;
			readonly liveFeedTitle: string;
			readonly stats: readonly {
				readonly label: string;
				readonly value: string;
				readonly delta: string;
				readonly tone: "neutral" | "success";
			}[];
			readonly liveStats: readonly {
				readonly label: string;
				readonly target: number;
				readonly delta: string;
				readonly tone: "neutral" | "success";
			}[];
			readonly filterAll: string;
			readonly filterBudget: string;
			readonly filterMid: string;
			readonly filterPremium: string;
			readonly filterOpenNow: string;
			readonly mapTitle: string;
			readonly mapSubtitle: string;
			readonly yourSpot: string;
			readonly tableTitle: string;
			readonly tableCaption: string;
			readonly tableCols: {
				readonly name: string;
				readonly distance: string;
				readonly rating: string;
				readonly price: string;
				readonly hours: string;
			};
			readonly detailSignature: string;
			readonly detailReviews: string;
			readonly detailHours: string;
			readonly detailPraise: string;
			readonly detailComplaint: string;
			readonly priceChartTitle: string;
			readonly priceChartSubtitle: string;
			readonly priceChartLabel: string;
			readonly scatterTitle: string;
			readonly scatterSubtitle: string;
			readonly scatterXLabel: string;
			readonly scatterYLabel: string;
			readonly hoursTitle: string;
			readonly hoursSubtitle: string;
			readonly hoursCaption: string;
			readonly themesTitle: string;
			readonly themesSubtitle: string;
			readonly praiseHeading: string;
			readonly complaintHeading: string;
			readonly gapsTitle: string;
			readonly gapsSubtitle: string;
			readonly useThis: string;
			readonly usedLabel: string;
			readonly websiteBuildingTitle: string;
			readonly websiteBuildingSubtitle: string;
			readonly websiteDoneTitle: string;
			readonly websiteDoneSubtitle: string;
		}
	>;
}

const BURGERS_DATASET: PathDataset = {
	id: "burgers",
	domain: "nightgriddle.sa",
	radiusLabel: { en: "2 km", ar: "٢ كم" },
	districtLabel: { en: "Olaya District", ar: "حي العليا" },
	yourTargetPrice: 34,
	yourTargetRating: 4.65,
	areaAvgPrice: 38,
	priceDomain: [28, 52],
	priceTicks: [30, 35, 40, 45, 50],
	hoursStart: 11,
	hoursEnd: 3,
	yourOpenSpan: { start: 18, end: 3 },
	hoursGap: {
		start: 1,
		end: 3,
		label: { en: "0 open after 01:00", ar: "لا أحد مفتوح بعد ٠١:٠٠" },
	},
	competitors: [
		{
			id: "griddle",
			pin: 1,
			x: 35,
			y: 32,
			distanceKm: 0.4,
			rating: 4.6,
			reviews: 412,
			priceLevel: "mid",
			price: 41,
			openHour: 12,
			closeHour: 1,
			openNow: true,
			en: {
				name: "Griddle & Co.",
				priceLabel: "Mid",
				signature: "Classic Double Smash",
				hours: "12:00 – 01:00",
				praise: "Crispy lacy edges and consistent brioche toast.",
				complaint: "45-minute delivery waits on Thursday nights.",
			},
			ar: {
				name: "غريدل آند كو",
				priceLabel: "متوسط",
				signature: "كلاسيك دبل سماش",
				hours: "١٢:٠٠ – ٠١:٠٠",
				praise: "أطراف مقرمشة وخبز بريوش متقن باستمرار.",
				complaint: "تأخر التوصيل ٤٥ دقيقة في ليالي الخميس.",
			},
		},
		{
			id: "olaya-smash",
			pin: 2,
			x: 64,
			y: 30,
			distanceKm: 0.7,
			rating: 4.4,
			reviews: 288,
			priceLevel: "mid",
			price: 38,
			openHour: 13,
			closeHour: 0.5,
			openNow: true,
			en: {
				name: "Olaya Smash House",
				priceLabel: "Mid",
				signature: "Olaya Smash Stack",
				hours: "13:00 – 00:30",
				praise: "Generous portions and house pickles.",
				complaint: "Closes right as late-night orders peak.",
			},
			ar: {
				name: "بيت سماش العليا",
				priceLabel: "متوسط",
				signature: "سماش ستاك العليا",
				hours: "١٣:٠٠ – ٠٠:٣٠",
				praise: "كميات سخية ومخلل محضّر يومياً.",
				complaint: "يغلق مع بداية ذروة طلبات آخر الليل.",
			},
		},
		{
			id: "stack-bun",
			pin: 3,
			x: 27,
			y: 62,
			distanceKm: 1.1,
			rating: 4.2,
			reviews: 195,
			priceLevel: "budget",
			price: 32,
			openHour: 11.5,
			closeHour: 0,
			openNow: true,
			en: {
				name: "Stack & Bun",
				priceLabel: "Budget",
				signature: "House Single Burger",
				hours: "11:30 – 00:00",
				praise: "Fast counter pickup and approachable prices.",
				complaint: "Thin single patty; fries arrive lukewarm.",
			},
			ar: {
				name: "ستاك آند بن",
				priceLabel: "اقتصادي",
				signature: "برجر هاوس سنجل",
				hours: "١١:٣٠ – ٠٠:٠٠",
				praise: "استلام سريع وأسعار في متناول الجميع.",
				complaint: "شريحة لحم رفيعة وبطاطس تصل فاترة.",
			},
		},
		{
			id: "copper-grill",
			pin: 4,
			x: 74,
			y: 58,
			distanceKm: 1.3,
			rating: 4.7,
			reviews: 164,
			priceLevel: "premium",
			price: 48,
			openHour: 16,
			closeHour: 1,
			openNow: false,
			en: {
				name: "Copper Grill",
				priceLabel: "Premium",
				signature: "Wagyu Brioche Melt",
				hours: "16:00 – 01:00",
				praise: "Standout beef quality and clean packaging.",
				complaint: "SAR 48 without fries feels steep for a weekday.",
			},
			ar: {
				name: "كوبر غريل",
				priceLabel: "فاخر",
				signature: "واغيو بريوش ميلت",
				hours: "١٦:٠٠ – ٠١:٠٠",
				praise: "جودة لحم مميزة وتغليف نظيف.",
				complaint: "٤٨ ر.س بدون بطاطس يعد مرتفعاً لأيام الأسبوع.",
			},
		},
		{
			id: "lane-9",
			pin: 5,
			x: 22,
			y: 28,
			distanceKm: 1.6,
			rating: 3.9,
			reviews: 118,
			priceLevel: "budget",
			price: 33,
			openHour: 12,
			closeHour: 23.5,
			openNow: false,
			en: {
				name: "Lane 9 Burgers",
				priceLabel: "Budget",
				signature: "Crispy Smash",
				hours: "12:00 – 23:30",
				praise: "Good value combos for lunch.",
				complaint: "Buns turn soggy in delivery bags; frequent missing sauces.",
			},
			ar: {
				name: "لين ٩ برجر",
				priceLabel: "اقتصادي",
				signature: "كريسبي سماش",
				hours: "١٢:٠٠ – ٢٣:٣٠",
				praise: "وجبات غداء بقيمة مناسبة.",
				complaint: "الخبز يلين في أكياس التوصيل والصلصات تُنسى كثيراً.",
			},
		},
		{
			id: "cedar-patty",
			pin: 6,
			x: 56,
			y: 74,
			distanceKm: 1.9,
			rating: 4.5,
			reviews: 63,
			priceLevel: "mid",
			price: 39,
			openHour: 13,
			closeHour: 0.5,
			openNow: true,
			en: {
				name: "Cedar Patty",
				priceLabel: "Mid",
				signature: "Truffle Swiss Melt",
				hours: "13:00 – 00:30",
				praise: "Strong truffle sauce and neat dine-in seating.",
				complaint: "Slow prep times after 22:00.",
			},
			ar: {
				name: "سيدار باتي",
				priceLabel: "متوسط",
				signature: "ترافل سويس ميلت",
				hours: "١٣:٠٠ – ٠٠:٣٠",
				praise: "صلصة ترافل غنية وجلسات داخلية مرتبة.",
				complaint: "بطء التحضير بعد العاشرة مساءً.",
			},
		},
	],
	liveSteps: [
		{
			id: "s1",
			count: 6,
			en: { text: "Mapped 6 burger spots within 2 km of Olaya District", source: "Maps", unit: "places" },
			ar: { text: "رصد ٦ مطاعم برجر ضمن نطاق ٢ كم في حي العليا", source: "الخرائط", unit: "مطاعم" },
		},
		{
			id: "s2",
			count: 1240,
			en: {
				text: "Reading 1,240 customer reviews and grouping themes",
				source: "Reviews & delivery apps",
				unit: "reviews",
			},
			ar: {
				text: "قراءة ١٬٢٤٠ مراجعة عملاء وتصنيف المواضيع المتكررة",
				source: "المراجعات وتطبيقات التوصيل",
				unit: "مراجعة",
			},
		},
		{
			id: "s3",
			count: 54,
			en: {
				text: "Comparing 54 comparable menu items and add-on prices",
				source: "Delivery apps",
				unit: "items",
			},
			ar: { text: "مقارنة ٥٤ صنفاً مشابهاً وأسعار الإضافات", source: "تطبيقات التوصيل", unit: "صنفاً" },
		},
		{
			id: "s4",
			count: 16,
			en: {
				text: "Checking daily opening hours and late-night coverage",
				source: "Maps & social posts",
				unit: "hours/day",
			},
			ar: {
				text: "التحقق من ساعات العمل اليومية وتغطية آخر الليل",
				source: "الخرائط والمنشورات",
				unit: "ساعة يومياً",
			},
		},
	],
	praiseThemes: [
		{ id: "p1", count: 312, en: "“Crispy seared edges on the patty”", ar: "«أطراف مقرمشة ومتماسكة لشريحة اللحم»" },
		{ id: "p2", count: 224, en: "“Soft brioche bun that holds up”", ar: "«خبز بريوش طري يحافظ على قوامه»" },
		{ id: "p3", count: 168, en: "“Fast counter pickup under 10 minutes”", ar: "«استلام سريع من الكاونتر في أقل من ١٠ دقائق»" },
	],
	complaintThemes: [
		{
			id: "c1",
			count: 148,
			en: "“45+ min delivery waits on weekends”",
			ar: "«انتظار التوصيل أكثر من ٤٥ دقيقة في عطلة الأسبوع»",
		},
		{ id: "c2", count: 119, en: "“Soggy buns by the time it arrives”", ar: "«الخبز يلين قبل وصول الطلب»" },
		{ id: "c3", count: 94, en: "“Closed when late-night cravings hit”", ar: "«المطاعم مغلقة عند طلبات آخر الليل»" },
	],
	gaps: [
		{
			id: "gap-late",
			defaultApplied: true,
			targetSection: "hero",
			en: {
				badge: "Hours gap",
				title: "No late-night smash burgers within 2 km",
				body: "Every competitor in Olaya District closes by 01:00. Opening till 03:00 captures the entire post-midnight delivery and pickup window.",
				websiteTag: "Open till 3 am — no one else is",
				websiteHighlight: "Open daily until 03:00 while every nearby burger spot closes by 01:00.",
				websiteWhy:
					"Machu's hours grid found 0 of 6 Olaya District competitors open after 01:00. Leading with late-night hours answers the #1 unmet craving immediately.",
			},
			ar: {
				badge: "فجوة الساعات",
				title: "لا يوجد برجر سماش لآخر الليل ضمن ٢ كم",
				body: "جميع المنافسين في حي العليا يغلقون بحلول ٠١:٠٠. العمل حتى ٠٣:٠٠ يمنحك كامل طلبات ما بعد منتصف الليل.",
				websiteTag: "مفتوح حتى ٣ فجراً — بلا منافس",
				websiteHighlight: "مفتوح يومياً حتى ٠٣:٠٠ بينما يغلق جميع المنافسين في الحي بحلول ٠١:٠٠.",
				websiteWhy:
					"أظهر جدول الساعات لدى ماتشو أن ٠ من ٦ منافسين في حي العليا يفتحون بعد ٠١:٠٠. البدء بساعات آخر الليل يغطي أكبر فجوة في الحي.",
			},
		},
		{
			id: "gap-price",
			defaultApplied: true,
			targetSection: "menu",
			en: {
				badge: "Pricing",
				title: "Average classic burger SAR 38; yours can sit at SAR 34",
				body: "Positioning your Classic Smash at SAR 34 undercuts the area average by 11% while staying above budget single-patty chains.",
				websiteTag: "Priced under the area average",
				websiteHighlight: "Classic Smash at SAR 34 — 11% below the SAR 38 district average.",
				websiteWhy:
					"Area average for a classic burger is SAR 38 (range SAR 32–48). Highlighting Classic Smash at SAR 34 shows clear value before guests tap into the full menu.",
			},
			ar: {
				badge: "التسعير",
				title: "متوسط البرجر ٣٨ ر.س؛ يمكنك التسعير عند ٣٤ ر.س",
				body: "تسعير كلاسيك سماش عند ٣٤ ر.س يضعك أقل من متوسط الحي بنسبة ١١٪ مع الحفاظ على هامش ربحي جيد.",
				websiteTag: "أقل من متوسط أسعار الحي",
				websiteHighlight: "كلاسيك سماش بسعر ٣٤ ر.س — أقل بنسبة ١١٪ من متوسط الحي البالغ ٣٨ ر.س.",
				websiteWhy:
					"متوسط البرجر الكلاسيكي في الحي ٣٨ ر.س. إبراز كلاسيك سماش بسعر ٣٤ ر.س يوضح القيمة مباشرة قبل فتح القائمة الكاملة.",
			},
		},
		{
			id: "gap-speed",
			defaultApplied: false,
			targetSection: "story",
			en: {
				badge: "Operations",
				title: "Complaints about slow delivery at 3 of 6 places",
				body: "148 reviews cite 45+ minute waits and soggy buns. Vented packaging and an 18-minute prep promise stand out immediately.",
				websiteTag: "18-minute prep & vented packaging",
				websiteHighlight: "18-minute prep promise and steam-vented cartons to end 45-minute soggy deliveries.",
				websiteWhy:
					"148 reviews flagged 45+ minute waits and 119 cited soggy buns. Promising 18-minute prep in vented cartons directly answers both complaints.",
			},
			ar: {
				badge: "التشغيل",
				title: "شكاوى من بطء التوصيل لدى ٣ من ٦ منافسين",
				body: "١٤٨ مراجعة تذكر انتظاراً يتجاوز ٤٥ دقيقة. التغليف المهوى والتحضير خلال ١٨ دقيقة يميّزانك فوراً.",
				websiteTag: "تحضير خلال ١٨ دقيقة وتغليف مهوّى",
				websiteHighlight: "وعد تحضير خلال ١٨ دقيقة وعلب مهوّاة لمعالجة شكاوى التأخر والخبز اللين.",
				websiteWhy:
					"ذكرت ١٤٨ مراجعة تأخر التوصيل لأكثر من ٤٥ دقيقة و١١٩ مراجعة شكت من ليونة الخبز. إبراز التحضير خلال ١٨ دقيقة يعالج الشكويين مباشرة.",
			},
		},
	],
	websiteSections: [
		{
			id: "hero",
			tagTone: "discovery",
			en: {
				label: "Hero & late-night promise",
				tag: "Olaya District · Smash burgers",
				headline: "Crisp smash burgers in Olaya District, hot until 3 am",
				body: "Double-seared beef on toasted brioche, made to order from evening through late night. Classic Smash at SAR 34.",
				cta: "Order from interactive menu",
				why: "Positions Night Griddle clearly for Olaya District diners with a direct path to the tap-only menu.",
			},
			ar: {
				label: "الواجهة ووعد آخر الليل",
				tag: "حي العليا · برجر سماش",
				headline: "برجر سماش مقرمش في حي العليا، ساخن حتى ٣ فجراً",
				body: "شريحتا لحم محمّرتان على خبز بريوش محمّص، تُحضّر عند الطلب من المساء حتى آخر الليل. كلاسيك سماش بسعر ٣٤ ر.س.",
				cta: "اطلب من القائمة التفاعلية",
				why: "يقدّم نايت غريدل بوضوح لضيوف حي العليا مع مسار مباشر إلى القائمة التفاعلية.",
			},
		},
		{
			id: "story",
			tagTone: "info",
			en: {
				label: "Our craft & packaging",
				tag: "Fixes soggy-bun complaints",
				headline: "Built for the ride home, not just the counter",
				body: "We sear two 90 g patties to a lacy edge, rest them for 20 seconds, and pack every order in steam-vented cartons so the brioche stays crisp across Olaya District.",
				why: "119 customer reviews complained about soggy buns in delivery bags. This block highlights toasted brioche and crisp edges.",
			},
			ar: {
				label: "التحضير والتغليف",
				tag: "يعالج شكوى الخبز اللين",
				headline: "مصمم ليصل مقرمشاً حتى باب بيتك",
				body: "نحمّر شريحتين بوزن ٩٠ جم حتى تتماسك الأطراف، ونغلّف كل طلب في علب بفتحات بخار تحافظ على قوام البريوش في حي العليا.",
				why: "ذكرت ١١٩ مراجعة أن الخبز يلين أثناء التوصيل. يوضح هذا القسم طريقة التحضير والتغليف المهوّى.",
			},
		},
		{
			id: "menu",
			tagTone: "success",
			en: {
				label: "Menu preview",
				tag: "Focused burger lineup",
				headline: "Four focused burgers, made to order",
				why: "Shows the four signature burgers upfront so guests see transparent SAR pricing before customising.",
			},
			ar: {
				label: "معاينة القائمة",
				tag: "تشكيلة برجر مركّزة",
				headline: "أربع وصفات برجر مركّزة، تُحضّر عند الطلب",
				why: "يعرض أبرز أربع وصفات برجر مع أسعار واضحة بالريال قبل فتح التخصيص.",
			},
		},
		{
			id: "location",
			tagTone: "default",
			en: {
				label: "Location & hours",
				tag: "Olaya District · 18:00 – 03:00 daily",
				headline: "Visit or pick up in Olaya District",
				address: "Parkway & Cedar Rd corner, Olaya District",
				hours: "Daily · 18:00 – 03:00",
				pickup: "Counter pickup in 12 min · local delivery in 22 min",
				why: "Shows clear evening-to-late-night hours and a 12-minute counter pickup promise for neighborhood guests.",
			},
			ar: {
				label: "الموقع وساعات العمل",
				tag: "حي العليا · ١٨:٠٠ – ٠٣:٠٠ يومياً",
				headline: "زُرنا أو استلم طلبك في حي العليا",
				address: "تقاطع باركواي وشارع الأرز، حي العليا",
				hours: "يومياً · ١٨:٠٠ – ٠٣:٠٠",
				pickup: "استلام من الفرع خلال ١٢ دقيقة · توصيل داخل الحي خلال ٢٢ دقيقة",
				why: "يبرز ساعات المساء وآخر الليل بوضوح مع وعد الاستلام خلال ١٢ دقيقة لسكان الحي.",
			},
		},
	],
	copy: {
		en: {
			brandName: "Night Griddle",
			pageTitle: "Olaya District burger market research",
			pageSubtitle: "Conducted by Machu · 2 km radius around Olaya District",
			liveTitle: "Researching Olaya District burger market",
			liveSubtitle: "Machu is scanning maps, delivery apps, social posts and public reviews",
			liveFeedTitle: "Live research activity",
			stats: [
				{ label: "Competitors mapped", value: "6", delta: "Within 2 km", tone: "neutral" },
				{ label: "Reviews analysed", value: "1,240", delta: "Maps & delivery apps", tone: "neutral" },
				{ label: "Avg classic burger", value: "SAR 38", delta: "Your target SAR 34", tone: "success" },
				{ label: "Late-night gap", value: "After 01:00", delta: "0 of 6 open", tone: "success" },
			],
			liveStats: [
				{ label: "Competitors found", target: 6, delta: "Maps · Olaya District 2 km", tone: "neutral" },
				{ label: "Reviews read", target: 1240, delta: "Streaming live", tone: "success" },
				{ label: "Menu items compared", target: 54, delta: "Delivery apps", tone: "neutral" },
				{ label: "Hours windows checked", target: 96, delta: "Detecting gaps…", tone: "neutral" },
			],
			filterAll: "All prices",
			filterBudget: "Budget",
			filterMid: "Mid",
			filterPremium: "Premium",
			filterOpenNow: "Open now",
			mapTitle: "Who the competitors are",
			mapSubtitle: "Select a pin or row to inspect a competitor",
			yourSpot: "Your spot",
			tableTitle: "Competitors",
			tableCaption: "District burger competitors",
			tableCols: { name: "Competitor", distance: "Distance", rating: "Rating", price: "Classic", hours: "Hours" },
			detailSignature: "Signature item",
			detailReviews: "Reviews",
			detailHours: "Hours",
			detailPraise: "Customers praise",
			detailComplaint: "Common complaint",
			priceChartTitle: "Comparable classic burger price",
			priceChartSubtitle: "SAR per house burger · your SAR 34 plan compared with nearby competitors",
			priceChartLabel: "Comparable classic burger prices in SAR",
			scatterTitle: "Price vs rating",
			scatterSubtitle: "Positioning across nearby competitors · solid dot marks your planned spot",
			scatterXLabel: "Classic burger price (SAR)",
			scatterYLabel: "Rating",
			hoursTitle: "When they are open",
			hoursSubtitle: "Hourly coverage from 11:00 to 03:00 · highlighted window has zero local competitors",
			hoursCaption: "Competitor opening hours in Olaya District",
			themesTitle: "What customers say",
			themesSubtitle: "Most repeated themes across 1,240 public reviews",
			praiseHeading: "Top praise",
			complaintHeading: "Top complaints",
			gapsTitle: "The gaps you can own",
			gapsSubtitle: "Pick the insights Angkor should carry straight into your website",
			useThis: "Use this",
			usedLabel: "Applied to website",
			websiteBuildingTitle: "Building your website",
			websiteBuildingSubtitle: "Angkor is assembling your one-page site from Machu's Olaya District research",
			websiteDoneTitle: "Your website is ready",
			websiteDoneSubtitle: "Click any section to inspect why Angkor built it that way",
		},
		ar: {
			brandName: "نايت غريدل",
			pageTitle: "دراسة سوق البرجر في حي العليا",
			pageSubtitle: "أعدّها ماتشو · نطاق ٢ كم حول حي العليا",
			liveTitle: "جاري دراسة سوق البرجر في حي العليا",
			liveSubtitle: "يفحص ماتشو الخرائط وتطبيقات التوصيل ومنشورات الشبكات والمراجعات",
			liveFeedTitle: "نشاط البحث المباشر",
			stats: [
				{ label: "المنافسون المرصودون", value: "٦", delta: "ضمن ٢ كم", tone: "neutral" },
				{ label: "المراجعات المحلّلة", value: "١٬٢٤٠", delta: "خرائط وتوصيل", tone: "neutral" },
				{ label: "متوسط البرجر الكلاسيكي", value: "٣٨ ر.س", delta: "سعرك المقترح ٣٤ ر.س", tone: "success" },
				{ label: "فجوة آخر الليل", value: "بعد ٠١:٠٠", delta: "٠ من ٦ مفتوح", tone: "success" },
			],
			liveStats: [
				{ label: "المنافسون المرصودون", target: 6, delta: "الخرائط · حي العليا ٢ كم", tone: "neutral" },
				{ label: "المراجعات المقروءة", target: 1240, delta: "تحديث مباشر", tone: "success" },
				{ label: "الأصناف المقارنة", target: 54, delta: "تطبيقات التوصيل", tone: "neutral" },
				{ label: "فترات الساعات المفحوصة", target: 96, delta: "رصد الفجوات…", tone: "neutral" },
			],
			filterAll: "كل الأسعار",
			filterBudget: "اقتصادي",
			filterMid: "متوسط",
			filterPremium: "فاخر",
			filterOpenNow: "مفتوح الآن",
			mapTitle: "من هم المنافسون",
			mapSubtitle: "اختر دبوساً أو صفاً لعرض تفاصيل المنافس",
			yourSpot: "موقعك المقترح",
			tableTitle: "المنافسون",
			tableCaption: "منافسو البرجر في الحي",
			tableCols: { name: "المنافس", distance: "المسافة", rating: "التقييم", price: "الكلاسيك", hours: "الساعات" },
			detailSignature: "الصنف الأشهر",
			detailReviews: "المراجعات",
			detailHours: "ساعات العمل",
			detailPraise: "ما يمدحه العملاء",
			detailComplaint: "أبرز شكوى",
			priceChartTitle: "مقارنة سعر البرجر الكلاسيكي",
			priceChartSubtitle: "بالريال السعودي · خطتك عند ٣٤ ر.س مقارنة بالمنافسين القريبين",
			priceChartLabel: "مقارنة أسعار البرجر الكلاسيكي بالريال السعودي",
			scatterTitle: "السعر مقابل التقييم",
			scatterSubtitle: "توزيع المنافسين القريبين · النقطة الداكنة تمثل موقعك المستهدف",
			scatterXLabel: "سعر البرجر الكلاسيكي (ر.س)",
			scatterYLabel: "التقييم",
			hoursTitle: "ساعات عمل المنافسين",
			hoursSubtitle: "التغطية بالساعة من ١١:٠٠ حتى ٠٣:٠٠ · الفجوة المظللة بلا منافسين",
			hoursCaption: "ساعات عمل المنافسين في حي العليا",
			themesTitle: "ماذا يقول العملاء",
			themesSubtitle: "أكثر المواضيع تكراراً في ١٬٢٤٠ مراجعة عامة",
			praiseHeading: "أبرز الإشادات",
			complaintHeading: "أبرز الشكاوى",
			gapsTitle: "الفجوات التي يمكنك استثمارها",
			gapsSubtitle: "اختر النتائج التي يبني عليها أنغكور موقعك مباشرة",
			useThis: "اعتماد هذه الميزة",
			usedLabel: "معتمدة في الموقع",
			websiteBuildingTitle: "بناء موقعك الإلكتروني",
			websiteBuildingSubtitle: "يقوم أنغكور ببناء صفحة موقعك اعتماداً على نتائج بحث ماتشو في حي العليا",
			websiteDoneTitle: "موقعك الإلكتروني جاهز",
			websiteDoneSubtitle: "اضغط على أي قسم لمعرفة سبب بنائه بهذا الشكل",
		},
	},
};

const CAFE_DATASET: PathDataset = {
	id: "cafe",
	domain: "dunesroastery.sa",
	radiusLabel: { en: "2 km", ar: "٢ كم" },
	districtLabel: { en: "Cedar Quarter", ar: "حي الأرز" },
	yourTargetPrice: 22,
	yourTargetRating: 4.7,
	areaAvgPrice: 26,
	priceDomain: [16, 34],
	priceTicks: [18, 22, 26, 30, 34],
	hoursStart: 6,
	hoursEnd: 22,
	yourOpenSpan: { start: 6, end: 22 },
	hoursGap: {
		start: 6,
		end: 8,
		label: { en: "0 open before 08:00", ar: "لا أحد مفتوح قبل ٠٨:٠٠" },
	},
	competitors: [
		{
			id: "roast-loom",
			pin: 1,
			x: 34,
			y: 34,
			distanceKm: 0.3,
			rating: 4.6,
			reviews: 318,
			priceLevel: "mid",
			price: 26,
			openHour: 8,
			closeHour: 22,
			openNow: true,
			en: {
				name: "Roast & Loom",
				priceLabel: "Mid",
				signature: "Iced Oat Matcha",
				hours: "08:00 – 22:00",
				praise: "Smooth ceremonial matcha and calm seating.",
				complaint: "Opens too late for the 7 am office rush.",
			},
			ar: {
				name: "روست آند لوم",
				priceLabel: "متوسط",
				signature: "ماتشا مثلجة بالشوفان",
				hours: "٠٨:٠٠ – ٢٢:٠٠",
				praise: "ماتشا ناعمة وجلسات هادئة للعمل.",
				complaint: "يفتح متأخراً عن ذروة السابعة صباحاً.",
			},
		},
		{
			id: "amber-pour",
			pin: 2,
			x: 66,
			y: 32,
			distanceKm: 0.6,
			rating: 4.5,
			reviews: 242,
			priceLevel: "premium",
			price: 31,
			openHour: 9,
			closeHour: 22,
			openNow: true,
			en: {
				name: "Amber Pour",
				priceLabel: "Premium",
				signature: "Single-Origin Cortado",
				hours: "09:00 – 22:00",
				praise: "Balanced espresso dial-in and bright pastries.",
				complaint: "Oat milk surcharge adds SAR 5 on every cup.",
			},
			ar: {
				name: "أمبر بور",
				priceLabel: "فاخر",
				signature: "كورتادو أحادي المصدر",
				hours: "٠٩:٠٠ – ٢٢:٠٠",
				praise: "إسبريسو متوازن ومخبوزات طازجة.",
				complaint: "رسوم حليب الشوفان تضيف ٥ ر.س لكل كوب.",
			},
		},
		{
			id: "quiet-kettle",
			pin: 3,
			x: 28,
			y: 66,
			distanceKm: 0.9,
			rating: 4.2,
			reviews: 174,
			priceLevel: "budget",
			price: 19,
			openHour: 8,
			closeHour: 21,
			openNow: true,
			en: {
				name: "Quiet Kettle",
				priceLabel: "Budget",
				signature: "Cardamom Karak",
				hours: "08:00 – 21:00",
				praise: "Warm karak tea at everyday prices.",
				complaint: "No decaf or low-sweetness options.",
			},
			ar: {
				name: "الغلاية الهادئة",
				priceLabel: "اقتصادي",
				signature: "كرك بالهيل",
				hours: "٠٨:٠٠ – ٢١:٠٠",
				praise: "شاي كرك دافئ بأسعار يومية مناسبة.",
				complaint: "لا تتوفر خيارات بدون كافيين أو بسكر خفيف.",
			},
		},
		{
			id: "cedar-matcha",
			pin: 4,
			x: 74,
			y: 62,
			distanceKm: 1.2,
			rating: 4.7,
			reviews: 126,
			priceLevel: "premium",
			price: 32,
			openHour: 10,
			closeHour: 22,
			openNow: false,
			en: {
				name: "Cedar Matcha Bar",
				priceLabel: "Premium",
				signature: "Whisked Uji Matcha",
				hours: "10:00 – 22:00",
				praise: "Vibrant matcha colour and neat cups.",
				complaint: "15-minute morning queues with only one whisk station.",
			},
			ar: {
				name: "بار ماتشا الأرز",
				priceLabel: "فاخر",
				signature: "ماتشا أوجي مخفوقة",
				hours: "١٠:٠٠ – ٢٢:٠٠",
				praise: "لون ماتشا غني وأكواب أنيقة.",
				complaint: "طوابير ١٥ دقيقة صباحاً بسبب محطة تحضير واحدة.",
			},
		},
		{
			id: "dawn-cup",
			pin: 5,
			x: 24,
			y: 26,
			distanceKm: 1.5,
			rating: 4.0,
			reviews: 78,
			priceLevel: "budget",
			price: 20,
			openHour: 8.5,
			closeHour: 20,
			openNow: false,
			en: {
				name: "Dawn Cup",
				priceLabel: "Budget",
				signature: "Classic Iced Latte",
				hours: "08:30 – 20:00",
				praise: "Quick walk-up window.",
				complaint: "Overly sweet syrups and inconsistent ice levels.",
			},
			ar: {
				name: "كوب الفجر",
				priceLabel: "اقتصادي",
				signature: "لاتيه مثلج كلاسيكي",
				hours: "٠٨:٣٠ – ٢٠:٠٠",
				praise: "نافذة استلام سريعة.",
				complaint: "نكهات حلوة أكثر من اللازم وكمية ثلج غير ثابتة.",
			},
		},
		{
			id: "stone-steam",
			pin: 6,
			x: 58,
			y: 74,
			distanceKm: 1.8,
			rating: 4.4,
			reviews: 42,
			priceLevel: "mid",
			price: 25,
			openHour: 9,
			closeHour: 22,
			openNow: true,
			en: {
				name: "Stone & Steam",
				priceLabel: "Mid",
				signature: "Honey Oat Latte",
				hours: "09:00 – 22:00",
				praise: "Friendly baristas and reliable Wi-Fi.",
				complaint: "Limited cold tea selection in summer.",
			},
			ar: {
				name: "ستون آند ستيم",
				priceLabel: "متوسط",
				signature: "لاتيه العسل والشوفان",
				hours: "٠٩:٠٠ – ٢٢:٠٠",
				praise: "فريق ودود وإنترنت مستقر للعمل.",
				complaint: "خيارات محدودة من الشاي البارد صيفاً.",
			},
		},
	],
	liveSteps: [
		{
			id: "s1",
			count: 6,
			en: { text: "Mapped 6 specialty cafés within 2 km of Cedar Quarter", source: "Maps", unit: "places" },
			ar: { text: "رصد ٦ مقاهٍ مختصة ضمن نطاق ٢ كم في حي الأرز", source: "الخرائط", unit: "مقاهٍ" },
		},
		{
			id: "s2",
			count: 980,
			en: { text: "Reading 980 guest reviews and grouping taste notes", source: "Reviews & delivery apps", unit: "reviews" },
			ar: { text: "قراءة ٩٨٠ مراجعة وتصنيف ملاحظات الذوق والخدمة", source: "المراجعات وتطبيقات التوصيل", unit: "مراجعة" },
		},
		{
			id: "s3",
			count: 42,
			en: { text: "Comparing 42 coffee, matcha and karak drink prices", source: "Delivery apps", unit: "items" },
			ar: { text: "مقارنة ٤٢ مشروباً من القهوة والماتشا والكرك", source: "تطبيقات التوصيل", unit: "مشروباً" },
		},
		{
			id: "s4",
			count: 16,
			en: { text: "Checking morning opening hours from 06:00 onward", source: "Maps & social posts", unit: "hours/day" },
			ar: { text: "التحقق من ساعات الفتح الصباحية بدءاً من ٠٦:٠٠", source: "الخرائط والمنشورات", unit: "ساعة يومياً" },
		},
	],
	praiseThemes: [
		{ id: "p1", count: 246, en: "“Smooth matcha without bitterness”", ar: "«ماتشا ناعمة بلا مرارة»" },
		{ id: "p2", count: 184, en: "“Exact sweetness and milk customisation”", ar: "«تخصيص دقيق للحلاوة ونوع الحليب»" },
		{ id: "p3", count: 132, en: "“Ready at the pickup shelf in 4 minutes”", ar: "«جاهز على رف الاستلام خلال ٤ دقائق»" },
	],
	complaintThemes: [
		{ id: "c1", count: 138, en: "“Nothing opens before 8 am for commuters”", ar: "«لا يوجد مقهى يفتح قبل الثامنة صباحاً»" },
		{ id: "c2", count: 96, en: "“Steep extra charges for oat milk”", ar: "«رسوم إضافية مرتفعة لحليب الشوفان»" },
		{ id: "c3", count: 74, en: "“Slow morning queues before 9 am”", ar: "«طوابير صباحية بطيئة قبل التاسعة»" },
	],
	gaps: [
		{
			id: "gap-early",
			defaultApplied: true,
			targetSection: "hero",
			en: {
				badge: "Hours gap",
				title: "Zero cafés open between 06:00 and 08:00",
				body: "Every nearby café in Cedar Quarter opens at 08:00 or later. Opening at 06:00 wins the entire commuter coffee and karak window.",
				websiteTag: "Open from 6 am — first cup in the quarter",
				websiteHighlight: "Serving from 06:00 daily while every nearby café opens at 08:00 or later.",
				websiteWhy:
					"Machu's hours grid found 0 of 6 Cedar Quarter cafés open before 08:00. Leading with 06:00 opening directly serves early commuters.",
			},
			ar: {
				badge: "فجوة الساعات",
				title: "لا يوجد مقهى مفتوح بين ٠٦:٠٠ و٠٨:٠٠",
				body: "جميع المقاهي القريبة في حي الأرز تفتح الساعة ٠٨:٠٠ أو بعدها. الفتح عند ٠٦:٠٠ يمنحك كامل ذروة الصباح.",
				websiteTag: "نفتح من ٦ صباحاً — أول كوب في الحي",
				websiteHighlight: "نستقبلك من ٠٦:٠٠ يومياً بينما تفتح بقية مقاهي الحي عند ٠٨:٠٠ أو بعدها.",
				websiteWhy:
					"أظهر جدول الساعات لدى ماتشو أن ٠ من ٦ مقاهٍ في حي الأرز تفتح قبل ٠٨:٠٠. البدء بساعة الفتح المبكرة يخدم موظفي الصباح فوراً.",
			},
		},
		{
			id: "gap-price",
			defaultApplied: true,
			targetSection: "menu",
			en: {
				badge: "Pricing",
				title: "Area latte average SAR 26; your menu starts at SAR 16",
				body: "Clear SAR 22 signature drinks with honest milk and sweetness options sit 15% under the Cedar Quarter average.",
				websiteTag: "Honest pricing under the quarter average",
				websiteHighlight: "Signature drinks around SAR 22 — 15% below the SAR 26 district average.",
				websiteWhy:
					"The average specialty drink in Cedar Quarter is SAR 26. Showing transparent prices and milk choices builds trust before ordering.",
			},
			ar: {
				badge: "التسعير",
				title: "متوسط اللاتيه ٢٦ ر.س؛ وقائمتك تبدأ من ١٦ ر.س",
				body: "مشروبات مميزة بمتوسط ٢٢ ر.س مع خيارات واضحة للحليب والحلاوة أقل بنسبة ١٥٪ من متوسط حي الأرز.",
				websiteTag: "تسعير واضح أقل من متوسط الحي",
				websiteHighlight: "مشروبات مميزة حول ٢٢ ر.س — أقل بنسبة ١٥٪ من متوسط الحي البالغ ٢٦ ر.س.",
				websiteWhy:
					"متوسط المشروب المختص في حي الأرز ٢٦ ر.س. عرض الأسعار وخيارات الحليب بشفافية يشجّع على الطلب السريع.",
			},
		},
		{
			id: "gap-custom",
			defaultApplied: false,
			targetSection: "story",
			en: {
				badge: "Experience",
				title: "Guests want sweetness, milk and caffeine control",
				body: "96 reviews mention steep milk surcharges and overly sweet drinks. Tap-to-pick sweetness and caffeine controls make every cup predictable.",
				websiteTag: "Dialed sweetness, milk & caffeine",
				websiteHighlight: "Every drink lets guests pick temperature, milk, sweetness, and caffeine with no surprise fees.",
				websiteWhy:
					"96 guest reviews complained about overly sweet syrups and hidden milk fees. Putting customisation front and centre answers both.",
			},
			ar: {
				badge: "التجربة",
				title: "الضيوف يريدون تحكماً بالحلاوة والحليب والكافيين",
				body: "تذكر ٩٦ مراجعة رسوماً مرتفعة للحليب وحلاوة زائدة. اختيار درجة الحلاوة والكافيين بلمسة واحدة يضمن كوباً متقناً كل مرة.",
				websiteTag: "تحكم دقيق بالحلاوة والحليب والكافيين",
				websiteHighlight: "كل مشروب يتيح اختيار الحرارة والحليب والحلاوة والكافيين بوضوح دون رسوم مفاجئة.",
				websiteWhy:
					"اشتكت ٩٦ مراجعة من الحلاوة الزائدة ورسوم الحليب. إبراز التخصيص الدقيق يعالج هاتين النقطتين مباشرة.",
			},
		},
	],
	websiteSections: [
		{
			id: "hero",
			tagTone: "discovery",
			en: {
				label: "Hero & morning promise",
				tag: "Cedar Quarter · Specialty café",
				headline: "Small-batch coffee, matcha and karak from 6 am",
				body: "Whisked matcha, cardamom karak, and balanced espresso poured fast for Cedar Quarter mornings.",
				cta: "Order from interactive menu",
				why: "Introduces Dunes Roastery with its signature drinks and a direct button into the tap-only kiosk.",
			},
			ar: {
				label: "الواجهة ووعد الصباح",
				tag: "حي الأرز · مقهى مختص",
				headline: "قهوة مختصة وماتشا وكرك من ٦ صباحاً",
				body: "ماتشا مخفوقة وكرك بالهيل وإسبريسو متوازن يُحضّر بسرعة لصباح حي الأرز.",
				cta: "اطلب من القائمة التفاعلية",
				why: "يعرّف بمحمصة الكثبان ومشروباتها المميزة مع زر مباشر إلى القائمة التفاعلية.",
			},
		},
		{
			id: "story",
			tagTone: "info",
			en: {
				label: "Craft & customisation",
				tag: "4-minute pickup shelf",
				headline: "Poured to your exact sweetness and milk",
				body: "Dual espresso and matcha bars keep morning orders moving in under four minutes without rushing the cup.",
				why: "Addresses the morning queue complaints found in Cedar Quarter reviews.",
			},
			ar: {
				label: "الحرفية والتخصيص",
				tag: "رف استلام خلال ٤ دقائق",
				headline: "يُحضّر بدرجة الحلاوة ونوع الحليب الذي تفضّله",
				body: "محطتان منفصلتان للإسبريسو والماتشا تحافظان على سرعة التحضير خلال أربع دقائق دون التنازل عن الجودة.",
				why: "يعالج شكاوى الطوابير الصباحية التي رصدها البحث في حي الأرز.",
			},
		},
		{
			id: "menu",
			tagTone: "success",
			en: {
				label: "Drink preview",
				tag: "Five focused drinks",
				headline: "Matcha, karak, espresso and iced tea",
				why: "Shows the core five drinks with clear SAR pricing before guests customise milk, ice, or sweetness.",
			},
			ar: {
				label: "معاينة المشروبات",
				tag: "خمسة مشروبات مركّزة",
				headline: "ماتشا وكرك وإسبريسو وشاي مثلج",
				why: "يعرض المشروبات الخمسة الأساسية بأسعار واضحة قبل تخصيص الحليب أو الثلج أو الحلاوة.",
			},
		},
		{
			id: "location",
			tagTone: "default",
			en: {
				label: "Location & hours",
				tag: "Cedar Quarter · 06:00 – 22:00 daily",
				headline: "Stop by Cedar Quarter",
				address: "Cedar Lane & North Walk, Cedar Quarter",
				hours: "Daily · 06:00 – 22:00",
				pickup: "Pickup shelf ready in 4 min · local delivery in 18 min",
				why: "Highlights the 06:00 opening time and fast commuter pickup.",
			},
			ar: {
				label: "الموقع وساعات العمل",
				tag: "حي الأرز · ٠٦:٠٠ – ٢٢:٠٠ يومياً",
				headline: "توقف لدينا في حي الأرز",
				address: "شارع الأرز والممشى الشمالي، حي الأرز",
				hours: "يومياً · ٠٦:٠٠ – ٢٢:٠٠",
				pickup: "رف الاستلام جاهز خلال ٤ دقائق · توصيل محلي خلال ١٨ دقيقة",
				why: "يوضح ساعة الفتح المبكرة عند ٠٦:٠٠ وسرعة الاستلام للصباح.",
			},
		},
	],
	copy: {
		en: {
			brandName: "Dunes Roastery",
			pageTitle: "Cedar Quarter café market research",
			pageSubtitle: "Conducted by Machu · 2 km radius around Cedar Quarter",
			liveTitle: "Researching Cedar Quarter café market",
			liveSubtitle: "Machu is scanning maps, delivery apps, social posts and public reviews",
			liveFeedTitle: "Live research activity",
			stats: [
				{ label: "Competitors mapped", value: "6", delta: "Within 2 km", tone: "neutral" },
				{ label: "Reviews analysed", value: "980", delta: "Maps & delivery apps", tone: "neutral" },
				{ label: "Avg signature drink", value: "SAR 26", delta: "Your target SAR 22", tone: "success" },
				{ label: "Morning gap", value: "06:00 – 08:00", delta: "0 of 6 open", tone: "success" },
			],
			liveStats: [
				{ label: "Competitors found", target: 6, delta: "Maps · Cedar Quarter 2 km", tone: "neutral" },
				{ label: "Reviews read", target: 980, delta: "Streaming live", tone: "success" },
				{ label: "Drinks compared", target: 42, delta: "Delivery apps", tone: "neutral" },
				{ label: "Hours windows checked", target: 96, delta: "Detecting gaps…", tone: "neutral" },
			],
			filterAll: "All prices",
			filterBudget: "Budget",
			filterMid: "Mid",
			filterPremium: "Premium",
			filterOpenNow: "Open now",
			mapTitle: "Who the competitors are",
			mapSubtitle: "Select a pin or row to inspect a competitor",
			yourSpot: "Your spot",
			tableTitle: "Competitors",
			tableCaption: "District café competitors",
			tableCols: { name: "Competitor", distance: "Distance", rating: "Rating", price: "Signature", hours: "Hours" },
			detailSignature: "Signature drink",
			detailReviews: "Reviews",
			detailHours: "Hours",
			detailPraise: "Customers praise",
			detailComplaint: "Common complaint",
			priceChartTitle: "Comparable signature drink price",
			priceChartSubtitle: "SAR per house latte or matcha · your SAR 22 plan compared with nearby cafés",
			priceChartLabel: "Comparable signature drink prices in SAR",
			scatterTitle: "Price vs rating",
			scatterSubtitle: "Positioning across nearby cafés · solid dot marks your planned spot",
			scatterXLabel: "Signature drink price (SAR)",
			scatterYLabel: "Rating",
			hoursTitle: "When they are open",
			hoursSubtitle: "Hourly coverage from 06:00 to 22:00 · highlighted window has zero local competitors",
			hoursCaption: "Competitor opening hours in Cedar Quarter",
			themesTitle: "What customers say",
			themesSubtitle: "Most repeated themes across 980 public reviews",
			praiseHeading: "Top praise",
			complaintHeading: "Top complaints",
			gapsTitle: "The gaps you can own",
			gapsSubtitle: "Pick the insights Angkor should carry straight into your website",
			useThis: "Use this",
			usedLabel: "Applied to website",
			websiteBuildingTitle: "Building your website",
			websiteBuildingSubtitle: "Angkor is assembling your one-page site from Machu's Cedar Quarter research",
			websiteDoneTitle: "Your website is ready",
			websiteDoneSubtitle: "Click any section to inspect why Angkor built it that way",
		},
		ar: {
			brandName: "محمصة الكثبان",
			pageTitle: "دراسة سوق المقاهي في حي الأرز",
			pageSubtitle: "أعدّها ماتشو · نطاق ٢ كم حول حي الأرز",
			liveTitle: "جاري دراسة سوق المقاهي في حي الأرز",
			liveSubtitle: "يفحص ماتشو الخرائط وتطبيقات التوصيل ومنشورات الشبكات والمراجعات",
			liveFeedTitle: "نشاط البحث المباشر",
			stats: [
				{ label: "المنافسون المرصودون", value: "٦", delta: "ضمن ٢ كم", tone: "neutral" },
				{ label: "المراجعات المحلّلة", value: "٩٨٠", delta: "خرائط وتوصيل", tone: "neutral" },
				{ label: "متوسط المشروب المميز", value: "٢٦ ر.س", delta: "سعرك المقترح ٢٢ ر.س", tone: "success" },
				{ label: "فجوة الصباح", value: "٠٦:٠٠ – ٠٨:٠٠", delta: "٠ من ٦ مفتوح", tone: "success" },
			],
			liveStats: [
				{ label: "المنافسون المرصودون", target: 6, delta: "الخرائط · حي الأرز ٢ كم", tone: "neutral" },
				{ label: "المراجعات المقروءة", target: 980, delta: "تحديث مباشر", tone: "success" },
				{ label: "المشروبات المقارنة", target: 42, delta: "تطبيقات التوصيل", tone: "neutral" },
				{ label: "فترات الساعات المفحوصة", target: 96, delta: "رصد الفجوات…", tone: "neutral" },
			],
			filterAll: "كل الأسعار",
			filterBudget: "اقتصادي",
			filterMid: "متوسط",
			filterPremium: "فاخر",
			filterOpenNow: "مفتوح الآن",
			mapTitle: "من هم المنافسون",
			mapSubtitle: "اختر دبوساً أو صفاً لعرض تفاصيل المنافس",
			yourSpot: "موقعك المقترح",
			tableTitle: "المنافسون",
			tableCaption: "منافسو المقاهي في الحي",
			tableCols: { name: "المنافس", distance: "المسافة", rating: "التقييم", price: "المشروب", hours: "الساعات" },
			detailSignature: "المشروب الأشهر",
			detailReviews: "المراجعات",
			detailHours: "ساعات العمل",
			detailPraise: "ما يمدحه العملاء",
			detailComplaint: "أبرز شكوى",
			priceChartTitle: "مقارنة سعر المشروب المميز",
			priceChartSubtitle: "بالريال السعودي · خطتك عند ٢٢ ر.س مقارنة بالمقاهي القريبة",
			priceChartLabel: "مقارنة أسعار المشروبات المميزة بالريال السعودي",
			scatterTitle: "السعر مقابل التقييم",
			scatterSubtitle: "توزيع المقاهي القريبة · النقطة الداكنة تمثل موقعك المستهدف",
			scatterXLabel: "سعر المشروب المميز (ر.س)",
			scatterYLabel: "التقييم",
			hoursTitle: "ساعات عمل المنافسين",
			hoursSubtitle: "التغطية بالساعة من ٠٦:٠٠ حتى ٢٢:٠٠ · الفجوة المظللة بلا منافسين",
			hoursCaption: "ساعات عمل المنافسين في حي الأرز",
			themesTitle: "ماذا يقول العملاء",
			themesSubtitle: "أكثر المواضيع تكراراً في ٩٨٠ مراجعة عامة",
			praiseHeading: "أبرز الإشادات",
			complaintHeading: "أبرز الشكاوى",
			gapsTitle: "الفجوات التي يمكنك استثمارها",
			gapsSubtitle: "اختر النتائج التي يبني عليها أنغكور موقعك مباشرة",
			useThis: "اعتماد هذه الميزة",
			usedLabel: "معتمدة في الموقع",
			websiteBuildingTitle: "بناء موقعك الإلكتروني",
			websiteBuildingSubtitle: "يقوم أنغكور ببناء صفحة موقعك اعتماداً على نتائج بحث ماتشو في حي الأرز",
			websiteDoneTitle: "موقعك الإلكتروني جاهز",
			websiteDoneSubtitle: "اضغط على أي قسم لمعرفة سبب بنائه بهذا الشكل",
		},
	},
};

const CANTINA_DATASET: PathDataset = {
	id: "cantina",
	domain: "solcomal.sa",
	radiusLabel: { en: "2 km", ar: "٢ كم" },
	districtLabel: { en: "Palm Promenade", ar: "ممشى النخيل" },
	yourTargetPrice: 46,
	yourTargetRating: 4.65,
	areaAvgPrice: 52,
	priceDomain: [34, 68],
	priceTicks: [36, 44, 52, 60, 68],
	hoursStart: 12,
	hoursEnd: 24,
	yourOpenSpan: { start: 12, end: 0 },
	hoursGap: {
		start: 14,
		end: 17,
		label: { en: "0 open 14:00 – 17:00", ar: "لا أحد مفتوح ١٤:٠٠ – ١٧:٠٠" },
	},
	competitors: [
		{
			id: "mesa-verde",
			pin: 1,
			x: 36,
			y: 34,
			distanceKm: 0.4,
			rating: 4.5,
			reviews: 274,
			priceLevel: "mid",
			price: 52,
			openHour: 17,
			closeHour: 0,
			openNow: true,
			en: {
				name: "Mesa Verde Grill",
				priceLabel: "Mid",
				signature: "Braised Beef Tacos",
				hours: "17:00 – 00:00",
				praise: "Deep slow-braised flavours and warm tortillas.",
				complaint: "No clear allergen notes for sesame or nuts on the menu.",
			},
			ar: {
				name: "ميسا فيردي غريل",
				priceLabel: "متوسط",
				signature: "تاكو لحم مطهو ببطء",
				hours: "١٧:٠٠ – ٠٠:٠٠",
				praise: "نكهات غنية وتورتيلا دافئة.",
				complaint: "لا توجد ملاحظات واضحة لمسببات حساسية السمسم والمكسرات.",
			},
		},
		{
			id: "baja-ember",
			pin: 2,
			x: 64,
			y: 32,
			distanceKm: 0.8,
			rating: 4.6,
			reviews: 210,
			priceLevel: "premium",
			price: 62,
			openHour: 18,
			closeHour: 0,
			openNow: true,
			en: {
				name: "Baja Ember",
				priceLabel: "Premium",
				signature: "Charred Mole Chicken",
				hours: "18:00 – 00:00",
				praise: "Rich house mole and attentive table service.",
				complaint: "Closed during midday and late-lunch hours.",
			},
			ar: {
				name: "باها إمبر",
				priceLabel: "فاخر",
				signature: "دجاج مولي مشوي",
				hours: "١٨:٠٠ – ٠٠:٠٠",
				praise: "صلصة مولي غنية وخدمة طاولات مميزة.",
				complaint: "مغلق طوال فترة الظهر والغداء المتأخر.",
			},
		},
		{
			id: "cactus-lime",
			pin: 3,
			x: 26,
			y: 62,
			distanceKm: 1.0,
			rating: 4.1,
			reviews: 152,
			priceLevel: "budget",
			price: 38,
			openHour: 12,
			closeHour: 14,
			openNow: false,
			en: {
				name: "Cactus & Lime",
				priceLabel: "Budget",
				signature: "Street Corn Bowl",
				hours: "12:00 – 14:00",
				praise: "Bright lime salsa and quick lunch bowls.",
				complaint: "Closes right at 14:00 and skips dinner.",
			},
			ar: {
				name: "كاكتوس آند لايم",
				priceLabel: "اقتصادي",
				signature: "وعاء الذرة المشوية",
				hours: "١٢:٠٠ – ١٤:٠٠",
				praise: "صلصة ليمون منعشة ووجبات غداء سريعة.",
				complaint: "يغلق عند ١٤:٠٠ ولا يقدّم خدمة العشاء.",
			},
		},
		{
			id: "comal-house",
			pin: 4,
			x: 74,
			y: 58,
			distanceKm: 1.4,
			rating: 4.7,
			reviews: 108,
			priceLevel: "premium",
			price: 64,
			openHour: 17,
			closeHour: 23.5,
			openNow: true,
			en: {
				name: "Comal House",
				priceLabel: "Premium",
				signature: "Heirloom Masa Tacos",
				hours: "17:00 – 23:30",
				praise: "Freshly pressed corn tortillas.",
				complaint: "Guests have to ask staff which dishes are nut-free.",
			},
			ar: {
				name: "بيت كومال",
				priceLabel: "فاخر",
				signature: "تاكو ذرة طازجة",
				hours: "١٧:٠٠ – ٢٣:٣٠",
				praise: "تورتيلا ذرة تُحضر طازجة عند الطلب.",
				complaint: "يضطر الضيوف لسؤال الطاقم عن الأطباق الخالية من المكسرات.",
			},
		},
		{
			id: "saffron-tortilla",
			pin: 5,
			x: 22,
			y: 30,
			distanceKm: 1.7,
			rating: 4.0,
			reviews: 68,
			priceLevel: "budget",
			price: 42,
			openHour: 17.5,
			closeHour: 23,
			openNow: false,
			en: {
				name: "Saffron Tortilla",
				priceLabel: "Budget",
				signature: "Crispy Quesadilla",
				hours: "17:30 – 23:00",
				praise: "Good family share platters.",
				complaint: "Limited vegan and gluten-free choices.",
			},
			ar: {
				name: "زعفران تورتيلا",
				priceLabel: "اقتصادي",
				signature: "كاساديا مقرمشة",
				hours: "١٧:٣٠ – ٢٣:٠٠",
				praise: "أطباق مشاركة مناسبة للعائلات.",
				complaint: "خيارات محدودة للنباتيين والخالية من الغلوتين.",
			},
		},
		{
			id: "norte-kitchen",
			pin: 6,
			x: 56,
			y: 74,
			distanceKm: 1.9,
			rating: 4.4,
			reviews: 48,
			priceLevel: "mid",
			price: 54,
			openHour: 17,
			closeHour: 0,
			openNow: true,
			en: {
				name: "Norte Kitchen",
				priceLabel: "Mid",
				signature: "Birria Dip Plate",
				hours: "17:00 – 00:00",
				praise: "Rich consommé and tender beef.",
				complaint: "Heavy spice defaults with no mild toggle.",
			},
			ar: {
				name: "مطبخ نورتي",
				priceLabel: "متوسط",
				signature: "طبق بيريا مع المرق",
				hours: "١٧:٠٠ – ٠٠:٠٠",
				praise: "مرق غني ولحم طري.",
				complaint: "الحرارة مرتفعة افتراضياً دون خيار هادئ.",
			},
		},
	],
	liveSteps: [
		{
			id: "s1",
			count: 6,
			en: { text: "Mapped 6 cantina spots within 2 km of Palm Promenade", source: "Maps", unit: "places" },
			ar: { text: "رصد ٦ مطاعم مكسيكية ضمن نطاق ٢ كم في ممشى النخيل", source: "الخرائط", unit: "مطاعم" },
		},
		{
			id: "s2",
			count: 860,
			en: { text: "Reading 860 reviews for flavour and allergen feedback", source: "Reviews & delivery apps", unit: "reviews" },
			ar: { text: "قراءة ٨٦٠ مراجعة لملاحظات النكهة والحساسية", source: "المراجعات وتطبيقات التوصيل", unit: "مراجعة" },
		},
		{
			id: "s3",
			count: 48,
			en: { text: "Comparing 48 taco, mole and dessert prices", source: "Delivery apps", unit: "items" },
			ar: { text: "مقارنة ٤٨ صنفاً من التاكو والمولي والحلويات", source: "تطبيقات التوصيل", unit: "صنفاً" },
		},
		{
			id: "s4",
			count: 12,
			en: { text: "Checking midday and evening opening coverage", source: "Maps & social posts", unit: "hours/day" },
			ar: { text: "التحقق من تغطية ساعات الظهر والمساء", source: "الخرائط والمنشورات", unit: "ساعة يومياً" },
		},
	],
	praiseThemes: [
		{ id: "p1", count: 214, en: "“Fresh corn tortillas and slow-braised beef”", ar: "«تورتيلا ذرة طازجة ولحم مطهو ببطء»" },
		{ id: "p2", count: 162, en: "“Warm churros and tres leches for sharing”", ar: "«تشوروز دافئ وتريس ليتشيز للمشاركة»" },
		{ id: "p3", count: 118, en: "“Generous salsas and lime on the side”", ar: "«صلصات سخية وليمون طازج جانبي»" },
	],
	complaintThemes: [
		{ id: "c1", count: 134, en: "“No allergen labels for nuts or sesame in mole”", ar: "«لا توجد بطاقات حساسية للمكسرات أو السمسم في المولي»" },
		{ id: "c2", count: 98, en: "“Closed between 14:00 and 17:00 for late lunch”", ar: "«مغلق بين ١٤:٠٠ و١٧:٠٠ في وقت الغداء المتأخر»" },
		{ id: "c3", count: 72, en: "“Hard to tell which dishes are Halal or vegan”", ar: "«صعوبة معرفة الأطباق الحلال أو النباتية»" },
	],
	gaps: [
		{
			id: "gap-midday",
			defaultApplied: true,
			targetSection: "hero",
			en: {
				badge: "Hours gap",
				title: "No cantina open between 14:00 and 17:00",
				body: "Five of six spots open only at dinner and the sixth closes at 14:00. All-day service from 12:00 captures late lunches.",
				websiteTag: "All-day kitchen · 12:00 – 00:00",
				websiteHighlight: "Open straight through 14:00–17:00 when every other Palm Promenade cantina is closed.",
				websiteWhy:
					"Machu's hours grid found 0 of 6 cantina spots open between 14:00 and 17:00. All-day service fills the entire late-lunch window.",
			},
			ar: {
				badge: "فجوة الساعات",
				title: "لا يوجد مطعم مكسيكي مفتوح بين ١٤:٠٠ و١٧:٠٠",
				body: "خمسة من ستة منافسين يفتحون للعشاء فقط والسادس يغلق عند ١٤:٠٠. الخدمة طوال اليوم من ١٢:٠٠ تغطي الغداء المتأخر.",
				websiteTag: "مطبخ مفتوح طوال اليوم · ١٢:٠٠ – ٠٠:٠٠",
				websiteHighlight: "مفتوح خلال ١٤:٠٠–١٧:٠٠ بينما تغلق جميع المطاعم المكسيكية الأخرى في الحي.",
				websiteWhy:
					"أظهر جدول الساعات لدى ماتشو أن ٠ من ٦ منافسين يفتحون بين ١٤:٠٠ و١٧:٠٠. الخدمة طوال اليوم تملأ فجوة الغداء المتأخر بالكامل.",
			},
		},
		{
			id: "gap-price",
			defaultApplied: true,
			targetSection: "menu",
			en: {
				badge: "Pricing",
				title: "Area main average SAR 52; your Birria Tacos sit at SAR 46",
				body: "Pricing signature plates around SAR 46 stays 12% under the Palm Promenade average without cutting portions.",
				websiteTag: "12% below the promenade average",
				websiteHighlight: "Signature Birria Tacos at SAR 46 versus the SAR 52 district average.",
				websiteWhy:
					"Average main price in Palm Promenade is SAR 52. Leading with SAR 46 Birria Tacos highlights clear value for families and lunch guests.",
			},
			ar: {
				badge: "التسعير",
				title: "متوسط الطبق ٥٢ ر.س؛ وتاكو البيريا لديك ٤٦ ر.س",
				body: "تسعير الأطباق المميزة حول ٤٦ ر.س يضعك أقل بنسبة ١٢٪ من متوسط ممشى النخيل مع الحفاظ على الكمية.",
				websiteTag: "أقل بنسبة ١٢٪ من متوسط الممشى",
				websiteHighlight: "تاكو البيريا المميز بسعر ٤٦ ر.س مقارنة بمتوسط الحي البالغ ٥٢ ر.س.",
				websiteWhy:
					"متوسط الطبق الرئيسي في ممشى النخيل ٥٢ ر.س. إبراز تاكو البيريا بسعر ٤٦ ر.س يوضّح القيمة مباشرة للضيوف.",
			},
		},
		{
			id: "gap-dietary",
			defaultApplied: false,
			targetSection: "story",
			en: {
				badge: "Dietary clarity",
				title: "134 reviews ask for clear Halal and allergen labels",
				body: "Guests want instant filters for Halal, vegan, nuts, dairy, gluten, and sesame before tapping an order.",
				websiteTag: "Built-in Halal & allergen filters",
				websiteHighlight: "Every dish carries clear Halal, vegan, and 5-allergen badges with live menu filtering.",
				websiteWhy:
					"134 reviews flagged missing allergen labels on mole and sauces. Live dietary and allergen filters turn uncertainty into confidence.",
			},
			ar: {
				badge: "الوضوح الغذائي",
				title: "١٣٤ مراجعة تطلب بطاقات حلال ومسببات حساسية واضحة",
				body: "يريد الضيوف فلاتر فورية للحلال والنباتي والمكسرات والألبان والغلوتين والسمسم قبل الطلب.",
				websiteTag: "فلاتر حلال ومسببات حساسية مدمجة",
				websiteHighlight: "كل طبق يحمل بطاقات حلال ونباتي ومسببات الحساسية الخمسة مع تصفية فورية في القائمة.",
				websiteWhy:
					"أشارت ١٣٤ مراجعة إلى غياب بطاقات الحساسية في المولي والصلصات. الفلاتر المباشرة تمنح الضيف ثقة فورية.",
			},
		},
	],
	websiteSections: [
		{
			id: "hero",
			tagTone: "discovery",
			en: {
				label: "Hero & all-day promise",
				tag: "Palm Promenade · Modern cantina",
				headline: "Hand-pressed tacos and slow-simmered mole, all day",
				body: "Halal filter on by default on Palm Promenade with clear allergen badges on every dish. Birria Tacos at SAR 46.",
				cta: "Order from interactive menu",
				why: "Introduces Sol & Comal Cantina with clear dietary confidence and direct entry into the interactive menu.",
			},
			ar: {
				label: "الواجهة ووعد اليوم الكامل",
				tag: "ممشى النخيل · مطعم مكسيكي حديث",
				headline: "تاكو طازج ومولي مطهو ببطء طوال اليوم",
				body: "فلتر الحلال مفعّل افتراضيًا في ممشى النخيل مع بطاقات مسببات حساسية واضحة على كل طبق. تاكو البيريا بسعر ٤٦ ر.س.",
				cta: "اطلب من القائمة التفاعلية",
				why: "يعرّف بمطعم سول آند كومال مع ثقة غذائية واضحة ودخول مباشر إلى القائمة التفاعلية.",
			},
		},
		{
			id: "story",
			tagTone: "info",
			en: {
				label: "Kitchen craft & clarity",
				tag: "Transparent ingredients",
				headline: "Bold spices, zero guesswork on allergens",
				body: "Every sauce lists nuts, dairy, gluten, egg, and sesame upfront, and guests pick mild, medium, or hot spice on every plate.",
				why: "Responds directly to Palm Promenade reviews asking for clear ingredient notes and adjustable heat.",
			},
			ar: {
				label: "حرفية المطبخ والوضوح",
				tag: "مكونات شفافة",
				headline: "نكهات جريئة دون أي تخمين حول الحساسية",
				body: "كل صلصة توضّح وجود المكسرات والألبان والغلوتين والبيض والسمسم مسبقاً مع اختيار درجة الحرارة لكل طبق.",
				why: "يستجيب مباشرة لمراجعات ممشى النخيل التي طلبت توضيح المكونات والتحكم بالحرارة.",
			},
		},
		{
			id: "menu",
			tagTone: "success",
			en: {
				label: "Menu preview",
				tag: "Tacos, mole & desserts",
				headline: "Six signature dishes with live dietary filters",
				why: "Previews top cantina dishes and SAR prices before guests filter by Halal, vegan, or allergens.",
			},
			ar: {
				label: "معاينة القائمة",
				tag: "تاكو ومولي وحلويات",
				headline: "ستة أطباق مميزة مع فلاتر غذائية مباشرة",
				why: "يعرض أبرز أطباق الكانتينا وأسعارها بالريال قبل التصفية حسب الحلال أو النباتي أو الحساسية.",
			},
		},
		{
			id: "location",
			tagTone: "default",
			en: {
				label: "Location & hours",
				tag: "Palm Promenade · 12:00 – 00:00 daily",
				headline: "Dine in or pick up on Palm Promenade",
				address: "Palm Walk & Courtyard St., Palm Promenade",
				hours: "Daily · 12:00 – 00:00",
				pickup: "Counter pickup in 10 min · local delivery in 24 min",
				why: "Confirms continuous midday-to-midnight hours and quick pickup.",
			},
			ar: {
				label: "الموقع وساعات العمل",
				tag: "ممشى النخيل · ١٢:٠٠ – ٠٠:٠٠ يومياً",
				headline: "تفضل لدينا أو استلم طلبك في ممشى النخيل",
				address: "ممر النخيل وشارع الفناء، ممشى النخيل",
				hours: "يومياً · ١٢:٠٠ – ٠٠:٠٠",
				pickup: "استلام من الفرع خلال ١٠ دقائق · توصيل محلي خلال ٢٤ دقيقة",
				why: "يؤكد ساعات العمل المتواصلة من الظهر حتى منتصف الليل وسرعة الاستلام.",
			},
		},
	],
	copy: {
		en: {
			brandName: "Sol & Comal Cantina",
			pageTitle: "Palm Promenade cantina market research",
			pageSubtitle: "Conducted by Machu · 2 km radius around Palm Promenade",
			liveTitle: "Researching Palm Promenade cantina market",
			liveSubtitle: "Machu is scanning maps, delivery apps, social posts and public reviews",
			liveFeedTitle: "Live research activity",
			stats: [
				{ label: "Competitors mapped", value: "6", delta: "Within 2 km", tone: "neutral" },
				{ label: "Reviews analysed", value: "860", delta: "Maps & delivery apps", tone: "neutral" },
				{ label: "Avg signature main", value: "SAR 52", delta: "Your target SAR 46", tone: "success" },
				{ label: "Midday gap", value: "14:00 – 17:00", delta: "0 of 6 open", tone: "success" },
			],
			liveStats: [
				{ label: "Competitors found", target: 6, delta: "Maps · Palm Promenade 2 km", tone: "neutral" },
				{ label: "Reviews read", target: 860, delta: "Streaming live", tone: "success" },
				{ label: "Dishes compared", target: 48, delta: "Delivery apps", tone: "neutral" },
				{ label: "Hours windows checked", target: 72, delta: "Detecting gaps…", tone: "neutral" },
			],
			filterAll: "All prices",
			filterBudget: "Budget",
			filterMid: "Mid",
			filterPremium: "Premium",
			filterOpenNow: "Open now",
			mapTitle: "Who the competitors are",
			mapSubtitle: "Select a pin or row to inspect a competitor",
			yourSpot: "Your spot",
			tableTitle: "Competitors",
			tableCaption: "District cantina competitors",
			tableCols: { name: "Competitor", distance: "Distance", rating: "Rating", price: "Main", hours: "Hours" },
			detailSignature: "Signature dish",
			detailReviews: "Reviews",
			detailHours: "Hours",
			detailPraise: "Customers praise",
			detailComplaint: "Common complaint",
			priceChartTitle: "Comparable signature main price",
			priceChartSubtitle: "SAR per main plate · your SAR 46 plan compared with nearby cantinas",
			priceChartLabel: "Comparable signature main prices in SAR",
			scatterTitle: "Price vs rating",
			scatterSubtitle: "Positioning across nearby cantinas · solid dot marks your planned spot",
			scatterXLabel: "Signature main price (SAR)",
			scatterYLabel: "Rating",
			hoursTitle: "When they are open",
			hoursSubtitle: "Hourly coverage from 12:00 to 00:00 · highlighted window has zero local competitors",
			hoursCaption: "Competitor opening hours in Palm Promenade",
			themesTitle: "What customers say",
			themesSubtitle: "Most repeated themes across 860 public reviews",
			praiseHeading: "Top praise",
			complaintHeading: "Top complaints",
			gapsTitle: "The gaps you can own",
			gapsSubtitle: "Pick the insights Angkor should carry straight into your website",
			useThis: "Use this",
			usedLabel: "Applied to website",
			websiteBuildingTitle: "Building your website",
			websiteBuildingSubtitle: "Angkor is assembling your one-page site from Machu's Palm Promenade research",
			websiteDoneTitle: "Your website is ready",
			websiteDoneSubtitle: "Click any section to inspect why Angkor built it that way",
		},
		ar: {
			brandName: "سول آند كومال كانتينا",
			pageTitle: "دراسة سوق المطاعم المكسيكية في ممشى النخيل",
			pageSubtitle: "أعدّها ماتشو · نطاق ٢ كم حول ممشى النخيل",
			liveTitle: "جاري دراسة سوق المطاعم المكسيكية في ممشى النخيل",
			liveSubtitle: "يفحص ماتشو الخرائط وتطبيقات التوصيل ومنشورات الشبكات والمراجعات",
			liveFeedTitle: "نشاط البحث المباشر",
			stats: [
				{ label: "المنافسون المرصودون", value: "٦", delta: "ضمن ٢ كم", tone: "neutral" },
				{ label: "المراجعات المحلّلة", value: "٨٦٠", delta: "خرائط وتوصيل", tone: "neutral" },
				{ label: "متوسط الطبق الرئيسي", value: "٥٢ ر.س", delta: "سعرك المقترح ٤٦ ر.س", tone: "success" },
				{ label: "فجوة الغداء المتأخر", value: "١٤:٠٠ – ١٧:٠٠", delta: "٠ من ٦ مفتوح", tone: "success" },
			],
			liveStats: [
				{ label: "المنافسون المرصودون", target: 6, delta: "الخرائط · ممشى النخيل ٢ كم", tone: "neutral" },
				{ label: "المراجعات المقروءة", target: 860, delta: "تحديث مباشر", tone: "success" },
				{ label: "الأطباق المقارنة", target: 48, delta: "تطبيقات التوصيل", tone: "neutral" },
				{ label: "فترات الساعات المفحوصة", target: 72, delta: "رصد الفجوات…", tone: "neutral" },
			],
			filterAll: "كل الأسعار",
			filterBudget: "اقتصادي",
			filterMid: "متوسط",
			filterPremium: "فاخر",
			filterOpenNow: "مفتوح الآن",
			mapTitle: "من هم المنافسون",
			mapSubtitle: "اختر دبوساً أو صفاً لعرض تفاصيل المنافس",
			yourSpot: "موقعك المقترح",
			tableTitle: "المنافسون",
			tableCaption: "منافسو المطاعم المكسيكية في الحي",
			tableCols: { name: "المنافس", distance: "المسافة", rating: "التقييم", price: "الطبق", hours: "الساعات" },
			detailSignature: "الطبق الأشهر",
			detailReviews: "المراجعات",
			detailHours: "ساعات العمل",
			detailPraise: "ما يمدحه العملاء",
			detailComplaint: "أبرز شكوى",
			priceChartTitle: "مقارنة سعر الطبق الرئيسي",
			priceChartSubtitle: "بالريال السعودي · خطتك عند ٤٦ ر.س مقارنة بالمطاعم القريبة",
			priceChartLabel: "مقارنة أسعار الأطباق الرئيسية بالريال السعودي",
			scatterTitle: "السعر مقابل التقييم",
			scatterSubtitle: "توزيع المطاعم القريبة · النقطة الداكنة تمثل موقعك المستهدف",
			scatterXLabel: "سعر الطبق الرئيسي (ر.س)",
			scatterYLabel: "التقييم",
			hoursTitle: "ساعات عمل المنافسين",
			hoursSubtitle: "التغطية بالساعة من ١٢:٠٠ حتى ٠٠:٠٠ · الفجوة المظللة بلا منافسين",
			hoursCaption: "ساعات عمل المنافسين في ممشى النخيل",
			themesTitle: "ماذا يقول العملاء",
			themesSubtitle: "أكثر المواضيع تكراراً في ٨٦٠ مراجعة عامة",
			praiseHeading: "أبرز الإشادات",
			complaintHeading: "أبرز الشكاوى",
			gapsTitle: "الفجوات التي يمكنك استثمارها",
			gapsSubtitle: "اختر النتائج التي يبني عليها أنغكور موقعك مباشرة",
			useThis: "اعتماد هذه الميزة",
			usedLabel: "معتمدة في الموقع",
			websiteBuildingTitle: "بناء موقعك الإلكتروني",
			websiteBuildingSubtitle: "يقوم أنغكور ببناء صفحة موقعك اعتماداً على نتائج بحث ماتشو في ممشى النخيل",
			websiteDoneTitle: "موقعك الإلكتروني جاهز",
			websiteDoneSubtitle: "اضغط على أي قسم لمعرفة سبب بنائه بهذا الشكل",
		},
	},
};

export const PATH_DATASETS: Record<MenuKind, PathDataset> = {
	burgers: BURGERS_DATASET,
	cafe: CAFE_DATASET,
	cantina: CANTINA_DATASET,
};

export function getPathDataset(path: MenuKind): PathDataset {
	return PATH_DATASETS[path];
}

export function getDefaultAppliedGapIds(path: MenuKind): string[] {
	return PATH_DATASETS[path].gaps.filter((gap) => gap.defaultApplied).map((gap) => gap.id);
}
```

### data/menus.ts

```ts
import type { Locale } from "@tensquads/ui/schemas";
import burgersClassicSmash320 from "../assets/burgers-classic-smash-320.webp";
import burgersClassicSmash640 from "../assets/burgers-classic-smash-640.webp";
import burgersClassicSmashNoCheese320 from "../assets/burgers-classic-smash-no-cheese-320.webp";
import burgersClassicSmashNoCheese640 from "../assets/burgers-classic-smash-no-cheese-640.webp";
import burgersClassicSmashTripleBacon320 from "../assets/burgers-classic-smash-triple-bacon-320.webp";
import burgersClassicSmashTripleBacon640 from "../assets/burgers-classic-smash-triple-bacon-640.webp";
import burgersNashvilleChicken320 from "../assets/burgers-nashville-chicken-320.webp";
import burgersNashvilleChicken640 from "../assets/burgers-nashville-chicken-640.webp";
import burgersNashvilleLettuceWrap320 from "../assets/burgers-nashville-lettuce-wrap-320.webp";
import burgersNashvilleLettuceWrap640 from "../assets/burgers-nashville-lettuce-wrap-640.webp";
import burgersSmokyBbq320 from "../assets/burgers-smoky-bbq-320.webp";
import burgersSmokyBbq640 from "../assets/burgers-smoky-bbq-640.webp";
import burgersTruffleSwiss320 from "../assets/burgers-truffle-swiss-320.webp";
import burgersTruffleSwiss640 from "../assets/burgers-truffle-swiss-640.webp";
import burgersTruffleSwissNoCheese320 from "../assets/burgers-truffle-swiss-no-cheese-320.webp";
import burgersTruffleSwissNoCheese640 from "../assets/burgers-truffle-swiss-no-cheese-640.webp";
import cafeCortado320 from "../assets/cafe-cortado-320.webp";
import cafeCortado640 from "../assets/cafe-cortado-640.webp";
import cafeIcedTea320 from "../assets/cafe-iced-tea-320.webp";
import cafeIcedTea640 from "../assets/cafe-iced-tea-640.webp";
import cafeKarakTea320 from "../assets/cafe-karak-tea-320.webp";
import cafeKarakTea640 from "../assets/cafe-karak-tea-640.webp";
import cafeLatte320 from "../assets/cafe-latte-320.webp";
import cafeLatte640 from "../assets/cafe-latte-640.webp";
import cafeMatcha320 from "../assets/cafe-matcha-320.webp";
import cafeMatcha640 from "../assets/cafe-matcha-640.webp";
import drinksCola320 from "../assets/drinks-cola-320.webp";
import drinksCola640 from "../assets/drinks-cola-640.webp";
import drinksMilkshake320 from "../assets/drinks-milkshake-320.webp";
import drinksMilkshake640 from "../assets/drinks-milkshake-640.webp";
import drinksSparklingWater320 from "../assets/drinks-sparkling-water-320.webp";
import drinksSparklingWater640 from "../assets/drinks-sparkling-water-640.webp";
import drinksSprite320 from "../assets/drinks-sprite-320.webp";
import drinksSprite640 from "../assets/drinks-sprite-640.webp";
import mexicanBirriaTacos320 from "../assets/mexican-birria-tacos-320.webp";
import mexicanBirriaTacos640 from "../assets/mexican-birria-tacos-640.webp";
import mexicanChurros320 from "../assets/mexican-churros-320.webp";
import mexicanChurros640 from "../assets/mexican-churros-640.webp";
import mexicanElote320 from "../assets/mexican-elote-320.webp";
import mexicanElote640 from "../assets/mexican-elote-640.webp";
import mexicanGuacamole320 from "../assets/mexican-guacamole-320.webp";
import mexicanGuacamole640 from "../assets/mexican-guacamole-640.webp";
import mexicanMolePoblano320 from "../assets/mexican-mole-poblano-320.webp";
import mexicanMolePoblano640 from "../assets/mexican-mole-poblano-640.webp";
import mexicanTresLeches320 from "../assets/mexican-tres-leches-320.webp";
import mexicanTresLeches640 from "../assets/mexican-tres-leches-640.webp";
import sidesApplePie320 from "../assets/sides-apple-pie-320.webp";
import sidesApplePie640 from "../assets/sides-apple-pie-640.webp";
import sidesFries320 from "../assets/sides-fries-320.webp";
import sidesFries640 from "../assets/sides-fries-640.webp";
import sidesMashedPotato320 from "../assets/sides-mashed-potato-320.webp";
import sidesMashedPotato640 from "../assets/sides-mashed-potato-640.webp";

export type MenuKind = "burgers" | "cafe" | "cantina";

export type DietaryRuleId = "halal" | "kosher" | "no_alcohol" | "no_pork" | "vegan";
export type AllergenId = "nuts" | "dairy" | "gluten" | "egg" | "sesame";

export interface MenuPhoto {
	readonly src320: string;
	readonly src640: string;
	readonly width: number;
	readonly height: number;
}

export interface MenuCategory {
	readonly id: string;
	readonly label: string;
}

export interface MenuOptionChoice {
	readonly id: string;
	readonly label: string;
	readonly delta?: number;
}

export interface MenuOptionGroup {
	readonly id: string;
	readonly label: string;
	readonly choices: readonly MenuOptionChoice[];
}

export interface MenuToggleOption {
	readonly id: string;
	readonly label: string;
	readonly delta: number;
}

export interface MenuCustomisation {
	readonly options: Readonly<Record<string, string>>;
	readonly toggles: readonly string[];
}

export interface MenuDietaryMeta {
	readonly allergens: readonly AllergenId[];
	readonly containsPork: boolean;
	readonly containsAlcohol: boolean;
	readonly isKosher: boolean;
	readonly isVegan: boolean;
	readonly note: string;
}

export interface MenuItem {
	readonly id: string;
	readonly category: string;
	readonly categoryLabel: string;
	readonly name: string;
	readonly tagline: string;
	readonly price: number;
	readonly badge?: string;
	readonly photo: MenuPhoto;
	readonly customisable: boolean;
	readonly defaults: MenuCustomisation;
	readonly dietary?: MenuDietaryMeta;
}

export interface FilterChipOption<T extends string> {
	readonly id: T;
	readonly label: string;
}

export interface MenuUiCopy {
	readonly demoData: string;
	readonly allCategories: string;
	readonly categoriesLabel: string;
	readonly customise: string;
	readonly add: string;
	readonly addToOrder: string;
	readonly cancel: string;
	readonly close: string;
	readonly orderSummary: string;
	readonly emptyOrder: string;
	readonly subtotal: string;
	readonly vat: string;
	readonly total: string;
	readonly checkout: string;
	readonly orderConfirmed: string;
	readonly orderNumber: string;
	readonly readyIn: string;
	readonly startNew: string;
	readonly launchCta: string;
	readonly decreaseQty: (name: string) => string;
	readonly increaseQty: (name: string) => string;
	readonly without: (label: string) => string;
	readonly dietaryHeading: string;
	readonly allergensHeading: string;
	readonly allergenFree: string;
	readonly allergenLabels: Readonly<Record<AllergenId, string>>;
	readonly exclusionReasons: {
		readonly pork: string;
		readonly alcohol: string;
		readonly notKosher: string;
		readonly notVegan: string;
		readonly containsAllergen: (label: string) => string;
	};
}

export interface MenuDefinition {
	readonly kind: MenuKind;
	readonly brand: string;
	readonly subtitle: string;
	readonly defaultCategory: string;
	readonly categories: readonly MenuCategory[];
	readonly items: readonly MenuItem[];
	readonly optionGroups: readonly MenuOptionGroup[];
	readonly togglesLabel?: string;
	readonly toggles: readonly MenuToggleOption[];
	readonly dietaryFilters?: readonly FilterChipOption<DietaryRuleId>[];
	readonly allergenFilters?: readonly FilterChipOption<AllergenId>[];
	readonly defaultDietaryFilters?: readonly DietaryRuleId[];
	readonly ui: MenuUiCopy;
}

export interface OrderSeed {
	readonly itemId: string;
	readonly customisation: MenuCustomisation;
	readonly quantity: number;
}

function makePhoto(src320: string, src640: string): MenuPhoto {
	return { src320, src640, width: 640, height: 640 };
}

export const MENU_PHOTOS = {
	classicSmash: makePhoto(burgersClassicSmash320, burgersClassicSmash640),
	classicSmashNoCheese: makePhoto(burgersClassicSmashNoCheese320, burgersClassicSmashNoCheese640),
	classicSmashTripleBacon: makePhoto(burgersClassicSmashTripleBacon320, burgersClassicSmashTripleBacon640),
	truffleSwiss: makePhoto(burgersTruffleSwiss320, burgersTruffleSwiss640),
	truffleSwissNoCheese: makePhoto(burgersTruffleSwissNoCheese320, burgersTruffleSwissNoCheese640),
	nashvilleChicken: makePhoto(burgersNashvilleChicken320, burgersNashvilleChicken640),
	nashvilleLettuceWrap: makePhoto(burgersNashvilleLettuceWrap320, burgersNashvilleLettuceWrap640),
	smokyBbq: makePhoto(burgersSmokyBbq320, burgersSmokyBbq640),
	fries: makePhoto(sidesFries320, sidesFries640),
	mashedPotato: makePhoto(sidesMashedPotato320, sidesMashedPotato640),
	applePie: makePhoto(sidesApplePie320, sidesApplePie640),
	cola: makePhoto(drinksCola320, drinksCola640),
	sprite: makePhoto(drinksSprite320, drinksSprite640),
	sparklingWater: makePhoto(drinksSparklingWater320, drinksSparklingWater640),
	milkshake: makePhoto(drinksMilkshake320, drinksMilkshake640),
	matcha: makePhoto(cafeMatcha320, cafeMatcha640),
	karakTea: makePhoto(cafeKarakTea320, cafeKarakTea640),
	icedTea: makePhoto(cafeIcedTea320, cafeIcedTea640),
	latte: makePhoto(cafeLatte320, cafeLatte640),
	cortado: makePhoto(cafeCortado320, cafeCortado640),
	guacamole: makePhoto(mexicanGuacamole320, mexicanGuacamole640),
	elote: makePhoto(mexicanElote320, mexicanElote640),
	birriaTacos: makePhoto(mexicanBirriaTacos320, mexicanBirriaTacos640),
	molePoblano: makePhoto(mexicanMolePoblano320, mexicanMolePoblano640),
	churros: makePhoto(mexicanChurros320, mexicanChurros640),
	tresLeches: makePhoto(mexicanTresLeches320, mexicanTresLeches640),
} as const;

export function getDynamicItemPhoto(item: MenuItem, selection: MenuCustomisation): MenuPhoto {
	if (item.id === "classic_smash") {
		if (selection.options.cheese === "none") return MENU_PHOTOS.classicSmashNoCheese;
		if (
			selection.options.patties === "triple" &&
			selection.toggles.includes("bacon")
		) {
			return MENU_PHOTOS.classicSmashTripleBacon;
		}
		return MENU_PHOTOS.classicSmash;
	}
	if (item.id === "truffle_swiss") {
		if (selection.options.cheese === "none") return MENU_PHOTOS.truffleSwissNoCheese;
		return MENU_PHOTOS.truffleSwiss;
	}
	if (item.id === "nashville_chicken") {
		if (selection.options.bun === "lettuce_wrap") return MENU_PHOTOS.nashvilleLettuceWrap;
		return MENU_PHOTOS.nashvilleChicken;
	}
	return item.photo;
}

const SHARED_UI: Record<Locale, MenuUiCopy> = {
	en: {
		demoData: "Demo data",
		allCategories: "All",
		categoriesLabel: "Menu categories",
		customise: "Customise",
		add: "Add",
		addToOrder: "Add to order",
		cancel: "Cancel",
		close: "Close",
		orderSummary: "Your order",
		emptyOrder: "Tap Add on any item to start an order.",
		subtotal: "Subtotal",
		vat: "VAT (15%)",
		total: "Total",
		checkout: "Place order",
		orderConfirmed: "Order confirmed",
		orderNumber: "Order #104",
		readyIn: "Estimated pickup in 12 minutes · Olaya counter",
		startNew: "Start new order",
		launchCta: "Publish store with Petra",
		decreaseQty: (name) => `Decrease ${name} quantity`,
		increaseQty: (name) => `Increase ${name} quantity`,
		without: (label) => `No ${label}`,
		dietaryHeading: "Dietary",
		allergensHeading: "Allergens",
		allergenFree: "Allergen-free",
		allergenLabels: {
			nuts: "nuts",
			dairy: "dairy",
			gluten: "gluten",
			egg: "egg",
			sesame: "sesame",
		},
		exclusionReasons: {
			pork: "Contains pork",
			alcohol: "Contains alcohol",
			notKosher: "Not kosher",
			notVegan: "Not vegan",
			containsAllergen: (label) => `Contains ${label}`,
		},
	},
	ar: {
		demoData: "بيانات تجريبية",
		allCategories: "الكل",
		categoriesLabel: "أقسام القائمة",
		customise: "تخصيص",
		add: "إضافة",
		addToOrder: "إضافة إلى الطلب",
		cancel: "إلغاء",
		close: "إغلاق",
		orderSummary: "طلبك",
		emptyOrder: "اضغط على إضافة في أي صنف لبدء الطلب.",
		subtotal: "المجموع الفرعي",
		vat: "الضريبة (١٥٪)",
		total: "الإجمالي",
		checkout: "تأكيد الطلب",
		orderConfirmed: "تم تأكيد الطلب",
		orderNumber: "طلب رقم #١٠٤",
		readyIn: "الاستلام المتوقع خلال ١٢ دقيقة · فرع العليا",
		startNew: "طلب جديد",
		launchCta: "انشر المتجر مع بترا",
		decreaseQty: (name) => `تقليل كمية ${name}`,
		increaseQty: (name) => `زيادة كمية ${name}`,
		without: (label) => `بدون ${label}`,
		dietaryHeading: "النظام الغذائي",
		allergensHeading: "مسببات الحساسية",
		allergenFree: "خالٍ من مسببات الحساسية",
		allergenLabels: {
			nuts: "مكسرات",
			dairy: "ألبان",
			gluten: "غلوتين",
			egg: "بيض",
			sesame: "سمسم",
		},
		exclusionReasons: {
			pork: "يحتوي على لحم خنزير",
			alcohol: "يحتوي على كحول",
			notKosher: "غير كوشر",
			notVegan: "غير نباتي صرف",
			containsAllergen: (label) => `يحتوي على ${label}`,
		},
	},
};

const BURGERS_MENUS: Record<Locale, MenuDefinition> = {
	en: {
		kind: "burgers",
		brand: "Night Griddle",
		subtitle: "Olaya, Riyadh · Open till 03:00 · Tap to customise",
		defaultCategory: "burgers",
		categories: [
			{ id: "burgers", label: "Burgers" },
			{ id: "sides", label: "Sides" },
			{ id: "drinks", label: "Drinks" },
		],
		items: [
			{
				id: "classic_smash",
				category: "burgers",
				categoryLabel: "Burgers",
				name: "Classic Smash",
				tagline: "Lacy seared beef, American cheese, pickles, lettuce & house sauce",
				price: 34,
				badge: "Research pick",
				photo: MENU_PHOTOS.classicSmash,
				customisable: true,
				defaults: {
					options: { patties: "double", cheese: "american", heat: "mild", bun: "brioche" },
					toggles: ["pickles", "lettuce", "tomato", "onions", "sauce"],
				},
			},
			{
				id: "truffle_swiss",
				category: "burgers",
				categoryLabel: "Burgers",
				name: "Truffle Swiss",
				tagline: "Seared beef, melted Swiss, cremini mushrooms, onions & truffle aioli",
				price: 42,
				photo: MENU_PHOTOS.truffleSwiss,
				customisable: true,
				defaults: {
					options: { patties: "single", cheese: "swiss", heat: "mild", bun: "brioche" },
					toggles: ["mushrooms", "onions", "sauce"],
				},
			},
			{
				id: "nashville_chicken",
				category: "burgers",
				categoryLabel: "Burgers",
				name: "Nashville Crispy",
				tagline: "Spiced buttermilk chicken, pickles, crisp lettuce & comeback sauce",
				price: 38,
				photo: MENU_PHOTOS.nashvilleChicken,
				customisable: true,
				defaults: {
					options: { patties: "single", cheese: "none", heat: "spicy", bun: "brioche" },
					toggles: ["pickles", "lettuce", "sauce"],
				},
			},
			{
				id: "smoky_bbq",
				category: "burgers",
				categoryLabel: "Burgers",
				name: "Smoky BBQ Bacon",
				tagline: "Chargrilled beef, sharp cheddar, smoked beef bacon, onions & BBQ glaze",
				price: 44,
				photo: MENU_PHOTOS.smokyBbq,
				customisable: true,
				defaults: {
					options: { patties: "single", cheese: "cheddar", heat: "medium", bun: "brioche" },
					toggles: ["bacon", "onions", "pickles", "sauce"],
				},
			},
			{
				id: "fries",
				category: "sides",
				categoryLabel: "Sides",
				name: "Crispy Fries",
				tagline: "Skin-on shoestring potatoes, sea salt",
				price: 14,
				photo: MENU_PHOTOS.fries,
				customisable: false,
				defaults: { options: {}, toggles: [] },
			},
			{
				id: "mashed_potato",
				category: "sides",
				categoryLabel: "Sides",
				name: "Mashed Potato",
				tagline: "Whipped Yukon potatoes with pepper gravy",
				price: 16,
				photo: MENU_PHOTOS.mashedPotato,
				customisable: false,
				defaults: { options: {}, toggles: [] },
			},
			{
				id: "apple_pie",
				category: "sides",
				categoryLabel: "Sides",
				name: "Warm Apple Pie",
				tagline: "Cinnamon-spiced filling in a crisp pastry pocket",
				price: 14,
				photo: MENU_PHOTOS.applePie,
				customisable: false,
				defaults: { options: {}, toggles: [] },
			},
			{
				id: "cola",
				category: "drinks",
				categoryLabel: "Drinks",
				name: "Cola",
				tagline: "Chilled 330 ml",
				price: 9,
				photo: MENU_PHOTOS.cola,
				customisable: false,
				defaults: { options: {}, toggles: [] },
			},
			{
				id: "sprite",
				category: "drinks",
				categoryLabel: "Drinks",
				name: "Lemon-Lime Soda",
				tagline: "Chilled 330 ml",
				price: 9,
				photo: MENU_PHOTOS.sprite,
				customisable: false,
				defaults: { options: {}, toggles: [] },
			},
			{
				id: "sparkling_water",
				category: "drinks",
				categoryLabel: "Drinks",
				name: "Sparkling Water",
				tagline: "Chilled glass bottle",
				price: 10,
				photo: MENU_PHOTOS.sparklingWater,
				customisable: false,
				defaults: { options: {}, toggles: [] },
			},
			{
				id: "milkshake",
				category: "drinks",
				categoryLabel: "Drinks",
				name: "Vanilla Bean Milkshake",
				tagline: "Hand-spun ice cream, cold whole milk",
				price: 19,
				photo: MENU_PHOTOS.milkshake,
				customisable: false,
				defaults: { options: {}, toggles: [] },
			},
		],
		optionGroups: [
			{
				id: "patties",
				label: "Patties",
				choices: [
					{ id: "single", label: "Single", delta: -4 },
					{ id: "double", label: "Double", delta: 0 },
					{ id: "triple", label: "Triple", delta: 8 },
				],
			},
			{
				id: "cheese",
				label: "Cheese",
				choices: [
					{ id: "american", label: "American" },
					{ id: "swiss", label: "Swiss" },
					{ id: "cheddar", label: "Cheddar" },
					{ id: "none", label: "No cheese" },
				],
			},
			{
				id: "heat",
				label: "Heat",
				choices: [
					{ id: "mild", label: "Mild" },
					{ id: "medium", label: "Medium" },
					{ id: "spicy", label: "Spicy" },
				],
			},
			{
				id: "bun",
				label: "Bun",
				choices: [
					{ id: "brioche", label: "Brioche" },
					{ id: "lettuce_wrap", label: "Lettuce wrap" },
					{ id: "gluten_free", label: "Gluten-free" },
				],
			},
		],
		togglesLabel: "Toppings",
		toggles: [
			{ id: "pickles", label: "House pickles", delta: 0 },
			{ id: "lettuce", label: "Crisp lettuce", delta: 0 },
			{ id: "tomato", label: "Roma tomato", delta: 0 },
			{ id: "onions", label: "Grilled onions", delta: 0 },
			{ id: "bacon", label: "Smoked beef bacon", delta: 6 },
			{ id: "mushrooms", label: "Cremini mushrooms", delta: 4 },
			{ id: "jalapenos", label: "Jalapeños", delta: 0 },
			{ id: "sauce", label: "House sauce", delta: 0 },
		],
		ui: SHARED_UI.en,
	},
	ar: {
		kind: "burgers",
		brand: "نايت غريدل",
		subtitle: "العليا، الرياض · مفتوح حتى ٠٣:٠٠ · اضغط للتخصيص",
		defaultCategory: "burgers",
		categories: [
			{ id: "burgers", label: "البرجر" },
			{ id: "sides", label: "الإضافات" },
			{ id: "drinks", label: "المشروبات" },
		],
		items: [
			{
				id: "classic_smash",
				category: "burgers",
				categoryLabel: "البرجر",
				name: "كلاسيك سماش",
				tagline: "لحم محمّر مقرمش، جبنة أمريكية، مخلل، خس وصلصة البيت",
				price: 34,
				badge: "توصية البحث",
				photo: MENU_PHOTOS.classicSmash,
				customisable: true,
				defaults: {
					options: { patties: "double", cheese: "american", heat: "mild", bun: "brioche" },
					toggles: ["pickles", "lettuce", "tomato", "onions", "sauce"],
				},
			},
			{
				id: "truffle_swiss",
				category: "burgers",
				categoryLabel: "البرجر",
				name: "ترافل سويس",
				tagline: "لحم محمّر، جبنة سويسرية، فطر كريميني، بصل وصلصة الترافل",
				price: 42,
				photo: MENU_PHOTOS.truffleSwiss,
				customisable: true,
				defaults: {
					options: { patties: "single", cheese: "swiss", heat: "mild", bun: "brioche" },
					toggles: ["mushrooms", "onions", "sauce"],
				},
			},
			{
				id: "nashville_chicken",
				category: "burgers",
				categoryLabel: "البرجر",
				name: "ناشفيل كريسبي",
				tagline: "دجاج متبّل مقرمش، مخلل، خس طازج وصلصة كَمباك",
				price: 38,
				photo: MENU_PHOTOS.nashvilleChicken,
				customisable: true,
				defaults: {
					options: { patties: "single", cheese: "none", heat: "spicy", bun: "brioche" },
					toggles: ["pickles", "lettuce", "sauce"],
				},
			},
			{
				id: "smoky_bbq",
				category: "burgers",
				categoryLabel: "البرجر",
				name: "سموكي باربكيو",
				tagline: "لحم مشوي، شيدر، لحم مقدد مدخّن، بصل وصلصة باربكيو",
				price: 44,
				photo: MENU_PHOTOS.smokyBbq,
				customisable: true,
				defaults: {
					options: { patties: "single", cheese: "cheddar", heat: "medium", bun: "brioche" },
					toggles: ["bacon", "onions", "pickles", "sauce"],
				},
			},
			{
				id: "fries",
				category: "sides",
				categoryLabel: "الإضافات",
				name: "بطاطس مقرمشة",
				tagline: "بطاطس رفيعة بقشرها مع ملح بحري",
				price: 14,
				photo: MENU_PHOTOS.fries,
				customisable: false,
				defaults: { options: {}, toggles: [] },
			},
			{
				id: "mashed_potato",
				category: "sides",
				categoryLabel: "الإضافات",
				name: "بطاطس مهروسة",
				tagline: "بطاطس كريمية مع صلصة الفلفل الأسود",
				price: 16,
				photo: MENU_PHOTOS.mashedPotato,
				customisable: false,
				defaults: { options: {}, toggles: [] },
			},
			{
				id: "apple_pie",
				category: "sides",
				categoryLabel: "الإضافات",
				name: "فطيرة التفاح الدافئة",
				tagline: "حشوة تفاح بالقرفة في عجينة مقرمشة",
				price: 14,
				photo: MENU_PHOTOS.applePie,
				customisable: false,
				defaults: { options: {}, toggles: [] },
			},
			{
				id: "cola",
				category: "drinks",
				categoryLabel: "المشروبات",
				name: "كولا",
				tagline: "باردة ٣٣٠ مل",
				price: 9,
				photo: MENU_PHOTOS.cola,
				customisable: false,
				defaults: { options: {}, toggles: [] },
			},
			{
				id: "sprite",
				category: "drinks",
				categoryLabel: "المشروبات",
				name: "صودا ليمون",
				tagline: "باردة ٣٣٠ مل",
				price: 9,
				photo: MENU_PHOTOS.sprite,
				customisable: false,
				defaults: { options: {}, toggles: [] },
			},
			{
				id: "sparkling_water",
				category: "drinks",
				categoryLabel: "المشروبات",
				name: "مياه فوارة",
				tagline: "زجاجة باردة",
				price: 10,
				photo: MENU_PHOTOS.sparklingWater,
				customisable: false,
				defaults: { options: {}, toggles: [] },
			},
			{
				id: "milkshake",
				category: "drinks",
				categoryLabel: "المشروبات",
				name: "ميلك شيك فانيليا",
				tagline: "آيس كريم مخفوق مع حليب بارد",
				price: 19,
				photo: MENU_PHOTOS.milkshake,
				customisable: false,
				defaults: { options: {}, toggles: [] },
			},
		],
		optionGroups: [
			{
				id: "patties",
				label: "الشرائح",
				choices: [
					{ id: "single", label: "سنجل", delta: -4 },
					{ id: "double", label: "دبل", delta: 0 },
					{ id: "triple", label: "تريبل", delta: 8 },
				],
			},
			{
				id: "cheese",
				label: "الجبنة",
				choices: [
					{ id: "american", label: "أمريكية" },
					{ id: "swiss", label: "سويسرية" },
					{ id: "cheddar", label: "شيدر" },
					{ id: "none", label: "بدون" },
				],
			},
			{
				id: "heat",
				label: "الحرارة",
				choices: [
					{ id: "mild", label: "عادي" },
					{ id: "medium", label: "متوسط" },
					{ id: "spicy", label: "حار" },
				],
			},
			{
				id: "bun",
				label: "الخبز",
				choices: [
					{ id: "brioche", label: "بريوش" },
					{ id: "lettuce_wrap", label: "لفافة خس" },
					{ id: "gluten_free", label: "خالٍ من الغلوتين" },
				],
			},
		],
		togglesLabel: "الإضافات",
		toggles: [
			{ id: "pickles", label: "مخلل البيت", delta: 0 },
			{ id: "lettuce", label: "خس طازج", delta: 0 },
			{ id: "tomato", label: "طماطم", delta: 0 },
			{ id: "onions", label: "بصل مشوي", delta: 0 },
			{ id: "bacon", label: "لحم مقدد مدخّن", delta: 6 },
			{ id: "mushrooms", label: "فطر كريميني", delta: 4 },
			{ id: "jalapenos", label: "هالابينو", delta: 0 },
			{ id: "sauce", label: "صلصة البيت", delta: 0 },
		],
		ui: SHARED_UI.ar,
	},
};

const CAFE_MENUS: Record<Locale, MenuDefinition> = {
	en: {
		kind: "cafe",
		brand: "Dunes Roastery",
		subtitle: "Olaya, Riyadh · Specialty coffee, matcha & karak · Tap to customise",
		defaultCategory: "all",
		categories: [
			{ id: "tea", label: "Tea & Matcha" },
			{ id: "coffee", label: "Espresso" },
		],
		items: [
			{
				id: "matcha",
				category: "tea",
				categoryLabel: "Tea & Matcha",
				name: "Ceremonial Matcha",
				tagline: "Ceremonial grade matcha whisked silky smooth",
				price: 22,
				photo: MENU_PHOTOS.matcha,
				customisable: true,
				defaults: {
					options: { temp: "iced", milk: "oat", sugar: "less", caffeine: "regular" },
					toggles: [],
				},
			},
			{
				id: "karak_tea",
				category: "tea",
				categoryLabel: "Tea & Matcha",
				name: "Karak Tea",
				tagline: "Slow-simmered cardamom & saffron spiced milk tea",
				price: 16,
				photo: MENU_PHOTOS.karakTea,
				customisable: true,
				defaults: {
					options: { temp: "hot", milk: "whole", sugar: "regular", caffeine: "regular" },
					toggles: [],
				},
			},
			{
				id: "iced_tea",
				category: "tea",
				categoryLabel: "Tea & Matcha",
				name: "Citrus Iced Tea",
				tagline: "Crisp brewed amber tea with fresh lemon & mint",
				price: 15,
				photo: MENU_PHOTOS.icedTea,
				customisable: true,
				defaults: {
					options: { temp: "iced", milk: "none", sugar: "less", caffeine: "regular" },
					toggles: [],
				},
			},
			{
				id: "latte",
				category: "coffee",
				categoryLabel: "Espresso",
				name: "Velvet Latte",
				tagline: "Double-shot espresso with velvety microfoam",
				price: 19,
				photo: MENU_PHOTOS.latte,
				customisable: true,
				defaults: {
					options: { temp: "hot", milk: "whole", sugar: "none", caffeine: "regular" },
					toggles: [],
				},
			},
			{
				id: "cortado",
				category: "coffee",
				categoryLabel: "Espresso",
				name: "Cortado",
				tagline: "Equal parts rich espresso & warm steamed milk",
				price: 17,
				photo: MENU_PHOTOS.cortado,
				customisable: true,
				defaults: {
					options: { temp: "hot", milk: "whole", sugar: "none", caffeine: "regular" },
					toggles: [],
				},
			},
		],
		optionGroups: [
			{
				id: "temp",
				label: "Temperature",
				choices: [
					{ id: "hot", label: "Hot" },
					{ id: "iced", label: "Iced" },
				],
			},
			{
				id: "milk",
				label: "Milk",
				choices: [
					{ id: "whole", label: "Whole", delta: 0 },
					{ id: "oat", label: "Oat", delta: 3 },
					{ id: "almond", label: "Almond", delta: 3 },
					{ id: "none", label: "No milk", delta: 0 },
				],
			},
			{
				id: "sugar",
				label: "Sweetness",
				choices: [
					{ id: "none", label: "None" },
					{ id: "less", label: "Less" },
					{ id: "regular", label: "Regular" },
					{ id: "extra", label: "Extra" },
				],
			},
			{
				id: "caffeine",
				label: "Caffeine",
				choices: [
					{ id: "regular", label: "Regular", delta: 0 },
					{ id: "decaf", label: "Decaf", delta: 0 },
					{ id: "extra_shot", label: "Extra shot", delta: 5 },
				],
			},
		],
		togglesLabel: "Extras",
		toggles: [
			{ id: "extra_ice", label: "Extra ice", delta: 0 },
			{ id: "vanilla_syrup", label: "Vanilla syrup", delta: 3 },
		],
		ui: SHARED_UI.en,
	},
	ar: {
		kind: "cafe",
		brand: "محمصة الكثبان",
		subtitle: "العليا، الرياض · قهوة مختصة وماتشا وكرك · اضغط للتخصيص",
		defaultCategory: "all",
		categories: [
			{ id: "tea", label: "الشاي والماتشا" },
			{ id: "coffee", label: "الإسبريسو" },
		],
		items: [
			{
				id: "matcha",
				category: "tea",
				categoryLabel: "الشاي والماتشا",
				name: "ماتشا احتفالية",
				tagline: "ماتشا فاخرة مخفوقة بقوام ناعم متجانس",
				price: 22,
				photo: MENU_PHOTOS.matcha,
				customisable: true,
				defaults: {
					options: { temp: "iced", milk: "oat", sugar: "less", caffeine: "regular" },
					toggles: [],
				},
			},
			{
				id: "karak_tea",
				category: "tea",
				categoryLabel: "الشاي والماتشا",
				name: "شاي كرك",
				tagline: "شاي بالحليب مطهو على نار هادئة بالهيل والزعفران",
				price: 16,
				photo: MENU_PHOTOS.karakTea,
				customisable: true,
				defaults: {
					options: { temp: "hot", milk: "whole", sugar: "regular", caffeine: "regular" },
					toggles: [],
				},
			},
			{
				id: "iced_tea",
				category: "tea",
				categoryLabel: "الشاي والماتشا",
				name: "شاي مثلج بالحمضيات",
				tagline: "شاي عنبري بارد مع ليمون طازج ونعناع",
				price: 15,
				photo: MENU_PHOTOS.icedTea,
				customisable: true,
				defaults: {
					options: { temp: "iced", milk: "none", sugar: "less", caffeine: "regular" },
					toggles: [],
				},
			},
			{
				id: "latte",
				category: "coffee",
				categoryLabel: "الإسبريسو",
				name: "لاتيه مخملي",
				tagline: "جرعتا إسبريسو مع رغوة حليب ناعمة",
				price: 19,
				photo: MENU_PHOTOS.latte,
				customisable: true,
				defaults: {
					options: { temp: "hot", milk: "whole", sugar: "none", caffeine: "regular" },
					toggles: [],
				},
			},
			{
				id: "cortado",
				category: "coffee",
				categoryLabel: "الإسبريسو",
				name: "كورتادو",
				tagline: "نسب متساوية من الإسبريسو الغني والحليب المبخّر",
				price: 17,
				photo: MENU_PHOTOS.cortado,
				customisable: true,
				defaults: {
					options: { temp: "hot", milk: "whole", sugar: "none", caffeine: "regular" },
					toggles: [],
				},
			},
		],
		optionGroups: [
			{
				id: "temp",
				label: "الحرارة",
				choices: [
					{ id: "hot", label: "ساخن" },
					{ id: "iced", label: "مثلج" },
				],
			},
			{
				id: "milk",
				label: "الحليب",
				choices: [
					{ id: "whole", label: "كامل الدسم", delta: 0 },
					{ id: "oat", label: "شوفان", delta: 3 },
					{ id: "almond", label: "لوز", delta: 3 },
					{ id: "none", label: "بدون حليب", delta: 0 },
				],
			},
			{
				id: "sugar",
				label: "الحلاوة",
				choices: [
					{ id: "none", label: "بدون" },
					{ id: "less", label: "خفيف" },
					{ id: "regular", label: "عادي" },
					{ id: "extra", label: "زيادة" },
				],
			},
			{
				id: "caffeine",
				label: "الكافيين",
				choices: [
					{ id: "regular", label: "عادي", delta: 0 },
					{ id: "decaf", label: "منزوع", delta: 0 },
					{ id: "extra_shot", label: "شوت إضافي", delta: 5 },
				],
			},
		],
		togglesLabel: "إضافات",
		toggles: [
			{ id: "extra_ice", label: "ثلج إضافي", delta: 0 },
			{ id: "vanilla_syrup", label: "شراب الفانيليا", delta: 3 },
		],
		ui: SHARED_UI.ar,
	},
};

const CANTINA_MENUS: Record<Locale, MenuDefinition> = {
	en: {
		kind: "cantina",
		brand: "Sol & Comal Cantina",
		subtitle: "Olaya, Riyadh · Tap dietary or allergen filters to highlight safe dishes",
		defaultCategory: "all",
		categories: [
			{ id: "appetizer", label: "Appetizer" },
			{ id: "main", label: "Main" },
			{ id: "dessert", label: "Dessert" },
		],
		dietaryFilters: [
			{ id: "halal", label: "Halal" },
			{ id: "kosher", label: "Kosher" },
			{ id: "no_alcohol", label: "No alcohol" },
			{ id: "no_pork", label: "No pork" },
			{ id: "vegan", label: "Vegan" },
		],
		allergenFilters: [
			{ id: "nuts", label: "No nuts" },
			{ id: "dairy", label: "No dairy" },
			{ id: "gluten", label: "No gluten" },
			{ id: "egg", label: "No egg" },
			{ id: "sesame", label: "No sesame" },
		],
		defaultDietaryFilters: ["halal"],
		items: [
			{
				id: "guacamole",
				category: "appetizer",
				categoryLabel: "Appetizer",
				name: "Tableside Guacamole",
				tagline: "Hand-mashed Hass avocados, roasted jalapeño & warm corn totopos",
				price: 36,
				photo: MENU_PHOTOS.guacamole,
				customisable: true,
				defaults: { options: { spice: "mild" }, toggles: [] },
				dietary: {
					allergens: [],
					containsPork: false,
					containsAlcohol: false,
					isKosher: true,
					isVegan: true,
					note: "Naturally free of top allergens, pork and alcohol.",
				},
			},
			{
				id: "elote",
				category: "appetizer",
				categoryLabel: "Appetizer",
				name: "Elote Street Corn",
				tagline: "Fire-charred sweet corn with chipotle crema, cotija & tajín",
				price: 32,
				photo: MENU_PHOTOS.elote,
				customisable: true,
				defaults: { options: { spice: "medium" }, toggles: [] },
				dietary: {
					allergens: ["dairy", "egg"],
					containsPork: false,
					containsAlcohol: false,
					isKosher: true,
					isVegan: false,
					note: "Contains dairy and egg. Halal & kosher friendly.",
				},
			},
			{
				id: "birria_tacos",
				category: "main",
				categoryLabel: "Main",
				name: "Birria Quesa-Tacos",
				tagline: "3 crispy chile-dipped corn tacos with braised beef & pork carnitas, Oaxaca cheese & consommé",
				price: 46,
				photo: MENU_PHOTOS.birriaTacos,
				customisable: true,
				defaults: { options: { spice: "medium" }, toggles: ["extra_tortillas"] },
				dietary: {
					allergens: ["dairy"],
					containsPork: true,
					containsAlcohol: false,
					isKosher: false,
					isVegan: false,
					note: "Traditional recipe includes pork carnitas and dairy. Beef-only swap available.",
				},
			},
			{
				id: "mole_poblano",
				category: "main",
				categoryLabel: "Main",
				name: "Chicken Mole Poblano",
				tagline: "Braised halal chicken glazed in 24-ingredient Oaxacan chocolate-chile mole",
				price: 68,
				photo: MENU_PHOTOS.molePoblano,
				customisable: true,
				defaults: { options: { spice: "medium" }, toggles: ["extra_tortillas"] },
				dietary: {
					allergens: ["nuts", "sesame"],
					containsPork: false,
					containsAlcohol: false,
					isKosher: true,
					isVegan: false,
					note: "Contains toasted peanuts, almonds & sesame seeds. No pork, dairy or alcohol.",
				},
			},
			{
				id: "churros",
				category: "dessert",
				categoryLabel: "Dessert",
				name: "Churros con Cajeta",
				tagline: "Crisp cinnamon-sugar pastry sticks with warm caramel dip",
				price: 30,
				photo: MENU_PHOTOS.churros,
				customisable: true,
				defaults: { options: { spice: "mild" }, toggles: [] },
				dietary: {
					allergens: ["gluten", "dairy", "egg"],
					containsPork: false,
					containsAlcohol: false,
					isKosher: true,
					isVegan: false,
					note: "Contains wheat gluten, dairy and egg. Alcohol-free.",
				},
			},
			{
				id: "tres_leches",
				category: "dessert",
				categoryLabel: "Dessert",
				name: "Rum Tres Leches Cake",
				tagline: "Sponge cake soaked in three milks & aged dark rum with vanilla cream",
				price: 34,
				photo: MENU_PHOTOS.tresLeches,
				customisable: true,
				defaults: { options: { spice: "mild" }, toggles: [] },
				dietary: {
					allergens: ["gluten", "dairy", "egg"],
					containsPork: false,
					containsAlcohol: true,
					isKosher: true,
					isVegan: false,
					note: "Contains alcohol (rum soak), dairy, gluten and egg. Not Halal.",
				},
			},
		],
		optionGroups: [
			{
				id: "spice",
				label: "Spice level",
				choices: [
					{ id: "mild", label: "Mild" },
					{ id: "medium", label: "Medium" },
					{ id: "spicy", label: "Spicy" },
				],
			},
		],
		togglesLabel: "Extras",
		toggles: [
			{ id: "extra_tortillas", label: "Extra corn tortillas", delta: 0 },
			{ id: "extra_lime", label: "Fresh lime & salsa verde", delta: 0 },
		],
		ui: SHARED_UI.en,
	},
	ar: {
		kind: "cantina",
		brand: "كانتينا سول وكومال",
		subtitle: "العليا، الرياض · اختر فلاتر النظام الغذائي أو الحساسية لإبراز الأطباق المناسبة",
		defaultCategory: "all",
		categories: [
			{ id: "appetizer", label: "مقبلات" },
			{ id: "main", label: "أطباق رئيسية" },
			{ id: "dessert", label: "حلويات" },
		],
		dietaryFilters: [
			{ id: "halal", label: "حلال" },
			{ id: "kosher", label: "كوشر" },
			{ id: "no_alcohol", label: "بدون كحول" },
			{ id: "no_pork", label: "بدون لحم خنزير" },
			{ id: "vegan", label: "نباتي صرف" },
		],
		allergenFilters: [
			{ id: "nuts", label: "بدون مكسرات" },
			{ id: "dairy", label: "بدون ألبان" },
			{ id: "gluten", label: "بدون غلوتين" },
			{ id: "egg", label: "بدون بيض" },
			{ id: "sesame", label: "بدون سمسم" },
		],
		defaultDietaryFilters: ["halal"],
		items: [
			{
				id: "guacamole",
				category: "appetizer",
				categoryLabel: "مقبلات",
				name: "غواكامولي طازج",
				tagline: "أفوكادو هاس مهروس يدوياً مع هالابينو مشوي ورقائق ذرة دافئة",
				price: 36,
				photo: MENU_PHOTOS.guacamole,
				customisable: true,
				defaults: { options: { spice: "mild" }, toggles: [] },
				dietary: {
					allergens: [],
					containsPork: false,
					containsAlcohol: false,
					isKosher: true,
					isVegan: true,
					note: "خالٍ طبيعياً من أبرز مسببات الحساسية ولحم الخنزير والكحول.",
				},
			},
			{
				id: "elote",
				category: "appetizer",
				categoryLabel: "مقبلات",
				name: "ذرة إيلوتي المشوية",
				tagline: "ذرة حلوة مشوية على النار مع كريمة تشيبوتلي وجبنة كوتيخا وتاهين",
				price: 32,
				photo: MENU_PHOTOS.elote,
				customisable: true,
				defaults: { options: { spice: "medium" }, toggles: [] },
				dietary: {
					allergens: ["dairy", "egg"],
					containsPork: false,
					containsAlcohol: false,
					isKosher: true,
					isVegan: false,
					note: "يحتوي على الألبان والبيض. مناسب للحلال والكوشر.",
				},
			},
			{
				id: "birria_tacos",
				category: "main",
				categoryLabel: "أطباق رئيسية",
				name: "بيريا كيسا-تاكو",
				tagline: "٣ قطع تاكو ذرة مقرمشة بلحم بقري ولحم خنزير وجبنة أواكساكا مع مرق البيريا",
				price: 46,
				photo: MENU_PHOTOS.birriaTacos,
				customisable: true,
				defaults: { options: { spice: "medium" }, toggles: ["extra_tortillas"] },
				dietary: {
					allergens: ["dairy"],
					containsPork: true,
					containsAlcohol: false,
					isKosher: false,
					isVegan: false,
					note: "الوصفة التقليدية تحتوي على لحم خنزير وألبان. يتوفر بديل باللحم البقري فقط.",
				},
			},
			{
				id: "mole_poblano",
				category: "main",
				categoryLabel: "أطباق رئيسية",
				name: "دجاج مولي بوبلانو",
				tagline: "دجاج حلال مطهو ببطء في صلصة مولي أواكساكا بالشوكولاتة والفلفل",
				price: 68,
				photo: MENU_PHOTOS.molePoblano,
				customisable: true,
				defaults: { options: { spice: "medium" }, toggles: ["extra_tortillas"] },
				dietary: {
					allergens: ["nuts", "sesame"],
					containsPork: false,
					containsAlcohol: false,
					isKosher: true,
					isVegan: false,
					note: "يحتوي على الفول السوداني واللوز وبذور السمسم. خالٍ من الخنزير والألبان والكحول.",
				},
			},
			{
				id: "churros",
				category: "dessert",
				categoryLabel: "حلويات",
				name: "تشوروز بالكراميل",
				tagline: "أصابع عجين مقرمشة بالسكر والقرفة مع صلصة كراميل دافئة",
				price: 30,
				photo: MENU_PHOTOS.churros,
				customisable: true,
				defaults: { options: { spice: "mild" }, toggles: [] },
				dietary: {
					allergens: ["gluten", "dairy", "egg"],
					containsPork: false,
					containsAlcohol: false,
					isKosher: true,
					isVegan: false,
					note: "يحتوي على غلوتين القمح والألبان والبيض. خالٍ من الكحول.",
				},
			},
			{
				id: "tres_leches",
				category: "dessert",
				categoryLabel: "حلويات",
				name: "كيك تريس ليتشيس بالرم",
				tagline: "كيك إسفنجي مشرّب بثلاثة أنواع حليب مع رم داكن وكريمة فانيليا",
				price: 34,
				photo: MENU_PHOTOS.tresLeches,
				customisable: true,
				defaults: { options: { spice: "mild" }, toggles: [] },
				dietary: {
					allergens: ["gluten", "dairy", "egg"],
					containsPork: false,
					containsAlcohol: true,
					isKosher: true,
					isVegan: false,
					note: "يحتوي على كحول وألبان وغلوتين وبيض. غير حلال.",
				},
			},
		],
		optionGroups: [
			{
				id: "spice",
				label: "درجة الحرارة",
				choices: [
					{ id: "mild", label: "خفيف" },
					{ id: "medium", label: "متوسط" },
					{ id: "spicy", label: "حار" },
				],
			},
		],
		togglesLabel: "إضافات",
		toggles: [
			{ id: "extra_tortillas", label: "تورتيلا ذرة إضافية", delta: 0 },
			{ id: "extra_lime", label: "ليمون طازج وصلصة خضراء", delta: 0 },
		],
		ui: SHARED_UI.ar,
	},
};

export function getMenu(kind: MenuKind, locale: Locale): MenuDefinition {
	if (kind === "cafe") return CAFE_MENUS[locale];
	if (kind === "cantina") return CANTINA_MENUS[locale];
	return BURGERS_MENUS[locale];
}

export function getInitialOrderSeeds(kind: MenuKind): readonly OrderSeed[] {
	if (kind === "cafe") {
		return [
			{
				itemId: "matcha",
				customisation: { options: { temp: "iced", milk: "oat", sugar: "less", caffeine: "regular" }, toggles: [] },
				quantity: 1,
			},
			{
				itemId: "karak_tea",
				customisation: { options: { temp: "hot", milk: "whole", sugar: "regular", caffeine: "regular" }, toggles: [] },
				quantity: 1,
			},
		];
	}
	if (kind === "cantina") {
		return [
			{
				itemId: "guacamole",
				customisation: { options: { spice: "mild" }, toggles: [] },
				quantity: 1,
			},
			{
				itemId: "mole_poblano",
				customisation: { options: { spice: "medium" }, toggles: ["extra_tortillas"] },
				quantity: 1,
			},
		];
	}
	return [
		{
			itemId: "classic_smash",
			customisation: {
				options: { patties: "double", cheese: "american", heat: "mild", bun: "brioche" },
				toggles: ["pickles", "lettuce", "tomato", "onions", "sauce"],
			},
			quantity: 1,
		},
		{
			itemId: "truffle_swiss",
			customisation: {
				options: { patties: "single", cheese: "swiss", heat: "mild", bun: "brioche" },
				toggles: ["mushrooms", "onions", "sauce"],
			},
			quantity: 1,
		},
		{
			itemId: "fries",
			customisation: { options: {}, toggles: [] },
			quantity: 1,
		},
		{
			itemId: "cola",
			customisation: { options: {}, toggles: [] },
			quantity: 1,
		},
	];
}
```

### menu/MenuKiosk.tsx

```tsx
import { Icon } from "@tensquads/ui/icons";
import {
	Badge,
	Button,
	Card,
	Drawer,
	DrawerBackdrop,
	DrawerClose,
	DrawerContent,
	DrawerDescription,
	DrawerTitle,
	SegmentedControl,
	SegmentedControlIndicator,
	SegmentedControlItem,
	Squadmate,
	Switch,
	SwitchThumb,
} from "@tensquads/ui/react";
import type { Locale } from "@tensquads/ui/schemas";
import { useEffect, useId, useRef, useState } from "react";
import {
	type AllergenId,
	type DietaryRuleId,
	getDynamicItemPhoto,
	getInitialOrderSeeds,
	getMenu,
	type MenuCustomisation,
	type MenuItem,
	type MenuKind,
} from "../data/menus.js";
import {
	addOrderItem,
	buildInitialOrder,
	calculateOrderTotals,
	calculateUnitPrice,
	customisationPriceLabel,
	filterItemsByCategory,
	formatNumber,
	formatSar,
	getExclusionReasons,
	type OrderLineItem,
	type OrderTotals,
	summarizeCustomisation,
	updateOrderQuantity,
} from "./menu-logic.js";

export interface ConfirmedOrder {
	readonly menu: MenuKind;
	readonly lines: readonly OrderLineItem[];
	readonly totals: OrderTotals;
}

export interface MenuKioskProps {
	readonly menu: MenuKind;
	readonly locale?: Locale;
	readonly initialItems?: readonly OrderLineItem[];
	readonly onCheckout?: (order: ConfirmedOrder) => void;
	readonly onPublish?: () => void;
	readonly onStartNewOrder?: () => void;
	readonly className?: string;
}

function getItemById(items: readonly MenuItem[], itemId: string): MenuItem | undefined {
	return items.find((item) => item.id === itemId);
}

export function MenuKiosk({
	menu,
	locale = "en",
	initialItems,
	onCheckout,
	onPublish,
	onStartNewOrder,
	className,
}: MenuKioskProps) {
	const menuDef = getMenu(menu, locale);
	const uid = useId();

	const [category, setCategory] = useState<string>(menuDef.defaultCategory);
	const [lines, setLines] = useState<OrderLineItem[]>(() =>
		initialItems ? [...initialItems] : buildInitialOrder(menuDef, getInitialOrderSeeds(menu)),
	);
	const [activeDietary, setActiveDietary] = useState<DietaryRuleId[]>(() => [
		...(menuDef.defaultDietaryFilters ?? []),
	]);
	const [activeAllergens, setActiveAllergens] = useState<AllergenId[]>([]);
	const [customisingItemId, setCustomisingItemId] = useState<string | null>(null);
	const [draft, setDraft] = useState<MenuCustomisation>({ options: {}, toggles: [] });
	const [confirmedOrder, setConfirmedOrder] = useState<ConfirmedOrder | null>(null);

	const lastTriggerRef = useRef<HTMLElement | null>(null);

	// Reset local state when switching between menus
	const prevMenuRef = useRef<MenuKind>(menu);
	useEffect(() => {
		if (prevMenuRef.current === menu) return;
		prevMenuRef.current = menu;
		const nextMenu = getMenu(menu, locale);
		setCategory(nextMenu.defaultCategory);
		setLines(initialItems ? [...initialItems] : buildInitialOrder(nextMenu, getInitialOrderSeeds(menu)));
		setActiveDietary([...(nextMenu.defaultDietaryFilters ?? [])]);
		setActiveAllergens([]);
		setCustomisingItemId(null);
		setConfirmedOrder(null);
	}, [menu, locale, initialItems]);

	const totals = calculateOrderTotals(lines);
	const visibleItems = filterItemsByCategory(menuDef.items, category);
	const customisingItem = customisingItemId ? (getItemById(menuDef.items, customisingItemId) ?? null) : null;

	const openCustomise = (item: MenuItem, trigger: HTMLElement | null) => {
		lastTriggerRef.current = trigger;
		setDraft({
			options: { ...item.defaults.options },
			toggles: [...item.defaults.toggles],
		});
		setCustomisingItemId(item.id);
	};

	const closeCustomise = () => {
		setCustomisingItemId(null);
	};

	const handleQuickAdd = (item: MenuItem) => {
		setLines((current) => addOrderItem(current, menuDef, item, item.defaults));
	};

	const handleAddCustomised = () => {
		if (!customisingItem) return;
		setLines((current) => addOrderItem(current, menuDef, customisingItem, draft));
		closeCustomise();
	};

	const handleUpdateQuantity = (key: string, delta: number) => {
		setLines((current) => updateOrderQuantity(current, key, delta));
	};

	const toggleDietary = (rule: DietaryRuleId) => {
		setActiveDietary((current) =>
			current.includes(rule) ? current.filter((item) => item !== rule) : [...current, rule],
		);
	};

	const toggleAllergen = (allergen: AllergenId) => {
		setActiveAllergens((current) =>
			current.includes(allergen) ? current.filter((item) => item !== allergen) : [...current, allergen],
		);
	};

	const handlePlaceOrder = () => {
		if (lines.length === 0) return;
		const snapshot: ConfirmedOrder = {
			menu,
			lines: [...lines],
			totals,
		};
		setConfirmedOrder(snapshot);
		onCheckout?.(snapshot);
	};

	const handleStartNew = () => {
		setConfirmedOrder(null);
		setLines(initialItems ? [...initialItems] : buildInitialOrder(menuDef, getInitialOrderSeeds(menu)));
		onStartNewOrder?.();
	};

	const rootClass = ["ob-kiosk", className].filter(Boolean).join(" ");

	if (confirmedOrder) {
		return (
			<section className={rootClass} aria-label={menuDef.ui.orderConfirmed}>
				<Card className="ob-kiosk__receipt-card">
					<div className="ob-kiosk__receipt-head">
						<Squadmate agent="pisa" state="done" size={48} locale={locale} />
						<div className="ob-kiosk__receipt-meta">
							<Badge tone="success" className="ob-kiosk__confirm-badge">
								<span className="ob-kiosk__icon" aria-hidden="true">
									<Icon name="check" size={14} />
								</span>
								{menuDef.ui.orderConfirmed}
							</Badge>
							<h2 className="ob-kiosk__title">{menuDef.ui.orderNumber}</h2>
							<p className="ob-kiosk__subtitle">{menuDef.ui.readyIn}</p>
						</div>
					</div>

					<ul className="ob-kiosk__order-list">
						{confirmedOrder.lines.map((line) => {
							const item = getItemById(menuDef.items, line.itemId);
							if (!item) return null;
							const summary = summarizeCustomisation(menuDef, item, line.customisation);
							return (
								<li key={line.key} className="ob-kiosk__order-row">
									<div className="ob-kiosk__order-info">
										<div className="ob-kiosk__order-name">
											{formatNumber(line.quantity, locale)} × {item.name}
										</div>
										{summary ? <div className="ob-kiosk__order-mods">{summary}</div> : null}
									</div>
									<span className="ob-kiosk__order-price ob-kiosk__tabular">
										{formatSar(line.unitPrice * line.quantity, locale)}
									</span>
								</li>
							);
						})}
					</ul>

					<div className="ob-kiosk__totals">
						<div className="ob-kiosk__total-row">
							<span>{menuDef.ui.subtotal}</span>
							<span className="ob-kiosk__tabular">{formatSar(confirmedOrder.totals.subtotal, locale)}</span>
						</div>
						<div className="ob-kiosk__total-row">
							<span>{menuDef.ui.vat}</span>
							<span className="ob-kiosk__tabular">{formatSar(confirmedOrder.totals.vat, locale)}</span>
						</div>
						<div className="ob-kiosk__total-row ob-kiosk__total-row--grand">
							<span>{menuDef.ui.total}</span>
							<span className="ob-kiosk__tabular">{formatSar(confirmedOrder.totals.total, locale)}</span>
						</div>
					</div>

					<div className="ob-kiosk__receipt-actions">
						<Button variant="solid" size="lg" className="ob-kiosk__flex-btn" onClick={onPublish}>
							{menuDef.ui.launchCta}
						</Button>
						<Button variant="outline" size="lg" onClick={handleStartNew}>
							{menuDef.ui.startNew}
						</Button>
					</div>
				</Card>
			</section>
		);
	}

	const customisingPhoto = customisingItem ? getDynamicItemPhoto(customisingItem, draft) : null;
	const customisingPrice = customisingItem ? calculateUnitPrice(menuDef, customisingItem, draft) : 0;

	return (
		<section className={rootClass} aria-label={menuDef.brand}>
			<div className="ob-kiosk__head">
				<div className="ob-kiosk__head-copy">
					<h2 className="ob-kiosk__title">{menuDef.brand}</h2>
					<p className="ob-kiosk__subtitle">{menuDef.subtitle}</p>
				</div>
				<div className="ob-kiosk__seg-scroll">
					<SegmentedControl
						aria-label={menuDef.ui.categoriesLabel}
						value={category}
						onValueChange={(next) => {
							if (next) setCategory(next);
						}}
						className="ob-kiosk__seg"
					>
						<SegmentedControlIndicator />
						{menuDef.categories.map((cat) => (
							<SegmentedControlItem key={cat.id} value={cat.id}>
								{cat.label}
							</SegmentedControlItem>
						))}
						<SegmentedControlItem value="all">{menuDef.ui.allCategories}</SegmentedControlItem>
					</SegmentedControl>
				</div>
			</div>

			{menuDef.dietaryFilters && menuDef.allergenFilters ? (
				<Card className="ob-kiosk__filters">
					<div className="ob-kiosk__filter-rows">
						<fieldset className="ob-kiosk__filter-row" aria-label={menuDef.ui.dietaryHeading}>
							<span className="ob-kiosk__filter-label" aria-hidden="true">
								{menuDef.ui.dietaryHeading}
							</span>
							<div className="ob-kiosk__filter-chips">
								{menuDef.dietaryFilters.map((filter) => {
									const pressed = activeDietary.includes(filter.id);
									return (
										<Button
											key={filter.id}
											type="button"
											size="sm"
											pill
											variant={pressed ? "solid" : "outline"}
											aria-pressed={pressed}
											onClick={() => toggleDietary(filter.id)}
										>
											{filter.label}
										</Button>
									);
								})}
							</div>
						</fieldset>
						<fieldset className="ob-kiosk__filter-row" aria-label={menuDef.ui.allergensHeading}>
							<span className="ob-kiosk__filter-label" aria-hidden="true">
								{menuDef.ui.allergensHeading}
							</span>
							<div className="ob-kiosk__filter-chips">
								{menuDef.allergenFilters.map((filter) => {
									const pressed = activeAllergens.includes(filter.id);
									return (
										<Button
											key={filter.id}
											type="button"
											size="sm"
											pill
											variant={pressed ? "solid" : "outline"}
											aria-pressed={pressed}
											onClick={() => toggleAllergen(filter.id)}
										>
											{filter.label}
										</Button>
									);
								})}
							</div>
						</fieldset>
					</div>
				</Card>
			) : null}

			<div className="ob-kiosk__layout">
				<div className="ob-kiosk__grid">
					{visibleItems.map((item) => {
						const exclusions = getExclusionReasons(item, activeDietary, activeAllergens, menuDef.ui);
						const isExcluded = exclusions.length > 0;
						const firstExclusion = exclusions[0];

						return (
							<article
								key={item.id}
								className={`ob-kiosk-card${isExcluded ? " ob-kiosk-card--excluded" : ""}`}
								data-item-id={item.id}
								data-excluded={isExcluded ? "true" : undefined}
							>
								<div className="ob-kiosk-card__media">
									<img
										src={item.photo.src640}
										srcSet={`${item.photo.src320} 320w, ${item.photo.src640} 640w`}
										sizes="(max-width: 520px) 100vw, (max-width: 960px) 50vw, 420px"
										width={item.photo.width}
										height={item.photo.height}
										alt={item.name}
										loading="lazy"
									/>
									{firstExclusion ? (
										<span className="ob-kiosk-card__photo-badge">
											<Badge tone="danger">{firstExclusion}</Badge>
										</span>
									) : item.badge ? (
										<span className="ob-kiosk-card__photo-badge">
											<Badge tone="success">{item.badge}</Badge>
										</span>
									) : null}
								</div>

								<div className="ob-kiosk-card__body">
									<div className="ob-kiosk-card__top">
										<h3 className="ob-kiosk-card__name">{item.name}</h3>
										<span className="ob-kiosk-card__price ob-kiosk__tabular">
											{formatSar(calculateUnitPrice(menuDef, item, item.defaults), locale)}
										</span>
									</div>
									<p className="ob-kiosk-card__desc">{item.tagline}</p>

									{item.dietary ? (
										<div className="ob-kiosk-card__tags">
											<Badge>{item.categoryLabel}</Badge>
											{item.dietary.allergens.length === 0 ? (
												<Badge tone="success">{menuDef.ui.allergenFree}</Badge>
											) : (
												item.dietary.allergens.map((allergen) => (
													<Badge key={allergen} tone="warning">
														{menuDef.ui.allergenLabels[allergen]}
													</Badge>
												))
											)}
										</div>
									) : null}

									<div className="ob-kiosk-card__actions">
										{item.customisable ? (
											<Button
												type="button"
												variant="soft"
												size="sm"
												className="ob-kiosk__flex-btn"
												aria-label={`${menuDef.ui.customise} ${item.name}`}
												onClick={(event) => openCustomise(item, event.currentTarget)}
											>
												{menuDef.ui.customise}
											</Button>
										) : null}
										<Button
											type="button"
											variant="solid"
											size="sm"
											className="ob-kiosk__flex-btn"
											aria-label={`${menuDef.ui.add} ${item.name}`}
											onClick={() => handleQuickAdd(item)}
										>
											<span className="ob-kiosk__icon" aria-hidden="true">
												<Icon name="plus" size={14} />
											</span>
											{menuDef.ui.add}
										</Button>
									</div>
								</div>
							</article>
						);
					})}
				</div>

				<aside className="ob-kiosk__order-aside" aria-label={menuDef.ui.orderSummary}>
					<Card
						title={menuDef.ui.orderSummary}
						count={formatNumber(totals.itemCount, locale)}
						className="ob-kiosk__order-card"
					>
						{lines.length === 0 ? (
							<p className="ob-kiosk__empty">{menuDef.ui.emptyOrder}</p>
						) : (
							<ul className="ob-kiosk__order-list">
								{lines.map((line) => {
									const item = getItemById(menuDef.items, line.itemId);
									if (!item) return null;
									const summary = summarizeCustomisation(menuDef, item, line.customisation);
									return (
										<li key={line.key} className="ob-kiosk__order-row">
											<div className="ob-kiosk__order-info">
												<div className="ob-kiosk__order-name">{item.name}</div>
												{summary ? <div className="ob-kiosk__order-mods">{summary}</div> : null}
											</div>
											<div className="ob-kiosk__qty">
												<button
													type="button"
													className="ob-kiosk__qty-btn"
													aria-label={menuDef.ui.decreaseQty(item.name)}
													onClick={() => handleUpdateQuantity(line.key, -1)}
												>
													−
												</button>
												<span className="ob-kiosk__qty-val ob-kiosk__tabular">
													{formatNumber(line.quantity, locale)}
												</span>
												<button
													type="button"
													className="ob-kiosk__qty-btn"
													aria-label={menuDef.ui.increaseQty(item.name)}
													onClick={() => handleUpdateQuantity(line.key, 1)}
												>
													<span className="ob-kiosk__icon" aria-hidden="true">
														<Icon name="plus" size={14} />
													</span>
												</button>
											</div>
										</li>
									);
								})}
							</ul>
						)}

						<div className="ob-kiosk__totals">
							<div className="ob-kiosk__total-row">
								<span>{menuDef.ui.subtotal}</span>
								<span className="ob-kiosk__tabular">{formatSar(totals.subtotal, locale)}</span>
							</div>
							<div className="ob-kiosk__total-row">
								<span>{menuDef.ui.vat}</span>
								<span className="ob-kiosk__tabular">{formatSar(totals.vat, locale)}</span>
							</div>
							<div className="ob-kiosk__total-row ob-kiosk__total-row--grand">
								<span>{menuDef.ui.total}</span>
								<span className="ob-kiosk__tabular">{formatSar(totals.total, locale)}</span>
							</div>
						</div>

						<Button
							type="button"
							variant="solid"
							size="lg"
							className="ob-kiosk__checkout-btn"
							disabled={lines.length === 0}
							onClick={handlePlaceOrder}
						>
							{menuDef.ui.checkout}
						</Button>
					</Card>
				</aside>
			</div>

			<Drawer
				open={customisingItem !== null}
				onOpenChange={(open) => {
					if (!open) closeCustomise();
				}}
			>
				<DrawerBackdrop />
				<DrawerContent className="ob-kiosk-sheet" finalFocus={() => lastTriggerRef.current}>
					{customisingItem && customisingPhoto ? (
						<>
							<div className="ob-kiosk-sheet__hero">
								<img
									src={customisingPhoto.src640}
									srcSet={`${customisingPhoto.src320} 320w, ${customisingPhoto.src640} 640w`}
									sizes="(max-width: 520px) 100vw, 480px"
									width={customisingPhoto.width}
									height={customisingPhoto.height}
									alt={customisingItem.name}
								/>
							</div>

							<div className="ob-kiosk-sheet__head">
								<div>
									<DrawerTitle>{customisingItem.name}</DrawerTitle>
									<DrawerDescription>{customisingItem.tagline}</DrawerDescription>
								</div>
								<span className="ob-kiosk-sheet__price ob-kiosk__tabular">
									{formatSar(customisingPrice, locale)}
								</span>
							</div>

							<div data-slot="drawer-body" className="ob-kiosk-sheet__body">
								{customisingItem.dietary?.note ? (
									<div
										className={`ob-kiosk-sheet__note${
											customisingItem.dietary.allergens.length === 0 &&
											!customisingItem.dietary.containsPork &&
											!customisingItem.dietary.containsAlcohol
												? " ob-kiosk-sheet__note--safe"
												: ""
										}`}
									>
										{customisingItem.dietary.note}
									</div>
								) : null}

								{menuDef.optionGroups.map((group) => {
									const groupLabelId = `${uid}-${group.id}`;
									const currentValue =
										draft.options[group.id] ?? customisingItem.defaults.options[group.id] ?? "";
									return (
										<div key={group.id} className="ob-kiosk-sheet__group">
											<span id={groupLabelId} className="ob-kiosk-sheet__label">
												{group.label}
											</span>
											<div className="ob-kiosk__seg-scroll">
												<SegmentedControl
													aria-labelledby={groupLabelId}
													value={currentValue}
													onValueChange={(next) => {
														if (!next) return;
														setDraft((prev) => ({
															...prev,
															options: { ...prev.options, [group.id]: next },
														}));
													}}
													className="ob-kiosk__seg"
												>
													<SegmentedControlIndicator />
													{group.choices.map((choice) => (
														<SegmentedControlItem key={choice.id} value={choice.id}>
															{customisationPriceLabel(
																menuDef,
																customisingItem,
																{
																	...customisingItem.defaults,
																	options: {
																		...customisingItem.defaults.options,
																		[group.id]: choice.id,
																	},
																},
																choice.label,
																locale,
															)}
														</SegmentedControlItem>
													))}
												</SegmentedControl>
											</div>
										</div>
									);
								})}

								{menuDef.toggles.length > 0 ? (
									<div className="ob-kiosk-sheet__group">
										<span className="ob-kiosk-sheet__label">{menuDef.togglesLabel}</span>
										<div className="ob-kiosk-sheet__toggles">
											{menuDef.toggles.map((toggle) => {
												const checked = draft.toggles.includes(toggle.id);
												const toggleLabel = customisationPriceLabel(
													menuDef,
													customisingItem,
													{
														...customisingItem.defaults,
														toggles: [...customisingItem.defaults.toggles, toggle.id],
													},
													toggle.label,
													locale,
												);
												const toggleId = `${uid}-toggle-${toggle.id}`;
												return (
													<div key={toggle.id} className="ob-kiosk-sheet__toggle-row">
														<label htmlFor={toggleId} className="ob-kiosk-sheet__toggle-text">
															{toggleLabel}
														</label>
														<Switch
															id={toggleId}
															aria-label={toggle.label}
															checked={checked}
															onCheckedChange={(nextChecked) => {
																setDraft((prev) => ({
																	...prev,
																	toggles: nextChecked
																		? prev.toggles.includes(toggle.id)
																			? prev.toggles
																			: [...prev.toggles, toggle.id]
																		: prev.toggles.filter((id) => id !== toggle.id),
																}));
															}}
														>
															<SwitchThumb />
														</Switch>
													</div>
												);
											})}
										</div>
									</div>
								) : null}
							</div>

							<div data-slot="drawer-actions" className="ob-kiosk-sheet__actions">
								<Button
									type="button"
									variant="solid"
									size="lg"
									className="ob-kiosk__flex-btn"
									onClick={handleAddCustomised}
								>
									{menuDef.ui.addToOrder} · {formatSar(customisingPrice, locale)}
								</Button>
								<DrawerClose render={<Button type="button" variant="outline" size="lg" />}>
									{menuDef.ui.cancel}
								</DrawerClose>
							</div>
						</>
					) : null}
				</DrawerContent>
			</Drawer>
		</section>
	);
}
```

### menu/menu-logic.ts

```ts
import type { Locale } from "@tensquads/ui/schemas";
import type {
	AllergenId,
	DietaryRuleId,
	MenuCustomisation,
	MenuDefinition,
	MenuItem,
	MenuUiCopy,
	OrderSeed,
} from "../data/menus.js";

export const VAT_RATE = 0.15;

export interface OrderLineItem {
	readonly key: string;
	readonly itemId: string;
	readonly unitPrice: number;
	readonly quantity: number;
	readonly customisation: MenuCustomisation;
}

export interface OrderTotals {
	readonly itemCount: number;
	readonly subtotal: number;
	readonly vat: number;
	readonly total: number;
}

function roundCurrency(value: number): number {
	return Math.round(value * 100) / 100;
}

export function buildLineKey(itemId: string, customisation: MenuCustomisation): string {
	const optionPairs = Object.entries(customisation.options)
		.sort(([a], [b]) => a.localeCompare(b))
		.map(([k, v]) => `${k}=${v}`)
		.join("&");
	const toggles = [...customisation.toggles].sort((a, b) => a.localeCompare(b)).join(",");
	return `${itemId}|${optionPairs}|${toggles}`;
}

export function calculateUnitPrice(
	menu: MenuDefinition,
	item: MenuItem,
	customisation: MenuCustomisation,
): number {
	let price = item.price;

	for (const group of menu.optionGroups) {
		const selectedId = customisation.options[group.id] ?? item.defaults.options[group.id];
		if (!selectedId) continue;
		const selectedChoice = group.choices.find((c) => c.id === selectedId);
		const defaultId = item.defaults.options[group.id];
		const defaultChoice = group.choices.find((c) => c.id === defaultId);

		// For Burgers patties, compute delta relative to the item's default patty count
		// so each burger's default configuration matches its base price.
		if (menu.kind === "burgers" && group.id === "patties") {
			const selectedDelta = selectedChoice?.delta ?? 0;
			const defaultDelta = defaultChoice?.delta ?? 0;
			price += selectedDelta - defaultDelta;
		} else {
			price += selectedChoice?.delta ?? 0;
		}
	}

	for (const toggle of menu.toggles) {
		if (toggle.delta === 0) continue;
		const isSelected = customisation.toggles.includes(toggle.id);
		const isDefault = item.defaults.toggles.includes(toggle.id);
		if (isSelected && !isDefault) {
			price += toggle.delta;
		}
	}

	return roundCurrency(Math.max(1, price));
}

export function customisationPriceLabel(
	menu: MenuDefinition,
	item: MenuItem,
	customisation: MenuCustomisation,
	label: string,
	locale: Locale,
): string {
	const delta = roundCurrency(
		calculateUnitPrice(menu, item, customisation) - calculateUnitPrice(menu, item, item.defaults),
	);
	if (delta === 0) return label;
	return `${label} (${delta > 0 ? "+" : "−"}${formatSar(Math.abs(delta), locale)})`;
}

export function buildInitialOrder(menu: MenuDefinition, seeds: readonly OrderSeed[]): OrderLineItem[] {
	const lines: OrderLineItem[] = [];
	for (const seed of seeds) {
		const item = menu.items.find((entry) => entry.id === seed.itemId);
		if (!item || seed.quantity <= 0) continue;
		lines.push({
			key: buildLineKey(item.id, seed.customisation),
			itemId: item.id,
			unitPrice: calculateUnitPrice(menu, item, seed.customisation),
			quantity: seed.quantity,
			customisation: seed.customisation,
		});
	}
	return lines;
}

export function addOrderItem(
	lines: readonly OrderLineItem[],
	menu: MenuDefinition,
	item: MenuItem,
	customisation: MenuCustomisation = item.defaults,
): OrderLineItem[] {
	const key = buildLineKey(item.id, customisation);
	const existing = lines.find((line) => line.key === key);
	if (existing) {
		return lines.map((line) =>
			line.key === key ? { ...line, quantity: line.quantity + 1 } : line,
		);
	}
	const unitPrice = calculateUnitPrice(menu, item, customisation);
	return [
		...lines,
		{
			key,
			itemId: item.id,
			unitPrice,
			quantity: 1,
			customisation,
		},
	];
}

export function updateOrderQuantity(
	lines: readonly OrderLineItem[],
	key: string,
	delta: number,
): OrderLineItem[] {
	const next: OrderLineItem[] = [];
	for (const line of lines) {
		if (line.key !== key) {
			next.push(line);
			continue;
		}
		const qty = line.quantity + delta;
		if (qty > 0) {
			next.push({ ...line, quantity: qty });
		}
	}
	return next;
}

export function calculateOrderTotals(lines: readonly OrderLineItem[]): OrderTotals {
	let itemCount = 0;
	let subtotal = 0;
	for (const line of lines) {
		itemCount += line.quantity;
		subtotal += line.unitPrice * line.quantity;
	}
	const roundedSubtotal = roundCurrency(subtotal);
	const vat = roundCurrency(roundedSubtotal * VAT_RATE);
	const total = roundCurrency(roundedSubtotal + vat);
	return {
		itemCount,
		subtotal: roundedSubtotal,
		vat,
		total,
	};
}

export function getExclusionReasons(
	item: MenuItem,
	activeDietary: readonly DietaryRuleId[],
	activeAllergens: readonly AllergenId[],
	ui: MenuUiCopy,
): string[] {
	const meta = item.dietary;
	if (!meta) return [];
	const reasons: string[] = [];

	const addUnique = (reason: string) => {
		if (!reasons.includes(reason)) reasons.push(reason);
	};

	if (activeDietary.includes("halal")) {
		if (meta.containsPork) addUnique(ui.exclusionReasons.pork);
		if (meta.containsAlcohol) addUnique(ui.exclusionReasons.alcohol);
	}
	if (activeDietary.includes("no_pork") && meta.containsPork) {
		addUnique(ui.exclusionReasons.pork);
	}
	if (activeDietary.includes("no_alcohol") && meta.containsAlcohol) {
		addUnique(ui.exclusionReasons.alcohol);
	}
	if (activeDietary.includes("kosher") && !meta.isKosher) {
		addUnique(ui.exclusionReasons.notKosher);
	}
	if (activeDietary.includes("vegan") && !meta.isVegan) {
		addUnique(ui.exclusionReasons.notVegan);
	}
	for (const allergen of activeAllergens) {
		if (meta.allergens.includes(allergen)) {
			addUnique(ui.exclusionReasons.containsAllergen(ui.allergenLabels[allergen]));
		}
	}
	return reasons;
}

export function filterItemsByCategory(items: readonly MenuItem[], category: string): readonly MenuItem[] {
	if (category === "all") return items;
	return items.filter((item) => item.category === category);
}

export function summarizeCustomisation(
	menu: MenuDefinition,
	item: MenuItem,
	customisation: MenuCustomisation,
): string {
	if (!item.customisable) return "";
	const parts: string[] = [];
	for (const group of menu.optionGroups) {
		const value = customisation.options[group.id];
		if (!value) continue;
		const choice = group.choices.find((c) => c.id === value);
		if (choice) {
			parts.push(choice.label);
		}
	}
	for (const toggle of menu.toggles) {
		const isSelected = customisation.toggles.includes(toggle.id);
		const isDefault = item.defaults.toggles.includes(toggle.id);
		if (isSelected && !isDefault) {
			parts.push(`+ ${toggle.label}`);
		} else if (isDefault && !isSelected) {
			parts.push(menu.ui.without(toggle.label));
		}
	}
	return parts.join(" · ");
}

export function formatSar(amount: number, locale: Locale): string {
	const isInt = Number.isInteger(amount);
	return new Intl.NumberFormat(locale === "ar" ? "ar-EG-u-nu-arab" : "en-US", {
		style: "currency",
		currency: "SAR",
		minimumFractionDigits: isInt ? 0 : 2,
		maximumFractionDigits: isInt ? 0 : 2,
	}).format(amount);
}

export function formatNumber(value: number, locale: Locale): string {
	return new Intl.NumberFormat(locale === "ar" ? "ar-EG-u-nu-arab" : "en-US").format(value);
}
```

### menu/menu-kiosk.css

```css
.ob-kiosk {
	min-inline-size: 0;
	color: var(--ts-text);
	font-family: var(--ts-text-sm-font-family);
	font-size: var(--ts-text-sm-font-size);
	line-height: var(--ts-text-sm-line-height);
}

.ob-kiosk__icon {
	display: inline-block;
	flex: none;
	vertical-align: middle;
}

.ob-kiosk__tabular {
	font-variant-numeric: tabular-nums;
}

.ob-kiosk__flex-btn {
	flex: 1 1 0;
}

.ob-kiosk__head {
	display: flex;
	align-items: flex-start;
	justify-content: space-between;
	gap: var(--ts-space-4);
	flex-wrap: wrap;
	margin-block-end: var(--ts-space-5);
}

.ob-kiosk__head-copy {
	min-inline-size: 0;
}

.ob-kiosk__title {
	margin: 0;
	color: var(--ts-text-emphasis);
	font-family: var(--ts-heading-lg-font-family);
	font-size: var(--ts-heading-lg-font-size);
	line-height: var(--ts-heading-lg-line-height);
	font-weight: var(--ts-heading-lg-font-weight);
	letter-spacing: var(--ts-heading-lg-letter-spacing);
}

.ob-kiosk__subtitle {
	margin: var(--ts-space-1) 0 0;
	color: var(--ts-text-secondary);
	font-family: var(--ts-text-sm-font-family);
	font-size: var(--ts-text-sm-font-size);
	line-height: var(--ts-text-sm-line-height);
	font-weight: var(--ts-text-sm-font-weight);
	letter-spacing: var(--ts-text-sm-letter-spacing);
}

.ob-kiosk__seg-scroll {
	max-inline-size: 100%;
	overflow-x: auto;
	padding: 2px;
	margin: -2px;
}

.ob-kiosk__seg.ts-segmented-control {
	border-radius: var(--ts-radius-lg);
	background: var(--ts-segmented-track);
	padding: var(--ts-space-1);
}

.ob-kiosk__seg .ts-segmented-control__item {
	min-inline-size: auto;
	min-block-size: var(--ts-control-sm);
	border-radius: var(--ts-radius-md);
	font-size: var(--ts-text-xs-font-size);
	line-height: var(--ts-text-xs-line-height);
	font-weight: 500;
}

.ob-kiosk__seg .ts-segmented-control__indicator {
	border-radius: var(--ts-radius-md);
}

/* Cantina dietary and allergen filter card */
.ob-kiosk__filters {
	margin-block-end: var(--ts-space-4);
}

.ob-kiosk__filter-rows {
	display: flex;
	flex-direction: column;
	gap: var(--ts-space-3);
}

.ob-kiosk__filter-row {
	display: flex;
	align-items: center;
	gap: var(--ts-space-3);
	flex-wrap: wrap;
	margin: 0;
	padding: 0;
	border: 0;
}

.ob-kiosk__filter-label {
	min-inline-size: 5rem;
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-xs-font-size);
	line-height: var(--ts-text-xs-line-height);
	font-weight: 600;
}

.ob-kiosk__filter-chips {
	display: flex;
	flex-wrap: wrap;
	gap: var(--ts-space-2);
}

/* Main two-column kiosk layout */
.ob-kiosk__layout {
	display: grid;
	grid-template-columns: minmax(0, 1fr) 21rem;
	gap: var(--ts-space-5);
	align-items: start;
}

.ob-kiosk__grid {
	display: grid;
	grid-template-columns: repeat(2, minmax(0, 1fr));
	gap: var(--ts-space-4);
	min-inline-size: 0;
}

/* Menu item cards */
.ob-kiosk-card {
	display: flex;
	flex-direction: column;
	min-inline-size: 0;
	overflow: hidden;
	background: var(--ts-surface);
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-2xl);
	box-shadow: var(--ts-shadow-100);
	transition: opacity var(--ts-duration-basic) var(--ts-ease-basic);
}

.ob-kiosk-card--excluded {
	background: var(--ts-surface-secondary);
}

.ob-kiosk-card__media {
	position: relative;
	aspect-ratio: 16 / 10;
	background: var(--ts-surface-secondary);
	overflow: hidden;
}

.ob-kiosk-card__media img {
	display: block;
	inline-size: 100%;
	block-size: 100%;
	object-fit: cover;
	transition: opacity var(--ts-duration-basic) var(--ts-ease-basic);
}

.ob-kiosk-card__photo-badge {
	position: absolute;
	inset-block-start: var(--ts-space-3);
	inset-inline-start: var(--ts-space-3);
	display: inline-flex;
	border-radius: var(--ts-radius-full);
	background: var(--ts-surface);
	box-shadow: var(--ts-shadow-100);
}

.ob-kiosk-card__body {
	display: flex;
	flex-direction: column;
	flex: 1;
	gap: var(--ts-space-2);
	padding: var(--ts-space-4);
}

.ob-kiosk-card__top {
	display: flex;
	align-items: baseline;
	justify-content: space-between;
	gap: var(--ts-space-2);
}

.ob-kiosk-card__name {
	margin: 0;
	color: var(--ts-text-emphasis);
	font-size: var(--ts-text-sm-font-size);
	line-height: var(--ts-text-sm-line-height);
	font-weight: 600;
}

.ob-kiosk-card__price {
	color: var(--ts-text-emphasis);
	font-size: var(--ts-text-sm-font-size);
	line-height: var(--ts-text-sm-line-height);
	font-weight: 600;
	white-space: nowrap;
}

.ob-kiosk-card__desc {
	margin: 0;
	flex: 1;
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-xs-font-size);
	line-height: var(--ts-text-xs-line-height);
}

.ob-kiosk-card__tags {
	display: flex;
	flex-wrap: wrap;
	gap: var(--ts-space-1);
}

.ob-kiosk-card__actions {
	display: flex;
	align-items: center;
	gap: var(--ts-space-2);
	margin-block-start: var(--ts-space-2);
}

/* Order summary */
.ob-kiosk__order-aside {
	position: sticky;
	inset-block-start: var(--ts-space-6);
	min-inline-size: 0;
}

.ob-kiosk__empty {
	margin: 0 0 var(--ts-space-4);
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-sm-font-size);
	line-height: var(--ts-text-sm-line-height);
}

.ob-kiosk__order-list {
	display: flex;
	flex-direction: column;
	gap: var(--ts-space-3);
	margin: 0 0 var(--ts-space-4);
	padding: 0;
	list-style: none;
}

.ob-kiosk__order-row {
	display: flex;
	align-items: flex-start;
	justify-content: space-between;
	gap: var(--ts-space-2);
	padding-block-end: var(--ts-space-3);
	border-block-end: 1px solid var(--ts-border-subtle);
}

.ob-kiosk__order-info {
	min-inline-size: 0;
}

.ob-kiosk__order-name {
	color: var(--ts-text-emphasis);
	font-size: var(--ts-text-sm-font-size);
	line-height: var(--ts-text-sm-line-height);
	font-weight: 500;
}

.ob-kiosk__order-mods {
	margin-block-start: var(--ts-space-1);
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-xs-font-size);
	line-height: var(--ts-text-xs-line-height);
}

.ob-kiosk__order-price {
	color: var(--ts-text-emphasis);
	font-size: var(--ts-text-sm-font-size);
	font-weight: 500;
	white-space: nowrap;
}

.ob-kiosk__qty {
	display: inline-flex;
	align-items: center;
	flex: none;
	gap: var(--ts-space-1);
	padding: var(--ts-space-1);
	border-radius: var(--ts-radius-lg);
	background: var(--ts-surface-secondary);
}

.ob-kiosk__qty-btn {
	display: grid;
	place-items: center;
	inline-size: 24px;
	block-size: 24px;
	padding: 0;
	border: 0;
	border-radius: var(--ts-radius-md);
	background: var(--ts-surface);
	color: var(--ts-text-emphasis);
	font-family: var(--ts-font-sans);
	font-size: var(--ts-text-sm-font-size);
	line-height: 1;
	cursor: pointer;
	transition:
		background var(--ts-duration-basic) var(--ts-ease-basic),
		transform var(--ts-duration-press) var(--ts-ease-pop);
}

.ob-kiosk__qty-btn:hover {
	background: var(--ts-ghost-hover);
}

.ob-kiosk__qty-btn:active {
	transform: scale(0.97);
}

.ob-kiosk__qty-btn:focus-visible {
	outline: 2px solid var(--ts-ring);
	outline-offset: 2px;
}

.ob-kiosk__qty-val {
	min-inline-size: 1.25rem;
	text-align: center;
	color: var(--ts-text-emphasis);
	font-size: var(--ts-text-xs-font-size);
	font-weight: 600;
}

.ob-kiosk__totals {
	display: flex;
	flex-direction: column;
	gap: var(--ts-space-2);
	margin-block-end: var(--ts-space-4);
}

.ob-kiosk__total-row {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: var(--ts-space-2);
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-sm-font-size);
	line-height: var(--ts-text-sm-line-height);
}

.ob-kiosk__total-row--grand {
	padding-block-start: var(--ts-space-2);
	border-block-start: 1px solid var(--ts-border-subtle);
	color: var(--ts-text-emphasis);
	font-weight: 600;
}

.ob-kiosk__checkout-btn {
	inline-size: 100%;
}

/* Checkout confirmation */
.ob-kiosk__receipt-card {
	max-inline-size: 36rem;
	margin-inline: auto;
}

.ob-kiosk__receipt-head {
	display: flex;
	align-items: center;
	gap: var(--ts-space-3);
	margin-block-end: var(--ts-space-4);
}

.ob-kiosk__receipt-meta {
	display: flex;
	flex-direction: column;
	align-items: flex-start;
	gap: var(--ts-space-1);
	min-inline-size: 0;
}

.ob-kiosk__confirm-badge {
	display: inline-flex;
	align-items: center;
	gap: var(--ts-space-1);
}

.ob-kiosk__receipt-actions {
	display: flex;
	flex-wrap: wrap;
	gap: var(--ts-space-2);
}

/* Customise sheet inside Drawer */
.ob-kiosk-sheet.ts-drawer__content:is([data-side="left"], [data-side="right"]) {
	inline-size: min(100%, 30rem);
}

.ob-kiosk-sheet__hero {
	margin-inline: calc(var(--ts-space-5) * -1);
	margin-block-start: calc(var(--ts-space-5) * -1);
	aspect-ratio: 16 / 9;
	background: var(--ts-surface-secondary);
	overflow: hidden;
	flex: none;
}

.ob-kiosk-sheet__hero img {
	display: block;
	inline-size: 100%;
	block-size: 100%;
	object-fit: cover;
}

.ob-kiosk-card--excluded .ob-kiosk-card__media img {
	opacity: 0.45;
}

.ob-kiosk-sheet__head {
	display: flex;
	align-items: baseline;
	justify-content: space-between;
	gap: var(--ts-space-3);
}

.ob-kiosk-sheet__price {
	color: var(--ts-text-emphasis);
	font-family: var(--ts-heading-lg-font-family);
	font-size: var(--ts-heading-lg-font-size);
	line-height: var(--ts-heading-lg-line-height);
	font-weight: 600;
	white-space: nowrap;
}

.ob-kiosk-sheet__body {
	display: flex;
	flex-direction: column;
	gap: var(--ts-space-4);
}

.ob-kiosk-sheet__note {
	padding: var(--ts-space-3);
	border-radius: var(--ts-radius-lg);
	background: var(--ts-warning-surface);
	color: var(--ts-warning-surface-text);
	font-size: var(--ts-text-xs-font-size);
	line-height: var(--ts-text-xs-line-height);
}

.ob-kiosk-sheet__note--safe {
	background: var(--ts-success-surface);
	color: var(--ts-success-surface-text);
}

.ob-kiosk-sheet__group {
	display: flex;
	flex-direction: column;
	gap: var(--ts-space-2);
}

.ob-kiosk-sheet__label {
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-xs-font-size);
	line-height: var(--ts-text-xs-line-height);
	font-weight: 600;
}

.ob-kiosk-sheet__toggles {
	display: grid;
	grid-template-columns: repeat(2, minmax(0, 1fr));
	gap: var(--ts-space-2);
}

.ob-kiosk-sheet__toggle-row {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: var(--ts-space-2);
	padding: var(--ts-space-2) var(--ts-space-3);
	border-radius: var(--ts-radius-lg);
	background: var(--ts-surface-secondary);
}

.ob-kiosk-sheet__toggle-text {
	color: var(--ts-text-emphasis);
	font-size: var(--ts-text-xs-font-size);
	line-height: var(--ts-text-xs-line-height);
	cursor: pointer;
}

.ob-kiosk-sheet__actions {
	justify-content: stretch;
}

@media (prefers-reduced-motion: reduce) {
	.ob-kiosk-card,
	.ob-kiosk__qty-btn {
		transition: none;
	}

	.ob-kiosk__qty-btn:active {
		transform: none;
	}
}

@media (max-width: 60rem) {
	.ob-kiosk__layout {
		grid-template-columns: minmax(0, 1fr);
	}

	.ob-kiosk__order-aside {
		position: static;
	}
}

@media (max-width: 32.5rem) {
	.ob-kiosk__grid,
	.ob-kiosk-sheet__toggles {
		grid-template-columns: minmax(0, 1fr);
	}

	.ob-kiosk-sheet__hero {
		margin-inline: calc(var(--ts-space-4) * -1);
		margin-block-start: calc(var(--ts-space-4) * -1);
	}
}
```

### assets/burgers-classic-smash-320.webp

- [Image](https://github.com/moeghashim/tensquads-ui/blob/main/templates/onboarding/assets/burgers-classic-smash-320.webp)

### assets/burgers-classic-smash-640.webp

- [Image](https://github.com/moeghashim/tensquads-ui/blob/main/templates/onboarding/assets/burgers-classic-smash-640.webp)

### assets/burgers-classic-smash-no-cheese-320.webp

- [Image](https://github.com/moeghashim/tensquads-ui/blob/main/templates/onboarding/assets/burgers-classic-smash-no-cheese-320.webp)

### assets/burgers-classic-smash-no-cheese-640.webp

- [Image](https://github.com/moeghashim/tensquads-ui/blob/main/templates/onboarding/assets/burgers-classic-smash-no-cheese-640.webp)

### assets/burgers-classic-smash-triple-bacon-320.webp

- [Image](https://github.com/moeghashim/tensquads-ui/blob/main/templates/onboarding/assets/burgers-classic-smash-triple-bacon-320.webp)

### assets/burgers-classic-smash-triple-bacon-640.webp

- [Image](https://github.com/moeghashim/tensquads-ui/blob/main/templates/onboarding/assets/burgers-classic-smash-triple-bacon-640.webp)

### assets/burgers-nashville-chicken-320.webp

- [Image](https://github.com/moeghashim/tensquads-ui/blob/main/templates/onboarding/assets/burgers-nashville-chicken-320.webp)

### assets/burgers-nashville-chicken-640.webp

- [Image](https://github.com/moeghashim/tensquads-ui/blob/main/templates/onboarding/assets/burgers-nashville-chicken-640.webp)

### assets/burgers-nashville-lettuce-wrap-320.webp

- [Image](https://github.com/moeghashim/tensquads-ui/blob/main/templates/onboarding/assets/burgers-nashville-lettuce-wrap-320.webp)

### assets/burgers-nashville-lettuce-wrap-640.webp

- [Image](https://github.com/moeghashim/tensquads-ui/blob/main/templates/onboarding/assets/burgers-nashville-lettuce-wrap-640.webp)

### assets/burgers-smoky-bbq-320.webp

- [Image](https://github.com/moeghashim/tensquads-ui/blob/main/templates/onboarding/assets/burgers-smoky-bbq-320.webp)

### assets/burgers-smoky-bbq-640.webp

- [Image](https://github.com/moeghashim/tensquads-ui/blob/main/templates/onboarding/assets/burgers-smoky-bbq-640.webp)

### assets/burgers-truffle-swiss-320.webp

- [Image](https://github.com/moeghashim/tensquads-ui/blob/main/templates/onboarding/assets/burgers-truffle-swiss-320.webp)

### assets/burgers-truffle-swiss-640.webp

- [Image](https://github.com/moeghashim/tensquads-ui/blob/main/templates/onboarding/assets/burgers-truffle-swiss-640.webp)

### assets/burgers-truffle-swiss-no-cheese-320.webp

- [Image](https://github.com/moeghashim/tensquads-ui/blob/main/templates/onboarding/assets/burgers-truffle-swiss-no-cheese-320.webp)

### assets/burgers-truffle-swiss-no-cheese-640.webp

- [Image](https://github.com/moeghashim/tensquads-ui/blob/main/templates/onboarding/assets/burgers-truffle-swiss-no-cheese-640.webp)

### assets/cafe-cortado-320.webp

- [Image](https://github.com/moeghashim/tensquads-ui/blob/main/templates/onboarding/assets/cafe-cortado-320.webp)

### assets/cafe-cortado-640.webp

- [Image](https://github.com/moeghashim/tensquads-ui/blob/main/templates/onboarding/assets/cafe-cortado-640.webp)

### assets/cafe-iced-tea-320.webp

- [Image](https://github.com/moeghashim/tensquads-ui/blob/main/templates/onboarding/assets/cafe-iced-tea-320.webp)

### assets/cafe-iced-tea-640.webp

- [Image](https://github.com/moeghashim/tensquads-ui/blob/main/templates/onboarding/assets/cafe-iced-tea-640.webp)

### assets/cafe-karak-tea-320.webp

- [Image](https://github.com/moeghashim/tensquads-ui/blob/main/templates/onboarding/assets/cafe-karak-tea-320.webp)

### assets/cafe-karak-tea-640.webp

- [Image](https://github.com/moeghashim/tensquads-ui/blob/main/templates/onboarding/assets/cafe-karak-tea-640.webp)

### assets/cafe-latte-320.webp

- [Image](https://github.com/moeghashim/tensquads-ui/blob/main/templates/onboarding/assets/cafe-latte-320.webp)

### assets/cafe-latte-640.webp

- [Image](https://github.com/moeghashim/tensquads-ui/blob/main/templates/onboarding/assets/cafe-latte-640.webp)

### assets/cafe-matcha-320.webp

- [Image](https://github.com/moeghashim/tensquads-ui/blob/main/templates/onboarding/assets/cafe-matcha-320.webp)

### assets/cafe-matcha-640.webp

- [Image](https://github.com/moeghashim/tensquads-ui/blob/main/templates/onboarding/assets/cafe-matcha-640.webp)

### assets/drinks-cola-320.webp

- [Image](https://github.com/moeghashim/tensquads-ui/blob/main/templates/onboarding/assets/drinks-cola-320.webp)

### assets/drinks-cola-640.webp

- [Image](https://github.com/moeghashim/tensquads-ui/blob/main/templates/onboarding/assets/drinks-cola-640.webp)

### assets/drinks-milkshake-320.webp

- [Image](https://github.com/moeghashim/tensquads-ui/blob/main/templates/onboarding/assets/drinks-milkshake-320.webp)

### assets/drinks-milkshake-640.webp

- [Image](https://github.com/moeghashim/tensquads-ui/blob/main/templates/onboarding/assets/drinks-milkshake-640.webp)

### assets/drinks-sparkling-water-320.webp

- [Image](https://github.com/moeghashim/tensquads-ui/blob/main/templates/onboarding/assets/drinks-sparkling-water-320.webp)

### assets/drinks-sparkling-water-640.webp

- [Image](https://github.com/moeghashim/tensquads-ui/blob/main/templates/onboarding/assets/drinks-sparkling-water-640.webp)

### assets/drinks-sprite-320.webp

- [Image](https://github.com/moeghashim/tensquads-ui/blob/main/templates/onboarding/assets/drinks-sprite-320.webp)

### assets/drinks-sprite-640.webp

- [Image](https://github.com/moeghashim/tensquads-ui/blob/main/templates/onboarding/assets/drinks-sprite-640.webp)

### assets/mexican-birria-tacos-320.webp

- [Image](https://github.com/moeghashim/tensquads-ui/blob/main/templates/onboarding/assets/mexican-birria-tacos-320.webp)

### assets/mexican-birria-tacos-640.webp

- [Image](https://github.com/moeghashim/tensquads-ui/blob/main/templates/onboarding/assets/mexican-birria-tacos-640.webp)

### assets/mexican-churros-320.webp

- [Image](https://github.com/moeghashim/tensquads-ui/blob/main/templates/onboarding/assets/mexican-churros-320.webp)

### assets/mexican-churros-640.webp

- [Image](https://github.com/moeghashim/tensquads-ui/blob/main/templates/onboarding/assets/mexican-churros-640.webp)

### assets/mexican-elote-320.webp

- [Image](https://github.com/moeghashim/tensquads-ui/blob/main/templates/onboarding/assets/mexican-elote-320.webp)

### assets/mexican-elote-640.webp

- [Image](https://github.com/moeghashim/tensquads-ui/blob/main/templates/onboarding/assets/mexican-elote-640.webp)

### assets/mexican-guacamole-320.webp

- [Image](https://github.com/moeghashim/tensquads-ui/blob/main/templates/onboarding/assets/mexican-guacamole-320.webp)

### assets/mexican-guacamole-640.webp

- [Image](https://github.com/moeghashim/tensquads-ui/blob/main/templates/onboarding/assets/mexican-guacamole-640.webp)

### assets/mexican-mole-poblano-320.webp

- [Image](https://github.com/moeghashim/tensquads-ui/blob/main/templates/onboarding/assets/mexican-mole-poblano-320.webp)

### assets/mexican-mole-poblano-640.webp

- [Image](https://github.com/moeghashim/tensquads-ui/blob/main/templates/onboarding/assets/mexican-mole-poblano-640.webp)

### assets/mexican-tres-leches-320.webp

- [Image](https://github.com/moeghashim/tensquads-ui/blob/main/templates/onboarding/assets/mexican-tres-leches-320.webp)

### assets/mexican-tres-leches-640.webp

- [Image](https://github.com/moeghashim/tensquads-ui/blob/main/templates/onboarding/assets/mexican-tres-leches-640.webp)

### assets/sides-apple-pie-320.webp

- [Image](https://github.com/moeghashim/tensquads-ui/blob/main/templates/onboarding/assets/sides-apple-pie-320.webp)

### assets/sides-apple-pie-640.webp

- [Image](https://github.com/moeghashim/tensquads-ui/blob/main/templates/onboarding/assets/sides-apple-pie-640.webp)

### assets/sides-fries-320.webp

- [Image](https://github.com/moeghashim/tensquads-ui/blob/main/templates/onboarding/assets/sides-fries-320.webp)

### assets/sides-fries-640.webp

- [Image](https://github.com/moeghashim/tensquads-ui/blob/main/templates/onboarding/assets/sides-fries-640.webp)

### assets/sides-mashed-potato-320.webp

- [Image](https://github.com/moeghashim/tensquads-ui/blob/main/templates/onboarding/assets/sides-mashed-potato-320.webp)

### assets/sides-mashed-potato-640.webp

- [Image](https://github.com/moeghashim/tensquads-ui/blob/main/templates/onboarding/assets/sides-mashed-potato-640.webp)

## التخطيط والاستجابة

- In `templates/onboarding/onboarding.css`, the sticky top bar uses `1fr auto 1fr` above `40rem` (`640px` at a 16px root) and stays at `inset-block-start: 0`. The main frame caps at `76rem`; Idea uses the narrow `48rem` maximum. Research's `.ob-grid-2` uses `minmax(0, 1.05fr) minmax(0, 1fr)` with a `--ts-space-4` gap; `.ob-grid-3` uses three equal columns. The website frame fills its column. The launch confirmation caps at `36rem`.
- Above `60rem` (`960px`), `templates/onboarding/menu/menu-kiosk.css` uses `minmax(0, 1fr) 21rem` for the menu and order summary, with a `--ts-space-5` gap. Item cards use `repeat(2, minmax(0, 1fr))` with a `--ts-space-4` gap.
- At viewport widths `<= 60rem` (`960px`), `templates/onboarding/onboarding.css` collapses `.ob-grid-2`, `.ob-grid-3`, `.ob-themes-cols` and `.ob-fallback-grid` to `1fr`. `templates/onboarding/menu/menu-kiosk.css` collapses the menu-and-summary layout to `minmax(0, 1fr)` and makes the order summary static; item cards still have two columns.
- At viewport widths `<= 40rem` (`640px`), `templates/onboarding/onboarding.css` changes the top bar to `auto 1fr auto` and tightens its gap to `--ts-space-2` and inline padding to `--ts-space-4`. At `<= 32.5rem` (`520px`), `templates/onboarding/menu/menu-kiosk.css` stacks item cards and customization toggles into `minmax(0, 1fr)`. Wide tables and `HoursGrid` scroll inside their own containers.

## الحركة

Completed `StageTrack` rails fill and only the active stage's `Squadmate` animates. Live research counts tick deterministically and `WebsiteBuildFrame` assembles section by section (`--ts-duration-enter`, 240 ms). Under `prefers-reduced-motion: reduce` or `[data-ts-motion-reduced]`, ticking counts and website streaming resolve immediately to their final state while keeping every step reachable.

## What it shows

A five-stage multi-agent onboarding journey with a sticky top bar (brand mark at inline start, Petra squad panel `Popover` centred, **Demo data** badge at inline end) and a persistent `StageTrack`:

1. **Idea (Petra)**: Calm interview with quick-reply chips and a composer. Burger words open **Burgers**, café or coffee words open **Café**, and Mexican or taco words open **Cantina**. Any other answer replies honestly with the three sample menus and asks which is closest.
2. **Market (Machu)**: Live activity feed with deterministic ticking counts that resolves into an explorable market report (`StatTile` metrics, price-level and open-now filters, `CompetitorMap` synced with a `DataTable` and detail card, comparable SAR prices, price-against-rating scatter plot, `HoursGrid` gap window, review themes and gap cards with **Use this**).
3. **Website (Angkor)**: `WebsiteBuildFrame` assembles a one-page site section by section with research "why" notes, applied gap cards, Desktop/Mobile and English/Arabic switches, and a docked Petra composer.
4. **Menu (Alexandria)** and **Launch (Rio)**: Mounts the tap-only `MenuKiosk` (`burgers`, `cafe` or `cantina`) with category tabs, item customisation `Drawer`, 15% VAT order summary, checkout confirmation and launch completion.

## Files

- `OnboardingDemo.tsx` — Root component coordinating the top bar, Petra squad panel, `StageTrack` and stage transitions; client file.
- `InterviewStage.tsx` — Idea interview conversation, quick-reply chips and composer; client file.
- `ResearchStage.tsx` — Live activity feed, filters, `CompetitorMap`, price/rating scatter plot, `HoursGrid`, themes and gap cards; client file.
- `WebsiteStage.tsx` — `WebsiteBuildFrame` section assembly, research "why" notes and applied gap callouts; client file.
- `onboarding-logic.ts` — Pure idea classification, competitor filtering, website section resolution and number/SAR formatting helpers; shared module, not a client file.
- `onboarding.css` — Top bar, stage layouts, scatter plot, gap cards, responsive breakpoints and reduced-motion rules; stylesheet, not a client file.
- `data/onboarding-data.ts` — Invented English and Arabic demo datasets for Burgers, Café and Cantina; data module, not a client file.
- `data/menus.ts` — Menu items, dietary/allergen metadata, pricing and WebP photo imports for Burgers (`Night Griddle`), Café (`Dunes Roastery`) and Cantina (`Sol & Comal Cantina`); data module, not a client file.
- `menu/MenuKiosk.tsx` — Tap-only interactive menu kiosk with category tabs, customisation `Drawer`, cart summary and checkout receipt; client file.
- `menu/menu-logic.ts` — Pure cart pricing, 15% VAT totals, dietary exclusion and formatting helpers; shared module, not a client file.
- `menu/menu-kiosk.css` — Menu grid, sticky order summary, customisation drawer and responsive breakpoints; stylesheet, not a client file.

### Assets

All 52 food photos in `assets/` are 320 px and 640 px WebP image assets adapted from [`github.com/moeghashim/interactive-menu`](https://github.com/moeghashim/interactive-menu) (not client files):

- `assets/burgers-classic-smash-320.webp` — Classic Smash burger thumbnail (320 px WebP).
- `assets/burgers-classic-smash-640.webp` — Classic Smash burger photo (640 px WebP).
- `assets/burgers-classic-smash-no-cheese-320.webp` — Classic Smash no-cheese variant thumbnail (320 px WebP).
- `assets/burgers-classic-smash-no-cheese-640.webp` — Classic Smash no-cheese variant photo (640 px WebP).
- `assets/burgers-classic-smash-triple-bacon-320.webp` — Classic Smash triple-bacon variant thumbnail (320 px WebP).
- `assets/burgers-classic-smash-triple-bacon-640.webp` — Classic Smash triple-bacon variant photo (640 px WebP).
- `assets/burgers-nashville-chicken-320.webp` — Nashville Chicken burger thumbnail (320 px WebP).
- `assets/burgers-nashville-chicken-640.webp` — Nashville Chicken burger photo (640 px WebP).
- `assets/burgers-nashville-lettuce-wrap-320.webp` — Nashville Chicken lettuce-wrap variant thumbnail (320 px WebP).
- `assets/burgers-nashville-lettuce-wrap-640.webp` — Nashville Chicken lettuce-wrap variant photo (640 px WebP).
- `assets/burgers-smoky-bbq-320.webp` — Smoky BBQ burger thumbnail (320 px WebP).
- `assets/burgers-smoky-bbq-640.webp` — Smoky BBQ burger photo (640 px WebP).
- `assets/burgers-truffle-swiss-320.webp` — Truffle Swiss burger thumbnail (320 px WebP).
- `assets/burgers-truffle-swiss-640.webp` — Truffle Swiss burger photo (640 px WebP).
- `assets/burgers-truffle-swiss-no-cheese-320.webp` — Truffle Swiss no-cheese variant thumbnail (320 px WebP).
- `assets/burgers-truffle-swiss-no-cheese-640.webp` — Truffle Swiss no-cheese variant photo (640 px WebP).
- `assets/cafe-cortado-320.webp` — Cortado thumbnail (320 px WebP).
- `assets/cafe-cortado-640.webp` — Cortado photo (640 px WebP).
- `assets/cafe-iced-tea-320.webp` — Iced Tea thumbnail (320 px WebP).
- `assets/cafe-iced-tea-640.webp` — Iced Tea photo (640 px WebP).
- `assets/cafe-karak-tea-320.webp` — Karak Tea thumbnail (320 px WebP).
- `assets/cafe-karak-tea-640.webp` — Karak Tea photo (640 px WebP).
- `assets/cafe-latte-320.webp` — Latte thumbnail (320 px WebP).
- `assets/cafe-latte-640.webp` — Latte photo (640 px WebP).
- `assets/cafe-matcha-320.webp` — Matcha thumbnail (320 px WebP).
- `assets/cafe-matcha-640.webp` — Matcha photo (640 px WebP).
- `assets/drinks-cola-320.webp` — Cola thumbnail (320 px WebP).
- `assets/drinks-cola-640.webp` — Cola photo (640 px WebP).
- `assets/drinks-milkshake-320.webp` — Milkshake thumbnail (320 px WebP).
- `assets/drinks-milkshake-640.webp` — Milkshake photo (640 px WebP).
- `assets/drinks-sparkling-water-320.webp` — Sparkling Water thumbnail (320 px WebP).
- `assets/drinks-sparkling-water-640.webp` — Sparkling Water photo (640 px WebP).
- `assets/drinks-sprite-320.webp` — Sprite thumbnail (320 px WebP).
- `assets/drinks-sprite-640.webp` — Sprite photo (640 px WebP).
- `assets/mexican-birria-tacos-320.webp` — Birria Tacos thumbnail (320 px WebP).
- `assets/mexican-birria-tacos-640.webp` — Birria Tacos photo (640 px WebP).
- `assets/mexican-churros-320.webp` — Churros thumbnail (320 px WebP).
- `assets/mexican-churros-640.webp` — Churros photo (640 px WebP).
- `assets/mexican-elote-320.webp` — Elote thumbnail (320 px WebP).
- `assets/mexican-elote-640.webp` — Elote photo (640 px WebP).
- `assets/mexican-guacamole-320.webp` — Guacamole thumbnail (320 px WebP).
- `assets/mexican-guacamole-640.webp` — Guacamole photo (640 px WebP).
- `assets/mexican-mole-poblano-320.webp` — Mole Poblano thumbnail (320 px WebP).
- `assets/mexican-mole-poblano-640.webp` — Mole Poblano photo (640 px WebP).
- `assets/mexican-tres-leches-320.webp` — Tres Leches thumbnail (320 px WebP).
- `assets/mexican-tres-leches-640.webp` — Tres Leches photo (640 px WebP).
- `assets/sides-apple-pie-320.webp` — Apple Pie thumbnail (320 px WebP).
- `assets/sides-apple-pie-640.webp` — Apple Pie photo (640 px WebP).
- `assets/sides-fries-320.webp` — Fries thumbnail (320 px WebP).
- `assets/sides-fries-640.webp` — Fries photo (640 px WebP).
- `assets/sides-mashed-potato-320.webp` — Mashed Potato thumbnail (320 px WebP).
- `assets/sides-mashed-potato-640.webp` — Mashed Potato photo (640 px WebP).

## Copy it

Copy the complete `templates/onboarding/` folder, including `data/`, `menu/` and `assets/`. Keep all relative paths intact. This template does not require `templates/app-shell/`. Import both template stylesheets after the library styles following the [consumer stylesheet setup](https://github.com/moeghashim/tensquads-ui/blob/main/README.md#styles-locale-and-theme):

```css
@import "./menu/menu-kiosk.css";
@import "./onboarding.css";
```

Then mount `<OnboardingDemo locale="en" />` from `./OnboardingDemo`.

## Data

All district names, competitors, reviews, prices and order figures are invented demo data with no network requests or API keys. Demo datasets live in `templates/onboarding/data/onboarding-data.ts` (`PathDataset`, `CompetitorRecord`, `LiveFeedStep`, `ReviewTheme`, `GapInsight`) and `templates/onboarding/data/menus.ts` (`MenuDefinition`, `MenuItem`, `MenuKind`).

- `OnboardingDemoProps` takes optional `locale` (`"en" | "ar"`), `initialStage`, `initialPath`, `initialResearchPhase`, `initialWebsiteBuildStep`, `initialWebsiteDevice`, `initialWebsiteWhyId` and `initialPublished` for starting at any stage; it does not take external data props.
- `MenuKiosk` (`templates/onboarding/menu/MenuKiosk.tsx`) can also be mounted standalone with `menu="burgers" | "cafe" | "cantina"`, `locale="en" | "ar"`, and optional `onCheckout`, `onPublish` and `onStartNewOrder` callbacks.

## Components used

- `StageTrack` — five-stage progress track with squadmate owners.
- `CompetitorMap` — interactive SVG district map with numbered pins synced to the table and detail card.
- `HoursGrid` — hourly opening coverage with highlighted uncovered gap window.
- `WebsiteBuildFrame` — browser frame assembling website sections with research "why" notes.
- `StatTile`, `DataTable`, `BarChart` — headline metrics, competitor table and price comparisons.
- `Squadmate` — portraits for Petra, Machu, Angkor, Alexandria, Pisa and Rio.
- `Popover`, `Drawer` — Petra's squad task panel and the menu item customisation sheet.
- `SegmentedControl`, `Switch`, `Card`, `Badge`, `Button`, `Input`, `Skeleton`, `EmptyState` — filters, toggles, surfaces, composer and fallbacks.
- `Icon` (`@tensquads/ui/icons`) — UI glyphs (`back`, `check`, `chevron`, `clock`, `more`, `plus`, `send`).

## Layout

- In `templates/onboarding/onboarding.css`, the sticky top bar uses `1fr auto 1fr` above `40rem` (`640px` at a 16px root) and stays at `inset-block-start: 0`. The main frame caps at `76rem`; Idea uses the narrow `48rem` maximum. Research's `.ob-grid-2` uses `minmax(0, 1.05fr) minmax(0, 1fr)` with a `--ts-space-4` gap; `.ob-grid-3` uses three equal columns. The website frame fills its column. The launch confirmation caps at `36rem`.
- Above `60rem` (`960px`), `templates/onboarding/menu/menu-kiosk.css` uses `minmax(0, 1fr) 21rem` for the menu and order summary, with a `--ts-space-5` gap. Item cards use `repeat(2, minmax(0, 1fr))` with a `--ts-space-4` gap.
- At viewport widths `<= 60rem` (`960px`), `templates/onboarding/onboarding.css` collapses `.ob-grid-2`, `.ob-grid-3`, `.ob-themes-cols` and `.ob-fallback-grid` to `1fr`. `templates/onboarding/menu/menu-kiosk.css` collapses the menu-and-summary layout to `minmax(0, 1fr)` and makes the order summary static; item cards still have two columns.
- At viewport widths `<= 40rem` (`640px`), `templates/onboarding/onboarding.css` changes the top bar to `auto 1fr auto` and tightens its gap to `--ts-space-2` and inline padding to `--ts-space-4`. At `<= 32.5rem` (`520px`), `templates/onboarding/menu/menu-kiosk.css` stacks item cards and customization toggles into `minmax(0, 1fr)`. Wide tables and `HoursGrid` scroll inside their own containers.

## Motion and reduced motion

Completed `StageTrack` rails fill and only the active stage's `Squadmate` animates. Live research counts tick deterministically and `WebsiteBuildFrame` assembles section by section (`--ts-duration-enter`, 240 ms). Under `prefers-reduced-motion: reduce` or `[data-ts-motion-reduced]`, ticking counts and website streaming resolve immediately to their final state while keeping every step reachable.

## Right to left

Set `lang="ar" dir="rtl"` on `<html>` and pass `locale="ar"`. The top bar, `StageTrack`, map pins, charts, website frame, forward chevrons (`.ob-icon--fwd`), `MenuKiosk` and SAR currency formatting mirror automatically via logical CSS properties and `Intl`.

## Accessibility

- Every interactive control (quick replies, composer, send button, map pins, filters, gap toggles, customisation controls and checkout buttons) has a localized accessible name.
- Live research status and interview replies announce updates cleanly; every screen shows a visible **Demo data** (`بيانات تجريبية`) badge.
- Touch screens (`@media (pointer: coarse)`) size composer inputs to 16 px (`--ts-text-md-font-size`) to prevent iOS Safari zoom (PLAN.md D57).
- Keyboard users navigate stages, map pins, table rows, `Popover` and `Drawer` with Tab, arrow keys, Enter/Space and Escape.
