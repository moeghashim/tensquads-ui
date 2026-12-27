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
import { useEffect, useId, useState, useSyncExternalStore } from "react";
import { copy } from "./copy";

export type LiveChatProps = {
	locale?: Locale;
	endpoint?: string;
	theme?: ThemeToggleProps["value"];
	onThemeChange?: ThemeToggleProps["onValueChange"];
};

// False in the server HTML and until React takes it over, because a click would be lost. An app without a server
// reads true in its first render.
const subscribe = () => () => {};
const useHydrated = () =>
	useSyncExternalStore(
		subscribe,
		() => true,
		() => false,
	);

/** A full-height chat that draws the UI in each reply. The route behind `endpoint` is in `server/`. */
export function LiveChat({ locale = "en", endpoint = "/api/chat", theme, onThemeChange }: LiveChatProps) {
	const [chosen, setChosen] = useState<Locale>();
	const language = chosen ?? locale;
	const words = copy[language];
	const logHeading = useId();
	const chat = useChat({ endpoint, locale: language });
	const last = chat.turns.at(-1);
	const hydrated = useHydrated();
	// Every first question before the first turn. After it, only those not asked yet: typed, taken from the row, or
	// taken from a suggestion in a reply, in either language.
	const asked = new Set(
		chat.turns.flatMap((turn) => {
			if (turn.role === "action") return [turn.action.summary];
			return turn.role === "user" ? [turn.content] : [];
		}),
	);
	const open = (Object.keys(words.questions) as (keyof typeof words.questions)[])
		.filter((id) => !Object.values(copy).some(({ questions }) => asked.has(questions[id])))
		.map((id) => words.questions[id]);

	useEffect(() => {
		document.documentElement.lang = language;
		document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
	}, [language]);

	return (
		// The direction is in the server HTML too. The effect above only reaches the page after React takes it over.
		<main className="live-chat" lang={language} dir={language === "ar" ? "rtl" : "ltr"}>
			<Chat aria-label={words.title}>
				<ChatHeader locale={language} onNewChat={chat.reset}>
					<h1>{words.title}</h1>
					<Button
						variant="ghost"
						size="sm"
						disabled={!hydrated}
						onClick={() => setChosen(language === "en" ? "ar" : "en")}
					>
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
						disabled={chat.busy || !hydrated}
						onSelect={chat.send}
						// A browser leaves a half-hidden button as it is. Only for the keyboard: a tap must not move.
						onFocus={({ target }) => {
							if (target.matches(":focus-visible"))
								target.scrollIntoView({ block: "nearest", inline: "nearest" });
						}}
					/>
				)}
				<ChatComposer
					locale={language}
					busy={chat.busy}
					onSend={chat.send}
					onStop={chat.stop}
					// One row from the start: the server HTML would else draw two, and the page would jump.
					textareaProps={{ disabled: !hydrated, rows: 1 }}
				/>
			</Chat>
		</main>
	);
}
