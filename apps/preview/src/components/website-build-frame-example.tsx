import { TensquadsRenderer } from "@tensquads/ui/openui";
import {
	Button,
	SegmentedControl,
	SegmentedControlIndicator,
	SegmentedControlItem,
	WebsiteBuildFrame,
	type WebsiteBuildSection,
	type WebsiteBuildStatus,
} from "@tensquads/ui/react";
import { useEffect, useState } from "react";
import type { Locale } from "../state";

const SECTION_COUNT = 4;
const MID_BUILD_STEP = 2;
/** Time between two steps of the "Play" demo; matches one section of the approved comp (D70). */
const PLAY_STEP_MS = 3200;

function stateAt(index: number, step: number): WebsiteBuildSection["state"] {
	return index < step ? "done" : index === step ? "building" : "queued";
}

function buildSections(frameLocale: Locale, step: number): WebsiteBuildSection[] {
	const ar = frameLocale === "ar";
	const sections = ar ? arabicSections() : englishSections();
	return sections.map((section, index) => ({ ...section, state: stateAt(index, step) }));
}

// Every section passes its content in every state, so the frame keeps its size while it builds.
function arabicSections(): WebsiteBuildSection[] {
	return [
		{
			id: "hero",
			tag: "مفتوح حتى ٣ فجراً — بلا منافس",
			tagTone: "discovery",
			title: "برجر سماش مقرمش في العليا، ساخن حتى ٣ فجراً",
			stepLabel: "الواجهة ووعد آخر الليل",
			body: "شريحتا لحم محمّرتان على خبز بريوش محمّص، في علب مهوّاة تصل مقرمشة دائماً. كلاسيك سماش بسعر ٣٤ ر.س.",
			why: "أظهر جدول الساعات لدى ماتشو أن ٠ من ٦ منافسين في العليا يفتحون بعد ٠١:٠٠. البدء بساعات آخر الليل يغطي أكبر فجوة في الحي.",
			state: "queued",
			variant: "hero",
			children: <Button size="sm">اطلب من القائمة التفاعلية</Button>,
		},
		{
			id: "story",
			tag: "يعالج شكوى الخبز اللين",
			tagTone: "info",
			title: "مصمم ليصل مقرمشاً حتى باب بيتك",
			stepLabel: "التحضير والتغليف",
			body: "نحمّر شريحتين بوزن ٩٠ جم حتى تتماسك الأطراف، ونغلّف كل طلب في علب بفتحات بخار تحافظ على قوام البريوش في كل أنحاء العليا.",
			why: "ذكرت ١١٩ مراجعة أن الخبز يلين أثناء التوصيل. يوضح هذا القسم التغليف المهوّى وسرعة التحضير خلال ١٨ دقيقة.",
			state: "queued",
		},
		{
			id: "menu",
			tag: "أقل من متوسط أسعار الحي",
			tagTone: "success",
			title: "أربع وصفات برجر مركّزة، تُحضّر عند الطلب",
			stepLabel: "معاينة القائمة",
			body: "كلاسيك سماش ٣٤ ر.س · ترافل سويس ٤٢ ر.س · ناشفيل كريسبي ٣٨ ر.س · سموكي باربكيو ٤٤ ر.س.",
			why: "متوسط البرجر الكلاسيكي في الحي ٣٨ ر.س. إبراز كلاسيك سماش بسعر ٣٤ ر.س يوضح القيمة مباشرة قبل فتح القائمة الكاملة.",
			state: "queued",
		},
		{
			id: "location",
			tag: "العليا · ١٨:٠٠ – ٠٣:٠٠ يومياً",
			title: "تقاطع التحلية مع شارع العليا، الرياض",
			stepLabel: "الموقع وساعات العمل",
			body: "يومياً · ١٨:٠٠ – ٠٣:٠٠ · استلام من الفرع خلال ١٢ دقيقة · توصيل العليا خلال ٢٢ دقيقة.",
			why: "يبرز ساعات المساء وآخر الليل بوضوح مع وعد الاستلام خلال ١٢ دقيقة لسكان العليا.",
			state: "queued",
		},
	];
}

