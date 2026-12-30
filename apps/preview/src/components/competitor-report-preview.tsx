import { useRouterState } from "@tanstack/react-router";
import { useState } from "react";
import { CompetitorReport } from "../../../../packages/ui/src/react/CompetitorReport/CompetitorReport";
import {
	SegmentedControl,
	SegmentedControlIndicator,
	SegmentedControlItem,
} from "../../../../packages/ui/src/react/SegmentedControl/SegmentedControl";
import type { CompetitorReportData } from "../../../../packages/ui/src/schemas/report";
import { sampleReport } from "../../../../templates/competitor-report/data";

const copy = {
	en: {
		data: "Data of the example",
		complete: "Complete",
		little: "Little data",
		region: "Sample report",
		asked: "Sent to the chat:",
		again: "Asked to check again.",
		back: "Asked to go back to the chat.",
		title: "Bakeries near you",
		summary: "Machu found one bakery near you. Its menu shows no prices.",
		place: "Cedar Bakery",
		gap: "Prices: the menu of Cedar Bakery shows none.",
	},
	ar: {
		data: "بيانات المثال",
		complete: "كاملة",
		little: "بيانات قليلة",
		region: "تقرير تجريبي",
		asked: "أُرسل إلى المحادثة:",
		again: "طُلب التحقق من جديد.",
		back: "طُلبت العودة إلى المحادثة.",
		title: "المخابز القريبة منك",
		summary: "وجد ماتشو مخبزًا واحدًا قريبًا منك. قائمته لا تعرض أسعارًا.",
		place: "مخبز الأرز",
		gap: "الأسعار: قائمة مخبز الأرز لا تعرض أي سعر.",
	},
};

function littleData(locale: "en" | "ar"): CompetitorReportData {
	const t = copy[locale];
	return {
		id: `bakeries-${locale}`,
		checkedAt: "2026-12-28",
		places: [{ id: "cedar", name: t.place, rating: 4.5 }],
		sources: [],
		title: t.title,
		summary: t.summary,
		actions: [],
		findings: [],
		gaps: [t.gap],
	};
}

// The transform makes this box the frame of the floating bar, so that the bar does not cover the site.
const frameBox = {
	boxSizing: "border-box",
	inlineSize: "100%",
	transform: "translate(0)",
	background: "var(--ts-canvas)",
} as const;
const viewport = { display: "block", blockSize: "36rem", overflow: "auto" } as const;
const controls = { display: "flex", flexWrap: "wrap", gap: "var(--ts-space-3)", padding: "var(--ts-space-3)" } as const;

/** The complete example and the example with little data. A framed preview is the page itself. */
export function CompetitorReportPreview({ locale }: { locale: "en" | "ar" }) {
	const t = copy[locale];
	const framed = useRouterState({
		select: (state) => (state.location.search as Record<string, unknown>).frame === true,
	});
	const [example, setExample] = useState<"complete" | "little">("complete");
	const [status, setStatus] = useState("");
	// The framed preview is a document of its own, so it needs its own landmark.
	const Page = framed ? "main" : "div";
	const page = (
		<Page className="competitor-report-preview">
			<div style={controls}>
				<SegmentedControl
					aria-label={t.data}
					value={example}
					onValueChange={(value) => {
						if (value === "complete" || value === "little") setExample(value);
					}}
				>
					<SegmentedControlIndicator />
					<SegmentedControlItem value="complete">{t.complete}</SegmentedControlItem>
					<SegmentedControlItem value="little">{t.little}</SegmentedControlItem>
				</SegmentedControl>
				<output style={{ minInlineSize: 0, overflowWrap: "anywhere" }}>{status}</output>
			</div>
			<CompetitorReport
				locale={locale}
				report={example === "complete" ? sampleReport(locale) : littleData(locale)}
				onBack={() => setStatus(t.back)}
				onAsk={(question) => setStatus(`${t.asked} ${question}`)}
				onAction={() => true}
				onCheckAgain={() => setStatus(t.again)}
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
