"use client";

import { Icon } from "@tensquads/ui/icons";
import { Button, Input, Squadmate } from "@tensquads/ui/react";
import type { Locale } from "@tensquads/ui/schemas";
import { type FormEvent, useEffect, useRef, useState } from "react";
import type { MenuKind } from "./data/menus";
import { COMMON_COPY, getPathDataset, INTERVIEW_COPY, PETRA_BAR_COPY } from "./data/onboarding-data";
import { classifyBusinessIdea } from "./onboarding-logic";

export interface ExtraInterviewNote {
	readonly id: string;
	readonly text: string;
	/** Petra's reply. Defaults to the generic note acknowledgement. */
	readonly reply?: string;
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

/** Adds one note from the owner to the conversation. Petra answers with `reply` or the generic acknowledgement. */
export function addInterviewNote(state: InterviewState, text: string, reply?: string): InterviewState {
	const note: ExtraInterviewNote = { id: `note-${state.extraNotes.length + 1}`, text, ...(reply ? { reply } : {}) };
	return { ...state, extraNotes: [...state.extraNotes, note] };
}

/** True when the owner has answered all three interview questions. */
export function isInterviewDone(state: InterviewState): boolean {
	return Boolean(state.selectedPath && state.answer1 && state.answer2 && state.answer3);
}

/** Petra's latest reply to a note, or `undefined` when the owner has sent no note yet. */
export function latestPetraReply(state: InterviewState, locale: Locale): string | undefined {
	const last = state.extraNotes.at(-1);
	if (!last) return undefined;
	return last.reply ?? INTERVIEW_COPY[locale].noteAck;
}

export interface InterviewLogProps {
	readonly locale: Locale;
	readonly state: InterviewState;
	readonly onStateChange: (next: InterviewState) => void;
	readonly onStartResearch: (path: MenuKind) => void;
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
		if (logRef.current && (readOnly || state.answer1 || state.fallbackQuery || state.extraNotes.length))
			logRef.current.scrollTop = logRef.current.scrollHeight;
	}, [readOnly, state]);
	const common = COMMON_COPY[locale];
	const copy = INTERVIEW_COPY[locale];
	const interviewDone = isInterviewDone(state);
	// A read-only log never shows an unanswered question: without a finished interview it holds only
	// Petra's follow-up line and the notes.
	const showInterview = !readOnly || interviewDone;
	const pathCopy = state.selectedPath ? copy.byPath[state.selectedPath] : null;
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
			extraNotes: state.extraNotes,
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
							)}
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
									{readOnly ? null : (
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
									)}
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
									{readOnly ? null : (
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
									)}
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
									{readOnly ? null : (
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
									)}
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
									{readOnly ? null : (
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

			{readOnly ? (
				<div className="ob-turn">
					<Squadmate agent="petra" state="idle" size={32} locale={locale} />
					<div className="ob-bubble-agent">
						<p>{interviewDone ? PETRA_BAR_COPY[locale].followUp : PETRA_BAR_COPY[locale].followUpIntro}</p>
					</div>
				</div>
			) : null}

			{state.extraNotes.map((note) => (
				<div key={note.id} className="ob-extra-pair">
					<div className="ob-turn ob-turn--user">
						<div className="ob-bubble-user">{note.text}</div>
					</div>
					<div className="ob-turn">
						<Squadmate agent="petra" state="done" size={32} locale={locale} />
						<div className="ob-bubble-agent">
							<p>{note.reply ?? copy.noteAck}</p>
						</div>
					</div>
				</div>
			))}
		</div>
	);
}

export interface InterviewStageProps {
	readonly locale: Locale;
	readonly state: InterviewState;
	readonly onStateChange: (next: InterviewState) => void;
	readonly onStartResearch: (path: MenuKind) => void;
}

/** The Idea work view: Petra's interview at a readable line length, with its own composer. */
export function InterviewStage({ locale, state, onStateChange, onStartResearch }: InterviewStageProps) {
	const [draft, setDraft] = useState("");
	const common = COMMON_COPY[locale];
	const isWorking = Boolean(state.selectedPath && state.answer3);

	const handleSelectAnswer2 = (value: string) => {
		onStateChange({ ...state, answer2: value, answer3: null });
	};

	const handleSelectAnswer3 = (value: string) => {
		onStateChange({ ...state, answer3: value });
	};

	const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		const text = draft.trim();
		if (!text) return;
		setDraft("");

		if (isWorking) {
			onStateChange(addInterviewNote(state, text));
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
					extraNotes: state.extraNotes,
				});
			} else {
				onStateChange({
					selectedPath: null,
					fallbackQuery: text,
					answer1: null,
					answer2: null,
					answer3: null,
					extraNotes: state.extraNotes,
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
