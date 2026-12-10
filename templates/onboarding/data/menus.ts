import type { Locale } from "@tensquads/ui/schemas";
import burgersClassicSmash320 from "../assets/burgers-classic-smash-320.webp";
import burgersClassicSmash640 from "../assets/burgers-classic-smash-640.webp";
import burgersClassicSmashNoCheese320 from "../assets/burgers-classic-smash-no-cheese-320.webp";
import burgersClassicSmashNoCheese640 from "../assets/burgers-classic-smash-no-cheese-640.webp";
import burgersClassicSmashTripleBacon320 from "../assets/burgers-classic-smash-triple-bacon-320.webp";
import burgersClassicSmashTripleBacon640 from "../assets/burgers-classic-smash-triple-bacon-640.webp";
import burgersNashvilleChicken320 from "../assets/burgers-nashville-chicken-320.webp";
import burgersNashvilleChicken640 from "../assets/burgers-nashville-chicken-640.webp";
import burgersNashvilleLettuceWrap320 from "../assets/burgers-nashville-lettuce-wrap-320.webp";
import burgersNashvilleLettuceWrap640 from "../assets/burgers-nashville-lettuce-wrap-640.webp";
import burgersSmokyBbq320 from "../assets/burgers-smoky-bbq-320.webp";
import burgersSmokyBbq640 from "../assets/burgers-smoky-bbq-640.webp";
import burgersTruffleSwiss320 from "../assets/burgers-truffle-swiss-320.webp";
import burgersTruffleSwiss640 from "../assets/burgers-truffle-swiss-640.webp";
import burgersTruffleSwissNoCheese320 from "../assets/burgers-truffle-swiss-no-cheese-320.webp";
import burgersTruffleSwissNoCheese640 from "../assets/burgers-truffle-swiss-no-cheese-640.webp";
import cafeCortado320 from "../assets/cafe-cortado-320.webp";
import cafeCortado640 from "../assets/cafe-cortado-640.webp";
import cafeIcedTea320 from "../assets/cafe-iced-tea-320.webp";
import cafeIcedTea640 from "../assets/cafe-iced-tea-640.webp";
import cafeKarakTea320 from "../assets/cafe-karak-tea-320.webp";
import cafeKarakTea640 from "../assets/cafe-karak-tea-640.webp";
import cafeLatte320 from "../assets/cafe-latte-320.webp";
import cafeLatte640 from "../assets/cafe-latte-640.webp";
import cafeMatcha320 from "../assets/cafe-matcha-320.webp";
import cafeMatcha640 from "../assets/cafe-matcha-640.webp";
import drinksCola320 from "../assets/drinks-cola-320.webp";
import drinksCola640 from "../assets/drinks-cola-640.webp";
import drinksMilkshake320 from "../assets/drinks-milkshake-320.webp";
import drinksMilkshake640 from "../assets/drinks-milkshake-640.webp";
import drinksSparklingWater320 from "../assets/drinks-sparkling-water-320.webp";
import drinksSparklingWater640 from "../assets/drinks-sparkling-water-640.webp";
import drinksSprite320 from "../assets/drinks-sprite-320.webp";
import drinksSprite640 from "../assets/drinks-sprite-640.webp";
import mexicanBirriaTacos320 from "../assets/mexican-birria-tacos-320.webp";
import mexicanBirriaTacos640 from "../assets/mexican-birria-tacos-640.webp";
import mexicanChurros320 from "../assets/mexican-churros-320.webp";
import mexicanChurros640 from "../assets/mexican-churros-640.webp";
import mexicanElote320 from "../assets/mexican-elote-320.webp";
import mexicanElote640 from "../assets/mexican-elote-640.webp";
import mexicanGuacamole320 from "../assets/mexican-guacamole-320.webp";
import mexicanGuacamole640 from "../assets/mexican-guacamole-640.webp";
import mexicanMolePoblano320 from "../assets/mexican-mole-poblano-320.webp";
import mexicanMolePoblano640 from "../assets/mexican-mole-poblano-640.webp";
import mexicanTresLeches320 from "../assets/mexican-tres-leches-320.webp";
import mexicanTresLeches640 from "../assets/mexican-tres-leches-640.webp";
import sidesApplePie320 from "../assets/sides-apple-pie-320.webp";
import sidesApplePie640 from "../assets/sides-apple-pie-640.webp";
import sidesFries320 from "../assets/sides-fries-320.webp";
import sidesFries640 from "../assets/sides-fries-640.webp";
import sidesMashedPotato320 from "../assets/sides-mashed-potato-320.webp";
import sidesMashedPotato640 from "../assets/sides-mashed-potato-640.webp";

export type MenuKind = "burgers" | "cafe" | "cantina";

export type DietaryRuleId = "halal" | "kosher" | "no_alcohol" | "no_pork" | "vegan";
export type AllergenId = "nuts" | "dairy" | "gluten" | "egg" | "sesame";

export interface MenuPhoto {
	readonly src320: string;
	readonly src640: string;
	readonly width: number;
	readonly height: number;
}

export interface MenuCategory {
	readonly id: string;
	readonly label: string;
}

export interface MenuOptionChoice {
	readonly id: string;
	readonly label: string;
	readonly delta?: number;
}

export interface MenuOptionGroup {
	readonly id: string;
	readonly label: string;
	readonly choices: readonly MenuOptionChoice[];
}

export interface MenuToggleOption {
	readonly id: string;
	readonly label: string;
	readonly delta: number;
}

export interface MenuCustomisation {
	readonly options: Readonly<Record<string, string>>;
	readonly toggles: readonly string[];
}

export interface MenuDietaryMeta {
	readonly allergens: readonly AllergenId[];
	readonly containsPork: boolean;
	readonly containsAlcohol: boolean;
	readonly isKosher: boolean;
	readonly isVegan: boolean;
	readonly note: string;
}

export interface MenuItem {
	readonly id: string;
	readonly category: string;
	readonly categoryLabel: string;
	readonly name: string;
	readonly tagline: string;
	readonly price: number;
	readonly badge?: string;
	readonly photo: MenuPhoto;
	readonly customisable: boolean;
	readonly defaults: MenuCustomisation;
	readonly dietary?: MenuDietaryMeta;
}

