import { TensquadsRenderer } from "@tensquads/ui/openui";
import { InsightCard } from "@tensquads/ui/react";
import type { Locale } from "@tensquads/ui/schemas";
import { useState } from "react";

export function InsightCardPreview({ locale, stream }: { locale: Locale; stream: string | null }) {
	const ar = locale === "ar";
	const [pricingApplied, setPricingApplied] = useState(true);

	return (
		<div className="gallery dashboard-component-preview">
			<div className="dashboard-component-preview__cards">
				<InsightCard
					title={ar ? "لا برجر سماش متأخر ضمن ٢ كم" : "No late-night smash burgers within 2 km"}
					finding={
						ar
							? "يغلق كل منافس في العليا بحلول ٠١:٠٠. الفتح حتى ٠٣:٠٠ يغطي فترة الطلبات والاستلام بعد منتصف الليل."
							: "Every competitor in Olaya closes by 01:00. Opening till 03:00 captures the post-midnight pickup and delivery window."
					}
					metric={{
						value: ar ? "٠١:٠٠ – ٠٣:٠٠" : "01:00 – 03:00",
						label: ar ? "لا منافس مفتوح" : "0 competitors open",
					}}
					squadmate="machu"
					actionLabel={ar ? "استخدم هذا" : "Use this"}
					appliedLabel={ar ? "مُستخدم" : "Used"}
					defaultApplied={false}
					locale={locale}
				/>
				<InsightCard
					title={
						ar
							? "متوسط الكلاسيك ٣٨ ر.س. ويمكنك التسعير بـ ٣٤ ر.س."
							: "Average classic burger SAR 38; yours can sit at SAR 34"
					}
					finding={
						ar
							? "تسعير الكلاسيك بـ ٣٤ ر.س. يقل ١١٪ عن متوسط الحي ويبقى أعلى من السلاسل الاقتصادية."
							: "Positioning your Classic Smash at SAR 34 undercuts the district average by 11% while staying above budget chains."
					}
					metric={{
						value: ar ? "٣٤ ر.س." : "SAR 34",
						label: ar ? "أقل بـ ٤ ر.س. من المتوسط" : "SAR 4 below average",
					}}
					squadmate="machu"
					actionLabel={ar ? "استخدم هذا" : "Use this"}
					appliedLabel={ar ? "مُستخدم" : "Used"}
					applied={pricingApplied}
					onAppliedChange={setPricingApplied}
					locale={locale}
				/>
			</div>

			{stream && (
				<section className="component-list" aria-label={ar ? "عينة OpenUI" : "OpenUI fixture"}>
					<TensquadsRenderer stream={stream} locale={locale} />
				</section>
			)}
		</div>
	);
}
