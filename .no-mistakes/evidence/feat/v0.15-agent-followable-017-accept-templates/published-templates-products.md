# Products

Edit prices, stock and squadmate-written descriptions in one virtualized record grid.

## When to use

What Products is built for, and when another template fits better.

### Use it when

- Managing a catalog where store owners edit prices, stock, tags and booleans directly in the grid.
- Reviewing and running a squadmate agent column with coverage, cell states and Retry controls.

### When not to use

- For a simple read-only list without inline editing or multi-row selection, use List and table instead.
- For inspecting one record in a sticky side panel beside the list, use List and detail instead.

## Components used

- `Sidebar` (via `AppShell`) — workspace navigation and squad list.
- `PageHeader` — Products heading, subtitle, Demo data badge and Add product primary action.
- `Card` — raised catalog card holding the search-and-filter bar and `RecordTable`.
- `Input` — search box matching product name, SKU (even when hidden) or description.
- `Menu`, `MenuRadioGroup` — All, Live, Draft and Out of stock view picker.
- `RecordTable` — Calm editable grid with comfortable/compact density, thumbnails, hidden SKU column, currency in header, status badges, opt-in totals and an agent column.
- `Squadmate` — Alexandria portrait in the agent column header and selection bar.
- `Icon` (`@tensquads/ui/icons`) — `plus`, `updown` and `search` glyphs.
- `Button`, `Badge`, `EmptyState` — Add product, selection bar actions, Demo data and status tags, and Clear filters recovery.

## Code

