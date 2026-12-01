import { TensquadsRenderer } from "@tensquads/ui/openui";
import { Button, Card, RunWaterfall, type RunWaterfallStep } from "@tensquads/ui/react";
import { useState } from "react";
import type { Locale } from "../state";

function marketSteps(ar: boolean): readonly RunWaterfallStep[] {
	if (ar) {
		return [
			{
				id: "mr-plan",
				agent: "petra",
				title: "تخطيط نطاق البحث",
				kind: "القيادة",
				start: 0,
				duration: 2.5,
				status: "done",
				detail: {
					input: "ملخّص مو: حصر منافسي الأدوات المنزلية في الرياض ووعود التوصيل ونطاقات الأسعار.",
					outputs: [{ kind: "file", label: "riyadh-research-brief.md", meta: "٤ أسئلة بحثية · ٦ متاجر" }],
				},
			},
			{
				id: "mr-research",
				agent: "rio",
				title: "بحث المنافسين والأسعار",
				kind: "البحث",
				start: 2.5,
				duration: 9.5,
				status: "done",
				children: [
					{
						id: "mr-search",
						agent: "rio",
						title: "البحث عن متاجر الأدوات المنزلية في الرياض",
						kind: "بحث ويب",
						start: 2.5,
						duration: 3,
						status: "done",
						detail: {
							input: "استعلامات تغطي أدوات المائدة الخزفية ومفارش الكتان والتوصيل في اليوم نفسه.",
							outputs: [
								{
									kind: "source",
									label: "دليل متاجر الأدوات المنزلية بالرياض",
									url: "https://directory.sa/home-goods/riyadh",
									meta: "فهرسة ١٨ متجرًا نشطًا",
								},
							],
						},
					},
					{
						id: "mr-compare",
						agent: "rio",
						title: "مقارنة ٦ متاجر",
						kind: "٦ متاجر",
						start: 5.5,
						duration: 4.5,
						status: "done",
						detail: {
							input: "أبرز ٦ متاجر أدوات منزلية في الرياض مرتّبة حسب سرعة التوصيل وعروض الحزم.",
							outputs: [
								{
									kind: "source",
									label: "المتجر أ — أدوات المائدة والضيافة",
									url: "https://riyadh-retail-a.example/tableware",
									meta: "متوسط السلة ٣٤٠ ر.س. · توصيل خلال ٢٤ ساعة",
								},
								{ kind: "file", label: "riyadh-6-stores-matrix.csv", meta: "٦ متاجر · مقارنة ٤٢ صنفًا" },
							],
						},
					},
					{
						id: "mr-summarize",
						agent: "rio",
						title: "تلخيص نتائج السوق",
						kind: "ملخص",
						start: 10,
						duration: 2,
						status: "done",
						detail: {
							input: "مصفوفة الأسعار الموحّدة وشروط الشحن.",
							outputs: [{ kind: "file", label: "competitor-summary.md", meta: "٣ فجوات سعرية · فرصتا توصيل" }],
						},
					},
				],
			},
			{
				id: "mr-pricing",
				agent: "zurich",
				title: "نمذجة التسعير والهامش",
				kind: "التسعير",
				start: 11.5,
				duration: 4.5,
				status: "done",
				detail: {
					input: "مصفوفة أسعار المنافسين من ريو مع تكاليف الشحن داخل الرياض.",
					outputs: [{ kind: "file", label: "pricing-model-sar.xlsx", meta: "٣ شرائح سعرية · هامش مستهدف ٣٨٪" }],
				},
			},
			{
				id: "mr-launch",
				agent: "kyoto",
				title: "إعداد مسودة خطة الإطلاق",
				kind: "خطة الإطلاق",
				start: 14.5,
				duration: 3,
				status: "running",
				detail: {
					input: "ملخص المنافسين من ريو وشرائح الهامش من زيورخ.",
					outputs: [{ kind: "draft", label: "خطة إطلاق الرياض (مسودة قيد الإعداد)", meta: "القسم ٢ من ٤" }],
				},
			},
		];
	}
	return [
		{
			id: "mr-plan",
			agent: "petra",
			title: "Plan research scope",
			kind: "Lead",
			start: 0,
			duration: 2.5,
			status: "done",
			detail: {
				input: "Owner brief from Moe: map Riyadh home-goods competitors, delivery promises, and price bands.",
				outputs: [
					{ kind: "file", label: "riyadh-research-brief.md", meta: "4 research questions · 6 target stores" },
				],
			},
		},
		{
			id: "mr-research",
			agent: "rio",
			title: "Research competitors and pricing",
			kind: "Research",
			start: 2.5,
			duration: 9.5,
			status: "done",
			children: [
				{
					id: "mr-search",
					agent: "rio",
					title: "Search Riyadh home-goods stores",
					kind: "Web search",
					start: 2.5,
					duration: 3,
					status: "done",
					detail: {
						input: "Queries covering Riyadh ceramic tableware, linen bedding, and same-day delivery storefronts.",
						outputs: [
							{
								kind: "source",
								label: "Riyadh Home Retail Directory",
								url: "https://directory.sa/home-goods/riyadh",
								meta: "18 active storefronts indexed",
							},
						],
					},
				},
				{
					id: "mr-compare",
					agent: "rio",
					title: "Compare 6 stores",
					kind: "6 stores",
					start: 5.5,
					duration: 4.5,
					status: "done",
					detail: {
						input: "Top 6 Riyadh home-goods storefronts shortlisted by delivery speed and bundle pricing.",
						outputs: [
							{
								kind: "source",
								label: "Storefront A — Tableware & Dining",
								url: "https://riyadh-retail-a.example/tableware",
								meta: "Median basket SAR 340 · 24h delivery",
							},
							{ kind: "file", label: "riyadh-6-stores-matrix.csv", meta: "6 stores · 42 SKUs compared" },
						],
					},
				},
				{
					id: "mr-summarize",
					agent: "rio",
					title: "Summarize market findings",
					kind: "Synthesis",
					start: 10,
					duration: 2,
					status: "done",
					detail: {
						input: "Normalized price matrix and shipping terms across 6 Riyadh stores.",
						outputs: [{ kind: "file", label: "competitor-summary.md", meta: "3 pricing gaps · 2 delivery wins" }],
					},
				},
			],
		},
		{
			id: "mr-pricing",
			agent: "zurich",
			title: "Model pricing and margin",
			kind: "Pricing",
			start: 11.5,
			duration: 4.5,
			status: "done",
			detail: {
				input: "Competitor price matrix from Rio plus landed costs and Riyadh courier rates.",
				outputs: [{ kind: "file", label: "pricing-model-sar.xlsx", meta: "3 price tiers · 38% target margin" }],
			},
		},
		{
			id: "mr-launch",
			agent: "kyoto",
			title: "Draft the launch plan",
			kind: "Launch plan",
			start: 14.5,
			duration: 3,
			status: "running",
			detail: {
				input: "Competitor summary from Rio and SAR margin tiers from Zurich.",
				outputs: [{ kind: "draft", label: "Riyadh launch plan (draft in progress)", meta: "Section 2 of 4" }],
			},
		},
	];
}

