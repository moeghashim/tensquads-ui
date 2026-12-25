"use client";

import {
	type ChangeDetails,
	createChange,
	createFocusRecovery,
	createRovingFocus,
	definePrimitive,
	selects,
} from "@ui-sdk/core";
import { createParts } from "@ui-sdk/react/primitive";
import { type CSSProperties, type HTMLAttributes, type ReactNode, useMemo, useState } from "react";
import type { Locale } from "../../schemas/index.js";
import { Badge } from "../Badge/Badge.js";
import { isolateCurrency } from "../internal/currency.js";

export interface CompetitorMapPosition {
	x: number;
	y: number;
}

export interface CompetitorMapDetailFact {
	label: string;
	value: string;
}

export interface CompetitorMapDetailNote {
	label: string;
	value: string;
	tone?: "default" | "success" | "danger";
}

export interface CompetitorMapPlaceDetails {
	badge?: string;
	facts?: readonly CompetitorMapDetailFact[];
	notes?: readonly CompetitorMapDetailNote[];
}

export interface CompetitorMapPlace {
	id: string;
	number: number;
	name: string;
	position: CompetitorMapPosition;
	dimmed?: boolean;
	details?: CompetitorMapPlaceDetails;
}

export interface CompetitorMapSpot {
	position: CompetitorMapPosition;
	label: string;
}

export interface CompetitorMapProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
	places: readonly CompetitorMapPlace[];
	spot: CompetitorMapSpot;
	areaLabel?: string;
	radius?: number | string | null;
	label?: string;
	locale?: Locale;
	selectedId?: string | null;
	defaultSelectedId?: string | null;
	onSelectedChange?: (id: string | null) => void;
	renderDetails?: ((place: CompetitorMapPlace) => ReactNode) | null;
}

interface CompetitorMapOptions {
	selectedId?: string | null;
	defaultSelectedId?: string | null;
	placeIds: string[];
	onSelectedIdChange?: (value: string | null, details: ChangeDetails) => void;
	onSelectedChange?: (id: string | null) => void;
}

interface CompetitorMapState {
	selectedId: string | null;
	focused: string | null;
}

interface PinSlotProps {
	value: string;
	label: string;
	selected: boolean;
	dimmed: boolean;
}

/** The roving pins of a map. AreaMap draws its own map with the same behavior. */
export function definePinMapPrimitive(name: string) {
	return definePrimitive({
		name,
		options: {
			selectedId: "string",
			defaultSelectedId: "string",
			placeIds: "list",
			onSelectedIdChange: "callback",
			onSelectedChange: "callback",
		},
		controlled: ["selectedId"],
		state: (options: CompetitorMapOptions): CompetitorMapState => ({
			selectedId: options.selectedId !== undefined ? options.selectedId : (options.defaultSelectedId ?? null),
			focused: null,
		}),
		sync: (options: CompetitorMapOptions) => ({
			...(options.selectedId !== undefined ? { selectedId: options.selectedId } : {}),
		}),
		api: (context) => {
			const change = createChange(context);
			const roving = createRovingFocus<CompetitorMapState, PinSlotProps>(context, {
				slot: "pin",
				key: "focused",
				orientation: () => "both",
				loop: () => true,
				preferred: (item) => item.key === context.store.get().selectedId,
				claims: (state, item) => state.selectedId === null || item.key === state.selectedId,
			});
			const recovery = createFocusRecovery<PinSlotProps>({
				fallback: () => roving.items()[0]?.el ?? null,
			});

			const select = (id: string | null, details?: Partial<ChangeDetails>) => {
				if (id !== null && !context.options().placeIds.includes(id)) return false;
				const ok = change("selectedId", id, { reason: "imperative", ...details });
				if (ok) context.options().onSelectedChange?.(id);
				return ok;
			};

			return {
				roving,
				recovery,
				select,
			};
		},
		slots: (slot) => ({
			root: slot<{ label: string }>({
				props: { label: "string" },
				role: "region",
				attrs: (_state, { props }) => ({
					"aria-label": props.label,
				}),
			}),
			canvas: slot({
				attrs: () => ({}),
			}),
			spot: slot({
				attrs: () => ({}),
			}),
			caption: slot({
				attrs: () => ({}),
			}),
			pin: slot<PinSlotProps>({
				role: "button",
				focus: "roving",
				props: {
					value: "string",
					label: "string",
					selected: "boolean",
					dimmed: "boolean",
				},
				keys: ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Home", "End", "Enter", "Space"],
				selects: selects({ focused: ({ key }) => [key, null] }),
				attrs: (state, part) => ({
					type: "button",
					tabindex: part.api.roving.tabIndex(state, part),
					"aria-label": part.props.label,
					"aria-pressed": String(part.props.selected),
					"data-selected": part.props.selected ? "" : undefined,
					"data-dimmed": part.props.dimmed ? "" : undefined,
				}),
				press: ({ props, api }, event) => {
					api.select(props.value, { reason: "item-press", event });
				},
				on: {
					keydown: (event, { el, api }) => {
						if (el) api.roving.keydown(event, el);
					},
				},
				bind: (el, part) => {
					const offRoving = part.api.roving.bind(el, part);
					const offRecovery = part.api.recovery.bind(el, part);
					return () => {
						offRecovery();
						offRoving();
					};
				},
			}),
			details: slot({
				attrs: () => ({}),
			}),
		}),
		agent: {
			actions: ["select"],
		},
	});
}

