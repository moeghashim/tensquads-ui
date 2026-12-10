import { useState } from "react";
import { TensquadsRenderer } from "../../../../packages/ui/src/openui/index";
import { Card } from "../../../../packages/ui/src/react/Card/Card";
import { ScatterPlot, type ScatterPlotPoint } from "../../../../packages/ui/src/react/ScatterPlot/ScatterPlot";
import type { Locale } from "../../../../packages/ui/src/schemas/index";

interface SamplePoint {
	id: string;
	x: number;
	y: number;
	en: { label: string; detail: string };
	ar: { label: string; detail: string };
}

const SAMPLE_POINTS: SamplePoint[] = [
	{
		id: "stack-bun",
		x: 32,
		y: 4.2,
		en: { label: "Stack & Bun", detail: "Budget single burger · 195 reviews" },
		ar: { label: "ستاك آند بن", detail: "برجر سنجل اقتصادي · ١٩٥ مراجعة" },
	},
	{
		id: "lane-9",
		x: 33,
		y: 3.9,
		en: { label: "Lane 9 Burgers", detail: "Lunch combos · 118 reviews" },
		ar: { label: "لين ٩ برجر", detail: "وجبات غداء · ١١٨ مراجعة" },
	},
	{
		id: "olaya-smash",
		x: 38,
		y: 4.4,
		en: { label: "Olaya Smash House", detail: "Mid-tier double smash · 288 reviews" },
		ar: { label: "بيت سماش العليا", detail: "دبل سماش متوسط · ٢٨٨ مراجعة" },
	},
	{
		id: "cedar-patty",
		x: 39,
		y: 4.5,
		en: { label: "Cedar Patty", detail: "Truffle Swiss melt · 63 reviews" },
		ar: { label: "سيدار باتي", detail: "ترافل سويس ميلت · ٦٣ مراجعة" },
	},
	{
		id: "griddle",
		x: 41,
		y: 4.6,
		en: { label: "Griddle & Co.", detail: "Classic Double Smash · 412 reviews" },
		ar: { label: "غريدل آند كو", detail: "كلاسيك دبل سماش · ٤١٢ مراجعة" },
	},
	{
		id: "copper-grill",
		x: 48,
		y: 4.7,
		en: { label: "Copper Grill", detail: "Wagyu Brioche Melt · 164 reviews" },
		ar: { label: "كوبر غريل", detail: "واغيو بريوش ميلت · ١٦٤ مراجعة" },
	},
];

export function ScatterPlotPreview({ locale, stream }: { locale: Locale; stream: string | null }) {
	const ar = locale === "ar";
	const [selectedId, setSelectedId] = useState<string | null>("griddle");

	const numberFormatter = new Intl.NumberFormat(ar ? "ar-EG-u-nu-arab" : "en-US", {
		maximumFractionDigits: 0,
	});
	const ratingFormatter = new Intl.NumberFormat(ar ? "ar-EG-u-nu-arab" : "en-US", {
		minimumFractionDigits: 1,
		maximumFractionDigits: 1,
	});

	const points: ScatterPlotPoint[] = SAMPLE_POINTS.map((item) => ({
		id: item.id,
		label: item[locale].label,
		x: item.x,
		y: item.y,
		detail: item[locale].detail,
	}));

	return (
		<div className="gallery component-list">
			<p>{ar ? "بيانات تجريبية" : "Demo data"}</p>
			<Card
				title={ar ? "السعر مقابل التقييم" : "Price against rating"}
				subtitle={
					ar ? "سعر الصنف الكلاسيكي (ر.س.) مقابل تقييم العملاء" : "Classic burger price (SAR) vs customer rating"
				}
			>
				<ScatterPlot
					points={points}
					xLabel={ar ? "السعر (ر.س.)" : "Price (SAR)"}
					yLabel={ar ? "التقييم" : "Rating"}
					xDomain={[28, 52]}
					yDomain={[3.6, 5.0]}
					formatX={(value) =>
						ar ? `${numberFormatter.format(value)} ر.س.` : `SAR ${numberFormatter.format(value)}`
					}
					formatY={(value) => ratingFormatter.format(value)}
					highlight={{ x: 34, y: 4.65, label: ar ? "موقعك المقترح" : "Your spot" }}
					selectedId={selectedId}
					onSelectedChange={setSelectedId}
					locale={locale}
				/>
			</Card>

			<section className="component-list" aria-label={ar ? "عينة OpenUI" : "OpenUI fixture"}>
				<p>{ar ? "بيانات تجريبية" : "Demo data"}</p>
				<TensquadsRenderer stream={stream} locale={locale} />
			</section>
		</div>
	);
}
