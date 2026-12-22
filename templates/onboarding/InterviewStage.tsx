"use client";

import { Icon } from "@tensquads/ui/icons";
import { Button, Input, Squadmate } from "@tensquads/ui/react";
import type { Locale } from "@tensquads/ui/schemas";
import { type FormEvent, useEffect, useRef } from "react";
import type { MenuKind } from "./data/menus";
import {
	COMMON_COPY,
	getPathDataset,
	INTERVIEW_COPY,
	PETRA_BAR_COPY,
	type PetraBarCopy,
	type PetraBarIntro,
} from "./data/onboarding-data";
import { classifyBusinessIdea } from "./onboarding-logic";

export type Turn = { stage: PetraBarIntro } | { text: string } | { question: keyof PetraBarCopy["ask"] };
type Answer = string | { chip: number };

export interface InterviewState {
	readonly selectedPath: MenuKind | null;
	readonly fallbackQuery: string | null;
	readonly answer1: string | { list: "q1Chips" | "fallbackOptions" } | null;
	readonly answer2: Answer | null;
	readonly answer3: Answer | null;
	readonly turns: readonly (Turn & { id: number })[];
}

export const INITIAL_INTERVIEW_STATE: InterviewState = {
	selectedPath: null,
	fallbackQuery: null,
	answer1: null,
	answer2: null,
	answer3: null,
	turns: [],
};

export function appendTurn(state: InterviewState, turn: Turn): InterviewState {
	const last = state.turns.at(-1);
	if ("stage" in turn && last && "stage" in last && last.stage === turn.stage) return state;
	return { ...state, turns: [...state.turns, { ...turn, id: state.turns.length }] };
}

export function interviewAnswers(state: InterviewState, locale: Locale) {
	const { answer1, answer2, answer3, selectedPath } = state;
	const copy = INTERVIEW_COPY[locale];
	const path = selectedPath && copy.byPath[selectedPath];
	return [
		typeof answer1 === "string"
			? answer1
			: answer1 && (copy[answer1.list].find((item) => item.path === selectedPath)?.label ?? null),
		typeof answer2 === "string" ? answer2 : answer2 && (path?.q2Chips[answer2.chip] ?? null),
		typeof answer3 === "string" ? answer3 : answer3 && (path?.q3Chips[answer3.chip] ?? null),
	] as const;
}

function answerSecond(state: InterviewState, answer2: Answer): InterviewState {
	return { ...state, answer2, answer3: null };
}

function answerThird(state: InterviewState, answer3: Answer): InterviewState {
	return { ...state, answer3 };
}

/** True when the owner has answered all three interview questions. */
export function isInterviewDone(state: InterviewState): boolean {
	return Boolean(state.selectedPath && state.answer1 && state.answer2 && state.answer3);
}

export function conversationTurn(turn: Turn, locale: Locale, state: InterviewState, readOnly: boolean) {
	const copy = PETRA_BAR_COPY[locale];
	if ("question" in turn) return copy.ask[turn.question];
	if ("text" in turn) return { label: turn.text, reply: INTERVIEW_COPY[locale].noteAck };
	const introduce = readOnly && !state.answer1 && !state.fallbackQuery && turn === state.turns[0];
	const line = copy.intro[turn.stage];
	return { label: null, reply: introduce ? `${copy.introduction} ${line}` : line };
}

export interface InterviewLogProps {
	readonly locale: Locale;
	readonly state: InterviewState;
	readonly onStateChange: (next: InterviewState) => void;
	readonly onStartResearch: () => void;
	/** From Market on the interview is history: its quick replies and actions do not render. */
	readonly readOnly?: boolean;
	readonly label: string;
}