const CompetitorMapPrimitive = definePinMapPrimitive("competitor-map");

const Parts = createParts(CompetitorMapPrimitive, {
	root: "div",
	canvas: "div",
	spot: "span",
	caption: "span",
	pin: "button",
	details: "div",
});

function clamp(value: number, min: number, max: number): number {
	return Math.min(max, Math.max(min, value));
}

function formatNumber(value: number, locale: Locale): string {
	return new Intl.NumberFormat(locale === "ar" ? "ar-EG-u-nu-arab" : "en-US").format(value);
}

function resolveAreaLabel(
	areaLabel: string | undefined,
	radius: number | string | null | undefined,
	locale: Locale,
): string | null {
	const trimmedArea = areaLabel?.trim();
	const trimmedRadius = typeof radius === "string" ? radius.trim() : "";
	if (trimmedArea && trimmedRadius) {
		return trimmedArea.includes(trimmedRadius)
			? trimmedArea
			: `${trimmedArea}${locale === "ar" ? "، " : " · "}${trimmedRadius}`;
	}
	if (trimmedArea) return trimmedArea;
	if (trimmedRadius) return trimmedRadius;
	return null;
}

function resolveSvgRadius(radius: number | string | null | undefined): number | null {
	if (radius === null || radius === 0) return null;
	if (typeof radius === "number") return Math.round((clamp(radius, 12, 48) / 100) * 300);
	return 118;
}

export function DefaultPlaceDetails({
	place,
	locale,
}: {
	place: Pick<CompetitorMapPlace, "number" | "name" | "details">;
	locale: Locale;
}) {
	const details = place.details;
	if (!details) return null;
	const formattedNum = formatNumber(place.number, locale);

	return (
		<>
			<div className="ts-competitor-map__detail-head">
				<div className="ts-competitor-map__detail-name">
					<span className="ts-competitor-map__pin-badge" aria-hidden="true">
						{formattedNum}
					</span>
					<span>{place.name}</span>
				</div>
				{details.badge ? <Badge>{details.badge}</Badge> : null}
			</div>
			{details.facts && details.facts.length > 0 ? (
				<dl className="ts-competitor-map__facts">
					{details.facts.map((fact) => (
						<div key={fact.label} className="ts-competitor-map__fact">
							<dt className="ts-competitor-map__fact-label">{fact.label}</dt>
							<dd className="ts-competitor-map__fact-value">{isolateCurrency(fact.value)}</dd>
						</div>
					))}
				</dl>
			) : null}
			{details.notes && details.notes.length > 0 ? (
				<dl className="ts-competitor-map__notes">
					{details.notes.map((note) => (
						<div key={note.label} className="ts-competitor-map__note" data-tone={note.tone ?? "default"}>
							<dt className="ts-competitor-map__note-label">{note.label}</dt>
							<dd className="ts-competitor-map__note-value">{isolateCurrency(note.value)}</dd>
						</div>
					))}
				</dl>
			) : null}
		</>
	);
}

