import { TensquadsRenderer } from "@tensquads/ui/openui";
import { Button, SiteBuildMap, type SiteBuildMapSection } from "@tensquads/ui/react";
import { useEffect, useState } from "react";
import type { Locale } from "../state";

type SectionCopy = Omit<SiteBuildMapSection, "state"> & { lines: readonly [string, string] };

const SECTIONS: Record<Locale, readonly SectionCopy[]> = {
	en: [
		{ id: "hero", label: "Hero", kind: "hero", lines: ["Placing the headline", "Adding the order button"] },
		{ id: "menu", label: "Menu", kind: "grid", lines: ["Adding 14 menu items", "Linking prices and options"] },
		{
			id: "orders",
			label: "Order & checkout",
			shortLabel: "Order",
			kind: "row",
			lines: ["Building the pickup bag", "Adding tips and pickup numbers"],
		},
		{
			id: "hours",
			label: "Hours & location",
			shortLabel: "Hours",
			kind: "map",
			lines: ["Adding opening hours", "Pinning the map"],
		},
	],
	ar: [
		{ id: "hero", label: "الواجهة", kind: "hero", lines: ["وضع العنوان الرئيسي", "إضافة زر الطلب"] },
		{ id: "menu", label: "القائمة", kind: "grid", lines: ["إضافة ١٤ صنفاً", "ربط الأسعار والخيارات"] },
		{
			id: "orders",
			label: "الطلب والدفع",
			shortLabel: "الطلب",
			kind: "row",
			lines: ["تجهيز سلة الاستلام", "إضافة الإكرامية وأرقام الاستلام"],
		},
		{
			id: "hours",
			label: "الساعات والموقع",
			shortLabel: "الساعات",
			kind: "map",
			lines: ["إضافة ساعات العمل", "تثبيت الخريطة"],
		},
	],
};

const COPY = {
	en: {
		address: "sara-cafe.tensquads.site",
		ready: "Website ready to review",
		play: "Play",
		pause: "Pause",
		next: "Next step",
		reset: "Reset",
		interactive: "Interactive site build map",
		states: "Section states",
		waiting: "Waiting",
		building: "Building",
		done: "Done",
		fixture: "OpenUI fixture",
		narrow: "Narrow container",
		longAddress: "sara-cafe-and-bakery-midtown.tensquads.site",
		longLabel: "Order, checkout, tips and pickup numbers",
	},
	ar: {
		address: "sara-cafe.tensquads.site",
		ready: "الموقع جاهز للمراجعة",
		play: "تشغيل",
		pause: "إيقاف مؤقت",
		next: "الخطوة التالية",
		reset: "إعادة الضبط",
		interactive: "خريطة بناء الموقع التفاعلية",
		states: "حالات الأقسام",
		waiting: "في الانتظار",
		building: "قيد البناء",
		done: "مكتمل",
		fixture: "عينة OpenUI",
		narrow: "حاوية ضيقة",
		longAddress: "sara-cafe-and-bakery-midtown.tensquads.site",
		longLabel: "الطلب والدفع والإكرامية وأرقام الاستلام وخيارات التوصيل",
	},
} as const;

/** Each section takes three steps: building (first line), building (second line), done. */
const STEPS_PER_SECTION = 3;
/** The demo host waits this long between steps, as in comp/mock.mjs (2.8 s for a section). */
const STEP_MS = [1400, 1400, 400] as const;

function sectionsAt(copy: readonly SectionCopy[], step: number): SiteBuildMapSection[] {
	return copy.map(({ lines: _lines, ...section }, index) => {
		const local = step - index * STEPS_PER_SECTION;
		const state = local >= STEPS_PER_SECTION - 1 ? "done" : local >= 0 ? "building" : "queued";
		return { ...section, state };
	});
}

function statusAt(copy: readonly SectionCopy[], step: number, ready: string): string | undefined {
	if (step < 0) return undefined;
	const section = copy[Math.floor(step / STEPS_PER_SECTION)];
	if (!section || step >= copy.length * STEPS_PER_SECTION - 1) return ready;
	return step % STEPS_PER_SECTION === 0 ? section.lines[0] : section.lines[1];
}

