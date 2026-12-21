import type {
	ActivityFeedStep,
	SearchActivityFinding,
	SearchActivitySource,
	SiteBuildMapSection,
	SiteBuildMapSectionKind,
	WebsiteBuildSectionState,
} from "@tensquads/ui/react";
import type { Locale } from "@tensquads/ui/schemas";
import { BUILD_STATUS_COPY, type PathDataset, type WebsiteSectionId } from "./data/onboarding-data";
import { formatOnboardingNumber } from "./onboarding-logic";

/*
 * One source of truth for the work of the Market and Website stages (PLAN.md D70).
 * The host keeps one number per stage (`researchTick`, `buildTick`) and moves it with one timer.
 * The work view and the Build status rail both derive what they show from that number, so they
 * can never disagree.
 */

// ── Market: the research run ─────────────────────────────────────────────────────────────────

/** Events in one search: query, read source A, read source B, source A done, source B done, finding. */
const SEARCH_EVENTS = 6;
/** Event times from the start of one search, in milliseconds (comp `mock.mjs`). */
const SEARCH_EVENT_OFFSETS = [0, 1150, 1450, 2250, 2550, 2700] as const;
/** Time between the starts of two searches. */
const SEARCH_GAP = 3250;
/** Time from the start of the stage to the first query. */
const SEARCH_START = 400;
/** Sources read by each source pill when it is done (8 pills, 41 in all). */
const SOURCE_READS = [5, 4, 7, 6, 5, 4, 5, 5] as const;
/** Share of a feed step's count that shows after each event of its search. */
const COUNT_SHARE = [0, 0.25, 0.45, 0.65, 0.85, 1] as const;

export const RESEARCH_SEARCHES = 4;
/** The tick at which every search is done. Tick 0 is "nothing has happened yet". */
export const RESEARCH_TICKS = RESEARCH_SEARCHES * SEARCH_EVENTS;
/** How long the finished live view stays before the report opens. */
export const RESEARCH_REPORT_HOLD = 1600;

function researchTickTime(tick: number): number {
	if (tick <= 0) return 0;
	const search = Math.floor((tick - 1) / SEARCH_EVENTS);
	const event = (tick - 1) % SEARCH_EVENTS;
	return SEARCH_START + search * SEARCH_GAP + (SEARCH_EVENT_OFFSETS[event] ?? 0);
}

/** Milliseconds from `tick` to the next tick. */
export function researchDelay(tick: number): number {
	return researchTickTime(tick + 1) - researchTickTime(tick);
}

/** How many events of search `search` have happened at `tick` (0 to 6). */
function eventsDone(tick: number, search: number): number {
	return Math.min(SEARCH_EVENTS, Math.max(0, tick - search * SEARCH_EVENTS));
}

export interface ResearchSnapshot {
	readonly done: boolean;
	readonly progress: number;
	/** Index of the search in work, or -1 before the first query. */
	readonly current: number;
	readonly query: string | undefined;
	readonly sources: SearchActivitySource[];
	readonly sourceCount: number;
	readonly findings: SearchActivityFinding[];
	readonly sceneStatus: string;
	readonly railStatus: string;
	readonly feedSteps: ActivityFeedStep[];
	/** True for each completed search, even while its finding travels to the tile. */
	readonly statsLanded: boolean[];
}

export function researchFinding(dataset: PathDataset, index: number, locale: Locale): string {
	const step = dataset.liveSteps[index];
	if (!step) return "";
	return `${formatOnboardingNumber(step.count, locale)} ${step[locale].unit}`;
}

