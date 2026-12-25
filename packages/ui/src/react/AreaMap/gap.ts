import { bearing, destination, distanceKm, isPoint } from "./geo.js";
import type { AreaMapDirection, AreaMapGap, AreaMapPoint } from "./types.js";

const DIRECTIONS: readonly AreaMapDirection[] = [
	"north",
	"northeast",
	"east",
	"southeast",
	"south",
	"southwest",
	"west",
	"northwest",
];
const MIN_WIDTH = 90;
const EPSILON = 1e-6;
/** Arc steps of the shape. An even number, so that the middle of each arc is a point. */
const STEPS = 24;
/** A place closer than this to the spot has no direction. */
const ON_SPOT_KM = 0.001;

export interface FindAreaGapOptions {
	spot: AreaMapPoint;
	places: readonly AreaMapPoint[];
	radiusKm?: number | null;
}

/**
 * The largest sector around the spot with no place in it. With a radius, only the places inside it count.
 * Returns null when no place counts, or when no sector is 90 degrees wide.
 */
export function findAreaGap({ spot, places, radiusKm }: FindAreaGapOptions): AreaMapGap | null {
	if (!isPoint(spot)) return null;
	const radius = typeof radiusKm === "number" && Number.isFinite(radiusKm) && radiusKm > 0 ? radiusKm : null;
	const counted = places
		.filter(isPoint)
		.map((place) => ({ km: distanceKm(spot, place), degrees: bearing(spot, place) }))
		.filter(({ km }) => km > ON_SPOT_KM && (radius === null || km <= radius));
	if (counted.length === 0) return null;
	const sorted = counted.map(({ degrees }) => degrees).sort((a, b) => a - b);

	let best: { start: number; width: number; middle: number } | null = null;
	for (let index = 0; index < sorted.length; index += 1) {
		const start = sorted[index]!;
		const width = index + 1 < sorted.length ? sorted[index + 1]! - start : sorted[0]! + 360 - start;
		const middle = (start + width / 2) % 360;
		// Of two equal gaps, the first clockwise from north wins.
		if (!best || width > best.width + EPSILON || (Math.abs(width - best.width) <= EPSILON && middle < best.middle)) {
			best = { start, width, middle };
		}
	}
	if (!best || best.width < MIN_WIDTH - EPSILON) return null;

	const reach = radius ?? Math.max(...counted.map(({ km }) => km));
	const margin = Math.min(40, best.width * 0.2);
	const from = best.start + margin;
	const sweep = best.width - 2 * margin;
	const arc = (km: number) =>
		Array.from({ length: STEPS + 1 }, (_, step) => destination(spot, (from + (sweep * step) / STEPS) % 360, km));
	return {
		direction: DIRECTIONS[Math.round(best.middle / 45) % 8]!,
		shape: [...arc(reach * 0.94), ...arc(reach * 0.25).reverse()],
	};
}
