import { findAreaGap } from "@tensquads/ui/react";
import { describe, expect, test } from "vitest";
import { chatMapPlaces, chatMapSpot } from "./chat-map";
import ar from "./fixtures/chat-demo.fixture.ar.txt?raw";
import en from "./fixtures/chat-demo.fixture.en.txt?raw";

const SIDES = { en: { east: "east side" }, ar: { east: "الجهة الشرقية" } } as const;

describe.each([
	["en", en],
	["ar", ar],
] as const)("the chat map in %s", (locale, fixture) => {
	test("names the side of the gap that findAreaGap gives", () => {
		const gap = findAreaGap({ spot: chatMapSpot(locale), places: chatMapPlaces(locale), radiusKm: 2 });
		expect(gap?.direction).toBe("east");
		expect(JSON.parse(fixture).maps.gap.reply).toContain(SIDES[locale].east);
	});

	test("names only places that the chat gives to the map", () => {
		const ids = new Set(chatMapPlaces(locale).map((place) => place.id));
		const named = [...JSON.parse(fixture).maps.late.reply.matchAll(/\[([^\]]+)\]/g)].flatMap(([, list]) =>
			JSON.parse(`[${list}]`),
		);
		expect(named).toHaveLength(4);
		for (const id of named) expect(ids).toContain(id);
	});
});
