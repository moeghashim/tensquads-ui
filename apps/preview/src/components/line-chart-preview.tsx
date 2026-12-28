import { TensquadsRenderer } from "../../../../packages/ui/src/openui/index";
import { Card } from "../../../../packages/ui/src/react/Card/Card";
import { ChatUserMessage } from "../../../../packages/ui/src/react/Chat/Chat";
import { ChatReply } from "../../../../packages/ui/src/react/ChatReply/ChatReply";
import { LineChart } from "../../../../packages/ui/src/react/LineChart/LineChart";
import type { Locale } from "../../../../packages/ui/src/schemas/index";
import {
	DECEMBER,
	HALF_YEAR_RATINGS,
	halfYearWeeks,
	monthDays,
	NOVEMBER,
	QUARTER,
	quarterDays,
	RATINGS,
	ratingWeeks,
} from "./line-chart-samples";

export const lineChartCopy = {
	en: {
		demo: "Demo data",
		question: "How are we doing compared to last month?",
		answer:
			"December is ahead. So far you made **SAR 36,610**, about 16% more than in the first 28 days of November. Friday 25 was the best day.",
		salesByDay: "Sales by day in SAR",
		thisMonth: "This month",
		lastMonth: "Last month",
		quarter: "Sales in 90 days",
		quarterText: "SAR 106,830 in total. Friday 25 December was the best day, with SAR 2,000.",
		sales: "Sales",
		ratings: "Rating by week",
		ratingsText: "From 4.3 to 4.8 in eight weeks. The week of 23 November had no reviews.",
		rating: "Rating",
		halfYear: "Rating over half a year",
		halfYearText: "From 4.1 to 4.9 in 26 weeks.",
		soFar: "This month so far",
		soFarText: "SAR 36,610 in 28 days. December has 3 days left.",
		fixture: "OpenUI fixture",
	},
	ar: {
		demo: "بيانات تجريبية",
		question: "كيف أداؤنا مقارنة بالشهر الماضي؟",
		answer:
			"ديسمبر أفضل. حققت حتى الآن **٣٦٬٦١٠ ر.س**، أي أكثر بنحو ١٦٪ من أول ٢٨ يومًا من نوفمبر. كان الجمعة ٢٥ أفضل يوم.",
		salesByDay: "المبيعات اليومية بالريال",
		thisMonth: "هذا الشهر",
		lastMonth: "الشهر الماضي",
		quarter: "المبيعات في ٩٠ يومًا",
		quarterText: "المجموع ١٠٦٬٨٣٠ ر.س. كان الجمعة ٢٥ ديسمبر أفضل يوم، بمبلغ ٢٬٠٠٠ ر.س.",
		sales: "المبيعات",
		ratings: "التقييم الأسبوعي",
		ratingsText: "من ٤٫٣ إلى ٤٫٨ في ثمانية أسابيع. لم تصل أي مراجعة في أسبوع ٢٣ نوفمبر.",
		rating: "التقييم",
		halfYear: "التقييم في نصف سنة",
		halfYearText: "من ٤٫١ إلى ٤٫٩ في ٢٦ أسبوعًا.",
		soFar: "هذا الشهر حتى الآن",
		soFarText: "٣٦٬٦١٠ ر.س في ٢٨ يومًا. بقي من ديسمبر ٣ أيام.",
		fixture: "عينة OpenUI",
	},
};

/** The reply of the first example, as a model writes it. */
export function lineChartReply(locale: Locale) {
	const copy = lineChartCopy[locale];
	const days = monthDays(locale);
	const series = [
		`{label: ${JSON.stringify(copy.thisMonth)}, values: ${JSON.stringify(DECEMBER)}}`,
		`{label: ${JSON.stringify(copy.lastMonth)}, values: ${JSON.stringify(NOVEMBER)}}`,
	];
	return `${copy.answer}\n\n\`\`\`openui\nroot = LineChart(${JSON.stringify(days)}, [${series.join(", ")}], ${JSON.stringify(days[24])}, ${JSON.stringify(copy.salesByDay)})\n\`\`\``;
}

export function LineChartPreview({ locale, stream }: { locale: Locale; stream: string | null }) {
	const copy = lineChartCopy[locale];
	const number = new Intl.NumberFormat(locale === "ar" ? "ar-EG-u-nu-arab" : "en-US");
	return (
		<div className="gallery component-list line-chart-preview">
			<p>{copy.demo}</p>
			<div className="line-chart-preview__chat">
				<ChatUserMessage>{copy.question}</ChatUserMessage>
				<ChatReply reply={lineChartReply(locale)} locale={locale} />
			</div>
			<Card title={copy.quarter} subtitle={copy.quarterText}>
				<LineChart
					label={copy.quarter}
					locale={locale}
					labels={quarterDays(locale)}
					series={[{ key: "sales", label: copy.sales, values: QUARTER }]}
					formatValue={number.format}
				/>
			</Card>
			<Card title={copy.ratings} subtitle={copy.ratingsText}>
				<LineChart
					label={copy.ratings}
					locale={locale}
					labels={ratingWeeks(locale)}
					series={[{ key: "rating", label: copy.rating, values: RATINGS }]}
					formatValue={number.format}
				/>
			</Card>
			<Card title={copy.halfYear} subtitle={copy.halfYearText}>
				<LineChart
					label={copy.halfYear}
					locale={locale}
					labels={halfYearWeeks(locale)}
					series={[{ key: "rating", label: copy.rating, values: HALF_YEAR_RATINGS }]}
					formatValue={number.format}
				/>
			</Card>
			<Card title={copy.soFar} subtitle={copy.soFarText}>
				<LineChart
					label={copy.soFar}
					locale={locale}
					labels={monthDays(locale)}
					series={[{ key: "december", label: copy.sales, values: DECEMBER }]}
					formatValue={number.format}
				/>
			</Card>
			{stream && (
				<section className="component-list" aria-label={copy.fixture}>
					<TensquadsRenderer stream={stream} locale={locale} />
				</section>
			)}
		</div>
	);
}
