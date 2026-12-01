import { TensquadsRenderer } from "@tensquads/ui/openui";
import {
	type BranchDirection,
	BranchSwitcher,
	BranchSwitcherContent,
	Citation,
	CitationList,
	Feedback,
	StarterCards,
	Suggestions,
} from "@tensquads/ui/react";
import { useState } from "react";
import type { Locale } from "../state";

const copy = {
	en: {
		fixture: "OpenUI fixture",
		replyA:
			"Refunds rose from 1.8% to 3.4% between Tuesday and Thursday, driven by two late shipments from the Riyadh warehouse",
		replyB: "and a damaged stoneware batch on order #1043",
		replyC: "Pisa paused automatic replacement offers above SAR 250 until Zurich signs off on the carrier claim",
		sources: [
			{
				index: 1,
				title: "Warehouse SLA log",
				domain: "giza/sla-nov-24",
				excerpt: "Two Riyadh dispatches missed the 24-hour pickup window on Tuesday evening.",
				href: "#sla-nov-24",
			},
			{
				index: 2,
				title: "Order #1043 · Return note",
				domain: "orders/1043 · Kyoto",
				excerpt:
					"Customer reported two cracked stoneware mugs on delivery. Photos verified by Kyoto; refund queued under carrier claim.",
				href: "#order-1043",
			},
			{
				index: 3,
				title: "Refund rule · SAR 250",
				domain: "rules/refund-cap",
				excerpt: "Automatic replacement offers pause above SAR 250 when a carrier claim is open.",
				href: "#refund-cap",
			},
		],
		basicFeedback: "Rating only (no note field)",
		noteFeedback: "With opt-in note field (onNoteSubmit)",
		lastNote: (note: string) => (note ? `Submitted note: ${note}` : "Submitted with no note"),
		suggestions: ["Draft the carrier claim", "List affected orders", "Lower the auto-refund cap"],
		selectedPrompt: (prompt: string) => `Selected: ${prompt}`,
		disabled: "Disabled",
		starters: [
			{
				id: "revenue",
				icon: "bar-chart" as const,
				title: "Review this week's revenue",
				description: "Compare daily SAR totals and refund rate against last week.",
			},
			{
				id: "approvals",
				icon: "inbox" as const,
				title: "Triage pending approvals",
				description: "Inspect refunds and payouts waiting on your decision.",
			},
			{
				id: "sla",
				icon: "shield" as const,
				title: "Check carrier SLA breaches",
				description: "Find delayed Riyadh and Jeddah shipments before customers write in.",
			},
			{
				id: "digest",
				icon: "file-text" as const,
				title: "Prepare the weekly digest",
				description: "Summarize orders, stock alerts and open support tickets.",
			},
		],
		branches: [
			"Draft 1: Refunds rose to 3.4% due to two delayed Riyadh shipments and one damaged stoneware batch.",
			"Draft 2: Refunds increased from 1.8% to 3.4% between Tuesday and Thursday. Pisa paused auto-replacements above SAR 250.",
			"Draft 3: Short summary — 3.4% refund rate this week; carrier claim queued with Zurich for order #1043.",
		],
		interactive: "Interactive",
		first: "First",
		last: "Last",
	},
	ar: {
		fixture: "عينة OpenUI",
		replyA: "ارتفع معدل الاسترداد من ١٫٨٪ إلى ٣٫٤٪ بين الثلاثاء والخميس بسبب شحنتين متأخرتين من مستودع الرياض",
		replyB: "ودفعة أكواب فخارية تالفة في الطلب #١٠٤٣",
		replyC: "أوقف بيزا عروض الاستبدال التلقائي فوق ٢٥٠ ر.س. حتى يعتمد زيورخ مطالبة شركة الشحن",
		sources: [
			{
				index: 1,
				title: "سجل التزام المستودع",
				domain: "giza/sla-nov-24",
				excerpt: "تأخرت شحنتان من مستودع الرياض عن نافذة الاستلام خلال ٢٤ ساعة مساء الثلاثاء.",
				href: "#sla-nov-24",
			},
			{
				index: 2,
				title: "الطلب #١٠٤٣ · ملاحظة الإرجاع",
				domain: "orders/1043 · Kyoto",
				excerpt:
					"أبلغ العميل عن كسر كوبين فخاريين عند التسليم. تحقق كيوتو من الصور وأدرج الاسترداد ضمن مطالبة الشحن.",
				href: "#order-1043",
			},
			{
				index: 3,
				title: "قاعدة الاسترداد · ٢٥٠ ر.س.",
				domain: "rules/refund-cap",
				excerpt: "تتوقف عروض الاستبدال التلقائي فوق ٢٥٠ ر.س. عند فتح مطالبة لدى شركة الشحن.",
				href: "#refund-cap",
			},
		],
		basicFeedback: "تقييم فقط (بدون حقل ملاحظة)",
		noteFeedback: "مع حقل الملاحظة الاختياري (onNoteSubmit)",
		lastNote: (note: string) => (note ? `الملاحظة المرسلة: ${note}` : "تم الإرسال بدون ملاحظة"),
		suggestions: ["إعداد مطالبة الشحن", "عرض الطلبات المتأثرة", "خفض حد الاسترداد التلقائي"],
		selectedPrompt: (prompt: string) => `تم اختيار: ${prompt}`,
		disabled: "معطّل",
		starters: [
			{
				id: "revenue",
				icon: "bar-chart" as const,
				title: "مراجعة إيرادات الأسبوع",
				description: "قارن الإجمالي اليومي بالريال ومعدل الاسترداد بالأسبوع الماضي.",
			},
			{
				id: "approvals",
				icon: "inbox" as const,
				title: "فرز الموافقات المعلّقة",
				description: "راجع طلبات الاسترداد والدفعات التي تنتظر قرارك.",
			},
			{
				id: "sla",
				icon: "shield" as const,
				title: "فحص تأخر الشحنات",
				description: "اكتشف شحنات الرياض وجدة المتأخرة قبل تواصل العملاء.",
			},
			{
				id: "digest",
				icon: "file-text" as const,
				title: "إعداد الملخص الأسبوعي",
				description: "لخّص الطلبات وتنبيهات المخزون وتذاكر الدعم المفتوحة.",
			},
		],
		branches: [
			"النسخة ١: ارتفع معدل الاسترداد إلى ٣٫٤٪ بسبب تأخر شحنتين من الرياض وتلف دفعة فخارية.",
			"النسخة ٢: ارتفع معدل الاسترداد من ١٫٨٪ إلى ٣٫٤٪ بين الثلاثاء والخميس، وأوقف بيزا الاستبدال التلقائي فوق ٢٥٠ ر.س.",
			"النسخة ٣: ملخص مختصر — معدل الاسترداد ٣٫٤٪ هذا الأسبوع؛ مطالبة الشحن للطلب #١٠٤٣ لدى زيورخ.",
		],
		interactive: "تفاعلي",
		first: "الأولى",
		last: "الأخيرة",
	},
} as const;

