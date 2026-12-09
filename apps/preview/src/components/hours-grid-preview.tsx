import { TensquadsRenderer } from "@tensquads/ui/openui";
import { Card, HoursGrid, type HoursGridRow } from "@tensquads/ui/react";
import type { Locale } from "@tensquads/ui/schemas";

function competitorRows(locale: Locale): HoursGridRow[] {
	const ar = locale === "ar";
	return [
		{ id: "griddle", label: ar ? "غريدل آند كو" : "Griddle & Co.", spans: [{ start: 12, end: 1 }] },
		{ id: "olaya-smash", label: ar ? "بيت سماش العليا" : "Olaya Smash House", spans: [{ start: 13, end: 0.5 }] },
		{ id: "stack-bun", label: ar ? "ستاك آند بن" : "Stack & Bun", spans: [{ start: 11.5, end: 0 }] },
		{ id: "copper-grill", label: ar ? "كوبر غريل" : "Copper Grill", spans: [{ start: 16, end: 1 }] },
		{ id: "lane-9", label: ar ? "لين ٩ برجر" : "Lane 9 Burgers", spans: [{ start: 12, end: 23.5 }] },
		{ id: "cedar-patty", label: ar ? "سيدار باتي" : "Cedar Patty", spans: [{ start: 13, end: 0.5 }] },
		{ id: "your-spot", label: ar ? "موقعك المقترح" : "Your spot", spans: [{ start: 18, end: 3 }] },
	];
}

function splitShiftRows(locale: Locale): HoursGridRow[] {
	const ar = locale === "ar";
	return [
		{
			id: "griddle-split",
			label: ar ? "غريدل آند كو" : "Griddle & Co.",
			spans: [
				{ start: 12, end: 15 },
				{ start: 18, end: 23 },
			],
		},
		{
			id: "copper-split",
			label: ar ? "كوبر غريل" : "Copper Grill",
			spans: [{ start: 16, end: 23 }],
		},
	];
}

export function HoursGridPreview({ locale, stream }: { locale: Locale; stream: string | null }) {
	const ar = locale === "ar";
	return (
		<div className="gallery dashboard-component-preview">
			<Card
				title={ar ? "ساعات عمل المنافسين" : "When they are open"}
				subtitle={
					ar
						? "التغطية بالساعة من ١١:٠٠ حتى ٠٣:٠٠ · الفجوة المظللة بلا منافسين"
						: "Hourly coverage from 11:00 to 03:00 · highlighted window has zero local competitors"
				}
			>
				<HoursGrid
					caption={ar ? "ساعات عمل المنافسين" : "Competitor opening hours"}
					startHour={11}
					endHour={3}
					rows={competitorRows(locale)}
					highlightedRowId="your-spot"
					gap={{
						start: 1,
						end: 3,
						label: ar ? "لا أحد مفتوح بعد ٠١:٠٠" : "0 open after 01:00",
					}}
					locale={locale}
				/>
			</Card>

			<Card
				title={ar ? "فترات عمل متقطعة" : "Split shifts"}
				subtitle={ar ? "مثال بدون صف مميز أو فجوة" : "Example without a highlighted row or gap"}
			>
				<HoursGrid
					caption={ar ? "فترات العمل اليومية" : "Daily shift coverage"}
					startHour={11}
					endHour={24}
					rows={splitShiftRows(locale)}
					locale={locale}
				/>
			</Card>

			{stream && (
				<section className="component-list" aria-label={ar ? "عينة OpenUI" : "OpenUI fixture"}>
					<TensquadsRenderer stream={stream} locale={locale} />
				</section>
			)}
		</div>
	);
}
