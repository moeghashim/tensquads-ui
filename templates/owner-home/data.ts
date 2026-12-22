import type { TaskQueueItem } from "@tensquads/ui/react";
import type { AgentSlug, Locale } from "@tensquads/ui/schemas";

export type OwnerHomeStat = {
	label: string;
	value: number;
	format: "money" | "number" | "percent";
	/** Change against the day before, as a fraction. */
	change: number;
	foot: string;
};

export type OwnerHomeData = {
	title: string;
	/** ISO date of today. The chart ends on this day. */
	today: string;
	sample: string;
	/** The name of the other language. */
	language: string;
	petra: { waiting: string; approve: string; reject: string };
	ask: { button: string; title: string; label: string; send: string; meta: string };
	stats: OwnerHomeStat[];
	chart: { title: string; total: string; sales: number[] };
	decision: {
		heading: string;
		title: string;
		reason: string;
		agent: AgentSlug;
		/** US dollars. */
		amount: number;
		limit: number;
		limitLabel: string;
		/** Added to the queue after approval. */
		task: TaskQueueItem;
	};
	tasksTitle: string;
	tasks: TaskQueueItem[];
};

const today = "2026-12-22";
const sales = [1040, 1120, 980, 1190, 1450, 1180, 1280];

export const ownerHomeData: Record<Locale, OwnerHomeData> = {
	en: {
		title: "Dune Loaf Bakery",
		today,
		sample: "Sample data",
		language: "العربية",
		petra: {
			waiting: "Petra: one decision waits for you. The squad is at work.",
			approve: "Petra: approved. Giza sends the flour order.",
			reject: "Petra: declined. Nothing is ordered.",
		},
		ask: {
			button: "Ask Petra",
			title: "What should the squad do next?",
			label: "Your request",
			send: "Send to Petra",
			meta: "Petra, squad lead",
		},
		stats: [
			{ label: "Sales today", value: 1280, format: "money", change: 0.08, foot: "vs yesterday" },
			{ label: "Orders", value: 146, format: "number", change: 0.05, foot: "vs yesterday" },
			{ label: "Average order", value: 8.77, format: "money", change: 0.03, foot: "vs yesterday" },
			{ label: "Ready on time", value: 0.96, format: "percent", change: 0.02, foot: "vs yesterday" },
		],
		chart: { title: "Sales, last 7 days", total: "in total", sales },
		decision: {
			heading: "Your decision",
			title: "Order 40 kg of flour",
			reason: "Stock runs out on Thursday. The supplier price is the same as last month.",
			agent: "giza",
			amount: 180,
			limit: 100,
			limitLabel: "Your limit",
			task: { id: "order", agent: "giza", title: "Send the flour order", meta: "Giza, inventory", state: "queued" },
		},
		tasksTitle: "The squad today",
		tasks: [
			{
				id: "pack",
				agent: "pisa",
				title: "Pack the morning orders",
				step: "Pisa, orders: 9 of 14 packed",
				state: "running",
				progress: 64,
			},
			{ id: "offer", agent: "rio", title: "Write the weekend offer", meta: "Rio, marketing", state: "queued" },
			{ id: "reviews", agent: "kyoto", title: "Answer 3 new reviews", meta: "Kyoto, support", state: "queued" },
			{ id: "close", agent: "zurich", title: "Close yesterday's sales", meta: "Zurich, finance", state: "done" },
		],
	},
	ar: {
		title: "مخبز رغيف الكثبان",
		today,
		sample: "بيانات تجريبية",
		language: "English",
		petra: {
			waiting: "بترا: قرار واحد بانتظارك. الفريق يعمل.",
			approve: "بترا: تمت الموافقة. الجيزة ترسل طلب الدقيق.",
			reject: "بترا: تم الرفض. لن يُطلب شيء.",
		},
		ask: {
			button: "اسأل بترا",
			title: "ما المهمة التالية للفريق؟",
			label: "طلبك",
			send: "أرسل إلى بترا",
			meta: "بترا، قائدة الفريق",
		},
		stats: [
			{ label: "مبيعات اليوم", value: 1280, format: "money", change: 0.08, foot: "عن أمس" },
			{ label: "الطلبات", value: 146, format: "number", change: 0.05, foot: "عن أمس" },
			{ label: "متوسط الطلب", value: 8.77, format: "money", change: 0.03, foot: "عن أمس" },
			{ label: "جاهز في موعده", value: 0.96, format: "percent", change: 0.02, foot: "عن أمس" },
		],
		chart: { title: "المبيعات في آخر ٧ أيام", total: "إجمالًا", sales },
		decision: {
			heading: "قرارك",
			title: "طلب ٤٠ كغ من الدقيق",
			reason: "ينفد المخزون يوم الخميس. سعر المورد كما كان الشهر الماضي.",
			agent: "giza",
			amount: 180,
			limit: 100,
			limitLabel: "حدّك",
			task: { id: "order", agent: "giza", title: "إرسال طلب الدقيق", meta: "الجيزة، المخزون", state: "queued" },
		},
		tasksTitle: "الفريق اليوم",
		tasks: [
			{
				id: "pack",
				agent: "pisa",
				title: "تجهيز طلبات الصباح",
				step: "بيزا، الطلبات: جُهّز ٩ من ١٤",
				state: "running",
				progress: 64,
			},
			{ id: "offer", agent: "rio", title: "كتابة عرض نهاية الأسبوع", meta: "ريو، التسويق", state: "queued" },
			{ id: "reviews", agent: "kyoto", title: "الرد على ٣ تقييمات", meta: "كيوتو، الدعم", state: "queued" },
			{ id: "close", agent: "zurich", title: "إقفال مبيعات أمس", meta: "زيورخ، المالية", state: "done" },
		],
	},
};
