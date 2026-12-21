import { TensquadsRenderer } from "@tensquads/ui/openui";
import { ActivityFeed, type ActivityFeedStep, Button } from "@tensquads/ui/react";
import { useState } from "react";
import type { Locale } from "../state";

const EN_PRESETS: readonly (readonly ActivityFeedStep[])[] = [
	[
		{
			id: "map",
			label: "Mapping nearby competitors",
			state: "done",
			count: 6,
			countLabel: "places",
			detail: "Olaya · 2 km radius",
		},
		{
			id: "reviews",
			label: "Reading customer reviews",
			state: "running",
			count: 840,
			countLabel: "reviews",
			detail: "Delivery apps & maps",
		},
		{
			id: "hours",
			label: "Checking opening hours",
			state: "queued",
			count: 96,
			countLabel: "windows",
			detail: "Late-night gap check",
		},
	],
	[
		{
			id: "map",
			label: "Mapping nearby competitors",
			state: "done",
			count: 6,
			countLabel: "places",
			detail: "Olaya · 2 km radius",
		},
		{
			id: "reviews",
			label: "Reading customer reviews",
			state: "done",
			count: 1240,
			countLabel: "reviews",
			detail: "Delivery apps & maps",
		},
		{
			id: "hours",
			label: "Checking opening hours",
			state: "running",
			count: 96,
			countLabel: "windows",
			detail: "Late-night gap check",
		},
	],
	[
		{
			id: "map",
			label: "Mapping nearby competitors",
			state: "done",
			count: 6,
			countLabel: "places",
			detail: "Olaya · 2 km radius",
		},
		{
			id: "reviews",
			label: "Reading customer reviews",
			state: "done",
			count: 1240,
			countLabel: "reviews",
			detail: "Delivery apps & maps",
		},
		{
			id: "hours",
			label: "Checking opening hours",
			state: "done",
			count: 96,
			countLabel: "windows",
			detail: "Late-night gap check",
		},
	],
];

const AR_PRESETS: readonly (readonly ActivityFeedStep[])[] = [
	[
		{
			id: "map",
			label: "رصد المنافسين في الحي",
			state: "done",
			count: 6,
			countLabel: "مواقع",
			detail: "العليا · نطاق ٢ كم",
		},
		{
			id: "reviews",
			label: "قراءة تقييمات العملاء",
			state: "running",
			count: 840,
			countLabel: "تقييمًا",
			detail: "تطبيقات التوصيل والخرائط",
		},
		{
			id: "hours",
			label: "فحص ساعات العمل",
			state: "queued",
			count: 96,
			countLabel: "فترة",
			detail: "كشف فجوة الساعات المتأخرة",
		},
	],
	[
		{
			id: "map",
			label: "رصد المنافسين في الحي",
			state: "done",
			count: 6,
			countLabel: "مواقع",
			detail: "العليا · نطاق ٢ كم",
		},
		{
			id: "reviews",
			label: "قراءة تقييمات العملاء",
			state: "done",
			count: 1240,
			countLabel: "تقييمًا",
			detail: "تطبيقات التوصيل والخرائط",
		},
		{
			id: "hours",
			label: "فحص ساعات العمل",
			state: "running",
			count: 96,
			countLabel: "فترة",
			detail: "كشف فجوة الساعات المتأخرة",
		},
	],
	[
		{
			id: "map",
			label: "رصد المنافسين في الحي",
			state: "done",
			count: 6,
			countLabel: "مواقع",
			detail: "العليا · نطاق ٢ كم",
		},
		{
			id: "reviews",
			label: "قراءة تقييمات العملاء",
			state: "done",
			count: 1240,
			countLabel: "تقييمًا",
			detail: "تطبيقات التوصيل والخرائط",
		},
		{
			id: "hours",
			label: "فحص ساعات العمل",
			state: "done",
			count: 96,
			countLabel: "فترة",
			detail: "كشف فجوة الساعات المتأخرة",
		},
	],
];

export function ActivityFeedPreview({ locale, stream }: { locale: Locale; stream: string | null }) {
	const ar = locale === "ar";
	const presets = ar ? AR_PRESETS : EN_PRESETS;
	const [phase, setPhase] = useState(0);
	const steps = presets[phase] ?? presets[0] ?? [];

	return (
		<div className="component-list">
			<div style={{ display: "flex", flexDirection: "column", gap: "var(--ts-space-4)" }}>
				<div style={{ display: "flex", flexWrap: "wrap", gap: "var(--ts-space-2)" }}>
					<Button
						type="button"
						variant="soft"
						size="sm"
						onClick={() => setPhase((current) => (current + 1) % presets.length)}
					>
						{ar ? "تقدم الخطوة التالية" : "Advance next step"}
					</Button>
					<Button type="button" variant="ghost" size="sm" onClick={() => setPhase(0)}>
						{ar ? "إعادة الضبط" : "Reset"}
					</Button>
				</div>

				<ActivityFeed
					heading={ar ? "سجل البحث المباشر" : "Live research feed"}
					subtitle={ar ? "ماتشو · باحث السوق" : "Machu · Market researcher"}
					squadmate="machu"
					locale={locale}
					steps={steps}
					aria-label={ar ? "معاينة تفاعلية لسجل النشاط" : "Interactive activity feed"}
				/>
			</div>

			<section className="component-list" aria-label={ar ? "صورة ثابتة" : "Still portrait"}>
				<ActivityFeed
					heading={ar ? "سجل البحث المباشر" : "Live research feed"}
					subtitle={
						ar ? "صورة ماتشو ثابتة، ويتحرك عضو آخر من الفريق" : "Machu stays still; another squadmate performs"
					}
					squadmate="machu"
					animated={false}
					locale={locale}
					steps={presets[0] ?? []}
					aria-label={ar ? "سجل نشاط بصورة ثابتة" : "Activity feed with a still portrait"}
				/>
			</section>

			<section className="component-list" aria-label={ar ? "عينة OpenUI" : "OpenUI fixture"}>
				<TensquadsRenderer stream={stream} locale={locale} />
			</section>
		</div>
	);
}
