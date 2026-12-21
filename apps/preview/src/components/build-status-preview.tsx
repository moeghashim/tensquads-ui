import { TensquadsRenderer } from "@tensquads/ui/openui";
import { BuildStatus, type BuildStatusStage, Button } from "@tensquads/ui/react";
import { type CSSProperties, type ReactNode, useState } from "react";
import type { Locale } from "../state";

type StageCopy = Omit<BuildStatusStage, "state"> & { doneDetail: string; nextDetail: string };

type Copy = {
	heading: string;
	stages: readonly StageCopy[];
	titles: Record<string, { running: string; done: string }>;
	status: (n: number, m: number) => string;
	scene: string;
	examples: { first: string; middle: string; complete: string; done: string; live: string; handoff: string };
	nextStage: string;
	previousStage: string;
	send: string;
	reset: string;
	openui: string;
};

const digits = (locale: Locale) => new Intl.NumberFormat(locale === "ar" ? "ar-EG-u-nu-arab" : "en-US");

const COPY: Record<Locale, Copy> = {
	en: {
		heading: "Build status",
		stages: [
			{
				id: "idea",
				label: "Business brief",
				agent: "petra",
				doneDetail: "Specialty café · Midtown · $4–7 a drink",
				nextDetail: "Petra learns about your business",
			},
			{
				id: "market",
				label: "Market",
				agent: "machu",
				doneDetail: "9 cafés · 657 reviews · 1 opportunity picked",
				nextDetail: "Machu checks your market",
			},
			{
				id: "website",
				label: "Website",
				agent: "angkor",
				doneDetail: "4 sections ready",
				nextDetail: "Angkor builds your site from the findings",
			},
			{
				id: "menu",
				label: "Menu",
				agent: "pisa",
				doneDetail: "18 items ready",
				nextDetail: "Pisa sets up ordering",
			},
			{
				id: "launch",
				label: "Launch",
				agent: "rio",
				doneDetail: "Published and announced",
				nextDetail: "Rio publishes and announces",
			},
		],
		titles: {
			idea: { running: "Petra is writing your brief", done: "Petra finished your brief" },
			market: { running: "Machu is searching the web", done: "Machu finished the market check" },
			website: { running: "Angkor is building your website", done: "Angkor finished your website" },
			menu: { running: "Pisa is setting up your menu", done: "Pisa finished your menu" },
			launch: { running: "Rio is getting ready to launch", done: "Rio launched your site" },
		},
		status: (n, m) => `Task ${digits("en").format(n)} of ${digits("en").format(m)}`,
		scene: "Work scene",
		examples: {
			first: "First stage running",
			middle: "Middle stage running with a scene",
			complete: "Running stage complete",
			done: "Every stage done",
			live: "Live events",
			handoff: "Stage handoff",
		},
		nextStage: "Next stage",
		previousStage: "Previous stage",
		send: "Send next event",
		reset: "Start again",
		openui: "OpenUI fixture",
	},
	ar: {
		heading: "حالة البناء",
		stages: [
			{
				id: "idea",
				label: "ملخص المشروع",
				agent: "petra",
				doneDetail: "مقهى مختص · وسط المدينة · ١٥–٢٥ ر.س للمشروب",
				nextDetail: "التعرّف على مشروعك",
			},
			{
				id: "market",
				label: "السوق",
				agent: "machu",
				doneDetail: "٩ مقاهٍ · ٦٥٧ تقييمًا · فرصة واحدة مختارة",
				nextDetail: "فحص السوق",
			},
			{
				id: "website",
				label: "الموقع",
				agent: "angkor",
				doneDetail: "٤ أقسام جاهزة",
				nextDetail: "بناء موقعك من نتائج البحث",
			},
			{ id: "menu", label: "القائمة", agent: "pisa", doneDetail: "١٨ صنفًا جاهزًا", nextDetail: "تجهيز الطلبات" },
			{
				id: "launch",
				label: "الإطلاق",
				agent: "rio",
				doneDetail: "تم النشر والإعلان",
				nextDetail: "النشر والإعلان",
			},
		],
		titles: {
			idea: { running: "بترا: كتابة الملخص", done: "بترا: الملخص جاهز" },
			market: { running: "ماتشو: البحث في الويب", done: "ماتشو: فحص السوق مكتمل" },
			website: { running: "أنغكور: بناء موقعك", done: "أنغكور: موقعك جاهز" },
			menu: { running: "بيزا: تجهيز القائمة", done: "بيزا: القائمة جاهزة" },
			launch: { running: "ريو: التجهيز للإطلاق", done: "ريو: تم الإطلاق" },
		},
		status: (n, m) => `المهمة ${digits("ar").format(n)} من ${digits("ar").format(m)}`,
		scene: "مشهد العمل",
		examples: {
			first: "المرحلة الأولى قيد العمل",
			middle: "مرحلة وسطى قيد العمل مع مشهد",
			complete: "المرحلة الحالية مكتملة",
			done: "كل المراحل مكتملة",
			live: "أحداث مباشرة",
			handoff: "تسليم المرحلة",
		},
		nextStage: "المرحلة التالية",
		previousStage: "المرحلة السابقة",
		send: "إرسال الحدث التالي",
		reset: "البدء من جديد",
		openui: "عينة OpenUI",
	},
};

