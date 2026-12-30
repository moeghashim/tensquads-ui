// The camera of the map: Web Mercator with no rotation and no pitch. One world is 1 unit wide.
import { destination, isPoint } from "./geo.js";
import type { AreaMapPoint } from "./types.js";

const EARTH_CIRCUMFERENCE_KM = 40030;
/** A lone point still gets a neighborhood around it. */
const MIN_SPAN_KM = 0.5;
export const RING_STEPS = 96;

export interface Fit {
	/** The point that world positions are measured from, so that the 180 degree line does not split a map. */
	origin: AreaMapPoint;
	x: number;
	y: number;
	spanX: number;
	aspect: number;
	/** There was no point to fit. */
	empty: boolean;
}

/** Room around the fitted area, in pixels: the status pill above, the credit and the spot label below. */
export interface Padding {
	x: number;
	top: number;
	bottom: number;
}

/** The camera as one scale and one translate from the fitted view. */
export interface View {
	k: number;
	x: number;
	y: number;
}

export interface Framing {
	fit: Fit;
	padding: Padding;
}

export interface Size {
	width: number;
	height: number;
}

/** The pixels that the fitted width takes. */
export function fitWidth({ fit, padding }: Framing, { width, height }: Size): number {
	return Math.max(1, Math.min(width - 2 * padding.x, (height - padding.top - padding.bottom) * fit.aspect));
}

// Math differs in the last digits between a server and a browser, and server HTML must match.
const stable = (value: number) => Math.round(value * 1e7) / 1e7;

const mercatorY = (lat: number) => -Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) / (2 * Math.PI);

function world(origin: AreaMapPoint, point: AreaMapPoint): [number, number] {
	const dLng = ((point.lng - origin.lng + 540) % 360) - 180;
	return [dLng / 360, mercatorY(point.lat) - mercatorY(origin.lat)];
}

export function ringPoints(spot: AreaMapPoint, km: number): AreaMapPoint[] {
	return Array.from({ length: RING_STEPS + 1 }, (_, step) => destination(spot, (step * 360) / RING_STEPS, km));
}

/** The camera that shows the ring, or without a ring the spot and the places. */
export function fitPoints(points: readonly AreaMapPoint[], minSpanKm = MIN_SPAN_KM): Fit {
	const usable = points.filter(isPoint);
	const origin = usable[0] ?? { lat: 0, lng: 0 };
	const positions = usable.length > 0 ? usable.map((point) => world(origin, point)) : [[0, 0] as [number, number]];
	const xs = positions.map(([x]) => x);
	const ys = positions.map(([, y]) => y);
	const minSpan = minSpanKm / (EARTH_CIRCUMFERENCE_KM * Math.max(0.05, Math.cos((origin.lat * Math.PI) / 180)));
	const spanX = Math.max(Math.max(...xs) - Math.min(...xs), minSpan);
	const spanY = Math.max(Math.max(...ys) - Math.min(...ys), minSpan * 0.6);
	return {
		origin,
		x: (Math.max(...xs) + Math.min(...xs)) / 2,
		y: (Math.max(...ys) + Math.min(...ys)) / 2,
		spanX,
		aspect: stable(spanX / spanY),
		empty: usable.length === 0,
	};
}

/** A position as a fraction of the fitted width, from the middle of the fit. */
export function place(fit: Fit, point: AreaMapPoint): [number, number] {
	const [x, y] = world(fit.origin, point);
	return [stable((x - fit.x) / fit.spanX), stable((y - fit.y) / fit.spanX)];
}

/** The view of a new fit that shows each ground point at the pixel where the old fit and view show it. */
export function carryView(view: View, from: Framing, to: Framing, size: Size): View {
	const pixels = (view.k * fitWidth(from, size)) / from.fit.spanX;
	const middle = ({ fit }: Framing) => ({
		x: fit.origin.lng / 360 + fit.x,
		y: mercatorY(fit.origin.lat) + fit.y,
	});
	const [before, after] = [middle(from), middle(to)];
	// The short way around the earth.
	const east = after.x - before.x - Math.round(after.x - before.x);
	const offset = ({ padding }: Framing) => (padding.top - padding.bottom) / 2;
	return {
		k: (pixels * to.fit.spanX) / fitWidth(to, size),
		x: view.x + pixels * east,
		y: view.y + offset(from) - offset(to) + pixels * (after.y - before.y),
	};
}

/** The position of a world point, as the latitude and longitude that MapLibre reads. */
export function unproject(fit: Fit, x: number, y: number): [number, number] {
	const lat = (Math.atan(Math.exp(-(y + mercatorY(fit.origin.lat)) * 2 * Math.PI)) * 360) / Math.PI - 90;
	return [fit.origin.lng + x * 360, lat];
}
