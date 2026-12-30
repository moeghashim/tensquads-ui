import { useRouter, useRouterState } from "@tanstack/react-router";
import { ChatReply, ReportCard, ReportDataProvider } from "@tensquads/ui/react";
import type { Locale } from "@tensquads/ui/schemas";
import { useState } from "react";
import { sampleReport } from "../../../../templates/competitor-report/data";
import { useReaderSearch } from "./use-reader-search";

const copy = {
	en: {
		description: "Your price is right. Your biggest chance is late at night.",
		answer: "Machu finished the study of the places near you.",
		old: "An old, locked reply",
		study: "Your study",
		question: "Check the prices again on Thursday",
		reason: "Machu reads the menus again before the weekend.",
		unknown: "An id that the app does not have",
		fixture: "OpenUI fixture",
		opened: "Opened:",
	},
	ar: {
		description: "سعرك مناسب. فرصتك الأكبر في آخر الليل.",
		answer: "أنهى ماتشو دراسة المطاعم القريبة منك.",
		old: "رد قديم ومقفل",
		study: "دراستك",
		question: "فحص الأسعار مرة أخرى يوم الخميس",
		reason: "يقرأ ماتشو قوائم الأسعار مرة أخرى قبل نهاية الأسبوع.",
		unknown: "معرّف لا يعرفه التطبيق",
		fixture: "عينة OpenUI",
		opened: "فُتح:",
	},
};

const call = (id: string) => `\`\`\`openui\nroot = ReportCard("${id}")\n\`\`\``;

// The owner answered this question, so the host locked the reply. The report in it still opens.
const answered = (t: (typeof copy)["en"]) => `\`\`\`openui
root = Card(${JSON.stringify(t.study)}, null, null, [study, next])
study = ReportCard("olaya-burgers")
next = ApprovalCard("check-prices", ${JSON.stringify(t.question)}, ${JSON.stringify(t.reason)}, "check-prices")
\`\`\``;

export function ReportCardPreview({ locale, stream }: { locale: Locale; stream: string | null }) {
	const router = useRouter();
	const search = useRouterState({ select: (state) => state.location.search as Record<string, unknown> });
	const settings = useReaderSearch(search);
	const href = router.buildLocation({
		to: "/components/$name",
		params: { name: "CompetitorReport" },
		search: settings,
	}).href;
	const t = copy[locale];
	const [opened, setOpened] = useState("");
	const { title, checkedAt } = sampleReport(locale);
	const summary = { title, date: checkedAt, description: t.description };
	return (
		<ReportDataProvider reports={[{ id: "olaya-burgers", ...summary }]} onOpen={setOpened}>
			<div
				className="gallery dashboard-component-preview"
				ref={(gallery) => {
					const link = gallery?.querySelector<HTMLAnchorElement>(':scope > [data-slot="report-card"] a');
					if (link) link.target = search.frame === true ? "_top" : "_self";
				}}
			>
				<ReportCard locale={locale} {...summary} href={href} />
				<section className="component-list" aria-label={t.old}>
					<ChatReply locale={locale} reply={`${t.answer}\n\n${answered(t)}`} locked />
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