export function CompetitorMap({
	places,
	spot,
	areaLabel,
	radius,
	label,
	locale = "en",
	selectedId,
	defaultSelectedId,
	onSelectedChange,
	renderDetails,
	className,
	...rest
}: CompetitorMapProps) {
	const sortedPlaces = useMemo(() => [...places].sort((a, b) => a.number - b.number), [places]);
	const placeIds = useMemo(() => sortedPlaces.map((place) => place.id), [sortedPlaces]);

	const resolvedDefaultId = defaultSelectedId !== undefined ? defaultSelectedId : (sortedPlaces[0]?.id ?? null);
	const [uncontrolledSelectedId, setUncontrolledSelectedId] = useState<string | null>(resolvedDefaultId);
	const activeSelectedId = selectedId !== undefined ? selectedId : uncontrolledSelectedId;

	const handleSelectedChange = (nextId: string | null) => {
		if (selectedId === undefined) setUncontrolledSelectedId(nextId);
		onSelectedChange?.(nextId);
	};

	const displayAreaLabel = resolveAreaLabel(areaLabel, radius, locale);
	const regionLabel = label ?? displayAreaLabel ?? (locale === "ar" ? "خريطة المنافسين" : "Competitor map");
	const svgRadius = resolveSvgRadius(radius);

	const spotX = clamp(spot.position.x, 0, 100);
	const spotY = clamp(spot.position.y, 0, 100);
	const svgSpotX = (spotX / 100) * 480;
	const svgSpotY = (spotY / 100) * 300;

	const selectedPlace = sortedPlaces.find((place) => place.id === activeSelectedId) ?? null;
	const detailsContent =
		renderDetails === null ? null : renderDetails && selectedPlace ? (
			renderDetails(selectedPlace)
		) : selectedPlace?.details ? (
			<DefaultPlaceDetails place={selectedPlace} locale={locale} />
		) : null;

	const rootClassName = ["ts-competitor-map", className].filter(Boolean).join(" ");

	return (
		<Parts.Root
			{...rest}
			label={regionLabel}
			selectedId={activeSelectedId}
			placeIds={placeIds}
			onSelectedChange={handleSelectedChange}
			className={rootClassName}
		>
			<Parts.Canvas className="ts-competitor-map__canvas">
				<svg className="ts-competitor-map__svg" viewBox="0 0 480 300" aria-hidden="true">
					<rect x="0" y="0" width="480" height="300" className="ts-competitor-map__bg" />
					<rect x="24" y="22" width="90" height="58" rx="8" className="ts-competitor-map__block" />
					<rect x="134" y="22" width="110" height="58" rx="8" className="ts-competitor-map__block" />
					<rect x="266" y="22" width="96" height="58" rx="8" className="ts-competitor-map__block" />
					<rect x="382" y="22" width="74" height="58" rx="8" className="ts-competitor-map__block" />
					<rect x="24" y="102" width="90" height="72" rx="8" className="ts-competitor-map__block" />
					<rect x="134" y="102" width="110" height="72" rx="8" className="ts-competitor-map__block" />
					<rect x="266" y="102" width="96" height="72" rx="8" className="ts-competitor-map__block" />
					<rect x="382" y="102" width="74" height="72" rx="8" className="ts-competitor-map__block" />
					<rect x="24" y="196" width="90" height="78" rx="8" className="ts-competitor-map__block" />
					<rect x="134" y="196" width="110" height="78" rx="8" className="ts-competitor-map__block" />
					<rect x="266" y="196" width="96" height="78" rx="8" className="ts-competitor-map__block" />
					<rect x="382" y="196" width="74" height="78" rx="8" className="ts-competitor-map__block" />
					<path
						d="M0 91 H480 M0 185 H480 M124 0 V300 M255 0 V300 M372 0 V300"
						className="ts-competitor-map__road"
						strokeWidth="10"
					/>
					{svgRadius !== null ? (
						<circle
							cx={svgSpotX}
							cy={svgSpotY}
							r={svgRadius}
							className="ts-competitor-map__radius"
							strokeWidth="1.5"
							strokeDasharray="5 5"
						/>
					) : null}
				</svg>

				{displayAreaLabel ? (
					<Parts.Caption className="ts-competitor-map__area-label">{displayAreaLabel}</Parts.Caption>
				) : null}

				<Parts.Spot
					className="ts-competitor-map__spot"
					style={
						{
							"--ts-pin-x": `${spotX}%`,
							"--ts-pin-y": `${spotY}%`,
						} as CSSProperties
					}
				>
					{spot.label}
				</Parts.Spot>

				{sortedPlaces.map((place) => {
					const formattedNum = formatNumber(place.number, locale);
					const pinLabel = locale === "ar" ? `${formattedNum}، ${place.name}` : `${formattedNum}, ${place.name}`;
					const isSelected = activeSelectedId === place.id;
					return (
						<Parts.Pin
							key={place.id}
							value={place.id}
							label={pinLabel}
							selected={isSelected}
							dimmed={Boolean(place.dimmed)}
							className="ts-competitor-map__pin"
							style={
								{
									"--ts-pin-x": `${clamp(place.position.x, 0, 100)}%`,
									"--ts-pin-y": `${clamp(place.position.y, 0, 100)}%`,
								} as CSSProperties
							}
						>
							{formattedNum}
						</Parts.Pin>
					);
				})}
			</Parts.Canvas>

			{detailsContent ? (
				<Parts.Details className="ts-competitor-map__details">{detailsContent}</Parts.Details>
			) : null}
		</Parts.Root>
	);
}
