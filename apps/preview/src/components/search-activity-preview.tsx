import { TensquadsRenderer } from "@tensquads/ui/openui";
import {
	Button,
	SearchActivity,
	type SearchActivityFinding,
	type SearchActivityProps,
	type SearchActivitySource,
} from "@tensquads/ui/react";
import { useEffect, useRef, useState } from "react";
import type { Locale } from "../state";

type Copy = {
	query: string;
	longFinding: string;
	labels: readonly string[];
	findings: readonly string[];
	start: string;
	searching: (query: string) => string;
	reading: (label: string) => string;
	found: (label: string) => string;
	ready: string;
};

const COPY: Record<Locale, Copy> = {
	en: {
		query: "specialty cafés within 3 km",
		longFinding: "657 reviews mentioning weekday breakfast and specialty coffee",
		labels: ["Maps", "Menus", "Reviews", "Social", "Delivery", "Blogs", "Trends", "News"],
		findings: ["9 cafés", "657 reviews", "14 menu items", "4 channels"],
		start: "Starting the search",
		searching: (query) => `Searching “${query}”`,
		reading: (label) => `Reading · ${label}`,
		found: (label) => `Found · ${label}`,
		ready: "Market report ready",
	},
	ar: {
		query: "مقاهٍ مختصة ضمن ٣ كم",
		longFinding: "٦٥٧ تقييمًا تذكر وجبة الإفطار خلال أيام الأسبوع والقهوة المختصة",
		labels: ["الخرائط", "القوائم", "التقييمات", "التواصل", "التوصيل", "المدونات", "الرائج", "الأخبار"],
		findings: ["٩ مقاهٍ", "٦٥٧ تقييمًا", "١٤ صنفًا", "٤ قنوات"],
		start: "بدء البحث",
		searching: (query) => `البحث عن «${query}»`,
		reading: (label) => `قيد القراءة · ${label}`,
		found: (label) => `تم العثور · ${label}`,
		ready: "تقرير السوق جاهز",
	},
};

const IDS = ["maps", "menus", "reviews", "social", "delivery", "blogs", "trends", "news"] as const;
const COUNTS = [5, 9, 16, 22, 27, 31, 36, 41] as const;

type Scene = Pick<SearchActivityProps, "state" | "query" | "sourceCount" | "status"> & {
	sources: SearchActivitySource[];
	findings: SearchActivityFinding[];
};

function waiting(copy: Copy): Scene {
	return {
		state: "searching",
		sources: IDS.map((id, index) => ({ id, label: copy.labels[index] ?? id, state: "queued" })),
		findings: [],
		sourceCount: 0,
		status: copy.start,
	};
}

function withSource(scene: Scene, index: number, state: SearchActivitySource["state"]): Scene {
	return { ...scene, sources: scene.sources.map((source, at) => (at === index ? { ...source, state } : source)) };
}

// One demo search: the times (ms) follow the comp table, with the four source pairs 1.25 s apart.
function demoEvents(copy: Copy): { at: number; apply: (scene: Scene) => Scene }[] {
	const events: { at: number; apply: (scene: Scene) => Scene }[] = [
		{ at: 0, apply: (scene) => ({ ...scene, query: copy.query, status: copy.searching(copy.query) }) },
	];
	for (let pair = 0; pair < 4; pair++) {
		const start = 1150 + pair * 1250;
		const first = pair * 2;
		const second = first + 1;
		events.push(
			{
				at: start,
				apply: (scene) => ({
					...withSource(scene, first, "reading"),
					status: copy.reading(copy.labels[first] ?? ""),
				}),
			},
			{ at: start + 300, apply: (scene) => withSource(scene, second, "reading") },
			{ at: start + 550, apply: (scene) => ({ ...scene, status: copy.reading(copy.labels[second] ?? "") }) },
			{ at: start + 1100, apply: (scene) => ({ ...withSource(scene, first, "done"), sourceCount: COUNTS[first] }) },
			{
				at: start + 1400,
				apply: (scene) => ({ ...withSource(scene, second, "done"), sourceCount: COUNTS[second] }),
			},
			{
				at: start + 1550,
				apply: (scene) => {
					const label = copy.findings[pair] ?? "";
					return {
						...scene,
						findings: [...scene.findings, { id: `finding-${pair}`, label }],
						status: copy.found(label),
					};
				},
			},
		);
	}
	events.push({ at: 1150 + 3 * 1250 + 2000, apply: (scene) => ({ ...scene, state: "done", status: copy.ready }) });
	return events.sort((a, b) => a.at - b.at);
}

