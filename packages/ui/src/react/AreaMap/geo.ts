import type { AreaMapPoint } from "./types.js";

const EARTH_KM = 6371.0088;
const RADIANS = Math.PI / 180;
/** Web Mercator has no picture of the poles. */
export const MAX_LATITUDE = 85.0511;

export function isPoint(point: AreaMapPoint | null | undefined): point is AreaMapPoint {
	if (!point) return false;
	const { lat, lng } = point;
	return Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= MAX_LATITUDE && Math.abs(lng) <= 180;
}

export function distanceKm(from: AreaMapPoint, to: AreaMapPoint): number {
	const a =
		Math.sin(((to.lat - from.lat) * RADIANS) / 2) ** 2 +
		Math.cos(from.lat * RADIANS) * Math.cos(to.lat * RADIANS) * Math.sin(((to.lng - from.lng) * RADIANS) / 2) ** 2;
	return 2 * EARTH_KM * Math.asin(Math.min(1, Math.sqrt(a)));
}

/** Degrees clockwise from north, 0 to 360. */
export function bearing(from: AreaMapPoint, to: AreaMapPoint): number {
	const lat1 = from.lat * RADIANS;
	const lat2 = to.lat * RADIANS;
	const dLng = (to.lng - from.lng) * RADIANS;
	const y = Math.sin(dLng) * Math.cos(lat2);
	const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLng);
	return (Math.atan2(y, x) / RADIANS + 360) % 360;
}

export function destination(from: AreaMapPoint, degrees: number, km: number): AreaMapPoint {
	const angle = km / EARTH_KM;
	const course = degrees * RADIANS;
	const lat1 = from.lat * RADIANS;
	const lat2 = Math.asin(Math.sin(lat1) * Math.cos(angle) + Math.cos(lat1) * Math.sin(angle) * Math.cos(course));
	const lng2 =
		from.lng * RADIANS +
		Math.atan2(
			Math.sin(course) * Math.sin(angle) * Math.cos(lat1),
			Math.cos(angle) - Math.sin(lat1) * Math.sin(lat2),
		);
	return { lat: lat2 / RADIANS, lng: ((lng2 / RADIANS + 540) % 360) - 180 };
}