export interface FilterChipOption<T extends string> {
	readonly id: T;
	readonly label: string;
}

export interface MenuUiCopy {
	readonly demoData: string;
	readonly allCategories: string;
	readonly categoriesLabel: string;
	readonly customise: string;
	readonly add: string;
	readonly addToOrder: string;
	readonly cancel: string;
	readonly close: string;
	readonly orderSummary: string;
	readonly emptyOrder: string;
	readonly subtotal: string;
	readonly vat: string;
	readonly total: string;
	readonly checkout: string;
	readonly orderConfirmed: string;
	readonly orderNumber: string;
	readonly readyIn: string;
	readonly startNew: string;
	readonly launchCta: string;
	readonly decreaseQty: (name: string) => string;
	readonly increaseQty: (name: string) => string;
	readonly without: (label: string) => string;
	readonly dietaryHeading: string;
	readonly allergensHeading: string;
	readonly allergenFree: string;
	readonly allergenLabels: Readonly<Record<AllergenId, string>>;
	readonly exclusionReasons: {
		readonly pork: string;
		readonly alcohol: string;
		readonly notKosher: string;
		readonly notVegan: string;
		readonly containsAllergen: (label: string) => string;
	};
}

export interface MenuDefinition {
	readonly kind: MenuKind;
	readonly brand: string;
	readonly subtitle: string;
	readonly defaultCategory: string;
	readonly categories: readonly MenuCategory[];
	readonly items: readonly MenuItem[];
	readonly optionGroups: readonly MenuOptionGroup[];
	readonly togglesLabel?: string;
	readonly toggles: readonly MenuToggleOption[];
	readonly dietaryFilters?: readonly FilterChipOption<DietaryRuleId>[];
	readonly allergenFilters?: readonly FilterChipOption<AllergenId>[];
	readonly defaultDietaryFilters?: readonly DietaryRuleId[];
	readonly ui: MenuUiCopy;
}

export interface OrderSeed {
	readonly itemId: string;
	readonly customisation: MenuCustomisation;
	readonly quantity: number;
}

export function makePhoto(src320: string | { src: string }, src640: string | { src: string }): MenuPhoto {
	return {
		src320: typeof src320 === "string" ? src320 : src320.src,
		src640: typeof src640 === "string" ? src640 : src640.src,
		width: 640,
		height: 640,
	};
}

export const MENU_PHOTOS = {
	classicSmash: makePhoto(burgersClassicSmash320, burgersClassicSmash640),
	classicSmashNoCheese: makePhoto(burgersClassicSmashNoCheese320, burgersClassicSmashNoCheese640),
	classicSmashTripleBacon: makePhoto(burgersClassicSmashTripleBacon320, burgersClassicSmashTripleBacon640),
	truffleSwiss: makePhoto(burgersTruffleSwiss320, burgersTruffleSwiss640),
	truffleSwissNoCheese: makePhoto(burgersTruffleSwissNoCheese320, burgersTruffleSwissNoCheese640),
	nashvilleChicken: makePhoto(burgersNashvilleChicken320, burgersNashvilleChicken640),
	nashvilleLettuceWrap: makePhoto(burgersNashvilleLettuceWrap320, burgersNashvilleLettuceWrap640),
	smokyBbq: makePhoto(burgersSmokyBbq320, burgersSmokyBbq640),
	fries: makePhoto(sidesFries320, sidesFries640),
	mashedPotato: makePhoto(sidesMashedPotato320, sidesMashedPotato640),
	applePie: makePhoto(sidesApplePie320, sidesApplePie640),
	cola: makePhoto(drinksCola320, drinksCola640),
	sprite: makePhoto(drinksSprite320, drinksSprite640),
	sparklingWater: makePhoto(drinksSparklingWater320, drinksSparklingWater640),
	milkshake: makePhoto(drinksMilkshake320, drinksMilkshake640),
	matcha: makePhoto(cafeMatcha320, cafeMatcha640),
	karakTea: makePhoto(cafeKarakTea320, cafeKarakTea640),
	icedTea: makePhoto(cafeIcedTea320, cafeIcedTea640),
	latte: makePhoto(cafeLatte320, cafeLatte640),
	cortado: makePhoto(cafeCortado320, cafeCortado640),
	guacamole: makePhoto(mexicanGuacamole320, mexicanGuacamole640),
	elote: makePhoto(mexicanElote320, mexicanElote640),
	birriaTacos: makePhoto(mexicanBirriaTacos320, mexicanBirriaTacos640),
	molePoblano: makePhoto(mexicanMolePoblano320, mexicanMolePoblano640),
	churros: makePhoto(mexicanChurros320, mexicanChurros640),
	tresLeches: makePhoto(mexicanTresLeches320, mexicanTresLeches640),
} as const;

export function getDynamicItemPhoto(item: MenuItem, selection: MenuCustomisation): MenuPhoto {
	if (item.id === "classic_smash") {
		if (selection.options.cheese === "none") return MENU_PHOTOS.classicSmashNoCheese;
		if (
			selection.options.patties === "triple" &&
			selection.toggles.includes("bacon")
		) {
			return MENU_PHOTOS.classicSmashTripleBacon;
		}
		return MENU_PHOTOS.classicSmash;
	}
	if (item.id === "truffle_swiss") {
		if (selection.options.cheese === "none") return MENU_PHOTOS.truffleSwissNoCheese;
		return MENU_PHOTOS.truffleSwiss;
	}
	if (item.id === "nashville_chicken") {
		if (selection.options.bun === "lettuce_wrap") return MENU_PHOTOS.nashvilleLettuceWrap;
		return MENU_PHOTOS.nashvilleChicken;
	}
	return item.photo;
}