/** The one conversation with Petra. The Idea work view and the Petra bar both render it. */
export function InterviewLog({
	locale,
	state,
	onStateChange,
	onStartResearch,
	readOnly = false,
	label,
}: InterviewLogProps) {
	const logRef = useRef<HTMLDivElement>(null);
	useEffect(() => {
		const log = logRef.current;
		if (!log || !(readOnly || state.answer1 || state.fallbackQuery || state.turns.length)) return;
		const scrollToLatest = () => {
			log.scrollTop = log.scrollHeight;
		};
		// Wait for layout before measuring the conversation on return to Idea.
		if (typeof ResizeObserver !== "function") return scrollToLatest();
		const observer = new ResizeObserver(() => {
			observer.disconnect();
			scrollToLatest();
		});
		observer.observe(log);
		return () => observer.disconnect();
	}, [readOnly, state]);
	const common = COMMON_COPY[locale];
	const copy = INTERVIEW_COPY[locale];
	const [answer1, answer2, answer3] = interviewAnswers(state, locale);
	const showInterview = !readOnly || Boolean(state.answer1 || state.fallbackQuery);
	const pathCopy = state.selectedPath ? copy.byPath[state.selectedPath] : null;
	const sampleNote = state.selectedPath
		? copy.sampleNote(getPathDataset(state.selectedPath).districtLabel[locale])
		: null;

	const handleSelectPath = (path: MenuKind, list: "q1Chips" | "fallbackOptions") => {
		onStateChange({
			selectedPath: path,
			fallbackQuery: state.fallbackQuery,
			answer1: { list },
			answer2: null,
			answer3: null,
			turns: state.turns,
		});
	};

	return (
		<div ref={logRef} className="ob-chat-log" role="log" aria-live="polite" aria-label={label}>
			{showInterview ? (
				<>
					<div className="ob-turn">
						<Squadmate agent="petra" state="idle" size={32} locale={locale} />
						<div className="ob-bubble-agent">
							<p>{copy.greeting}</p>
							<p>{copy.q1}</p>
							{readOnly ? null : (
								<div className="ob-chips-row">
									{copy.q1Chips.map((chip) => {
										const selected = state.selectedPath === chip.path && answer1 === chip.label;
										return (
											<Button
												key={chip.path}
												type="button"
												size="sm"
												pill
												variant={selected ? "solid" : "outline"}
												aria-pressed={selected}
												onClick={() => handleSelectPath(chip.path, "q1Chips")}
											>
												{chip.label}
											</Button>
										);
									})}
								</div>
							)}
						</div>
					</div>

					{state.fallbackQuery && !state.selectedPath ? (
						<>
							<div className="ob-turn ob-turn--user">
								<div className="ob-bubble-user">{state.fallbackQuery}</div>
							</div>
							{readOnly ? null : (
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
													onClick={() => handleSelectPath(option.path, "fallbackOptions")}
												>
													<strong>{option.label}</strong>
													<span>{option.sub}</span>
												</button>
											))}
										</div>
									</div>
								</div>
							)}
						</>
					) : null}

					{state.answer1 && pathCopy ? (
						<>
							<div className="ob-turn ob-turn--user">
								<div className="ob-bubble-user">{answer1}</div>
							</div>
							{!readOnly || state.answer2 ? (
								<div className="ob-turn">
									<Squadmate agent="petra" state="idle" size={32} locale={locale} />
									<div className="ob-bubble-agent">
										<p>{pathCopy.q2}</p>
										{readOnly ? null : (
											<div className="ob-chips-row">
												{pathCopy.q2Chips.map((chip, index) => {
													const selected = answer2 === chip;
													return (
														<Button
															key={chip}
															type="button"
															size="sm"
															pill
															variant={selected ? "solid" : "outline"}
															aria-pressed={selected}
															onClick={() => onStateChange(answerSecond(state, { chip: index }))}
														>
															{chip}
														</Button>
													);
												})}
											</div>
										)}
									</div>
								</div>
							) : null}
						</>
					) : null}

					{state.answer2 && pathCopy ? (
						<>
							<div className="ob-turn ob-turn--user">
								<div className="ob-bubble-user">{answer2}</div>
							</div>
							{!readOnly || state.answer3 ? (
								<div className="ob-turn">
									<Squadmate agent="petra" state="idle" size={32} locale={locale} />
									<div className="ob-bubble-agent">
										<p>{sampleNote}</p>
										<p>{pathCopy.q3}</p>
										{readOnly ? null : (
											<div className="ob-chips-row">
												{pathCopy.q3Chips.map((chip, index) => {
													const selected = answer3 === chip;
													return (
														<Button
															key={chip}
															type="button"
															size="sm"
															pill
															variant={selected ? "solid" : "outline"}
															aria-pressed={selected}
															onClick={() => onStateChange(answerThird(state, { chip: index }))}
														>
															{chip}
														</Button>
													);
												})}
											</div>
										)}
									</div>
								</div>
							) : null}
						</>
					) : null}

					{isInterviewDone(state) && pathCopy ? (
						<>
							<div className="ob-turn ob-turn--user">
								<div className="ob-bubble-user">{answer3}</div>
							</div>
							<div className="ob-turn">
								<Squadmate agent="petra" state="running" size={32} locale={locale} />
								<div className="ob-bubble-agent">
									<p>{sampleNote}</p>
									<p>{pathCopy.handoff}</p>
									{readOnly ? null : (
										<div className="ob-chips-row">
											<Button type="button" variant="solid" size="md" onClick={onStartResearch}>
												{common.startResearch}
												<span className="ob-icon ob-icon--fwd" aria-hidden="true">
													<Icon name="back" size={14} />
												</span>
											</Button>
										</div>
									)}
								</div>
							</div>
							{readOnly ? null : (
								<div className="ob-working-row">
									<span className="ob-working-dot" aria-hidden="true" />
									<span>{common.working}</span>
								</div>
							)}
						</>
					) : null}
				</>
			) : null}

			{state.turns.map((turn) => {
				const { label, reply } = conversationTurn(turn, locale, state, readOnly);
				return (
					<div key={turn.id} className="ob-extra-pair">
						{label ? (
							<div className="ob-turn ob-turn--user">
								<div className="ob-bubble-user">{label}</div>
							</div>
						) : null}
						<div className="ob-turn">
							<Squadmate agent="petra" state="done" size={32} locale={locale} />
							<div className="ob-bubble-agent">
								<p>{reply}</p>
							</div>
						</div>
					</div>
				);
			})}
		</div>
	);
}

