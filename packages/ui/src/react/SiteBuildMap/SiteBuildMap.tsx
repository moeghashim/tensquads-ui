"use client";

import { definePrimitive } from "@ui-sdk/core";
import { createParts } from "@ui-sdk/react/primitive";
import { type ComponentProps, type CSSProperties, useRef, useState } from "react";
import { ICON_PATHS } from "../../icons/icons.js";
import type { Locale } from "../../schemas/index.js";

export type SiteBuildMapSectionState = "queued" | "building" | "done";
export type SiteBuildMapSectionKind = "hero" | "grid" | "row" | "map";

export type SiteBuildMapSection = {
	id: string;
	label: string;
	shortLabel?: string;
	state: SiteBuildMapSectionState;
	kind?: SiteBuildMapSectionKind;
};

export type SiteBuildMapLabels = {
	queued: string;
	building: string;
	done: string;
	sections: string;
	next: string;
	waiting: string;
	allDone: string;
};

export type SiteBuildMapProps = Omit<ComponentProps<"div">, "children"> & {
	sections: readonly SiteBuildMapSection[];
	address?: string;
	status?: string;
	locale?: Locale;
	labels?: Partial<SiteBuildMapLabels>;
};

export const SITE_BUILD_MAP_MAX_SECTIONS = 6;

const DEFAULT_LABELS: Record<Locale, SiteBuildMapLabels> = {
	en: {
		queued: "Queued",
		building: "Building",
		done: "Done",
		sections: "Site sections",
		next: "Next",
		waiting: "Waiting to start",
		allDone: "All sections ready",
	},
	ar: {
		queued: "في الانتظار",
		building: "قيد البناء",
		done: "تم",
		sections: "أقسام الموقع",
		next: "التالي",
		waiting: "بانتظار بدء البناء",
		allDone: "كل الأقسام جاهزة",
	},
};

type PartTone = "ink" | "line" | "tile" | "block" | "pill";
/** [x, y, width, height, radius, tone] in a 300 px wide page (comp/mock.mjs `P`). */
type PartBox = readonly [number, number, number, number, number, PartTone];

const PAGE_WIDTH = 300;
const NAV_PARTS: readonly PartBox[] = [
	[0, 1, 34, 10, 5, "ink"],
	[168, 4, 20, 4, 2, "line"],
	[194, 4, 20, 4, 2, "line"],
	[220, 4, 20, 4, 2, "line"],
	[256, 0, 44, 12, 6, "ink"],
];

const KIND_LAYOUTS: Record<SiteBuildMapSectionKind, { height: number; parts: readonly PartBox[] }> = {
	hero: {
		height: 54,
		parts: [
			[10, 10, 132, 9, 3, "ink"],
			[10, 23, 100, 9, 3, "ink"],
			[10, 38, 46, 10, 5, "ink"],
			[200, 8, 90, 38, 6, "tile"],
		],
	},
	grid: {
		height: 42,
		parts: [
			[10, 8, 64, 6, 3, "ink"],
			[10, 20, 67, 16, 5, "tile"],
			[81, 20, 67, 16, 5, "tile"],
			[152, 20, 67, 16, 5, "tile"],
			[223, 20, 67, 16, 5, "tile"],
		],
	},
	row: {
		height: 28,
		parts: [
			[10, 6, 16, 16, 4, "ink"],
			[34, 8, 84, 5, 2, "ink"],
			[34, 18, 56, 4, 2, "line"],
			[238, 7, 52, 14, 7, "ink"],
		],
	},
	map: {
		height: 28,
		parts: [
			[10, 5, 40, 18, 4, "block"],
			[58, 7, 92, 5, 2, "ink"],
			[58, 17, 64, 4, 2, "line"],
			[240, 8, 50, 12, 6, "pill"],
		],
	},
};

/** Parts of one section drop in over at most 1.45 s, and never more than 0.2 s apart. */
function dropStep(count: number): string {
	return `${Math.min(0.2, 1.45 / count).toFixed(3)}s`;
}

function radiusToken(radius: number, height: number): string {
	if (radius * 2 >= height) return "var(--ts-radius-full)";
	if (radius <= 3) return "var(--ts-radius-2xs)";
	if (radius <= 5) return "var(--ts-radius-xs)";
	return "var(--ts-radius-sm)";
}

function percent(value: number): string {
	return `${((value / PAGE_WIDTH) * 100).toFixed(4)}%`;
}

export function siteBuildMapSectionKind(section: SiteBuildMapSection, index: number): SiteBuildMapSectionKind {
	return section.kind ?? (index === 0 ? "hero" : "row");
}

