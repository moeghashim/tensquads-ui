"use client";

import { Icon } from "@tensquads/ui/icons";
import {
	Button,
	Chat,
	ChatAssistantMessage,
	ChatComposer,
	ChatEmptyState,
	ChatError,
	ChatHeader,
	ChatLog,
	ChatReply,
	ChatUserMessage,
	ChatWorking,
	Suggestions,
	ThemeToggle,
	type ThemeToggleProps,
	useChat,
} from "@tensquads/ui/react";
import type { Locale } from "@tensquads/ui/schemas";
import { useEffect, useId, useState } from "react";
import { copy } from "./copy";

export type LiveChatProps = {
	locale?: Locale;
	endpoint?: string;
	theme?: ThemeToggleProps["value"];
	onThemeChange?: ThemeToggleProps["onValueChange"];
};

/** A full-height chat that draws the UI in each reply. The route behind `endpoint` is in `server/`. */
export default function LiveChatPage({ locale = "en", endpoint = "/api/chat", theme, onThemeChange }: LiveChatProps) {
	const [chosen, setChosen] = useState<Locale>();
	const language = chosen ?? locale;
	const words = copy[language];
	const [ready, setReady] = useState(false);
	const logHeading = useId();
	const chat = useChat({ endpoint, locale: language });
	const last = chat.turns.at(-1);
	// Every first question before the first turn. After it, only those not asked yet, in either language.
	const asked = new Set(chat.turns.flatMap((turn) => (turn.role === "user" ? [turn.content] : [])));
	const askedIds = new Set<string>();
	for (const { questions } of Object.values(copy)) {
		for (const [id, text] of Object.entries(questions)) {
			if (asked.has(text)) askedIds.add(id);
		}
	}
	const open = Object.entries(words.questions).flatMap(([id, text]) => (askedIds.has(id) ? [] : [text]));

	useEffect(() => {
		setReady(true);
	document.documentElement.lang = language;
		document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
	}, [language]);

	return (
		<main className="live-chat">
			<Chat aria-label={words.title}>
				<ChatHeader locale={language} onNewChat={chat.reset}>
					<h1>{words.title}</h1>
					<Button variant="ghost" size="sm" onClick={() => setChosen(language === "en" ? "ar" : "en")}>
						{words.otherLanguage}
					</Button>
					<ThemeToggle locale={language} value={theme} onValueChange={onThemeChange} />
				</ChatHeader>
				<ChatLog aria-labelledby={logHeading}>
					<h2 id={logHeading} className="ts-visually-hidden">
						{words.conversation}
					</h2>
					{chat.turns.length === 0 && (
						<ChatEmptyState
							locale={language}
							glyph={<Icon name="chart" size={28} />}
							title={words.emptyTitle}
							description={words.emptyText}
						/>
					)}
					{chat.turns.map((turn, index) => {
						// A conversation only grows, so the place of a turn is its id.
						const id = `turn-${index}`;
						return turn.role === "assistant" ? (
							<ChatAssistantMessage key={id}>
								<ChatReply
									reply={turn.content}
									locale={language}
									isStreaming={chat.busy && turn === last}
									disabled={chat.busy && turn !== last}
									// An approval or a form becomes the next turn, and its block locks.
									onAction={(event, block) => chat.act(event, `${id}/${block}`)}
									locked={(block) => chat.locked.has(`${id}/${block}`)}
								/>
							</ChatAssistantMessage>
						) : (
							<ChatUserMessage key={id}>
								{turn.role === "action" ? turn.action.summary : turn.content}
							</ChatUserMessage>
						);
					})}
					{chat.busy && last?.role !== "assistant" && <ChatWorking locale={language} />}
					{chat.error && (
						<ChatError locale={language} onRetry={() => void chat.retry()}>
							{words.error}
						</ChatError>
					)}
				</ChatLog>
				{open.length > 0 && (
					<Suggestions
						// A new row for each turn, so that it starts at its start edge again.
						key={chat.turns.length}
						className={chat.turns.length > 0 ? "live-chat__next" : undefined}
						locale={language}
						items={open}
						disabled={!ready || chat.busy}
						onSelect={chat.send}
						// A browser leaves a half-hidden button as it is. Only for the keyboard: a tap must not move.
						onFocus={({ target }) => {
							if (target.matches(":focus-visible"))
								target.scrollIntoView({ block: "nearest", inline: "nearest" });
						}}
					/>
				)}
				<ChatComposer locale={language} busy={chat.busy} onSend={chat.send} onStop={chat.stop} />
			</Chat>
		</main>
	);
}
