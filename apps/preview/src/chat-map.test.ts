import { findAreaGap } from "@tensquads/ui/react";
import type { ChatTurn } from "@tensquads/ui/schemas";
import { describe, expect, test } from "vitest";
import { sampleMapPlaces, sampleMapSpot } from "./area-map-samples";
import { mapSuggestions } from "./chat-map";
import ar from "./fixtures/chat-demo.fixture.ar.txt?raw";
import en from "./fixtures/chat-demo.fixture.en.txt?raw";

const SIDES = { en: { east: "east side" }, ar: { east: "الجهة الشرقية" } } as const;

describe.each([
	["en", en],
	["ar", ar],
] as const)("the chat map in %s", (locale, fixture) => {
	test("keeps the previous chips when stopped before or during a map reply", () => {
		const { maps } = JSON.parse(fixture);
		const { competitors, late, gap } = maps;
		const turns: ChatTurn[] = [];
		const chips = () => mapSuggestions(turns, maps, ["Other"]);
		expect(chips()).toEqual(["Other", competitors.ask]);
		for (const [script, expected] of [
			[competitors, [late.ask, gap.ask]],
			[late, [competitors.ask, gap.ask]],
			[gap, [competitors.ask, late.ask]],
		] as const) {
			const previous = chips();
			turns.push({ role: "user", content: script.ask });
			expect(chips()).toEqual(previous);
			turns.push({ role: "assistant", content: script.reply.split("\n\n")[0] });
			expect(chips()).toEqual(previous);
			turns.push({ role: "user", content: script.ask }, { role: "assistant", content: script.reply });
			expect(chips()).toEqual(expected);
		}
	});

	test("names the side of the gap that findAreaGap gives", () => {
		const gap = findAreaGap({ spot: sampleMapSpot(locale), places: sampleMapPlaces(locale), radiusKm: 2 });
		expect(gap?.direction).toBe("east");
		expect(JSON.parse(fixture).maps.gap.reply).toContain(SIDES[locale].east);
	});

	test("names only places that the chat gives to the map", () => {
		const ids = new Set(sampleMapPlaces(locale).map((place) => place.id));
		const named = [...JSON.parse(fixture).maps.late.reply.matchAll(/\[([^\]]+)\]/g)].flatMap(([, list]) =>
			JSON.parse(`[${list}]`),
		);
		expect(named).toHaveLength(4);
		for (const id of named) expect(ids).toContain(id);
	});
});