const TASKS_PER_STAGE = 4;
/** Events per stage: one for each task, then one that marks the stage complete (progress 1). */
const EVENTS_PER_STAGE = TASKS_PER_STAGE + 1;
const FIRST_EVENT = EVENTS_PER_STAGE + 1;

/** Stages for a build at `running` (index of the running stage; equal to the stage count when every stage is done). */
function stagesAt(copy: Copy, running: number): BuildStatusStage[] {
	return copy.stages.map(({ doneDetail, nextDetail, ...stage }, index) => {
		if (index < running) return { ...stage, state: "done", detail: doneDetail };
		if (index === running) return { ...stage, state: "running" };
		return { ...stage, state: "queued", detail: nextDetail };
	});
}

const sceneStyle: CSSProperties = {
	display: "grid",
	placeItems: "center",
	minBlockSize: "9rem",
	border: "1px dashed var(--ts-border-strong)",
	borderRadius: "var(--ts-radius-xl)",
	background: "var(--ts-surface)",
	color: "var(--ts-text-secondary)",
	fontSize: "var(--ts-text-xs-font-size)",
};

const panelStyle: CSSProperties = {
	boxSizing: "border-box",
	inlineSize: "100%",
	maxInlineSize: "25.625rem",
	padding: "var(--ts-space-4)",
	border: "1px solid var(--ts-border-subtle)",
	borderRadius: "var(--ts-radius-2xl)",
	background: "var(--ts-surface)",
};

function Placeholder({ text }: { text: string }) {
	return (
		<div style={sceneStyle} data-testid="build-status-scene-placeholder">
			{text}
		</div>
	);
}

function Example({ label, children }: { label: string; children: ReactNode }) {
	return (
		<figure style={{ margin: 0, display: "grid", gap: "var(--ts-space-2)", minInlineSize: 0 }}>
			<figcaption style={{ color: "var(--ts-text-secondary)", fontSize: "var(--ts-text-xs-font-size)" }}>
				{label}
			</figcaption>
			<div style={panelStyle}>{children}</div>
		</figure>
	);
}

