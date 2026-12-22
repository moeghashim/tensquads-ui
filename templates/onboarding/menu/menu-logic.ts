import type { Locale } from "@tensquads/ui/schemas";
import type {
	AllergenId,
	DietaryRuleId,
	MenuCustomisation,
	MenuDefinition,
	MenuItem,
	MenuUiCopy,
	OrderSeed,
} from "../data/menus";

export const VAT_RATE = 0.15;

export interface OrderLineItem {
	readonly key: string;
	readonly itemId: string;
	readonly unitPrice: number;
	readonly quantity: number;
	readonly customisation: MenuCustomisation;
}

export interface OrderTotals {
	readonly itemCount: number;
	readonly subtotal: number;
	readonly vat: number;
	readonly total: number;
}

function roundCurrency(value: number): number {
	return Math.round(value * 100) / 100;
}

export function buildLineKey(itemId: string, customisation: MenuCustomisation): string {
	const optionPairs = Object.entries(customisation.options)
		.sort(([a], [b]) => a.localeCompare(b))
		.map(([k, v]) => `${k}=${v}`)
		.join("&");
	const toggles = [...customisation.toggles].sort((a, b) => a.localeCompare(b)).join(",");
	return `${itemId}|${optionPairs}|${toggles}`;
}

export function calculateUnitPrice(
	menu: MenuDefinition,
	item: MenuItem,
	customisation: MenuCustomisation,
): number {
	let price = item.price;

	for (const group of menu.optionGroups) {
		const selectedId = customisation.options[group.id] ?? item.defaults.options[group.id];
		if (!selectedId) continue;
		const selectedChoice = group.choices.find((c) => c.id === selectedId);
		const defaultId = item.defaults.options[group.id];
		const defaultChoice = group.choices.find((c) => c.id === defaultId);

		// For Burgers patties, compute delta relative to the item's default patty count
		// so each burger's default configuration matches its base price.
		if (menu.kind === "burgers" && group.id === "patties") {
			const selectedDelta = selectedChoice?.delta ?? 0;
			const defaultDelta = defaultChoice?.delta ?? 0;
			price += selectedDelta - defaultDelta;
		} else {
			price += selectedChoice?.delta ?? 0;
		}
	}

	for (const toggle of menu.toggles) {
		if (toggle.delta === 0) continue;
		const isSelected = customisation.toggles.includes(toggle.id);
		const isDefault = item.defaults.toggles.includes(toggle.id);
		if (isSelected && !isDefault) {
			price += toggle.delta;
		}
	}

	return roundCurrency(Math.max(1, price));
}

export function customisationPriceLabel(
	menu: MenuDefinition,
	item: MenuItem,
	customisation: MenuCustomisation,
	label: string,
	locale: Locale,
): string {
	const delta = roundCurrency(
		calculateUnitPrice(menu, item, customisation) - calculateUnitPrice(menu, item, item.defaults),
	);
	if (delta === 0) return label;
	return `${label} (${delta > 0 ? "+" : "−"}${formatSar(Math.abs(delta), locale)})`;
}

export function buildInitialOrder(menu: MenuDefinition, seeds: readonly OrderSeed[]): OrderLineItem[] {
	const lines: OrderLineItem[] = [];
	for (const seed of seeds) {
		const item = menu.items.find((entry) => entry.id === seed.itemId);
		if (!item || seed.quantity <= 0) continue;
		lines.push({
			key: buildLineKey(item.id, seed.customisation),
			itemId: item.id,
			unitPrice: calculateUnitPrice(menu, item, seed.customisation),
			quantity: seed.quantity,
			customisation: seed.customisation,
		});
	}
	return lines;
}

export function addOrderItem(
	lines: readonly OrderLineItem[],
	menu: MenuDefinition,
	item: MenuItem,
	customisation: MenuCustomisation = item.defaults,
): OrderLineItem[] {
	const key = buildLineKey(item.id, customisation);
	const existing = lines.find((line) => line.key === key);
	if (existing) {
		return lines.map((line) =>
			line.key === key ? { ...line, quantity: line.quantity + 1 } : line,
		);
	}
	const unitPrice = calculateUnitPrice(menu, item, customisation);
	return [
		...lines,
		{
			key,
			itemId: item.id,
			unitPrice,
			quantity: 1,
			customisation,
		},
	];
}