const SHARED_UI: Record<Locale, MenuUiCopy> = {
	en: {
		demoData: "Demo data",
		allCategories: "All",
		categoriesLabel: "Menu categories",
		customise: "Customise",
		add: "Add",
		addToOrder: "Add to order",
		cancel: "Cancel",
		close: "Close",
		orderSummary: "Your order",
		emptyOrder: "Tap Add on any item to start an order.",
		subtotal: "Subtotal",
		vat: "VAT (15%)",
		total: "Total",
		checkout: "Place order",
		orderConfirmed: "Order confirmed",
		orderNumber: "Order #104",
		readyIn: "Estimated pickup in 12 minutes · Olaya counter",
		startNew: "Start new order",
		launchCta: "Publish store with Petra",
		decreaseQty: (name) => `Decrease ${name} quantity`,
		increaseQty: (name) => `Increase ${name} quantity`,
		without: (label) => `No ${label}`,
		dietaryHeading: "Dietary",
		allergensHeading: "Allergens",
		allergenFree: "Allergen-free",
		allergenLabels: {
			nuts: "nuts",
			dairy: "dairy",
			gluten: "gluten",
			egg: "egg",
			sesame: "sesame",
		},
		exclusionReasons: {
			pork: "Contains pork",
			alcohol: "Contains alcohol",
			notKosher: "Not kosher",
			notVegan: "Not vegan",
			containsAllergen: (label) => `Contains ${label}`,
		},
	},
	ar: {
		demoData: "بيانات تجريبية",
		allCategories: "الكل",
		categoriesLabel: "أقسام القائمة",
		customise: "تخصيص",
		add: "إضافة",
		addToOrder: "إضافة إلى الطلب",
		cancel: "إلغاء",
		close: "إغلاق",
		orderSummary: "طلبك",
		emptyOrder: "اضغط على إضافة في أي صنف لبدء الطلب.",
		subtotal: "المجموع الفرعي",
		vat: "الضريبة (١٥٪)",
		total: "الإجمالي",
		checkout: "تأكيد الطلب",
		orderConfirmed: "تم تأكيد الطلب",
		orderNumber: "طلب رقم #١٠٤",
		readyIn: "الاستلام المتوقع خلال ١٢ دقيقة · فرع العليا",
		startNew: "طلب جديد",
		launchCta: "انشر المتجر مع بترا",
		decreaseQty: (name) => `تقليل كمية ${name}`,
		increaseQty: (name) => `زيادة كمية ${name}`,
		without: (label) => `بدون ${label}`,
		dietaryHeading: "النظام الغذائي",
		allergensHeading: "مسببات الحساسية",
		allergenFree: "خالٍ من مسببات الحساسية",
		allergenLabels: {
			nuts: "مكسرات",
			dairy: "ألبان",
			gluten: "غلوتين",
			egg: "بيض",
			sesame: "سمسم",
		},
		exclusionReasons: {
			pork: "يحتوي على لحم خنزير",
			alcohol: "يحتوي على كحول",
			notKosher: "غير كوشر",
			notVegan: "غير نباتي صرف",
			containsAllergen: (label) => `يحتوي على ${label}`,
		},
	},
};

