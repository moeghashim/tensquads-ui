import { findAreaGap } from "@tensquads/ui/react";
import { describe, expect, test } from "vitest";
import { getDefaultAppliedGapIds, getPathDataset } from "./data/onboarding-data.js";
import {
	classifyBusinessIdea,
	filterCompetitors,
	resolveSelectedCompetitorId,
	resolveWebsiteSections,
} from "./onboarding-logic.js";

describe("classifyBusinessIdea", () => {
	test("maps English burger, café, and Mexican inputs", () => {
		expect(classifyBusinessIdea("Late-night smash burgers")).toBe("burgers");
		expect(classifyBusinessIdea("A small burger joint with fries")).toBe("burgers");
		expect(classifyBusinessIdea("Specialty coffee & matcha café")).toBe("cafe");
		expect(classifyBusinessIdea("Morning espresso and karak tea bar")).toBe("cafe");
		expect(classifyBusinessIdea("Modern Mexican cantina")).toBe("cantina");
		expect(classifyBusinessIdea("Birria tacos and mole kitchen")).toBe("cantina");
	});

	test("maps Arabic burger, café, and Mexican inputs", () => {
		expect(classifyBusinessIdea("برجر سماش لآخر الليل")).toBe("burgers");
		expect(classifyBusinessIdea("مطعم برغر سريع")).toBe("burgers");
		expect(classifyBusinessIdea("مقهى قهوة مختصة وماتشا")).toBe("cafe");
		expect(classifyBusinessIdea("كافيه كرك وشاي صباحي")).toBe("cafe");
		expect(classifyBusinessIdea("مطعم مكسيكي حديث")).toBe("cantina");
		expect(classifyBusinessIdea("تاكو بيريا ومولي")).toBe("cantina");
	});

	test("returns null for unmapped or empty inputs to trigger honest fallback", () => {
		expect(classifyBusinessIdea("Syrian restaurant")).toBeNull();
		expect(classifyBusinessIdea("مطعم سوري")).toBeNull();
		expect(classifyBusinessIdea("Artisan flower shop")).toBeNull();
		expect(classifyBusinessIdea("   ")).toBeNull();
	});
});

describe("filterCompetitors and selection sync", () => {
	const burgers = getPathDataset("burgers").competitors;

	test("filters by price level and openNow together", () => {
		expect(filterCompetitors(burgers, { priceLevel: "all", openNow: false })).toHaveLength(6);
		expect(filterCompetitors(burgers, { priceLevel: "mid", openNow: false }).map((c) => c.id)).toEqual([
			"griddle",
			"olaya-smash",
			"cedar-patty",
		]);
		expect(filterCompetitors(burgers, { priceLevel: "premium", openNow: true })).toHaveLength(0);
		expect(filterCompetitors(burgers, { priceLevel: "budget", openNow: true }).map((c) => c.id)).toEqual([
			"stack-bun",
		]);
	});

	test("keeps valid selection or falls back to first visible competitor", () => {
		const mid = filterCompetitors(burgers, { priceLevel: "mid", openNow: false });
		expect(resolveSelectedCompetitorId(mid, "olaya-smash")).toBe("olaya-smash");
		expect(resolveSelectedCompetitorId(mid, "copper-grill")).toBe("griddle");
		expect(resolveSelectedCompetitorId([], "griddle")).toBeNull();
	});
});

describe("resolveWebsiteSections gap-card mapping", () => {
	test("carries applied gap cards into website sections in en and ar", () => {
		const defaults = getDefaultAppliedGapIds("burgers");
		expect(defaults).toEqual(["gap-late", "gap-price"]);

		const baseSections = resolveWebsiteSections("burgers", "en", defaults);
		const storyBefore = baseSections.find((s) => s.id === "story");
		expect(storyBefore?.appliedInsights).toHaveLength(0);
		expect(storyBefore?.tag).toBe("Fixes soggy-bun complaints");

		const withSpeed = resolveWebsiteSections("burgers", "en", [...defaults, "gap-speed"]);
		const storyAfter = withSpeed.find((s) => s.id === "story");
		expect(storyAfter?.appliedInsights).toHaveLength(1);
		expect(storyAfter?.tag).toBe("18-minute prep & vented packaging");
		expect(storyAfter?.appliedInsights[0]?.highlight).toContain("18-minute prep promise");
		expect(storyAfter?.why).toContain("148 reviews");

		const arSections = resolveWebsiteSections("burgers", "ar", [...defaults, "gap-speed"]);
		const arStory = arSections.find((s) => s.id === "story");
		expect(arStory?.tag).toBe("تحضير خلال ١٨ دقيقة وتغليف مهوّى");
		expect(arStory?.appliedInsights[0]?.highlight).toContain("١٨ دقيقة");
	});
});

/** Great-circle distance in metres. */
function metres(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
	const rad = Math.PI / 180;
	const h =
		Math.sin(((b.lat - a.lat) * rad) / 2) ** 2 +
		Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(((b.lng - a.lng) * rad) / 2) ** 2;
	return 2 * 6_371_008.8 * Math.asin(Math.sqrt(h));
}

describe.each(["burgers", "cafe", "cantina"] as const)("the %s places", (path) => {
	const dataset = getPathDataset(path);

	test("are as far from the spot on the map as in the data", () => {
		for (const competitor of dataset.competitors) {
			expect(Math.abs(metres(dataset.spot, competitor) - competitor.distanceKm * 1000), competitor.id).toBeLessThan(50);
			expect(competitor.distanceKm, competitor.id).toBeLessThanOrEqual(dataset.radiusKm);
		}
	});

	test("have no text that claims a side the data does not show", () => {
		const direction = findAreaGap({
			spot: dataset.spot,
			places: dataset.competitors,
			radiusKm: dataset.radiusKm,
		})?.direction;
		expect(direction ?? null).toBe({ burgers: "east", cafe: "southwest", cantina: null }[path]);
		const text = JSON.stringify([dataset.copy, dataset.gaps, dataset.websiteSections]);
		expect(text).not.toMatch(/(north|south|east|west)(ern)? side|to the (north|south|east|west)\b/i);
		expect(text).not.toMatch(/الجهة (الشمالية|الجنوبية|الشرقية|الغربية)/);
	});
});
