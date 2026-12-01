import { TensquadsRenderer } from "@tensquads/ui/openui";
import {
	Button,
	type LiveRun,
	LiveRuns,
	TaskQueue,
	type TaskQueueAction,
	type TaskQueueItem,
} from "@tensquads/ui/react";
import { useState } from "react";
import type { Locale } from "../state";

const BASE_NOW = Date.parse("2026-12-01T12:00:00.000Z");

function initialRuns(locale: Locale): LiveRun[] {
	if (locale === "ar") {
		return [
			{
				id: "r1",
				agent: "zurich",
				title: "مطابقة تسويات مدى اليومية",
				meta: "زيورخ · الدفعة",
				reference: "MADA-2026-1128",
				state: "needs",
				startedAt: BASE_NOW - 78_000,
				mine: true,
			},
			{
				id: "r2",
				agent: "giza",
				title: "مزامنة المخزون عبر ٣ مستودعات",
				meta: "الجيزة · فحص ١٤٨ صنفًا",
				state: "running",
				startedAt: BASE_NOW - 42_000,
				mine: true,
			},
			{
				id: "r3",
				agent: "rio",
				title: "كتابة أوصاف المنتجات بالعربية والإنجليزية",
				meta: "ريو · ٢٤ من ٤٠ منتجًا",
				state: "running",
				startedAt: BASE_NOW - 19_000,
				mine: false,
			},
			{
				id: "r4",
				agent: "pisa",
				title: "تأكيد بوالص شحن أرامكس",
				meta: "بيزا · ١٨ طردًا",
				state: "done",
				durationSeconds: 34,
				mine: true,
			},
			{
				id: "r5",
				agent: "kyoto",
				title: "الرد على تذاكر تأخر التوصيل",
				meta: "كيوتو · تعذر الاتصال بواجهة الشحن",
				state: "failed",
				durationSeconds: 51,
				mine: false,
			},
		];
	}
	return [
		{
			id: "r1",
			agent: "zurich",
			title: "Reconcile Mada settlements",
			meta: "Zurich · Batch",
			reference: "MADA-2026-1128",
			state: "needs",
			startedAt: BASE_NOW - 78_000,
			mine: true,
		},
		{
			id: "r2",
			agent: "giza",
			title: "Sync stock across 3 warehouses",
			meta: "Giza · 148 SKUs checked",
			state: "running",
			startedAt: BASE_NOW - 42_000,
			mine: true,
		},
		{
			id: "r3",
			agent: "rio",
			title: "Write Arabic and English descriptions",
			meta: "Rio · 24 of 40 products",
			state: "running",
			startedAt: BASE_NOW - 19_000,
			mine: false,
		},
		{
			id: "r4",
			agent: "pisa",
			title: "Confirm Aramex pickup labels",
			meta: "Pisa · 18 parcels",
			state: "done",
			durationSeconds: 34,
			mine: true,
		},
		{
			id: "r5",
			agent: "kyoto",
			title: "Reply to late delivery tickets",
			meta: "Kyoto · Rate limit on carrier API",
			state: "failed",
			durationSeconds: 51,
			mine: false,
		},
	];
}

export function LiveRunsPreview({ locale, stream }: { locale: Locale; stream: string | null }) {
	const ar = locale === "ar";
	const [runs, setRuns] = useState<LiveRun[]>(() => initialRuns(locale));
	const [now, setNow] = useState(BASE_NOW);
	const [opened, setOpened] = useState<string | null>(null);

	return (
		<div className="gallery component-list" data-testid="live-runs-preview">
			<div className="component-example">
				<Button variant="soft" size="sm" onClick={() => setNow((value) => value + 5000)}>
					{ar ? "تقديم المؤقت ٥ ثوانٍ" : "Advance timer +5 s"}
				</Button>
				<Button
					variant="soft"
					size="sm"
					onClick={() =>
						setRuns((current) =>
							current.map((run) => (run.id === "r2" ? { ...run, state: "done", durationSeconds: 47 } : run)),
						)
					}
				>
					{ar ? "إكمال مزامنة المخزون" : "Settle stock sync"}
				</Button>
			</div>
			<LiveRuns
				aria-label={ar ? "معاينة العمليات الحية" : "Live runs preview"}
				runs={runs}
				now={now}
				locale={locale}
				onOpen={(run) => setOpened(run.title)}
			/>
			{opened && (
				<p role="status" data-testid="live-runs-opened">
					{ar ? `تم فتح: ${opened}` : `Opened: ${opened}`}
				</p>
			)}
			<LiveRuns runs={[]} now={now} locale={locale} title={ar ? "حالة فارغة" : "Empty state"} />
			{stream && (
				<section className="component-list" aria-label={ar ? "عينة OpenUI" : "OpenUI fixture"}>
					<TensquadsRenderer stream={stream} locale={locale} />
				</section>
			)}
		</div>
	);
}