export function SiteBuildMapPreview({ locale, stream }: { locale: Locale; stream: string | null }) {
	const copy = COPY[locale];
	const sections = SECTIONS[locale];
	const lastStep = sections.length * STEPS_PER_SECTION - 1;
	const [step, setStep] = useState(-1);
	const [playing, setPlaying] = useState(false);

	// Only this demo host uses a timer. It changes the props; the component itself starts none.
	useEffect(() => {
		if (!playing) return;
		if (step >= lastStep) {
			setPlaying(false);
			return;
		}
		const delay = step < 0 ? 500 : (STEP_MS[step % STEPS_PER_SECTION] ?? 400);
		const timer = window.setTimeout(() => setStep((current) => current + 1), delay);
		return () => window.clearTimeout(timer);
	}, [playing, step, lastStep]);

	const atEnd = step >= lastStep;

	return (
		<div className="component-list">
			<section
				aria-label={copy.interactive}
				style={{ display: "flex", flexDirection: "column", gap: "var(--ts-space-4)", maxInlineSize: "24rem" }}
			>
				<div style={{ display: "flex", flexWrap: "wrap", gap: "var(--ts-space-2)" }}>
					<Button
						type="button"
						variant="soft"
						size="sm"
						onClick={() => {
							if (atEnd) setStep(-1);
							setPlaying((current) => !current || atEnd);
						}}
					>
						{playing ? copy.pause : copy.play}
					</Button>
					<Button
						type="button"
						variant="ghost"
						size="sm"
						disabled={atEnd}
						onClick={() => {
							setPlaying(false);
							setStep((current) => Math.min(lastStep, current + 1));
						}}
					>
						{copy.next}
					</Button>
					<Button
						type="button"
						variant="ghost"
						size="sm"
						onClick={() => {
							setPlaying(false);
							setStep(-1);
						}}
					>
						{copy.reset}
					</Button>
				</div>
				<SiteBuildMap
					address={copy.address}
					status={statusAt(sections, step, copy.ready)}
					sections={sectionsAt(sections, step)}
					locale={locale}
				/>
			</section>

			<section
				aria-label={copy.states}
				style={{
					display: "grid",
					gridTemplateColumns: "repeat(auto-fit, minmax(17rem, 1fr))",
					gap: "var(--ts-space-6)",
				}}
			>
				{(
					[
						["waiting", -1],
						["building", 4],
						["done", lastStep],
					] as const
				).map(([key, at]) => (
					<figure key={key} style={{ margin: 0, display: "grid", gap: "var(--ts-space-2)" }}>
						<figcaption style={{ color: "var(--ts-text-secondary)", fontSize: "var(--ts-text-xs-font-size)" }}>
							{copy[key]}
						</figcaption>
						<SiteBuildMap
							address={copy.address}
							status={statusAt(sections, at, copy.ready)}
							sections={sectionsAt(sections, at)}
							locale={locale}
						/>
					</figure>
				))}
				<figure
					style={{
						margin: 0,
						display: "grid",
						gap: "var(--ts-space-2)",
						inlineSize: "14.5rem",
						maxInlineSize: "100%",
					}}
				>
					<figcaption style={{ color: "var(--ts-text-secondary)", fontSize: "var(--ts-text-xs-font-size)" }}>
						{copy.narrow}
					</figcaption>
					<SiteBuildMap
						address={copy.longAddress}
						status={statusAt(sections, 4, copy.ready)}
						sections={sectionsAt(sections, 4).map((section) =>
							section.id === "orders"
								? { ...section, label: copy.longLabel, shortLabel: copy.longLabel }
								: section,
						)}
						locale={locale}
					/>
				</figure>
			</section>

			<section className="component-list" aria-label={copy.fixture}>
				<TensquadsRenderer stream={stream} locale={locale} />
			</section>
		</div>
	);
}
