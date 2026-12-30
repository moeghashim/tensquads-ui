"use client";

import {
	Chat,
	ChatAssistantMessage,
	ChatComposer,
	ChatHeader,
	ChatLog,
	ChatReply,
	ChatUserMessage,
	CompetitorReport,
	ReportDataProvider,
	Squadmate,
	squadmateCharacterName,
} from "@tensquads/ui/react";
import type { CompetitorReportData, Locale } from "@tensquads/ui/schemas";
import { useEffect, useRef, useState } from "react";
import { sampleReport } from "./data";

const COPY = {
	en: {
		log: "Conversation",
		question: "Who else sells burgers near me?",
		answer: "Machu finished the study of the places near you.",
		demo: "This is a sample conversation. Connect your agent to answer new questions.",
	},
	ar: {
		log: "المحادثة",
		question: "من يبيع البرجر غيري بالقرب مني؟",
		answer: "أنهى ماتشو دراسة المطاعم القريبة منك.",
		demo: "هذه محادثة تجريبية. اربط وكيلك للإجابة عن الأسئلة الجديدة.",
	},
};

export type CompetitorReportPageProps = {
	locale?: Locale;
	/** Your report. The default is the invented sample of data.ts. */
	report?: CompetitorReportData;
};

/** A chat with the answer of Petra and the report card, the report page, and the way back to the chat. */
export function CompetitorReportPage({ locale = "en", report }: CompetitorReportPageProps) {
	const data = report ?? sampleReport(locale);
	// Another report or another language starts a new conversation.
	return <Screen key={`${data.id}-${locale}`} locale={locale} report={data} />;
}

type Turn = { role: "owner" | "petra"; text: string };

function Screen({ locale, report }: { locale: Locale; report: CompetitorReportData }) {
	const copy = COPY[locale];
	const petra = squadmateCharacterName("petra", locale);
	const [view, setView] = useState<"chat" | "report">("chat");
	const [turns, setTurns] = useState<Turn[]>([]);
	const [applied, setApplied] = useState<string[]>([]);
	const main = useRef<HTMLElement>(null);
	// Where the focus goes after the next change of view. Nothing moves it on the first screen.
	const focus = useRef<"report" | "card" | "composer" | null>(null);

	useEffect(() => {
		const next = focus.current;
		focus.current = null;
		if (!next) return;
		if (next === "report") {
			window.scrollTo(0, 0);
			main.current?.focus({ preventScroll: true });
		} else if (next === "card") main.current?.querySelector<HTMLElement>('[data-slot="report-card"] button')?.focus();
		else main.current?.querySelector("textarea")?.focus();
	});

	const show = (next: "chat" | "report", target: "report" | "card" | "composer") => {
		focus.current = target;
		setView(next);
	};
	const send = (question: string) =>
		setTurns((all) => [...all, { role: "owner", text: question }, { role: "petra", text: copy.demo }]);

	// The reply names the report by its id. ReportCard reads the rest from ReportDataProvider.
	const reply = `${copy.answer}\n\n\`\`\`openui\nroot = ReportCard(${JSON.stringify(report.id)})\n\`\`\``;

	if (view === "report") {
		return (
			<main ref={main} tabIndex={-1} className="competitor-report-page competitor-report-page--report">
				<CompetitorReport
					report={report}
					locale={locale}
					onBack={() => show("chat", "card")}
					onAsk={(question) => {
						send(question);
						show("chat", "composer");
					}}
					onAction={(id) => {
						// In your app, start the work here and return false when it fails.
						setApplied((all) => [...all.filter((item) => item !== id), id]);
						return true;
					}}
					appliedActionIds={applied}
				/>
			</main>
		);
	}

	return (
		<main ref={main} className="competitor-report-page competitor-report-page--chat">
			<Chat aria-label={petra}>
				<ChatHeader locale={locale} onNewChat={() => setTurns([])}>
					<Squadmate agent="petra" state="idle" size={36} locale={locale} />
					<h1>{petra}</h1>
				</ChatHeader>
				<ChatLog aria-label={copy.log}>
					<ChatUserMessage>{copy.question}</ChatUserMessage>
					<ChatAssistantMessage>
						<ReportDataProvider
							reports={[
								{ id: report.id, title: report.title, description: report.summary, date: report.checkedAt },
							]}
							onOpen={() => show("report", "report")}
						>
							<ChatReply reply={reply} locale={locale} />
						</ReportDataProvider>
					</ChatAssistantMessage>
					{turns.map((turn, index) =>
						// A conversation only grows, so the place of a turn is its key.
						turn.role === "owner" ? (
							// biome-ignore lint/suspicious/noArrayIndexKey: turns are only added
							<ChatUserMessage key={index}>{turn.text}</ChatUserMessage>
						) : (
							// biome-ignore lint/suspicious/noArrayIndexKey: turns are only added
							<ChatAssistantMessage key={index}>
								<ChatReply reply={turn.text} locale={locale} />
							</ChatAssistantMessage>
						),
					)}
				</ChatLog>
				<ChatComposer locale={locale} onSend={send} />
			</Chat>
		</main>
	);
}
