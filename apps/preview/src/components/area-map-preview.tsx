import { useEffect, useRef, useState } from "react";
import { TensquadsRenderer } from "../../../../packages/ui/src/openui/index";
import { AreaMap } from "../../../../packages/ui/src/react/AreaMap/AreaMap";
import { AreaMapDataProvider } from "../../../../packages/ui/src/react/AreaMap/context";
import { findAreaGap } from "../../../../packages/ui/src/react/AreaMap/gap";
import { Badge } from "../../../../packages/ui/src/react/Badge/Badge";
import { Button } from "../../../../packages/ui/src/react/Button/Button";
import { ChatAssistantMessage, ChatUserMessage } from "../../../../packages/ui/src/react/Chat/Chat";
import { Suggestions } from "../../../../packages/ui/src/react/Suggestions/Suggestions";
import type { Locale } from "../../../../packages/ui/src/schemas/index";
import { Squadmate } from "../../../../packages/ui/src/squadmates/index";
import { SAMPLES, sampleMapPlaces, sampleMapSpot } from "../area-map-samples";
import "../styles/area-map-demo.css";

type View = "all" | "late" | "gap";

const COPY = {
	en: {
		demo: "Sample competitors",
		replay: "Play again",
		ask: "Who are my competitors near Olaya?",
		petra: "Petra",
		intro: "Machu is checking burger places within 2 km of your spot.",
		done: "Six burger places are within 2 km. Griddle & Co. is the closest, 400 m away.",
		looking: "Machu is looking",
		found: (count: string) => `Machu found ${count} of 6`,
		all: "6 competitors within 2 km",
		late: "4 open after midnight",
		gap: "Gap: east side",
		map: "Map of competitors near your spot",
		asks: { late: "Only the ones open after midnight", gap: "Where is the gap?", all: "Show all of them" },
		answers: {
			late: "Four stay open after midnight. All of them close by 01:00.",
			gap: "The east side. None of the six burger places is there.",
			all: "Here are all six again.",
		},
		fixture: "OpenUI fixture",
	},
	ar: {
		demo: "منافسون للتجربة",
		replay: "إعادة العرض",
		ask: "من منافسيّ قرب العليا؟",
		petra: "بترا",
		intro: "ماتشو تبحث عن مطاعم البرجر ضمن ٢ كم من موقعك.",
		done: "هناك ستة مطاعم برجر ضمن ٢ كم. الأقرب غريدل آند كو، على بُعد ٤٠٠ متر.",
		looking: "ماتشو تبحث",
		found: (count: string) => `وجدت ماتشو ${count} من ٦`,
		all: "٦ منافسين ضمن ٢ كم",
		late: "٤ تفتح بعد منتصف الليل",
		gap: "الفجوة: الجهة الشرقية",
		map: "خريطة المنافسين قرب موقعك",
		asks: { late: "فقط ما يفتح بعد منتصف الليل", gap: "أين الفجوة؟", all: "اعرض الكل" },
		answers: {
			late: "أربعة تفتح بعد منتصف الليل، وتغلق كلها بحلول الواحدة.",
			gap: "الجهة الشرقية. لا يوجد فيها أي من المطاعم الستة.",
			all: "هذه المطاعم الستة من جديد.",
		},
		fixture: "عينة OpenUI",
	},
};

const FIND_STEP_MS = 520;
/** The ring grows before the first place. */
const FIND_AFTER_MS = 600;