export interface InterviewStageProps {
	readonly draft: string;
	readonly onDraftChange: (value: string) => void;
	readonly locale: Locale;
	readonly state: InterviewState;
	readonly onStateChange: (next: InterviewState) => void;
	readonly onStartResearch: () => void;
}

export function SendButton({
	ready,
	label,
	secondary = false,
}: {
	ready: boolean;
	label: string;
	secondary?: boolean;
}) {
	return (
		<Button
			type="submit"
			variant={ready && !secondary ? "solid" : "soft"}
			data-ready={ready}
			size="sm"
			pill
			aria-label={label}
			className="ob-composer__send"
		>
			<Icon name="send" size={16} />
		</Button>
	);
}

/** The Idea work view: Petra's interview at a readable line length, with its own composer. */
export function InterviewStage({
	draft,
	onDraftChange,
	locale,
	state,
	onStateChange,
	onStartResearch,
}: InterviewStageProps) {
	const common = COMMON_COPY[locale];
	const isWorking = Boolean(state.selectedPath && state.answer3);

	const text = draft.trim();

	const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		if (!text) return;
		onDraftChange("");

		if (isWorking) {
			onStateChange(appendTurn(state, { text }));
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
					turns: state.turns,
				});
			} else {
				onStateChange({
					selectedPath: null,
					fallbackQuery: text,
					answer1: null,
					answer2: null,
					answer3: null,
					turns: state.turns,
				});
			}
			return;
		}

		if (!state.answer2) {
			onStateChange(answerSecond(state, text));
			return;
		}

		onStateChange(answerThird(state, text));
	};

	return (
		<div className="ob-interview">
			<InterviewLog
				locale={locale}
				state={state}
				onStateChange={onStateChange}
				onStartResearch={onStartResearch}
				label={PETRA_BAR_COPY[locale].logLabel}
			/>
			<form className="ob-composer" onSubmit={handleSubmit}>
				<Input
					value={draft}
					onChange={(event) => onDraftChange(event.target.value)}
					placeholder={isWorking ? common.composerWorking : common.composerIdle}
					aria-label={common.composerLabel}
					className="ob-composer__input"
				/>
				<SendButton ready={Boolean(text)} label={common.send} />
			</form>
		</div>
	);
}
