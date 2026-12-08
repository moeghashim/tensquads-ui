import { TensquadsRenderer } from "@tensquads/ui/openui";
import { Button, StageTrack, type StageTrackStage } from "@tensquads/ui/react";
import { useState } from "react";
import type { Locale } from "../state";

type StageMeta = StageTrackStage & {
	title: string;
	ownerTag: string;
};

const EN_STAGES: readonly StageMeta[] = [
	{ id: "idea", label: "Idea", owner: "petra", title: "Getting to know your idea", ownerTag: "Petra · Lead" },
	{
		id: "market",
		label: "Market",
		owner: "machu",
		title: "Researching your market",
		ownerTag: "Machu · Market researcher",
	},
	{
		id: "website",
		label: "Website",
		owner: "angkor",
		title: "Building your website",
		ownerTag: "Angkor · Website builder",
	},
	{
		id: "menu",
		label: "Menu",
		owner: "alexandria",
		title: "Interactive menu",
		ownerTag: "Alexandria · Catalog",
	},
	{ id: "launch", label: "Launch", owner: "rio", title: "Ready to launch", ownerTag: "Rio · Marketing" },
];

const AR_STAGES: readonly StageMeta[] = [
	{ id: "idea", label: "الفكرة", owner: "petra", title: "التعرّف على فكرة مشروعك", ownerTag: "بترا · قائدة الفريق" },
	{ id: "market", label: "السوق", owner: "machu", title: "دراسة السوق والمنافسين", ownerTag: "ماتشو · باحث السوق" },
	{
		id: "website",
		label: "الموقع",
		owner: "angkor",
		title: "بناء موقعك الإلكتروني",
		ownerTag: "أنغكور · مطوّر المواقع",
	},
	{ id: "menu", label: "القائمة", owner: "alexandria", title: "القائمة التفاعلية", ownerTag: "الإسكندرية · الكتالوج" },
	{ id: "launch", label: "الإطلاق", owner: "rio", title: "جاهز للإطلاق", ownerTag: "ريو · التسويق" },
];

export function StageTrackPreview({ locale, stream }: { locale: Locale; stream: string | null }) {
	const ar = locale === "ar";
	const stages = ar ? AR_STAGES : EN_STAGES;
	const [activeId, setActiveId] = useState("website");
	const current = stages.find((stage) => stage.id === activeId) ?? stages[0];

	return (
		<div className="component-list">
			<StageTrack
				stages={stages}
				activeStageId={activeId}
				title={current?.title}
				ownerTag={current?.ownerTag}
				locale={locale}
				aria-label={ar ? "معاينة تفاعلية لمراحل التقدم" : "Interactive stage track"}
			/>

			<div className="component-row">
				{stages.map((stage) => (
					<Button
						key={stage.id}
						size="sm"
						variant={stage.id === activeId ? "solid" : "soft"}
						aria-pressed={stage.id === activeId}
						onClick={() => setActiveId(stage.id)}
					>
						{stage.label}
					</Button>
				))}
			</div>

			<section className="component-list" aria-label={ar ? "عينة OpenUI" : "OpenUI fixture"}>
				<TensquadsRenderer stream={stream} locale={locale} />
			</section>
		</div>
	);
}