function failedSteps(ar: boolean): readonly RunWaterfallStep[] {
	if (ar) {
		return [
			{
				id: "fl-pages",
				agent: "pisa",
				title: "بناء صفحات المتجر",
				kind: "الصفحات",
				start: 0,
				duration: 20,
				status: "done",
				defaultFolded: true,
				children: [
					{
						id: "fl-s1",
						agent: "pisa",
						title: "تجميع هيكل الصفحة والتنقل",
						kind: "تخطيط",
						start: 0,
						duration: 8,
						status: "done",
					},
					{
						id: "fl-s2",
						agent: "pisa",
						title: "بناء الواجهة وشبكة المنتجات",
						kind: "قوالب",
						start: 8,
						duration: 12,
						status: "done",
					},
				],
			},
			{
				id: "fl-copy",
				agent: "kyoto",
				title: "كتابة النصوص بالعربية والإنجليزية",
				kind: "النصوص",
				start: 10,
				duration: 18,
				status: "done",
			},
			{
				id: "fl-products",
				agent: "giza",
				title: "تجهيز المنتجات ومغذّي المخزون",
				kind: "المنتجات",
				start: 22,
				duration: 9.7,
				status: "failed",
				detail: {
					input: "مغذّي أصناف مستودع الرياض (٣٢ منتجًا).",
					error: "أعاد موصّل المخزون خطأ 504 Gateway Timeout أثناء تصدير صور الصنف SKU-4412.",
					outputs: [{ kind: "file", label: "catalog-partial-28.json", meta: "٢٨ / ٣٢ صنفًا · غير مكتمل" }],
					retryable: true,
				},
			},
		];
	}
	return [
		{
			id: "fl-pages",
			agent: "pisa",
			title: "Build store pages",
			kind: "Pages",
			start: 0,
			duration: 20,
			status: "done",
			defaultFolded: true,
			children: [
				{
					id: "fl-s1",
					agent: "pisa",
					title: "Assemble layout shell",
					kind: "Layout",
					start: 0,
					duration: 8,
					status: "done",
				},
				{
					id: "fl-s2",
					agent: "pisa",
					title: "Build catalog grid",
					kind: "Templates",
					start: 8,
					duration: 12,
					status: "done",
				},
			],
		},
		{
			id: "fl-copy",
			agent: "kyoto",
			title: "Write English and Arabic copy",
			kind: "Copy",
			start: 10,
			duration: 18,
			status: "done",
		},
		{
			id: "fl-products",
			agent: "giza",
			title: "Prepare products and stock feed",
			kind: "Products",
			start: 22,
			duration: 9.7,
			status: "failed",
			detail: {
				input: "Riyadh warehouse SKU feed (32 items).",
				error: "Inventory connector returned 504 Gateway Timeout while exporting photos for SKU-4412.",
				outputs: [{ kind: "file", label: "catalog-partial-28.json", meta: "28 / 32 SKUs · incomplete" }],
				retryable: true,
			},
		},
	];
}