export function researchSnapshot(tick: number, dataset: PathDataset, locale: Locale): ResearchSnapshot {
	const copy = BUILD_STATUS_COPY[locale];
	const clamped = Math.min(RESEARCH_TICKS, Math.max(0, tick));
	const done = clamped >= RESEARCH_TICKS;
	const searches = dataset.liveSteps.slice(0, RESEARCH_SEARCHES);
	let current = -1;
	searches.forEach((_, index) => {
		if (eventsDone(clamped, index) > 0) current = index;
	});

	const sources: SearchActivitySource[] = searches.flatMap((step, search) => {
		const events = eventsDone(clamped, search);
		return step.sources[locale].map((label, offset): SearchActivitySource => ({
			id: `source-${search * 2 + offset + 1}`,
			label,
			state: events >= 4 + offset ? "done" : events >= 2 + offset ? "reading" : "queued",
		}));
	});
	const sourceCount = sources.reduce(
		(total, source, pill) => total + (source.state === "done" ? (SOURCE_READS[pill] ?? 0) : 0),
		0,
	);

	const findings: SearchActivityFinding[] = searches.flatMap((step, index) =>
		eventsDone(clamped, index) >= SEARCH_EVENTS
			? [{ id: `finding-${step.id}`, label: researchFinding(dataset, index, locale) }]
			: [],
	);

	let sceneStatus = copy.searchStatusLines.starting;
	const active = current >= 0 ? searches[current] : undefined;
	if (done) sceneStatus = copy.searchStatusLines.ready;
	else if (active) {
		const events = eventsDone(clamped, current);
		const [first, second] = [sources[current * 2], sources[current * 2 + 1]];
		if (events >= SEARCH_EVENTS) sceneStatus = copy.searchStatusLines.found(researchFinding(dataset, current, locale));
		else if (second?.state === "reading") sceneStatus = copy.searchStatusLines.reading(second.label);
		else if (first?.state === "reading") sceneStatus = copy.searchStatusLines.reading(first.label);
		else if (second?.state === "done") sceneStatus = copy.searchStatusLines.summarizing;
		else sceneStatus = copy.searchStatusLines.searching(active[locale].query);
	}

	const sourceLines = searches.map((step) => step.sources[locale].join(locale === "ar" ? " و" : " & "));
	const shown = Math.max(0, current);
	const railStatus = done
		? copy.searchDoneStatus(
				formatOnboardingNumber(searches.length, locale),
				formatOnboardingNumber(sourceCount, locale),
			)
		: copy.searchStatus(
				formatOnboardingNumber(shown + 1, locale),
				formatOnboardingNumber(searches.length, locale),
				sourceLines[shown] ?? "",
			);

	const feedSteps: ActivityFeedStep[] = searches.map((step, index) => {
		const events = eventsDone(clamped, index);
		const state = events >= SEARCH_EVENTS ? "done" : events > 0 ? "running" : "queued";
		const share = COUNT_SHARE[events - 1] ?? 0;
		const localized = step[locale];
		return {
			id: step.id,
			label: localized.text,
			state,
			count: share > 0 ? Math.max(1, Math.round(step.count * share)) : undefined,
			countLabel: localized.unit,
			detail: sourceLines[index],
		};
	});

	return {
		done,
		progress: clamped / RESEARCH_TICKS,
		current,
		query: active?.[locale].query,
		sources,
		sourceCount,
		findings,
		sceneStatus,
		railStatus,
		feedSteps,
		statsLanded: searches.map((_, index) => eventsDone(clamped, index) >= SEARCH_EVENTS),
	};
}

// ── Website: the section build ───────────────────────────────────────────────────────────────

/*
 * `buildTick` counts two ticks per section. Odd tick 2i + 1: section i is building. Even tick
 * 2i + 2: section i is done and the next one waits. Tick 0: nothing has started.
 */
export const WEBSITE_SECTIONS = 4;
export const BUILD_TICKS = WEBSITE_SECTIONS * 2;
/** How long one section builds (the frame reveal ends at 2.65 s). */
export const SECTION_BUILD_TIME = 2800;
/** The pause between two sections ("Next · <section>"). */
export const SECTION_GAP_TIME = 350;

export function buildDelay(tick: number): number {
	return tick % 2 === 1 ? SECTION_BUILD_TIME : SECTION_GAP_TIME;
}

/** The first tick for a stage that opens with `initialWebsiteBuildStep` (the building section's index). */
export function buildTickFromStep(step: number | undefined): number {
	if (typeof step !== "number") return 1;
	if (step >= WEBSITE_SECTIONS) return BUILD_TICKS;
	return Math.max(0, Math.floor(step)) * 2 + 1;
}

export function sectionState(index: number, tick: number): WebsiteBuildSectionState {
	if (tick >= index * 2 + 2) return "done";
	if (tick === index * 2 + 1) return "building";
	return "queued";
}

const SECTION_KINDS: Record<WebsiteSectionId, SiteBuildMapSectionKind> = {
	hero: "hero",
	story: "row",
	menu: "grid",
	location: "map",
};

export interface BuildSnapshot {
	readonly done: boolean;
	readonly progress: number;
	readonly mapSections: SiteBuildMapSection[];
	readonly railStatus: string;
}

export function buildSnapshot(
	tick: number,
	sections: readonly { readonly id: WebsiteSectionId; readonly label: string }[],
	locale: Locale,
): BuildSnapshot {
	const copy = BUILD_STATUS_COPY[locale];
	const clamped = Math.min(BUILD_TICKS, Math.max(0, tick));
	const done = clamped >= BUILD_TICKS;
	const total = formatOnboardingNumber(sections.length, locale);
	const mapSections: SiteBuildMapSection[] = sections.map((section, index) => ({
		id: section.id,
		label: section.label,
		shortLabel: copy.sectionShortLabels[section.id],
		state: sectionState(index, clamped),
		kind: SECTION_KINDS[section.id],
	}));
	let railStatus = copy.builtStatus(total);
	if (!done) {
		const building = mapSections.findIndex((section) => section.state === "building");
		const next = mapSections.findIndex((section) => section.state === "queued");
		const index = building !== -1 ? building : next;
		const section = mapSections[index];
		railStatus =
			building !== -1 && section
				? copy.sectionStatus(section.label, formatOnboardingNumber(index + 1, locale), total)
				: copy.nextSectionStatus(section?.label ?? "");
	}
	return { done, progress: clamped / BUILD_TICKS, mapSections, railStatus };
}