const BURGERS_MENUS: Record<Locale, MenuDefinition> = {
	en: {
		kind: "burgers",
		brand: "Night Griddle",
		subtitle: "Olaya, Riyadh · Open till 03:00 · Tap to customise",
		defaultCategory: "burgers",
		categories: [
			{ id: "burgers", label: "Burgers" },
			{ id: "sides", label: "Sides" },
			{ id: "drinks", label: "Drinks" },
		],
		items: [
			{
				id: "classic_smash",
				category: "burgers",
				categoryLabel: "Burgers",
				name: "Classic Smash",
				tagline: "Lacy seared beef, American cheese, pickles, lettuce & house sauce",
				price: 34,
				badge: "Research pick",
				photo: MENU_PHOTOS.classicSmash,
				customisable: true,
				defaults: {
					options: { patties: "double", cheese: "american", heat: "mild", bun: "brioche" },
					toggles: ["pickles", "lettuce", "tomato", "onions", "sauce"],
				},
			},
			{
				id: "truffle_swiss",
				category: "burgers",
				categoryLabel: "Burgers",
				name: "Truffle Swiss",
				tagline: "Seared beef, melted Swiss, cremini mushrooms, onions & truffle aioli",
				price: 42,
				photo: MENU_PHOTOS.truffleSwiss,
				customisable: true,
				defaults: {
					options: { patties: "single", cheese: "swiss", heat: "mild", bun: "brioche" },
					toggles: ["mushrooms", "onions", "sauce"],
				},
			},
			{
				id: "nashville_chicken",
				category: "burgers",
				categoryLabel: "Burgers",
				name: "Nashville Crispy",
				tagline: "Spiced buttermilk chicken, pickles, crisp lettuce & comeback sauce",
				price: 38,
				photo: MENU_PHOTOS.nashvilleChicken,
				customisable: true,
				defaults: {
					options: { patties: "single", cheese: "none", heat: "spicy", bun: "brioche" },
					toggles: ["pickles", "lettuce", "sauce"],
				},
			},
			{
				id: "smoky_bbq",
				category: "burgers",
				categoryLabel: "Burgers",
				name: "Smoky BBQ Bacon",
				tagline: "Chargrilled beef, sharp cheddar, smoked beef bacon, onions & BBQ glaze",
				price: 44,
				photo: MENU_PHOTOS.smokyBbq,
				customisable: true,
				defaults: {
					options: { patties: "single", cheese: "cheddar", heat: "medium", bun: "brioche" },
					toggles: ["bacon", "onions", "pickles", "sauce"],
				},
			},
			{
				id: "fries",
				category: "sides",
				categoryLabel: "Sides",
				name: "Crispy Fries",
				tagline: "Skin-on shoestring potatoes, sea salt",
				price: 14,
				photo: MENU_PHOTOS.fries,
				customisable: false,
				defaults: { options: {}, toggles: [] },
			},
			{
				id: "mashed_potato",
				category: "sides",
				categoryLabel: "Sides",
				name: "Mashed Potato",
				tagline: "Whipped Yukon potatoes with pepper gravy",
				price: 16,
				photo: MENU_PHOTOS.mashedPotato,
				customisable: false,
				defaults: { options: {}, toggles: [] },
			},
			{
				id: "apple_pie",
				category: "sides",
				categoryLabel: "Sides",
				name: "Warm Apple Pie",
				tagline: "Cinnamon-spiced filling in a crisp pastry pocket",
				price: 14,
				photo: MENU_PHOTOS.applePie,
				customisable: false,
				defaults: { options: {}, toggles: [] },
			},
			{
				id: "cola",
				category: "drinks",
				categoryLabel: "Drinks",
				name: "Cola",
				tagline: "Chilled 330 ml",
				price: 9,
				photo: MENU_PHOTOS.cola,
				customisable: false,
				defaults: { options: {}, toggles: [] },
			},
			{
				id: "sprite",
				category: "drinks",
				categoryLabel: "Drinks",
				name: "Lemon-Lime Soda",
				tagline: "Chilled 330 ml",
				price: 9,
				photo: MENU_PHOTOS.sprite,
				customisable: false,
				defaults: { options: {}, toggles: [] },
			},
			{
				id: "sparkling_water",
				category: "drinks",
				categoryLabel: "Drinks",
				name: "Sparkling Water",
				tagline: "Chilled glass bottle",
				price: 10,
				photo: MENU_PHOTOS.sparklingWater,
				customisable: false,
				defaults: { options: {}, toggles: [] },
			},
			{
				id: "milkshake",
				category: "drinks",
				categoryLabel: "Drinks",
				name: "Vanilla Bean Milkshake",
				tagline: "Hand-spun ice cream, cold whole milk",
				price: 19,
				photo: MENU_PHOTOS.milkshake,
				customisable: false,
				defaults: { options: {}, toggles: [] },
			},
		],
		optionGroups: [
			{
				id: "patties",
				label: "Patties",
				choices: [
					{ id: "single", label: "Single", delta: -4 },
					{ id: "double", label: "Double", delta: 0 },
					{ id: "triple", label: "Triple", delta: 8 },
				],
			},
			{
				id: "cheese",
				label: "Cheese",
				choices: [
					{ id: "american", label: "American" },
					{ id: "swiss", label: "Swiss" },
					{ id: "cheddar", label: "Cheddar" },
					{ id: "none", label: "No cheese" },
				],
			},
			{
				id: "heat",
				label: "Heat",
				choices: [
					{ id: "mild", label: "Mild" },
					{ id: "medium", label: "Medium" },
					{ id: "spicy", label: "Spicy" },
				],
			},
			{
				id: "bun",
				label: "Bun",
				choices: [
					{ id: "brioche", label: "Brioche" },
					{ id: "lettuce_wrap", label: "Lettuce wrap" },
					{ id: "gluten_free", label: "Gluten-free" },
				],
			},
		],
		togglesLabel: "Toppings",
		toggles: [
			{ id: "pickles", label: "House pickles", delta: 0 },
			{ id: "lettuce", label: "Crisp lettuce", delta: 0 },
			{ id: "tomato", label: "Roma tomato", delta: 0 },
			{ id: "onions", label: "Grilled onions", delta: 0 },
			{ id: "bacon", label: "Smoked beef bacon", delta: 6 },
			{ id: "mushrooms", label: "Cremini mushrooms", delta: 4 },
			{ id: "jalapenos", label: "Jalapeños", delta: 0 },
			{ id: "sauce", label: "House sauce", delta: 0 },
		],
		ui: SHARED_UI.en,
	},
	ar: {
		kind: "burgers",
		brand: "نايت غريدل",
		subtitle: "العليا، الرياض · مفتوح حتى ٠٣:٠٠ · اضغط للتخصيص",
		defaultCategory: "burgers",
		categories: [
			{ id: "burgers", label: "البرجر" },
			{ id: "sides", label: "الإضافات" },
			{ id: "drinks", label: "المشروبات" },
		],
		items: [
			{
				id: "classic_smash",
				category: "burgers",
				categoryLabel: "البرجر",
				name: "كلاسيك سماش",
				tagline: "لحم محمّر مقرمش، جبنة أمريكية، مخلل، خس وصلصة البيت",
				price: 34,
				badge: "توصية البحث",
				photo: MENU_PHOTOS.classicSmash,
				customisable: true,
				defaults: {
					options: { patties: "double", cheese: "american", heat: "mild", bun: "brioche" },
					toggles: ["pickles", "lettuce", "tomato", "onions", "sauce"],
				},
			},
			{
				id: "truffle_swiss",
				category: "burgers",
				categoryLabel: "البرجر",
				name: "ترافل سويس",
				tagline: "لحم محمّر، جبنة سويسرية، فطر كريميني، بصل وصلصة الترافل",
				price: 42,
				photo: MENU_PHOTOS.truffleSwiss,
				customisable: true,
				defaults: {
					options: { patties: "single", cheese: "swiss", heat: "mild", bun: "brioche" },
					toggles: ["mushrooms", "onions", "sauce"],
				},
			},
			{
				id: "nashville_chicken",
				category: "burgers",
				categoryLabel: "البرجر",
				name: "ناشفيل كريسبي",
				tagline: "دجاج متبّل مقرمش، مخلل، خس طازج وصلصة كَمباك",
				price: 38,
				photo: MENU_PHOTOS.nashvilleChicken,
				customisable: true,
				defaults: {
					options: { patties: "single", cheese: "none", heat: "spicy", bun: "brioche" },
					toggles: ["pickles", "lettuce", "sauce"],
				},
			},
			{
				id: "smoky_bbq",
				category: "burgers",
				categoryLabel: "البرجر",
				name: "سموكي باربكيو",
				tagline: "لحم مشوي، شيدر، لحم مقدد مدخّن، بصل وصلصة باربكيو",
				price: 44,
				photo: MENU_PHOTOS.smokyBbq,
				customisable: true,
				defaults: {
					options: { patties: "single", cheese: "cheddar", heat: "medium", bun: "brioche" },
					toggles: ["bacon", "onions", "pickles", "sauce"],
				},
			},
			{
				id: "fries",
				category: "sides",
				categoryLabel: "الإضافات",
				name: "بطاطس مقرمشة",
				tagline: "بطاطس رفيعة بقشرها مع ملح بحري",
				price: 14,
				photo: MENU_PHOTOS.fries,
				customisable: false,
				defaults: { options: {}, toggles: [] },
			},
			{
				id: "mashed_potato",
				category: "sides",
				categoryLabel: "الإضافات",
				name: "بطاطس مهروسة",
				tagline: "بطاطس كريمية مع صلصة الفلفل الأسود",
				price: 16,
				photo: MENU_PHOTOS.mashedPotato,
				customisable: false,
				defaults: { options: {}, toggles: [] },
			},
			{
				id: "apple_pie",
				category: "sides",
				categoryLabel: "الإضافات",
				name: "فطيرة التفاح الدافئة",
				tagline: "حشوة تفاح بالقرفة في عجينة مقرمشة",
				price: 14,
				photo: MENU_PHOTOS.applePie,
				customisable: false,
				defaults: { options: {}, toggles: [] },
			},
			{
				id: "cola",
				category: "drinks",
				categoryLabel: "المشروبات",
				name: "كولا",
				tagline: "باردة ٣٣٠ مل",
				price: 9,
				photo: MENU_PHOTOS.cola,
				customisable: false,
				defaults: { options: {}, toggles: [] },
			},
			{
				id: "sprite",
				category: "drinks",
				categoryLabel: "المشروبات",
				name: "صودا ليمون",
				tagline: "باردة ٣٣٠ مل",
				price: 9,
				photo: MENU_PHOTOS.sprite,
				customisable: false,
				defaults: { options: {}, toggles: [] },
			},
			{
				id: "sparkling_water",
				category: "drinks",
				categoryLabel: "المشروبات",
				name: "مياه فوارة",
				tagline: "زجاجة باردة",
				price: 10,
				photo: MENU_PHOTOS.sparklingWater,
				customisable: false,
				defaults: { options: {}, toggles: [] },
			},
			{
				id: "milkshake",
				category: "drinks",
				categoryLabel: "المشروبات",
				name: "ميلك شيك فانيليا",
				tagline: "آيس كريم مخفوق مع حليب بارد",
				price: 19,
				photo: MENU_PHOTOS.milkshake,
				customisable: false,
				defaults: { options: {}, toggles: [] },
			},
		],
		optionGroups: [
			{
				id: "patties",
				label: "الشرائح",
				choices: [
					{ id: "single", label: "سنجل", delta: -4 },
					{ id: "double", label: "دبل", delta: 0 },
					{ id: "triple", label: "تريبل", delta: 8 },
				],
			},
			{
				id: "cheese",
				label: "الجبنة",
				choices: [
					{ id: "american", label: "أمريكية" },
					{ id: "swiss", label: "سويسرية" },
					{ id: "cheddar", label: "شيدر" },
					{ id: "none", label: "بدون" },
				],
			},
			{
				id: "heat",
				label: "الحرارة",
				choices: [
					{ id: "mild", label: "عادي" },
					{ id: "medium", label: "متوسط" },
					{ id: "spicy", label: "حار" },
				],
			},
			{
				id: "bun",
				label: "الخبز",
				choices: [
					{ id: "brioche", label: "بريوش" },
					{ id: "lettuce_wrap", label: "لفافة خس" },
					{ id: "gluten_free", label: "خالٍ من الغلوتين" },
				],
			},
		],
		togglesLabel: "الإضافات",
		toggles: [
			{ id: "pickles", label: "مخلل البيت", delta: 0 },
			{ id: "lettuce", label: "خس طازج", delta: 0 },
			{ id: "tomato", label: "طماطم", delta: 0 },
			{ id: "onions", label: "بصل مشوي", delta: 0 },
			{ id: "bacon", label: "لحم مقدد مدخّن", delta: 6 },
			{ id: "mushrooms", label: "فطر كريميني", delta: 4 },
			{ id: "jalapenos", label: "هالابينو", delta: 0 },
			{ id: "sauce", label: "صلصة البيت", delta: 0 },
		],
		ui: SHARED_UI.ar,
	},
};