function overallState(sections: readonly SiteBuildMapSection[]): SiteBuildMapSectionState {
	if (sections.some((section) => section.state === "building")) return "building";
	if (sections.length > 0 && sections.every((section) => section.state === "done")) return "done";
	return "queued";
}

function defaultStatus(
	sections: readonly SiteBuildMapSection[],
	mapState: SiteBuildMapSectionState,
	labels: SiteBuildMapLabels,
	locale: Locale,
): string {
	const separator = locale === "ar" ? "، " : " · ";
	if (mapState === "done") return labels.allDone;
	const building = sections.find((section) => section.state === "building");
	if (building) return `${labels.building}${separator}${building.label}`;
	const next = sections.find((section) => section.state === "queued");
	if (next && sections.some((section) => section.state === "done")) return `${labels.next}${separator}${next.label}`;
	return labels.waiting;
}

function stateLabel(state: SiteBuildMapSectionState, labels: SiteBuildMapLabels): string {
	return labels[state];
}

function formatAnnouncement(sections: readonly SiteBuildMapSection[], doneLabel: string, locale: Locale): string {
	const separator = locale === "ar" ? "، " : ". ";
	return sections.map((section) => `${section.label}: ${doneLabel}`).join(separator);
}

type SiteBuildMapPrimitiveOptions = {
	sections: readonly SiteBuildMapSection[];
	doneLabel: string;
	locale: Locale;
};

const siteBuildMapPrimitive = definePrimitive({
	name: "site-build-map",
	options: {
		sections: "value",
		doneLabel: "string",
		locale: "string",
	},
	state: (options: SiteBuildMapPrimitiveOptions) => ({
		mapState: overallState(options.sections),
		announcement: "",
		announcementKey: "",
	}),
	sync: (options) => ({
		mapState: overallState(options.sections),
	}),
	api: (context) => {
		let previous = new Map(context.options().sections.map((section) => [section.id, section.state]));
		let announcedIds: string[] = [];

		context.onOptions((options) => {
			const next = new Map(options.sections.map((section) => [section.id, section.state]));
			const newlyDone = options.sections.filter((section) => {
				const before = previous.get(section.id);
				return before !== undefined && before !== "done" && section.state === "done";
			});
			previous = next;

			if (newlyDone.length > 0) {
				announcedIds = newlyDone.map((section) => section.id);
				context.store.set({
					announcement: formatAnnouncement(newlyDone, options.doneLabel, options.locale),
					announcementKey: JSON.stringify(announcedIds),
				});
			} else if (announcedIds.some((id) => next.get(id) !== "done")) {
				announcedIds = [];
				context.store.set({ announcement: "", announcementKey: "" });
			}
		});

		return {};
	},
	slots: (slot) => ({
		root: slot({
			attrs: (state) => ({ "data-state": state.mapState }),
		}),
		live: slot<object, { announcement: string; announcementKey: string }>({
			role: "status",
			attrs: () => ({
				"aria-live": "polite",
				"aria-atomic": "true",
			}),
			state: (state) => ({ announcement: state.announcement, announcementKey: state.announcementKey }),
		}),
	}),
});

const { Root: SiteBuildMapRoot, Live: SiteBuildMapLive } = createParts(siteBuildMapPrimitive, {
	root: "div",
	live: "div",
});

type PartStyle = CSSProperties & Record<`--${string}`, string | number>;

function Parts({ parts, offset }: { parts: readonly PartBox[]; offset: number }) {
	return parts.map(([x, y, width, height, radius, tone], index) => {
		const style: PartStyle = {
			insetInlineStart: percent(x),
			insetBlockStart: `${y}px`,
			inlineSize: percent(width),
			blockSize: `${height}px`,
			borderRadius: radiusToken(radius, height),
			"--ts-sbm-i": offset + index,
		};
		return <span key={`${x}:${y}`} className="ts-sbm__part" data-tone={tone} style={style} />;
	});
}

function ChipIcon() {
	return (
		<span className="ts-sbm__chip-icon" aria-hidden="true">
			<svg
				aria-hidden="true"
				viewBox="0 0 16 16"
				fill="none"
				stroke="currentColor"
				strokeWidth={2.2}
				strokeLinecap="round"
				strokeLinejoin="round"
			>
				<path d={ICON_PATHS.check} pathLength={1} />
			</svg>
		</span>
	);
}

