// Components index (/components) redesign comp (v0.5-site 001, D40).
// Run: node apps/preview/.impeccable/mocks/site/components-index.mjs
// Writes components-index-{en-light,en-dark,ar-light}.html.
import { writeFileSync } from "node:fs";
import {
	CATALOG_GROUPS,
	componentPreviewCard,
	fmt,
	icons,
	OPENUI_COUNT,
	page,
	sharedSiteCss,
	siteFooter,
	siteHeader,
	TOTAL_COMPONENTS,
} from "./parts.mjs";

const copy = {
	en: {
		title: "Components",
		lead: `${TOTAL_COMPONENTS} React components for tensquads and <bdi>بنّاء</bdi>. ${OPENUI_COUNT} can also be streamed by an agent as OpenUI.`,
		searchPh: "Filter components…",
		all: "All",
		filterAll: "All",
		filterOpenUI: "OpenUI",
		filterReact: "React only",
	},
	ar: {
		title: "المكوّنات",
		lead: `${fmt.num(TOTAL_COMPONENTS, "ar")} مكوّنًا بلغة React لمنصّتَي بنّاء وtensquads. منها ${fmt.num(OPENUI_COUNT, "ar")} يمكن للوكيل بثّها بصيغة OpenUI.`,
		searchPh: "تصفية المكوّنات…",
		all: "الكل",
		filterAll: "الكل",
		filterOpenUI: "OpenUI",
		filterReact: "React فقط",
	},
};

function body(locale, theme) {
	const c = copy[locale];
	const ar = locale === "ar";
	return `${siteHeader({ locale, theme, active: "components" })}
<main class="site-wrap idx-page">
	<header class="idx-hero">
		<div class="idx-hero__copy">
			<h1>${c.title}</h1>
			<p>${c.lead}</p>
		</div>
		<div class="idx-hero__controls">
			<div class="idx-search">
				${icons.search}
				<input type="search" aria-label="${c.searchPh}" placeholder="${c.searchPh}" readonly />
			</div>
			<div data-slot="segmented-control" class="ts-segmented-control idx-type-seg" role="radiogroup" aria-label="${ar ? "تصفية حسب النوع" : "Filter by type"}">
				<button type="button" data-slot="segmented-control-item" class="ts-segmented-control__item is-active" data-checked="">${c.filterAll}</button>
				<button type="button" data-slot="segmented-control-item" class="ts-segmented-control__item" dir="ltr">${c.filterOpenUI}</button>
				<button type="button" data-slot="segmented-control-item" class="ts-segmented-control__item">${c.filterReact}</button>
			</div>
		</div>
	</header>

	<nav class="idx-tabs" aria-label="${ar ? "مجموعات المكوّنات" : "Component groups"}">
		<a class="idx-tab is-active" href="#group-actions" aria-current="page">
			<span>${c.all}</span>
			<span class="idx-tab__count">${fmt.num(TOTAL_COMPONENTS, locale)}</span>
		</a>
		${CATALOG_GROUPS.map(
			(g) => `<a class="idx-tab" href="#group-${g.id}">
			<span>${ar ? g.ar : g.en}</span>
			<span class="idx-tab__count">${fmt.num(g.items.length, locale)}</span>
		</a>`,
		).join("")}
	</nav>

	<div class="idx-sections">
		${CATALOG_GROUPS.map(
			(g) => `<section class="idx-section" id="group-${g.id}">
			<header class="idx-section__head">
				<div class="idx-section__title">
					<h2>${ar ? g.ar : g.en}</h2>
					<span class="idx-tab__count">${fmt.num(g.items.length, locale)}</span>
				</div>
				<p>${ar ? g.leadAr : g.leadEn}</p>
			</header>
			<div class="idx-grid">
				${g.items.map((name) => componentPreviewCard(name, locale)).join("")}
			</div>
		</section>`,
		).join("")}
	</div>
</main>
${siteFooter({ locale })}`;
}