function englishSections(): WebsiteBuildSection[] {
	return [
		{
			id: "hero",
			tag: "Open till 3 am — no one else is",
			tagTone: "discovery",
			title: "Crisp smash burgers in Olaya, hot until 3 am",
			stepLabel: "Hero & late-night promise",
			body: "Double-seared beef on toasted brioche, packed in vented boxes so every bite arrives crisp. Classic Smash at SAR 34.",
			why: "Machu's hours grid found 0 of 6 Olaya competitors open after 01:00. Leading with late-night hours answers the #1 unmet craving immediately.",
			state: "queued",
			variant: "hero",
			children: <Button size="sm">Order from interactive menu</Button>,
		},
		{
			id: "story",
			tag: "Fixes soggy-bun complaints",
			tagTone: "info",
			title: "Built for the ride home, not just the counter",
			stepLabel: "Our craft & packaging",
			body: "We sear two 90 g patties to a lacy edge, rest them for 20 seconds, and pack every order in steam-vented cartons so the brioche stays crisp across Olaya.",
			why: "119 customer reviews complained about soggy buns in delivery bags. This block highlights vented packaging and 18-minute prep.",
			state: "queued",
		},
		{
			id: "menu",
			tag: "Priced under the area average",
			tagTone: "success",
			title: "Four focused burgers, made to order",
			stepLabel: "Menu preview",
			body: "Classic Smash SAR 34 · Truffle Swiss SAR 42 · Nashville Crispy SAR 38 · Smoky BBQ Bacon SAR 44.",
			why: "Area average for a classic burger is SAR 38 (range SAR 32–48). Highlighting Classic Smash at SAR 34 shows clear value before guests tap into the full menu.",
			state: "queued",
		},
		{
			id: "location",
			tag: "Olaya · 18:00 – 03:00 daily",
			title: "Tahlia & Olaya St. corner, Olaya, Riyadh",
			stepLabel: "Location & hours",
			body: "Daily · 18:00 – 03:00 · Counter pickup in 12 min · Olaya delivery in 22 min.",
			why: "Shows clear evening-to-late-night hours and a 12-minute counter pickup promise for Olaya residents.",
			state: "queued",
		},
	];
}

export function WebsiteBuildFrameExample({ locale, stream }: { locale: Locale; stream: string | null }) {
	const ar = locale === "ar";
	const [step, setStep] = useState(MID_BUILD_STEP);
	const [playing, setPlaying] = useState(false);
	const status: WebsiteBuildStatus = step >= SECTION_COUNT ? "ready" : "building";

	// The host moves the build on its own events; here a timer stands in for them.
	useEffect(() => {
		if (!playing) return;
		if (step >= SECTION_COUNT) {
			setPlaying(false);
			return;
		}
		const timer = window.setTimeout(() => setStep((current) => current + 1), PLAY_STEP_MS);
		return () => window.clearTimeout(timer);
	}, [playing, step]);
	const [frameLocale, setFrameLocale] = useState<Locale>(locale);
	const [selectedSectionId, setSelectedSectionId] = useState<string | null>("hero");

	return (
		<div className="component-list">
			<div
				style={{
					display: "flex",
					flexWrap: "wrap",
					alignItems: "center",
					justifyContent: "space-between",
					gap: "var(--ts-space-3)",
				}}
			>
				<SegmentedControl
					aria-label={ar ? "حالة البناء" : "Build status"}
					value={status}
					onValueChange={(next) => {
						if (next !== "building" && next !== "ready") return;
						setPlaying(false);
						setStep(next === "ready" ? SECTION_COUNT : MID_BUILD_STEP);
					}}
				>
					<SegmentedControlIndicator />
					<SegmentedControlItem value="building">{ar ? "أثناء البناء" : "Mid-build"}</SegmentedControlItem>
					<SegmentedControlItem value="ready">{ar ? "جاهز" : "Ready"}</SegmentedControlItem>
				</SegmentedControl>
				<Button
					size="sm"
					variant="outline"
					data-playing={playing ? "true" : "false"}
					onClick={() => {
						if (playing) {
							setPlaying(false);
							return;
						}
						setStep(0);
						setPlaying(true);
					}}
				>
					{playing ? (ar ? "إيقاف" : "Stop") : ar ? "تشغيل" : "Play"}
				</Button>
			</div>

			<WebsiteBuildFrame
				address="nightgriddle.sa"
				status={status}
				locale={locale}
				frameLocale={frameLocale}
				onFrameLocaleChange={setFrameLocale}
				selectedSectionId={selectedSectionId}
				onSelectedSectionChange={setSelectedSectionId}
				followBuild
				className="wbf-follow-demo"
				sections={buildSections(frameLocale, step)}
			/>

			<section className="component-list" aria-label={ar ? "عينة OpenUI" : "OpenUI fixture"}>
				<TensquadsRenderer stream={stream} locale={locale} />
			</section>
		</div>
	);
}