const CAFE_MENUS: Record<Locale, MenuDefinition> = {
	en: {
		kind: "cafe",
		brand: "Dunes Roastery",
		subtitle: "Olaya, Riyadh · Specialty coffee, matcha & karak · Tap to customise",
		defaultCategory: "all",
		categories: [
			{ id: "tea", label: "Tea & Matcha" },
			{ id: "coffee", label: "Espresso" },
		],
		items: [
			{
				id: "matcha",
				category: "tea",
				categoryLabel: "Tea & Matcha",
				name: "Ceremonial Matcha",
				tagline: "Ceremonial grade matcha whisked silky smooth",
				price: 22,
				photo: MENU_PHOTOS.matcha,
				customisable: true,
				defaults: {
					options: { temp: "iced", milk: "oat", sugar: "less", caffeine: "regular" },
					toggles: [],
				},
			},
			{
				id: "karak_tea",
				category: "tea",
				categoryLabel: "Tea & Matcha",
				name: "Karak Tea",
				tagline: "Slow-simmered cardamom & saffron spiced milk tea",
				price: 16,
				photo: MENU_PHOTOS.karakTea,
				customisable: true,
				defaults: {
					options: { temp: "hot", milk: "whole", sugar: "regular", caffeine: "regular" },
					toggles: [],
				},
			},
			{
				id: "iced_tea",
				category: "tea",
				categoryLabel: "Tea & Matcha",
				name: "Citrus Iced Tea",
				tagline: "Crisp brewed amber tea with fresh lemon & mint",
				price: 15,
				photo: MENU_PHOTOS.icedTea,
				customisable: true,
				defaults: {
					options: { temp: "iced", milk: "none", sugar: "less", caffeine: "regular" },
					toggles: [],
				},
			},
			{
				id: "latte",
				category: "coffee",
				categoryLabel: "Espresso",
				name: "Velvet Latte",
				tagline: "Double-shot espresso with velvety microfoam",
				price: 19,
				photo: MENU_PHOTOS.latte,
				customisable: true,
				defaults: {
					options: { temp: "hot", milk: "whole", sugar: "none", caffeine: "regular" },
					toggles: [],
				},
			},
			{
				id: "cortado",
				category: "coffee",
				categoryLabel: "Espresso",
				name: "Cortado",
				tagline: "Equal parts rich espresso & warm steamed milk",
				price: 17,
				photo: MENU_PHOTOS.cortado,
				customisable: true,
				defaults: {
					options: { temp: "hot", milk: "whole", sugar: "none", caffeine: "regular" },
					toggles: [],
				},
			},
		],
		optionGroups: [
			{
				id: "temp",
				label: "Temperature",
				choices: [
					{ id: "hot", label: "Hot" },
					{ id: "iced", label: "Iced" },
				],
			},
			{
				id: "milk",
				label: "Milk",
				choices: [
					{ id: "whole", label: "Whole", delta: 0 },
					{ id: "oat", label: "Oat", delta: 3 },
					{ id: "almond", label: "Almond", delta: 3 },
					{ id: "none", label: "No milk", delta: 0 },
				],
			},
			{
				id: "sugar",
				label: "Sweetness",
				choices: [
					{ id: "none", label: "None" },
					{ id: "less", label: "Less" },
					{ id: "regular", label: "Regular" },
					{ id: "extra", label: "Extra" },
				],
			},
			{
				id: "caffeine",
				label: "Caffeine",
				choices: [
					{ id: "regular", label: "Regular", delta: 0 },
					{ id: "decaf", label: "Decaf", delta: 0 },
					{ id: "extra_shot", label: "Extra shot", delta: 5 },
				],
			},
		],
		togglesLabel: "Extras",
		toggles: [
			{ id: "extra_ice", label: "Extra ice", delta: 0 },
			{ id: "vanilla_syrup", label: "Vanilla syrup", delta: 3 },
		],
		ui: SHARED_UI.en,
	},
	ar: {
		kind: "cafe",
		brand: "محمصة الكثبان",
		subtitle: "العليا، الرياض · قهوة مختصة وماتشا وكرك · اضغط للتخصيص",
		defaultCategory: "all",
		categories: [
			{ id: "tea", label: "الشاي والماتشا" },
			{ id: "coffee", label: "الإسبريسو" },
		],
		items: [
			{
				id: "matcha",
				category: "tea",
				categoryLabel: "الشاي والماتشا",
				name: "ماتشا احتفالية",
				tagline: "ماتشا فاخرة مخفوقة بقوام ناعم متجانس",
				price: 22,
				photo: MENU_PHOTOS.matcha,
				customisable: true,
				defaults: {
					options: { temp: "iced", milk: "oat", sugar: "less", caffeine: "regular" },
					toggles: [],
				},
			},
			{
				id: "karak_tea",
				category: "tea",
				categoryLabel: "الشاي والماتشا",
				name: "شاي كرك",
				tagline: "شاي بالحليب مطهو على نار هادئة بالهيل والزعفران",
				price: 16,
				photo: MENU_PHOTOS.karakTea,
				customisable: true,
				defaults: {
					options: { temp: "hot", milk: "whole", sugar: "regular", caffeine: "regular" },
					toggles: [],
				},
			},
			{
				id: "iced_tea",
				category: "tea",
				categoryLabel: "الشاي والماتشا",
				name: "شاي مثلج بالحمضيات",
				tagline: "شاي عنبري بارد مع ليمون طازج ونعناع",
				price: 15,
				photo: MENU_PHOTOS.icedTea,
				customisable: true,
				defaults: {
					options: { temp: "iced", milk: "none", sugar: "less", caffeine: "regular" },
					toggles: [],
				},
			},
			{
				id: "latte",
				category: "coffee",
				categoryLabel: "الإسبريسو",
				name: "لاتيه مخملي",
				tagline: "جرعتا إسبريسو مع رغوة حليب ناعمة",
				price: 19,
				photo: MENU_PHOTOS.latte,
				customisable: true,
				defaults: {
					options: { temp: "hot", milk: "whole", sugar: "none", caffeine: "regular" },
					toggles: [],
				},
			},
			{
				id: "cortado",
				category: "coffee",
				categoryLabel: "الإسبريسو",
				name: "كورتادو",
				tagline: "نسب متساوية من الإسبريسو الغني والحليب المبخّر",
				price: 17,
				photo: MENU_PHOTOS.cortado,
				customisable: true,
				defaults: {
					options: { temp: "hot", milk: "whole", sugar: "none", caffeine: "regular" },
					toggles: [],
				},
			},
		],
		optionGroups: [
			{
				id: "temp",
				label: "الحرارة",
				choices: [
					{ id: "hot", label: "ساخن" },
					{ id: "iced", label: "مثلج" },
				],
			},
			{
				id: "milk",
				label: "الحليب",
				choices: [
					{ id: "whole", label: "كامل الدسم", delta: 0 },
					{ id: "oat", label: "شوفان", delta: 3 },
					{ id: "almond", label: "لوز", delta: 3 },
					{ id: "none", label: "بدون حليب", delta: 0 },
				],
			},
			{
				id: "sugar",
				label: "الحلاوة",
				choices: [
					{ id: "none", label: "بدون" },
					{ id: "less", label: "خفيف" },
					{ id: "regular", label: "عادي" },
					{ id: "extra", label: "زيادة" },
				],
			},
			{
				id: "caffeine",
				label: "الكافيين",
				choices: [
					{ id: "regular", label: "عادي", delta: 0 },
					{ id: "decaf", label: "منزوع", delta: 0 },
					{ id: "extra_shot", label: "شوت إضافي", delta: 5 },
				],
			},
		],
		togglesLabel: "إضافات",
		toggles: [
			{ id: "extra_ice", label: "ثلج إضافي", delta: 0 },
			{ id: "vanilla_syrup", label: "شراب الفانيليا", delta: 3 },
		],
		ui: SHARED_UI.ar,
	},
};

