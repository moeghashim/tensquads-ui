"use client";

import { Icon } from "@tensquads/ui/icons";
import { Button, Input, squadmateCharacterName } from "@tensquads/ui/react";
import type { Locale } from "@tensquads/ui/schemas";
import { type FormEvent, type KeyboardEvent, memo, type ReactNode, type RefObject, useId, useRef } from "react";
import { COMMON_COPY, PETRA_BAR_COPY } from "./data/onboarding-data";
import { appendTurn, conversationTurn, InterviewLog, type InterviewState, type Turn } from "./InterviewStage";

export type PetraBarStage = "market" | "website" | "menu" | "launch";

export interface PetraBarProps {
	readonly draft: string;
	readonly onDraftChange: (value: string) => void;
	readonly locale: Locale;
	readonly stage: PetraBarStage;
	readonly state: InterviewState;
	readonly onStateChange: (next: InterviewState) => void;
	/** Whether the conversation is open above the bar. */
	readonly open: boolean;
	readonly onOpenChange: (open: boolean) => void;
	readonly nextLabel?: string;
	readonly onNext?: () => void;
	/** The work of this stage is done, so the next step is the main action. */
	readonly nextReady?: boolean;
	/** Petra's name button that opens the squad popover. */
	readonly squad: ReactNode;
	readonly inputRef: RefObject<HTMLInputElement | null>;
	readonly hidden?: boolean;
}

/**
 * The one place to talk to Petra from Market on (PLAN.md D70). It docks at the block end of the
 * work view and continues the conversation of the Idea stage.
 */
export const PetraBar = memo(function PetraBar({
	draft,
	onDraftChange,
	locale,
	stage,
	state,
	onStateChange,
	open,
	onOpenChange,
	nextLabel,
	onNext,
	nextReady = false,
	squad,
	inputRef,
	hidden,
}: PetraBarProps) {
	const copy = PETRA_BAR_COPY[locale];
	const common = COMMON_COPY[locale];
	const toggleRef = useRef<HTMLButtonElement>(null);
	const panelId = useId();
	const ask = copy.ask[stage];
	const last = state.turns.at(-1);
	const latest = last && conversationTurn(last, locale, state, true).reply;

	const send = (turn: Turn) => {
		onStateChange(appendTurn(state, turn));
		onOpenChange(true);
	};

	const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		const text = draft.trim();
		if (!text) return;
		onDraftChange("");
		send({ text });
	};

	const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
		// Keys from a portal (the squad popover) bubble through React; leave them to their owner.
		if (event.key !== "Escape" || !open || !event.currentTarget.contains(event.target as Node)) return;
		event.preventDefault();
		onOpenChange(false);
		toggleRef.current?.focus();
	};

	return (
		<section
			className="ob-petra-bar"
			aria-label={squadmateCharacterName("petra", locale)}
			data-open={open}
			hidden={hidden}
			onKeyDown={handleKeyDown}
		>
			<div id={panelId} className="ob-petra-bar__panel" hidden={!open}>
				{open && !hidden ? (
					<InterviewLog
						key={locale}
						locale={locale}
						state={state}
						onStateChange={onStateChange}
						onStartResearch={() => {}}
						readOnly
						label={copy.logLabel}
					/>
				) : null}
			</div>
			<div className="ob-petra-bar__row">
				{squad}
				<p className="ob-petra-bar__message">{latest}</p>
				<div className="ob-petra-bar__chips">
					<Button type="button" size="sm" pill variant="outline" onClick={() => send({ question: stage })}>
						{ask.label}
					</Button>
					{nextLabel && onNext ? (
						<Button
							type="button"
							size="sm"
							pill
							variant={nextReady ? "solid" : "outline"}
							data-next={nextReady ? "ready" : "waiting"}
							onClick={onNext}
						>
							{copy.next(nextLabel)}
						</Button>
					) : null}
				</div>
			</div>
			<form className="ob-composer ob-petra-bar__form" onSubmit={handleSubmit}>
				<button
					ref={toggleRef}
					type="button"
					className="ob-petra-bar__toggle"
					aria-label={copy.conversation}
					aria-expanded={open}
					aria-controls={panelId}
					onClick={() => onOpenChange(!open)}
				>
					<Icon name="chevron" size={16} />
				</button>
				<Input
					ref={inputRef}
					value={draft}
					onChange={(event) => onDraftChange(event.target.value)}
					placeholder={copy.inputLabel}
					aria-label={copy.inputLabel}
					className="ob-composer__input"
				/>
				<Button type="submit" variant="solid" size="sm" pill aria-label={common.send} className="ob-composer__send">
					<Icon name="send" size={16} />
				</Button>
			</form>
		</section>
	);
});