Copy `templates/products/` and its sibling folder `templates/app-shell/` into your app, keeping both folders beside each other. `Products` renders `AppShell` internally; do not wrap it in another shell. Import both stylesheets after the library styles following the [consumer stylesheet setup](https://github.com/moeghashim/tensquads-ui/blob/main/README.md#styles-locale-and-theme):

```css
@import "../app-shell/app-shell.css";
@import "./products.css";
```

- [View on GitHub](https://github.com/moeghashim/tensquads-ui/tree/main/templates/products)

### Products.tsx

```tsx
"use client";

import { Icon } from "@tensquads/ui/icons";
import {
	type AgentCellState,
	Badge,
	Button,
	Card,
	type CellSaveStatus,
	type ColumnFilter,
	EmptyState,
	Input,
	Menu,
	MenuContent,
	MenuItem,
	MenuRadioGroup,
	MenuRadioItem,
	MenuSeparator,
	MenuTrigger,
	PageHeader,
	type RecordColumn,
	RecordTable,
	type RecordTableDensity,
	type RowMenuTarget,
	type SelectionBarTarget,
	Squadmate,
	squadmateCharacterName,
} from "@tensquads/ui/react";
import type { Locale } from "@tensquads/ui/schemas";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AppShell, type AppShellProps, appShellCopy } from "../app-shell/AppShell";

export type ProductStatus = "live" | "draft" | "oos";
export type ProductView = "all" | ProductStatus;
export type ProductCategory = "perfume" | "clothing" | "dates" | "coffee";

export type Product = {
	id: string;
	sku: string;
	name: Record<Locale, string>;
	price: number;
	stock: number;
	status: ProductStatus;
	category: ProductCategory;
	updated: string;
	featured: boolean;
	description: string;
	draftDescription: string;
	descState: AgentCellState;
};

type RawProductSeed = {
	id: string;
	sku: string;
	en: string;
	ar: string;
	price: number;
	stock: number;
	status: ProductStatus;
	category: ProductCategory;
	updated: string;
	featured: boolean;
	filled: boolean;
	desc: string;
};

const PRODUCT_SEEDS: readonly RawProductSeed[] = [
	{
		id: "p-01",
		sku: "OUD-0104",
		en: "Royal Cambodian Oud 100ml",
		ar: "عود كمبودي ملكي ١٠٠ مل",
		price: 890,
		stock: 14,
		status: "live",
		category: "perfume",
		updated: "2026-12-04",
		featured: true,
		filled: true,
		desc: "عود كمبودي فاخر بعبق خشبي دافئ يدوم طويلاً للمناسبات الرسمية.",
	},
	{
		id: "p-02",
		sku: "OUD-0118",
		en: "Taif Rose Attar 12ml",
		ar: "دهن ورد طائفي ١٢ مل",
		price: 640,
		stock: 4,
		status: "live",
		category: "perfume",
		updated: "2026-12-03",
		featured: true,
		filled: true,
		desc: "قطفة أولى من ورد الطائف المقطّر تقليدياً بنفحات زهرية نقية.",
	},
	{
		id: "p-03",
		sku: "ABY-0209",
		en: "Silk Linen Abaya — Sand",
		ar: "عباية كتان حرير — رملي",
		price: 520,
		stock: 19,
		status: "live",
		category: "clothing",
		updated: "2026-12-05",
		featured: true,
		filled: true,
		desc: "عباية يومية خفيفة من الكتان الممزوج بالحرير بقصّة انسيابية.",
	},
	{
		id: "p-04",
		sku: "ABY-0214",
		en: "Najdi Bisht Abaya",
		ar: "عباية بشت نجدي",
		price: 480,
		stock: 0,
		status: "oos",
		category: "clothing",
		updated: "2026-11-29",
		featured: false,
		filled: false,
		desc: "عباية بشت نجدية فاخرة بتفاصيل يدوية دقيقة وخامة انسيابية.",
	},
	{
		id: "p-05",
		sku: "DAT-0301",
		en: "Sukkari Rutab Gift Box 2kg",
		ar: "صندوق هدايا تمر سكري ٢ كجم",
		price: 310,
		stock: 38,
		status: "live",
		category: "dates",
		updated: "2026-12-06",
		featured: true,
		filled: true,
		desc: "تمر سكري رطب فاخر من القصيم في علبة هدايا مبطّنة.",
	},
	{
		id: "p-06",
		sku: "DAT-0308",
		en: "Ajwa Madinah Reserve 1kg",
		ar: "تمر عجوة المدينة الفاخر ١ كجم",
		price: 265,
		stock: 3,
		status: "live",
		category: "dates",
		updated: "2026-12-02",
		featured: true,
		filled: true,
		desc: "عجوة المدينة المختارة بعناية من مزارع العالية بقوام طري.",
	},
	{
		id: "p-07",
		sku: "COF-0402",
		en: "Khawlani Arabica Whole Bean",
		ar: "قهوة خولانية حبوب كاملة",
		price: 185,
		stock: 52,
		status: "live",
		category: "coffee",
		updated: "2026-12-05",
		featured: false,
		filled: false,
		desc: "حبوب قهوة خولانية محمّصة بعناية بإيحاءات الهيل والكاكاو.",
	},
	{
		id: "p-08",
		sku: "COF-0411",
		en: "Saudi Cardamom Qahwa Blend",
		ar: "خلطة قهوة سعودية بالهيل",
		price: 145,
		stock: 64,
		status: "live",
		category: "coffee",
		updated: "2026-12-04",
		featured: true,
		filled: false,
		desc: "خلطة قهوة سعودية أصيلة محمّصة بالهيل الفاخر والزعفران.",
	},
	{
		id: "p-09",
		sku: "OUD-0127",
		en: "Amber & Musk Bukhoor 60g",
		ar: "بخور عنبر ومسك ٦٠ جم",
		price: 135,
		stock: 27,
		status: "draft",
		category: "perfume",
		updated: "2026-12-01",
		featured: false,
		filled: false,
		desc: "بخور عنبر ومسك غني ينشر عبقاً دافئاً يملأ أرجاء المنزل.",
	},
	{
		id: "p-10",
		sku: "DAT-0315",
		en: "Segai Dates with Almonds",
		ar: "تمر صقعي محشي باللوز",
		price: 120,
		stock: 2,
		status: "live",
		category: "dates",
		updated: "2026-11-30",
		featured: false,
		filled: true,
		desc: "حبات صقعي محمّصة باللوز الكامل وتغليف محكم للحفظ.",
	},
	{
		id: "p-11",
		sku: "COF-0419",
		en: "Single-Origin Jazan Espresso",
		ar: "إسبريسو جازان أحادي المصدر",
		price: 95,
		stock: 0,
		status: "oos",
		category: "coffee",
		updated: "2026-11-28",
		featured: false,
		filled: true,
		desc: "تحميص متوسط لإيحاءات الشوكولاتة الداكنة والتين المجفف.",
	},
	{
		id: "p-12",
		sku: "ABY-0222",
		en: "Cotton Under-Abaya Dress",
		ar: "فستان قطني تحت العباية",
		price: 85,
		stock: 41,
		status: "draft",
		category: "clothing",
		updated: "2026-11-25",
		featured: false,
		filled: false,
		desc: "فستان داخلي من القطن الناعم المسامي مثالي للاستخدام اليومي.",
	},
	{
		id: "p-13",
		sku: "OUD-0131",
		en: "Indian Assam Oud Oil 6ml",
		ar: "دهن عود آسام هندي ٦ مل",
		price: 760,
		stock: 9,
		status: "live",
		category: "perfume",
		updated: "2026-12-03",
		featured: true,
		filled: true,
		desc: "دهن عود هندي معتّق بنفحات جلدية وخشبية عميقة وثبات عالٍ.",
	},
	{
		id: "p-14",
		sku: "OUD-0136",
		en: "White Musk Hair Mist 50ml",
		ar: "معطر شعر بالمسك الأبيض ٥٠ مل",
		price: 195,
		stock: 33,
		status: "live",
		category: "perfume",
		updated: "2026-12-02",
		featured: false,
		filled: true,
		desc: "معطر خفيف خالٍ من الكحول يمنح الشعر انتعاش المسك النقي.",
	},
	{
		id: "p-15",
		sku: "OUD-0142",
		en: "Saffron Amber Eau de Parfum",
		ar: "عطر عنبر وزعفران أو دو بارفان",
		price: 440,
		stock: 21,
		status: "live",
		category: "perfume",
		updated: "2026-12-01",
		featured: true,
		filled: true,
		desc: "مزيج متوازن من الزعفران الفاخر والعنبر الدافئ وخشب الصندل.",
	},
	{
		id: "p-16",
		sku: "OUD-0149",
		en: "Maroki Oud Chips 50g",
		ar: "رقائق عود مروكي طبيعي ٥٠ جم",
		price: 390,
		stock: 16,
		status: "live",
		category: "perfume",
		updated: "2026-11-27",
		featured: false,
		filled: false,
		desc: "رقائق عود مروكي طبيعي محسن بدرجة عالية للاستخدام اليومي والضيافة.",
	},
	{
		id: "p-17",
		sku: "ABY-0228",
		en: "Crepe Wrap Abaya — Charcoal",
		ar: "عباية كريب لف — فحمي",
		price: 410,
		stock: 24,
		status: "live",
		category: "clothing",
		updated: "2026-12-04",
		featured: false,
		filled: true,
		desc: "عباية كريب فاخرة بلون فحمي أنيق مع قصّة لف عملية.",
	},
	{
		id: "p-18",
		sku: "ABY-0233",
		en: "Embroidered Linen Abaya — Olive",
		ar: "عباية كتان مطرّزة — زيتوني",
		price: 540,
		stock: 11,
		status: "live",
		category: "clothing",
		updated: "2026-12-01",
		featured: true,
		filled: true,
		desc: "عباية كتان بلون زيتوني هادئ مع تطريز ناعم على الأكمام.",
	},
	{
		id: "p-19",
		sku: "ABY-0239",
		en: "Chiffon Evening Sheila — Pearl",
		ar: "طرحة شيفون سهرة — لؤلؤي",
		price: 110,
		stock: 58,
		status: "live",
		category: "clothing",
		updated: "2026-11-26",
		featured: false,
		filled: true,
		desc: "طرحة شيفون خفيفة بلون لؤلؤي ناعم تنساب بثبات وأناقة.",
	},
	{
		id: "p-20",
		sku: "ABY-0244",
		en: "Tailored Wool Coat Abaya",
		ar: "عباية معطف صوف شتوي",
		price: 690,
		stock: 4,
		status: "live",
		category: "clothing",
		updated: "2026-12-05",
		featured: true,
		filled: false,
		desc: "عباية معطف شتوية من الصوف الخفيف تمنح دفئاً وأناقة في الأجواء الباردة.",
	},
	{
		id: "p-21",
		sku: "DAT-0320",
		en: "Khalas Al-Ahsa Premium 2kg",
		ar: "تمر خلاص الأحساء فاخر ٢ كجم",
		price: 160,
		stock: 46,
		status: "live",
		category: "dates",
		updated: "2026-12-04",
		featured: false,
		filled: true,
		desc: "تمر خلاص الأحساء الذهبي بحبات منتقاة وحلاوة طبيعية متوازنة.",
	},
	{
		id: "p-22",
		sku: "DAT-0326",
		en: "Majdool Dates Gift Tin 1kg",
		ar: "علبة هدايا تمر مجدول ١ كجم",
		price: 225,
		stock: 29,
		status: "live",
		category: "dates",
		updated: "2026-12-03",
		featured: false,
		filled: true,
		desc: "تمر مجدول كبير الحجم بقوام غني داخل علبة معدنية أنيقة.",
	},
	{
		id: "p-23",
		sku: "DAT-0332",
		en: "Stuffed Dates with Pistachio",
		ar: "تمر محشي بالفستق الحلبي",
		price: 175,
		stock: 34,
		status: "live",
		category: "dates",
		updated: "2026-11-29",
		featured: false,
		filled: true,
		desc: "تشكيلة تمور فاخرة محشوة بحبات الفستق الحلبي المحمّص.",
	},
	{
		id: "p-24",
		sku: "DAT-0338",
		en: "Organic Date Syrup 500ml",
		ar: "دبس تمر عضوي ٥٠٠ مل",
		price: 75,
		stock: 72,
		status: "live",
		category: "dates",
		updated: "2026-11-24",
		featured: false,
		filled: false,
		desc: "دبس تمر طبيعي مستخلص على البارد بدون سكر مضاف للحلويات والضيافة.",
	},
	{
		id: "p-25",
		sku: "COF-0424",
		en: "Fayfa Mountain Light Roast",
		ar: "قهوة جبال فيفاء تحميص فاتح",
		price: 165,
		stock: 37,
		status: "live",
		category: "coffee",
		updated: "2026-12-04",
		featured: false,
		filled: true,
		desc: "محصول جبال فيفاء بتحميص فاتح يبرز النكهات الزهرية والحمضية اللطيفة.",
	},
	{
		id: "p-26",
		sku: "COF-0429",
		en: "Dallah Spiced Qahwa Sachets",
		ar: "أظرف قهوة دلة بالهيل والزعفران",
		price: 125,
		stock: 80,
		status: "live",
		category: "coffee",
		updated: "2026-12-02",
		featured: false,
		filled: true,
		desc: "أظرف قهوة سعودية سريعة التحضير بنكهة الهيل والزعفران المتوازنة.",
	},
	{
		id: "p-27",
		sku: "COF-0435",
		en: "Harari Medium Filter Roast",
		ar: "قهوة هرري تحميص متوسط للترشيح",
		price: 130,
		stock: 44,
		status: "live",
		category: "coffee",
		updated: "2026-11-30",
		featured: false,
		filled: true,
		desc: "بن هرري مختص محمّص للترشيح بنكهات التوت البري والشوكولاتة.",
	},
	{
		id: "p-28",
		sku: "COF-0441",
		en: "Brass Dallah Coffee Pot 1L",
		ar: "دلة قهوة نحاسية تقليدية ١ لتر",
		price: 340,
		stock: 12,
		status: "live",
		category: "coffee",
		updated: "2026-11-27",
		featured: true,
		filled: false,
		desc: "دلة قهوة عربية من النحاس المصقول تحفظ الحرارة وتضفي طابعاً أصيلاً.",
	},
	{
		id: "p-29",
		sku: "OUD-0155",
		en: "Cardamom & Leather Extrait",
		ar: "عطر هيل وجلد إكستريت",
		price: 580,
		stock: 15,
		status: "live",
		category: "perfume",
		updated: "2026-12-05",
		featured: true,
		filled: true,
		desc: "تركيز عطري فاخر يجمع الهيل الطازج مع الجلود الدافئة والعنبر.",
	},
	{
		id: "p-30",
		sku: "OUD-0161",
		en: "Ceramic Mabkhara Burner",
		ar: "مبخرة خزفية بلمسة حجرية",
		price: 210,
		stock: 28,
		status: "live",
		category: "perfume",
		updated: "2026-11-26",
		featured: false,
		filled: true,
		desc: "مبخرة خزفية حديثة بتشطيب حجري هادئ تناسب المجالس العصرية.",
	},
	{
		id: "p-31",
		sku: "ABY-0249",
		en: "Pleated Silk Abaya — Obsidian",
		ar: "عباية حرير بكسرات — أسود داكن",
		price: 610,
		stock: 13,
		status: "live",
		category: "clothing",
		updated: "2026-12-03",
		featured: true,
		filled: true,
		desc: "عباية حريرية بكسرات دقيقة ولون أسود عميق للمناسبات المسائية.",
	},
	{
		id: "p-32",
		sku: "ABY-0255",
		en: "Everyday Modal Sheila — Taupe",
		ar: "طرحة مودال يومية — رمادي دافئ",
		price: 90,
		stock: 67,
		status: "live",
		category: "clothing",
		updated: "2026-11-23",
		featured: false,
		filled: true,
		desc: "طرحة من قماش المودال الناعم تمنح راحة وثباتاً طوال اليوم.",
	},
	{
		id: "p-33",
		sku: "DAT-0344",
		en: "Mabroom Dates Reserve 1kg",
		ar: "تمر مبروم المدينة فاخر ١ كجم",
		price: 190,
		stock: 22,
		status: "live",
		category: "dates",
		updated: "2026-12-01",
		featured: false,
		filled: true,
		desc: "تمر مبروم طويل الحبة بقوام متماسك وحلاوة خفيفة للضيافة.",
	},
	{
		id: "p-34",
		sku: "DAT-0350",
		en: "Date & Tahini Tasting Set",
		ar: "طقم تذوق التمر والطحينة",
		price: 245,
		stock: 18,
		status: "draft",
		category: "dates",
		updated: "2026-11-22",
		featured: false,
		filled: false,
		desc: "تشكيلة مختارة من التمور السعودية مع طحينة السمسم المحمّص.",
	},
	{
		id: "p-35",
		sku: "COF-0447",
		en: "Al-Baha Honey Process Beans",
		ar: "بن الباحة معالجة عسلية",
		price: 195,
		stock: 31,
		status: "live",
		category: "coffee",
		updated: "2026-12-02",
		featured: false,
		filled: true,
		desc: "محصول الباحة بمعالجة عسلية تمنح الكوب قواماً ناعماً وحلاوة واضحة.",
	},
	{
		id: "p-36",
		sku: "COF-0452",
		en: "Porcelain Finjan Set (6 pcs)",
		ar: "طقم فناجين خزف سعودي (٦ قطع)",
		price: 230,
		stock: 25,
		status: "live",
		category: "coffee",
		updated: "2026-11-29",
		featured: false,
		filled: true,
		desc: "ستة فناجين خزفية مصممة لحفظ حرارة القهوة السعودية بتشطيب مطفي.",
	},
	{
		id: "p-37",
		sku: "OUD-0168",
		en: "Bergamot & Oud Room Spray",
		ar: "معطر جو بالبرغموت والعود",
		price: 155,
		stock: 49,
		status: "live",
		category: "perfume",
		updated: "2026-11-25",
		featured: false,
		filled: true,
		desc: "معطر مفارش وجو يجمع انتعاش البرغموت مع قاعدة دافئة من العود.",
	},
	{
		id: "p-38",
		sku: "ABY-0261",
		en: "Linen Travel Abaya — Stone",
		ar: "عباية سفر كتان — حجري",
		price: 460,
		stock: 3,
		status: "live",
		category: "clothing",
		updated: "2026-12-04",
		featured: false,
		filled: false,
		desc: "عباية عملية مقاومة للتجعّد بجيوب مخفية مناسبة للسفر.",
	},
	{
		id: "p-39",
		sku: "DAT-0356",
		en: "Safawi Dates Family Pack 3kg",
		ar: "تمر صفاوي عبوة عائلية ٣ كجم",
		price: 215,
		stock: 30,
		status: "live",
		category: "dates",
		updated: "2026-11-21",
		featured: false,
		filled: true,
		desc: "تمر صفاوي طري داكن اللون غني بالمعادن في عبوة عائلية محكمة.",
	},
	{
		id: "p-40",
		sku: "COF-0459",
		en: "Decaf Spiced Qahwa 250g",
		ar: "قهوة سعودية منزوعة الكافيين ٢٥٠ جم",
		price: 140,
		stock: 0,
		status: "oos",
		category: "coffee",
		updated: "2026-11-20",
		featured: false,
		filled: false,
		desc: "قهوة سعودية بالهيل منزوعة الكافيين للاستمتاع بها في الأمسيات.",
	},
];

export function createInitialProducts(): Product[] {
	return PRODUCT_SEEDS.map((seed) => ({
		id: seed.id,
		sku: seed.sku,
		name: { en: seed.en, ar: seed.ar },
		price: seed.price,
		stock: seed.stock,
		status: seed.status,
		category: seed.category,
		updated: seed.updated,
		featured: seed.featured,
		description: seed.filled ? seed.desc : "",
		draftDescription: seed.desc,
		descState: seed.filled ? "done" : "queued",
	}));
}

const copy = {
	en: {
		brand: "Moe's store",
		brandMark: "M",
		workspace: "Store workspace",
		ownerRole: "Owner",
		roles: {
			petra: "Runs 5 squads",
			alexandria: "Catalog",
			pisa: "Orders",
			giza: "Inventory",
			kyoto: "Support",
		},
		title: "Products",
		subtitle: "Edit prices, stock and agent descriptions in one grid.",
		demoBadge: "Demo data",
		search: "Search products",
		addProduct: "Add product",
		viewPickerLabel: "Product view",
		views: {
			all: "All",
			live: "Live",
			draft: "Draft",
			oos: "Out of stock",
		},
		cols: {
			product: "Product",
			sku: "SKU",
			price: "Price",
			stock: "Stock",
			status: "Status",
			category: "Category",
			updated: "Updated",
			featured: "Featured",
			arabicDesc: "Arabic description",
		},
		status: {
			live: "Live",
			draft: "Draft",
			oos: "Out of stock",
		},
		category: {
			perfume: "Perfume",
			clothing: "Clothing",
			dates: "Dates",
			coffee: "Coffee",
		},
		lowStock: "Low",
		setStatus: "Set status",
		setStatusConfirm: (n: number) =>
			n === 1 ? "Set status of 1 selected product to Live" : `Set status of ${n} selected products to Live`,
		changePrice: "Change price",
		changePriceConfirm: (n: number) =>
			n === 1
				? "Add SAR 10 to the price of 1 selected product"
				: `Add SAR 10 to the price of ${n} selected products`,
		askAlexandria: "Ask Alexandria to write descriptions",
		delete: "Delete",
		deleteConfirm: (n: number) =>
			n === 1 ? "Delete 1 selected product from the catalog" : `Delete ${n} selected products from the catalog`,
		rowMenu: {
			open: "Open",
			duplicate: "Duplicate",
			copySku: "Copy SKU",
			deleteMany: (n: number) => (n === 1 ? "Delete product" : `Delete ${n} products`),
		},
		emptyTitle: "No products match these filters",
		emptyDesc: "Clear or adjust a filter to see all products.",
		clearFilters: "Clear filters",
		newProduct: (n: number) => `New product ${n}`,
		newProductDesc: "وصف عربي مقترح للمنتج الجديد جاهز للمراجعة والنشر.",
	},
	ar: {
		brand: "متجر مهند",
		brandMark: "م",
		workspace: "مساحة المتجر",
		ownerRole: "المالك",
		roles: {
			petra: "تدير ٥ فرق",
			alexandria: "الكتالوج",
			pisa: "الطلبات",
			giza: "المخزون",
			kyoto: "الدعم",
		},
		title: "المنتجات",
		subtitle: "عدّل الأسعار والمخزون وأوصاف الوكيل في جدول واحد.",
		demoBadge: "بيانات تجريبية",
		search: "ابحث في المنتجات",
		addProduct: "إضافة منتج",
		viewPickerLabel: "عرض المنتجات",
		views: {
			all: "الكل",
			live: "نشط",
			draft: "مسودة",
			oos: "نفد المخزون",
		},
		cols: {
			product: "المنتج",
			sku: "الرمز",
			price: "السعر",
			stock: "المخزون",
			status: "الحالة",
			category: "الفئة",
			updated: "آخر تحديث",
			featured: "مميز",
			arabicDesc: "الوصف العربي",
		},
		status: {
			live: "نشط",
			draft: "مسودة",
			oos: "نفد المخزون",
		},
		category: {
			perfume: "عطور",
			clothing: "ملابس",
			dates: "تمور",
			coffee: "قهوة",
		},
		lowStock: "منخفض",
		setStatus: "تعيين الحالة",
		setStatusConfirm: (n: number) =>
			n === 1
				? "تعيين حالة منتج واحد إلى نشط"
				: `تعيين حالة ${new Intl.NumberFormat("ar-EG-u-nu-arab").format(n)} منتجات إلى نشط`,
		changePrice: "تغيير السعر",
		changePriceConfirm: (n: number) =>
			n === 1
				? `إضافة ${new Intl.NumberFormat("ar-EG-u-nu-arab").format(10)} ر.س. إلى سعر منتج واحد`
				: `إضافة ${new Intl.NumberFormat("ar-EG-u-nu-arab").format(10)} ر.س. إلى سعر ${new Intl.NumberFormat("ar-EG-u-nu-arab").format(n)} منتجات`,
		askAlexandria: "اطلب من الإسكندرية كتابة الأوصاف",
		delete: "حذف",
		deleteConfirm: (n: number) =>
			n === 1
				? "حذف منتج واحد من الكتالوج"
				: `حذف ${new Intl.NumberFormat("ar-EG-u-nu-arab").format(n)} منتجات من الكتالوج`,
		rowMenu: {
			open: "فتح",
			duplicate: "تكرار",
			copySku: "نسخ الرمز",
			deleteMany: (n: number) =>
				n === 1 ? "حذف المنتج" : `حذف ${new Intl.NumberFormat("ar-EG-u-nu-arab").format(n)} منتجات`,
		},
		emptyTitle: "لا توجد منتجات تطابق هذه التصفيات",
		emptyDesc: "امسح تصفية أو عدّلها لعرض جميع المنتجات.",
		clearFilters: "مسح التصفيات",
		newProduct: (n: number) => `منتج جديد ${new Intl.NumberFormat("ar-EG-u-nu-arab").format(n)}`,
		newProductDesc: "وصف عربي مقترح للمنتج الجديد جاهز للمراجعة والنشر.",
	},
} as const;

function prefersReducedMotion(): boolean {
	return (
		typeof window !== "undefined" &&
		typeof window.matchMedia === "function" &&
		window.matchMedia("(prefers-reduced-motion: reduce)").matches
	);
}

function nextProductNumber(rows: readonly Product[]): number {
	let maxNum = 0;
	for (const row of rows) {
		const match = /^p-(\d+)$/.exec(row.id);
		if (match) {
			const parsed = Number.parseInt(match[1]!, 10);
			if (Number.isSafeInteger(parsed) && parsed > maxNum) {
				maxNum = parsed;
			}
		}
	}
	return maxNum + 1;
}

export type ProductsProps = {
	locale?: Locale;
	links?: AppShellProps["links"];
	initialProducts?: Product[];
};

export function Products({ locale = "en", links, initialProducts }: ProductsProps) {
	const t = copy[locale];
	const ar = locale === "ar";
	const numberFmt = useMemo(() => new Intl.NumberFormat(ar ? "ar-EG-u-nu-arab" : "en-US"), [ar]);

	const [products, setProducts] = useState<Product[]>(() => initialProducts ?? createInitialProducts());
	const nextProductNumberRef = useRef<number | null>(null);
	if (nextProductNumberRef.current === null) {
		nextProductNumberRef.current = nextProductNumber(products);
	}
	const [view, setView] = useState<ProductView>("all");
	const [viewMenuOpen, setViewMenuOpen] = useState(false);
	const [searchQuery, setSearchQuery] = useState("");
	const [filters, setFilters] = useState<ColumnFilter[]>([]);
	const [columnOrder, setColumnOrder] = useState<string[]>([
		"product",
		"sku",
		"price",
		"stock",
		"status",
		"category",
		"updated",
		"featured",
		"arabicDesc",
	]);
	const [density, setDensity] = useState<RecordTableDensity>("comfortable");
	const [hiddenColumns, setHiddenColumns] = useState<string[]>(["sku"]);
	const [selection, setSelection] = useState<string[]>([]);
	const [cellStatus, setCellStatus] = useState<Record<string, CellSaveStatus>>({});
	const [agentRunning, setAgentRunning] = useState(false);

	const agentTimersRef = useRef(new Set<ReturnType<typeof setTimeout>>());
	const saveTimersRef = useRef<ReturnType<typeof setTimeout>[]>([]);
	const productsRef = useRef(products);
	productsRef.current = products;
	const failedOnceRef = useRef(false);

	const clearAgentTimers = useCallback(() => {
		for (const id of agentTimersRef.current) clearTimeout(id);
		agentTimersRef.current.clear();
	}, []);

	useEffect(
		() => () => {
			clearAgentTimers();
			for (const id of saveTimersRef.current) clearTimeout(id);
		},
		[clearAgentTimers],
	);

	const pauseAgentRun = useCallback(() => {
		clearAgentTimers();
		setAgentRunning(false);
		setProducts((prev) => prev.map((p) => (p.descState === "running" ? { ...p, descState: "queued" } : p)));
	}, [clearAgentTimers]);

	const startAgentRun = useCallback(
		(targetRowIds?: string[]) => {
			pauseAgentRun();
			const targetSet = targetRowIds && targetRowIds.length > 0 ? new Set(targetRowIds) : null;

			if (prefersReducedMotion()) {
				setAgentRunning(false);
				setProducts((prev) =>
					prev.map((p) => {
						const match = targetSet ? targetSet.has(p.id) : p.descState !== "done";
						if (!match) return p;
						return { ...p, description: p.draftDescription, descState: "done" };
					}),
				);
				return;
			}

			const current = productsRef.current;
			const idsToRun = current
				.filter((p) =>
					targetSet
						? targetSet.has(p.id)
						: p.descState === "queued" || p.descState === "failed" || p.descState === "running",
				)
				.map((p) => p.id);
			if (idsToRun.length === 0) {
				setAgentRunning(false);
				return;
			}
			const runSet = new Set(idsToRun);
			const firstId = idsToRun[0];
			setAgentRunning(true);
			setProducts((prev) =>
				prev.map((p) => {
					if (!runSet.has(p.id)) return p;
					if (p.id === firstId) return { ...p, description: "", descState: "running" };
					return { ...p, description: "", descState: "queued" };
				}),
			);

			const stepMs = 420;
			idsToRun.forEach((rowId, index) => {
				const doneTimer = setTimeout(
					() => {
						const shouldFailOnce = rowId === "p-07" && !failedOnceRef.current;
						if (shouldFailOnce) failedOnceRef.current = true;
						const nextRowId = idsToRun[index + 1];
						setProducts((prev) =>
							prev.map((p) => {
								if (p.id === rowId) {
									if (shouldFailOnce) return { ...p, descState: "failed" };
									return { ...p, description: p.draftDescription, descState: "done" };
								}
								if (nextRowId && p.id === nextRowId && p.descState === "queued") {
									return { ...p, descState: "running" };
								}
								return p;
							}),
						);
						agentTimersRef.current.delete(doneTimer);
						setAgentRunning(agentTimersRef.current.size > 0);
					},
					stepMs * (index + 1),
				);
				agentTimersRef.current.add(doneTimer);
			});
		},
		[pauseAgentRun],
	);

	const handleCellRetry = useCallback((rowId: string) => {
		if (prefersReducedMotion()) {
			setProducts((prev) =>
				prev.map((p) => (p.id === rowId ? { ...p, description: p.draftDescription, descState: "done" } : p)),
			);
			return;
		}
		setAgentRunning(true);
		setProducts((prev) => prev.map((p) => (p.id === rowId ? { ...p, descState: "running" } : p)));
		const timer = setTimeout(() => {
			setProducts((prev) =>
				prev.map((p) => (p.id === rowId ? { ...p, description: p.draftDescription, descState: "done" } : p)),
			);
			agentTimersRef.current.delete(timer);
			setAgentRunning(agentTimersRef.current.size > 0);
		}, 350);
		agentTimersRef.current.add(timer);
	}, []);

	const handleAddProduct = useCallback(() => {
		const num = nextProductNumberRef.current!++;
		setView("all");
		setProducts((prev) => {
			const newProduct: Product = {
				id: `p-${num}`,
				sku: `NEW-${String(num).padStart(4, "0")}`,
				name: { en: copy.en.newProduct(num), ar: copy.ar.newProduct(num) },
				price: 150,
				stock: 12,
				status: "draft",
				category: "perfume",
				updated: "2026-12-07",
				featured: false,
				description: "",
				draftDescription: t.newProductDesc,
				descState: "queued",
			};
			return [newProduct, ...prev];
		});
	}, [t.newProductDesc]);

	const handleCellCommit = useCallback((rowId: string, columnId: string, value: string | boolean) => {
		setProducts((prev) =>
			prev.map((p) => {
				if (p.id !== rowId) return p;
				if (columnId === "price") {
					const next = value === "" ? 0 : Number(value);
					return Number.isNaN(next) ? p : { ...p, price: next };
				}
				if (columnId === "stock") {
					const next = value === "" ? 0 : Number(value);
					return Number.isNaN(next) ? p : { ...p, stock: next };
				}
				if (columnId === "status") return { ...p, status: String(value) as ProductStatus };
				if (columnId === "category") return { ...p, category: String(value) as ProductCategory };
				if (columnId === "updated") return { ...p, updated: String(value) };
				if (columnId === "featured") return { ...p, featured: Boolean(value) };
				return p;
			}),
		);
		const key = `${rowId}:${columnId}`;
		setCellStatus((prev) => ({ ...prev, [key]: "saving" }));
		const timer = setTimeout(() => {
			setCellStatus((prev) => ({ ...prev, [key]: "saved" }));
		}, 160);
		saveTimersRef.current.push(timer);
	}, []);

	const viewCounts = useMemo(() => {
		let live = 0;
		let draft = 0;
		let oos = 0;
		for (const p of products) {
			if (p.status === "live") live += 1;
			else if (p.status === "draft") draft += 1;
			else oos += 1;
		}
		return { all: products.length, live, draft, oos };
	}, [products]);

	const visibleProducts = useMemo(() => {
		const q = searchQuery.trim().toLocaleLowerCase(locale);
		return products.filter((p) => {
			if (view !== "all" && p.status !== view) return false;
			if (!q) return true;
			return (
				p.name[locale].toLocaleLowerCase(locale).includes(q) ||
				p.sku.toLowerCase().includes(q) ||
				p.description.toLocaleLowerCase(locale).includes(q)
			);
		});
	}, [products, view, searchQuery, locale]);

	const columns = useMemo<RecordColumn<Product>[]>(
		() => [
			{
				id: "product",
				header: t.cols.product,
				type: "text",
				width: 180,
				thumbnail: true,
				accessor: (r) => r.name[locale],
			},
			{
				id: "sku",
				header: t.cols.sku,
				type: "text",
				width: 112,
				accessor: (r) => r.sku,
			},
			{
				id: "price",
				header: t.cols.price,
				type: "currency",
				currency: "SAR",
				currencyInHeader: true,
				width: 111,
				editable: true,
				accessor: (r) => r.price,
			},
			{
				id: "stock",
				header: t.cols.stock,
				type: "number",
				width: 88,
				editable: true,
				inputType: "numeric",
				accessor: (r) => r.stock,
				cell: (r) => {
					const formatted = numberFmt.format(r.stock);
					if (r.stock === 0) {
						return (
							<span className="ts-rt-num ts-rt-tag-text" data-tone="danger">
								{formatted}
							</span>
						);
					}
					if (r.stock < 5) {
						return (
							<span className="ts-rt-num ts-rt-tag-text" data-tone="warning">
								{`${formatted} · ${t.lowStock}`}
							</span>
						);
					}
					return <span className="ts-rt-num">{formatted}</span>;
				},
			},
			{
				id: "status",
				header: t.cols.status,
				type: "tag",
				status: true,
				width: 102,
				editable: true,
				accessor: (r) => r.status,
				options: [
					{ value: "live", label: t.status.live, tone: "success" },
					{ value: "draft", label: t.status.draft, tone: "default" },
					{ value: "oos", label: t.status.oos, tone: "danger" },
				],
			},
			{
				id: "category",
				header: t.cols.category,
				type: "tag",
				width: 102,
				editable: true,
				accessor: (r) => r.category,
				options: [
					{ value: "perfume", label: t.category.perfume, tone: "default" },
					{ value: "clothing", label: t.category.clothing, tone: "default" },
					{ value: "dates", label: t.category.dates, tone: "default" },
					{ value: "coffee", label: t.category.coffee, tone: "default" },
				],
			},
			{
				id: "updated",
				header: t.cols.updated,
				type: "date",
				width: 110,
				editable: true,
				accessor: (r) => r.updated,
			},
			{
				id: "featured",
				header: t.cols.featured,
				type: "boolean",
				width: 100,
				editable: true,
				accessor: (r) => r.featured,
			},
			{
				id: "arabicDesc",
				header: t.cols.arabicDesc,
				type: "agent",
				width: 242,
				squadmate: "alexandria",
				accessor: (r) => r.description,
				agentState: (r) => r.descState,
				running: agentRunning,
				onRun: () => startAgentRun(),
				onPause: pauseAgentRun,
			},
		],
		[t, locale, numberFmt, agentRunning, startAgentRun, pauseAgentRun],
	);

	const renderSelectionBar = ({ rowIds }: SelectionBarTarget) => (
		<>
			<Button
				variant="soft"
				size="sm"
				data-agent-confirm={t.setStatusConfirm(rowIds.length)}
				onClick={() => {
					const set = new Set(rowIds);
					setProducts((prev) => prev.map((p) => (set.has(p.id) ? { ...p, status: "live" } : p)));
				}}
			>
				{t.setStatus}
			</Button>
			<Button
				variant="soft"
				size="sm"
				data-agent-confirm={t.changePriceConfirm(rowIds.length)}
				onClick={() => {
					const set = new Set(rowIds);
					setProducts((prev) => prev.map((p) => (set.has(p.id) ? { ...p, price: p.price + 10 } : p)));
				}}
			>
				{t.changePrice}
			</Button>
			<Button variant="soft" size="sm" className="template-products__ask-btn" onClick={() => startAgentRun(rowIds)}>
				<span className="template-products__ask-mate" aria-hidden="true">
					<Squadmate agent="alexandria" state={agentRunning ? "running" : "idle"} size={18} locale={locale} />
				</span>
				<span>{t.askAlexandria}</span>
			</Button>
			<Button
				variant="danger"
				size="sm"
				className="template-products__delete-btn"
				data-agent-confirm={t.deleteConfirm(rowIds.length)}
				onClick={() => {
					const remove = new Set(rowIds);
					setProducts((prev) => prev.filter((p) => !remove.has(p.id)));
					setSelection([]);
				}}
			>
				{t.delete}
			</Button>
		</>
	);

	const renderRowMenu = (target: RowMenuTarget) => (
		<>
			<MenuItem onSelect={() => setSelection([target.rowId])}>{t.rowMenu.open}</MenuItem>
			<MenuItem
				onSelect={() => {
					const num = nextProductNumberRef.current!++;
					setProducts((prev) => {
						const source = prev.find((p) => p.id === target.rowId);
						if (!source) return prev;
						return [
							...prev,
							{
								...source,
								id: `p-${num}`,
								sku: `${source.sku}-COPY`,
								descState: source.descState === "running" ? "queued" : source.descState,
							},
						];
					});
				}}
			>
				{t.rowMenu.duplicate}
			</MenuItem>
			<MenuItem
				onSelect={() => {
					const source = products.find((p) => p.id === target.rowId);
					if (source && typeof navigator !== "undefined" && navigator.clipboard) {
						void navigator.clipboard.writeText(source.sku);
					}
				}}
			>
				{t.rowMenu.copySku}
			</MenuItem>
			<MenuSeparator />
			<MenuItem
				data-agent-confirm={t.deleteConfirm(target.rowIds.length)}
				onSelect={() => {
					const remove = new Set(target.rowIds);
					setProducts((prev) => prev.filter((p) => !remove.has(p.id)));
					setSelection((prev) => prev.filter((id) => !remove.has(id)));
				}}
			>
				{t.rowMenu.deleteMany(target.rowIds.length)}
			</MenuItem>
		</>
	);

	const squad = useMemo<NonNullable<AppShellProps["squad"]>>(
		() => [
			{
				agent: "petra",
				name: squadmateCharacterName("petra", locale),
				roleLabel: t.roles.petra,
				meta: t.roles.petra,
				state: "idle",
				status: "online",
				featured: true,
			},
			{
				agent: "alexandria",
				name: squadmateCharacterName("alexandria", locale),
				roleLabel: t.roles.alexandria,
				state: agentRunning ? "running" : "idle",
				status: "online",
				animated: agentRunning,
			},
			{
				agent: "pisa",
				name: squadmateCharacterName("pisa", locale),
				roleLabel: t.roles.pisa,
				state: "idle",
				status: "online",
			},
			{
				agent: "giza",
				name: squadmateCharacterName("giza", locale),
				roleLabel: t.roles.giza,
				state: "idle",
				status: "online",
			},
			{
				agent: "kyoto",
				name: squadmateCharacterName("kyoto", locale),
				roleLabel: t.roles.kyoto,
				state: "idle",
				status: "idle",
			},
		],
		[locale, t.roles, agentRunning],
	);

	const shellCopy = useMemo(
		() => ({
			...appShellCopy[locale],
			brand: t.brand,
			brandMark: t.brandMark,
			workspace: t.workspace,
			ownerRole: t.ownerRole,
		}),
		[locale, t.brand, t.brandMark, t.workspace, t.ownerRole],
	);

	return (
		<AppShell current="products" locale={locale} copy={shellCopy} links={links} squad={squad}>
			<section className="template-products">
				<PageHeader
					title={t.title}
					subtitle={t.subtitle}
					meta={<Badge tone="default">{t.demoBadge}</Badge>}
					actions={
						<Button variant="solid" className="template-products__add-btn" onClick={handleAddProduct}>
							<Icon name="plus" size={14} />
							<span>{t.addProduct}</span>
						</Button>
					}
				/>
				<Card flush className="template-products__card">
					<div className="ts-rt-head">
						<search className="ts-rt-bar">
							<Menu open={viewMenuOpen} onOpenChange={setViewMenuOpen}>
								<MenuTrigger variant="ghost" className="template-products__view-btn" data-view={view}>
									<span>{t.views[view]}</span>{" "}
									<span className="template-products__view-count">{numberFmt.format(viewCounts[view])}</span>
									<Icon name="updown" size={14} />
								</MenuTrigger>
								<MenuContent>
									<MenuRadioGroup
										aria-label={t.viewPickerLabel}
										value={view}
										onValueChange={(next) => {
											if (next === "all" || next === "live" || next === "draft" || next === "oos") {
												setView(next);
												setViewMenuOpen(false);
											}
										}}
									>
										{(["all", "live", "draft", "oos"] as const).map((key) => (
											<MenuRadioItem key={key} value={key} className="template-products__view-item">
												<span>{t.views[key]}</span>
												<span className="template-products__view-count">
													{numberFmt.format(viewCounts[key])}
												</span>
											</MenuRadioItem>
										))}
									</MenuRadioGroup>
								</MenuContent>
							</Menu>
							<span className="ts-rt-bar__sep" aria-hidden="true" />
							<div className="ts-rt-bar__search">
								<span className="ts-rt-bar__search-icon" aria-hidden="true">
									<Icon name="search" size={16} />
								</span>
								<Input
									type="search"
									className="ts-rt-bar__input"
									aria-label={t.search}
									placeholder={t.search}
									value={searchQuery}
									onValueChange={setSearchQuery}
								/>
							</div>
							<span className="ts-rt-bar__sep" aria-hidden="true" />
							<div className="ts-rt-bar__actions">
								<RecordTable.FilterBar
									columns={columns}
									filters={filters}
									onFiltersChange={setFilters}
									locale={locale}
								/>
								<RecordTable.ColumnsButton
									columns={columns}
									columnOrder={columnOrder}
									onColumnOrderChange={setColumnOrder}
									hiddenColumns={hiddenColumns}
									onHiddenColumnsChange={setHiddenColumns}
									density={density}
									onDensityChange={setDensity}
									locale={locale}
								/>
							</div>
						</search>
					</div>
					<RecordTable
						aria-label={t.title}
						data={visibleProducts}
						getRowId={(r) => r.id}
						columns={columns}
						locale={locale}
						defaultSort={{ columnId: "price", direction: "desc" }}
						filters={filters}
						onFiltersChange={setFilters}
						columnOrder={columnOrder}
						onColumnOrderChange={setColumnOrder}
						hiddenColumns={hiddenColumns}
						onHiddenColumnsChange={setHiddenColumns}
						density={density}
						onDensityChange={setDensity}
						selection={selection}
						onSelectionChange={setSelection}
						onCellCommit={handleCellCommit}
						onCellRetry={handleCellRetry}
						cellStatus={cellStatus}
						selectionBar={renderSelectionBar}
						rowMenu={renderRowMenu}
						maxHeight={560}
						empty={
							<EmptyState
								title={t.emptyTitle}
								description={t.emptyDesc}
								action={
									<Button
										variant="soft"
										size="sm"
										onClick={() => {
											setView("all");
											setSearchQuery("");
											setFilters([]);
										}}
									>
										{t.clearFilters}
									</Button>
								}
							/>
						}
					/>
				</Card>
			</section>
		</AppShell>
	);
}
```

### products.css

```css
.template-products {
	min-inline-size: 0;
}

.template-products > .ts-page-header {
	margin-block-end: var(--ts-space-6);
}

.template-products__add-btn {
	gap: var(--ts-space-1-5);
}

.template-products__card {
	min-inline-size: 0;
}

.template-products__view-btn {
	block-size: var(--ts-control-md);
	padding-inline: var(--ts-space-2-5);
	gap: var(--ts-space-1-5);
	border-radius: var(--ts-radius-md);
	color: var(--ts-text-emphasis);
	font-weight: 500;
	white-space: nowrap;
	flex: none;
}

.template-products__view-count {
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-xs-font-size);
	font-weight: 400;
	font-variant-numeric: tabular-nums;
}

.template-products__view-item {
	justify-content: space-between;
	gap: var(--ts-space-4);
}

.template-products__ask-btn {
	gap: var(--ts-space-1-5);
}

.template-products__ask-mate {
	display: inline-flex;
	align-items: center;
	inline-size: 18px;
	block-size: 18px;
	border-radius: var(--ts-radius-full);
	overflow: hidden;
	flex: none;
}

.template-products__delete-btn {
	margin-inline-start: auto;
}
```

## Layout and responsive behavior

- Desktop (`>= 960px`): `AppShell` sidebar (`248px`) beside the catalog card; Add product sits in `PageHeader`, and the `Card` head holds one single-row search-and-filter bar above the pinned grid.
- Tablet and phone (`<= 959px`): `AppShell` collapses to a top bar with `min-block-size: 56px` (`packages/ui/src/styles/sidebar.css` and `templates/app-shell/app-shell.css`). The search-and-filter bar stays on one row above `40rem` (`640px` at a 16px root); at `<= 40rem`, search takes its own row above the view picker, Filter and Columns (`packages/ui/src/styles/record-table.css`). The grid scrolls horizontally inside the card with zero page overflow.

## Motion

Saved cell marks draw in (`--ts-duration-enter`, 240 ms); selection bar and popovers enter and exit smoothly; reordered columns glide along the inline axis. Under `prefers-reduced-motion: reduce`, the scripted agent run resolves directly to its end states without skeleton shimmer and transitions fade.

## What it shows

A Calm-styled editable product catalog wrapped in `AppShell` using `RecordTable`, with an All/Live/Draft/Out of stock view picker, search, Filter and Columns controls in one rounded bar, inline cell editing, bulk selection actions and an Alexandria agent column for filling Arabic descriptions. Follows [RecordTable](https://github.com/moeghashim/tensquads-ui/blob/main/packages/ui/src/react/RecordTable/RecordTable.md) and the [list layout](https://github.com/moeghashim/tensquads-ui/blob/main/DESIGN.md#42-list-and-table).

## Files

- `Products.tsx` — Renders `Products`, `Product`, `ProductsProps`, `createInitialProducts` (40 sample products) and scripted agent-column handlers; client file (`"use client"`, can be rendered directly from a Next.js App Router server page).
- `products.css` — Catalog card header, view picker count alignment and responsive bar spacing; stylesheet, not a client file.

## Copy it

Copy `templates/products/` and its sibling folder `templates/app-shell/` into your app, keeping both folders beside each other. `Products` renders `AppShell` internally; do not wrap it in another shell. Import both stylesheets after the library styles following the [consumer stylesheet setup](https://github.com/moeghashim/tensquads-ui/blob/main/README.md#styles-locale-and-theme):

```css
@import "../app-shell/app-shell.css";
@import "./products.css";
```

## Data

Sample catalog records (40 products) live in `templates/products/Products.tsx` (`createInitialProducts`). Pass `ProductsProps` to wire live data:

- `locale`: `"en" | "ar"` (defaults to `"en"`).
- `links`: `AppShellProps["links"]` for workspace navigation routes.
- `initialProducts`: `Product[]` (mutable array). Each `Product` has:
  - `id`: `string`
  - `sku`: `string`
  - `name`: `Record<Locale, string>` (`{ en: string; ar: string }`)
  - `price`: `number` (SAR)
  - `stock`: `number`
  - `status`: `ProductStatus` (`"live" | "draft" | "oos"`)
  - `category`: `ProductCategory` (`"perfume" | "clothing" | "dates" | "coffee"`)
  - `updated`: `string` (ISO date string such as `"2026-12-04"`)
  - `featured`: `boolean`
  - `description`: `string`
  - `draftDescription`: `string`
  - `descState`: `AgentCellState` (`"queued" | "running" | "done" | "failed"`)

Replace local state mutations in `handleCellCommit` (`onCellCommit`) with server mutations, and replace `startAgentRun`, `pauseAgentRun` and `handleCellRetry` with your catalog agent API following the [agent column contract](https://github.com/moeghashim/tensquads-ui/blob/main/packages/ui/src/react/RecordTable/RecordTable.md#agent-column). Add product and Duplicate allocate `p-<number>` IDs above the highest initial ID; use backend IDs when persisting.

## Layout

- Desktop (`>= 960px`): `AppShell` sidebar (`248px`) beside the catalog card; Add product sits in `PageHeader`, and the `Card` head holds one single-row search-and-filter bar above the pinned grid.
- Tablet and phone (`<= 959px`): `AppShell` collapses to a top bar with `min-block-size: 56px` (`packages/ui/src/styles/sidebar.css` and `templates/app-shell/app-shell.css`). The search-and-filter bar stays on one row above `40rem` (`640px` at a 16px root); at `<= 40rem`, search takes its own row above the view picker, Filter and Columns (`packages/ui/src/styles/record-table.css`). The grid scrolls horizontally inside the card with zero page overflow.

## Motion and reduced motion

Saved cell marks draw in (`--ts-duration-enter`, 240 ms); selection bar and popovers enter and exit smoothly; reordered columns glide along the inline axis. Under `prefers-reduced-motion: reduce`, the scripted agent run resolves directly to its end states without skeleton shimmer and transitions fade.

## Right to left

Set `lang="ar" dir="rtl"` on `<html>` and pass `locale="ar"`. The pinned first column, arrow-key navigation, column reordering, SAR formatting (Arabic-Indic digits) and agent states mirror automatically.

## Accessibility

- The grid, search field, view picker, filter controls, row menu and selection bar each have localized accessible names.
- Money, bulk-publish, and delete actions carry `data-agent-confirm` with the affected row count so agent bridges require human confirmation (PLAN.md D31):
  - **Set status** in the selection bar: bulk-publishes selected products to `"live"`.
  - **Change price** in the selection bar: bulk-adds SAR 10 to the price of selected products.
  - **Delete** in the selection bar and row menu: deletes selected products from the catalog.
  - Inline edits in the `price` currency column also carry `RecordTable`'s built-in `data-agent-confirm`.
- Keyboard: arrow keys move between cells; Enter, F2 or typing edits inline; Enter commits and moves down; Tab commits and moves inline-end; Escape cancels; Shift+F10 opens the row menu.
