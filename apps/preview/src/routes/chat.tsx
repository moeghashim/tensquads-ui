import { createFileRoute, Link, useNavigate, useRouterState } from "@tanstack/react-router";
import {
	AreaMapDataProvider,
	Button,
	Chat,
	ChatAssistantMessage,
	ChatComposer,
	ChatError,
	ChatLog,
	ChatReply,
	ChatStep,
	type ChatTransport,
	ChatUserMessage,
	ChatWorking,
	OwnerMessageView,
	SegmentedControl,
	SegmentedControlIndicator,
	SegmentedControlItem,
	squadmateCharacterName,
	useChat,
} from "@tensquads/ui/react";
import type { ChatActionTurn, ChatTurn, Direction, Locale } from "@tensquads/ui/schemas";
import { Squadmate } from "@tensquads/ui/squadmates";
import { type CSSProperties, Fragment, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { sampleMapPlaces, sampleMapSpot } from "../area-map-samples";
import { type MapScripts, mapSuggestions } from "../chat-map";
import { partPages } from "../chat-parts";
import { siteCopy } from "../copy";
import { takeQuestion } from "../question";
import { getPreviewState, readerSearch, type Theme } from "../state";

type PartId = keyof typeof partPages;
type ActivationSource = "hover" | "focus";
type PartActivation = { partId: PartId; sequence: number; pin?: HTMLButtonElement };
type DemoStep = { agent: "pisa" | "angkor" | "petra"; responseId: string; seconds: number };
type ChatFixture = {
	request: string;
	steps: DemoStep[];
	reply: string;
	followup: string;
	revision: string;
	freeReply: string;
	maps: MapScripts;
};

const partEntries = Object.entries(partPages) as [PartId, readonly string[]][];
const partNumbers = Object.fromEntries(partEntries.map(([id], index) => [id, index + 1])) as Record<PartId, number>;

const fixtures = import.meta.glob<string>("../fixtures/chat-demo.fixture.*.txt", {
	eager: true,
	query: "?raw",
	import: "default",
});
const scripts = {
	en: JSON.parse(fixtures["../fixtures/chat-demo.fixture.en.txt"] ?? "{}") as ChatFixture,
	ar: JSON.parse(fixtures["../fixtures/chat-demo.fixture.ar.txt"] ?? "{}") as ChatFixture,
};

function formatNumber(value: number, locale: Locale): string {
	return new Intl.NumberFormat(
		locale === "ar" ? "ar-EG" : "en",
		locale === "ar" ? { numberingSystem: "arab" } : undefined,
	).format(value);
}

export const Route = createFileRoute("/chat")({ component: ChatPage });

function ChatPage() {
	const search = useRouterState({ select: (state) => state.location.search as Record<string, unknown> });
	const { locale, direction, theme } = getPreviewState(search);
	return <ChatExperience key={locale} locale={locale} direction={direction} theme={theme} search={search} />;
}

function ChatExperience({
	locale,
	direction,
	theme,
	search,
}: {
	locale: Locale;
	direction: Direction;
	theme: Theme;
	search: Record<string, unknown>;
}) {
	const navigate = useNavigate();
	const copy = siteCopy[locale].chat;
	const fixture = scripts[locale];
	const mapData = useMemo(() => ({ spot: sampleMapSpot(locale), places: sampleMapPlaces(locale) }), [locale]);
	const [replayNumber, setReplayNumber] = useState(0);
	const [draft, setDraft] = useState("");
	const [hoveredPart, setHoveredPart] = useState<PartActivation | null>(null);
	const [focusedPart, setFocusedPart] = useState<PartActivation | null>(null);
	const activationSequence = useRef(0);
	const [lockedPart, setLockedPart] = useState<PartId | null>(null);
	const [systemTheme, setSystemTheme] = useState<"light" | "dark">("light");
	const composer = useRef<HTMLTextAreaElement>(null);
	const workspaceRef = useRef<HTMLDivElement>(null);
	const startedRun = useRef<string | null>(null);
	const turnIds = useRef(new WeakMap<ChatTurn, number>());
	const nextTurnId = useRef(0);

	useEffect(() => {
		const media = window.matchMedia("(prefers-color-scheme: dark)");
		const sync = () => setSystemTheme(media.matches ? "dark" : "light");
		sync();
		media.addEventListener("change", sync);
		return () => media.removeEventListener("change", sync);
	}, []);

	useEffect(() => {
		if (!lockedPart) return;
		const onKeyDown = (event: KeyboardEvent) => {
			if (event.key === "Escape") setLockedPart(null);
		};
		window.addEventListener("keydown", onKeyDown);
		return () => window.removeEventListener("keydown", onKeyDown);
	}, [lockedPart]);

	const latestPart =
		hoveredPart && focusedPart
			? hoveredPart.sequence > focusedPart.sequence
				? hoveredPart
				: focusedPart
			: (hoveredPart ?? focusedPart);
	const activePart = lockedPart ?? latestPart?.partId ?? null;
	const resolvedTheme = theme === "system" ? systemTheme : theme;

	const activateTransient = useCallback((partId: PartId, source: ActivationSource, pin?: HTMLButtonElement) => {
		const setPart = source === "hover" ? setHoveredPart : setFocusedPart;
		setPart({ partId, pin, sequence: ++activationSequence.current });
	}, []);
	const clearTransient = useCallback((partId: PartId, source: ActivationSource) => {
		const setPart = source === "hover" ? setHoveredPart : setFocusedPart;
		setPart((current) => (current?.partId === partId ? null : current));
	}, []);

	const pinRef = useCallback((pin: HTMLButtonElement | null) => {
		if (!pin) return;
		return () => {
			setHoveredPart((current) => (current?.pin === pin ? null : current));
			setFocusedPart((current) => (current?.pin === pin ? null : current));
		};
	}, []);

	const changeSetting = (key: "locale" | "theme", value: string) => {
		const nextSearch = { ...search, [key]: value };
		if (key === "locale") nextSearch.dir = value === "ar" ? "rtl" : "ltr";
		void navigate({ to: ".", search: nextSearch as never });
	};

	const scrollPartIntoView = useCallback((partId: PartId) => {
		const container = workspaceRef.current;
		if (!container) return;
		const selector =
			partId === "fields" || partId === "approval" ? '[data-part-target="plan"]' : `[data-part-target="${partId}"]`;
		const target = container.querySelector<HTMLElement>(selector);
		if (!target) return;
		const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
		target.scrollIntoView({ block: "nearest", behavior: reduced ? "auto" : "smooth" });
	}, []);

	const toggleLock = useCallback(
		(partId: PartId) => {
			setLockedPart((current) => {
				const next = current === partId ? null : partId;
				if (next) scrollPartIntoView(next);
				return next;
			});
		},
		[scrollPartIntoView],
	);

	const transport = useCallback<ChatTransport>(
		(request, { signal }) => scriptedTransport(request.turns, request.locale, signal),
		[],
	);
	const chat = useChat({ endpoint: "/scripted-chat", locale, transport });
	const lastTurn = chat.turns.at(-1);
	const waiting = chat.busy && !(lastTurn?.role === "assistant" && lastTurn.content);
	const replay = () => {
		chat.reset();
		setDraft("");
		setLockedPart(null);
		setReplayNumber((number) => number + 1);
	};

	useEffect(() => {
		const runKey = `${locale}-${replayNumber}`;
		if (startedRun.current === runKey) return;
		startedRun.current = runKey;
		// A question from another page takes the place of the scripted opening. It is read one time.
		void chat.send(takeQuestion() ?? fixture.request);
	}, [chat.send, fixture.request, locale, replayNumber]);

	// The work steps and the plan belong to the scripted request only.
	const scripted = chat.turns[0]?.role === "user" && chat.turns[0].content === fixture.request;
	const firstReply = scripted ? chat.turns[1] : undefined;
	const plan = firstReply?.role === "assistant" && firstReply.content ? splitScriptedPlan(firstReply.content) : null;

	const reply = chat.turns.filter((turn) => turn.role === "assistant" && turn.content).at(-1);
	const guideParts = scripted
		? partEntries
		: partEntries.filter(([id]) => id === "composer" || (id === "reply" && reply) || (id === "steps" && waiting));
	const currentPart: PartId = waiting
		? "steps"
		: !reply
			? "composer"
			: reply === firstReply && plan?.stream
				? "plan"
				: "reply";
	const guidePart = guideParts.find(([id]) => id === activePart)?.[0] ?? currentPart;
	const suggestions = mapSuggestions(chat.turns, fixture.maps, copy.suggestions);
	const renderPin = (partId: PartId, className?: string) => {
		const num = formatNumber(partNumbers[partId], locale);
		const title = copy.parts[partId].title;
		const label = copy.pinLabel.replace("{num}", num).replace("{title}", title);
		const isActive = activePart === partId;
		return (
			<button
				type="button"
				className={className ? `chat-pin ${className}` : "chat-pin"}
				ref={pinRef}
				data-pin={partId}
				data-active={isActive ? "true" : undefined}
				aria-label={label}
				aria-pressed={lockedPart === partId}
				title={title}
				onMouseEnter={(event) => activateTransient(partId, "hover", event.currentTarget)}
				onMouseLeave={() => clearTransient(partId, "hover")}
				onFocus={(event) => activateTransient(partId, "focus", event.currentTarget)}
				onBlur={() => clearTransient(partId, "focus")}
				onClick={(event) => {
					event.stopPropagation();
					toggleLock(partId);
				}}
			>
				{num}
			</button>
		);
	};

	return (
		<main id="main" className="chat-page" data-layout="full" dir={direction}>
			<section className="chat-hero" aria-labelledby="chat-hero-title">
				<div className="chat-hero__copy">
					<div className="chat-hero__meta">
						<span className="chat-hero__eyebrow">{copy.eyebrow}</span>
						<span className="chat-hero__pill">{copy.scriptedPill}</span>
					</div>
					<h1 id="chat-hero-title">{copy.title}</h1>
					<p className="chat-hero__lead">{copy.intro}</p>
				</div>
				<fieldset className="chat-hero__controls" aria-label={copy.controlsLabel}>
					<SegmentedControl
						className="chat-hero__seg"
						aria-label={siteCopy[locale].localeLabel}
						value={locale}
						onValueChange={(next) => {
							if (next === "en" || next === "ar") changeSetting("locale", next);
						}}
					>
						<SegmentedControlIndicator />
						<SegmentedControlItem value="en" lang="en">
							EN
						</SegmentedControlItem>
						<SegmentedControlItem value="ar" lang="ar">
							العربية
						</SegmentedControlItem>
					</SegmentedControl>
					<SegmentedControl
						className="chat-hero__seg"
						aria-label={siteCopy[locale].themeLabel}
						value={resolvedTheme}
						onValueChange={(next) => {
							if (next === "light" || next === "dark") changeSetting("theme", next);
						}}
					>
						<SegmentedControlIndicator />
						<SegmentedControlItem
							value="light"
							aria-label={siteCopy[locale].theme.light}
							title={siteCopy[locale].theme.light}
						>
							<SunIcon />
						</SegmentedControlItem>
						<SegmentedControlItem
							value="dark"
							aria-label={siteCopy[locale].theme.dark}
							title={siteCopy[locale].theme.dark}
						>
							<MoonIcon />
						</SegmentedControlItem>
					</SegmentedControl>
					<Button variant="soft" size="sm" pill onClick={replay}>
						<ReplayIcon />
						{copy.newChat}
					</Button>
				</fieldset>
			</section>

			<MobileGuideBar
				parts={guideParts}
				locale={locale}
				search={readerSearch(search)}
				currentPart={currentPart}
				activePart={guidePart}
				lockedPart={lockedPart}
				onActivatePart={activateTransient}
				onClearPart={clearTransient}
				onToggleLock={toggleLock}
				onCloseDetail={() => setLockedPart(null)}
			/>

			<div className="chat-demo-layout" ref={workspaceRef}>
				<Chat className="chat-demo__surface" lang={locale} dir={direction} aria-label={copy.eyebrow}>
					<header className="chat-demo__header">
						<span className="chat-demo__avatar" aria-hidden="true">
							<Squadmate agent="petra" state={waiting ? "planning" : "idle"} size={32} locale={locale} />
						</span>
						<div className="chat-demo__identity">
							<strong>{squadmateCharacterName("petra", locale)}</strong>
							<small>{copy.leadRole}</small>
						</div>
						<span className="chat-demo__scripted">{copy.scripted}</span>
					</header>
					<AreaMapDataProvider spot={mapData.spot} places={mapData.places}>
						<ChatLog>
							{chat.turns.map((turn, position) => {
								const requestTurn = turn.role === "assistant" ? chat.turns[position - 1]! : turn;
								let requestId = turnIds.current.get(requestTurn);
								if (requestId === undefined) {
									requestId = nextTurnId.current++;
									turnIds.current.set(requestTurn, requestId);
								}
								const turnId = `${turn.role}-${requestId}`;
								if (turn.role === "action")
									return <ChatUserMessage key={turnId}>{turn.action.summary}</ChatUserMessage>;
								if (turn.role === "user") {
									return <ChatUserMessage key={turnId}>{turn.content}</ChatUserMessage>;
								}
								if (!turn.content) return null;
								const isReplyTarget = turn === reply;
								if (position === 1 && scripted) {
									return (
										<ChatAssistantMessage
											key={turnId}
											className="chat-demo__turn chat-demo__turn--opening chat-annotated"
											data-part-target={isReplyTarget ? "reply" : undefined}
											data-highlighted={isReplyTarget && activePart === "reply" ? "true" : undefined}
										>
											<div className="chat-demo__turn-rail">
												<span className="chat-demo__turn-avatar" aria-hidden="true">
													<Squadmate agent="petra" state="idle" size={30} locale={locale} />
												</span>
												{isReplyTarget && renderPin("reply", "chat-pin--inline")}
											</div>
											<div className="chat-demo__turn-body">
												<RoutedSteps
													steps={fixture.steps}
													locale={locale}
													isTarget={!waiting}
													highlighted={!waiting && activePart === "steps"}
													pin={!waiting && renderPin("steps")}
												/>
												{plan && (
													<ChatReply
														reply={plan.prose}
														locale={locale}
														isStreaming={chat.busy && position === chat.turns.length - 1}
													/>
												)}
												{plan?.stream && (
													<section
														className="chat-demo__plan chat-annotated"
														data-part-target="plan"
														data-highlighted={activePart === "plan" ? "true" : undefined}
														data-fields-highlighted={activePart === "fields" ? "true" : undefined}
														data-approval-highlighted={activePart === "approval" ? "true" : undefined}
														aria-labelledby="chat-plan-title"
														style={
															{ "--chat-cadence-label": JSON.stringify(copy.frequency) } as CSSProperties
														}
													>
														{renderPin("plan", "chat-pin--plan")}
														{renderPin("fields", "chat-pin--fields")}
														{renderPin("approval", "chat-pin--approval")}
														<header>
															<h2 id="chat-plan-title">{copy.launchPlan}</h2>
															<span lang="en">OpenUI</span>
														</header>
														<ChatReply
															reply={plan.stream}
															locale={locale}
															isStreaming={chat.busy && position === chat.turns.length - 1}
															onAction={(event, blockId) => chat.act(event, `${turnId}/${blockId}`)}
															locked={(blockId) => chat.locked.has(`${turnId}/${blockId}`)}
														/>
													</section>
												)}
											</div>
										</ChatAssistantMessage>
									);
								}
								return (
									<div
										className="chat-demo__turn chat-annotated"
										key={turnId}
										data-part-target={isReplyTarget ? "reply" : undefined}
										data-highlighted={isReplyTarget && activePart === "reply" ? "true" : undefined}
									>
										<div className="chat-demo__turn-rail">
											<span className="chat-demo__turn-avatar" aria-hidden="true">
												<Squadmate agent="petra" state="done" size={30} locale={locale} />
											</span>
											{isReplyTarget && renderPin("reply", "chat-pin--inline")}
										</div>
										{turn.content === fixture.freeReply ? (
											<OwnerMessageView
												locale={locale}
												messages={[
													{
														type: "reply",
														seq: position,
														at: "2026-11-24T00:00:00.000Z",
														text: turn.content,
													},
												]}
											/>
										) : (
											<ChatAssistantMessage>
												<ChatReply
													reply={turn.content}
													locale={locale}
													isStreaming={chat.busy && position === chat.turns.length - 1}
												/>
											</ChatAssistantMessage>
										)}
									</div>
								);
							})}
							{waiting && (
								<div
									className="chat-annotated"
									data-part-target="steps"
									data-highlighted={activePart === "steps" ? "true" : undefined}
								>
									<ChatWorking
										locale={locale}
										glyph={<Squadmate agent="petra" state="planning" size={24} locale={locale} animated />}
									/>
									{renderPin("steps")}
								</div>
							)}
							{chat.error && (
								<ChatError locale={locale} onRetry={() => void chat.retry()}>
									{chat.error.message}
								</ChatError>
							)}
						</ChatLog>
					</AreaMapDataProvider>
					<div
						className="chat-demo__compose chat-annotated"
						data-part-target="composer"
						data-highlighted={activePart === "composer" ? "true" : undefined}
					>
						{renderPin("composer", "chat-pin--composer")}
						<fieldset className="chat-demo__suggestions" aria-label={copy.suggestionsLabel}>
							{suggestions.map((suggestion) => (
								<Button
									key={suggestion}
									variant="outline"
									pill
									size="sm"
									onClick={() => {
										setDraft(suggestion);
										composer.current?.focus();
									}}
								>
									{suggestion}
								</Button>
							))}
						</fieldset>
						<ChatComposer
							locale={locale}
							busy={chat.busy}
							value={draft}
							onValueChange={setDraft}
							onSend={(message) => void chat.send(message)}
							onStop={chat.stop}
							placeholder={copy.placeholder}
							textareaProps={{ "aria-label": copy.composer, ref: composer }}
						/>
					</div>
				</Chat>
				<ChatGuide
					parts={guideParts}
					locale={locale}
					search={readerSearch(search)}
					direction={direction}
					currentPart={currentPart}
					activePart={guidePart}
					onActivatePart={activateTransient}
					onClearPart={clearTransient}
				/>
			</div>
		</main>
	);
}

const planStart = "\n\n```openui";
function splitScriptedPlan(content: string) {
	const fence = content.indexOf(planStart);
	return fence < 0
		? { prose: content, stream: "" }
		: {
				prose: content.slice(0, fence),
				stream: content.slice(fence).trimStart(),
			};
}

function RoutedSteps({
	steps,
	locale,
	isTarget,
	highlighted,
	pin,
}: {
	steps: DemoStep[];
	locale: Locale;
	isTarget: boolean;
	highlighted: boolean;
	pin: React.ReactNode;
}) {
	const copy = siteCopy[locale].chat;
	const roles = { pisa: copy.ordersRole, angkor: copy.websiteRole, petra: copy.leadRole };
	return (
		<section
			className="chat-demo__steps chat-annotated"
			data-part-target={isTarget ? "steps" : undefined}
			data-highlighted={highlighted ? "true" : undefined}
			aria-label={copy.workSteps}
		>
			{pin}
			<header>
				<span>{copy.worked.replace("{count}", formatNumber(steps.length, locale))}</span>
				<span className="chat-demo__done">{copy.done}</span>
			</header>
			{steps.map((step, index) => (
				<div
					key={step.responseId}
					className="chat-demo__step-wrap"
					style={{ "--step-index": index } as CSSProperties}
				>
					<ChatStep
						name={squadmateCharacterName(step.agent, locale)}
						glyph={<Squadmate agent={step.agent} state="done" size={24} locale={locale} />}
						status={roles[step.agent]}
						responseId={step.responseId}
						reply={copy.duration.replace("{seconds}", formatNumber(step.seconds, locale))}
					/>
				</div>
			))}
		</section>
	);
}

function MobileGuideBar({
	parts,
	locale,
	search,
	currentPart,
	activePart,
	lockedPart,
	onActivatePart,
	onClearPart,
	onToggleLock,
	onCloseDetail,
}: {
	locale: Locale;
	search: Record<string, unknown>;
	parts: typeof partEntries;
	currentPart: PartId;
	activePart: PartId;
	lockedPart: PartId | null;
	onActivatePart: (partId: PartId, source: ActivationSource) => void;
	onClearPart: (partId: PartId, source: ActivationSource) => void;
	onToggleLock: (partId: PartId) => void;
	onCloseDetail: () => void;
}) {
	const copy = siteCopy[locale].chat;
	const lockedNames = parts.find(([id]) => id === lockedPart)?.[1];
	return (
		<section className="chat-guide-mobile" aria-label={copy.mobilePartsLabel}>
			<ul className="chat-guide-mobile__chips">
				{parts.map(([id]) => {
					const isActive = activePart === id;
					return (
						<li key={id}>
							<button
								type="button"
								className="chat-guide-chip"
								data-guide-chip={id}
								aria-current={currentPart === id ? "step" : undefined}
								data-active={isActive ? "true" : undefined}
								aria-pressed={lockedPart === id}
								onPointerEnter={() => onActivatePart(id, "hover")}
								onPointerLeave={() => onClearPart(id, "hover")}
								onFocus={() => onActivatePart(id, "focus")}
								onBlur={() => onClearPart(id, "focus")}
								onKeyDown={(event) => {
									if (event.key === "Escape") {
										onClearPart(id, "hover");
										onClearPart(id, "focus");
										onCloseDetail();
									}
								}}
								onClick={() => onToggleLock(id)}
							>
								<span className="chat-guide-chip__num" aria-hidden="true">
									{formatNumber(partNumbers[id], locale)}
								</span>
								<span>{copy.parts[id].title}</span>
							</button>
						</li>
					);
				})}
			</ul>
			{lockedPart && lockedNames && (
				<div className="chat-guide-mobile__detail" data-mobile-detail="true">
					<div className="chat-guide-mobile__detail-body">
						<div className="chat-guide-mobile__detail-links">
							{lockedNames.map((name, index) => (
								<Fragment key={name}>
									{index > 0 && (
										<span className="chat-guide__sep" aria-hidden="true">
											·
										</span>
									)}
									<Link to="/components/$name" params={{ name }} search={search}>
										{lockedPart === "fields" ? <bdi>{name}</bdi> : copy.parts[lockedPart].title}
									</Link>
								</Fragment>
							))}
						</div>
						<p>{copy.parts[lockedPart].detail}</p>
					</div>
					<button
						type="button"
						className="chat-guide-mobile__close"
						aria-label={copy.mobileDetailsClose}
						onClick={onCloseDetail}
					>
						<CloseIcon />
					</button>
				</div>
			)}
		</section>
	);
}

function ChatGuide({
	parts,
	locale,
	search,
	direction,
	currentPart,
	activePart,
	onActivatePart,
	onClearPart,
}: {
	locale: Locale;
	search: Record<string, unknown>;
	direction: Direction;
	parts: typeof partEntries;
	currentPart: PartId;
	activePart: PartId;
	onActivatePart: (partId: PartId, source: ActivationSource) => void;
	onClearPart: (partId: PartId, source: ActivationSource) => void;
}) {
	const copy = siteCopy[locale].chat;
	return (
		<aside className="chat-guide" aria-labelledby="chat-guide-title">
			<div className="chat-guide__head">
				<h2 id="chat-guide-title">{copy.sideHeading}</h2>
				<span className="chat-guide__hint">{copy.sideHint}</span>
			</div>
			<ol className="chat-guide__list">
				{parts.map(([id, names]) => (
					<li
						key={id}
						className="chat-guide__item"
						data-part={id}
						aria-current={currentPart === id ? "step" : undefined}
						data-active={activePart === id ? "true" : undefined}
						onMouseEnter={() => onActivatePart(id, "hover")}
						onMouseLeave={() => onClearPart(id, "hover")}
						onFocus={() => onActivatePart(id, "focus")}
						onBlur={(event) => {
							if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
								onClearPart(id, "focus");
							}
						}}
					>
						<span className="chat-guide__number" aria-hidden="true">
							{formatNumber(partNumbers[id], locale)}
						</span>
						<div className="chat-guide__body">
							<div className="chat-guide__links">
								{names.map((name, linkIndex) => (
									<Fragment key={name}>
										{linkIndex > 0 && (
											<span className="chat-guide__sep" aria-hidden="true">
												·
											</span>
										)}
										<Link to="/components/$name" params={{ name }} search={search}>
											{id === "fields" ? <bdi>{name}</bdi> : copy.parts[id].title}
										</Link>
									</Fragment>
								))}
							</div>
							<p>{copy.parts[id].detail}</p>
						</div>
					</li>
				))}
			</ol>
			<div className="chat-guide__foot">
				<Link className="chat-guide__browse" to="/components" search={search}>
					{siteCopy[locale].browse} <span aria-hidden="true">{direction === "rtl" ? "←" : "→"}</span>
				</Link>
			</div>
		</aside>
	);
}