export function CitationPreview({ locale, stream }: { locale: Locale; stream: string | null }) {
	const words = copy[locale];
	const [active, setActive] = useState<number>(2);
	return (
		<div className="gallery component-preview">
			<div className="component-list">
				<p>
					{words.replyA} <Citation {...words.sources[0]} locale={locale} /> {words.replyB}{" "}
					<Citation {...words.sources[1]} locale={locale} />. {words.replyC}{" "}
					<Citation {...words.sources[2]} locale={locale} />.
				</p>
				<CitationList
					sources={words.sources}
					activeIndex={active}
					locale={locale}
					onSelect={(source) => setActive(source.index)}
				/>
			</div>
			<section className="component-list" aria-label={words.fixture}>
				<TensquadsRenderer stream={stream} locale={locale} />
			</section>
		</div>
	);
}

export function FeedbackPreview({ locale }: { locale: Locale }) {
	const words = copy[locale];
	const [submittedNote, setSubmittedNote] = useState<string | null>(null);
	return (
		<div className="gallery component-preview">
			<div className="component-list">
				<div className="component-example">
					<strong>{words.basicFeedback}</strong>
					<Feedback locale={locale} />
				</div>
				<div className="component-example">
					<strong>{words.noteFeedback}</strong>
					<Feedback locale={locale} onNoteSubmit={(note) => setSubmittedNote(note)} />
					{submittedNote !== null && <p role="status">{words.lastNote(submittedNote)}</p>}
				</div>
				<div className="component-example">
					<strong>{words.disabled}</strong>
					<Feedback locale={locale} defaultValue="up" disabled />
				</div>
			</div>
		</div>
	);
}

export function SuggestionsPreview({ locale, stream }: { locale: Locale; stream: string | null }) {
	const words = copy[locale];
	const [selected, setSelected] = useState<string | null>(null);
	return (
		<div className="gallery component-preview">
			<div className="component-list">
				<Suggestions items={words.suggestions} locale={locale} onSelect={(prompt) => setSelected(prompt)} />
				{selected && <p role="status">{words.selectedPrompt(selected)}</p>}
				<div className="component-example">
					<strong>{words.disabled}</strong>
					<Suggestions items={words.suggestions.slice(0, 2)} locale={locale} disabled />
				</div>
			</div>
			<section className="component-list" aria-label={words.fixture}>
				<TensquadsRenderer stream={stream} locale={locale} />
			</section>
		</div>
	);
}

export function StarterCardsPreview({ locale, stream }: { locale: Locale; stream: string | null }) {
	const words = copy[locale];
	const [selected, setSelected] = useState<string | null>(null);
	return (
		<div className="gallery component-preview">
			<div className="component-list">
				<StarterCards items={words.starters} locale={locale} onSelect={(prompt) => setSelected(prompt)} />
				{selected && <p role="status">{words.selectedPrompt(selected)}</p>}
			</div>
			<section className="component-list" aria-label={words.fixture}>
				<TensquadsRenderer stream={stream} locale={locale} />
			</section>
		</div>
	);
}

export function BranchSwitcherPreview({ locale }: { locale: Locale }) {
	const words = copy[locale];
	const [branch, setBranch] = useState(2);
	const [direction, setDirection] = useState<BranchDirection>("next");
	return (
		<div className="gallery component-preview">
			<div className="component-list">
				<div className="component-example">
					<strong>{words.interactive}</strong>
					<BranchSwitcherContent branchKey={branch} direction={direction}>
						<p>{words.branches[branch - 1]}</p>
					</BranchSwitcherContent>
					<BranchSwitcher
						value={branch}
						total={words.branches.length}
						locale={locale}
						onValueChange={(next, details) => {
							setDirection(details.direction);
							setBranch(next);
						}}
					/>
				</div>
				<div className="component-example">
					<strong>{words.first}</strong>
					<BranchSwitcher defaultValue={1} total={3} locale={locale} />
				</div>
				<div className="component-example">
					<strong>{words.last}</strong>
					<BranchSwitcher defaultValue={3} total={3} locale={locale} />
				</div>
			</div>
		</div>
	);
}
