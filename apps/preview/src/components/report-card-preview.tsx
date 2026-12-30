import { ChatReply, ReportCard, ReportDataProvider, type ReportSummary } from "@tensquads/ui/react";
import type { Locale } from "@tensquads/ui/schemas";
import { useState } from "react";

const copy = {
	en: {
		title: "Burger places near you",
		description: "Your price is right. Your biggest chance is late at night.",
		answer: "Machu finished the study of the places near you.",
		old: "An old, locked reply",
		unknown: "An id that the app does not have",
		fixture: "OpenUI fixture",
		opened: "Opened:",
	},
	ar: {
		title: "مطاعم البرجر القريبة منك",
		description: "سعرك مناسب. فرصتك الأكبر في آخر الليل.",
		answer: "أنهى ماتشو دراسة المطاعم القريبة منك.",
		old: "رد قديم ومقفل",
		unknown: "معرّف لا يعرفه التطبيق",
		fixture: "عينة OpenUI",
		opened: "فُتح:",
	},
};

const call = (id: string) => `\`\`\`openui\nroot = ReportCard("${id}")\n\`\`\``;

export function ReportCardPreview({ locale, stream }: { locale: Locale; stream: string | null }) {
	const t = copy[locale];
	const [opened, setOpened] = useState("");
	const reports: ReportSummary[] = [
		{ id: "olaya-burgers", title: t.title, description: t.description, date: "2026-12-28" },
	];
	return (
		<ReportDataProvider reports={reports} onOpen={setOpened}>
			<div className="gallery dashboard-component-preview">
				<ReportCard locale={locale} title={t.title} description={t.description} date="2026-12-28" href="#report" />
				<section className="component-list" aria-label={t.old}>
					<ChatReply locale={locale} reply={`${t.answer}\n\n${call("olaya-burgers")}`} locked />
				</section>
				<section className="component-list" aria-label={t.unknown}>
					<ChatReply locale={locale} reply={call("no-such-report")} />
				</section>
				{stream && (
					<section className="component-list" aria-label={t.fixture}>
						<ChatReply locale={locale} reply={`\`\`\`openui\n${stream}\n\`\`\``} />
					</section>
				)}
				<output>{opened ? `${t.opened} ${opened}` : ""}</output>
			</div>
		</ReportDataProvider>
	);
}