export function updateOrderQuantity(
	lines: readonly OrderLineItem[],
	key: string,
	delta: number,
): OrderLineItem[] {
	const next: OrderLineItem[] = [];
	for (const line of lines) {
		if (line.key !== key) {
			next.push(line);
			continue;
		}
		const qty = line.quantity + delta;
		if (qty > 0) {
			next.push({ ...line, quantity: qty });
		}
	}
	return next;
}

export function calculateOrderTotals(lines: readonly OrderLineItem[]): OrderTotals {
	let itemCount = 0;
	let subtotal = 0;
	for (const line of lines) {
		itemCount += line.quantity;
		subtotal += line.unitPrice * line.quantity;
	}
	const roundedSubtotal = roundCurrency(subtotal);
	const vat = roundCurrency(roundedSubtotal * VAT_RATE);
	const total = roundCurrency(roundedSubtotal + vat);
	return {
		itemCount,
		subtotal: roundedSubtotal,
		vat,
		total,
	};
}

export function getExclusionReasons(
	item: MenuItem,
	activeDietary: readonly DietaryRuleId[],
	activeAllergens: readonly AllergenId[],
	ui: MenuUiCopy,
): string[] {
	const meta = item.dietary;
	if (!meta) return [];
	const reasons: string[] = [];

	const addUnique = (reason: string) => {
		if (!reasons.includes(reason)) reasons.push(reason);
	};

	if (activeDietary.includes("halal")) {
		if (meta.containsPork) addUnique(ui.exclusionReasons.pork);
		if (meta.containsAlcohol) addUnique(ui.exclusionReasons.alcohol);
	}
	if (activeDietary.includes("no_pork") && meta.containsPork) {
		addUnique(ui.exclusionReasons.pork);
	}
	if (activeDietary.includes("no_alcohol") && meta.containsAlcohol) {
		addUnique(ui.exclusionReasons.alcohol);
	}
	if (activeDietary.includes("kosher") && !meta.isKosher) {
		addUnique(ui.exclusionReasons.notKosher);
	}
	if (activeDietary.includes("vegan") && !meta.isVegan) {
		addUnique(ui.exclusionReasons.notVegan);
	}
	for (const allergen of activeAllergens) {
		if (meta.allergens.includes(allergen)) {
			addUnique(ui.exclusionReasons.containsAllergen(ui.allergenLabels[allergen]));
		}
	}
	return reasons;
}

export function filterItemsByCategory(items: readonly MenuItem[], category: string): readonly MenuItem[] {
	if (category === "all") return items;
	return items.filter((item) => item.category === category);
}

export function summarizeCustomisation(
	menu: MenuDefinition,
	item: MenuItem,
	customisation: MenuCustomisation,
): string {
	if (!item.customisable) return "";
	const parts: string[] = [];
	for (const group of menu.optionGroups) {
		const value = customisation.options[group.id];
		if (!value) continue;
		const choice = group.choices.find((c) => c.id === value);
		if (choice) {
			parts.push(choice.label);
		}
	}
	for (const toggle of menu.toggles) {
		const isSelected = customisation.toggles.includes(toggle.id);
		const isDefault = item.defaults.toggles.includes(toggle.id);
		if (isSelected && !isDefault) {
			parts.push(`+ ${toggle.label}`);
		} else if (isDefault && !isSelected) {
			parts.push(menu.ui.without(toggle.label));
		}
	}
	return parts.join(" · ");
}

// Reuse the same three formats across the menu cards, cart and receipt.
const formats = new Map<string, Intl.NumberFormat>();

function numberFormat(locale: Locale, digits?: 0 | 2) {
	const key = `${locale}:${digits ?? "number"}`;
	let format = formats.get(key);
	if (!format) {
		format = new Intl.NumberFormat(
			locale === "ar" ? "ar-EG-u-nu-arab" : "en-US",
			digits === undefined
				? undefined
				: { style: "currency", currency: "SAR", minimumFractionDigits: digits, maximumFractionDigits: digits },
		);
		formats.set(key, format);
	}
	return format;
}

export function formatSar(amount: number, locale: Locale): string {
	return numberFormat(locale, Number.isInteger(amount) ? 0 : 2).format(amount);
}

export function formatNumber(value: number, locale: Locale): string {
	return numberFormat(locale).format(value);
}
