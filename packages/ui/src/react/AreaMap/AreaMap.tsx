"use client";

import { createParts } from "@ui-sdk/react/primitive";
import {
	type CSSProperties,
	type HTMLAttributes,
	type ReactNode,
	useContext,
	useEffect,
	useEffectEvent,
	useLayoutEffect,
	useMemo,
	useRef,
	useState,
} from "react";
import { Icon } from "../../icons/Icon.js";
import type { Locale } from "../../schemas/index.js";
import { Button } from "../Button/Button.js";
import { DefaultPlaceDetails, definePinMapPrimitive } from "../CompetitorMap/CompetitorMap.js";
import { type Padding, reducedMotion, type StreetsMap, useCamera } from "./camera.js";
import { SourceContext } from "./context.js";
import { isPoint } from "./geo.js";
import { useGestures } from "./gestures.js";
import { fitPoints, place, ringPoints } from "./project.js";
import { useStreets } from "./streets.js";
import type { KeepClear } from "./style.js";
import type { AreaMapGap, AreaMapPlace, AreaMapSource, AreaMapSpot } from "./types.js";

export interface AreaMapProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
	spot: AreaMapSpot;
	places: readonly AreaMapPlace[];
	radiusKm?: number | null;
	highlightIds?: readonly string[] | null;
	gap?: AreaMapGap | null;
	selectedId?: string | null;
	defaultSelectedId?: string | null;
	onSelectedChange?: (id: string | null) => void;
	renderDetails?: ((place: AreaMapPlace) => ReactNode) | null;
	status?: ReactNode;
	label?: string;
	locale?: Locale;
	/** `null` draws the plain ground and asks no service. */
	source?: AreaMapSource | null;
}

const TEXT = {
	en: {
		region: "Map of places near your spot",
		gap: "Gap",
		zoomIn: "Zoom in",
		zoomOut: "Zoom out",
		home: "Back to the start",
		hint: "Use two fingers to move the map",
		dimmed: "dimmed",
		separator: ", ",
	},
	ar: {
		region: "خريطة الأماكن القريبة من موقعك",
		gap: "فجوة",
		zoomIn: "تكبير",
		zoomOut: "تصغير",
		home: "العودة إلى البداية",
		hint: "استخدم إصبعين لتحريك الخريطة",
		dimmed: "باهت",
		separator: "، ",
	},
} satisfies Record<Locale, Record<string, string>>;

const RING_PADDING: Padding = { x: 16, top: 40, bottom: 20 };
const PLACES_PADDING: Padding = { x: 32, top: 56, bottom: 56 };
const FLY_MS = 1800;
/** Streets that take longer than this do not hold the pins back. */
const INTRO_WAIT_MS = 2500;
/** The first places land one after the other, after the ring. */
const LAND_AFTER_MS = 900;
const LAND_STEP_MS = 220;

const Parts = createParts(definePinMapPrimitive("area-map"), {
	root: "div",
	canvas: "div",
	spot: "span",
	caption: "span",
	pin: "button",
	details: "div",
});

const position = ([fx, fy]: [number, number]) => ({ "--ts-map-fx": fx, "--ts-map-fy": fy }) as CSSProperties;

/** True from when the map comes near the viewport. */
function useNear(node: { current: HTMLElement | null }): boolean {
	const [near, setNear] = useState(false);
	useEffect(() => {
		const element = node.current;
		if (!element) return;
		if (typeof IntersectionObserver === "undefined") {
			setNear(true);
			return;
		}
		const observer = new IntersectionObserver(
			(entries) => {
				if (entries.some((entry) => entry.isIntersecting)) {
					setNear(true);
					observer.disconnect();
				}
			},
			{ rootMargin: "200px" },
		);
		observer.observe(element);
		return () => observer.disconnect();
	}, [node]);
	return near;
}

