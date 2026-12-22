import { useState } from "react";
import { TensquadsRenderer } from "../../../../packages/ui/src/openui/index";
import { Card } from "../../../../packages/ui/src/react/Card/Card";
import { CompetitorMap, type CompetitorMapPlace } from "../../../../packages/ui/src/react/CompetitorMap/CompetitorMap";
import { DataTable, StackCell } from "../../../../packages/ui/src/react/DataTable/DataTable";
import type { Locale } from "../../../../packages/ui/src/schemas/index";

interface SampleCompetitor {
	id: string;
	number: number;
	position: { x: number; y: number };
	en: {
		name: string;
		signature: string;
		priceLabel: string;
		distance: string;
		rating: string;
		classic: string;
		hours: string;
		praise: string;
		complaint: string;
	};
	ar: {
		name: string;
		signature: string;
		priceLabel: string;
		distance: string;
		rating: string;
		classic: string;
		hours: string;
		praise: string;
		complaint: string;
	};
}

const SAMPLE_COMPETITORS: SampleCompetitor[] = [
	{
		id: "griddle",
		number: 1,
		position: { x: 35, y: 32 },
		en: {
			name: "Griddle & Co.",
			signature: "Classic Double Smash",
			priceLabel: "Mid",
			distance: "0.4 km",
			rating: "4.6 (412)",
			classic: "SAR 41",
			hours: "12:00 – 01:00",
			praise: "Crispy lacy edges and consistent brioche toast.",
			complaint: "45-minute delivery waits on Thursday nights.",
		},
		ar: {
			name: "غريدل آند كو",
			signature: "كلاسيك دبل سماش",
			priceLabel: "متوسط",
			distance: "٠٫٤ كم",
			rating: "٤٫٦ (٤١٢)",
			classic: "٤١ ر.س.",
			hours: "١٢:٠٠ – ٠١:٠٠",
			praise: "أطراف مقرمشة وخبز بريوش متقن باستمرار.",
			complaint: "تأخر التوصيل ٤٥ دقيقة في ليالي الخميس.",
		},
	},
	{
		id: "olaya-smash",
		number: 2,
		position: { x: 64, y: 30 },
		en: {
			name: "Olaya Smash House",
			signature: "Olaya Smash Stack",
			priceLabel: "Mid",
			distance: "0.7 km",
			rating: "4.4 (288)",
			classic: "SAR 38",
			hours: "13:00 – 00:30",
			praise: "Generous portions and house pickles.",
			complaint: "Closes right as late-night orders peak.",
		},
		ar: {
			name: "بيت سماش العليا",
			signature: "سماش ستاك العليا",
			priceLabel: "متوسط",
			distance: "٠٫٧ كم",
			rating: "٤٫٤ (٢٨٨)",
			classic: "٣٨ ر.س.",
			hours: "١٣:٠٠ – ٠٠:٣٠",
			praise: "كميات سخية ومخلل محضّر يومياً.",
			complaint: "يغلق مع بداية ذروة طلبات آخر الليل.",
		},
	},
	{
		id: "stack-bun",
		number: 3,
		position: { x: 27, y: 62 },
		en: {
			name: "Stack & Bun",
			signature: "House Single Burger",
			priceLabel: "Budget",
			distance: "1.1 km",
			rating: "4.2 (195)",
			classic: "SAR 32",
			hours: "11:30 – 00:00",
			praise: "Fast counter pickup and approachable prices.",
			complaint: "Thin single patty; fries arrive lukewarm.",
		},
		ar: {
			name: "ستاك آند بن",
			signature: "برجر هاوس سنجل",
			priceLabel: "اقتصادي",
			distance: "١٫١ كم",
			rating: "٤٫٢ (١٩٥)",
			classic: "٣٢ ر.س.",
			hours: "١١:٣٠ – ٠٠:٠٠",
			praise: "استلام سريع وأسعار في متناول الجميع.",
			complaint: "شريحة لحم رفيعة وبطاطس تصل فاترة.",
		},
	},
	{
		id: "copper-grill",
		number: 4,
		position: { x: 74, y: 58 },
		en: {
			name: "Copper Grill",
			signature: "Wagyu Brioche Melt",
			priceLabel: "Premium",
			distance: "1.3 km",
			rating: "4.7 (164)",
			classic: "SAR 48",
			hours: "16:00 – 01:00",
			praise: "Standout beef quality and clean packaging.",
			complaint: "SAR 48 without fries feels steep for a weekday.",
		},
		ar: {
			name: "كوبر غريل",
			signature: "واغيو بريوش ميلت",
			priceLabel: "فاخر",
			distance: "١٫٣ كم",
			rating: "٤٫٧ (١٦٤)",
			classic: "٤٨ ر.س.",
			hours: "١٦:٠٠ – ٠١:٠٠",
			praise: "جودة لحم مميزة وتغليف نظيف.",
			complaint: "٤٨ ر.س بدون بطاطس يعد مرتفعاً لأيام الأسبوع.",
		},
	},
	{
		id: "lane-9",
		number: 5,
		position: { x: 22, y: 28 },
		en: {
			name: "Lane 9 Burgers",
			signature: "Crispy Smash",
			priceLabel: "Budget",
			distance: "1.6 km",
			rating: "3.9 (118)",
			classic: "SAR 33",
			hours: "12:00 – 23:30",
			praise: "Good value combos for lunch.",
			complaint: "Buns turn soggy in delivery bags; frequent missing sauces.",
		},
		ar: {
			name: "لين ٩ برجر",
			signature: "كريسبي سماش",
			priceLabel: "اقتصادي",
			distance: "١٫٦ كم",
			rating: "٣٫٩ (١١٨)",
			classic: "٣٣ ر.س.",
			hours: "١٢:٠٠ – ٢٣:٣٠",
			praise: "وجبات غداء بقيمة مناسبة.",
			complaint: "الخبز يلين في أكياس التوصيل والصلصات تُنسى كثيراً.",
		},
	},
	{
		id: "cedar-patty",
		number: 6,
		position: { x: 56, y: 74 },
		en: {
			name: "Cedar Patty",
			signature: "Truffle Swiss Melt",
			priceLabel: "Mid",
			distance: "1.9 km",
			rating: "4.5 (63)",
			classic: "SAR 39",
			hours: "13:00 – 00:30",
			praise: "Strong truffle sauce and neat dine-in seating.",
			complaint: "Slow prep times after 22:00.",
		},
		ar: {
			name: "سيدار باتي",
			signature: "ترافل سويس ميلت",
			priceLabel: "متوسط",
			distance: "١٫٩ كم",
			rating: "٤٫٥ (٦٣)",
			classic: "٣٩ ر.س.",
			hours: "١٣:٠٠ – ٠٠:٣٠",
			praise: "صلصة ترافل غنية وجلسات داخلية مرتبة.",
			complaint: "بطء التحضير بعد العاشرة مساءً.",
		},
	},
];