function ReplayIcon() {
	return (
		<svg aria-hidden="true" viewBox="0 0 16 16" className="chat-icon">
			<path d="M13 8a5 5 0 1 1-1.5-3.6M13 3v3h-3" />
		</svg>
	);
}

function SunIcon() {
	return (
		<svg aria-hidden="true" viewBox="0 0 16 16" className="chat-icon">
			<circle cx="8" cy="8" r="3" />
			<path d="M8 1.5v1.5M8 13v1.5M1.5 8H3M13 8h1.5M3.4 3.4l1.1 1.1M11.5 11.5l1.1 1.1M12.6 3.4l-1.1 1.1M4.5 11.5l-1.1 1.1" />
		</svg>
	);
}

function MoonIcon() {
	return (
		<svg aria-hidden="true" viewBox="0 0 16 16" className="chat-icon">
			<path d="M13 9.7A5.2 5.2 0 0 1 6.3 3a5.2 5.2 0 1 0 6.7 6.7Z" />
		</svg>
	);
}

function CloseIcon() {
	return (
		<svg aria-hidden="true" viewBox="0 0 16 16" className="chat-icon">
			<path d="M4 4l8 8M12 4l-8 8" />
		</svg>
	);
}

function scriptedTransport(turns: ChatTurn[], locale: Locale, signal: AbortSignal): AsyncIterable<string> {
	return (async function* () {
		if (signal.aborted) return;
		const fixture = scripts[locale];
		const last = turns.at(-1);
		const map = last?.role === "user" ? Object.values(fixture.maps).find(({ ask }) => ask === last.content) : null;
		if (map) {
			yield* streamReply(map.reply, signal);
		} else if (last?.role === "action") {
			const reply =
				last.action.name === "ReviseStorePlan" ? fixture.revision : fillFollowup(fixture.followup, last, locale);
			yield* streamReply(reply, signal);
		} else if (turns.filter((turn) => turn.role === "user").length === 1 && last?.content === fixture.request) {
			yield* streamReply(fixture.reply, signal);
		} else {
			yield fixture.freeReply;
		}
	})();
}

