// Onboarding demo design comps generator.
// Run: node apps/preview/.impeccable/mocks/onboarding-demo/onboarding-demo.mjs
// Writes 22 static HTML comps into this folder.

import { mkdirSync, writeFileSync } from "node:fs";
import {
	buildBurgersMenuPage,
	buildCafeMenuPage,
	buildCantinaMenuPage,
	buildFlowStoryboardPage,
	buildIndexPage,
	buildInterviewPage,
	buildResearchFinishedPage,
	buildResearchLivePage,
	buildWebsitePage,
} from "./pages.mjs";

const DIR = new URL(".", import.meta.url).pathname;
mkdirSync(DIR, { recursive: true });

const MANIFEST = [
	{
		file: "flow-en-light.html",
		group: "overview",
		title: "Full flow storyboard",
		tag: "EN · Light",
		note: "All 5 stages side by side at small scale, linking into each detailed comp.",
		build: () => buildFlowStoryboardPage(),
	},
	{
		file: "interview-en-light.html",
		group: "interview",
		title: "Interview (English)",
		tag: "EN · Light",
		note: "Petra centred at top, 3 calm questions with quick-reply chips, progress track, working composer.",
		build: () => buildInterviewPage({ locale: "en", theme: "light" }),
	},
	{
		file: "interview-ar-light.html",
		group: "interview",
		title: "Interview (Arabic RTL)",
		tag: "AR · Light",
		note: "Mirrored RTL interview with natural Arabic copy and Arabic squadmate names.",
		build: () => buildInterviewPage({ locale: "ar", theme: "light" }),
	},
	{
		file: "interview-fallback-en-light.html",
		group: "interview",
		title: "Interview fallback",
		tag: "EN · Light",
		note: "Honest reply when the owner enters 'Syrian restaurant', offering Burgers, Café and Cantina chips.",
		build: () => buildInterviewPage({ locale: "en", theme: "light", fallback: true }),
	},
	{
		file: "squad-panel-en-light.html",
		group: "interview",
		title: "Squad panel expanded",
		tag: "EN · Light",
		note: "Running tasks (Machu, Angkor) with Assign goal, and Scheduled tasks with switches.",
		build: () => buildInterviewPage({ locale: "en", theme: "light", squadOpen: true }),
	},
	{
		file: "research-live-en-light.html",
		group: "research",
		title: "Market research (in progress)",
		tag: "EN · Light",
		note: "Machu streaming counts from maps, delivery apps and reviews while chart skeletons resolve.",
		build: () => buildResearchLivePage({ locale: "en", theme: "light" }),
	},
	{
		file: "research-en-light.html",
		group: "research",
		title: "Market research (finished)",
		tag: "EN · Light",
		note: "Interactive Olaya map with #1 competitor card open, table, price chart, scatter, hours gap, review themes and 3 gap cards.",
		build: () => buildResearchFinishedPage({ locale: "en", theme: "light" }),
	},
	{
		file: "research-ar-light.html",
		group: "research",
		title: "Market research (Arabic RTL)",
		tag: "AR · Light",
		note: "Full Arabic RTL research view with Arabic-Indic digits, mirrored map and natural Arabic insights.",
		build: () => buildResearchFinishedPage({ locale: "ar", theme: "light" }),
	},
	{
		file: "research-en-dark.html",
		group: "research",
		title: "Market research (Dark)",
		tag: "EN · Dark",
		note: "Dark theme verifying D51 raised surfaces and D43 purple-300 chart data marks.",
		build: () => buildResearchFinishedPage({ locale: "en", theme: "dark" }),
	},
	{
		file: "research-390-en-light.html",
		group: "research",
		title: "Market research (390 px)",
		tag: "390 px",
		note: "Phone layout check: stacked cards, scrollable table & hours grid, zero horizontal overflow.",
		build: () => buildResearchFinishedPage({ locale: "en", theme: "light", phone: true }),
	},
	{
		file: "website-build-en-light.html",
		group: "website",
		title: "Website build (mid-build)",
		tag: "EN · Light",
		note: "Angkor assembling the one-page site live: Hero & Story done, Menu building, Location queued.",
		build: () => buildWebsitePage({ locale: "en", theme: "light", done: false, device: "desktop" }),
	},
	{
		file: "website-done-en-light.html",
		group: "website",
		title: "Website done (mobile + why note)",
		tag: "EN · Mobile",
		note: "Finished site in mobile frame with Hero 'Why Angkor built this' research note open.",
		build: () => buildWebsitePage({ locale: "en", theme: "light", done: true, device: "mobile", openWhyId: "hero" }),
	},
	{
		file: "website-ar-light.html",
		group: "website",
		title: "Website done (Arabic RTL)",
		tag: "AR · Light",
		note: "Finished one-page site in Arabic RTL with localized research-tie tags and why notes.",
		build: () => buildWebsitePage({ locale: "ar", theme: "light", done: true, device: "desktop", openWhyId: "hero" }),
	},
	{
		file: "menu-burgers-en-light.html",
		group: "menu",
		title: "Burgers menu (grid + order)",
		tag: "EN · Light",
		note: "Tap-only Burgers kiosk with category tabs, WebP photos, SAR prices and interactive order summary.",
		build: () => buildBurgersMenuPage({ locale: "en", theme: "light", mode: "grid" }),
	},
	{
		file: "menu-burgers-customise-en-light.html",
		group: "menu",
		title: "Burgers customise sheet",
		tag: "EN · Light",
		note: "Classic Smash customisation with SegmentedControls, topping Switches and live Triple+Bacon photo swap.",
		build: () => buildBurgersMenuPage({ locale: "en", theme: "light", mode: "customise" }),
	},
	{
		file: "menu-burgers-checkout-en-light.html",
		group: "menu",
		title: "Burgers checkout & confirmation",
		tag: "EN · Light",
		note: "Order #104 receipt with VAT, SAR total, pickup ETA and Launch stage completion.",
		build: () => buildBurgersMenuPage({ locale: "en", theme: "light", mode: "checkout" }),
	},
	{
		file: "menu-burgers-ar-light.html",
		group: "menu",
		title: "Burgers menu (Arabic RTL)",
		tag: "AR · Light",
		note: "Arabic RTL Burgers kiosk with ar-EG-u-nu-arab SAR currency formatting.",
		build: () => buildBurgersMenuPage({ locale: "ar", theme: "light", mode: "grid" }),
	},
	{
		file: "menu-burgers-en-dark.html",
		group: "menu",
		title: "Burgers menu (Dark)",
		tag: "EN · Dark",
		note: "Dark theme Burgers kiosk with photos and sticky order summary.",
		build: () => buildBurgersMenuPage({ locale: "en", theme: "dark", mode: "grid" }),
	},
	{
		file: "menu-burgers-390-en-light.html",
		group: "menu",
		title: "Burgers menu (390 px)",
		tag: "390 px",
		note: "Single-column phone layout with full-width photo cards and stacked order summary.",
		build: () => buildBurgersMenuPage({ locale: "en", theme: "light", mode: "grid", phone: true }),
	},
	{
		file: "menu-cafe-en-light.html",
		group: "menu",
		title: "Café menu + customise sheet",
		tag: "EN · Light",
		note: "5 specialty drinks grid paired with Matcha customisation (Temp, Milk, Sweetness, Caffeine).",
		build: () => buildCafeMenuPage(),
	},
	{
		file: "menu-cantina-en-light.html",
		group: "menu",
		title: "Cantina menu + dietary filters",
		tag: "EN · Light",
		note: "6 dishes with live Halal/Kosher/Vegan & allergen filters plus Chicken Mole customise sheet.",
		build: () => buildCantinaMenuPage(),
	},
];

for (const item of MANIFEST) {
	const html = item.build();
	writeFileSync(`${DIR}${item.file}`, html, "utf8");
}

const indexHtml = buildIndexPage(MANIFEST);
writeFileSync(`${DIR}index.html`, indexHtml, "utf8");

console.log(`Generated ${MANIFEST.length + 1} HTML pages in ${DIR}`);