const CANTINA_MENUS: Record<Locale, MenuDefinition> = {
	en: {
		kind: "cantina",
		brand: "Sol & Comal Cantina",
		subtitle: "Olaya, Riyadh · Tap dietary or allergen filters to highlight safe dishes",
		defaultCategory: "all",
		categories: [
			{ id: "appetizer", label: "Appetizer" },
			{ id: "main", label: "Main" },
			{ id: "dessert", label: "Dessert" },
		],
		dietaryFilters: [
			{ id: "halal", label: "Halal" },
			{ id: "kosher", label: "Kosher" },
			{ id: "no_alcohol", label: "No alcohol" },
			{ id: "no_pork", label: "No pork" },
			{ id: "vegan", label: "Vegan" },
		],
		allergenFilters: [
			{ id: "nuts", label: "No nuts" },
			{ id: "dairy", label: "No dairy" },
			{ id: "gluten", label: "No gluten" },
			{ id: "egg", label: "No egg" },
			{ id: "sesame", label: "No sesame" },
		],
		defaultDietaryFilters: ["halal"],
		items: [
			{
				id: "guacamole",
				category: "appetizer",
				categoryLabel: "Appetizer",
				name: "Tableside Guacamole",
				tagline: "Hand-mashed Hass avocados, roasted jalapeño & warm corn totopos",
				price: 36,
				photo: MENU_PHOTOS.guacamole,
				customisable: true,
				defaults: { options: { spice: "mild" }, toggles: [] },
				dietary: {
					allergens: [],
					containsPork: false,
					containsAlcohol: false,
					isKosher: true,
					isVegan: true,
					note: "Naturally free of top allergens, pork and alcohol.",
				},
			},
			{
				id: "elote",
				category: "appetizer",
				categoryLabel: "Appetizer",
				name: "Elote Street Corn",
				tagline: "Fire-charred sweet corn with chipotle crema, cotija & tajín",
				price: 32,
				photo: MENU_PHOTOS.elote,
				customisable: true,
				defaults: { options: { spice: "medium" }, toggles: [] },
				dietary: {
					allergens: ["dairy", "egg"],
					containsPork: false,
					containsAlcohol: false,
					isKosher: true,
					isVegan: false,
					note: "Contains dairy and egg. Halal & kosher friendly.",
				},
			},
			{
				id: "birria_tacos",
				category: "main",
				categoryLabel: "Main",
				name: "Birria Quesa-Tacos",
				tagline: "3 crispy chile-dipped corn tacos with braised beef & pork carnitas, Oaxaca cheese & consommé",
				price: 46,
				photo: MENU_PHOTOS.birriaTacos,
				customisable: true,
				defaults: { options: { spice: "medium" }, toggles: ["extra_tortillas"] },
				dietary: {
					allergens: ["dairy"],
					containsPork: true,
					containsAlcohol: false,
					isKosher: false,
					isVegan: false,
					note: "Traditional recipe includes pork carnitas and dairy. Beef-only swap available.",
				},
			},
			{
				id: "mole_poblano",
				category: "main",
				categoryLabel: "Main",
				name: "Chicken Mole Poblano",
				tagline: "Braised halal chicken glazed in 24-ingredient Oaxacan chocolate-chile mole",
				price: 68,
				photo: MENU_PHOTOS.molePoblano,
				customisable: true,
				defaults: { options: { spice: "medium" }, toggles: ["extra_tortillas"] },
				dietary: {
					allergens: ["nuts", "sesame"],
					containsPork: false,
					containsAlcohol: false,
					isKosher: true,
					isVegan: false,
					note: "Contains toasted peanuts, almonds & sesame seeds. No pork, dairy or alcohol.",
				},
			},
			{
				id: "churros",
				category: "dessert",
				categoryLabel: "Dessert",
				name: "Churros con Cajeta",
				tagline: "Crisp cinnamon-sugar pastry sticks with warm caramel dip",
				price: 30,
				photo: MENU_PHOTOS.churros,
				customisable: true,
				defaults: { options: { spice: "mild" }, toggles: [] },
				dietary: {
					allergens: ["gluten", "dairy", "egg"],
					containsPork: false,
					containsAlcohol: false,
					isKosher: true,
					isVegan: false,
					note: "Contains wheat gluten, dairy and egg. Alcohol-free.",
				},
			},
			{
				id: "tres_leches",
				category: "dessert",
				categoryLabel: "Dessert",
				name: "Rum Tres Leches Cake",
				tagline: "Sponge cake soaked in three milks & aged dark rum with vanilla cream",
				price: 34,
				photo: MENU_PHOTOS.tresLeches,
				customisable: true,
				defaults: { options: { spice: "mild" }, toggles: [] },
				dietary: {
					allergens: ["gluten", "dairy", "egg"],
					containsPork: false,
					containsAlcohol: true,
					isKosher: true,
					isVegan: false,
					note: "Contains alcohol (rum soak), dairy, gluten and egg. Not Halal.",
				},
			},
		],
		optionGroups: [
			{
				id: "spice",
				label: "Spice level",
				choices: [
					{ id: "mild", label: "Mild" },
					{ id: "medium", label: "Medium" },
					{ id: "spicy", label: "Spicy" },
				],
			},
		],
		togglesLabel: "Extras",
		toggles: [
			{ id: "extra_tortillas", label: "Extra corn tortillas", delta: 0 },
			{ id: "extra_lime", label: "Fresh lime & salsa verde", delta: 0 },
		],
		ui: SHARED_UI.en,
	},
	ar: {
		kind: "cantina",
		brand: "كانتينا سول وكومال",
		subtitle: "العليا، الرياض · اختر فلاتر النظام الغذائي أو الحساسية لإبراز الأطباق المناسبة",
		defaultCategory: "all",
		categories: [
			{ id: "appetizer", label: "مقبلات" },
			{ id: "main", label: "أطباق رئيسية" },
			{ id: "dessert", label: "حلويات" },
		],
		dietaryFilters: [
			{ id: "halal", label: "حلال" },
			{ id: "kosher", label: "كوشر" },
			{ id: "no_alcohol", label: "بدون كحول" },
			{ id: "no_pork", label: "بدون لحم خنزير" },
			{ id: "vegan", label: "نباتي صرف" },
		],
		allergenFilters: [
			{ id: "nuts", label: "بدون مكسرات" },
			{ id: "dairy", label: "بدون ألبان" },
			{ id: "gluten", label: "بدون غلوتين" },
			{ id: "egg", label: "بدون بيض" },
			{ id: "sesame", label: "بدون سمسم" },
		],
		defaultDietaryFilters: ["halal"],
		items: [
			{
				id: "guacamole",
				category: "appetizer",
				categoryLabel: "مقبلات",
				name: "غواكامولي طازج",
				tagline: "أفوكادو هاس مهروس يدوياً مع هالابينو مشوي ورقائق ذرة دافئة",
				price: 36,
				photo: MENU_PHOTOS.guacamole,
				customisable: true,
				defaults: { options: { spice: "mild" }, toggles: [] },
				dietary: {
					allergens: [],
					containsPork: false,
					containsAlcohol: false,
					isKosher: true,
					isVegan: true,
					note: "خالٍ طبيعياً من أبرز مسببات الحساسية ولحم الخنزير والكحول.",
				},
			},
			{
				id: "elote",
				category: "appetizer",
				categoryLabel: "مقبلات",
				name: "ذرة إيلوتي المشوية",
				tagline: "ذرة حلوة مشوية على النار مع كريمة تشيبوتلي وجبنة كوتيخا وتاهين",
				price: 32,
				photo: MENU_PHOTOS.elote,
				customisable: true,
				defaults: { options: { spice: "medium" }, toggles: [] },
				dietary: {
					allergens: ["dairy", "egg"],
					containsPork: false,
					containsAlcohol: false,
					isKosher: true,
					isVegan: false,
					note: "يحتوي على الألبان والبيض. مناسب للحلال والكوشر.",
				},
			},
			{
				id: "birria_tacos",
				category: "main",
				categoryLabel: "أطباق رئيسية",
				name: "بيريا كيسا-تاكو",
				tagline: "٣ قطع تاكو ذرة مقرمشة بلحم بقري ولحم خنزير وجبنة أواكساكا مع مرق البيريا",
				price: 46,
				photo: MENU_PHOTOS.birriaTacos,
				customisable: true,
				defaults: { options: { spice: "medium" }, toggles: ["extra_tortillas"] },
				dietary: {
					allergens: ["dairy"],
					containsPork: true,
					containsAlcohol: false,
					isKosher: false,
					isVegan: false,
					note: "الوصفة التقليدية تحتوي على لحم خنزير وألبان. يتوفر بديل باللحم البقري فقط.",
				},
			},
			{
				id: "mole_poblano",
				category: "main",
				categoryLabel: "أطباق رئيسية",
				name: "دجاج مولي بوبلانو",
				tagline: "دجاج حلال مطهو ببطء في صلصة مولي أواكساكا بالشوكولاتة والفلفل",
				price: 68,
				photo: MENU_PHOTOS.molePoblano,
				customisable: true,
				defaults: { options: { spice: "medium" }, toggles: ["extra_tortillas"] },
				dietary: {
					allergens: ["nuts", "sesame"],
					containsPork: false,
					containsAlcohol: false,
					isKosher: true,
					isVegan: false,
					note: "يحتوي على الفول السوداني واللوز وبذور السمسم. خالٍ من الخنزير والألبان والكحول.",
				},
			},
			{
				id: "churros",
				category: "dessert",
				categoryLabel: "حلويات",
				name: "تشوروز بالكراميل",
				tagline: "أصابع عجين مقرمشة بالسكر والقرفة مع صلصة كراميل دافئة",
				price: 30,
				photo: MENU_PHOTOS.churros,
				customisable: true,
				defaults: { options: { spice: "mild" }, toggles: [] },
				dietary: {
					allergens: ["gluten", "dairy", "egg"],
					containsPork: false,
					containsAlcohol: false,
					isKosher: true,
					isVegan: false,
					note: "يحتوي على غلوتين القمح والألبان والبيض. خالٍ من الكحول.",
				},
			},
			{
				id: "tres_leches",
				category: "dessert",
				categoryLabel: "حلويات",
				name: "كيك تريس ليتشيس بالرم",
				tagline: "كيك إسفنجي مشرّب بثلاثة أنواع حليب مع رم داكن وكريمة فانيليا",
				price: 34,
				photo: MENU_PHOTOS.tresLeches,
				customisable: true,
				defaults: { options: { spice: "mild" }, toggles: [] },
				dietary: {
					allergens: ["gluten", "dairy", "egg"],
					containsPork: false,
					containsAlcohol: true,
					isKosher: true,
					isVegan: false,
					note: "يحتوي على كحول وألبان وغلوتين وبيض. غير حلال.",
				},
			},
		],
		optionGroups: [
			{
				id: "spice",
				label: "درجة الحرارة",
				choices: [
					{ id: "mild", label: "خفيف" },
					{ id: "medium", label: "متوسط" },
					{ id: "spicy", label: "حار" },
				],
			},
		],
		togglesLabel: "إضافات",
		toggles: [
			{ id: "extra_tortillas", label: "تورتيلا ذرة إضافية", delta: 0 },
			{ id: "extra_lime", label: "ليمون طازج وصلصة خضراء", delta: 0 },
		],
		ui: SHARED_UI.ar,
	},
};