export function AreaMap({
	spot,
	places,
	radiusKm,
	highlightIds,
	gap,
	selectedId,
	defaultSelectedId = null,
	onSelectedChange,
	renderDetails,
	status,
	label,
	locale = "en",
	source,
	className,
	...rest
}: AreaMapProps) {
	const text = TEXT[locale];
	const provided = useContext(SourceContext);
	const streetsSource = source === undefined ? provided : source;
	const numbers = useMemo(() => new Intl.NumberFormat(locale === "ar" ? "ar-EG-u-nu-arab" : "en-US"), [locale]);

	const sorted = useMemo(() => places.filter(isPoint).sort((a, b) => a.number - b.number), [places]);
	const placeIds = useMemo(() => sorted.map((item) => item.id), [sorted]);
	const center = isPoint(spot) ? spot : null;
	const radius = typeof radiusKm === "number" && Number.isFinite(radiusKm) && radiusKm > 0 ? radiusKm : null;

	const { lat, lng } = spot;
	const ring = useMemo(
		() => (radius !== null && isPoint({ lat, lng }) ? ringPoints({ lat, lng }, radius) : null),
		[lat, lng, radius],
	);
	const gapShape = center && gap && gap.shape.length > 2 && gap.shape.every(isPoint) ? gap.shape : null;
	const fit = useMemo(
		// A small search ring already frames the pins. Keep a 50 m floor for the street camera.
		() => (ring ? fitPoints(ring, 0.05) : fitPoints(center ? [center, ...sorted, ...(gapShape ?? [])] : sorted)),
		[ring, center, sorted, gapShape],
	);
	const padding = ring ? RING_PADDING : PLACES_PADDING;

	const [uncontrolled, setUncontrolled] = useState<string | null>(defaultSelectedId);
	const activeId = selectedId !== undefined ? selectedId : uncontrolled;
	const select = (next: string | null) => {
		if (selectedId === undefined) setUncontrolled(next);
		onSelectedChange?.(next);
	};

	const stage = useRef<HTMLDivElement>(null);
	const shapes = useRef<SVGGElement>(null);
	const host = useRef<HTMLDivElement>(null);
	const map = useRef<StreetsMap | null>(null);
	const camera = useCamera({ fit, padding, stage, shapes, streets: map });
	const keepClear: KeepClear[] = [
		...(center ? [{ point: { lat: center.lat, lng: center.lng }, kind: "spot" as const }] : []),
		...sorted.map((item) => ({ point: { lat: item.lat, lng: item.lng }, kind: "pin" as const })),
	];
	const near = useNear(stage);
	const streets = useStreets({
		host,
		map,
		camera,
		near,
		source: fit.empty ? null : streetsSource,
		locale,
		keepClear,
	});
	const positionCamera = useEffectEvent((transition: "play" | "plain" | "ready") => {
		const id = stage.current?.querySelector<HTMLElement>(".ts-area-map__pin:focus")?.dataset.placeId;
		const focused = sorted.find((item) => item.id === id);
		if (transition === "play" && !focused) return camera.fly(FLY_MS);
		if (transition !== "ready") camera.home();
		if (focused) camera.reveal(place(fit, focused));
	});
	useLayoutEffect(() => {
		if (streets !== "loading") positionCamera(streets);
	}, [streets]);
	const hint = useGestures(stage, camera, streets === "ready");

	// The server HTML and reduced motion show the end state. Otherwise the parts wait for the streets and then land.
	const [motion, setMotion] = useState<"wait" | "play" | undefined>(undefined);
	// The places that are there when the motion starts land one after the other. A later place lands at once.
	const [landing, setLanding] = useState<readonly (string | null)[]>([]);
	const removed = (id: string | null) => id !== null && !placeIds.includes(id);
	if (landing.some(removed)) setLanding(landing.map((id) => (removed(id) ? null : id)));
	const latestIds = useRef(placeIds);
	latestIds.current = placeIds;
	useLayoutEffect(() => {
		if (!reducedMotion()) setMotion("wait");
	}, []);
	useEffect(() => {
		if (motion !== "wait" || !near) return;
		const play = () => {
			setLanding(latestIds.current);
			setMotion("play");
		};
		if (streets === "loading") {
			const timer = setTimeout(play, INTRO_WAIT_MS);
			return () => clearTimeout(timer);
		}
		play();
	}, [motion, near, streets]);
	useLayoutEffect(() => {
		if (motion === "play") positionCamera("play");
	}, [motion]);

	const selected = sorted.find((item) => item.id === activeId) ?? null;
	const details =
		renderDetails === null ? null : renderDetails && selected ? (
			renderDetails(selected)
		) : selected?.details ? (
			<DefaultPlaceDetails place={selected} locale={locale} />
		) : null;

	const spotAt = center ? place(fit, center) : null;
	const path = (points: readonly { lat: number; lng: number }[]) =>
		`M${points.map((point) => place(fit, point).join(" ")).join("L")}Z`;
	// The label sits between the middle of the outer arc and the middle of the inner arc.
	const gapAt = gapShape
		? (() => {
				const quarter = Math.floor((gapShape.length - 2) / 4);
				const [ax, ay] = place(fit, gapShape[quarter]!);
				const [bx, by] = place(fit, gapShape[gapShape.length - 1 - quarter]!);
				return [(ax + bx) / 2, (ay + by) / 2] as [number, number];
			})()
		: null;

	return (
		<Parts.Root
			{...rest}
			label={label ?? text.region}
			selectedId={activeId}
			placeIds={placeIds}
			onSelectedChange={select}
			className={["ts-area-map", className].filter(Boolean).join(" ")}
			data-streets={streets}
			data-motion={motion}
		>
			<Parts.Canvas
				ref={stage}
				className="ts-area-map__stage"
				style={
					{
						"--ts-map-aspect": fit.aspect,
						"--ts-map-pad-x": `${padding.x}px`,
						"--ts-map-pad-top": `${padding.top}px`,
						"--ts-map-pad-bottom": `${padding.bottom}px`,
					} as CSSProperties
				}
			>
				<div ref={host} className="ts-area-map__streets" dir="ltr" aria-hidden="true" />
				<svg
					className="ts-area-map__shapes"
					viewBox={`-0.5 ${-0.5 / fit.aspect} 1 ${1 / fit.aspect}`}
					aria-hidden="true"
				>
					<g ref={shapes}>
						{gapShape ? <path className="ts-area-map__gap" d={path(gapShape)} /> : null}
						{ring ? <path className="ts-area-map__ring" d={path(ring)} /> : null}
					</g>
				</svg>
				<div className="ts-area-map__overlay">
					{gapAt ? (
						<span className="ts-area-map__gap-label" data-slot="area-map-gap" style={position(gapAt)}>
							{text.gap}
						</span>
					) : null}
					{spotAt ? (
						<>
							<span className="ts-area-map__dot" aria-hidden="true" style={position(spotAt)} />
							<Parts.Spot className="ts-area-map__spot" style={position(spotAt)}>
								{spot.label}
							</Parts.Spot>
						</>
					) : null}
					{sorted.map((item) => {
						const number = numbers.format(item.number);
						const isSelected = activeId === item.id;
						const dimmed = Boolean(item.dimmed) || Boolean(highlightIds && !highlightIds.includes(item.id));
						const at = place(fit, item);
						const first = landing.indexOf(item.id);
						return (
							<Parts.Pin
								key={item.id}
								value={item.id}
								data-place-id={item.id}
								label={[number, item.name, ...(dimmed ? [text.dimmed] : [])].join(text.separator)}
								selected={isSelected}
								dimmed={dimmed}
								className="ts-area-map__pin"
								style={
									{
										...position(at),
										"--ts-map-delay": `${first < 0 ? 0 : LAND_AFTER_MS + first * LAND_STEP_MS}ms`,
									} as CSSProperties
								}
								onFocus={() => camera.reveal(at)}
							>
								{number}
							</Parts.Pin>
						);
					})}
				</div>
				<div className="ts-area-map__status" role="status">
					{status}
				</div>
				{streets === "ready" ? (
					<div className="ts-area-map__zoom">
						<Button
							variant="ghost"
							size="sm"
							iconOnly
							aria-label={text.zoomIn}
							onClick={() => camera.zoom(2, { duration: 300 })}
						>
							<Icon name="plus" />
						</Button>
						<Button
							variant="ghost"
							size="sm"
							iconOnly
							aria-label={text.zoomOut}
							onClick={() => camera.zoom(0.5, { duration: 300 })}
						>
							<span aria-hidden="true">−</span>
						</Button>
						<Button variant="ghost" size="sm" iconOnly aria-label={text.home} onClick={() => camera.home(400)}>
							<Icon name="undo" />
						</Button>
					</div>
				) : null}
				<div className="ts-area-map__foot">
					<p className="ts-area-map__hint" aria-hidden="true" data-show={hint ? "" : undefined}>
						{text.hint}
					</p>
					{streetsSource ? (
						<div className="ts-area-map__credit" dir="ltr">
							{streetsSource.attribution}
						</div>
					) : null}
				</div>
			</Parts.Canvas>

			{details ? (
				<Parts.Details key={selected?.id} className="ts-area-map__details">
					{details}
				</Parts.Details>
			) : null}
		</Parts.Root>
	);
}
