import { describe, expect, it } from "vitest";
import { getDynamicItemPhoto, getInitialOrderSeeds, getMenu, makePhoto, MENU_PHOTOS } from "../data/menus.js";
import {
	addOrderItem,
	buildInitialOrder,
	calculateOrderTotals,
	calculateUnitPrice,
	filterItemsByCategory,
	formatNumber,
	formatSar,
	getExclusionReasons,
	summarizeCustomisation,
	updateOrderQuantity,
	VAT_RATE,
} from "./menu-logic.js";

describe("menu-logic", () => {
	it.each([
		["/small.webp", "/large.webp"],
		[{ src: "/small.webp" }, { src: "/large.webp" }],
		["/small.webp", { src: "/large.webp" }],
		[{ src: "/small.webp" }, "/large.webp"],
	])("normalizes menu photo imports to native image URLs (%j, %j)", (small, large) => {
		expect(makePhoto(small, large)).toEqual({
			src320: "/small.webp",
			src640: "/large.webp",
			width: 640,
			height: 640,
		});
	});

	it("computes Burgers initial order totals with 15% VAT", () => {
		const menu = getMenu("burgers", "en");
		const order = buildInitialOrder(menu, getInitialOrderSeeds("burgers"));
		const totals = calculateOrderTotals(order);

		expect(VAT_RATE).toBe(0.15);
		expect(totals.itemCount).toBe(4);
		expect(totals.subtotal).toBe(99);
		expect(totals.vat).toBe(14.85);
		expect(totals.total).toBe(113.85);
	});

	it("calculates Burgers unit prices relative to item defaults", () => {
		const menu = getMenu("burgers", "en");
		const classic = menu.items.find((i) => i.id === "classic_smash")!;
		const truffle = menu.items.find((i) => i.id === "truffle_swiss")!;
		const smoky = menu.items.find((i) => i.id === "smoky_bbq")!;

		// Defaults equal base price
		expect(calculateUnitPrice(menu, classic, classic.defaults)).toBe(34);
		expect(calculateUnitPrice(menu, truffle, truffle.defaults)).toBe(42);
		expect(calculateUnitPrice(menu, smoky, smoky.defaults)).toBe(44);

		// Classic Smash: single (-4), triple (+8), plus bacon (+6) and mushrooms (+4)
		expect(
			calculateUnitPrice(menu, classic, {
				options: { ...classic.defaults.options, patties: "single" },
				toggles: classic.defaults.toggles,
			}),
		).toBe(30);
		expect(
			calculateUnitPrice(menu, classic, {
				options: { ...classic.defaults.options, patties: "triple" },
				toggles: [...classic.defaults.toggles, "bacon", "mushrooms"],
			}),
		).toBe(52);

		// Truffle Swiss already includes mushrooms in default price, upgrading single -> double adds 4
		expect(
			calculateUnitPrice(menu, truffle, {
				options: { ...truffle.defaults.options, patties: "double" },
				toggles: truffle.defaults.toggles,
			}),
		).toBe(46);
	});

	it("calculates Café unit prices with milk and extra shot deltas", () => {
		const menu = getMenu("cafe", "en");
		const matcha = menu.items.find((i) => i.id === "matcha")!;

		// Matcha default includes oat milk (+3) -> 25 SAR
		expect(calculateUnitPrice(menu, matcha, matcha.defaults)).toBe(25);
		// Whole milk + extra shot (+5) + vanilla syrup (+3) -> 30 SAR
		expect(
			calculateUnitPrice(menu, matcha, {
				options: { ...matcha.defaults.options, milk: "whole", caffeine: "extra_shot" },
				toggles: ["vanilla_syrup"],
			}),
		).toBe(30);
	});

	it("merges identical items, splits distinct customisations, and removes at quantity 0", () => {
		const menu = getMenu("burgers", "en");
		const classic = menu.items.find((i) => i.id === "classic_smash")!;
		const fries = menu.items.find((i) => i.id === "fries")!;

		let lines = addOrderItem([], menu, classic, classic.defaults);
		lines = addOrderItem(lines, menu, classic, classic.defaults);
		expect(lines).toHaveLength(1);
		expect(lines[0]?.quantity).toBe(2);

		lines = addOrderItem(lines, menu, classic, {
			options: { ...classic.defaults.options, patties: "triple" },
			toggles: [...classic.defaults.toggles, "bacon"],
		});
		expect(lines).toHaveLength(2);

		lines = addOrderItem(lines, menu, fries);
		expect(calculateOrderTotals(lines).itemCount).toBe(4);

		// Decrement fries to 0 removes the line
		const friesLine = lines.find((line) => line.itemId === "fries")!;
		lines = updateOrderQuantity(lines, friesLine.key, -1);
		expect(lines.find((line) => line.itemId === "fries")).toBeUndefined();

		// Increment first line
		const firstKey = lines[0]!.key;
		lines = updateOrderQuantity(lines, firstKey, 1);
		expect(lines[0]?.quantity).toBe(3);
	});

	it("filters items by category and supports all", () => {
		const menu = getMenu("burgers", "en");
		expect(filterItemsByCategory(menu.items, "burgers")).toHaveLength(4);
		expect(filterItemsByCategory(menu.items, "sides")).toHaveLength(3);
		expect(filterItemsByCategory(menu.items, "drinks")).toHaveLength(4);
		expect(filterItemsByCategory(menu.items, "all")).toHaveLength(11);
	});

	it("evaluates Cantina dietary and allergen filters in English and Arabic", () => {
		const enMenu = getMenu("cantina", "en");
		const arMenu = getMenu("cantina", "ar");

		const guacEn = enMenu.items.find((i) => i.id === "guacamole")!;
		const birriaEn = enMenu.items.find((i) => i.id === "birria_tacos")!;
		const moleEn = enMenu.items.find((i) => i.id === "mole_poblano")!;
		const tresEn = enMenu.items.find((i) => i.id === "tres_leches")!;

		// Halal excludes pork and alcohol
		expect(getExclusionReasons(guacEn, ["halal"], [], enMenu.ui)).toEqual([]);
		expect(getExclusionReasons(birriaEn, ["halal"], [], enMenu.ui)).toEqual(["Contains pork"]);
		expect(getExclusionReasons(tresEn, ["halal"], [], enMenu.ui)).toEqual(["Contains alcohol"]);

		// Kosher excludes Birria, Vegan excludes non-vegan dishes
		expect(getExclusionReasons(birriaEn, ["kosher"], [], enMenu.ui)).toEqual(["Not kosher"]);
		expect(getExclusionReasons(moleEn, ["vegan"], [], enMenu.ui)).toEqual(["Not vegan"]);
		expect(getExclusionReasons(guacEn, ["vegan"], [], enMenu.ui)).toEqual([]);

		// Allergen filter catches nuts & sesame on Mole Poblano
		expect(getExclusionReasons(moleEn, [], ["nuts", "sesame"], enMenu.ui)).toEqual([
			"Contains nuts",
			"Contains sesame",
		]);

		// Arabic reasons
		const birriaAr = arMenu.items.find((i) => i.id === "birria_tacos")!;
		const moleAr = arMenu.items.find((i) => i.id === "mole_poblano")!;
		expect(getExclusionReasons(birriaAr, ["halal"], [], arMenu.ui)).toEqual(["يحتوي على لحم خنزير"]);
		expect(getExclusionReasons(moleAr, [], ["nuts"], arMenu.ui)).toEqual(["يحتوي على مكسرات"]);
	});

	it("swaps burger photos for triple+bacon, no-cheese, and lettuce-wrap variants", () => {
		const menu = getMenu("burgers", "en");
		const classic = menu.items.find((i) => i.id === "classic_smash")!;
		const truffle = menu.items.find((i) => i.id === "truffle_swiss")!;
		const nashville = menu.items.find((i) => i.id === "nashville_chicken")!;

		expect(
			getDynamicItemPhoto(classic, {
				options: { ...classic.defaults.options, patties: "triple" },
				toggles: [...classic.defaults.toggles, "bacon"],
			}),
		).toBe(MENU_PHOTOS.classicSmashTripleBacon);

		expect(
			getDynamicItemPhoto(classic, {
				options: { ...classic.defaults.options, cheese: "none" },
				toggles: classic.defaults.toggles,
			}),
		).toBe(MENU_PHOTOS.classicSmashNoCheese);

		expect(
			getDynamicItemPhoto(truffle, {
				options: { ...truffle.defaults.options, cheese: "none" },
				toggles: truffle.defaults.toggles,
			}),
		).toBe(MENU_PHOTOS.truffleSwissNoCheese);

		expect(
			getDynamicItemPhoto(nashville, {
				options: { ...nashville.defaults.options, bun: "lettuce_wrap" },
				toggles: nashville.defaults.toggles,
			}),
		).toBe(MENU_PHOTOS.nashvilleLettuceWrap);
	});

	it("formats SAR currency and numbers using en-US and ar-EG-u-nu-arab", () => {
		expect(formatSar(34, "en")).toContain("34");
		expect(formatSar(34, "en")).toContain("SAR");
		expect(formatSar(113.85, "en")).toContain("113.85");

		expect(formatSar(34, "ar")).toContain("٣٤");
		expect(formatSar(113.85, "ar")).toContain("١١٣");
		expect(formatNumber(4, "ar")).toBe("٤");
	});

	it.each(["en", "ar"] as const)("distinguishes every default toggle removal in %s summaries", (locale) => {
		for (const kind of ["burgers", "cafe", "cantina"] as const) {
			const menu = getMenu(kind, locale);
			for (const item of menu.items.filter((entry) => entry.customisable)) {
				const defaultSummary = summarizeCustomisation(menu, item, item.defaults);
				for (const toggleId of item.defaults.toggles) {
					const toggle = menu.toggles.find((entry) => entry.id === toggleId)!;
					const summary = summarizeCustomisation(menu, item, {
						...item.defaults,
						toggles: item.defaults.toggles.filter((id) => id !== toggleId),
					});
					expect(summary).not.toBe(defaultSummary);
					expect(summary).toContain(`${locale === "en" ? "No" : "بدون"} ${toggle.label}`);
				}
			}
		}
	});

	it("summarizes customisations cleanly without price delta suffixes", () => {
		const menu = getMenu("burgers", "en");
		const classic = menu.items.find((i) => i.id === "classic_smash")!;
		const summary = summarizeCustomisation(menu, classic, {
			options: { patties: "triple", cheese: "cheddar", heat: "spicy", bun: "brioche" },
			toggles: [...classic.defaults.toggles, "bacon"],
		});
		expect(summary).toBe("Triple · Cheddar · Spicy · Brioche · + Smoked beef bacon");
	});
});
