import {
	Badge,
	ChatAssistantMessage,
	ChatComposer,
	ChatStep,
	ChatUserMessage,
	Squadmate,
	squadmateCharacterName,
} from "@tensquads/ui/react";
import { useLayoutEffect, useRef } from "react";
import { stageCopy, stageSquad } from "../copy/home-stage";
import type { Locale } from "../state";
import { StageApproval } from "./home-stage-approval";
import type { StageActions, StageState } from "./home-stage-state";

type PetraProps = { locale: Locale; state: StageState; actions: StageActions };

function Step({ locale, agent, text }: { locale: Locale; agent: (typeof stageSquad)[number]; text: string }) {
	return (
		<ChatStep
			locale={locale}
			name={squadmateCharacterName(agent, locale)}
			glyph={<Squadmate agent={agent} state="done" size={24} locale={locale} />}
			reply={text}
		/>
	);
}

function Thread({ locale, state, actions }: PetraProps) {
	const copy = stageCopy[locale];
	const scroller = useRef<HTMLDivElement>(null);
	const reply = useRef<HTMLDivElement>(null);
	useLayoutEffect(() => {
		const node = scroller.current;
		if (!node || !state.price || !reply.current) return;
		node.scrollTop += reply.current.getBoundingClientRect().bottom - node.getBoundingClientRect().bottom;
	}, [state.price]);
	useLayoutEffect(() => {
		const node = scroller.current;
		if (node && state.sent.length) node.scrollTop = node.scrollHeight;
	}, [state.sent.length]);
	return (
		// biome-ignore lint/a11y/noNoninteractiveTabindex: Keyboard users scroll the thread.
		<div className="hx-thread" ref={scroller} tabIndex={0}>
			<div className="hx-thread__list" role="log">
				<ChatUserMessage className="hx-earlier">{copy.earlier.ask}</ChatUserMessage>
				<ChatAssistantMessage className="hx-earlier">{copy.earlier.reply}</ChatAssistantMessage>
				<ChatUserMessage>{copy.ask}</ChatUserMessage>
				<ChatAssistantMessage>{copy.reply}</ChatAssistantMessage>
				{copy.steps.map((step) => (
					<Step key={step.agent} locale={locale} agent={step.agent} text={step.text} />
				))}
				<div className="hx-approve">
					<StageApproval
						locale={locale}
						id="price"
						title={copy.priceAction}
						content={copy.price}
						decision={state.price}
						onDecide={actions.decidePrice}
					/>
				</div>
				{state.price && (
					<ChatAssistantMessage ref={reply}>
						{copy.answers[state.price === "approve" ? "priceApproved" : "priceDeclined"]}
					</ChatAssistantMessage>
				)}
				{state.sent.map((message, index) => (
					// biome-ignore lint/suspicious/noArrayIndexKey: The list only grows at its end.
					<div className="hx-turn" key={index}>
						<ChatUserMessage>{message}</ChatUserMessage>
						<ChatAssistantMessage>{copy.demoReply}</ChatAssistantMessage>
					</div>
				))}
			</div>
		</div>
	);
}

export function PetraPanel({ locale, state, actions }: PetraProps) {
	const copy = stageCopy[locale];
	const { view, refund, published } = state;
	let answer: string | undefined;
	if (view === "dashboard" && refund) {
		answer = refund === "approve" ? copy.answers.refundApproved : copy.answers.refundDeclined;
	}
	if (view === "menu" && published !== undefined) {
		answer = published ? copy.answers.published : copy.answers.unpublished;
	}
	const now = view === "chat" ? undefined : copy.now[view];
	return (
		<div className="hx-petra">
			<div className="hx-petra__head">
				<Squadmate agent="petra" state="idle" size={40} locale={locale} />
				<div>
					<strong>{squadmateCharacterName("petra", locale)}</strong>
					<span>{copy.leadRole}</span>
				</div>
				{view === "chat" && <Badge className="hx-petra__demo">{copy.demo}</Badge>}
			</div>
			<div className="hx-petra__body">
				{now ? (
					<>
						<div className="hx-now">
							{/* Under 64 px the portrait moves by CSS alone: no model loads and nothing swaps after it. */}
							<Squadmate agent={now.agent} state="running" size={56} locale={locale} animated />
							<div>
								<strong>{`${squadmateCharacterName(now.agent, locale)}: ${now.title}`}</strong>
								<span>{now.sub}</span>
							</div>
						</div>
						<div className="hx-say" data-answered={answer ? "" : undefined}>
							{!answer && (
								<ChatAssistantMessage>{copy.petra[view as keyof typeof copy.petra]}</ChatAssistantMessage>
							)}
							{/* Only an answer to a press is announced, never a line that the tour brings. */}
							<div key={view} className="hx-answer" role="status">
								{answer && <ChatAssistantMessage>{answer}</ChatAssistantMessage>}
							</div>
							{stageSquad.map((agent) => (
								<Step key={agent} locale={locale} agent={agent} text={copy.log[agent]} />
							))}
						</div>
					</>
				) : (
					<Thread locale={locale} state={state} actions={actions} />
				)}
			</div>
			<div className="hx-composer">
				<ChatComposer
					locale={locale}
					placeholder={copy.composer}
					textareaProps={{ "aria-label": copy.composer, rows: 1 }}
					value={state.draft}
					onValueChange={actions.setDraft}
					onSend={actions.send}
				/>
			</div>
		</div>
	);
}