function initialTasks(locale: Locale): TaskQueueItem[] {
	if (locale === "ar") {
		return [
			{
				id: "t1",
				agent: "zurich",
				title: "مطابقة تسويات مدى اليومية",
				step: "مطابقة ١١٢ دفعة مع كشف الحساب البنكي",
				state: "running",
				progress: 68,
			},
			{
				id: "t2",
				agent: "giza",
				title: "مزامنة المخزون عبر القنوات",
				step: "تحديث الكميات في سلة والمتجر",
				state: "running",
				progress: 41,
			},
			{
				id: "t3",
				agent: "rio",
				title: "توليد صور المنتجات للاستوديو",
				meta: "ريو · ١٢ صنفًا · بعد مزامنة المخزون",
				state: "queued",
			},
			{
				id: "t4",
				agent: "pisa",
				title: "تجهيز كشف شحن أرامكس",
				meta: "بيزا · ٢٦ طلبًا",
				state: "queued",
			},
			{
				id: "t5",
				agent: "kyoto",
				title: "صياغة ردود سياسة الاسترجاع",
				meta: "كيوتو · ٧ محادثات مفتوحة",
				state: "queued",
			},
			{
				id: "t6",
				agent: "pisa",
				title: "إرسال تحديثات شحن الطلبات",
				meta: "بيزا · اكتملت خلال ٤٨ ث",
				state: "done",
			},
			{
				id: "t7",
				agent: "zurich",
				title: "تصدير ملخص ضريبة القيمة المضافة",
				meta: "زيورخ · فشل: انتهت مهلة البوابة",
				state: "failed",
			},
			{
				id: "t8",
				agent: "giza",
				title: "استيراد قائمة أسعار المورّد",
				meta: "الجيزة · ألغاها مو",
				state: "canceled",
			},
			{
				id: "t9",
				agent: "rio",
				title: "ترجمة عناوين الحملة الموسمية",
				meta: "ريو · اكتملت خلال ٣٢ ث",
				state: "done",
			},
		];
	}
	return [
		{
			id: "t1",
			agent: "zurich",
			title: "Reconcile Mada settlements",
			step: "Matching 112 payouts against bank statement",
			state: "running",
			progress: 68,
		},
		{
			id: "t2",
			agent: "giza",
			title: "Sync stock across channels",
			step: "Updating Salla and storefront counts",
			state: "running",
			progress: 41,
		},
		{
			id: "t3",
			agent: "rio",
			title: "Generate studio product photos",
			meta: "Rio · 12 SKUs · waits for stock sync",
			state: "queued",
		},
		{
			id: "t4",
			agent: "pisa",
			title: "Prepare Aramex manifest",
			meta: "Pisa · 26 orders",
			state: "queued",
		},
		{
			id: "t5",
			agent: "kyoto",
			title: "Draft return policy replies",
			meta: "Kyoto · 7 open threads",
			state: "queued",
		},
		{
			id: "t6",
			agent: "pisa",
			title: "Send order dispatch updates",
			meta: "Pisa · Done in 48 s",
			state: "done",
		},
		{
			id: "t7",
			agent: "zurich",
			title: "Export ZATCA VAT summary",
			meta: "Zurich · Failed: gateway timed out",
			state: "failed",
		},
		{
			id: "t8",
			agent: "giza",
			title: "Import supplier price sheet",
			meta: "Giza · Canceled by Moe",
			state: "canceled",
		},
		{
			id: "t9",
			agent: "rio",
			title: "Translate seasonal campaign headings",
			meta: "Rio · Done in 32 s",
			state: "done",
		},
	];
}

export function TaskQueuePreview({ locale, stream }: { locale: Locale; stream: string | null }) {
	const ar = locale === "ar";
	const [tasks, setTasks] = useState<TaskQueueItem[]>(() => initialTasks(locale));
	const [lastAction, setLastAction] = useState<string | null>(null);

	const handleChange = (next: TaskQueueItem[], action: TaskQueueAction, id: string) => {
		setTasks(next);
		setLastAction(`${action}:${id}`);
	};

	return (
		<div className="gallery component-list" data-testid="task-queue-preview">
			<TaskQueue
				aria-label={ar ? "معاينة قائمة المهام" : "Task queue preview"}
				tasks={tasks}
				onTasksChange={handleChange}
				concurrency={2}
				finishedLimit={3}
				title={ar ? "مساحة عمل المتجر · مهام الفريق" : "Store workspace · Agent tasks"}
				locale={locale}
			/>
			{lastAction && <p data-testid="task-queue-last-action">{lastAction}</p>}
			<TaskQueue tasks={[]} locale={locale} title={ar ? "قائمة فارغة" : "Empty queue"} />
			{stream && (
				<section className="component-list" aria-label={ar ? "عينة OpenUI" : "OpenUI fixture"}>
					<TensquadsRenderer stream={stream} locale={locale} />
				</section>
			)}
		</div>
	);
}