export function CompetitorMapPreview({ locale, stream }: { locale: Locale; stream: string | null }) {
	const ar = locale === "ar";
	const [selectedId, setSelectedId] = useState<string | null>("griddle");

	const places: CompetitorMapPlace[] = SAMPLE_COMPETITORS.map((item) => {
		const copy = item[locale];
		return {
			id: item.id,
			number: item.number,
			name: copy.name,
			position: item.position,
			details: {
				badge: copy.priceLabel,
				facts: [
					{
						label: ar ? "الصنف الأشهر" : "Signature item",
						value: `${copy.signature}${ar ? "، " : " · "}${copy.classic}`,
					},
					{
						label: ar ? "المراجعات" : "Reviews",
						value: copy.rating,
					},
					{
						label: ar ? "ساعات العمل" : "Hours",
						value: copy.hours,
					},
				],
				notes: [
					{
						label: ar ? "ما يمدحه العملاء" : "Customers praise",
						value: copy.praise,
						tone: "success",
					},
					{
						label: ar ? "أبرز شكوى" : "Common complaint",
						value: copy.complaint,
						tone: "danger",
					},
				],
			},
		};
	});

	const rows = SAMPLE_COMPETITORS.map((item) => {
		const copy = item[locale];
		return {
			id: item.id,
			cells: {
				name: <StackCell primary={copy.name} secondary={copy.signature} />,
				distance: copy.distance,
				rating: copy.rating,
				classic: copy.classic,
			},
		};
	});

	return (
		<div className="gallery component-list">
			<p>{ar ? "بيانات تجريبية" : "Demo data"}</p>
			<div className="dashboard-grid">
				<Card
					title={ar ? "من هم المنافسون" : "Who the competitors are"}
					subtitle={ar ? "اختر دبوساً أو صفاً لعرض تفاصيل المنافس" : "Select a pin or row to inspect a competitor"}
					count={ar ? "٦" : "6"}
				>
					<CompetitorMap
						label={ar ? "خريطة منافسي حي العليا" : "Olaya district competitor map"}
						places={places}
						spot={{ position: { x: 50, y: 50 }, label: ar ? "موقعك المقترح" : "Your spot" }}
						areaLabel={ar ? "حي العليا" : "Olaya District"}
						radius={ar ? "٢ كم" : "2 km"}
						locale={locale}
						selectedId={selectedId}
						onSelectedChange={setSelectedId}
					/>
				</Card>

				<Card
					title={ar ? "المنافسون" : "Competitors"}
					subtitle={
						ar ? "الجدول متزامن مع الخريطة عبر المعرّف المحدد" : "Paired with the map through the selected id"
					}
					flush
				>
					<DataTable
						caption={ar ? "قائمة المنافسين في حي العليا" : "Olaya district competitors"}
						columns={[
							{ key: "name", label: ar ? "المنافس" : "Competitor" },
							{ key: "distance", label: ar ? "المسافة" : "Distance", align: "end" },
							{ key: "rating", label: ar ? "التقييم" : "Rating", align: "end" },
							{ key: "classic", label: ar ? "الكلاسيك" : "Classic", align: "end" },
						]}
						rows={rows}
						selectedId={selectedId ?? undefined}
						onRowSelect={(id) => setSelectedId(id)}
					/>
				</Card>
			</div>

			<section className="component-list" aria-label={ar ? "عينة OpenUI" : "OpenUI fixture"}>
				<p>{ar ? "بيانات تجريبية" : "Demo data"}</p>
				<TensquadsRenderer stream={stream} locale={locale} />
			</section>
		</div>
	);
}