function Conversation({ locale, onReplay }: { locale: Locale; onReplay: () => void }) {
	const copy = COPY[locale];
	const number = new Intl.NumberFormat(locale === "ar" ? "ar-EG-u-nu-arab" : "en-US");
	const places = sampleMapPlaces(locale);
	const spot = sampleMapSpot(locale);

	const [found, setFound] = useState(places.length);
	const [view, setView] = useState<View>("all");
	const [asked, setAsked] = useState<View | null>(null);
	const [selectedId, setSelectedId] = useState<string | null>(null);

	const reply = useRef<HTMLDivElement>(null);
	const searched = useRef(false);

	// Machu finds the places one after the other. Reduced motion shows all of them at once.
	useEffect(() => {
		const map = reply.current?.querySelector<HTMLElement>("[data-slot=area-map]");
		if (!map || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
			setFound(SAMPLES.length);
			setSelectedId("griddle");
			return;
		}
		setFound(0);
		let count = 0;
		let timer: ReturnType<typeof setTimeout>;
		const find = () => {
			count += 1;
			setFound(count);
			if (count < SAMPLES.length) timer = setTimeout(find, FIND_STEP_MS);
			else searched.current = true;
		};
		// The search starts when the map starts its motion, so each place lands as Machu finds it.
		const observer = new MutationObserver(() => {
			if (map.dataset.motion !== "play") return;
			observer.disconnect();
			timer = setTimeout(find, FIND_AFTER_MS);
		});
		observer.observe(map, { attributeFilter: ["data-motion"] });
		return () => {
			observer.disconnect();
			clearTimeout(timer);
		};
	}, []);

	// The closest place opens after the last pin has landed.
	useEffect(() => {
		if (!searched.current || found !== SAMPLES.length) return;
		const pins = reply.current?.querySelectorAll("[data-slot=area-map-pin]");
		const landing = pins?.[pins.length - 1]?.getAnimations?.() ?? [];
		void Promise.allSettled(landing.map((animation) => animation.finished)).then(() => {
			if (searched.current) setSelectedId((current) => current ?? "griddle");
		});
	}, [found]);

	const done = found === places.length;
	const status = !done
		? found
			? copy.found(number.format(found))
			: copy.looking
		: view === "late"
			? copy.late
			: view === "gap"
				? copy.gap
				: copy.all;
	const shown = places.slice(0, found);
	const petra = <Squadmate agent="petra" state="idle" size={32} locale={locale} />;

	const pick = (next: View) => {
		searched.current = false;
		setView(next);
		setAsked(next);
		if (next === "gap") setSelectedId(null);
		else if (next === "late" && !SAMPLES.find((sample) => sample.id === selectedId)?.late) setSelectedId("griddle");
		else if (!selectedId) setSelectedId("griddle");
	};

	return (
		<div className="area-demo">
			<div className="area-demo__bar">
				<Button variant="outline" size="sm" pill onClick={onReplay}>
					{copy.replay}
				</Button>
			</div>
			<ChatUserMessage>{copy.ask}</ChatUserMessage>
			<ChatAssistantMessage author={copy.petra} locale={locale} avatar={petra}>
				<div className="area-demo__reply" ref={reply}>
					<p>{done ? copy.done : copy.intro}</p>
					<AreaMap
						locale={locale}
						label={copy.map}
						spot={spot}
						places={shown}
						radiusKm={2}
						highlightIds={
							view === "late" ? SAMPLES.filter((sample) => sample.late).map((sample) => sample.id) : null
						}
						gap={view === "gap" ? findAreaGap({ spot, places, radiusKm: 2 }) : null}
						selectedId={selectedId}
						onSelectedChange={setSelectedId}
						status={
							<span className="area-demo__chip">
								<Squadmate agent="machu" state="idle" size={22} locale={locale} />
								{status}
							</span>
						}
					/>
					<Badge>{copy.demo}</Badge>
				</div>
			</ChatAssistantMessage>
			{asked ? <ChatUserMessage>{copy.asks[asked]}</ChatUserMessage> : null}
			{asked ? (
				<ChatAssistantMessage author={copy.petra} locale={locale} avatar={petra}>
					{copy.answers[asked]}
				</ChatAssistantMessage>
			) : null}
			{done ? (
				<Suggestions
					locale={locale}
					items={(["late", "gap", "all"] as const)
						.filter((key) => key !== view)
						.map((key) => ({ id: key, label: copy.asks[key] }))}
					onSelect={(_, item) => pick(item.id as View)}
				/>
			) : null}
		</div>
	);
}

export function AreaMapPreview({ locale, stream }: { locale: Locale; stream: string | null }) {
	const copy = COPY[locale];
	const [run, setRun] = useState(0);
	return (
		<div className="gallery component-list">
			<Conversation key={run} locale={locale} onReplay={() => setRun((count) => count + 1)} />
			<section className="component-list" aria-label={copy.fixture}>
				<p>{copy.demo}</p>
				<AreaMapDataProvider spot={sampleMapSpot(locale)} places={sampleMapPlaces(locale)}>
					<TensquadsRenderer stream={stream} locale={locale} />
				</AreaMapDataProvider>
			</section>
		</div>
	);
}