export function BuildStatusPreview({ locale, stream }: { locale: Locale; stream: string | null }) {
	const copy = COPY[locale];
	const total = copy.stages.length;
	const [event, setEvent] = useState(FIRST_EVENT);
	const [handoff, setHandoff] = useState(1);
	const handoffStage = copy.stages[Math.min(handoff, total - 1)];
	const handoffDone = handoff >= total;
	const liveRunning = Math.min(total, Math.floor(event / EVENTS_PER_STAGE));
	const liveTask = event % EVENTS_PER_STAGE;
	const liveStages = stagesAt(copy, liveRunning);
	const liveDone = liveRunning >= total;
	const liveComplete = !liveDone && liveTask === TASKS_PER_STAGE;
	const liveStage = copy.stages[Math.min(liveRunning, total - 1)];
	const liveTitle = liveStage ? copy.titles[liveStage.id]?.[liveDone || liveComplete ? "done" : "running"] : undefined;
	const market = copy.stages[1];

	const first = copy.stages[0];
	const middle = copy.stages[2];
	const last = copy.stages[total - 1];

	return (
		<div className="component-list">
			<div
				style={{
					display: "grid",
					gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 19.375rem), 1fr))",
					gap: "var(--ts-space-6)",
					alignItems: "start",
				}}
			>
				<Example label={copy.examples.first}>
					<BuildStatus
						heading={copy.heading}
						stages={stagesAt(copy, 0)}
						title={first ? (copy.titles[first.id]?.running ?? "") : ""}
						status={copy.status(1, TASKS_PER_STAGE)}
						progress={0.15}
						locale={locale}
						aria-label={`${copy.heading} · ${copy.examples.first}`}
					/>
				</Example>
				<Example label={copy.examples.middle}>
					<BuildStatus
						heading={copy.heading}
						stages={stagesAt(copy, 2)}
						title={middle ? (copy.titles[middle.id]?.running ?? "") : ""}
						status={copy.status(3, TASKS_PER_STAGE)}
						progress={0.62}
						locale={locale}
						aria-label={`${copy.heading} · ${copy.examples.middle}`}
					>
						<Placeholder text={copy.scene} />
					</BuildStatus>
				</Example>
				<Example label={copy.examples.complete}>
					<BuildStatus
						heading={copy.heading}
						stages={stagesAt(copy, 1)}
						title={market ? (copy.titles[market.id]?.done ?? "") : ""}
						status={copy.status(TASKS_PER_STAGE, TASKS_PER_STAGE)}
						progress={1}
						locale={locale}
						aria-label={`${copy.heading} · ${copy.examples.complete}`}
					>
						<Placeholder text={copy.scene} />
					</BuildStatus>
				</Example>
				<Example label={copy.examples.done}>
					<BuildStatus
						heading={copy.heading}
						stages={stagesAt(copy, total)}
						title={last ? (copy.titles[last.id]?.done ?? "") : ""}
						locale={locale}
						aria-label={`${copy.heading} · ${copy.examples.done}`}
					/>
				</Example>
			</div>

			<section
				aria-label={copy.examples.live}
				style={{ display: "grid", gap: "var(--ts-space-3)", justifyItems: "start" }}
			>
				<div style={{ display: "flex", flexWrap: "wrap", gap: "var(--ts-space-2)" }}>
					<Button disabled={liveDone} onClick={() => setEvent((value) => value + 1)}>
						{copy.send}
					</Button>
					<Button variant="outline" onClick={() => setEvent(FIRST_EVENT)}>
						{copy.reset}
					</Button>
				</div>
				<div style={panelStyle}>
					<BuildStatus
						heading={copy.heading}
						stages={liveStages}
						title={liveTitle ?? ""}
						status={liveDone ? undefined : copy.status(Math.min(liveTask + 1, TASKS_PER_STAGE), TASKS_PER_STAGE)}
						progress={liveDone ? undefined : liveTask / TASKS_PER_STAGE}
						locale={locale}
						aria-label={`${copy.heading} · ${copy.examples.live}`}
						data-testid="build-status-live"
					>
						{liveDone ? null : <Placeholder text={copy.scene} />}
					</BuildStatus>
				</div>
			</section>

			<section
				aria-label={copy.examples.handoff}
				style={{ display: "grid", gap: "var(--ts-space-3)", justifyItems: "start" }}
			>
				<div style={{ display: "flex", flexWrap: "wrap", gap: "var(--ts-space-2)" }}>
					<Button variant="outline" disabled={handoff <= 0} onClick={() => setHandoff((value) => value - 1)}>
						{copy.previousStage}
					</Button>
					<Button disabled={handoffDone} onClick={() => setHandoff((value) => value + 1)}>
						{copy.nextStage}
					</Button>
				</div>
				<div style={panelStyle}>
					<BuildStatus
						heading={copy.heading}
						stages={stagesAt(copy, handoff)}
						title={handoffStage ? (copy.titles[handoffStage.id]?.[handoffDone ? "done" : "running"] ?? "") : ""}
						status={handoffDone ? undefined : copy.status(1, TASKS_PER_STAGE)}
						progress={handoffDone ? undefined : 0.25}
						footer={handoffDone ? undefined : handoffStage?.nextDetail}
						locale={locale}
						aria-label={`${copy.heading} · ${copy.examples.handoff}`}
						data-testid="build-status-handoff"
					>
						{handoffDone ? null : <Placeholder text={copy.scene} />}
					</BuildStatus>
				</div>
			</section>

			<section className="component-list" aria-label={copy.openui}>
				<TensquadsRenderer stream={stream} locale={locale} />
			</section>
		</div>
	);
}
