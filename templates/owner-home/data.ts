import type { TaskQueueItem } from "@tensquads/ui/react";
import type { AgentSlug, Locale } from "@tensquads/ui/schemas";

export type OwnerHomeStat = {
	label: string;
	value: number;
	format: "money" | "number" | "percent";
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

type Labels = [string, string, string, string];

/** One set of numbers for both languages. */
const stats = (foot: string, [a, b, c, d]: Labels): OwnerHomeStat[] => [
	{ label: a, value: 1280, format: "money", change: 0.08, foot },
	{ label: b, value: 146, format: "number", change: 0.05, foot },
	{ label: c, value: 8.77, format: "money", change: 0.03, foot },
	{ label: d, value: 0.96, format: "percent", change: 0.02, foot },
];

function task(id: string, agent: AgentSlug, title: string, meta: string, state: TaskQueueItem["state"] = "queued") {
	return { id, agent, title, meta, state };
}

const pack = (title: string, step: string): TaskQueueItem => ({
	id: "pack",
	agent: "pisa",
	title,
	step,
	state: "running",
	progress: 64,
});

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
		stats: stats("vs yesterday", ["Sales today", "Orders", "Average order", "Ready on time"]),
		chart: { title: "Sales, last 7 days", total: "in total", sales },
		decision: {
			heading: "Your decision",
			title: "Order 40 kg of flour",
			reason: "Stock runs out on Thursday. The supplier price is the same as last month.",
			agent: "giza",
			amount: 180,
			limit: 100,
			limitLabel: "Your limit",
			task: task("order", "giza", "Send the flour order", "Giza, inventory"),
		},
		tasksTitle: "The squad today",
		tasks: [
			pack("Pack the morning orders", "Pisa, orders: 9 of 14 packed"),
			task("offer", "rio", "Write the weekend offer", "Rio, marketing"),
			task("reviews", "kyoto", "Answer 3 new reviews", "Kyoto, support"),
			task("prices", "machu", "Compare flour prices", "Machu, market research", "done"),
			task("close", "zurich", "Close yesterday's sales", "Zurich, finance", "done"),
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
		stats: stats("عن أمس", ["مبيعات اليوم", "الطلبات", "متوسط الطلب", "جاهز في موعده"]),
		chart: { title: "المبيعات في آخر ٧ أيام", total: "إجمالًا", sales },
		decision: {
			heading: "قرارك",
			title: "طلب ٤٠ كغ من الدقيق",
			reason: "ينفد المخزون يوم الخميس. سعر المورد كما كان الشهر الماضي.",
			agent: "giza",
			amount: 180,
			limit: 100,
			limitLabel: "حدّك",
			task: task("order", "giza", "إرسال طلب الدقيق", "الجيزة، المخزون"),
		},
		tasksTitle: "الفريق اليوم",
		tasks: [
			pack("تجهيز طلبات الصباح", "بيزا، الطلبات: جُهّز ٩ من ١٤"),
			task("offer", "rio", "كتابة عرض نهاية الأسبوع", "ريو، التسويق"),
			task("reviews", "kyoto", "الرد على ٣ تقييمات", "كيوتو، الدعم"),
			task("prices", "machu", "مقارنة أسعار الدقيق", "ماتشو، أبحاث السوق", "done"),
			task("close", "zurich", "إقفال مبيعات أمس", "زيورخ، المالية", "done"),
		],
	},
};