export function RunWaterfallPreview({ locale, stream }: { locale: Locale; stream: string | null }) {
	const ar = locale === "ar";
	const [now, setNow] = useState(17.5);
	const [jobState, setJobState] = useState<"working" | "paused">("working");
	const [lastAction, setLastAction] = useState("");
	const steps = marketSteps(ar);
	const failed = failedSteps(ar);

	return (
		<div className="gallery component-list">
			<Card
				title={
					ar ? "مهمة قيد العمل مع مؤشّر الآن وتفاصيل الخطوة" : "Working job with live playhead and inline detail"
				}
			>
				<div className="component-list">
					<div className="component-example">
						<Button variant="soft" size="sm" onClick={() => setNow((prev) => Math.min(24, prev + 2.5))}>
							{ar ? "تقديم المؤشّر" : "Advance now"}
						</Button>
						<Button variant="ghost" size="sm" onClick={() => setNow(17.5)}>
							{ar ? "إعادة ضبط" : "Reset"}
						</Button>
					</div>
					<RunWaterfall
						aria-label={ar ? "مثال شلال مهمة قيد العمل" : "Working run waterfall example"}
						title={ar ? "بحث سوق الأدوات المنزلية في الرياض" : "Research the Riyadh home-goods market"}
						subtitle={ar ? "٤ أعضاء · ٧ خطوات · job-204" : "4 squadmates · 7 steps · job-204"}
						state={jobState}
						scale={25}
						ticks={[0, 5, 10, 15, 20, 25]}
						now={now}
						pauseNote={
							jobState === "paused"
								? ar
									? "توقفت المهمة مؤقتًا بانتظار تأكيد شريحة الهامش."
									: "Paused before Kyoto finishes the launch plan. Confirm target margin band to resume."
								: undefined
						}
						locale={locale}
						defaultSelectedStepId="mr-compare"
						steps={steps}
						onAction={(action) => {
							if (action === "pause") setJobState("paused");
							if (action === "resume") setJobState("working");
							setLastAction(action);
						}}
					/>
					{lastAction ? (
						<p role="status">{ar ? `آخر إجراء: ${lastAction}` : `Last action: ${lastAction}`}</p>
					) : null}
				</div>
			</Card>

			<Card
				title={ar ? "خطوة فاشلة مع طي الخطوات الفرعية وإعادة المحاولة" : "Failed step with folded parent and retry"}
			>
				<RunWaterfall
					title={ar ? "بناء موقع المتجر" : "Build the store website"}
					subtitle={ar ? "٣ أعضاء · ٥ خطوات · job-199" : "3 squadmates · 5 steps · job-199"}
					state="failed"
					scale={45}
					ticks={[0, 15, 30, 45]}
					locale={locale}
					defaultSelectedStepId="fl-products"
					steps={failed}
					onAction={(action, payload) => setLastAction(payload?.stepId ? `${action} (${payload.stepId})` : action)}
				/>
			</Card>

			<Card
				title={
					ar
						? "لوحة ضيقة (تفاصيل في لوحة جانبية من طرف النهاية)"
						: "Narrow Team board pane (side sheet from inline end)"
				}
			>
				<div style={{ maxInlineSize: "34rem" }}>
					<RunWaterfall
						title={ar ? "بحث السوق — لوحة ضيقة" : "Market research — narrow pane"}
						subtitle={ar ? "اختر أي خطوة لفتح اللوحة الجانبية" : "Select any step to open the side sheet"}
						state="working"
						scale={25}
						ticks={[0, 5, 10, 15, 20, 25]}
						now={17.5}
						locale={locale}
						steps={steps}
					/>
				</div>
			</Card>

			<section className="component-list" aria-label={ar ? "عينة OpenUI" : "OpenUI fixture"}>
				<TensquadsRenderer stream={stream} locale={locale} />
			</section>
		</div>
	);
}
