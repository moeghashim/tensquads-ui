import { describe, expect, it } from "vitest";
import { findAreaGap } from "./gap.js";
import { bearing, destination, distanceKm } from "./geo.js";

const spot = { lat: 24.6935, lng: 46.685 };
const at = (degrees: number, km = 1) => destination(spot, degrees, km);
const sample = [300, 12, 238, 338, 278, 196].map((degrees, index) =>
	at(degrees, [0.4, 0.7, 1.1, 1.3, 1.6, 1.75][index]),
);

describe("findAreaGap", () => {
	it("finds the empty side of the sample", () => {
		const gap = findAreaGap({ spot, places: sample, radiusKm: 2 });
		expect(gap?.direction).toBe("east");
		for (const point of gap!.shape) {
			expect(distanceKm(spot, point)).toBeLessThanOrEqual(2);
			expect(bearing(spot, point)).toBeGreaterThan(12);
			expect(bearing(spot, point)).toBeLessThan(196);
		}
	});

	it("returns null with no places", () => {
		expect(findAreaGap({ spot, places: [], radiusKm: 2 })).toBeNull();
	});

	it("points away from one place", () => {
		expect(findAreaGap({ spot, places: [at(0)] })?.direction).toBe("south");
		expect(findAreaGap({ spot, places: [at(225)] })?.direction).toBe("northeast");
	});

	it("returns null with places on all sides", () => {
		expect(findAreaGap({ spot, places: [0, 80, 160, 240, 300].map((degrees) => at(degrees)) })).toBeNull();
		expect(findAreaGap({ spot, places: [0, 89, 178, 267].map((degrees) => at(degrees)) })?.direction).toBe(
			"northwest",
		);
	});

	it("takes the first of two equal gaps clockwise from north", () => {
		const places = [at(0), at(180)];
		expect(findAreaGap({ spot, places })?.direction).toBe("east");
		expect(findAreaGap({ spot, places: [...places].reverse() })?.direction).toBe("east");
	});

	it("does not count places outside the radius", () => {
		const places = [at(0, 1), at(90, 3), at(180, 1), at(270, 1)];
		expect(findAreaGap({ spot, places, radiusKm: 2 })?.direction).toBe("east");
		expect(findAreaGap({ spot, places, radiusKm: 4 })?.direction).toBe("northeast");
		expect(findAreaGap({ spot, places: [at(0, 3)], radiusKm: 2 })).toBeNull();
	});

	it("does not count places on the spot or invalid places", () => {
		expect(findAreaGap({ spot, places: [spot] })).toBeNull();
		expect(findAreaGap({ spot, places: [spot, at(90), { lat: Number.NaN, lng: 0 }] })?.direction).toBe("west");
		expect(findAreaGap({ spot: { lat: 95, lng: 0 }, places: [at(90)] })).toBeNull();
	});
});
