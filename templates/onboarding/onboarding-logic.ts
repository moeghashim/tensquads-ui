import type { Locale } from "@tensquads/ui/schemas";
import type { MenuKind } from "./data/menus.js";
import {
	type CompetitorRecord,
	getPathDataset,
	type PriceFilter,
	type WebsiteSectionId,
} from "./data/onboarding-data.js";

const BURGER_KEYWORDS = [
	"burger",
	"burgers",
	"smash",
	"patty",
	"patties",
	"cheeseburger",
	"sliders",
	"fries",
	"برجر",
	"برغر",
	"برقر",
	"سماش",
];

const CAFE_KEYWORDS = [
	"cafe",
	"café",
	"coffee",
	"espresso",
	"latte",
	"matcha",
	"karak",
	"tea",
	"roastery",
	"cortado",
	"barista",
	"مقهى",
	"قهوة",
	"كافيه",
	"كافي",
	"ماتشا",
	"كرك",
	"شاي",
	"إسبريسو",
	"اسبريسو",
	"لاتيه",
	"محمصة",
];

const CANTINA_KEYWORDS = [
	"mexican",
	"taco",
	"tacos",
	"cantina",
	"burrito",
	"burritos",
	"quesadilla",
	"mole",
	"birria",
	"guacamole",
	"churros",
	"taqueria",
	"elote",
	"مكسيكي",
	"مكسيكية",
	"تاكو",
	"تاكوز",
	"كانتينا",
	"بوريتو",
	"مولي",
	"بيريا",
	"غواكامولي",
	"تشوروز",
	"كاساديا",
];

function matchesAnyKeyword(normalized: string, keywords: readonly string[]): boolean {
	return keywords.some((keyword) => {
		if (/^[a-z]/i.test(keyword)) {
			const escaped = keyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
			return new RegExp(`(^|[^a-z])${escaped}([^a-z]|$)`, "i").test(normalized);
		}
		return normalized.includes(keyword);
	});
}

export function classifyBusinessIdea(input: string): MenuKind | null {
	const normalized = input.trim().toLowerCase();
	if (!normalized) return null;
	if (matchesAnyKeyword(normalized, BURGER_KEYWORDS)) return "burgers";
	if (matchesAnyKeyword(normalized, CAFE_KEYWORDS)) return "cafe";
	if (matchesAnyKeyword(normalized, CANTINA_KEYWORDS)) return "cantina";
	return null;
}

export interface CompetitorFilterState {
	readonly priceLevel: PriceFilter;
	readonly openNow: boolean;
}

export function filterCompetitors(
	competitors: readonly CompetitorRecord[],
	filters: CompetitorFilterState,
): CompetitorRecord[] {
	return competitors.filter((comp) => {
		const matchesPrice = filters.priceLevel === "all" || comp.priceLevel === filters.priceLevel;
		const matchesOpen = !filters.openNow || comp.openNow;
		return matchesPrice && matchesOpen;
	});
}

export function resolveSelectedCompetitorId(
	filteredCompetitors: readonly CompetitorRecord[],
	selectedId: string | null,
): string | null {
	if (filteredCompetitors.length === 0) return null;
	if (selectedId && filteredCompetitors.some((comp) => comp.id === selectedId)) {
		return selectedId;
	}
	return filteredCompetitors[0]?.id ?? null;
}

export interface ResolvedWebsiteSection {
	readonly id: WebsiteSectionId;
	readonly tagTone: "discovery" | "info" | "success" | "neutral";
	readonly label: string;
	readonly tag: string;
	readonly headline: string;
	readonly body?: string;
	readonly cta?: string;
	readonly address?: string;
	readonly hours?: string;
	readonly pickup?: string;
	readonly why: string;
	readonly appliedInsights: readonly {
		readonly id: string;
		readonly badge: string;
		readonly highlight: string;
	}[];
}

export function resolveWebsiteSections(
	path: MenuKind,
	locale: Locale,
	appliedGapIds: readonly string[],
): ResolvedWebsiteSection[] {
	const dataset = getPathDataset(path);
	const appliedSet = new Set(appliedGapIds);

	return dataset.websiteSections.map((section) => {
		const base = section[locale];
		const matchingGaps = dataset.gaps.filter(
			(gap) => gap.targetSection === section.id && appliedSet.has(gap.id),
		);
		const leadGap = matchingGaps[0]?.[locale];

		return {
			id: section.id,
			tagTone: section.tagTone,
			label: base.label,
			tag: leadGap ? leadGap.websiteTag : base.tag,
			headline: base.headline,
			body: base.body,
			cta: base.cta,
			address: base.address,
			hours: base.hours,
			pickup: base.pickup,
			why: leadGap ? leadGap.websiteWhy : base.why,
			appliedInsights: matchingGaps.map((gap) => ({
				id: gap.id,
				badge: gap[locale].badge,
				highlight: gap[locale].websiteHighlight,
			})),
		};
	});
}

export function formatOnboardingNumber(value: number, locale: Locale): string {
	return new Intl.NumberFormat(locale === "ar" ? "ar-EG-u-nu-arab" : "en-US").format(value);
}

export function formatOnboardingDecimal(value: number, locale: Locale, digits = 1): string {
	return new Intl.NumberFormat(locale === "ar" ? "ar-EG-u-nu-arab" : "en-US", {
		minimumFractionDigits: digits,
		maximumFractionDigits: digits,
	}).format(value);
}

export function formatOnboardingSar(value: number, locale: Locale): string {
	const isInteger = Number.isInteger(value);
	return new Intl.NumberFormat(locale === "ar" ? "ar-EG-u-nu-arab" : "en-US", {
		style: "currency",
		currency: "SAR",
		minimumFractionDigits: isInteger ? 0 : 2,
		maximumFractionDigits: isInteger ? 0 : 2,
	}).format(value);
}

export function prefersReducedMotion(): boolean {
	if (typeof document !== "undefined" && document.documentElement.hasAttribute("data-ts-motion-reduced")) {
		return true;
	}
	if (typeof window !== "undefined" && typeof window.matchMedia === "function") {
		return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
	}
	return false;
}
