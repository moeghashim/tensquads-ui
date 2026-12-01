import { TensquadsRenderer } from "@tensquads/ui/openui";
import { BulkGeneration, type BulkGenerationRow, type BulkGenerationStatus } from "@tensquads/ui/react";
import { useState } from "react";
import type { Locale } from "../state";

function makeRows(locale: Locale, mode: BulkGenerationStatus): BulkGenerationRow[] {
	const ar = locale === "ar";
	const featured: BulkGenerationRow[] =
		mode === "running" || mode === "paused"
			? [
					{
						id: "sku-1064",
						meta: "SKU-1064",
						name: ar ? "طقم أكواب إسبريسو حجرية" : "Stoneware espresso cup set",
						output: ar
							? "أكواب خزفية قابلة للتكديس بمقاس مثالي للإسبريسو المزدوج…"
							: "Stackable kiln-fired cups sized for double espresso…",
						status: mode === "running" ? "running" : "done",
					},
					{
						id: "sku-1042",
						meta: "SKU-1042",
						name: ar ? "إبريق ترشيح خزفي" : "Ceramic pour-over kettle",
						output: ar
							? "إبريق خزفي مطفي بفوهة دقيقة لصبّ متوازن وتحضير يومي هادئ."
							: "Matte stoneware kettle with a slow-pour gooseneck spout for balanced daily brews.",
						status: "done",
					},
					{
						id: "sku-1051",
						meta: "SKU-1051",
						name: ar ? "مطحنة بهارات نحاسية" : "Brass spice grinder",
						status: "failed",
						error: ar
							? "تعذر التوليد: أبعاد المنتج غير موجودة في بطاقة الكتالوج."
							: "Error: product dimensions missing from catalog spec.",
					},
				]
			: [
					{
						id: "sku-1042",
						meta: "SKU-1042",
						name: ar ? "إبريق ترشيح خزفي" : "Ceramic pour-over kettle",
						before: ar ? "إبريق أبيض للقهوة." : "White kettle for coffee.",
						output: ar
							? "إبريق خزفي مطفي بفوهة دقيقة لصبّ متوازن وتحضير يومي هادئ."
							: "Matte stoneware kettle with a slow-pour gooseneck spout for balanced daily brews.",
						status: "done",
					},
					{
						id: "sku-1048",
						meta: "SKU-1048",
						name: ar ? "مفرش طاولة كتان" : "Linen table runner",
						before: ar ? "مفرش كتان بيج." : "Beige linen runner.",
						output: ar
							? "مفرش من الكتان الطبيعي المغسول بلون رملي دافئ ومُخيط للاستخدام اليومي."
							: "Washed natural linen runner in warm sand, hemmed for everyday dining.",
						status: "done",
					},
					{
						id: "sku-1051",
						meta: "SKU-1051",
						name: ar ? "مطحنة بهارات نحاسية" : "Brass spice grinder",
						status: "failed",
						error: ar
							? "تعذر التوليد: أبعاد المنتج غير موجودة في بطاقة الكتالوج."
							: "Error: product dimensions missing from catalog spec.",
					},
				];

	const rest: BulkGenerationRow[] = Array.from({ length: 17 }, (_, index) => {
		const num = 1070 + index;
		const status: BulkGenerationRow["status"] =
			mode === "running"
				? index < 9
					? "done"
					: index < 11
						? "running"
						: "queued"
				: mode === "paused"
					? index < 10
						? "done"
						: "queued"
					: "done";
		return {
			id: `sku-${num}`,
			meta: `SKU-${num}`,
			name: ar ? `منتج الكتالوج ${num}` : `Catalog product ${num}`,
			status,
		};
	});

	return [...featured, ...rest];
}

export function BulkGenerationPreview({ locale, stream }: { locale: Locale; stream: string | null }) {
	const ar = locale === "ar";
	const [reviewRows, setReviewRows] = useState<BulkGenerationRow[]>(() => makeRows(locale, "review"));
	const [reviewLocale, setReviewLocale] = useState<Locale>(locale);
	if (reviewLocale !== locale) {
		setReviewLocale(locale);
		setReviewRows(makeRows(locale, "review"));
	}

	const title = ar ? "أوصاف المنتجات · عربي وإنجليزي" : "Product descriptions · AR + EN";
	const instruction = ar
		? "جملتان قصيرتان لكل منتج بأسلوب واضح ودافئ دون مواصفات غير مؤكدة."
		: "Two short sentences per product, warm and plain, only verified specs.";

	const retryIds = (ids: string[]) => {
		const idSet = new Set(ids);
		setReviewRows((current) =>
			current.map((row) =>
				idSet.has(row.id)
					? {
							...row,
							status: "done",
							error: undefined,
							output: ar
								? "مطحنة نحاسية متينة بطحن قابل للتعديل للتوابل اليومية."
								: "Solid brass spice grinder with adjustable burrs for everyday cooking.",
						}
					: row,
			),
		);
	};

	return (
		<div className="gallery component-preview">
			<div className="component-list">
				<div className="component-example">
					<strong>{ar ? "المراجعة والتطبيق والتراجع" : "Review, apply, and undo"}</strong>
					<BulkGeneration
						key={`review-${locale}`}
						title={title}
						instruction={instruction}
						rows={reviewRows.slice(0, 3)}
						defaultStatus="review"
						defaultExcludedIds={["sku-1048"]}
						costPerRow={0.22}
						agent="rio"
						locale={locale}
						onRetryRow={(id) => retryIds([id])}
						onRetryFailed={retryIds}
					/>
				</div>
				<div className="component-example">
					<strong>{ar ? "قيد التشغيل" : "Running"}</strong>
					<BulkGeneration
						key={`running-${locale}`}
						title={title}
						instruction={instruction}
						rows={makeRows(locale, "running")}
						defaultStatus="running"
						costPerRow={0.22}
						agent="rio"
						locale={locale}
					/>
				</div>
				<div className="component-example">
					<strong>{ar ? "جارٍ التطبيق" : "Applying"}</strong>
					<BulkGeneration
						key={`applying-${locale}`}
						title={title}
						instruction={instruction}
						rows={makeRows(locale, "applying")}
						status="applying"
						applyProgress={72}
						costPerRow={0.22}
						agent="rio"
						locale={locale}
					/>
				</div>
			</div>
			<section className="component-list" aria-label={ar ? "عينة OpenUI" : "OpenUI fixture"}>
				<TensquadsRenderer stream={stream} locale={locale} />
			</section>
		</div>
	);
}
