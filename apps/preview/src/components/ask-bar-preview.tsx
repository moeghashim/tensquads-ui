import { useRouterState } from "@tanstack/react-router";
import { useState } from "react";
import { AskBar } from "../../../../packages/ui/src/react/AskBar/AskBar";
import { Button } from "../../../../packages/ui/src/react/Button/Button";
import { Card } from "../../../../packages/ui/src/react/Card/Card";
import { PageHeader } from "../../../../packages/ui/src/react/PageHeader/PageHeader";

const copy = {
	en: {
		title: "Places near your store",
		subtitle: "Sample data. The places and figures are invented.",
		placeholder: "Ask Petra about this report",
		region: "Sample report",
		action: "Plan it",
		planned: "Added to the plan:",
		sent: "Sent to the chat:",
		cards: [
			["Stay open later", "None of the six sample places is open after 01:00."],
			["Win on delivery", "Sample reviews mention long waits for delivery."],
			["Keep your price", "Your sample price is below the average near you."],
			["What guests like", "Sample reviews praise fresh bread and quick service."],
			["What was not found", "The sample has no prices for drinks."],
		],
	},
	ar: {
		title: "المطاعم القريبة من متجرك",
		subtitle: "بيانات تجريبية. المطاعم والأرقام مختلقة.",
		placeholder: "اسأل بترا عن هذا التقرير",
		region: "تقرير تجريبي",
		action: "خطّط لها",
		planned: "أُضيف إلى الخطة:",
		sent: "أُرسل إلى المحادثة:",
		cards: [
			["افتح حتى وقت متأخر", "لا يفتح أي من المطاعم التجريبية الستة بعد ٠١:٠٠."],
			["تفوّق في التوصيل", "تذكر المراجعات التجريبية طول انتظار التوصيل."],
			["حافظ على سعرك", "سعرك التجريبي أقل من المتوسط القريب منك."],
			["ما يحبه الزبائن", "تمدح المراجعات التجريبية الخبز الطازج وسرعة الخدمة."],
			["ما لم يُعثر عليه", "لا تتضمن العينة أسعار المشروبات."],
		],
	},
};

const column = {
	display: "grid",
	gridTemplateColumns: "minmax(0, 1fr)",
	gap: "var(--ts-space-4)",
	maxInlineSize: "48rem",
	marginInline: "auto",
	padding: "var(--ts-space-4)",
} as const;
// The transform makes this box the frame of the floating bar, so that the bar does not cover the site.
const frameBox = {
	boxSizing: "border-box",
	inlineSize: "100%",
	transform: "translate(0)",
	background: "var(--ts-canvas)",
} as const;
const viewport = { display: "block", blockSize: "24rem", overflow: "auto" } as const;

/** A page to read with the bar last in it. A framed preview is that page itself. */
export function AskBarPreview({ locale }: { locale: "en" | "ar" }) {
	const t = copy[locale];
	const framed = useRouterState({
		select: (state) => (state.location.search as Record<string, unknown>).frame === true,
	});
	const [status, setStatus] = useState("");
	// The framed preview is a document of its own, so it needs its own landmark.
	const Page = framed ? "main" : "div";
	const page = (
		<Page style={column}>
			<PageHeader title={t.title} subtitle={t.subtitle} />
			{t.cards.map(([title, body]) => (
				<Card key={title} title={title}>
					<p style={{ marginBlockStart: 0 }}>{body}</p>
					<Button
						size="sm"
						variant="soft"
						aria-label={`${t.action}: ${title}`}
						onClick={() => setStatus(`${t.planned} ${title}`)}
					>
						{t.action}
					</Button>
				</Card>
			))}
			<output style={{ minInlineSize: 0, overflowWrap: "anywhere" }}>{status}</output>
			<AskBar
				locale={locale}
				placeholder={t.placeholder}
				onSend={(question) => setStatus(`${t.sent} ${question}`)}
			/>
		</Page>
	);
	if (framed) return page;
	return (
		<div className="component-list" style={frameBox}>
			{/* biome-ignore lint/a11y/noNoninteractiveTabindex: a scrollable region must be keyboard focusable */}
			<section aria-label={t.region} tabIndex={0} style={viewport}>
				{page}
			</section>
		</div>
	);
}