const css = `${sharedSiteCss()}
.idx-page {
	padding-block: var(--ts-space-10) var(--ts-space-14);
	display: grid;
	gap: var(--ts-space-6);
}
.idx-hero {
	display: flex;
	flex-wrap: wrap;
	align-items: flex-end;
	justify-content: space-between;
	gap: var(--ts-space-4) var(--ts-space-6);
}
.idx-hero__copy { display: grid; gap: var(--ts-space-2); }
.idx-hero h1 {
	margin: 0;
	color: var(--ts-text-emphasis);
	font-size: var(--ts-heading-3xl-font-size);
	line-height: var(--ts-heading-3xl-line-height);
	font-weight: var(--ts-heading-3xl-font-weight);
	letter-spacing: var(--ts-heading-3xl-letter-spacing);
}
.idx-hero p {
	margin: 0;
	max-inline-size: 56ch;
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-md-font-size);
	line-height: var(--ts-text-md-line-height);
}
.idx-hero__controls {
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	gap: var(--ts-space-2-5);
}
.idx-search {
	display: flex;
	align-items: center;
	gap: var(--ts-space-2);
	inline-size: 14.5rem;
	block-size: var(--ts-control-lg);
	padding-inline: var(--ts-space-3);
	border: 1px solid var(--ts-border);
	border-radius: var(--ts-radius-full);
	background: var(--ts-surface);
	color: var(--ts-text-secondary);
}
.idx-search svg { inline-size: var(--ts-icon-xs); block-size: var(--ts-icon-xs); flex: none; }
.idx-search input {
	all: unset;
	min-inline-size: 0;
	flex: 1;
	font-size: var(--ts-text-sm-font-size);
	color: var(--ts-text);
}
.idx-search input::placeholder { color: var(--ts-text-tertiary); }
.idx-type-seg .ts-segmented-control__item {
	font-size: var(--ts-text-xs-font-size);
	font-weight: 500;
}

/* Group tabs bar */
.idx-tabs {
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	gap: var(--ts-space-2);
	padding-block: var(--ts-space-3);
	border-block: 1px solid var(--ts-border-subtle);
}
.idx-tab {
	display: inline-flex;
	align-items: center;
	gap: var(--ts-space-2);
	padding: var(--ts-space-1-5) var(--ts-space-3);
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-full);
	background: var(--ts-surface);
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-xs-font-size);
	font-weight: 500;
	text-decoration: none;
	white-space: nowrap;
	transition: background-color var(--ts-duration-basic) var(--ts-ease-basic), color var(--ts-duration-basic) var(--ts-ease-basic);
}
.idx-tab:hover { background: var(--ts-primary-soft); color: var(--ts-text-emphasis); }
.idx-tab.is-active {
	border-color: transparent;
	background: var(--ts-primary-solid);
	color: var(--ts-text-inverse);
}
.idx-tab__count {
	display: inline-flex;
	align-items: center;
	justify-content: center;
	min-inline-size: 1.35rem;
	padding-inline: var(--ts-space-1-5);
	border-radius: var(--ts-radius-full);
	background: var(--ts-surface-secondary);
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-2xs-font-size);
	font-variant-numeric: tabular-nums;
}
.idx-tab.is-active .idx-tab__count {
	background: var(--ts-alpha-20);
	color: var(--ts-text-inverse);
}

/* Group sections & 3-column live preview grid */
.idx-sections { display: grid; gap: var(--ts-space-12); }
.idx-section { display: grid; gap: var(--ts-space-4); scroll-margin-block-start: var(--ts-space-16); }
.idx-section__head {
	display: flex;
	flex-wrap: wrap;
	align-items: baseline;
	justify-content: space-between;
	gap: var(--ts-space-1) var(--ts-space-4);
}
.idx-section__title { display: flex; align-items: center; gap: var(--ts-space-2-5); }
.idx-section__head h2 {
	margin: 0;
	color: var(--ts-text-emphasis);
	font-size: var(--ts-heading-lg-font-size);
	line-height: var(--ts-heading-lg-line-height);
	font-weight: var(--ts-heading-lg-font-weight);
}
.idx-section__head p {
	margin: 0;
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-sm-font-size);
}
.idx-grid {
	display: grid;
	grid-template-columns: repeat(3, minmax(0, 1fr));
	gap: var(--ts-space-4);
}

@media (max-width: 64rem) {
	.idx-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 40rem) {
	.idx-page { padding-block: var(--ts-space-6) var(--ts-space-10); }
	.idx-hero h1 { font-size: var(--ts-heading-2xl-font-size); line-height: var(--ts-heading-2xl-line-height); }
	.idx-hero__controls { inline-size: 100%; }
	.idx-search { inline-size: 100%; }
	.idx-tabs { flex-wrap: nowrap; overflow-x: auto; scrollbar-width: none; }
	.idx-grid { grid-template-columns: minmax(0, 1fr); }
}
`;

const out = (name) => new URL(name, import.meta.url);
for (const [locale, theme] of [
	["en", "light"],
	["en", "dark"],
	["ar", "light"],
]) {
	writeFileSync(
		out(`components-index-${locale}-${theme}.html`),
		page({
			title: `Components — Index comp (${locale}, ${theme})`,
			locale,
			theme,
			css,
			body: body(locale, theme),
		}),
	);
}
