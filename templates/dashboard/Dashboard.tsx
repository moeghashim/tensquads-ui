"use client";

import {
	Badge,
	BarChart,
	Bars,
	Card,
	DataTable,
	EmptyState,
	PageHeader,
	StatTile,
	StatusCell,
} from "@tensquads/ui/react";
import type { Locale } from "@tensquads/ui/schemas";

const defaults = {
	en: {
		title: "Store overview",
		subtitle: "Revenue, orders and work across your squad.",
		demo: "Sample data",
		metrics: ["Revenue", "Orders", "Average order", "Profit margin", "Tasks done", "Hours saved"],
		week: "This week",
		comparison: "vs last week",
		trend: "Revenue, last 14 days",
		daily: "Daily revenue",
		queue: "Work by squad",
		queueWindow: "Tasks completed this week",
		squads: ["Orders", "Support", "Marketing", "Finance", "Inventory"],
		activity: "Recent activity",
		columns: ["Task", "Squad", "Status"],
		completed: "Done",
		tasks: ["Update tracking links", "Review refund requests", "Draft a stock reorder"],
		empty: "No activity yet",
		emptyDetail: "Completed squad tasks appear here.",
	},
	ar: {
		title: "نظرة عامة على المتجر",
		subtitle: "الإيرادات والطلبات وأعمال فريقك.",
		demo: "بيانات تجريبية",
		metrics: ["الإيرادات", "الطلبات", "متوسط الطلب", "هامش الربح", "المهام المنجزة", "الوقت الموفر"],
		week: "هذا الأسبوع",
		comparison: "مقارنة بالأسبوع الماضي",
		trend: "الإيرادات في آخر أسبوعين",
		daily: "الإيرادات اليومية",
		queue: "عمل الفريق",
		queueWindow: "المهام المنجزة هذا الأسبوع",
		squads: ["الطلبات", "الدعم", "التسويق", "المالية", "المخزون"],
		activity: "آخر الأنشطة",
		columns: ["المهمة", "الفريق", "الحالة"],
		completed: "تم",
		tasks: ["تحديث روابط التتبع", "مراجعة طلبات الاسترداد", "إعداد طلب تزويد المخزون"],
		empty: "لا توجد أنشطة بعد",
		emptyDetail: "تظهر هنا المهام التي أنجزها فريقك.",
	},
};

type Task = { id: string; title: string; squad: string };

/** Headline numbers. Money is in US dollars. `revenueChange` and `margin` are fractions. */
export type DashboardNumbers = {
	revenue: number;
	revenueChange: number;
	orders: number;
	averageOrder: number;
	margin: number;
	tasksDone: number;
	hoursSaved: number;
};

/** One day of revenue. `date` is an ISO date. */
export type DashboardPoint = { date: string; value: number };

const sampleNumbers: DashboardNumbers = {
	revenue: 8420,
	revenueChange: 0.12,
	orders: 186,
	averageOrder: 45.27,
	margin: 0.31,
	tasksDone: 186,
	hoursSaved: 34,
};

const samplePoints: DashboardPoint[] = [
	980, 1040, 1020, 1110, 1060, 1150, 1160, 1010, 1120, 1090, 1250, 1180, 1330, 1440,
].map((value, index) => ({ date: `2026-10-${14 + index}`, value }));

export type DashboardProps = {
	locale?: Locale;
	copy?: typeof defaults.en;
	numbers?: DashboardNumbers;
	points?: DashboardPoint[];
	tasks?: Task[];
};

export function Dashboard({
	locale = "en",
	copy: customCopy,
	numbers = sampleNumbers,
	points = samplePoints,
	tasks,
}: DashboardProps) {
	const copy = customCopy ?? defaults[locale];
	const revenue = locale === "ar" ? "الإيرادات" : "Revenue";
	const trend = customCopy?.trend ?? (points === samplePoints ? copy.trend : revenue);
	const numberLocale = locale === "ar" ? "ar-EG-u-nu-arab" : "en-US";
	const number = new Intl.NumberFormat(numberLocale);
	const money = new Intl.NumberFormat(numberLocale, { style: "currency", currency: "USD", maximumFractionDigits: 0 });
	const cents = new Intl.NumberFormat(numberLocale, { style: "currency", currency: "USD" });
	const percent = new Intl.NumberFormat(numberLocale, { style: "percent" });
	const delta = new Intl.NumberFormat(numberLocale, { style: "percent", signDisplay: "exceptZero" });
	const spansMonths = new Set(points.map(({ date }) => date.slice(0, 7))).size > 1;
	const day = new Intl.DateTimeFormat(numberLocale, {
		day: "numeric",
		month: spansMonths ? "short" : undefined,
		timeZone: "UTC",
	});
	const metrics = [
		{
			id: "revenue",
			value: money.format(numbers.revenue),
			delta: {
				text: delta.format(numbers.revenueChange),
				tone: numbers.revenueChange < 0 ? "negative" : numbers.revenueChange > 0 ? "positive" : "neutral",
			} as const,
			series: points.slice(-7).map((point) => point.value),
		},
		{ id: "orders", value: number.format(numbers.orders) },
		{ id: "average", value: cents.format(numbers.averageOrder) },
		{ id: "margin", value: percent.format(numbers.margin) },
		{ id: "tasks", value: number.format(numbers.tasksDone) },
		{
			id: "hours",
			value: new Intl.NumberFormat(numberLocale, { style: "unit", unit: "hour" }).format(numbers.hoursSaved),
		},
	];
	const records =
		tasks ??
		copy.tasks.map((title, index) => ({
			id: `task-${1042 - index}`,
			title,
			squad: copy.squads[[0, 1, 4][index] ?? 0] ?? "",
		}));

	return (
		<section className="template-dashboard">
			<PageHeader title={copy.title} subtitle={copy.subtitle} meta={<Badge>{copy.demo}</Badge>} />
			<div className="ts-stat-grid">
				{metrics.map(({ id, ...metric }, index) => (
					<StatTile
						key={id}
						label={copy.metrics[index] ?? ""}
						foot={id === "revenue" ? copy.comparison : copy.week}
						{...metric}
					/>
				))}
			</div>
			<div className="template-dashboard__grid">
				<Card title={trend} subtitle={copy.daily}>
					<BarChart
						label={trend}
						locale={locale}
						points={points.map(({ date, value }) => ({ label: day.format(Date.parse(date)), value }))}
						highlight={[Math.floor(points.length / 2), points.length - 1]}
						formatValue={money.format}
					/>
				</Card>
				<Card title={copy.queue} subtitle={copy.queueWindow}>
					<Bars
						rows={[58, 47, 32, 26, 23].map((value, index) => ({
							label: copy.squads[index] ?? "",
							value,
							display: number.format(value),
						}))}
					/>
				</Card>
			</div>
			<Card title={copy.activity} flush={records.length > 0}>
				{records.length > 0 ? (
					<DataTable
						caption={copy.activity}
						columns={["task", "squad", "status"].map((key, index) => ({ key, label: copy.columns[index] ?? "" }))}
						rows={records.map(({ id, title, squad }) => ({
							id,
							cells: { task: title, squad, status: <StatusCell tone="success" label={copy.completed} /> },
						}))}
					/>
				) : (
					<EmptyState title={copy.empty} description={copy.emptyDetail} />
				)}
			</Card>
		</section>
	);
}