export function getMenu(kind: MenuKind, locale: Locale): MenuDefinition {
	if (kind === "cafe") return CAFE_MENUS[locale];
	if (kind === "cantina") return CANTINA_MENUS[locale];
	return BURGERS_MENUS[locale];
}

export function getInitialOrderSeeds(kind: MenuKind): readonly OrderSeed[] {
	if (kind === "cafe") {
		return [
			{
				itemId: "matcha",
				customisation: { options: { temp: "iced", milk: "oat", sugar: "less", caffeine: "regular" }, toggles: [] },
				quantity: 1,
			},
			{
				itemId: "karak_tea",
				customisation: { options: { temp: "hot", milk: "whole", sugar: "regular", caffeine: "regular" }, toggles: [] },
				quantity: 1,
			},
		];
	}
	if (kind === "cantina") {
		return [
			{
				itemId: "guacamole",
				customisation: { options: { spice: "mild" }, toggles: [] },
				quantity: 1,
			},
			{
				itemId: "mole_poblano",
				customisation: { options: { spice: "medium" }, toggles: ["extra_tortillas"] },
				quantity: 1,
			},
		];
	}
	return [
		{
			itemId: "classic_smash",
			customisation: {
				options: { patties: "double", cheese: "american", heat: "mild", bun: "brioche" },
				toggles: ["pickles", "lettuce", "tomato", "onions", "sauce"],
			},
			quantity: 1,
		},
		{
			itemId: "truffle_swiss",
			customisation: {
				options: { patties: "single", cheese: "swiss", heat: "mild", bun: "brioche" },
				toggles: ["mushrooms", "onions", "sauce"],
			},
			quantity: 1,
		},
		{
			itemId: "fries",
			customisation: { options: {}, toggles: [] },
			quantity: 1,
		},
		{
			itemId: "cola",
			customisation: { options: {}, toggles: [] },
			quantity: 1,
		},
	];
}