async function* streamReply(reply: string, signal: AbortSignal) {
	if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
		yield reply;
		return;
	}
	// A short wait first, so the visitor sees the working state a live agent shows.
	await playbackPause(signal, 700);
	if (signal.aborted) return;
	const openUiStart = reply.indexOf(planStart);
	if (openUiStart < 0) {
		yield reply;
		return;
	}
	yield reply.slice(0, openUiStart);
	await playbackPause(signal);
	if (!signal.aborted) yield reply.slice(openUiStart);
}

function playbackPause(signal: AbortSignal, delay = 320) {
	return new Promise<void>((resolve) => {
		const timer = window.setTimeout(() => {
			signal.removeEventListener("abort", stop);
			resolve();
		}, delay);
		const stop = () => {
			window.clearTimeout(timer);
			resolve();
		};
		signal.addEventListener("abort", stop, { once: true });
	});
}

function fillFollowup(template: string, turn: ChatActionTurn, locale: Locale) {
	// An empty answer falls back to a plain phrase; an empty value would leave bare ** markers in the reply.
	const store = textValue(findValue(turn.action.values, "storeName")) ?? (locale === "ar" ? "متجرك" : "your store");
	const frequency = textValue(findValue(turn.action.values, "frequency")) ?? (locale === "ar" ? "أسبوعي" : "Weekly");
	const email = findValue(turn.action.values, "emailUpdates");
	const emailLabel =
		email === true
			? locale === "ar"
				? "مفعّلة"
				: "on"
			: email === false
				? locale === "ar"
					? "غير مفعّلة"
					: "off"
				: "unchanged";
	const values: Record<string, unknown> = { store, frequency, email: emailLabel };
	return template.replace(/\{(store|frequency|email)\}/g, (_, name: string) =>
		String(values[name]).replace(/[\\`*_[\]{}()#+.!<>~|-]/g, "\\$&"),
	);
}

function textValue(value: unknown): string | undefined {
	if (value == null) return undefined;
	const text = String(value).trim();
	return text || undefined;
}

function findValue(value: unknown, name: string): unknown {
	if (!value || typeof value !== "object") return undefined;
	if (name in value) {
		const item = (value as Record<string, unknown>)[name];
		if (item && typeof item === "object" && "value" in item) return (item as { value: unknown }).value;
		return item;
	}
	for (const nested of Object.values(value)) {
		const found = findValue(nested, name);
		if (found !== undefined) return found;
	}
	return undefined;
}