export function SiteBuildMap({
	sections,
	address,
	status,
	locale = "en",
	labels: labelOverrides,
	className,
	...props
}: SiteBuildMapProps) {
	const labels: SiteBuildMapLabels = { ...DEFAULT_LABELS[locale], ...labelOverrides };
	const visible = sections.slice(0, SITE_BUILD_MAP_MAX_SECTIONS);
	const mapState = overallState(visible);

	// A section that is done the first time the map sees it shows its final state with no entry motion.
	const seen = useRef(new Map<string, SiteBuildMapSectionState>());
	for (const section of visible) {
		const known = seen.current.get(section.id);
		if (known === undefined || section.state !== "done") seen.current.set(section.id, section.state);
	}
	const settled = (section: SiteBuildMapSection | undefined) =>
		section !== undefined && section.state === "done" && seen.current.get(section.id) === "done" ? "" : undefined;

	const first = visible[0];
	const firstKind = first ? siteBuildMapSectionKind(first, 0) : "hero";
	const statusText = status ?? defaultStatus(visible, mapState, labels, locale);
	// The status line rises in only when its text changes, never on mount.
	const [initialStatus, setInitialStatus] = useState<string | null>(statusText);
	if (initialStatus !== null && statusText !== initialStatus) setInitialStatus(null);

	return (
		<SiteBuildMapRoot
			{...props}
			sections={visible}
			doneLabel={labels.done}
			locale={locale}
			className={["ts-sbm", className].filter(Boolean).join(" ")}
		>
			<div className="ts-sbm__sheet">
				<div className="ts-sbm__bar" data-slot="site-build-map-bar">
					<span className="ts-sbm__dots" aria-hidden="true">
						<span />
						<span />
						<span />
					</span>
					{address ? (
						<span className="ts-sbm__address" data-slot="site-build-map-address" dir="ltr">
							{address}
						</span>
					) : null}
				</div>

				<div className="ts-sbm__page" data-slot="site-build-map-page" aria-hidden="true">
					<div className="ts-sbm__page-in">
						<div
							className="ts-sbm__nav"
							data-state={first?.state ?? "queued"}
							data-settled={settled(first)}
							style={
								{
									"--ts-sbm-step": dropStep(NAV_PARTS.length + KIND_LAYOUTS[firstKind].parts.length),
								} as PartStyle
							}
						>
							<Parts parts={NAV_PARTS} offset={0} />
						</div>
						{visible.map((section, index) => {
							const kind = siteBuildMapSectionKind(section, index);
							const layout = KIND_LAYOUTS[kind];
							const offset = index === 0 ? NAV_PARTS.length : 0;
							const style: PartStyle = {
								blockSize: `${layout.height}px`,
								"--ts-sbm-step": dropStep(layout.parts.length + offset),
							};
							return (
								<div
									key={section.id}
									className="ts-sbm__slot"
									data-slot="site-build-map-slot"
									data-section-id={section.id}
									data-kind={kind}
									data-state={section.state}
									data-settled={settled(section)}
									style={style}
								>
									<span className="ts-sbm__slot-label">{section.label}</span>
									<span className="ts-sbm__parts">
										<Parts parts={layout.parts} offset={offset} />
									</span>
									<span className="ts-sbm__light" />
								</div>
							);
						})}
					</div>
				</div>

				<div className="ts-sbm__status" data-slot="site-build-map-status" data-state={mapState}>
					<span className="ts-sbm__live-dot" aria-hidden="true" />
					<span
						key={statusText}
						className="ts-sbm__status-text"
						data-changed={initialStatus === null ? "" : undefined}
					>
						{statusText}
					</span>
				</div>
			</div>

			<ul className="ts-sbm__chips" data-slot="site-build-map-chips" aria-label={labels.sections}>
				{visible.map((section) => {
					const word = stateLabel(section.state, labels);
					return (
						<li
							key={section.id}
							className="ts-sbm__chip"
							data-slot="site-build-map-chip"
							data-section-id={section.id}
							data-state={section.state}
							data-settled={settled(section)}
						>
							<ChipIcon />
							<span className="ts-sbm__chip-text" aria-hidden="true">
								{section.shortLabel ?? section.label}
							</span>
							<span className="ts-motion-sr-text">{`${section.label}: ${word}`}</span>
						</li>
					);
				})}
			</ul>

			<SiteBuildMapLive className="ts-motion-sr-text">
				{({ announcement, announcementKey }) =>
					announcement ? <span key={announcementKey}>{announcement}</span> : null
				}
			</SiteBuildMapLive>
		</SiteBuildMapRoot>
	);
}
