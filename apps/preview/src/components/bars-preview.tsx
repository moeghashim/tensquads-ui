import { TensquadsRenderer } from "@tensquads/ui/openui";
import { Bars, Card } from "@tensquads/ui/react";
import type { Locale } from "@tensquads/ui/schemas";

export function BarsPreview({ locale, stream }: { locale: Locale; stream: string | null }) {
	const ar = locale === "ar";
	return (
		<div className="gallery dashboard-component-preview">
			<Card
				title={ar ? "الأسعار المقارنة" : "Comparable prices"}
				subtitle={ar ? "سعر البرجر الكلاسيكي بالريال السعودي" : "Signature classic burger in SAR"}
			>
				<Bars
					locale={locale}
					rows={[
						{ label: ar ? "كوبر غريل" : "Copper Grill", value: 44, display: ar ? "٤٤ ر.س." : "SAR 44" },
						{ label: ar ? "غريدل آند كو" : "Griddle & Co.", value: 39, display: ar ? "٣٩ ر.س." : "SAR 39" },
						{
							label: ar ? "خطتك" : "Your plan",
							value: 34,
							display: ar ? "٣٤ ر.س." : "SAR 34",
							highlight: true,
						},
						{ label: ar ? "ستاك آند بن" : "Stack & Bun", value: 31, display: ar ? "٣١ ر.س." : "SAR 31" },
					]}
					target={{ value: 34, label: ar ? "السعر المستهدف (٣٤ ر.س.)" : "Target price (SAR 34)" }}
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