function finished(copy: Copy): Scene {
	return demoEvents(copy).reduce((scene, event) => event.apply(scene), waiting(copy));
}

function midway(copy: Copy): Scene {
	return demoEvents(copy)
		.slice(0, 9)
		.reduce((scene, event) => event.apply(scene), waiting(copy));
}

export function SearchActivityPreview({ locale, stream }: { locale: Locale; stream: string | null }) {
	const ar = locale === "ar";
	const copy = COPY[locale];
	const events = demoEvents(copy);
	const [step, setStep] = useState(0);
	const [playing, setPlaying] = useState(false);
	const timers = useRef<number[]>([]);
	const scene = events.slice(0, step).reduce((current, event) => event.apply(current), waiting(copy));

	const stop = () => {
		for (const timer of timers.current) window.clearTimeout(timer);
		timers.current = [];
		setPlaying(false);
	};

	useEffect(
		() => () => {
			for (const timer of timers.current) window.clearTimeout(timer);
		},
		[],
	);

	const play = () => {
		stop();
		setStep(0);
		setPlaying(true);
		timers.current = events.map((event, index) =>
			window.setTimeout(() => {
				setStep(index + 1);
				if (index === events.length - 1) setPlaying(false);
			}, event.at + 300),
		);
	};

	const width = { maxInlineSize: "22.5rem" };

	return (
		<div className="component-list">
			<section
				aria-label={ar ? "بحث تجريبي في الويب" : "Demo web search"}
				style={{ display: "flex", flexDirection: "column", gap: "var(--ts-space-4)" }}
			>
				<div style={{ display: "flex", flexWrap: "wrap", gap: "var(--ts-space-2)" }}>
					<Button type="button" variant="solid" size="sm" onClick={play} disabled={playing}>
						{ar ? "تشغيل" : "Play"}
					</Button>
					<Button
						type="button"
						variant="soft"
						size="sm"
						disabled={playing || step >= events.length}
						onClick={() => setStep((current) => Math.min(events.length, current + 1))}
					>
						{ar ? "الخطوة التالية" : "Next step"}
					</Button>
					<Button
						type="button"
						variant="ghost"
						size="sm"
						onClick={() => {
							stop();
							setStep(0);
						}}
					>
						{ar ? "إعادة الضبط" : "Reset"}
					</Button>
				</div>
				<SearchActivity {...scene} locale={locale} style={width} />
			</section>

			<section aria-label={ar ? "الحالات" : "States"} style={{ display: "grid", gap: "var(--ts-space-6)" }}>
				{(
					[
						["waiting", ar ? "في الانتظار" : "Waiting", waiting(copy)],
						["searching", ar ? "جارٍ البحث" : "Searching", midway(copy)],
						["done", ar ? "اكتمل" : "Done", finished(copy)],
					] as const
				).map(([id, title, example]) => (
					<section key={id} aria-label={title} style={{ display: "grid", gap: "var(--ts-space-2)" }}>
						<p style={{ margin: 0, fontWeight: 600 }}>{title}</p>
						<SearchActivity {...example} locale={locale} style={width} />
					</section>
				))}
			</section>

			<section
				aria-label={ar ? "حاويات ضيقة" : "Narrow containers"}
				style={{ display: "grid", gap: "var(--ts-space-4)" }}
			>
				<p style={{ margin: 0, fontWeight: 600 }}>{ar ? "حاويات ضيقة" : "Narrow containers"}</p>
				<div style={{ display: "flex", flexWrap: "wrap", gap: "var(--ts-space-4)", alignItems: "start" }}>
					{(["14.5rem", "16.25rem"] as const).map((inlineSize) => (
						<div key={inlineSize} data-narrow-specimen={inlineSize} style={{ inlineSize }}>
							<SearchActivity
								{...midway(copy)}
								findings={[{ id: "breakfast", label: copy.longFinding }]}
								locale={locale}
							/>
						</div>
					))}
				</div>
			</section>

			<section className="component-list" aria-label={ar ? "عينة OpenUI" : "OpenUI fixture"}>
				<TensquadsRenderer stream={stream} locale={locale} />
			</section>
		</div>
	);
}
