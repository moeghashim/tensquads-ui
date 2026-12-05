// Site layout system comps (D50).
// Generates 16 static HTML comps demonstrating the shared full-bleed shell,
// unified three-column docs layout, index layout (no right rail), demo layout
// (no sidebar), Nodes builder layout (shared site header + builder toolbar),
// breakpoints (1920, 1440, 1024, 390), dark theme and Arabic RTL.
//
// Run: node apps/preview/.impeccable/mocks/site-layout/site-layout.mjs
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import {
	approvalCardMarkup,
	CATALOG_GROUPS,
	componentPreviewCard,
	fmt,
	icons,
	INSTALL_CMD,
	logoDarkUri,
	logoLightUri,
	mate,
	mateName,
	OPENUI_SET,
	page,
	R,
	sharedSiteCss,
} from "../site/parts.mjs";

const read = (p) => readFileSync(`${R}/${p}`, "utf8");
const tokensJson = JSON.parse(read("design/tokens.json"));
const dashDataEn = JSON.parse(read("apps/preview/src/fixtures/dashboard-data.fixture.en.json"));

const extraIcons = {
	expand: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>',
	store: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l2-5h14l2 5M4 9v11h16V9M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0"/></svg>',
	external: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M14 5h5v5M19 5l-9 9M10 6H6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-4"/></svg>',
	pause: '<svg aria-hidden="true" viewBox="0 0 16 16" fill="currentColor"><rect x="4" y="3.5" width="2.5" height="9" rx="0.8"/><rect x="9.5" y="3.5" width="2.5" height="9" rx="0.8"/></svg>',
	play: '<svg aria-hidden="true" viewBox="0 0 16 16" fill="currentColor"><path d="M5 3.6a.6.6 0 0 1 .9-.52l7 4.4a.6.6 0 0 1 0 1.04l-7 4.4A.6.6 0 0 1 5 12.4V3.6Z"/></svg>',
	tidy: '<svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="2.5" width="4.5" height="4.5" rx="1"/><rect x="9.5" y="2.5" width="4.5" height="4.5" rx="1"/><rect x="9.5" y="9" width="4.5" height="4.5" rx="1"/><path d="M6.5 4.75h3M6.5 4.75c1.5 0 1.5 6.5 3 6.5"/></svg>',
	dots: '<svg aria-hidden="true" viewBox="0 0 16 16" fill="currentColor"><circle cx="3.5" cy="8" r="1.25"/><circle cx="8" cy="8" r="1.25"/><circle cx="12.5" cy="8" r="1.25"/></svg>',
	plus: '<svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M8 3.5v9M3.5 8h9"/></svg>',
	hand: '<svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5.5 8V3.5a1 1 0 1 1 2 0V7m0-4.5a1 1 0 1 1 2 0V7m0-3a1 1 0 1 1 2 0v4.5a4 4 0 0 1-4 4H7a3.5 3.5 0 0 1-3-1.7L2.6 8.6a1 1 0 0 1 1.6-1.2L5.5 9"/></svg>',
	cursor: '<svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="m3.5 2.5 9 4.2-4 1.3-1.3 4-3.7-9.5Z"/></svg>',
	undo: '<svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 6H10a3.5 3.5 0 1 1 0 7H7.5M4.5 6l2.5-2.5M4.5 6l2.5 2.5"/></svg>',
	redo: '<svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M11.5 6H6a3.5 3.5 0 1 0 0 7h2.5M11.5 6 9 3.5M11.5 6 9 8.5"/></svg>',
	branch: '<svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="4" cy="4" r="1.5"/><circle cx="12" cy="4" r="1.5"/><circle cx="12" cy="12" r="1.5"/><path d="M5.5 4h5M4 5.5V9a3 3 0 0 0 3 3h3.5"/></svg>',
	agent: '<svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><path d="m8 2 1.8 4.2L14 8l-4.2 1.8L8 14l-1.8-4.2L2 8l4.2-1.8L8 2Z"/></svg>',
	userCheck: '<svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="6.5" cy="5" r="2.2"/><path d="M2.5 13a4 4 0 0 1 8 0M10.5 8.5l1.5 1.5 2.5-3"/></svg>',
	end: '<svg aria-hidden="true" viewBox="0 0 16 16" fill="currentColor"><rect x="4" y="4" width="8" height="8" rx="1.5"/></svg>',
	tool: '<svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M10.5 3a3 3 0 0 0-2.8 4L3 11.7a1.2 1.2 0 1 0 1.7 1.7L9.4 8.7A3 3 0 1 0 10.5 3Z"/></svg>',
	data: '<svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M3 5h10M3 8h10M3 11h6"/></svg>',
	note: '<svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 3h9v7.5L10 13H3.5V3Z"/><path d="M10 10.5V13"/></svg>',
	dup: '<svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="5.5" y="5.5" width="7.5" height="7.5" rx="1.5"/><path d="M10.5 5.5V4A1.5 1.5 0 0 0 9 2.5H4A1.5 1.5 0 0 0 2.5 4v5A1.5 1.5 0 0 0 4 10.5h1.5"/></svg>',
	trash: '<svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 4.5h10M6 4.5V3h4v1.5M4.5 4.5l.7 8.5h5.6l.7-8.5"/></svg>',
	info: '<svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="8" r="6"/><path d="M8 7.5v3.5M8 5.2h.01"/></svg>',
};

// ---------------------------------------------------------------------------
// Shared full-bleed header & footer (no centered max-width box)
// ---------------------------------------------------------------------------
function fullBleedHeader({ locale, theme, active = "" }) {
	const ar = locale === "ar";
	const brand = ar ? "نظام التصميم" : "Design system";
	const nav = [
		{ id: "foundations", label: ar ? "الأسس" : "Foundations" },
		{ id: "components", label: ar ? "المكوّنات" : "Components" },
		{ id: "templates", label: ar ? "القوالب" : "Templates" },
		{ id: "nodes", label: ar ? "العُقَد" : "Nodes" },
		{ id: "chat", label: ar ? "المحادثة" : "Chat" },
		{ id: "get-started", label: ar ? "البدء" : "Get started" },
	];
	const nextLocale = ar ? "en" : "ar";
	const nextLocaleLabel = ar ? "English" : "العربية";
	const themeModes = [
		{ id: "light", label: ar ? "فاتحة" : "Light", svg: icons.sun },
		{ id: "dark", label: ar ? "داكنة" : "Dark", svg: icons.moon },
		{ id: "system", label: ar ? "النظام" : "System", svg: icons.monitor },
	];
	return `<header class="sl-header">
	<div class="sl-header__inner">
		<div class="sl-header__start">
			<button type="button" data-slot="button" class="ts-button ts-button--ghost ts-button--sm sl-menu-btn" aria-label="${ar ? "القائمة" : "Menu"}">
				<span class="ic ic--sm">${icons.menu}</span>
			</button>
			<a class="site-brand" href="#">
				<img src="${logoLightUri}" alt="" />
				<img class="theme-mark-dark" src="${logoDarkUri}" alt="" />
				<span>${brand}</span>
			</a>
		</div>
		<nav class="site-nav sl-header__nav" aria-label="${ar ? "التنقل الرئيسي" : "Primary navigation"}">
			${nav.map((n) => `<a href="#"${n.id === active ? ' aria-current="page"' : ""}>${n.label}</a>`).join("")}
		</nav>
		<div class="site-controls sl-header__end">
			<button type="button" data-slot="button" class="ts-button ts-button--ghost ts-button--sm site-search-button sl-search-btn" aria-label="${ar ? "بحث" : "Search"}">
				${icons.search}
				<span class="sl-search-btn__label">${ar ? "بحث" : "Search"}</span>
				<kbd class="sl-search-btn__kbd" dir="ltr">⌘K</kbd>
			</button>
			<button type="button" data-slot="button" class="ts-button ts-button--ghost ts-button--sm sl-lang-btn" lang="${nextLocale}">${nextLocaleLabel}</button>
			<div data-slot="segmented-control" class="ts-segmented-control site-theme" role="radiogroup" aria-label="${ar ? "السمة" : "Theme"}">
				${themeModes
					.map(
						(m) =>
							`<button type="button" data-slot="segmented-control-item" class="ts-segmented-control__item${m.id === theme ? " is-active" : ""}" ${m.id === theme ? 'data-checked="" aria-checked="true"' : 'aria-checked="false"'} role="radio" aria-label="${m.label}" title="${m.label}">${m.svg}</button>`,
					)
					.join("")}
			</div>
		</div>
	</div>
</header>`;
}

function fullBleedFooter({ locale }) {
	const ar = locale === "ar";
	return `<footer class="sl-footer">
	<div class="sl-footer__inner">
		<span><bdi>tensquads</bdi> · ${ar ? "نظام التصميم" : "Design system"}</span>
		<nav aria-label="${ar ? "موارد المشروع" : "Project resources"}">
			<a href="#">GitHub</a>
			<a href="#">${ar ? "البدء" : "Get started"}</a>
			<a href="#">${ar ? "شكر وتقدير" : "Credits"}</a>
			<a href="#" dir="ltr">llms.txt</a>
			<a href="#">${ar ? "عرض بصيغة Markdown" : "View as Markdown"}</a>
		</nav>
	</div>
</footer>`;
}

// ---------------------------------------------------------------------------
// Shared left sidebar (one component across Components, Templates, Foundations)
// ---------------------------------------------------------------------------
const TEMPLATE_GROUPS = [
	{
		id: "workspace",
		en: "Workspace",
		ar: "مساحة العمل",
		items: [
			{ id: "app-shell", en: "App shell", ar: "هيكل التطبيق" },
			{ id: "settings", en: "Settings", ar: "الإعدادات" },
		],
	},
	{
		id: "data",
		en: "Data",
		ar: "البيانات",
		items: [
			{ id: "dashboard", en: "Dashboard", ar: "لوحة المؤشرات" },
			{ id: "list", en: "List and table", ar: "القائمة والجدول" },
			{ id: "list-detail", en: "List and detail", ar: "القائمة والتفاصيل" },
		],
	},
	{
		id: "conversation",
		en: "Conversation",
		ar: "المحادثة",
		items: [
			{ id: "chat", en: "Chat", ar: "المحادثة" },
			{ id: "team-board", en: "Team board", ar: "لوحة الفريق" },
		],
	},
];

const FOUNDATION_PAGES = [
	{ id: "guide", en: "Design guide", ar: "دليل التصميم" },
	{ id: "principles", en: "Principles", ar: "المبادئ" },
	{ id: "colour", en: "Colour", ar: "الألوان" },
	{ id: "typography", en: "Typography", ar: "الخطوط" },
	{ id: "spacing", en: "Spacing", ar: "المسافات" },
	{ id: "radius", en: "Radius", ar: "الاستدارة" },
	{ id: "shadow", en: "Shadow", ar: "الظلال" },
	{ id: "logo", en: "Logo", ar: "الشعار" },
	{ id: "mascots", en: "Squadmates", ar: "شخصيات الفريق" },
	{ id: "motion", en: "Motion", ar: "الحركة" },
];

// Single catalog source used everywhere in the site-layout comps (sidebar, hero counts, index sections).
const COMPONENT_GROUPS = CATALOG_GROUPS.map((g) =>
	g.id === "data" && !g.items.includes("Timeline") ? { ...g, items: [...g.items, "Timeline"] } : g,
);
const COMPONENT_OPENUI_SET = new Set([...OPENUI_SET, "Timeline"]);
const COMPONENT_TOTAL = COMPONENT_GROUPS.reduce((sum, g) => sum + g.items.length, 0);
const COMPONENT_OPENUI_COUNT = COMPONENT_GROUPS.reduce(
	(sum, g) => sum + g.items.filter((name) => COMPONENT_OPENUI_SET.has(name)).length,
	0,
);

function compCard(name, locale) {
	if (name !== "Timeline") return componentPreviewCard(name, locale);
	const ar = locale === "ar";
	return `<a class="idx-card" href="#">
	<div class="idx-card__head">
		<div class="idx-card__title-row">
			<strong dir="ltr">Timeline</strong>
			<span class="idx-card__pill" dir="ltr">OpenUI</span>
		</div>
		<p>${ar ? "عرض الأحداث المرتّبة زمنيًا مع حالات الخطوات." : "Display ordered events with status tones."}</p>
	</div>
	<div class="idx-card__stage" aria-hidden="true">
		<ul class="pv-tl sl-tl-mini">
			<li><i class="is-ok"></i><span>${ar ? "تأكيد الطلب" : "Order confirmed"}</span><b dir="ltr">09:12</b></li>
			<li><i class="is-info"></i><span>${ar ? "طلب بوليصة الشحن" : "Waybill requested"}</span><b dir="ltr">09:42</b></li>
			<li><i class="is-wait"></i><span>${ar ? "إشعار العميل" : "Customer notice"}</span><b dir="ltr">Pending</b></li>
		</ul>
	</div>
</a>`;
}

function templatesSidebar(locale, activeId = "team-board") {
	const ar = locale === "ar";
	const total = TEMPLATE_GROUPS.reduce((sum, g) => sum + g.items.length, 0);
	return `<aside class="sl-sidebar" aria-label="${ar ? "فهرس القوالب" : "Templates navigation"}">
	<a class="doc-left__all" href="#">
		<span>${ar ? "كل القوالب" : "All templates"}</span>
		<span class="doc-count">${fmt.num(total, locale)}</span>
	</a>
	<nav class="doc-groups" aria-label="${ar ? "مجموعات القوالب" : "Template groups"}">
		${TEMPLATE_GROUPS.map((g) => {
			const expanded = g.items.some((i) => i.id === activeId);
			return `<div class="doc-group${expanded ? " is-open" : ""}">
				<button type="button" class="doc-group__head" aria-expanded="${expanded}">
					<span class="doc-group__name">${ar ? g.ar : g.en}</span>
					<span class="doc-count">${fmt.num(g.items.length, locale)}</span>
					<span class="ic doc-group__chev${expanded ? "" : " flip-rtl"}">${expanded ? icons.chevronDown : icons.chevronEnd}</span>
				</button>
				${
					expanded
						? `<ul class="doc-group__list">
						${g.items
							.map(
								(item) =>
									`<li><a href="#"${item.id === activeId ? ' aria-current="page"' : ""}>${ar ? item.ar : item.en}</a></li>`,
							)
							.join("")}
					</ul>`
						: ""
				}
			</div>`;
		}).join("")}
	</nav>
</aside>`;
}

function componentsSidebar(locale, { activeItem = "", expandedGroup = "data", allActive = false } = {}) {
	const ar = locale === "ar";
	return `<aside class="sl-sidebar" aria-label="${ar ? "فهرس المكوّنات" : "Components navigation"}">
	<div class="doc-search">
		${icons.search}
		<input type="search" aria-label="${ar ? "ابحث في المكوّنات" : "Filter components"}" placeholder="${ar ? "ابحث في المكوّنات" : "Filter components"}" readonly />
		<kbd dir="ltr">/</kbd>
	</div>
	<a class="doc-left__all${allActive ? " is-active" : ""}" href="#"${allActive ? ' aria-current="page"' : ""}>
		<span>${ar ? "كل المكوّنات" : "All components"}</span>
		<span class="doc-count">${fmt.num(COMPONENT_TOTAL, locale)}</span>
	</a>
	<nav class="doc-groups" aria-label="${ar ? "مجموعات المكوّنات" : "Component groups"}">
		${COMPONENT_GROUPS.map((g) => {
			const expanded = g.id === expandedGroup;
			return `<div class="doc-group${expanded ? " is-open" : ""}">
				<button type="button" class="doc-group__head" aria-expanded="${expanded}">
					<span class="doc-group__name">${ar ? g.ar : g.en}</span>
					<span class="doc-count">${fmt.num(g.items.length, locale)}</span>
					<span class="ic doc-group__chev${expanded ? "" : " flip-rtl"}">${expanded ? icons.chevronDown : icons.chevronEnd}</span>
				</button>
				${
					expanded
						? `<ul class="doc-group__list">
						${g.items
							.map(
								(item) =>
									`<li><a href="#"${item === activeItem ? ' aria-current="page"' : ""} dir="ltr">${item}</a></li>`,
							)
							.join("")}
					</ul>`
						: ""
				}
			</div>`;
		}).join("")}
	</nav>
</aside>`;
}

function foundationsSidebar(locale, activeId = "colour") {
	const ar = locale === "ar";
	return `<aside class="sl-sidebar" aria-label="${ar ? "تنقل الأسس" : "Foundations navigation"}">
	<a class="doc-left__all" href="#">
		<span>${ar ? "الأسس" : "Foundations"}</span>
		<span class="doc-count">${fmt.num(FOUNDATION_PAGES.length, locale)}</span>
	</a>
	<nav class="doc-groups" aria-label="${ar ? "صفحات الأسس" : "Foundation pages"}">
		<ul class="sl-flat-list">
			${FOUNDATION_PAGES.map(
				(p) =>
					`<li><a href="#"${p.id === activeId ? ' aria-current="page"' : ""}>${ar ? p.ar : p.en}</a></li>`,
			).join("")}
		</ul>
	</nav>
</aside>`;
}

// ---------------------------------------------------------------------------
// Shared right rail + compact inline disclosure (1024-1279px and below)
// ---------------------------------------------------------------------------
function rightRail({ locale, toc, askLead, copyPromptLabel }) {
	const ar = locale === "ar";
	const onPage = ar ? "في هذه الصفحة" : "On this page";
	const askTitle = ar ? "اطلب من وكيلك" : "Ask your agent";
	return `<aside class="sl-rail" aria-label="${onPage}">
	<div class="doc-toc">
		<div class="doc-toc__head"><span class="ic flip-rtl">${icons.list}</span><span>${onPage}</span></div>
		<nav>
			${toc.map((t) => `<a href="#${t.id}"${t.active ? ' aria-current="location"' : ""}>${t.label}</a>`).join("")}
		</nav>
	</div>
	<section class="doc-agent-card">
		<h3>${askTitle}</h3>
		<p>${askLead}</p>
		<button type="button" data-slot="button" class="ts-button ts-button--solid ts-button--sm ts-button--pill doc-agent-card__btn">
			<span class="ic">${icons.sparkle}</span>
			<span>${copyPromptLabel}</span>
		</button>
	</section>
</aside>`;
}

function inlineTocDisclosure({ locale, toc }) {
	const ar = locale === "ar";
	const onPage = ar ? "في هذه الصفحة" : "On this page";
	return `<details class="sl-toc-inline">
	<summary>
		<span class="ic flip-rtl">${icons.list}</span>
		<span>${onPage}</span>
		<span class="ic sl-toc-inline__chev">${icons.chevronDown}</span>
	</summary>
	<nav aria-label="${onPage}">
		${toc.map((t) => `<a href="#${t.id}"${t.active ? ' aria-current="location"' : ""}>${t.label}</a>`).join("")}
	</nav>
</details>`;
}

// ---------------------------------------------------------------------------
// 1. TEMPLATE PAGE (Team board) — 1440 light, 1440 dark, 1440 ar, 1920, 1024, 390
// ---------------------------------------------------------------------------
const tplCopy = {
	en: {
		crumbRoot: "Templates",
		crumbGroup: "Conversation",
		title: "Team board",
		badge: "15 components",
		summary: "People and squadmates in one live thread, with presence, AgentRuns and a RunWaterfall work pane.",
		copySource: "Copy source",
		copyStyles: "Copy styles",
		copyPage: "Copy page",
		github: "View on GitHub",
		tabs: { preview: "Preview", code: "Code", components: "Components used" },
		widthFit: "Fit",
		widthPhone: "390px",
		expand: "Expand",
		toc: [
			{ id: "overview", label: "Overview", active: true },
			{ id: "when-to-use", label: "When to use" },
			{ id: "components-used", label: "Components used" },
			{ id: "code", label: "Code" },
			{ id: "layout", label: "Layout" },
			{ id: "motion", label: "Motion" },
		],
		askLead: "Paste the prompt into your coding agent to copy TeamBoard and wire your live data.",
		copyPrompt: "Copy prompt",
		copyBtn: "Copy",
		whenTitle: "When to use",
		whenLead: "What Team board is built for, and when another template fits better.",
		useTitle: "Use it when",
		useItems: [
			"People and multiple squadmates collaborate in one shared thread and need to inspect background jobs beside the chat.",
			"Reviewers need live presence, @mention hand-offs, inline AgentRun progress and a RunWaterfall timeline in one workspace.",
		],
		notTitle: "When not to use",
		notItems: [
			"For a 1-on-1 conversation with Petra and inline OpenUI forms, use <strong>Chat</strong> instead.",
			"For reviewing metrics, trends and completed tasks without a live thread, use <strong>Dashboard</strong> instead.",
		],
		compTitle: "Components used",
		compLead: "Every piece of TeamBoard comes from @tensquads/ui/react and the AppShell template. No external UI libraries.",
		compCols: ["Component", "Role in template"],
		compRows: [
			["AppShell / Sidebar", "Workspace chrome with navigation links and the online squad list."],
			["PageHeader", "Board title, subtitle, AvatarStack presence summary and Board rules action."],
			["Avatar & AvatarStack", "People and squadmate presence indicators in the header and thread."],
			["Chat, ChatLog & ChatComposer", "Shared message stream with @mention menu and reply composition."],
			["AgentRun", "Inline step-by-step run card inside squadmate replies and attention queue."],
			["RunWaterfall", "Multi-lane timeline for long background jobs with playhead and step details."],
			["Timeline", "Chronological event log for the selected run."],
			["SegmentedControl & Dialog", "Switches Thread and Live work on phones; opens run Timeline in a sheet."],
			["Card, Badge, Button, Menu & ToastRegion", "Containers, state labels, actions, @mention menu and isolated notices."],
		],
		codeTitle: "Code",
		codeLead: "Copy TeamBoard.tsx and team-board.css into your app, then pass plain data or connect tenchefs.ts.",
		layoutTitle: "Layout and responsive behavior",
		layoutLead: "Side-by-side workspace on desktop, tabbed view on phones, and full logical mirroring in RTL.",
		layoutCols: ["Breakpoint", "Behavior"],
		layoutRows: [
			["Desktop (>= 1024 px)", "Thread and Live work pane sit side by side (minmax(0, 1fr) minmax(20rem, 25rem))."],
			["Phone (< 1024 px)", "SegmentedControl switches between Thread and Live work; Timeline opens in a bottom-sheet Dialog."],
			["Right to left (ar)", "Sidebar, thread alignment, RunWaterfall time axis and directional icons mirror automatically."],
		],
		motionTitle: "Motion",
		motionLead: "Follows D36 motion recipes and D33 squadmate rules.",
		motionRows: [
			["Squadmate", "One performer at a time", "Only the active running squadmate animates; others stay still."],
			["Press", "--ts-duration-press (100ms)", "Action buttons scale to 0.97 with --ts-ease-pop on press."],
			["Enter and exit", "--ts-duration-enter (240ms)", "Bottom-sheet Dialog and @mention Menu enter with --ts-ease-enter."],
		],
		motionNote: "Under prefers-reduced-motion: reduce, squadmates stay still, waterfall growth stops, and transitions fade.",
		preview: {
			brand: "Northstar Goods",
			brandSub: "Workspace",
			brandMark: "N",
			navSection: "Workspace",
			squadSection: "Squad",
			nav: ["Overview", "Team board", "Orders", "Rules"],
			title: "Team board",
			subtitle: "Order fulfillment · People and squadmates in one thread",
			online: "6 online",
			rules: "Board rules",
			moe: "Moe Ghashim",
			moeRole: "Store owner",
			moeInit: "MG",
			viaMoe: "via Moe",
			m1: 'Order <bdi dir="ltr">#1044</bdi> is flagged for express dispatch. <span class="pv-mention">@Pisa</span> prepare the shipment label and confirm Riyadh stock.',
			m2: 'Checking Riyadh stock for <bdi dir="ltr">#1044</bdi> and requesting the express courier waybill.',
			runTitle: "Prepare express dispatch",
			runBadge: "Working",
			runStep1: "Confirm 4 units in Riyadh warehouse",
			runStep2: "Request Aramex express waybill",
			runStep3: "Notify customer with tracking link",
			runProgress: "3 of 5 steps",
			composerPh: "Message the board or type @ to mention…",
			wfTitle: "Express dispatch · #1044",
			wfState: "Working",
			wfElapsed: "18m",
			tlTitle: "Run timeline",
			tl1: "Stock confirmed in Riyadh",
			tl2: "Waybill requested from Aramex",
			tl3: "Awaiting courier pickup slot",
			tabThread: "Thread",
			tabLive: "Live work",
			wsNav: "Workspace navigation",
		},
	},
	ar: {
		crumbRoot: "القوالب",
		crumbGroup: "المحادثة",
		title: "لوحة الفريق",
		badge: "١٥ مكوّنًا",
		summary: "أشخاص وأعضاء الفريق في محادثة واحدة مع حالة الحضور وبطاقات المهام ولوحة العمل الجاري.",
		copySource: "نسخ المصدر",
		copyStyles: "نسخ الأنماط",
		copyPage: "نسخ الصفحة",
		github: "عرض على GitHub",
		tabs: { preview: "معاينة", code: "الشيفرة", components: "المكوّنات المستخدمة" },
		widthFit: "ملاءمة",
		widthPhone: "٣٩٠ بكسل",
		expand: "توسيع",
		toc: [
			{ id: "overview", label: "نظرة عامة", active: true },
			{ id: "when-to-use", label: "متى تستخدمه" },
			{ id: "components-used", label: "المكوّنات المستخدمة" },
			{ id: "code", label: "الشيفرة" },
			{ id: "layout", label: "التخطيط" },
			{ id: "motion", label: "الحركة" },
		],
		askLead: "الصق التوجيه في وكيل البرمجة لنسخ TeamBoard وربطه ببياناتك الحية.",
		copyPrompt: "نسخ التوجيه",
		copyBtn: "نسخ",
		whenTitle: "متى تستخدمه",
		whenLead: "الحالات التي صُمّم لها قالب لوحة الفريق، ومتى يناسب قالب آخر.",
		useTitle: "استخدمه عندما",
		useItems: [
			"يتعاون أشخاص وعدة وكلاء من الفريق في محادثة واحدة مع متابعة المهام الخلفية بجانبها.",
			"يحتاج المراجعون إلى رؤية الحضور الحي والإشارات (@mention) وتقدّم AgentRun ومسار RunWaterfall معًا.",
		],
		notTitle: "متى لا تستخدمه",
		notItems: [
			"لمحادثة فردية مع بترا ونماذج OpenUI المضمنة، استخدم قالب <strong>المحادثة</strong> بدلًا منه.",
			"لمتابعة المؤشرات والاتجاهات والمهام المكتملة دون محادثة حية، استخدم <strong>لوحة المؤشرات</strong> بدلًا منه.",
		],
		compTitle: "المكوّنات المستخدمة",
		compLead: "كل جزء في TeamBoard مبني من @tensquads/ui/react وقالب AppShell دون مكتبات واجهة خارجية.",
		compCols: ["المكوّن", "الدور في القالب"],
		compRows: [
			["AppShell / Sidebar", "هيكل مساحة العمل مع روابط التنقل وقائمة أعضاء الفريق المتصلين."],
			["PageHeader", "عنوان اللوحة والوصف ومجموعة صور الحضور AvatarStack وزر قواعد اللوحة."],
			["Avatar & AvatarStack", "مؤشرات حضور الأشخاص وأعضاء الفريق في الترويسة والمحادثة."],
			["Chat, ChatLog & ChatComposer", "سجل الرسائل المشترك مع قائمة الإشارة @mention وكتابة الردود."],
			["AgentRun", "بطاقة خطوات المهمة داخل ردود الفريق وقائمة المهام الجارية."],
			["RunWaterfall", "مسار زمني متعدد المسارات للمهام الطويلة مع مؤشر الوقت وتفاصيل الخطوات."],
			["Timeline", "سجل زمني مرتّب لأحداث المهمة المحددة."],
			["SegmentedControl & Dialog", "التبديل بين المحادثة والعمل الجاري على الهاتف، وعرض السجل في لوحة سفلية."],
			["Card, Badge, Button, Menu & ToastRegion", "الحاويات وشارات الحالة والأزرار وقائمة الإشارات والإشعارات المعزولة."],
		],
		codeTitle: "الشيفرة",
		codeLead: "انسخ TeamBoard.tsx وteam-board.css إلى تطبيقك ثم مرّر بياناتك أو اربط tenchefs.ts.",
		layoutTitle: "التخطيط والاستجابة",
		layoutLead: "عمودان متجاوران على سطح المكتب، وتبويبان على الهاتف، وانعكاس منطقي كامل في RTL.",
		layoutCols: ["نقطة التوقف", "السلوك"],
		layoutRows: [
			["سطح المكتب (>= ١٠٢٤ بكسل)", "تجاور المحادثة ولوحة العمل الجاري بنمط minmax(0, 1fr) minmax(20rem, 25rem)."],
			["الهاتف (< ١٠٢٤ بكسل)", "يتبدل SegmentedControl بين المحادثة والعمل الجاري ويفتح Timeline في لوحة سفلية."],
			["من اليمين إلى اليسار (ar)", "تنعكس القائمة الجانبية والمحادثة ومحور الزمن في RunWaterfall وأيقونات الاتجاه تلقائيًا."],
		],
		motionTitle: "الحركة",
		motionLead: "يتبع وصفات الحركة D36 وقواعد حركة شخصيات الفريق D33.",
		motionRows: [
			["Squadmate", "شخصية متحركة واحدة", "تتحرك شخصية الوكيل النشط فقط وتبقى بقية الشخصيات ساكنة."],
			["الضغط (Press)", "--ts-duration-press (١٠٠ مللي ثانية)", "تتقلّص أزرار الإجراءات إلى ٠٫٩٧ بمنحنى --ts-ease-pop عند الضغط."],
			["الدخول والخروج", "--ts-duration-enter (٢٤٠ مللي ثانية)", "تظهر اللوحة السفلية وقائمة @mention بمنحنى --ts-ease-enter."],
		],
		motionNote: "عند تفعيل prefers-reduced-motion: reduce تتوقف حركة الشخصيات ونمو الأشرطة وتُستبدل الانتقالات بتلاشي.",
		preview: {
			brand: "متجر النجم",
			brandSub: "مساحة العمل",
			brandMark: "ن",
			navSection: "مساحة العمل",
			squadSection: "الفريق",
			nav: ["نظرة عامة", "لوحة الفريق", "الطلبات", "القواعد"],
			title: "لوحة الفريق",
			subtitle: "تجهيز الطلبات · أشخاص وأعضاء الفريق في محادثة واحدة",
			online: "٦ متصلون",
			rules: "قواعد اللوحة",
			moe: "مهند غشيم",
			moeRole: "مالك المتجر",
			moeInit: "مغ",
			viaMoe: "بواسطة مهند",
			m1: 'الطلب <bdi dir="ltr">#1044</bdi> محدّد للشحن السريع. <span class="pv-mention">@بيزا</span> جهّز بوليصة الشحن وتأكّد من مخزون الرياض.',
			m2: 'أتحقق من مخزون الرياض للطلب <bdi dir="ltr">#1044</bdi> وأطلب بوليصة الشحن السريع.',
			runTitle: "تجهيز الشحن السريع",
			runBadge: "قيد العمل",
			runStep1: "تأكيد توفّر ٤ قطع في مستودع الرياض",
			runStep2: "طلب بوليصة أرامكس السريعة",
			runStep3: "إرسال رابط التتبع إلى العميل",
			runProgress: "٣ من ٥ خطوات",
			composerPh: "اكتب رسالة للفريق أو @ للإشارة…",
			wfTitle: "الشحن السريع · #1044",
			wfState: "قيد العمل",
			wfElapsed: "١٨ د",
			tlTitle: "السجل الزمني",
			tl1: "تم تأكيد المخزون في الرياض",
			tl2: "تم طلب البوليصة من أرامكس",
			tl3: "بانتظار موعد استلام المندوب",
			tabThread: "المحادثة",
			tabLive: "العمل الجاري",
			wsNav: "تنقل مساحة العمل",
		},
	},
};

const TPL_CODE_SNIPPET = `import { TeamBoard } from "./templates/team-board/TeamBoard";
import "./templates/team-board/team-board.css";

export function FulfillmentBoard({ locale }: { locale: "en" | "ar" }) {
  return (
    &lt;TeamBoard
      locale={locale}
      messages={messages}
      runs={activeRuns}
      jobs={backgroundJobs}
      onSendMessage={(text) =&gt; postToBoard(text)}
      onRunAction={(runId, action) =&gt; handleRunAction(runId, action)}
    /&gt;
  );
}`;

function teamBoardDesktopPreview(locale) {
	const p = tplCopy[locale].preview;
	return `<div class="sl-scale-outer" data-scale-host data-natural-width="1280">
	<div class="sl-scale-inner" data-scale-target>
		<div class="pv-desktop">
			<div class="pv-d-sidebar" aria-hidden="true">
				<div class="pv-d-brand">
					<span class="pv-d-brand__mark">${p.brandMark}</span>
					<div>
						<div class="pv-d-brand__name">${p.brand}</div>
						<div class="pv-d-brand__sub">${p.brandSub}</div>
					</div>
				</div>
				<div class="pv-d-section">${p.navSection}</div>
				<div class="pv-d-nav">
					${p.nav.map((label, idx) => `<span class="pv-d-nav__item${idx === 1 ? " is-active" : ""}">${label}</span>`).join("")}
				</div>
				<div class="pv-d-section">${p.squadSection}</div>
				<div class="pv-d-squad">
					<div class="pv-d-squad__row">${mate("petra", 28, "idle")}<div><strong>${mateName("petra", locale)}</strong><span>${locale === "ar" ? "قائدة الفريق" : "Team lead"}</span></div><i class="is-on"></i></div>
					<div class="pv-d-squad__row">${mate("pisa", 24, "running")}<div><strong>${mateName("pisa", locale)}</strong><span>${locale === "ar" ? "الطلبات" : "Orders"}</span></div><i class="is-on"></i></div>
					<div class="pv-d-squad__row">${mate("kyoto", 24, "done")}<div><strong>${mateName("kyoto", locale)}</strong><span>${locale === "ar" ? "الدعم" : "Support"}</span></div><i class="is-on"></i></div>
					<div class="pv-d-squad__row">${mate("giza", 24, "idle")}<div><strong>${mateName("giza", locale)}</strong><span>${locale === "ar" ? "المخزون" : "Inventory"}</span></div><i class="is-on"></i></div>
				</div>
				<div class="pv-d-user">
					<span class="pv-av">${p.moeInit}</span>
					<div><strong>${p.moe}</strong><span>${p.moeRole}</span></div>
				</div>
			</div>
			<div class="pv-d-panel">
				<header class="pv-d-header">
					<div>
						<h3>${p.title}</h3>
						<p>${p.subtitle}</p>
					</div>
					<div class="pv-header__meta">
						<div class="pv-avatars" aria-hidden="true">
							<span class="pv-av">${p.moeInit}</span>
							<span class="pv-av is-mate">${mate("petra", 20, "idle")}</span>
							<span class="pv-av is-mate">${mate("pisa", 20, "running")}</span>
							<span class="pv-av is-mate">${mate("kyoto", 20, "done")}</span>
						</div>
						<span data-slot="badge" class="ts-badge ts-badge--success">${p.online}</span>
						<span class="ts-button ts-button--soft ts-button--sm">${p.rules}</span>
					</div>
				</header>
				<div class="pv-d-workspace">
					<div class="pv-d-thread">
						<div class="pv-msg">
							<span class="pv-av">${p.moeInit}</span>
							<div class="pv-msg__body">
								<div class="pv-msg__head"><strong>${p.moe}</strong><span dir="ltr">09:42</span></div>
								<p>${p.m1}</p>
							</div>
						</div>
						<div class="pv-msg">
							<span class="pv-av is-mate">${mate("pisa", 26, "running")}</span>
							<div class="pv-msg__body">
								<div class="pv-msg__head"><strong>${mateName("pisa", locale)}</strong><span class="pv-via">${p.viaMoe}</span><span dir="ltr">09:42</span></div>
								<p>${p.m2}</p>
								<div class="pv-run">
									<div class="pv-run__head">
										<strong>${p.runTitle}</strong>
										<span data-slot="badge" class="ts-badge ts-badge--info">${p.runBadge}</span>
									</div>
									<div class="pv-run__bar"><i style="inline-size:60%"></i></div>
									<ul class="pv-run__steps">
										<li class="is-done"><span class="ic">${icons.check}</span><span>${p.runStep1}</span></li>
										<li class="is-active"><i class="pv-dot"></i><span>${p.runStep2}</span></li>
										<li><i class="pv-dot pv-dot--muted"></i><span>${p.runStep3}</span></li>
									</ul>
									<div class="pv-run__foot"><span>${p.runProgress}</span><span dir="ltr">00:18</span></div>
								</div>
							</div>
						</div>
						<div class="pv-composer">
							<span>${p.composerPh}</span>
							<span class="pv-composer__send" aria-hidden="true">${icons.arrowEnd}</span>
						</div>
					</div>
					<div class="pv-d-pane">
						<div class="pv-card">
							<div class="pv-card__head">
								<strong>${p.wfTitle}</strong>
								<span data-slot="badge" class="ts-badge ts-badge--info">${p.wfState} · ${p.wfElapsed}</span>
							</div>
							<div class="pv-wf">
								<span class="pv-wf__playhead" aria-hidden="true"></span>
								<div class="pv-wf__row">
									<span class="pv-wf__who">${mate("pisa", 18, "running")}<span>${mateName("pisa", locale)}</span></span>
									<div class="pv-wf__track">
										<i class="is-done" style="inset-inline-start:0%;inline-size:36%"></i>
										<i class="is-run" style="inset-inline-start:36%;inline-size:44%"></i>
									</div>
								</div>
								<div class="pv-wf__row">
									<span class="pv-wf__who">${mate("kyoto", 18, "done")}<span>${mateName("kyoto", locale)}</span></span>
									<div class="pv-wf__track">
										<i class="is-done" style="inset-inline-start:16%;inline-size:48%"></i>
									</div>
								</div>
								<div class="pv-wf__row">
									<span class="pv-wf__who">${mate("giza", 18, "idle")}<span>${mateName("giza", locale)}</span></span>
									<div class="pv-wf__track">
										<i class="is-wait" style="inset-inline-start:56%;inline-size:32%"></i>
									</div>
								</div>
							</div>
						</div>
						<div class="pv-card">
							<div class="pv-card__head"><strong>${p.tlTitle}</strong></div>
							<ul class="pv-tl">
								<li><i class="is-ok"></i><span>${p.tl1}</span><b dir="ltr">09:42</b></li>
								<li><i class="is-info"></i><span>${p.tl2}</span><b dir="ltr">09:43</b></li>
								<li><i class="is-wait"></i><span>${p.tl3}</span><b dir="ltr">09:44</b></li>
							</ul>
						</div>
					</div>
				</div>
			</div>
		</div>
	</div>
</div>`;
}

function teamBoardPhonePreview(locale) {
	const p = tplCopy[locale].preview;
	return `<div class="pv-phone">
	<div class="pv-phone__bar">
		<span class="ic">${icons.menu}</span>
		<strong>${p.brand}</strong>
		<span data-slot="badge" class="ts-badge ts-badge--success">${p.online}</span>
	</div>
	<div class="pv-phone__body">
		<div class="pv-phone__head">
			<h3>${p.title}</h3>
			<div data-slot="segmented-control" class="ts-segmented-control pv-phone__tabs">
				<button type="button" data-slot="segmented-control-item" class="ts-segmented-control__item is-active" data-checked="">${p.tabThread}</button>
				<button type="button" data-slot="segmented-control-item" class="ts-segmented-control__item">${p.tabLive}</button>
			</div>
		</div>
		<div class="pv-msg">
			<span class="pv-av">${p.moeInit}</span>
			<div class="pv-msg__body">
				<div class="pv-msg__head"><strong>${p.moe}</strong><span dir="ltr">09:42</span></div>
				<p>${p.m1}</p>
			</div>
		</div>
		<div class="pv-msg">
			<span class="pv-av is-mate">${mate("pisa", 22, "running")}</span>
			<div class="pv-msg__body">
				<div class="pv-msg__head"><strong>${mateName("pisa", locale)}</strong><span dir="ltr">09:42</span></div>
				<div class="pv-run">
					<div class="pv-run__head">
						<strong>${p.runTitle}</strong>
						<span data-slot="badge" class="ts-badge ts-badge--info">${p.runBadge}</span>
					</div>
					<div class="pv-run__bar"><i style="inline-size:60%"></i></div>
					<div class="pv-run__foot"><span>${p.runProgress}</span><span dir="ltr">00:18</span></div>
				</div>
			</div>
		</div>
		<div class="pv-composer">
			<span>${p.composerPh}</span>
			<span class="pv-composer__send" aria-hidden="true">${icons.arrowEnd}</span>
		</div>
	</div>
</div>`;
}

function templatePageBody({ locale, theme, phonePreview = false }) {
	const c = tplCopy[locale];
	const ar = locale === "ar";
	return `${fullBleedHeader({ locale, theme, active: "templates" })}
<div class="sl-docs sl-docs--article">
	${templatesSidebar(locale, "team-board")}
	<main class="sl-main" id="overview">
		<div class="sl-doc-top sl-prose">
			<nav class="doc-crumb" aria-label="${ar ? "مسار التنقل" : "Breadcrumb"}">
				<a href="#">${c.crumbRoot}</a>
				<span class="ic flip-rtl">${icons.chevronEnd}</span>
				<a href="#">${c.crumbGroup}</a>
				<span class="ic flip-rtl">${icons.chevronEnd}</span>
				<span aria-current="page">${c.title}</span>
			</nav>
			<header class="sl-doc-head">
				<div class="sl-doc-head__title-row">
					<h1>${c.title}</h1>
					<span class="idx-card__pill">${c.badge}</span>
				</div>
				<p class="sl-doc-head__lead">${c.summary}</p>
				<div class="doc-actions">
					<button type="button" data-slot="button" class="ts-button ts-button--solid ts-button--sm ts-button--pill">
						<span class="ic">${icons.copy}</span>
						<span>${c.copySource}</span>
					</button>
					<button type="button" data-slot="button" class="ts-button ts-button--soft ts-button--sm ts-button--pill">
						<span class="ic">${icons.code}</span>
						<span>${c.copyStyles}</span>
					</button>
					<button type="button" data-slot="button" class="ts-button ts-button--outline ts-button--sm ts-button--pill">
						<span class="ic flip-rtl">${icons.doc}</span>
						<span>${c.copyPage}</span>
					</button>
					<a href="#" data-slot="button" class="ts-button ts-button--ghost ts-button--sm ts-button--pill">
						<span>${c.github}</span>
					</a>
				</div>
			</header>
			${inlineTocDisclosure({ locale, toc: c.toc })}
		</div>

		<section class="sl-stage" aria-label="${c.tabs.preview}">
			<div class="sl-stage__bar">
				<div data-slot="segmented-control" class="ts-segmented-control stage-tabs" role="tablist">
					<button type="button" role="tab" aria-selected="true" data-slot="segmented-control-item" class="ts-segmented-control__item is-active" data-checked="">${c.tabs.preview}</button>
					<button type="button" role="tab" aria-selected="false" data-slot="segmented-control-item" class="ts-segmented-control__item">${c.tabs.code}</button>
					<button type="button" role="tab" aria-selected="false" data-slot="segmented-control-item" class="ts-segmented-control__item">${c.tabs.components}</button>
				</div>
				<div class="sl-stage__controls">
					<div data-slot="segmented-control" class="ts-segmented-control stage-seg" aria-label="${ar ? "لغة المعاينة" : "Preview language"}">
						<button type="button" data-slot="segmented-control-item" class="ts-segmented-control__item${!ar ? " is-active" : ""}" ${!ar ? 'data-checked=""' : ""} lang="en">English</button>
						<button type="button" data-slot="segmented-control-item" class="ts-segmented-control__item${ar ? " is-active" : ""}" ${ar ? 'data-checked=""' : ""} lang="ar">العربية</button>
					</div>
					<div data-slot="segmented-control" class="ts-segmented-control stage-seg" aria-label="${ar ? "مظهر المعاينة" : "Preview theme"}">
						<button type="button" data-slot="segmented-control-item" class="ts-segmented-control__item${theme === "light" ? " is-active" : ""}" ${theme === "light" ? 'data-checked=""' : ""} aria-label="${ar ? "فاتح" : "Light"}">${icons.sun}</button>
						<button type="button" data-slot="segmented-control-item" class="ts-segmented-control__item${theme === "dark" ? " is-active" : ""}" ${theme === "dark" ? 'data-checked=""' : ""} aria-label="${ar ? "داكن" : "Dark"}">${icons.moon}</button>
					</div>
					<div data-slot="segmented-control" class="ts-segmented-control stage-seg" aria-label="${ar ? "عرض المعاينة" : "Preview width"}">
						<button type="button" data-slot="segmented-control-item" class="ts-segmented-control__item${!phonePreview ? " is-active" : ""}" ${!phonePreview ? 'data-checked=""' : ""}>${icons.desktop}<span>${c.widthFit}</span></button>
						<button type="button" data-slot="segmented-control-item" class="ts-segmented-control__item${phonePreview ? " is-active" : ""}" ${phonePreview ? 'data-checked=""' : ""}>${icons.phone}<span>${c.widthPhone}</span></button>
					</div>
					<button type="button" data-slot="button" class="ts-button ts-button--outline ts-button--sm sl-expand-btn" aria-label="${c.expand}">
						<span class="ic">${extraIcons.expand}</span>
						<span class="sl-expand-btn__label">${c.expand}</span>
					</button>
				</div>
			</div>
			<div class="sl-stage__canvas">
				${phonePreview ? teamBoardPhonePreview(locale) : teamBoardDesktopPreview(locale)}
			</div>
		</section>

		<section class="doc-sec" id="when-to-use">
			<div class="sl-prose">
				<h2>${c.whenTitle}</h2>
				<p class="doc-sec__lead">${c.whenLead}</p>
			</div>
			<div class="when-grid">
				<article class="when-card">
					<h3>${c.useTitle}</h3>
					<ul>
						${c.useItems.map((item) => `<li><span class="ic when-ok">${icons.check}</span><span>${item}</span></li>`).join("")}
					</ul>
				</article>
				<article class="when-card">
					<h3>${c.notTitle}</h3>
					<ul>
						${c.notItems.map((item) => `<li><span class="ic when-no">${icons.x}</span><span>${item}</span></li>`).join("")}
					</ul>
				</article>
			</div>
		</section>

		<section class="doc-sec" id="components-used">
			<div class="sl-prose">
				<h2>${c.compTitle}</h2>
				<p class="doc-sec__lead">${c.compLead}</p>
			</div>
			<div class="doc-table-wrap">
				<table class="doc-table">
					<thead>
						<tr>${c.compCols.map((col) => `<th scope="col">${col}</th>`).join("")}</tr>
					</thead>
					<tbody>
						${c.compRows
							.map(
								([name, role]) =>
									`<tr><td><a class="doc-comp-link" href="#" dir="ltr">${name}</a></td><td>${role}</td></tr>`,
							)
							.join("")}
					</tbody>
				</table>
			</div>
		</section>

		<section class="doc-sec" id="code">
			<div class="sl-prose">
				<h2>${c.codeTitle}</h2>
				<p class="doc-sec__lead">${c.codeLead}</p>
			</div>
			<div class="code-card">
				<div class="code-card__bar">
					<div class="code-card__files" dir="ltr">
						<span class="code-file is-active">TeamBoard.tsx</span>
						<span class="code-file">team-board.css</span>
						<span class="code-file">tenchefs.ts</span>
					</div>
					<button type="button" class="cmd-bar__copy" aria-label="${c.copyBtn}">${icons.copy}</button>
				</div>
				<div class="code-card__body" dir="ltr">
					<pre><code>${TPL_CODE_SNIPPET}</code></pre>
				</div>
			</div>
		</section>

		<section class="doc-sec" id="layout">
			<div class="sl-prose">
				<h2>${c.layoutTitle}</h2>
				<p class="doc-sec__lead">${c.layoutLead}</p>
			</div>
			<div class="doc-table-wrap">
				<table class="doc-table">
					<thead>
						<tr>${c.layoutCols.map((col) => `<th scope="col">${col}</th>`).join("")}</tr>
					</thead>
					<tbody>
						${c.layoutRows
							.map(([bp, desc]) => `<tr><td><strong>${bp}</strong></td><td>${desc}</td></tr>`)
							.join("")}
					</tbody>
				</table>
			</div>
		</section>

		<section class="doc-sec" id="motion">
			<div class="sl-prose">
				<h2>${c.motionTitle}</h2>
				<p class="doc-sec__lead">${c.motionLead}</p>
			</div>
			<div class="doc-table-wrap">
				<table class="doc-table">
					<thead>
						<tr>
							<th scope="col">${ar ? "الوصفة (D36)" : "Recipe (D36)"}</th>
							<th scope="col">${ar ? "الرمز" : "Token"}</th>
							<th scope="col">${ar ? "السلوك" : "Behavior"}</th>
						</tr>
					</thead>
					<tbody>
						${c.motionRows
							.map(
								([recipe, tok, desc]) =>
									`<tr><td><strong>${recipe}</strong></td><td><code class="doc-type" dir="ltr">${tok}</code></td><td>${desc}</td></tr>`,
							)
							.join("")}
					</tbody>
				</table>
			</div>
			<p class="doc-motion-note sl-prose">${c.motionNote}</p>
		</section>
	</main>
	${rightRail({ locale, toc: c.toc, askLead: c.askLead, copyPromptLabel: c.copyPrompt })}
</div>
${fullBleedFooter({ locale })}
<script>
(function () {
	function fit() {
		document.querySelectorAll("[data-scale-host]").forEach(function (host) {
			var target = host.querySelector("[data-scale-target]");
			var natW = Number(host.getAttribute("data-natural-width") || "1280");
			var avail = host.clientWidth;
			if (!avail || !target) return;
			var scale = Math.min(1, avail / natW);
			target.style.inlineSize = (avail >= natW ? avail : natW) + "px";
			target.style.transform = scale < 1 ? "scale(" + scale + ")" : "none";
			var h = target.offsetHeight;
			host.style.blockSize = Math.ceil(h * scale) + "px";
		});
	}
	fit();
	window.addEventListener("resize", fit);
})();
</script>`;
}

// ---------------------------------------------------------------------------
// 2. COMPONENT PAGE (Timeline) — 1440 en-light, 1440 ar-light
// ---------------------------------------------------------------------------
const timelineCopy = {
	en: {
		crumbRoot: "Components",
		crumbGroup: "Data and charts",
		summary: "Display ordered events with status tones, timestamps and roving keyboard navigation.",
		copyPrompt: "Copy prompt",
		copyCode: "Copy code",
		copyPage: "Copy page",
		tabs: { preview: "Preview", code: "Code", openui: "OpenUI" },
		widthFit: "Fit",
		widthPhone: "390px",
		expand: "Expand",
		toc: [
			{ id: "overview", label: "Overview", active: true },
			{ id: "when-to-use", label: "When to use" },
			{ id: "props", label: "Props" },
			{ id: "a11y", label: "Keyboard and accessibility" },
			{ id: "motion", label: "Motion" },
			{ id: "openui", label: "OpenUI" },
		],
		askLead: "Paste the prompt into your coding agent to add Timeline and wire status tones.",
		whenTitle: "When to use",
		whenLead: "What Timeline is built for, and when another component fits better.",
		useTitle: "Use it when",
		useItems: [
			"Showing a chronological sequence of agent run steps, order milestones or audit events.",
			"Users need keyboard navigation across events and clear current-step status inside a card or sheet.",
		],
		notTitle: "When not to use",
		notItems: [
			"For parallel multi-agent background jobs with durations, use <strong>RunWaterfall</strong> instead.",
			"For tabular records with sortable columns, use <strong>DataTable</strong> instead.",
		],
		propsTitle: "Props",
		propsLead: "Import Timeline, TimelineItem, TimelineMarker, TimelineConnector, TimelineTitle, TimelineTime and TimelineDescription from @tensquads/ui/react.",
		propsCols: ["Prop", "Type", "Behaviour"],
		propsRows: [
			["aria-label", "string", "Names the timeline list or feed for assistive technology."],
			["orientation", '"vertical" | "horizontal"', 'Controls layout and arrow-key direction. Defaults to "vertical".'],
			["loop", "boolean", "Wraps arrow navigation at the ends."],
			["feed", "boolean", "Switches to the WAI-ARIA feed pattern with PageDown/PageUp navigation."],
			["busy", "boolean", "Sets aria-busy while a feed loads or changes events. Only applies when feed is set."],
			["controller", "TimelineController", "Moves focus programmatically via createTimelineController()."],
			["tone (TimelineItem)", '"default" | "success" | "info" | "warning" | "danger"', 'Sets the marker colour token. Defaults to "default".'],
			["status (TimelineItem)", '"complete" | "current" | "upcoming"', 'Marks process progress and sets aria-current="step" on the current item.'],
		],
		a11yTitle: "Keyboard and accessibility",
		a11yLead: "Roving tabindex, arrow-key navigation and logical RTL mirroring built in.",
		a11yCols: ["Key", "Behavior"],
		a11yKeys: [
			["Tab", "Enters the timeline at the current item (or the first item)."],
			["ArrowDown / ArrowUp", "Moves focus between vertical events (ArrowRight / ArrowLeft when horizontal, mirrored in RTL)."],
			["Home / End", "Jumps to the first or last event in the timeline."],
		],
		motionTitle: "Motion",
		motionLead: "Items enter with --ts-duration-enter, --ts-ease-enter and --ts-stagger per index. Under prefers-reduced-motion, movement becomes a fade and stagger is removed.",
		openuiTitle: "OpenUI",
		openuiLead: "Use Timeline(label, items, orientation) where each item has id, title and optional time, dateTime, description, tone and status.",
		specimenLabel: "Order #1044 fulfillment",
		events: [
			{ title: "Order confirmed", time: "09:12", desc: "Payment captured via Apple Pay · SAR 780", tone: "success", status: "complete" },
			{ title: "Stock reserved in Riyadh", time: "09:18", desc: "Pisa confirmed 4 units ready for express packing", tone: "success", status: "complete" },
			{ title: "Courier waybill requested", time: "09:42", desc: "Awaiting Aramex express pickup confirmation", tone: "info", status: "current" },
			{ title: "Customer tracking notification", time: "Pending", desc: "Kyoto will send the tracking link once scanned", tone: "default", status: "upcoming" },
		],
	},
	ar: {
		crumbRoot: "المكوّنات",
		crumbGroup: "البيانات والرسوم البيانية",
		summary: "عرض الأحداث المرتّبة زمنيًا مع ألوان الحالة والطوابع الزمنية والتنقّل بلوحة المفاتيح.",
		copyPrompt: "نسخ التوجيه",
		copyCode: "نسخ الشيفرة",
		copyPage: "نسخ الصفحة",
		tabs: { preview: "معاينة", code: "الشيفرة", openui: "OpenUI" },
		widthFit: "ملاءمة",
		widthPhone: "٣٩٠ بكسل",
		expand: "توسيع",
		toc: [
			{ id: "overview", label: "نظرة عامة", active: true },
			{ id: "when-to-use", label: "متى تستخدمه" },
			{ id: "props", label: "الخصائص" },
			{ id: "a11y", label: "لوحة المفاتيح وإمكانية الوصول" },
			{ id: "motion", label: "الحركة" },
			{ id: "openui", label: "OpenUI" },
		],
		askLead: "الصق التوجيه في وكيل البرمجة لإضافة Timeline وربط حالات الخطوات.",
		whenTitle: "متى تستخدمه",
		whenLead: "الحالات التي صُمّم لها Timeline، ومتى يناسب مكوّن آخر من المكتبة.",
		useTitle: "استخدمه عندما",
		useItems: [
			"عرض تسلسل زمني لخطوات تشغيل الوكيل أو مراحل الطلب أو سجل التدقيق.",
			"يحتاج المستخدم إلى التنقل بلوحة المفاتيح بين الأحداث وتمييز الخطوة الحالية داخل بطاقة أو لوحة سفلية.",
		],
		notTitle: "متى لا تستخدمه",
		notItems: [
			"للمهام الخلفية المتوازية متعددة الوكلاء مع المدد الزمنية، استخدم <strong>RunWaterfall</strong> بدلًا منه.",
			"للسجلات المجدولة بأعمدة قابلة للفرز، استخدم <strong>DataTable</strong> بدلًا منه.",
		],
		propsTitle: "الخصائص",
		propsLead: "استورد Timeline وTimelineItem وTimelineMarker وTimelineConnector وTimelineTitle وTimelineTime وTimelineDescription من @tensquads/ui/react.",
		propsCols: ["الخاصية", "النوع", "السلوك"],
		propsRows: [
			["aria-label", "string", "تسمية القائمة الزمنية لتقنيات المساعدة."],
			["orientation", '"vertical" | "horizontal"', 'يتحكم في التخطيط واتجاه مفاتيح الأسهم. الافتراضي "vertical".'],
			["loop", "boolean", "يعيد التنقل بالأسهم عند الوصول إلى البداية أو النهاية."],
			["feed", "boolean", "يفعّل نمط WAI-ARIA feed مع التنقل عبر PageDown وPageUp."],
			["busy", "boolean", "يضبط aria-busy أثناء تحميل التغذية أو تحديثها."],
			["controller", "TimelineController", "ينقل التركيز برمجيًا عبر createTimelineController()."],
			["tone (TimelineItem)", '"default" | "success" | "info" | "warning" | "danger"', 'يضبط رمز لون المؤشر. الافتراضي "default".'],
			["status (TimelineItem)", '"complete" | "current" | "upcoming"', 'يحدّد تقدّم الخطوة ويضبط aria-current="step" على العنصر الحالي.'],
		],
		a11yTitle: "لوحة المفاتيح وإمكانية الوصول",
		a11yLead: "تركيز متنقّل وتنقل بمفاتيح الأسهم وانعكاس منطقي كامل في RTL.",
		a11yCols: ["المفتاح", "السلوك"],
		a11yKeys: [
			["Tab", "يدخل القائمة عند العنصر الحالي (أو العنصر الأول)."],
			["ArrowDown / ArrowUp", "ينقل التركيز بين الأحداث العمودية (وArrowRight / ArrowLeft أفقيًا مع انعكاس RTL)."],
			["Home / End", "يقفز إلى أول حدث أو آخر حدث في المسار."],
		],
		motionTitle: "الحركة",
		motionLead: "تدخل العناصر برموز --ts-duration-enter و--ts-ease-enter و--ts-stagger لكل فهرس. عند تفعيل prefers-reduced-motion تُستبدل الحركة بتلاشي دون تتابع.",
		openuiTitle: "OpenUI",
		openuiLead: "استخدم Timeline(label, items, orientation) حيث يملك كل عنصر id وtitle وحقول اختيارية time وdateTime وdescription وtone وstatus.",
		specimenLabel: "تجهيز الطلب #1044",
		events: [
			{ title: "تأكيد الطلب", time: "٠٩:١٢", desc: "تم تحصيل الدفع عبر Apple Pay · ٧٨٠ ر.س", tone: "success", status: "complete" },
			{ title: "حجز المخزون في الرياض", time: "٠٩:١٨", desc: "أكّدت بيزا توفّر ٤ قطع جاهزة للتغليف السريع", tone: "success", status: "complete" },
			{ title: "طلب بوليصة الشحن", time: "٠٩:٤٢", desc: "بانتظار تأكيد استلام أرامكس للشحن السريع", tone: "info", status: "current" },
			{ title: "إشعار العميل بالتتبع", time: "قريبًا", desc: "سترسل كيوتو رابط التتبع فور مسح الشحنة", tone: "default", status: "upcoming" },
		],
	},
};

function timelineSpecimen(locale) {
	const c = timelineCopy[locale];
	return `<section data-slot="card" class="ts-card sl-tl-card">
	<header class="ts-card__header" data-slot="card-header">
		<div class="ts-card__heading">
			<div class="ts-card__title-row">
				<h3 class="ts-card__title">${c.specimenLabel}</h3>
				<span data-slot="badge" class="ts-badge ts-badge--info">${locale === "ar" ? "٣ من ٤" : "3 of 4"}</span>
			</div>
		</div>
	</header>
	<div class="ts-card__body" data-slot="card-body">
		<ol data-slot="timeline" class="ts-timeline" aria-label="${c.specimenLabel}">
			${c.events
				.map(
					(ev, idx) => `<li data-slot="timeline-item" class="ts-timeline__item" data-tone="${ev.tone}"${idx === c.events.length - 1 ? ' data-last=""' : ""}${ev.status === "current" ? ' aria-current="step"' : ""}>
				<span data-slot="timeline-marker" class="ts-timeline__marker"${ev.status === "complete" ? ' data-complete=""' : ""}${ev.status === "current" ? ' data-current=""' : ""}></span>
				<span data-slot="timeline-connector" class="ts-timeline__connector" aria-hidden="true"></span>
				<p data-slot="timeline-title" class="ts-timeline__title">${ev.title}</p>
				<time data-slot="timeline-time" class="ts-timeline__time">${ev.time}</time>
				<p data-slot="timeline-description" class="ts-timeline__description">${ev.desc}</p>
			</li>`,
				)
				.join("")}
		</ol>
	</div>
</section>`;
}

function componentPageBody({ locale, theme }) {
	const c = timelineCopy[locale];
	const ar = locale === "ar";
	return `${fullBleedHeader({ locale, theme, active: "components" })}
<div class="sl-docs sl-docs--article">
	${componentsSidebar(locale, { activeItem: "Timeline", expandedGroup: "data" })}
	<main class="sl-main" id="overview">
		<div class="sl-doc-top sl-prose">
			<nav class="doc-crumb" aria-label="${ar ? "مسار التنقل" : "Breadcrumb"}">
				<a href="#">${c.crumbRoot}</a>
				<span class="ic flip-rtl">${icons.chevronEnd}</span>
				<a href="#">${c.crumbGroup}</a>
				<span class="ic flip-rtl">${icons.chevronEnd}</span>
				<span aria-current="page" dir="ltr">Timeline</span>
			</nav>
			<header class="sl-doc-head">
				<div class="sl-doc-head__title-row">
					<h1 dir="ltr">Timeline</h1>
					<span class="idx-card__pill" dir="ltr">OpenUI</span>
				</div>
				<p class="sl-doc-head__lead">${c.summary}</p>
				<div class="doc-actions">
					<button type="button" data-slot="button" class="ts-button ts-button--solid ts-button--sm ts-button--pill">
						<span class="ic">${icons.sparkle}</span>
						<span>${c.copyPrompt}</span>
					</button>
					<button type="button" data-slot="button" class="ts-button ts-button--soft ts-button--sm ts-button--pill">
						<span class="ic">${icons.code}</span>
						<span>${c.copyCode}</span>
					</button>
					<button type="button" data-slot="button" class="ts-button ts-button--outline ts-button--sm ts-button--pill">
						<span class="ic flip-rtl">${icons.doc}</span>
						<span>${c.copyPage}</span>
					</button>
				</div>
				<div class="cmd-bar doc-install" dir="ltr">
					<span class="cmd-bar__prompt">$</span>
					<code>${INSTALL_CMD}</code>
					<button type="button" class="cmd-bar__copy" aria-label="${ar ? "نسخ" : "Copy"}">${icons.copy}</button>
				</div>
			</header>
			${inlineTocDisclosure({ locale, toc: c.toc })}
		</div>

		<section class="sl-stage" aria-label="${c.tabs.preview}">
			<div class="sl-stage__bar">
				<div data-slot="segmented-control" class="ts-segmented-control stage-tabs" role="tablist">
					<button type="button" role="tab" aria-selected="true" data-slot="segmented-control-item" class="ts-segmented-control__item is-active" data-checked="">${c.tabs.preview}</button>
					<button type="button" role="tab" aria-selected="false" data-slot="segmented-control-item" class="ts-segmented-control__item">${c.tabs.code}</button>
					<button type="button" role="tab" aria-selected="false" data-slot="segmented-control-item" class="ts-segmented-control__item" dir="ltr">${c.tabs.openui}</button>
				</div>
				<div class="sl-stage__controls">
					<div data-slot="segmented-control" class="ts-segmented-control stage-seg" aria-label="${ar ? "لغة المعاينة" : "Preview language"}">
						<button type="button" data-slot="segmented-control-item" class="ts-segmented-control__item${!ar ? " is-active" : ""}" ${!ar ? 'data-checked=""' : ""} lang="en">English</button>
						<button type="button" data-slot="segmented-control-item" class="ts-segmented-control__item${ar ? " is-active" : ""}" ${ar ? 'data-checked=""' : ""} lang="ar">العربية</button>
					</div>
					<div data-slot="segmented-control" class="ts-segmented-control stage-seg" aria-label="${ar ? "مظهر المعاينة" : "Preview theme"}">
						<button type="button" data-slot="segmented-control-item" class="ts-segmented-control__item is-active" data-checked="" aria-label="${ar ? "فاتح" : "Light"}">${icons.sun}</button>
						<button type="button" data-slot="segmented-control-item" class="ts-segmented-control__item" aria-label="${ar ? "داكن" : "Dark"}">${icons.moon}</button>
					</div>
					<div data-slot="segmented-control" class="ts-segmented-control stage-seg" aria-label="${ar ? "عرض المعاينة" : "Preview width"}">
						<button type="button" data-slot="segmented-control-item" class="ts-segmented-control__item is-active" data-checked="">${icons.desktop}<span>${c.widthFit}</span></button>
						<button type="button" data-slot="segmented-control-item" class="ts-segmented-control__item">${icons.phone}<span>${c.widthPhone}</span></button>
					</div>
					<button type="button" data-slot="button" class="ts-button ts-button--outline ts-button--sm sl-expand-btn" aria-label="${c.expand}">
						<span class="ic">${extraIcons.expand}</span>
						<span class="sl-expand-btn__label">${c.expand}</span>
					</button>
				</div>
			</div>
			<div class="sl-stage__canvas sl-stage__canvas--centered">
				${timelineSpecimen(locale)}
			</div>
		</section>

		<section class="doc-sec" id="when-to-use">
			<div class="sl-prose">
				<h2>${c.whenTitle}</h2>
				<p class="doc-sec__lead">${c.whenLead}</p>
			</div>
			<div class="when-grid">
				<article class="when-card">
					<h3>${c.useTitle}</h3>
					<ul>${c.useItems.map((item) => `<li><span class="ic when-ok">${icons.check}</span><span>${item}</span></li>`).join("")}</ul>
				</article>
				<article class="when-card">
					<h3>${c.notTitle}</h3>
					<ul>${c.notItems.map((item) => `<li><span class="ic when-no">${icons.x}</span><span>${item}</span></li>`).join("")}</ul>
				</article>
			</div>
		</section>

		<section class="doc-sec" id="props">
			<div class="sl-prose">
				<h2>${c.propsTitle}</h2>
				<p class="doc-sec__lead">${c.propsLead}</p>
			</div>
			<div class="doc-table-wrap">
				<table class="doc-table">
					<thead><tr>${c.propsCols.map((col) => `<th scope="col">${col}</th>`).join("")}</tr></thead>
					<tbody>
						${c.propsRows.map(([n, t, d]) => `<tr><td><code class="doc-code" dir="ltr">${n}</code></td><td><code class="doc-type" dir="ltr">${t}</code></td><td>${d}</td></tr>`).join("")}
					</tbody>
				</table>
			</div>
		</section>

		<section class="doc-sec" id="a11y">
			<div class="sl-prose">
				<h2>${c.a11yTitle}</h2>
				<p class="doc-sec__lead">${c.a11yLead}</p>
			</div>
			<div class="doc-table-wrap">
				<table class="doc-table">
					<thead><tr>${c.a11yCols.map((col) => `<th scope="col">${col}</th>`).join("")}</tr></thead>
					<tbody>
						${c.a11yKeys.map(([k, d]) => `<tr><td><kbd class="doc-kbd" dir="ltr">${k}</kbd></td><td>${d}</td></tr>`).join("")}
					</tbody>
				</table>
			</div>
		</section>

		<section class="doc-sec" id="motion">
			<div class="sl-prose">
				<h2>${c.motionTitle}</h2>
				<p class="doc-sec__lead">${c.motionLead}</p>
			</div>
		</section>

		<section class="doc-sec" id="openui">
			<div class="sl-prose">
				<h2>${c.openuiTitle}</h2>
				<p class="doc-sec__lead">${c.openuiLead}</p>
			</div>
			<div class="code-card" dir="ltr">
				<div class="code-card__body"><pre><code>Timeline("Order #1044 fulfillment", [
  { id: "confirmed", title: "Order confirmed", time: "09:12", tone: "success", status: "complete" },
  { id: "waybill", title: "Courier waybill requested", time: "09:42", tone: "info", status: "current" }
], "vertical")</code></pre></div>
			</div>
		</section>
	</main>
	${rightRail({ locale, toc: c.toc, askLead: c.askLead, copyPromptLabel: c.copyPrompt })}
</div>
${fullBleedFooter({ locale })}`;
}

// ---------------------------------------------------------------------------
// 3. COMPONENTS INDEX — 1440 en-light (left sidebar, NO right rail)
// ---------------------------------------------------------------------------
function componentsIndexBody({ locale, theme }) {
	return `${fullBleedHeader({ locale, theme, active: "components" })}
<div class="sl-docs sl-docs--index">
	${componentsSidebar(locale, { allActive: true, expandedGroup: "actions" })}
	<main class="sl-main">
		<header class="idx-hero">
			<div class="idx-hero__copy sl-prose">
				<h1>Components</h1>
				<p>${fmt.num(COMPONENT_TOTAL, locale)} React components for tensquads and <bdi>بنّاء</bdi>. ${fmt.num(COMPONENT_OPENUI_COUNT, locale)} can also be streamed by an agent as OpenUI.</p>
			</div>
			<div class="idx-hero__controls">
				<div data-slot="segmented-control" class="ts-segmented-control idx-type-seg" role="radiogroup" aria-label="Filter by type">
					<button type="button" data-slot="segmented-control-item" class="ts-segmented-control__item is-active" data-checked="">All</button>
					<button type="button" data-slot="segmented-control-item" class="ts-segmented-control__item">OpenUI</button>
					<button type="button" data-slot="segmented-control-item" class="ts-segmented-control__item">React only</button>
				</div>
			</div>
		</header>

		<div class="idx-sections">
			${COMPONENT_GROUPS.slice(0, 4)
				.map(
					(g) => `<section class="idx-section" id="group-${g.id}">
				<header class="idx-section__head">
					<div class="idx-section__title">
						<h2>${g.en}</h2>
						<span class="idx-tab__count">${fmt.num(g.items.length, locale)}</span>
					</div>
					<p>${g.leadEn}</p>
				</header>
				<div class="sl-card-grid">
					${g.items.map((name) => compCard(name, locale)).join("")}
				</div>
			</section>`,
				)
				.join("")}
		</div>
	</main>
</div>
${fullBleedFooter({ locale })}`;
}

// ---------------------------------------------------------------------------
// 4. FOUNDATIONS: COLOUR — 1440 en-light (unified 3-col docs layout)
// ---------------------------------------------------------------------------
function foundationsColourBody({ locale, theme }) {
	const primitiveNames = /^(gray|blue|green|red|orange|yellow|purple|pink|alpha)-/;
	const statusNames = /^(info|warning|caution|danger|success|discovery)-/;
	const workflowNames = /^(node-|tint-|branch-|edge|connection-line|handle|toolbar-bg|dot-grid)/;
	const allColours = tokensJson.color.tokens;
	const coreRows = allColours
		.filter(({ name }) => !primitiveNames.test(name) && !statusNames.test(name) && !workflowNames.test(name))
		.slice(0, 14);
	const statusRows = allColours.filter(({ name }) => statusNames.test(name)).slice(0, 12);
	const workflowRows = allColours.filter(({ name }) => workflowNames.test(name)).slice(0, 8);

	const toc = [
		{ id: "themes", label: "Themes", active: true },
		{ id: "roles", label: "Core roles" },
		{ id: "status", label: "Status colours" },
		{ id: "workflow-colours", label: "Workflow colours" },
		{ id: "palette", label: "Primitive palette" },
	];

	const renderTokenTable = (rows) => `<div class="doc-table-wrap">
		<table class="doc-table">
			<thead>
				<tr>
					<th scope="col">Variable</th>
					<th scope="col">Light</th>
					<th scope="col">Dark</th>
					<th scope="col">Usage</th>
				</tr>
			</thead>
			<tbody>
				${rows
					.map((r) => {
						const lVal = typeof r.value === "string" ? r.value : r.value.light;
						const dVal = typeof r.value === "string" ? r.value : r.value.dark;
						return `<tr>
						<td><code class="doc-code" dir="ltr">--ts-${r.name}</code></td>
						<td><span class="sl-swatch-cell"><i class="sl-swatch" data-theme="light" style="background:var(--ts-${r.name})"></i><code class="doc-type" dir="ltr">${lVal}</code></span></td>
						<td><span class="sl-swatch-cell"><i class="sl-swatch" data-theme="dark" style="background:var(--ts-${r.name})"></i><code class="doc-type" dir="ltr">${dVal}</code></span></td>
						<td>${r.usage ?? ""}</td>
					</tr>`;
					})
					.join("")}
			</tbody>
		</table>
	</div>`;

	return `${fullBleedHeader({ locale, theme, active: "foundations" })}
<div class="sl-docs sl-docs--article">
	${foundationsSidebar(locale, "colour")}
	<main class="sl-main" id="themes">
		<div class="sl-doc-top sl-prose">
			<nav class="doc-crumb" aria-label="Breadcrumb">
				<a href="#">Foundations</a>
				<span class="ic flip-rtl">${icons.chevronEnd}</span>
				<span aria-current="page">Colour</span>
			</nav>
			<header class="sl-doc-head">
				<div class="sl-doc-head__title-row">
					<h1>Colour</h1>
				</div>
				<p class="sl-doc-head__lead">Semantic grey surfaces carry the interface. Colour has a defined role for status, links, focus and workflow node families.</p>
			</header>
		</div>

		<section class="doc-sec">
			<div class="sl-prose">
				<h2>Themes</h2>
				<p class="doc-sec__lead">Every semantic token adapts between light and dark themes automatically via data-theme.</p>
			</div>
			<div class="sl-colour-modes">
				${["light", "dark"]
					.map(
						(mode) => `<div class="sl-colour-mode" data-theme="${mode}">
					<small>${mode === "light" ? "Light" : "Dark"}</small>
					<div class="sl-colour-mode__card">
						<div class="sl-colour-mode__row">
							<strong>Weekly summary</strong>
							<span data-slot="badge" class="ts-badge ts-badge--success">Ready</span>
						</div>
						<p>Neutral surfaces carry the interface. Primary actions use near-black.</p>
						<button type="button" data-slot="button" class="ts-button ts-button--solid ts-button--sm ts-button--pill">Open report</button>
					</div>
				</div>`,
					)
					.join("")}
			</div>
		</section>

		<section class="doc-sec" id="roles">
			<div class="sl-prose">
				<h2>Core roles</h2>
				<p class="doc-sec__lead">Surfaces, ink, hairlines and interactive fills. Never use raw scales for UI.</p>
			</div>
			${renderTokenTable(coreRows)}
		</section>

		<section class="doc-sec" id="status">
			<div class="sl-prose">
				<h2>Status colours</h2>
				<p class="doc-sec__lead">Paired surface and text tokens for badges, alerts and inline states.</p>
			</div>
			${renderTokenTable(statusRows)}
		</section>

		<section class="doc-sec" id="workflow-colours">
			<div class="sl-prose">
				<h2>Workflow colours</h2>
				<p class="doc-sec__lead">Node family tints used exclusively inside the workflow canvas.</p>
			</div>
			${renderTokenTable(workflowRows)}
		</section>
	</main>
	${rightRail({
		locale,
		toc,
		askLead: "Paste the prompt into your coding agent to enforce semantic --ts-* colour tokens.",
		copyPromptLabel: "Copy prompt",
	})}
</div>
${fullBleedFooter({ locale })}`;
}

// ---------------------------------------------------------------------------
// 5. DASHBOARD HOME DEMO — 1440 en-light (no sidebar, 1392px frame inside 24px gutters)
// ---------------------------------------------------------------------------
function dashboardHomeBody({ locale, theme }) {
	const stats = dashDataEn.stats.home;
	const deltas = [
		{ text: "+12%", tone: "positive", foot: "vs last week" },
		{ text: "+8%", tone: "positive", foot: "vs last week" },
		{ text: "+4%", tone: "positive", foot: "vs last week" },
		{ text: "-1 pt", tone: "negative", foot: "vs last week" },
		null,
		null,
	];
	const bars = dashDataEn.revenueChart.map((pt) => {
		const prev = pt.segments.find((s) => s.key === "previous")?.value ?? 0;
		const curr = pt.segments.find((s) => s.key === "current")?.value ?? 0;
		return { label: pt.label, value: Math.max(prev, curr), current: curr > 0 };
	});
	const maxBar = Math.max(...bars.map((b) => b.value));
	const agents = [
		{ slug: "petra", name: "Petra", role: "Team lead", meta: "Runs your squads", featured: true, online: true },
		{ slug: "pisa", name: "Pisa", role: "Orders", online: true },
		{ slug: "kyoto", name: "Kyoto", role: "Marketing", online: true },
		{ slug: "rio", name: "Rio", role: "Inventory", online: true },
		{ slug: "zurich", name: "Zurich", role: "Support", online: false },
		{ slug: "giza", name: "Giza", role: "Analytics", online: true },
	];

	return `${fullBleedHeader({ locale, theme, active: "" })}
<main class="sl-demo-page">
	<header class="sl-demo-intro">
		<div class="sl-demo-intro__copy">
			<h1>Store owner dashboard</h1>
			<p>Full-width demo of the tensquads AppShell, StatTile grid, 14-day revenue BarChart and ApprovalCard queue.</p>
		</div>
		<div class="sl-demo-intro__actions">
			<a href="#" data-slot="button" class="ts-button ts-button--soft ts-button--sm ts-button--pill">Admin dashboard</a>
			<a href="#" data-slot="button" class="ts-button ts-button--outline ts-button--sm ts-button--pill">Dashboard template</a>
			<a href="#" data-slot="button" class="ts-button ts-button--solid ts-button--sm ts-button--pill">Open Chat</a>
		</div>
	</header>

	<div class="dashboard-window sl-demo-frame">
		<aside class="sl-app-sidebar" aria-label="Store navigation">
			<div class="pv-d-brand">
				<span class="pv-d-brand__mark">${extraIcons.store}</span>
				<div>
					<div class="pv-d-brand__name">Moe's store</div>
					<div class="pv-d-brand__sub">Workspace</div>
				</div>
			</div>
			<div class="pv-d-section">Squad</div>
			<div class="pv-d-squad">
				${agents
					.map(
						(a) => `<div class="pv-d-squad__row${a.featured ? " is-featured" : ""}">
					${mate(a.slug, a.featured ? 36 : 26, a.online ? "idle" : "waiting")}
					<div><strong>${a.name}</strong><span>${a.role}</span></div>
					<i class="${a.online ? "is-on" : "is-off"}"></i>
				</div>`,
					)
					.join("")}
			</div>
			<div class="pv-d-user">
				<span class="pv-av">MG</span>
				<div><strong>Moe Ghashim</strong><span>Store owner</span></div>
			</div>
		</aside>

		<section class="dashboard-panel dashboard-panel--home sl-demo-panel">
			<header class="ts-page-header">
				<div class="ts-page-header__heading">
					<h2 class="ts-page-header__title">Good morning, Moe</h2>
					<p class="ts-page-header__subtitle">Here is your store overview for today</p>
				</div>
				<div class="ts-page-header__meta">
					<span class="mission-pill"><span data-slot="badge" class="ts-badge ts-badge--success">Mission</span> Make skincare feel simple</span>
					<span data-slot="badge" class="ts-badge ts-badge--default">Demo data</span>
					<span data-slot="badge" class="ts-badge ts-badge--success">4 of 5 squads online</span>
				</div>
			</header>

			<div class="ts-stat-grid dashboard-stats sl-dash-stats">
				${stats
					.map((s, idx) => {
						const d = deltas[idx];
						return `<div class="ts-stat-tile">
					<div class="ts-stat-tile__label-row"><span>${s.label}</span></div>
					<div class="ts-stat-tile__main">
						<div class="ts-stat-tile__measure">
							<span class="ts-stat-tile__value">${s.value}${s.unit ? `<small>${s.unit}</small>` : ""}</span>
						</div>
					</div>
					<div class="ts-stat-tile__footer">
						${d ? `<span class="ts-stat-tile__delta ts-stat-tile__delta--${d.tone}">${d.text}</span>` : ""}
						<span class="ts-stat-tile__foot">${d ? d.foot : s.foot}</span>
					</div>
				</div>`;
					})
					.join("")}
			</div>

			<div class="dashboard-grid dashboard-grid--3-2">
				<section data-slot="card" class="ts-card">
					<header class="ts-card__header" data-slot="card-header">
						<div class="ts-card__heading">
							<div class="ts-card__title-row">
								<h3 class="ts-card__title">Revenue, last 14 days</h3>
							</div>
							<p class="ts-card__subtitle">Daily revenue</p>
						</div>
						<div class="sl-chart-legend">
							<span><i class="is-prev"></i>Previous week</span>
							<span><i class="is-curr"></i>This week</span>
						</div>
					</header>
					<div class="ts-card__body" data-slot="card-body">
						<div class="sl-barchart" aria-label="Revenue, last 14 days">
							${bars
								.map(
									(b) => `<div class="sl-barchart__col">
								<div class="sl-barchart__bar-wrap">
									<span class="sl-barchart__bar${b.current ? " is-curr" : " is-prev"}" style="block-size:${Math.round((b.value / maxBar) * 100)}%"></span>
								</div>
								<span class="sl-barchart__lbl">${b.label}</span>
							</div>`,
								)
								.join("")}
						</div>
					</div>
				</section>

				<section data-slot="card" class="ts-card">
					<header class="ts-card__header" data-slot="card-header">
						<div class="ts-card__heading">
							<div class="ts-card__title-row">
								<h3 class="ts-card__title">Needs your approval</h3>
								<span class="ts-card__count">4</span>
							</div>
						</div>
					</header>
					<div class="ts-card__body" data-slot="card-body">
						<div class="approval-list">
							${approvalCardMarkup({ locale: "en" })}
							<section data-slot="card" data-variant="inset" class="ts-card ts-approval-card">
								<header class="ts-card__header" data-slot="card-header">
									<div class="ts-card__heading"><div class="ts-card__title-row"><h3 class="ts-card__title">Discount</h3></div></div>
								</header>
								<div class="ts-card__body" data-slot="card-body">
									<div class="ts-approval-card__meta">
										<span class="ts-approval-card__agent">${mate("kyoto", 20, "waiting")}<span>Kyoto</span></span>
										<span class="ts-approval-card__task">Task: <bdi dir="ltr">task-1044</bdi></span>
									</div>
									<p class="ts-approval-card__content">Offer a 15% discount on the next order</p>
									<p class="ts-approval-card__limit">
										<span><span>Amount </span><strong class="ts-approval-card__amount">$15.00</strong></span>
										<span>Discount limit $20.00</span>
									</p>
									<div class="ts-approval-card__footer">
										<button type="button" data-slot="button" class="ts-button ts-button--solid ts-button--md ts-button--pill">Approve</button>
										<button type="button" data-slot="button" class="ts-button ts-button--soft ts-button--md ts-button--pill">Decline</button>
									</div>
								</div>
							</section>
						</div>
					</div>
				</section>
			</div>

			<div class="sl-demo-launcher">
				<button type="button" data-slot="button" class="ts-button ts-button--solid ts-button--md ts-button--pill sl-launcher-pill">
					${mate("petra", 24, "idle")}
					<span>Ask Petra</span>
					<span class="sl-launcher-count">4</span>
				</button>
			</div>
		</section>
	</div>
</main>
${fullBleedFooter({ locale })}`;
}

// ---------------------------------------------------------------------------
// 6. NODES BUILDER — 1440 en-light, 1440 en-dark, 1440 ar-light, 390 en-light
// ---------------------------------------------------------------------------
const nbCopy = {
	en: {
		crumbRoot: "Nodes",
		workflowName: "Support triage",
		running: "Running",
		pause: "Pause",
		guide: "Guide",
		tidy: "Tidy layout",
		moreActions: "Workflow actions",
		addStep: "Add a step",
		inspector: "Inspector",
		note: "⌘K and the header Search open the builder palette on builder pages.",
		needsYou: "Needs you",
		inspSub: "Agent · selected",
		inspTitle: "Title",
		inspMate: "Squadmate",
		inspMateVal: "Pisa · Orders",
		inspInst: "Instructions",
		inspInstVal: "Check the order, refund up to $20 on your own, and ask a person above that.",
		inspConn: "Connections",
		inspFrom: "From Classify request",
		inspFromTag: "Refund",
		inspTo: "To End",
		inspToTag: "output",
		inspAddConn: "Connect to a step",
		duplicate: "Duplicate",
		deleteStep: "Delete step",
		pan: "Pan",
		select: "Select",
		undo: "Undo",
		redo: "Redo",
		paletteGroups: [
			["Core", [["agent", "agent", "Agent"]]],
			[
				"Logic",
				[
					["logic", "branch", "Classify"],
					["logic", "branch", "If / else"],
					["logic", "userCheck", "User approval"],
				],
			],
			[
				"Tools",
				[
					["tool", "search", "File search"],
					["tool", "tool", "MCP"],
				],
			],
			["Data", [["data", "data", "Set state"]]],
			[
				"Other",
				[
					["note", "note", "Note"],
					["end", "end", "End"],
				],
			],
		],
		nodes: {
			start: { title: "Start", meta: "" },
			classify: { title: "Classify request", meta: "Logic · classify", branches: ["Refund", "Question", "Other"] },
			refund: { title: "Refund agent", meta: "Agent · Pisa" },
			faq: { title: "Answer from FAQ", meta: "Agent · Delphi" },
			approval: { title: "Ask a person", meta: "Logic · user approval" },
			end: { title: "End", meta: "" },
		},
	},
	ar: {
		crumbRoot: "العُقَد",
		workflowName: "فرز طلبات الدعم",
		running: "قيد التشغيل",
		pause: "إيقاف مؤقت",
		guide: "الدليل",
		tidy: "ترتيب الخطوات",
		moreActions: "إجراءات مسار العمل",
		addStep: "إضافة خطوة",
		inspector: "لوحة الخصائص",
		note: "يفتح ⌘K وزر البحث في الترويسة لوحة أوامر المحرّر في صفحات البناء.",
		needsYou: "بانتظارك",
		inspSub: "وكيل · محدّدة",
		inspTitle: "العنوان",
		inspMate: "عضو الفريق",
		inspMateVal: "بيزا · الطلبات",
		inspInst: "التعليمات",
		inspInstVal: "تحقّق من الطلب، واستردّ حتى ٢٠ دولارًا تلقائيًا، واطلب قرارًا بشريًا لما يزيد عن ذلك.",
		inspConn: "الروابط",
		inspFrom: "من تصنيف الطلب",
		inspFromTag: "استرداد",
		inspTo: "إلى النهاية",
		inspToTag: "المخرج",
		inspAddConn: "ربط بخطوة",
		duplicate: "تكرار",
		deleteStep: "حذف الخطوة",
		pan: "تحريك العرض",
		select: "تحديد",
		undo: "تراجع",
		redo: "إعادة",
		paletteGroups: [
			["الأساسي", [["agent", "agent", "وكيل"]]],
			[
				"المنطق",
				[
					["logic", "branch", "تصنيف"],
					["logic", "branch", "شرط"],
					["logic", "userCheck", "طلب قرار بشري"],
				],
			],
			[
				"الأدوات",
				[
					["tool", "search", "بحث الملفات"],
					["tool", "tool", "MCP"],
				],
			],
			["البيانات", [["data", "data", "تعيين الحالة"]]],
			[
				"أخرى",
				[
					["note", "note", "ملاحظة"],
					["end", "end", "النهاية"],
				],
			],
		],
		nodes: {
			start: { title: "البداية", meta: "" },
			classify: { title: "تصنيف الطلب", meta: "منطق · تصنيف", branches: ["استرداد", "سؤال", "أخرى"] },
			refund: { title: "وكيل الاسترداد", meta: "وكيل · بيزا" },
			faq: { title: "الإجابة من الأسئلة", meta: "وكيل · دلفي" },
			approval: { title: "طلب قرار بشري", meta: "منطق · موافقة" },
			end: { title: "النهاية", meta: "" },
		},
	},
};

const NB_STAGE_W = 1440;
const NB_STAGE_H = 788;
const NB_NODES = [
	{ id: "start", x: 324, y: 348, w: 108, h: 54, family: "end", icon: "play", onPath: true },
	{ id: "classify", x: 468, y: 298, w: 186, h: 146, family: "logic", icon: "branch", onPath: true, hasBranches: true },
	{ id: "refund", x: 696, y: 248, w: 196, h: 54, family: "agent", icon: "agent", onPath: true, selected: true },
	{ id: "faq", x: 696, y: 348, w: 196, h: 54, family: "agent", icon: "agent", onPath: false },
	{ id: "approval", x: 696, y: 448, w: 196, h: 54, family: "logic", icon: "userCheck", onPath: false, needs: true },
	{ id: "end", x: 932, y: 348, w: 96, h: 54, family: "end", icon: "end", onPath: true },
];
const NB_EDGES = [
	{ from: "start", to: "classify", path: true, busy: true },
	{ from: "classify", branch: 0, to: "refund", path: true, busy: true },
	{ from: "classify", branch: 1, to: "faq", path: false, busy: false },
	{ from: "classify", branch: 2, to: "approval", path: false, busy: true },
	{ from: "refund", to: "end", path: true, busy: true },
	{ from: "faq", to: "end", path: false, busy: false },
	{ from: "approval", to: "end", path: false, busy: false },
];

function nbCubicPoint(x1, y1, cx1, cy1, cx2, cy2, x2, y2, t) {
	const u = 1 - t;
	return [
		u * u * u * x1 + 3 * u * u * t * cx1 + 3 * u * t * t * cx2 + t * t * t * x2,
		u * u * u * y1 + 3 * u * u * t * cy1 + 3 * u * t * t * cy2 + t * t * t * y2,
	];
}

function nbIcon(name) {
	return extraIcons[name] ?? icons[name] ?? "";
}

function nodesBuilderBody({ locale, theme, phone = false }) {
	const t = nbCopy[locale];
	const rtl = locale === "ar";
	const byId = Object.fromEntries(NB_NODES.map((n) => [n.id, n]));
	const boxX = (n) => (rtl ? NB_STAGE_W - n.x - n.w : n.x);
	const outPt = (n, branchIdx) => {
		const x = rtl ? boxX(n) : boxX(n) + n.w;
		const y = branchIdx !== undefined ? n.y + 54 + 14 + branchIdx * 28 : n.y + 27;
		return [x, y];
	};
	const inPt = (n) => [rtl ? boxX(n) + n.w : boxX(n), n.y + 27];

	const edgesMarkup = NB_EDGES.map((e) => {
		const [x1, y1] = outPt(byId[e.from], e.branch);
		const [x2, y2] = inPt(byId[e.to]);
		const dx = (x2 - x1) * 0.45;
		const d = `M${x1} ${y1} C${x1 + dx} ${y1} ${x2 - dx} ${y2} ${x2} ${y2}`;
		let dots = "";
		if (e.busy) {
			const [px, py] = nbCubicPoint(x1, y1, x1 + dx, y1, x2 - dx, y2, x2, y2, 0.56);
			dots = `<circle class="nb-dot--halo" cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="6"/><circle class="nb-dot" cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="3"/>`;
		}
		return `<path class="nb-edge" d="${d}"${e.path ? ' data-path="true"' : ' data-dim="true"'}/><g>${dots}</g>`;
	}).join("");

	const nodesMarkup = NB_NODES.map((n) => {
		const copy = t.nodes[n.id];
		const dim = !n.onPath && !n.needs;
		const branches = n.hasBranches
			? copy.branches.map((b) => `<div class="nb-node__br">${b}<i class="nb-port nb-port--out"></i></div>`).join("")
			: "";
		return `<div class="nb-node" style="inset-inline-start:${n.x}px;inset-block-start:${n.y}px;inline-size:${n.w}px" data-family="${n.family}"${n.onPath ? ' data-path="true"' : ""}${n.selected ? ' data-selected="true"' : ""}${n.needs ? ' data-needs="true"' : ""}${dim ? ' data-dim="true"' : ""}>
			${n.needs ? `<span class="nb-node__needs"><span data-slot="badge" class="ts-badge ts-badge--warning">${t.needsYou}</span></span>` : ""}
			${n.id !== "start" ? '<i class="nb-port nb-port--in"></i>' : ""}
			<div class="nb-node__head">
				<span class="nb-kind" data-family="${n.family}">${nbIcon(n.icon)}</span>
				<div><strong>${copy.title}</strong>${copy.meta ? `<small>${copy.meta}</small>` : ""}</div>
			</div>
			${branches}
			${!n.hasBranches && n.id !== "end" ? '<i class="nb-port nb-port--out"></i>' : ""}
		</div>`;
	}).join("");

	const toolbarRow = `<div class="nb-bar" role="region" aria-label="${t.workflowName}">
	<div class="nb-bar__start">
		<nav class="nb-crumb" aria-label="${rtl ? "مسار التنقّل" : "Breadcrumb"}">
			<a href="#">${t.crumbRoot}</a>
			<span class="nb-sep" aria-hidden="true">/</span>
			<strong aria-current="page">${t.workflowName}</strong>
		</nav>
		<span data-slot="badge" class="ts-badge ts-badge--info">${t.running}</span>
	</div>
	<div class="nb-bar__end">
		<button type="button" data-slot="button" class="ts-button ts-button--soft ts-button--sm ts-button--pill nb-bar__action">
			<span class="ic">${extraIcons.pause}</span>
			<span>${t.pause}</span>
		</button>
		<button type="button" data-slot="button" class="ts-button ts-button--soft ts-button--sm ts-button--pill nb-bar__action">
			<span>${t.guide}</span>
		</button>
		<button type="button" data-slot="button" class="ts-button ts-button--soft ts-button--sm ts-button--pill nb-bar__action">
			<span class="ic">${extraIcons.tidy}</span>
			<span>${t.tidy}</span>
			<kbd class="nb-kbd" dir="ltr">⌘⇧L</kbd>
		</button>
		<button type="button" data-slot="button" class="ts-button ts-button--soft ts-button--sm nb-bar__menu-btn" aria-label="${t.moreActions}" aria-expanded="${phone ? "true" : "false"}">
			<span class="ic">${extraIcons.dots}</span>
		</button>
	</div>
</div>`;

	if (phone) {
		const phoneSteps = NB_NODES.map((n, idx) => {
			const copy = t.nodes[n.id];
			const conn = idx > 0 ? `<div class="nb-phone-conn"${n.onPath ? ' data-path="true"' : ""} aria-hidden="true"></div>` : "";
			return `${conn}<div class="nb-phone-step"${n.onPath ? ' data-path="true"' : ""}${n.selected ? ' data-selected="true"' : ""}${n.needs ? ' data-needs="true"' : ""}>
				<div class="nb-phone-step__main">
					<span class="nb-kind" data-family="${n.family}">${nbIcon(n.icon)}</span>
					<div class="nb-phone-step__copy">
						<strong>${copy.title}</strong>
						${copy.meta ? `<span>${copy.meta}</span>` : ""}
					</div>
				</div>
				${n.needs ? `<span data-slot="badge" class="ts-badge ts-badge--warning">${t.needsYou}</span>` : ""}
			</div>`;
		}).join("");

		return `<div class="nb-shell nb-shell--phone">
	${fullBleedHeader({ locale, theme, active: "nodes" })}
	${toolbarRow}
	<main class="nb-phone-main">
		<div class="nb-phone-menu" role="menu" aria-label="${t.moreActions}">
			<div class="nb-menu-item" role="menuitem"><span>${t.pause}</span><span class="ic">${extraIcons.pause}</span></div>
			<div class="nb-menu-item" role="menuitem"><span>${t.guide}</span><span class="ic">${icons.doc}</span></div>
			<div class="nb-menu-item" role="menuitem"><span>${t.tidy}</span><span class="ic">${extraIcons.tidy}</span></div>
		</div>
		<div class="nb-phone-switches">
			<button type="button" data-slot="button" class="ts-button ts-button--soft ts-button--sm ts-button--pill">
				<span class="ic">${extraIcons.plus}</span>
				<span>${t.addStep}</span>
			</button>
			<button type="button" data-slot="button" class="ts-button ts-button--outline ts-button--sm ts-button--pill">
				<span>${t.inspector}</span>
			</button>
		</div>
		<div class="nb-phone-flow">${phoneSteps}</div>
		<p class="nb-note nb-note--phone" role="note">
			<span class="ic">${extraIcons.info}</span>
			<span>${t.note}</span>
		</p>
	</main>
</div>`;
	}

	const paletteMarkup = `<aside class="nb-float nb-palette" aria-label="${t.addStep}">
		<div class="nb-palette__add"><span>${t.addStep}</span><kbd class="nb-kbd" dir="ltr">A</kbd></div>
		${t.paletteGroups
			.map(
				([group, items]) =>
					`<div class="nb-palette__grp">${group}</div>${items
						.map(
							([family, iconName, label]) =>
								`<div class="nb-palette__item"><span class="nb-kind nb-kind--sm" data-family="${family}">${nbIcon(iconName)}</span><span>${label}</span></div>`,
						)
						.join("")}`,
			)
			.join("")}
	</aside>`;

	const inspectorMarkup = `<aside class="nb-float nb-inspector" aria-label="${t.inspector}">
		<div class="nb-insp__head">
			<span class="nb-kind" data-family="agent">${extraIcons.agent}</span>
			<div><strong>${t.nodes.refund.title}</strong><small>${t.inspSub}</small></div>
		</div>
		<div class="nb-insp__body">
			<div class="nb-field"><label>${t.inspTitle}</label><div class="nb-input">${t.nodes.refund.title}</div></div>
			<div class="nb-field"><label>${t.inspMate}</label><div class="nb-input nb-input--select"><span>${t.inspMateVal}</span><span class="ic">${icons.chevronDown}</span></div></div>
			<div class="nb-field"><label>${t.inspInst}</label><div class="nb-input">${t.inspInstVal}</div></div>
			<div class="nb-field">
				<label>${t.inspConn}</label>
				<div class="nb-conn-list">
					<div class="nb-conn-row"><strong>${t.inspFrom}</strong><span>${t.inspFromTag}</span></div>
					<div class="nb-conn-row"><strong>${t.inspTo}</strong><span>${t.inspToTag}</span></div>
					<div class="nb-conn-row nb-conn-row--add"><span>+ ${t.inspAddConn}</span></div>
				</div>
			</div>
		</div>
		<div class="nb-insp__foot">
			<button type="button" data-slot="button" class="ts-button ts-button--soft ts-button--sm ts-button--pill"><span class="ic">${extraIcons.dup}</span><span>${t.duplicate}</span><kbd class="nb-kbd" dir="ltr">⌘D</kbd></button>
			<button type="button" data-slot="button" class="ts-button ts-button--sm ts-button--pill nb-btn-danger"><span class="ic">${extraIcons.trash}</span><span>${t.deleteStep}</span><kbd class="nb-kbd" dir="ltr">⌫</kbd></button>
		</div>
	</aside>`;

	const minimapMarkup = `<div class="nb-float nb-minimap" aria-hidden="true">
		<svg viewBox="280 210 800 320">
			${NB_NODES.map(
				(n) =>
					`<rect x="${boxX(n)}" y="${n.y}" width="${n.w}" height="${n.h}" rx="10" fill="var(--ts-surface-tertiary)" stroke="var(--ts-border-strong)" stroke-width="2"/>`,
			).join("")}
			<rect x="296" y="224" width="760" height="292" rx="10" fill="none" stroke="var(--ts-text-emphasis)" stroke-width="3"/>
		</svg>
	</div>`;

	const bottomToolbarMarkup = `<div class="nb-float nb-toolbar" role="toolbar" aria-label="${t.workflowName}">
		<button type="button" data-slot="button" class="ts-button ts-button--ghost ts-button--sm ts-button--pill"><span class="ic">${extraIcons.hand}</span><span>${t.pan}</span><kbd class="nb-kbd" dir="ltr">V</kbd></button>
		<button type="button" data-slot="button" class="ts-button ts-button--solid ts-button--sm ts-button--pill"><span class="ic">${extraIcons.cursor}</span><span>${t.select}</span><kbd class="nb-kbd" dir="ltr">S</kbd></button>
		<span class="nb-divider-v" aria-hidden="true"></span>
		<button type="button" data-slot="button" class="ts-button ts-button--ghost ts-button--sm ts-button--pill"><span class="ic">${extraIcons.undo}</span><span>${t.undo}</span></button>
		<button type="button" data-slot="button" class="ts-button ts-button--ghost ts-button--sm ts-button--pill"><span class="ic">${extraIcons.redo}</span><span>${t.redo}</span></button>
	</div>`;

	return `<div class="nb-shell">
	${fullBleedHeader({ locale, theme, active: "nodes" })}
	${toolbarRow}
	<main class="nb-stage">
		<svg class="nb-edges" viewBox="0 0 ${NB_STAGE_W} ${NB_STAGE_H}" preserveAspectRatio="none">${edgesMarkup}</svg>
		${nodesMarkup}
		<p class="nb-note" role="note">
			<span class="ic">${extraIcons.info}</span>
			<span>${t.note}</span>
		</p>
		${paletteMarkup}
		${inspectorMarkup}
		${minimapMarkup}
		${bottomToolbarMarkup}
	</main>
</div>`;
}

// ---------------------------------------------------------------------------
// 7. LAYOUT SPEC SHEET (annotated) — 1440 en-light
// ---------------------------------------------------------------------------
function layoutSpecBody() {
	return `<div class="spec-sheet">
	<header class="spec-sheet__head">
		<div>
			<span class="spec-kicker">tensquads-ui · Preview site layout system</span>
			<h1>One full-width shell for every page</h1>
			<p>Every page uses the full viewport width with no centered max-width box. Docs areas share one sidebar, fluid main column and optional right rail. Demo pages use the full width inside 24 px gutters.</p>
		</div>
		<div class="spec-meta">
			<div><span>Reference</span><strong>uistacks.dev proportions</strong></div>
			<div><span>Tokens</span><strong class="spec-meta__codes"><code>--ts-side-nav-width</code> · <code>--ts-content-width</code></strong></div>
			<div><span>Direction</span><strong>LTR &amp; RTL (logical CSS)</strong></div>
		</div>
	</header>

	<section class="spec-block">
		<div class="spec-block__head">
			<h2>Desktop article shell at 1440 px</h2>
			<span>Foundations · Components · Templates · Get started · Workflows · Reference</span>
		</div>

		<div class="spec-ruler" aria-hidden="true">
			<span style="inset-inline-start:0%">x = 0</span>
			<span style="inset-inline-start:17.22%">248</span>
			<span style="inset-inline-start:20%">288</span>
			<span style="inset-inline-start:80.56%">1160</span>
			<span style="inset-inline-start:83.33%">1200</span>
			<span class="is-end" style="inset-inline-end:0%">1440 px</span>
		</div>

		<div class="spec-wire-1440">
			<div class="spec-w-header">
				<span class="spec-pill-edge">24 px pad</span>
				<strong>Logo + Design system</strong>
				<span class="spec-w-nav">Foundations · Components · Templates · Nodes · Chat · Get started</span>
				<strong>Search ⌘K · Lang · Theme</strong>
				<span class="spec-pill-edge">24 px pad</span>
				<span class="spec-dim-badge">Full-bleed header · 64 px tall (--ts-space-16)</span>
			</div>
			<div class="spec-w-cols">
				<div class="spec-w-side">
					<span class="spec-col-tag">Left sidebar</span>
					<strong>248 px</strong>
					<code>--ts-side-nav-width</code>
					<p>Flush to start edge. Sticky, full height, scrolls on its own. End hairline border.</p>
					<div class="spec-mini-items">
						<span>Filter / All</span>
						<span class="is-on">Active group</span>
						<span>Active page</span>
						<span>Other groups</span>
					</div>
				</div>
				<div class="spec-w-main">
					<div class="spec-w-pad">40 px</div>
					<div class="spec-w-stage">
						<div class="spec-w-main-meta">
							<span class="spec-col-tag">Main column · fluid 952 px (inner 872 px)</span>
							<code>padding-inline: 40 px (--ts-space-10)</code>
						</div>
						<div class="spec-w-prose">
							<strong>Text blocks ≤ 760 px (--ts-content-width)</strong>
							<span>Breadcrumb, title, badge, one-line lede, actions row, section prose</span>
						</div>
						<div class="spec-w-preview">
							<div class="spec-w-toolbar">
								<span>Preview | Code | Components</span>
								<span>EN/AR · Theme · Fit/390px · Expand</span>
							</div>
							<div class="spec-w-canvas">
								<strong>Preview stage spans full main inner width (872 px)</strong>
								<span>Template Fit mode scales 1280 px desktop layout down to fit (0.66×) so the template sidebar stays visible.</span>
							</div>
						</div>
						<div class="spec-w-wide">
							<strong>Tables, code blocks, cards and grids span 872 px</strong>
						</div>
					</div>
					<div class="spec-w-pad">40 px</div>
				</div>
				<div class="spec-w-rail">
					<span class="spec-col-tag">Right rail</span>
					<strong>240 px</strong>
					<code>15 rem</code>
					<p>Flush to end edge. Article pages only.</p>
					<div class="spec-mini-items">
						<span class="is-on">On this page</span>
						<span>When to use</span>
						<span>Components used</span>
						<span>Ask your agent card</span>
					</div>
				</div>
			</div>
		</div>
	</section>

	<section class="spec-block">
		<div class="spec-block__head">
			<h2>Breakpoints and page variants</h2>
			<span>Same shell across 1920 px, 1024 px, 390 px, Index pages and Demo pages</span>
		</div>
		<div class="spec-mini-grid">
			<article class="spec-mini-card">
				<header><strong>1920 px · Wide desktop</strong><span>No max-width cap</span></header>
				<div class="spec-diag spec-diag--3col">
					<div class="d-hdr">Header · 64 px · 24 px pad</div>
					<div class="d-side">248 px</div>
					<div class="d-main">
						<span>Main · 1432 px (40 px pad)</span>
						<i class="d-prose">Prose ≤ 760 px</i>
						<i class="d-stage">Stage · 1352 px (1:1 desktop)</i>
					</div>
					<div class="d-rail">240 px</div>
				</div>
				<p>Prose stays at 760 px max. Stages expand to 1352 px. Card grids add columns automatically.</p>
			</article>

			<article class="spec-mini-card">
				<header><strong>1024 px · Compact desktop</strong><span>1024–1279 px</span></header>
				<div class="spec-diag spec-diag--2col">
					<div class="d-hdr">Header · 64 px · 24 px pad</div>
					<div class="d-side">248 px</div>
					<div class="d-main">
						<span>Main · 776 px (32 px pad)</span>
						<i class="d-prose">Inline "On this page" disclosure</i>
						<i class="d-stage">Stage · 712 px (Fit scaled)</i>
					</div>
				</div>
				<p>Right rail hides below 1280 px. "On this page" becomes a compact disclosure under the title.</p>
			</article>

			<article class="spec-mini-card">
				<header><strong>390 px · Phone</strong><span>Below 1024 px</span></header>
				<div class="spec-diag spec-diag--1col">
					<div class="d-hdr">Menu · Logo · Search · Theme (16 px)</div>
					<div class="d-main">
						<span>1 column · 16 px pad (358 px)</span>
						<i class="d-prose">Sidebar opens as drawer from Menu</i>
						<i class="d-stage">Stage · 390px view · no overflow</i>
					</div>
				</div>
				<p>Menu button at header start opens the sidebar drawer. Inline padding drops to 16 px.</p>
			</article>

			<article class="spec-mini-card">
				<header><strong>Index pages · 1440 px</strong><span>Components &amp; Templates</span></header>
				<div class="spec-diag spec-diag--2col">
					<div class="d-hdr">Header · 64 px · 24 px pad</div>
					<div class="d-side">248 px</div>
					<div class="d-main">
						<span>Main · 1192 px (inner 1112 px)</span>
						<i class="d-stage">Auto-fill card grid · no right rail</i>
					</div>
				</div>
				<p>Left sidebar stays. Right rail is omitted so the live preview card grid takes the extra 240 px.</p>
			</article>

			<article class="spec-mini-card">
				<header><strong>Demo pages · 1440 px</strong><span>Dashboards &amp; Chat</span></header>
				<div class="spec-diag spec-diag--1col">
					<div class="d-hdr">Header · 64 px · 24 px pad</div>
					<div class="d-main">
						<span>Compact intro row · 24 px gutters</span>
						<i class="d-stage">Demo frame · 1392 px wide (no site sidebar)</i>
					</div>
				</div>
				<p>No site sidebar or right rail. The embedded app demo fills 1392 px inside the 24 px gutters.</p>
			</article>

			<article class="spec-mini-card">
				<header><strong>Nodes builder · 1440 px</strong><span>Shared header + toolbar</span></header>
				<div class="spec-diag spec-diag--3col">
					<div class="d-hdr">Header (64 px) + Builder bar (48 px) · 24 px pad</div>
					<div class="d-side">Palette</div>
					<div class="d-main">
						<span>Canvas fills viewport</span>
						<i class="d-stage">⌘K &amp; Search open builder palette</i>
					</div>
					<div class="d-rail">Inspector</div>
				</div>
				<p>Palette and Inspector align to the header's 24 px gutters. At 390 px builder actions collapse into a menu.</p>
			</article>
		</div>
	</section>

	<section class="spec-block">
		<div class="spec-block__head">
			<h2>Layout rules</h2>
			<span>Simplified Technical English</span>
		</div>
		<ol class="spec-rules">
			<li><strong>Full-bleed shell:</strong> Every page spans the full viewport width. Do not use a centered max-width wrapper anywhere.</li>
			<li><strong>Header geometry:</strong> The header is 64 px tall with 24 px inline padding at 1024 px and up, and 16 px below 1024 px. The logo sits at the start edge; Search, language and theme sit at the end edge.</li>
			<li><strong>One shared sidebar:</strong> Foundations, Components, Templates, Get started, Workflows and Reference use the same 248 px left sidebar (<code>--ts-side-nav-width</code>), flush to the start edge with an end hairline border.</li>
			<li><strong>Fluid main column:</strong> Inline padding is 40 px at 1280 px and up, 32 px from 1024 to 1279 px, and 16 px below 1024 px.</li>
			<li><strong>Measure vs. wide content:</strong> Breadcrumbs, titles, ledes and prose stop at 760 px (<code>--ts-content-width</code>). Stages, code blocks, tables, card grids and demos fill the full main column.</li>
			<li><strong>Article rail only:</strong> The 240 px right rail sits flush to the end edge on article pages at 1280 px and up. Below 1280 px it collapses into an inline disclosure. Index pages have no right rail.</li>
			<li><strong>Template preview stage:</strong> The toolbar stays on one row with Preview, Code and Components used at the start, and language, theme, Fit/390px and Expand at the end. Fit renders the template at 1280 px and scales it down to fit.</li>
			<li><strong>Demo pages:</strong> Dashboards and Chat omit the site sidebar. A compact intro row sits under the header, and the demo frame fills the width inside 24 px gutters.</li>
			<li><strong>Logical CSS and tokens:</strong> Use Agent-UI <code>--ts-*</code> tokens and logical CSS properties only, so Arabic RTL mirrors every edge automatically.</li>
		</ol>
	</section>
</div>`;
}

// ---------------------------------------------------------------------------
// Shared CSS (Agent-UI tokens only, logical properties only)
// ---------------------------------------------------------------------------
const layoutCss = `${sharedSiteCss()}
${read("apps/preview/src/styles.css")}

a.ts-button { text-decoration: none; }

/* Full-bleed header (64px tall, 24px inline pad >=1024px, 16px <1024px) */
.sl-header {
	position: sticky;
	inset-block-start: 0;
	z-index: 30;
	inline-size: 100%;
	block-size: var(--ts-space-16);
	background: var(--ts-canvas);
	border-block-end: 1px solid var(--ts-border-subtle);
}
.sl-header__inner {
	display: grid;
	grid-template-columns: 1fr auto 1fr;
	align-items: center;
	gap: var(--ts-space-4);
	inline-size: 100%;
	block-size: 100%;
	padding-inline: var(--ts-space-6);
}
.sl-header__start {
	display: flex;
	align-items: center;
	justify-self: start;
	gap: var(--ts-space-2);
	min-inline-size: 0;
}
.sl-header__nav { justify-self: center; }
.sl-header__end { justify-self: end; }
.sl-menu-btn { display: none; padding-inline: var(--ts-space-2); }

/* Full-bleed footer */
.sl-footer {
	inline-size: 100%;
	border-block-start: 1px solid var(--ts-border-subtle);
	background: var(--ts-canvas);
}
.sl-footer__inner {
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	justify-content: space-between;
	gap: var(--ts-space-3) var(--ts-space-6);
	inline-size: 100%;
	padding-block: var(--ts-space-6);
	padding-inline: var(--ts-space-6);
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-sm-font-size);
}
.sl-footer__inner nav {
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	gap: var(--ts-space-3) var(--ts-space-6);
}
.sl-footer__inner nav a { color: inherit; text-decoration: none; }
.sl-footer__inner nav a:hover { color: var(--ts-text-emphasis); text-decoration: underline; }

/* Unified docs grid */
.sl-docs {
	display: grid;
	inline-size: 100%;
	align-items: start;
}
.sl-docs--article {
	grid-template-columns: var(--ts-side-nav-width) minmax(0, 1fr) 15rem;
}
.sl-docs--index {
	grid-template-columns: var(--ts-side-nav-width) minmax(0, 1fr);
}

/* Shared left sidebar: 248px flush to start edge */
.sl-sidebar {
	position: sticky;
	inset-block-start: var(--ts-space-16);
	block-size: calc(100vh - var(--ts-space-16));
	overflow-y: auto;
	display: grid;
	align-content: start;
	gap: var(--ts-space-3);
	padding: var(--ts-space-5) var(--ts-space-4);
	border-inline-end: 1px solid var(--ts-border-subtle);
	background: var(--ts-canvas);
}
.doc-search {
	display: flex;
	align-items: center;
	gap: var(--ts-space-2);
	block-size: var(--ts-control-md);
	padding-inline: var(--ts-space-2-5);
	border: 1px solid var(--ts-border);
	border-radius: var(--ts-radius-lg);
	background: var(--ts-surface);
	color: var(--ts-text-secondary);
}
.doc-search svg { inline-size: var(--ts-icon-xs); block-size: var(--ts-icon-xs); flex: none; }
.doc-search input { all: unset; min-inline-size: 0; flex: 1; font-size: var(--ts-text-xs-font-size); color: var(--ts-text); }
.doc-search input::placeholder { color: var(--ts-text-tertiary); }
.doc-search kbd {
	padding-inline: var(--ts-space-1-5);
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-xs);
	background: var(--ts-surface-secondary);
	font-size: var(--ts-text-2xs-font-size);
	color: var(--ts-text-secondary);
}
.doc-left__all {
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding: var(--ts-space-1-5) var(--ts-space-2-5);
	border-radius: var(--ts-radius-md);
	color: var(--ts-text-emphasis);
	font-size: var(--ts-text-xs-font-size);
	font-weight: 600;
	text-decoration: none;
}
.doc-left__all:hover,
.doc-left__all.is-active { background: var(--ts-primary-soft); }
.doc-count {
	display: inline-flex;
	align-items: center;
	justify-content: center;
	min-inline-size: 1.5rem;
	padding-inline: var(--ts-space-1-5);
	border-radius: var(--ts-radius-full);
	background: var(--ts-surface-secondary);
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-2xs-font-size);
	font-weight: 500;
	font-variant-numeric: tabular-nums;
}
.doc-groups { display: grid; gap: var(--ts-space-0-5); }
.doc-group__head {
	all: unset;
	box-sizing: border-box;
	display: flex;
	align-items: center;
	gap: var(--ts-space-2);
	inline-size: 100%;
	padding: var(--ts-space-1-5) var(--ts-space-2-5);
	border-radius: var(--ts-radius-md);
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-sm-font-size);
	font-weight: 500;
	cursor: pointer;
}
.doc-group__head:hover { background: var(--ts-ghost-hover); color: var(--ts-text-emphasis); }
.doc-group.is-open .doc-group__head { color: var(--ts-text-emphasis); font-weight: 600; }
.doc-group__name { flex: 1; min-inline-size: 0; }
.doc-group__chev { color: var(--ts-text-tertiary); }
.doc-group__list {
	display: grid;
	gap: var(--ts-space-0-5);
	margin: var(--ts-space-1) 0 var(--ts-space-2);
	padding: 0;
	padding-inline-start: var(--ts-space-3);
	border-inline-start: 1px solid var(--ts-border-subtle);
	margin-inline-start: var(--ts-space-3);
	list-style: none;
}
.sl-flat-list {
	display: grid;
	gap: var(--ts-space-0-5);
	margin: 0;
	padding: 0;
	list-style: none;
}
.doc-group__list a,
.sl-flat-list a {
	display: block;
	padding: var(--ts-space-1-5) var(--ts-space-2-5);
	border-radius: var(--ts-radius-md);
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-sm-font-size);
	text-decoration: none;
}
.doc-group__list a:hover,
.sl-flat-list a:hover { background: var(--ts-ghost-hover); color: var(--ts-text-emphasis); }
.doc-group__list a[aria-current="page"],
.sl-flat-list a[aria-current="page"] {
	background: var(--ts-primary-soft);
	color: var(--ts-text-emphasis);
	font-weight: 600;
}

/* Main column */
.sl-main {
	min-inline-size: 0;
	display: grid;
	gap: var(--ts-space-8);
	padding-block: var(--ts-space-6) var(--ts-space-12);
	padding-inline: var(--ts-space-10);
}
.sl-prose { max-inline-size: var(--ts-content-width); min-inline-size: 0; }
.sl-doc-top { display: grid; gap: var(--ts-space-3); }
.doc-crumb {
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	gap: var(--ts-space-1-5);
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-xs-font-size);
}
.doc-crumb a { color: inherit; text-decoration: none; }
.doc-crumb a:hover { color: var(--ts-text-emphasis); text-decoration: underline; }
.doc-crumb [aria-current="page"] { color: var(--ts-text-emphasis); font-weight: 500; }

.sl-doc-head { display: grid; gap: var(--ts-space-2-5); min-inline-size: 0; }
.sl-doc-head__title-row { display: flex; flex-wrap: wrap; align-items: center; gap: var(--ts-space-3); }
.sl-doc-head h1 {
	margin: 0;
	color: var(--ts-text-emphasis);
	font-size: var(--ts-heading-2xl-font-size);
	line-height: var(--ts-heading-2xl-line-height);
	font-weight: var(--ts-heading-2xl-font-weight);
	letter-spacing: var(--ts-heading-2xl-letter-spacing);
}
.sl-doc-head__lead {
	margin: 0;
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-md-font-size);
	line-height: var(--ts-text-md-line-height);
}
.doc-actions { display: flex; flex-wrap: wrap; align-items: center; gap: var(--ts-space-2); margin-block-start: var(--ts-space-1); }
.doc-install { inline-size: 100%; justify-content: space-between; }

/* Inline TOC disclosure (visible 1024-1279px and below) */
.sl-toc-inline {
	display: none;
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-lg);
	background: var(--ts-surface);
	margin-block-start: var(--ts-space-2);
}
.sl-toc-inline summary {
	display: flex;
	align-items: center;
	gap: var(--ts-space-2);
	padding: var(--ts-space-2-5) var(--ts-space-3);
	color: var(--ts-text-emphasis);
	font-size: var(--ts-text-xs-font-size);
	font-weight: 600;
	cursor: pointer;
	list-style: none;
}
.sl-toc-inline summary::-webkit-details-marker { display: none; }
.sl-toc-inline__chev { margin-inline-start: auto; color: var(--ts-text-tertiary); }
.sl-toc-inline nav {
	display: grid;
	gap: var(--ts-space-1);
	padding: 0 var(--ts-space-3) var(--ts-space-3);
	border-block-start: 1px solid var(--ts-border-subtle);
	padding-block-start: var(--ts-space-2-5);
}
.sl-toc-inline nav a {
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-xs-font-size);
	text-decoration: none;
	padding-block: var(--ts-space-0-5);
}
.sl-toc-inline nav a[aria-current="location"] { color: var(--ts-text-emphasis); font-weight: 600; }

/* Right rail: 240px flush to end edge */
.sl-rail {
	position: sticky;
	inset-block-start: var(--ts-space-16);
	max-block-size: calc(100vh - var(--ts-space-16));
	overflow-y: auto;
	display: grid;
	align-content: start;
	gap: var(--ts-space-5);
	padding: var(--ts-space-6) var(--ts-space-5);
}
.doc-toc { display: grid; gap: var(--ts-space-2-5); }
.doc-toc__head {
	display: flex;
	align-items: center;
	gap: var(--ts-space-2);
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-xs-font-size);
	font-weight: 600;
}
.doc-toc nav { display: grid; border-inline-start: 1px solid var(--ts-border-subtle); }
.doc-toc nav a {
	padding: var(--ts-space-1-5) var(--ts-space-3);
	margin-inline-start: -1px;
	border-inline-start: 2px solid transparent;
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-xs-font-size);
	text-decoration: none;
}
.doc-toc nav a:hover { color: var(--ts-text-emphasis); }
.doc-toc nav a[aria-current="location"] {
	border-inline-start-color: var(--ts-text-emphasis);
	color: var(--ts-text-emphasis);
	font-weight: 600;
}
.doc-agent-card {
	display: grid;
	gap: var(--ts-space-2-5);
	padding: var(--ts-space-4);
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-xl);
	background: var(--ts-surface);
}
.doc-agent-card h3 { margin: 0; color: var(--ts-text-emphasis); font-size: var(--ts-text-sm-font-size); font-weight: 600; }
.doc-agent-card p { margin: 0; color: var(--ts-text-secondary); font-size: var(--ts-text-xs-font-size); line-height: var(--ts-text-xs-line-height); }
.doc-agent-card__btn { inline-size: 100%; }

/* Preview stage spanning full main column */
.sl-stage {
	inline-size: 100%;
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-2xl);
	background: var(--ts-surface);
	overflow: hidden;
	box-shadow: var(--ts-shadow-100);
}
.sl-stage__bar {
	display: flex;
	flex-wrap: nowrap;
	align-items: center;
	justify-content: space-between;
	gap: var(--ts-space-2);
	padding: var(--ts-space-2-5) var(--ts-space-3);
	border-block-end: 1px solid var(--ts-border-subtle);
	overflow-x: auto;
	scrollbar-width: none;
}
.stage-tabs .ts-segmented-control__item {
	min-block-size: var(--ts-control-sm);
	font-size: var(--ts-text-xs-font-size);
	font-weight: 500;
	white-space: nowrap;
}
.sl-stage__controls {
	display: flex;
	flex-wrap: nowrap;
	align-items: center;
	gap: var(--ts-space-1-5);
	flex: none;
}
.stage-seg .ts-segmented-control__item {
	min-block-size: var(--ts-control-xs);
	min-inline-size: var(--ts-control-xs);
	padding-inline: var(--ts-space-2);
	font-size: var(--ts-text-xs-font-size);
	gap: var(--ts-space-1);
	white-space: nowrap;
}
.stage-seg svg { inline-size: var(--ts-icon-xs); block-size: var(--ts-icon-xs); }
.sl-expand-btn {
	block-size: var(--ts-control-sm);
	padding-inline: var(--ts-space-2-5);
	font-size: var(--ts-text-xs-font-size);
	white-space: nowrap;
}
.sl-stage__canvas {
	padding: var(--ts-space-4);
	background: var(--ts-surface-secondary);
}
.sl-stage__canvas--centered {
	display: grid;
	place-items: center;
	min-block-size: 20rem;
	padding: var(--ts-space-8) var(--ts-space-6);
}
.sl-tl-card { inline-size: 100%; max-inline-size: 32rem; }

/* Scaled 1280px desktop template preview */
.sl-scale-outer {
	position: relative;
	inline-size: 100%;
	overflow: hidden;
}
.sl-scale-inner {
	position: absolute;
	inset-block-start: 0;
	inset-inline-start: 0;
	inline-size: 1280px;
	transform-origin: top left;
}
[dir="rtl"] .sl-scale-inner {
	transform-origin: top right;
}

/* Desktop TeamBoard at natural 1280px width */
.pv-desktop {
	display: grid;
	grid-template-columns: var(--ts-side-nav-width) minmax(0, 1fr);
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-2xl);
	background: var(--ts-canvas);
	overflow: hidden;
	min-block-size: 40rem;
}
.pv-d-sidebar {
	display: flex;
	flex-direction: column;
	gap: var(--ts-space-3);
	padding: var(--ts-space-4);
	background: var(--ts-canvas);
}
.pv-d-brand { display: flex; align-items: center; gap: var(--ts-space-2-5); }
.pv-d-brand__mark {
	display: inline-grid;
	place-items: center;
	inline-size: var(--ts-space-9, 2.25rem);
	block-size: var(--ts-space-9, 2.25rem);
	border-radius: var(--ts-radius-lg);
	background: var(--ts-primary-solid);
	color: var(--ts-text-inverse);
	font-weight: 600;
	font-size: var(--ts-text-sm-font-size);
	flex: none;
}
.pv-d-brand__mark svg { inline-size: var(--ts-icon-sm); block-size: var(--ts-icon-sm); }
.pv-d-brand__name { color: var(--ts-text-emphasis); font-size: var(--ts-text-sm-font-size); font-weight: 600; }
.pv-d-brand__sub { color: var(--ts-text-secondary); font-size: var(--ts-text-xs-font-size); }
.pv-d-section {
	margin-block-start: var(--ts-space-2);
	padding-inline: var(--ts-space-2);
	color: var(--ts-text-tertiary);
	font-size: var(--ts-text-xs-font-size);
	font-weight: 500;
}
.pv-d-nav { display: grid; gap: var(--ts-space-0-5); }
.pv-d-nav__item {
	padding: var(--ts-space-2) var(--ts-space-3);
	border-radius: var(--ts-radius-lg);
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-sm-font-size);
}
.pv-d-nav__item.is-active { background: var(--ts-alpha-08); color: var(--ts-text-emphasis); font-weight: 600; }
.pv-d-squad { display: grid; gap: var(--ts-space-1-5); }
.pv-d-squad__row {
	display: flex;
	align-items: center;
	gap: var(--ts-space-2-5);
	padding: var(--ts-space-1-5) var(--ts-space-2);
	border-radius: var(--ts-radius-lg);
}
.pv-d-squad__row.is-featured { background: var(--ts-surface); border: 1px solid var(--ts-border-subtle); }
.pv-d-squad__row > div { display: grid; flex: 1; min-inline-size: 0; }
.pv-d-squad__row strong { color: var(--ts-text-emphasis); font-size: var(--ts-text-xs-font-size); font-weight: 600; }
.pv-d-squad__row span { color: var(--ts-text-secondary); font-size: var(--ts-text-2xs-font-size); }
.pv-d-squad__row i { inline-size: var(--ts-space-2); block-size: var(--ts-space-2); border-radius: var(--ts-radius-full); flex: none; }
.pv-d-squad__row i.is-on { background: var(--ts-success-solid); }
.pv-d-squad__row i.is-off { background: var(--ts-border-strong); }
.pv-d-user {
	margin-block-start: auto;
	display: flex;
	align-items: center;
	gap: var(--ts-space-2-5);
	padding-block-start: var(--ts-space-3);
	border-block-start: 1px solid var(--ts-border-subtle);
}
.pv-d-user > div { display: grid; }
.pv-d-user strong { color: var(--ts-text-emphasis); font-size: var(--ts-text-xs-font-size); font-weight: 600; }
.pv-d-user span { color: var(--ts-text-secondary); font-size: var(--ts-text-2xs-font-size); }

.pv-d-panel {
	display: grid;
	align-content: start;
	gap: var(--ts-space-5);
	padding: var(--ts-space-6);
	background: var(--ts-panel);
	border-start-start-radius: var(--ts-radius-2xl);
	border-end-start-radius: var(--ts-radius-2xl);
	border-inline-start: 1px solid var(--ts-border-subtle);
	min-inline-size: 0;
}
.pv-d-header {
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	justify-content: space-between;
	gap: var(--ts-space-3);
}
.pv-d-header h3 { margin: 0; color: var(--ts-text-emphasis); font-size: var(--ts-heading-xl-font-size); font-weight: 600; }
.pv-d-header p { margin: var(--ts-space-1) 0 0; color: var(--ts-text-secondary); font-size: var(--ts-text-sm-font-size); }
.pv-header__meta { display: flex; flex-wrap: wrap; align-items: center; gap: var(--ts-space-2-5); }
.pv-avatars { display: flex; align-items: center; }
.pv-av {
	display: inline-grid;
	place-items: center;
	inline-size: var(--ts-space-8);
	block-size: var(--ts-space-8);
	border-radius: var(--ts-radius-full);
	background: var(--ts-surface-secondary);
	border: 1px solid var(--ts-border);
	color: var(--ts-text-emphasis);
	font-size: var(--ts-text-xs-font-size);
	font-weight: 600;
	flex: none;
}
.pv-avatars .pv-av + .pv-av { margin-inline-start: calc(-1 * var(--ts-space-2)); }
.pv-av.is-mate { background: var(--ts-surface); overflow: hidden; }

.pv-d-workspace {
	display: grid;
	grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr);
	gap: var(--ts-space-4);
	align-items: start;
}
.pv-d-thread {
	display: grid;
	gap: var(--ts-space-4);
	padding: var(--ts-space-5);
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-2xl);
	background: var(--ts-surface);
}
.pv-msg { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: var(--ts-space-3); align-items: start; }
.pv-msg__body { display: grid; gap: var(--ts-space-1-5); min-inline-size: 0; }
.pv-msg__head { display: flex; flex-wrap: wrap; align-items: baseline; gap: var(--ts-space-2); }
.pv-msg__head strong { color: var(--ts-text-emphasis); font-size: var(--ts-text-sm-font-size); font-weight: 600; }
.pv-msg__head span { color: var(--ts-text-tertiary); font-size: var(--ts-text-xs-font-size); }
.pv-via { padding: 0 var(--ts-space-2); border-radius: var(--ts-radius-full); background: var(--ts-surface-secondary); color: var(--ts-text-secondary); }
.pv-msg__body p { margin: 0; color: var(--ts-text); font-size: var(--ts-text-sm-font-size); line-height: var(--ts-text-sm-line-height); }
.pv-mention { color: var(--ts-link); font-weight: 500; }
.pv-run {
	display: grid;
	gap: var(--ts-space-2-5);
	margin-block-start: var(--ts-space-1);
	padding: var(--ts-space-3);
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-xl);
	background: var(--ts-surface-secondary);
}
.pv-run__head { display: flex; align-items: center; justify-content: space-between; gap: var(--ts-space-2); }
.pv-run__head strong { color: var(--ts-text-emphasis); font-size: var(--ts-text-sm-font-size); }
.pv-run__bar { block-size: var(--ts-space-1-5); border-radius: var(--ts-radius-full); background: var(--ts-alpha-08); overflow: hidden; }
.pv-run__bar i { display: block; block-size: 100%; border-radius: inherit; background: var(--ts-info-solid); }
.pv-run__steps { display: grid; gap: var(--ts-space-1-5); margin: 0; padding: 0; list-style: none; }
.pv-run__steps li { display: flex; align-items: center; gap: var(--ts-space-2); color: var(--ts-text-secondary); font-size: var(--ts-text-xs-font-size); }
.pv-run__steps li.is-done .ic { color: var(--ts-success-text); }
.pv-run__steps li.is-active { color: var(--ts-text-emphasis); font-weight: 500; }
.pv-dot { inline-size: var(--ts-space-2); block-size: var(--ts-space-2); border-radius: var(--ts-radius-full); background: var(--ts-info-solid); flex: none; margin-inline: var(--ts-space-0-5); }
.pv-dot--muted { background: var(--ts-border-strong); }
.pv-run__foot { display: flex; justify-content: space-between; color: var(--ts-text-tertiary); font-size: var(--ts-text-xs-font-size); font-variant-numeric: tabular-nums; }
.pv-composer {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: var(--ts-space-2);
	padding: var(--ts-space-2-5) var(--ts-space-4);
	border: 1px solid var(--ts-border);
	border-radius: var(--ts-radius-full);
	background: var(--ts-surface);
	color: var(--ts-text-tertiary);
	font-size: var(--ts-text-xs-font-size);
}
.pv-composer__send {
	display: inline-grid;
	place-items: center;
	inline-size: var(--ts-space-8);
	block-size: var(--ts-space-8);
	border-radius: var(--ts-radius-full);
	background: var(--ts-primary-solid);
	color: var(--ts-text-inverse);
	flex: none;
}
.pv-composer__send svg { inline-size: var(--ts-icon-xs); block-size: var(--ts-icon-xs); }
[dir="rtl"] .pv-composer__send svg { transform: scaleX(-1); }

.pv-d-pane { display: grid; gap: var(--ts-space-4); min-inline-size: 0; }
.pv-card {
	display: grid;
	gap: var(--ts-space-3);
	padding: var(--ts-space-4);
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-2xl);
	background: var(--ts-surface);
}
.pv-card__head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--ts-space-2); }
.pv-card__head strong { color: var(--ts-text-emphasis); font-size: var(--ts-text-sm-font-size); font-weight: 600; }
.pv-wf { position: relative; display: grid; gap: var(--ts-space-2-5); }
.pv-wf__playhead {
	position: absolute;
	inset-block: 0;
	inset-inline-start: 78%;
	inline-size: 1.5px;
	background: var(--ts-info-solid);
	opacity: 0.7;
}
.pv-wf__row { display: grid; grid-template-columns: 5.5rem minmax(0, 1fr); align-items: center; gap: var(--ts-space-2); }
.pv-wf__who { display: flex; align-items: center; gap: var(--ts-space-1-5); color: var(--ts-text-secondary); font-size: var(--ts-text-xs-font-size); min-inline-size: 0; }
.pv-wf__who span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.pv-wf__track { position: relative; block-size: var(--ts-space-4); border-radius: var(--ts-radius-xs); background: var(--ts-surface-secondary); }
.pv-wf__track i { position: absolute; inset-block: 2px; border-radius: var(--ts-radius-2xs); }
.pv-wf__track i.is-done { background: var(--ts-primary-solid); opacity: 0.78; }
.pv-wf__track i.is-run { background: var(--ts-info-surface); border: 1px dashed var(--ts-info-solid); }
.pv-wf__track i.is-wait { background: var(--ts-border-strong); }
.pv-tl { display: grid; gap: var(--ts-space-2-5); margin: 0; padding: 0; list-style: none; }
.pv-tl li { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: center; gap: var(--ts-space-2); font-size: var(--ts-text-xs-font-size); color: var(--ts-text-secondary); }
.pv-tl li i { inline-size: var(--ts-space-2); block-size: var(--ts-space-2); border-radius: var(--ts-radius-full); }
.pv-tl li i.is-ok { background: var(--ts-success-solid); }
.pv-tl li i.is-info { background: var(--ts-info-solid); }
.pv-tl li i.is-wait { background: var(--ts-border-strong); }
.pv-tl li b { color: var(--ts-text-tertiary); font-weight: 500; font-variant-numeric: tabular-nums; }

/* Phone preview inside 390px comp */
.pv-phone {
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-xl);
	background: var(--ts-panel);
	overflow: hidden;
}
.pv-phone__bar {
	display: flex;
	align-items: center;
	gap: var(--ts-space-2);
	padding: var(--ts-space-2-5) var(--ts-space-3);
	border-block-end: 1px solid var(--ts-border-subtle);
	background: var(--ts-canvas);
}
.pv-phone__bar strong { flex: 1; color: var(--ts-text-emphasis); font-size: var(--ts-text-xs-font-size); }
.pv-phone__body { display: grid; gap: var(--ts-space-3); padding: var(--ts-space-3); }
.pv-phone__head { display: grid; gap: var(--ts-space-2); }
.pv-phone__head h3 { margin: 0; color: var(--ts-text-emphasis); font-size: var(--ts-text-md-font-size); font-weight: 600; }
.pv-phone__tabs { inline-size: 100%; }

/* Standard docs sections */
.doc-sec { display: grid; gap: var(--ts-space-3); min-inline-size: 0; }
.doc-sec h2 {
	margin: 0;
	color: var(--ts-text-emphasis);
	font-size: var(--ts-heading-lg-font-size);
	line-height: var(--ts-heading-lg-line-height);
	font-weight: var(--ts-heading-lg-font-weight);
	letter-spacing: var(--ts-heading-lg-letter-spacing);
}
.doc-sec__lead { margin: var(--ts-space-1) 0 0; color: var(--ts-text-secondary); font-size: var(--ts-text-sm-font-size); }
.when-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--ts-space-4); }
.when-card {
	display: grid;
	align-content: start;
	gap: var(--ts-space-3);
	padding: var(--ts-space-5);
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-xl);
	background: var(--ts-surface);
}
.when-card h3 { margin: 0; color: var(--ts-text-emphasis); font-size: var(--ts-text-sm-font-size); font-weight: 600; }
.when-card ul { display: grid; gap: var(--ts-space-2-5); margin: 0; padding: 0; list-style: none; }
.when-card li { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: var(--ts-space-2); align-items: start; color: var(--ts-text-secondary); font-size: var(--ts-text-sm-font-size); }
.when-card li strong { color: var(--ts-text-emphasis); font-weight: 600; }
.when-ok { color: var(--ts-success-text); margin-block-start: var(--ts-space-0-5); }
.when-no { color: var(--ts-text-tertiary); margin-block-start: var(--ts-space-0-5); }

.doc-table-wrap { border: 1px solid var(--ts-border-subtle); border-radius: var(--ts-radius-xl); background: var(--ts-surface); overflow-x: auto; }
.doc-table { inline-size: 100%; border-collapse: collapse; font-size: var(--ts-text-sm-font-size); }
.doc-table th, .doc-table td { padding: var(--ts-space-3) var(--ts-space-4); border-block-end: 1px solid var(--ts-border-subtle); text-align: start; vertical-align: top; }
.doc-table thead th { background: var(--ts-surface-secondary); color: var(--ts-text-secondary); font-size: var(--ts-text-xs-font-size); font-weight: 600; }
.doc-table tbody tr:last-child td { border-block-end: 0; }
.doc-comp-link { color: var(--ts-link); font-family: var(--ts-font-mono); font-size: var(--ts-code-font-size); font-weight: 500; text-decoration: none; white-space: nowrap; }
.doc-code { font-family: var(--ts-font-mono); font-size: var(--ts-code-font-size); font-weight: 500; color: var(--ts-text-emphasis); white-space: nowrap; }
.doc-type { font-family: var(--ts-font-mono); font-size: var(--ts-text-xs-font-size); color: var(--ts-text-secondary); overflow-wrap: anywhere; }
.doc-kbd { display: inline-flex; align-items: center; padding: var(--ts-space-0-5) var(--ts-space-2); border: 1px solid var(--ts-border); border-radius: var(--ts-radius-sm); background: var(--ts-surface-secondary); font-family: var(--ts-font-mono); font-size: var(--ts-text-xs-font-size); color: var(--ts-text-emphasis); white-space: nowrap; }
.doc-motion-note { margin: 0; color: var(--ts-text-secondary); font-size: var(--ts-text-xs-font-size); }

.code-card { border: 1px solid var(--ts-border-subtle); border-radius: var(--ts-radius-xl); background: var(--ts-surface); overflow: hidden; }
.code-card__bar { display: flex; align-items: center; justify-content: space-between; gap: var(--ts-space-2); padding: var(--ts-space-2) var(--ts-space-3); border-block-end: 1px solid var(--ts-border-subtle); background: var(--ts-surface-secondary); }
.code-card__files { display: flex; flex-wrap: wrap; gap: var(--ts-space-1); }
.code-file { padding: var(--ts-space-1) var(--ts-space-2-5); border-radius: var(--ts-radius-md); color: var(--ts-text-secondary); font-family: var(--ts-font-mono); font-size: var(--ts-text-xs-font-size); }
.code-file.is-active { background: var(--ts-surface); color: var(--ts-text-emphasis); font-weight: 600; box-shadow: var(--ts-shadow-100); }
.code-card__body { padding: var(--ts-space-4); overflow-x: auto; }
.code-card__body pre { margin: 0; font-family: var(--ts-font-mono); font-size: var(--ts-code-font-size); line-height: var(--ts-code-line-height); color: var(--ts-text); }

/* Index page hero + auto-fill card grid */
.idx-hero { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: var(--ts-space-4) var(--ts-space-6); }
.idx-hero__copy { display: grid; gap: var(--ts-space-2); }
.idx-hero h1 { margin: 0; color: var(--ts-text-emphasis); font-size: var(--ts-heading-2xl-font-size); line-height: var(--ts-heading-2xl-line-height); font-weight: var(--ts-heading-2xl-font-weight); }
.idx-hero p { margin: 0; color: var(--ts-text-secondary); font-size: var(--ts-text-md-font-size); line-height: var(--ts-text-md-line-height); }
.idx-hero__controls { display: flex; flex-wrap: wrap; align-items: center; gap: var(--ts-space-2-5); }
.idx-tab__count { display: inline-flex; align-items: center; justify-content: center; min-inline-size: 1.35rem; padding-inline: var(--ts-space-1-5); border-radius: var(--ts-radius-full); background: var(--ts-surface-secondary); color: var(--ts-text-secondary); font-size: var(--ts-text-2xs-font-size); font-variant-numeric: tabular-nums; }
.idx-sections { display: grid; gap: var(--ts-space-10); }
.idx-section { display: grid; gap: var(--ts-space-4); }
.idx-section__head { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: var(--ts-space-2); }
.idx-section__title { display: flex; align-items: center; gap: var(--ts-space-2-5); }
.idx-section__head h2 { margin: 0; color: var(--ts-text-emphasis); font-size: var(--ts-heading-lg-font-size); }
.idx-section__head p { margin: 0; color: var(--ts-text-secondary); font-size: var(--ts-text-sm-font-size); }
.sl-card-grid {
	display: grid;
	grid-template-columns: repeat(auto-fill, minmax(17rem, 1fr));
	gap: var(--ts-space-4);
}
.sl-tl-mini { inline-size: 100%; max-inline-size: 14rem; }

/* Foundations Colour */
.sl-colour-modes { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--ts-space-4); }
.sl-colour-mode {
	display: grid;
	gap: var(--ts-space-3);
	padding: var(--ts-space-5);
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-2xl);
	background: var(--ts-canvas);
	color: var(--ts-text);
}
.sl-colour-mode small { color: var(--ts-text-secondary); font-size: var(--ts-text-xs-font-size); font-weight: 600; }
.sl-colour-mode__card {
	display: grid;
	gap: var(--ts-space-2-5);
	justify-items: start;
	padding: var(--ts-space-4);
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-xl);
	background: var(--ts-panel);
}
.sl-colour-mode__row { display: flex; align-items: center; gap: var(--ts-space-2-5); }
.sl-colour-mode__row strong { color: var(--ts-text-emphasis); font-size: var(--ts-text-sm-font-size); }
.sl-colour-mode__card p { margin: 0; color: var(--ts-text-secondary); font-size: var(--ts-text-xs-font-size); }
.sl-swatch-cell { display: inline-flex; align-items: center; gap: var(--ts-space-2); white-space: nowrap; }
.sl-swatch { inline-size: var(--ts-space-4); block-size: var(--ts-space-4); border-radius: var(--ts-radius-xs); border: 1px solid var(--ts-border); flex: none; }

/* Demo page (Dashboards, Chat): no sidebar, 24px gutters */
.sl-demo-page {
	inline-size: 100%;
	padding-inline: var(--ts-space-6);
	padding-block: var(--ts-space-5) var(--ts-space-10);
	display: grid;
	gap: var(--ts-space-4);
}
.sl-demo-intro {
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	justify-content: space-between;
	gap: var(--ts-space-3) var(--ts-space-6);
}
.sl-demo-intro__copy { display: grid; gap: var(--ts-space-1); max-inline-size: var(--ts-content-width); }
.sl-demo-intro__copy h1 { margin: 0; color: var(--ts-text-emphasis); font-size: var(--ts-heading-xl-font-size); line-height: var(--ts-heading-xl-line-height); font-weight: 600; }
.sl-demo-intro__copy p { margin: 0; color: var(--ts-text-secondary); font-size: var(--ts-text-sm-font-size); }
.sl-demo-intro__actions { display: flex; flex-wrap: wrap; align-items: center; gap: var(--ts-space-2); }
.sl-demo-frame {
	inline-size: 100%;
	min-block-size: 52rem;
	position: relative;
}
.sl-app-sidebar {
	flex: 0 0 var(--ts-side-nav-width);
	display: flex;
	flex-direction: column;
	gap: var(--ts-space-3);
	padding: var(--ts-space-4);
	background: var(--ts-canvas);
}
.sl-demo-panel { position: relative; }
.sl-dash-stats { grid-template-columns: repeat(6, minmax(0, 1fr)); }
.sl-chart-legend { display: flex; align-items: center; gap: var(--ts-space-3); color: var(--ts-text-secondary); font-size: var(--ts-text-xs-font-size); }
.sl-chart-legend span { display: inline-flex; align-items: center; gap: var(--ts-space-1-5); }
.sl-chart-legend i { inline-size: var(--ts-space-2-5); block-size: var(--ts-space-2-5); border-radius: var(--ts-radius-2xs); display: inline-block; }
.sl-chart-legend i.is-prev { background: var(--ts-purple-200); }
.sl-chart-legend i.is-curr { background: var(--ts-purple-600); }
.sl-barchart {
	display: grid;
	grid-template-columns: repeat(14, minmax(0, 1fr));
	gap: var(--ts-space-2);
	align-items: end;
	block-size: 15rem;
	padding-block-start: var(--ts-space-4);
}
.sl-barchart__col { display: grid; grid-template-rows: 1fr auto; gap: var(--ts-space-2); block-size: 100%; align-items: end; }
.sl-barchart__bar-wrap { display: flex; align-items: flex-end; block-size: 100%; }
.sl-barchart__bar { inline-size: 100%; border-start-start-radius: var(--ts-radius-sm); border-start-end-radius: var(--ts-radius-sm); }
.sl-barchart__bar.is-prev { background: var(--ts-purple-200); }
.sl-barchart__bar.is-curr { background: var(--ts-purple-600); }
.sl-barchart__lbl { text-align: center; color: var(--ts-text-tertiary); font-size: var(--ts-text-2xs-font-size); font-variant-numeric: tabular-nums; }
.sl-demo-launcher {
	position: absolute;
	inset-block-end: var(--ts-space-5);
	inset-inline-end: var(--ts-space-5);
}
.sl-launcher-pill { box-shadow: var(--ts-shadow-300); padding-inline: var(--ts-space-2-5) var(--ts-space-3); }
.sl-launcher-count {
	display: inline-grid;
	place-items: center;
	min-inline-size: var(--ts-space-5);
	block-size: var(--ts-space-5);
	padding-inline: var(--ts-space-1);
	border-radius: var(--ts-radius-full);
	background: var(--ts-alpha-20);
	font-size: var(--ts-text-2xs-font-size);
	font-variant-numeric: tabular-nums;
}

/* Breakpoints: 1024-1279px hides right rail, pads main 32px */
@media (max-width: 79.9375rem) {
	.sl-header__inner { gap: var(--ts-space-2); }
	.site-nav a { padding-inline: var(--ts-space-2); }
	.sl-docs--article { grid-template-columns: var(--ts-side-nav-width) minmax(0, 1fr); }
	.sl-rail { display: none; }
	.sl-toc-inline { display: block; }
	.sl-main { padding-inline: var(--ts-space-8); }
}

/* Breakpoints: <1024px sidebar becomes drawer, header/main pad 16px */
@media (max-width: 63.9375rem) {
	.sl-header__inner { grid-template-columns: auto 1fr; padding-inline: var(--ts-space-4); }
	.sl-header__nav { display: none; }
	.sl-menu-btn { display: inline-flex; }
	.sl-docs--article,
	.sl-docs--index { grid-template-columns: minmax(0, 1fr); }
	.sl-sidebar { display: none; }
	.sl-main { padding-inline: var(--ts-space-4); padding-block: var(--ts-space-5) var(--ts-space-10); gap: var(--ts-space-6); }
	.sl-footer__inner { padding-inline: var(--ts-space-4); }
	.when-grid,
	.sl-colour-modes { grid-template-columns: minmax(0, 1fr); }
}

/* Phone <= 480px (390px) */
@media (max-width: 30rem) {
	.site-brand span,
	.sl-search-btn__label,
	.sl-search-btn__kbd,
	.sl-expand-btn__label { display: none; }
	.sl-header__inner { gap: var(--ts-space-2); }
	.sl-doc-head h1 { font-size: var(--ts-heading-xl-font-size); line-height: var(--ts-heading-xl-line-height); }
	.sl-stage__bar { flex-wrap: wrap; gap: var(--ts-space-2); }
	.sl-stage__controls { flex: 1 1 100%; flex-wrap: wrap; }
	.sl-stage__canvas { padding: var(--ts-space-3); }
	.doc-comp-link { white-space: normal; overflow-wrap: anywhere; }
	.doc-table th, .doc-table td { padding: var(--ts-space-2-5) var(--ts-space-3); font-size: var(--ts-text-xs-font-size); }
}

/* Annotated spec sheet styles */
.spec-sheet {
	inline-size: 100%;
	padding: var(--ts-space-8) var(--ts-space-10) var(--ts-space-12);
	display: grid;
	gap: var(--ts-space-10);
}
.spec-sheet__head {
	display: flex;
	flex-wrap: wrap;
	align-items: flex-end;
	justify-content: space-between;
	gap: var(--ts-space-6);
	padding-block-end: var(--ts-space-6);
	border-block-end: 1px solid var(--ts-border-subtle);
}
.spec-kicker {
	display: inline-block;
	margin-block-end: var(--ts-space-2);
	padding: var(--ts-space-0-5) var(--ts-space-2-5);
	border-radius: var(--ts-radius-full);
	background: var(--ts-surface-secondary);
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-xs-font-size);
	font-weight: 600;
}
.spec-sheet__head h1 { margin: 0; color: var(--ts-text-emphasis); font-size: var(--ts-heading-2xl-font-size); }
.spec-sheet__head p { margin: var(--ts-space-2) 0 0; max-inline-size: var(--ts-content-width); color: var(--ts-text-secondary); font-size: var(--ts-text-md-font-size); }
.spec-meta { display: flex; flex-wrap: wrap; gap: var(--ts-space-5); }
.spec-meta > div { display: grid; gap: var(--ts-space-0-5); }
.spec-meta span { color: var(--ts-text-tertiary); font-size: var(--ts-text-xs-font-size); }
.spec-meta strong, .spec-meta code { color: var(--ts-text-emphasis); font-size: var(--ts-text-xs-font-size); font-weight: 600; }

.spec-block { display: grid; gap: var(--ts-space-4); }
.spec-block__head { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: var(--ts-space-2); }
.spec-block__head h2 { margin: 0; color: var(--ts-text-emphasis); font-size: var(--ts-heading-lg-font-size); }
.spec-block__head span { color: var(--ts-text-secondary); font-size: var(--ts-text-xs-font-size); }

.spec-ruler {
	position: relative;
	block-size: var(--ts-space-6);
	border-block-end: 1px solid var(--ts-border);
	font-family: var(--ts-font-mono);
	font-size: var(--ts-text-2xs-font-size);
	color: var(--ts-text-secondary);
}
.spec-ruler span {
	position: absolute;
	inset-block-end: var(--ts-space-1);
	transform: translateX(-2px);
	white-space: nowrap;
}
.spec-ruler span.is-end { transform: none; }

.spec-wire-1440 {
	border: 1px solid var(--ts-border);
	border-radius: var(--ts-radius-2xl);
	background: var(--ts-panel);
	overflow: hidden;
}
.spec-w-header {
	position: relative;
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: var(--ts-space-3);
	block-size: var(--ts-space-16);
	padding-inline: var(--ts-space-4);
	border-block-end: 1px solid var(--ts-border-subtle);
	background: var(--ts-surface);
	font-size: var(--ts-text-xs-font-size);
}
.spec-w-nav { color: var(--ts-text-secondary); }
.spec-pill-edge {
	padding: var(--ts-space-0-5) var(--ts-space-2);
	border-radius: var(--ts-radius-full);
	background: var(--ts-info-surface);
	color: var(--ts-info-surface-text);
	font-family: var(--ts-font-mono);
	font-size: var(--ts-text-2xs-font-size);
	font-weight: 600;
}
.spec-dim-badge {
	position: absolute;
	inset-block-end: var(--ts-space-1);
	inset-inline-start: 50%;
	transform: translateX(-50%);
	color: var(--ts-text-tertiary);
	font-family: var(--ts-font-mono);
	font-size: var(--ts-text-2xs-font-size);
}
.spec-w-cols {
	display: grid;
	grid-template-columns: 17.22% 1fr 16.67%;
	min-block-size: 22rem;
}
.spec-w-side, .spec-w-rail {
	display: grid;
	align-content: start;
	gap: var(--ts-space-2);
	padding: var(--ts-space-4);
	background: var(--ts-canvas);
}
.spec-w-side { border-inline-end: 1px solid var(--ts-border-subtle); }
.spec-w-rail { border-inline-start: 1px solid var(--ts-border-subtle); }
.spec-w-side strong, .spec-w-rail strong { color: var(--ts-text-emphasis); font-size: var(--ts-heading-md-font-size); }
.spec-w-side p, .spec-w-rail p { margin: 0; color: var(--ts-text-secondary); font-size: var(--ts-text-xs-font-size); }
.spec-col-tag { color: var(--ts-info-surface-text); font-size: var(--ts-text-2xs-font-size); font-weight: 600; }
.spec-mini-items { display: grid; gap: var(--ts-space-1); margin-block-start: var(--ts-space-2); }
.spec-mini-items span {
	padding: var(--ts-space-1) var(--ts-space-2);
	border-radius: var(--ts-radius-sm);
	background: var(--ts-surface-secondary);
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-2xs-font-size);
}
.spec-mini-items span.is-on { background: var(--ts-primary-soft); color: var(--ts-text-emphasis); font-weight: 600; }

.spec-w-main {
	display: grid;
	grid-template-columns: 2.5rem minmax(0, 1fr) 2.5rem;
	background: var(--ts-panel);
}
.spec-w-pad {
	display: grid;
	place-items: center;
	background: var(--ts-info-surface);
	color: var(--ts-info-surface-text);
	font-family: var(--ts-font-mono);
	font-size: var(--ts-text-2xs-font-size);
	writing-mode: vertical-rl;
}
.spec-w-stage { display: grid; align-content: start; gap: var(--ts-space-3); padding: var(--ts-space-4); }
.spec-w-main-meta { display: flex; justify-content: space-between; align-items: center; gap: var(--ts-space-2); }
.spec-w-prose {
	display: grid;
	gap: var(--ts-space-1);
	max-inline-size: 87%;
	padding: var(--ts-space-3);
	border: 1px dashed var(--ts-border-strong);
	border-radius: var(--ts-radius-lg);
	background: var(--ts-surface);
	font-size: var(--ts-text-xs-font-size);
}
.spec-w-prose strong { color: var(--ts-text-emphasis); }
.spec-w-prose span { color: var(--ts-text-secondary); }
.spec-w-preview {
	border: 1px solid var(--ts-border);
	border-radius: var(--ts-radius-xl);
	background: var(--ts-surface);
	overflow: hidden;
}
.spec-w-toolbar {
	display: flex;
	justify-content: space-between;
	gap: var(--ts-space-2);
	padding: var(--ts-space-2) var(--ts-space-3);
	border-block-end: 1px solid var(--ts-border-subtle);
	font-size: var(--ts-text-2xs-font-size);
	color: var(--ts-text-secondary);
}
.spec-w-canvas {
	display: grid;
	gap: var(--ts-space-1);
	padding: var(--ts-space-4);
	background: var(--ts-surface-secondary);
	font-size: var(--ts-text-xs-font-size);
}
.spec-w-canvas strong { color: var(--ts-text-emphasis); }
.spec-w-canvas span { color: var(--ts-text-secondary); }
.spec-w-wide {
	padding: var(--ts-space-2-5) var(--ts-space-3);
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-lg);
	background: var(--ts-surface);
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-xs-font-size);
}

.spec-mini-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--ts-space-4); }
.spec-mini-card {
	display: grid;
	align-content: start;
	gap: var(--ts-space-3);
	padding: var(--ts-space-4);
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-xl);
	background: var(--ts-surface);
}
.spec-mini-card header { display: flex; justify-content: space-between; align-items: baseline; gap: var(--ts-space-2); }
.spec-mini-card header strong { color: var(--ts-text-emphasis); font-size: var(--ts-text-sm-font-size); }
.spec-mini-card header span { color: var(--ts-text-tertiary); font-size: var(--ts-text-2xs-font-size); font-family: var(--ts-font-mono); }
.spec-mini-card p { margin: 0; color: var(--ts-text-secondary); font-size: var(--ts-text-xs-font-size); }

.spec-diag {
	display: grid;
	gap: var(--ts-space-1);
	padding: var(--ts-space-2);
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-lg);
	background: var(--ts-canvas);
	font-size: var(--ts-text-2xs-font-size);
}
.spec-diag--3col { grid-template-columns: 3.5rem 1fr 3.5rem; }
.spec-diag--2col { grid-template-columns: 3.5rem 1fr; }
.spec-diag--1col { grid-template-columns: 1fr; }
.spec-diag .d-hdr {
	grid-column: 1 / -1;
	padding: var(--ts-space-1) var(--ts-space-2);
	border-radius: var(--ts-radius-xs);
	background: var(--ts-surface);
	border: 1px solid var(--ts-border-subtle);
	color: var(--ts-text-emphasis);
	font-weight: 600;
}
.spec-diag .d-side, .spec-diag .d-rail {
	padding: var(--ts-space-2) var(--ts-space-1);
	border-radius: var(--ts-radius-xs);
	background: var(--ts-surface-secondary);
	color: var(--ts-text-secondary);
	text-align: center;
	font-family: var(--ts-font-mono);
}
.spec-diag .d-main {
	display: grid;
	gap: var(--ts-space-1);
	padding: var(--ts-space-2);
	border-radius: var(--ts-radius-xs);
	background: var(--ts-panel);
	border: 1px solid var(--ts-border-subtle);
}
.spec-diag .d-main span { color: var(--ts-text-secondary); font-family: var(--ts-font-mono); }
.spec-diag .d-prose, .spec-diag .d-stage {
	font-style: normal;
	padding: var(--ts-space-1) var(--ts-space-1-5);
	border-radius: var(--ts-radius-xs);
}
.spec-diag .d-prose { background: var(--ts-surface); border: 1px dashed var(--ts-border-strong); color: var(--ts-text-emphasis); max-inline-size: 75%; }
.spec-diag .d-stage { background: var(--ts-info-surface); color: var(--ts-info-surface-text); font-weight: 500; }

.spec-rules {
	display: grid;
	grid-template-columns: repeat(3, minmax(0, 1fr));
	gap: var(--ts-space-4);
	margin: 0;
	padding: 0;
	list-style: none;
	counter-reset: rule;
}
.spec-rules li {
	counter-increment: rule;
	padding: var(--ts-space-4);
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-xl);
	background: var(--ts-surface);
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-xs-font-size);
	line-height: var(--ts-text-sm-line-height);
}
.spec-rules li strong { color: var(--ts-text-emphasis); }
.spec-rules li code { font-family: var(--ts-font-mono); color: var(--ts-text-emphasis); }

/* Nodes builder layout (D50): shared site header + builder toolbar + full-height stage */
.nb-shell {
	display: flex;
	flex-direction: column;
	min-block-size: 100vh;
	inline-size: 100%;
	background: var(--ts-canvas);
}
.nb-bar {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: var(--ts-space-3);
	inline-size: 100%;
	block-size: var(--ts-space-12);
	padding-inline: var(--ts-space-6);
	background: var(--ts-surface);
	border-block-end: 1px solid var(--ts-border-subtle);
}
.nb-bar__start,
.nb-bar__end {
	display: flex;
	align-items: center;
	gap: var(--ts-space-2);
	min-inline-size: 0;
}
.nb-crumb {
	display: inline-flex;
	align-items: center;
	gap: var(--ts-space-1-5);
	min-inline-size: 0;
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-sm-font-size);
	white-space: nowrap;
}
.nb-crumb a {
	color: inherit;
	text-decoration: none;
	border-radius: var(--ts-radius-sm);
	padding-inline: var(--ts-space-1);
}
.nb-crumb a:hover { color: var(--ts-text-emphasis); background: var(--ts-ghost-hover); }
.nb-crumb .nb-sep { color: var(--ts-text-tertiary); }
.nb-crumb strong {
	color: var(--ts-text-emphasis);
	font-weight: var(--ts-panel-title-font-weight);
	overflow: hidden;
	text-overflow: ellipsis;
}
.nb-bar__menu-btn { display: none; inline-size: var(--ts-control-sm); padding-inline: 0; border-radius: var(--ts-radius-md); }
.nb-kbd {
	display: inline-flex;
	align-items: center;
	padding-block: 1px;
	padding-inline: var(--ts-space-1-5);
	border: 1px solid var(--ts-border);
	border-radius: var(--ts-radius-xs);
	background: var(--ts-surface);
	color: var(--ts-text-secondary);
	font-family: var(--ts-font-mono);
	font-size: var(--ts-text-2xs-font-size);
	line-height: 1.3;
	white-space: nowrap;
}
.ts-button--solid .nb-kbd {
	background: transparent;
	color: inherit;
	border-color: currentColor;
	opacity: 0.72;
}
.nb-btn-danger {
	background: var(--ts-danger-surface);
	color: var(--ts-danger-surface-text);
}
[data-theme="dark"] .nb-btn-danger { color: var(--ts-red-300); }
.nb-divider-v {
	inline-size: 1px;
	block-size: var(--ts-space-4);
	background: var(--ts-border-subtle);
	margin-inline: var(--ts-space-0-5);
}

.nb-stage {
	position: relative;
	flex: 1 0 auto;
	inline-size: 100%;
	block-size: calc(100vh - var(--ts-space-16) - var(--ts-space-12));
	min-block-size: 46rem;
	overflow: hidden;
	background-color: var(--ts-canvas);
	background-image: radial-gradient(circle, var(--ts-dot-grid) 1px, transparent 1px);
	background-size: 20px 20px;
}
.nb-edges {
	position: absolute;
	inset: 0;
	inline-size: 100%;
	block-size: 100%;
	pointer-events: none;
}
.nb-edge { fill: none; stroke: var(--ts-edge); stroke-width: 1.6; }
.nb-edge[data-dim="true"] { opacity: 0.42; }
.nb-edge[data-path="true"] { stroke: var(--ts-info-solid); stroke-width: 2.2; }
.nb-dot { fill: var(--ts-info-solid); }
.nb-dot--halo { fill: var(--ts-info-surface); stroke: var(--ts-info-solid); stroke-width: 1.2; }

.nb-note {
	position: absolute;
	inset-block-start: var(--ts-space-5);
	inset-inline: 268px 360px;
	inline-size: max-content;
	max-inline-size: calc(100% - 628px);
	margin-inline: auto;
	margin-block: 0;
	display: inline-flex;
	align-items: center;
	gap: var(--ts-space-2);
	padding: var(--ts-space-2) var(--ts-space-3);
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-full);
	background: var(--ts-surface-elevated);
	box-shadow: var(--ts-shadow-100);
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-xs-font-size);
	line-height: var(--ts-text-xs-line-height);
}
.nb-note .ic { color: var(--ts-info-solid); }
.nb-note--phone {
	position: static;
	inline-size: 100%;
	max-inline-size: 100%;
	margin: 0;
	border-radius: var(--ts-radius-xl);
	align-items: flex-start;
}

.nb-node {
	position: absolute;
	background: var(--ts-node-surface);
	border: 1px solid var(--ts-node-ring);
	border-radius: var(--ts-radius-xl);
	box-shadow: var(--ts-shadow-node);
}
.nb-node[data-dim="true"] { opacity: 0.56; }
.nb-node[data-path="true"] { border-color: var(--ts-info-solid); }
.nb-node[data-selected="true"] {
	box-shadow: var(--ts-shadow-node-selected), 0 0 0 2px var(--ts-info-solid);
}
.nb-node[data-needs="true"] {
	border-color: var(--ts-warning-solid);
	box-shadow: 0 0 0 2px var(--ts-warning-solid);
}
.nb-node__needs {
	position: absolute;
	inset-block-start: calc(-1 * var(--ts-space-3));
	inset-inline-end: var(--ts-space-2);
	z-index: 2;
	border-radius: var(--ts-radius-full);
	background: var(--ts-canvas);
}
.nb-node__head {
	display: flex;
	align-items: center;
	gap: var(--ts-space-2-5);
	block-size: 54px;
	padding-inline: var(--ts-space-3);
}
.nb-node__head strong {
	display: block;
	color: var(--ts-text-emphasis);
	font-size: var(--ts-text-sm-font-size);
	font-weight: 600;
	line-height: 1.25;
}
.nb-node__head small {
	display: block;
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-xs-font-size);
	line-height: 1.25;
}
.nb-node__br {
	position: relative;
	display: flex;
	align-items: center;
	block-size: 28px;
	margin-inline: var(--ts-space-2);
	padding-inline: var(--ts-space-2);
	border-block-start: 1px solid var(--ts-border-subtle);
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-xs-font-size);
}
.nb-port {
	position: absolute;
	inline-size: 9px;
	block-size: 9px;
	border-radius: var(--ts-radius-full);
	background: var(--ts-surface);
	border: 2px solid var(--ts-border-strong);
}
.nb-port--in { inset-inline-start: -5px; inset-block-start: 22px; }
.nb-port--out { inset-inline-end: -5px; inset-block-start: 22px; }
.nb-node__br .nb-port--out { inset-inline-end: -13px; inset-block-start: 9px; }

.nb-kind {
	display: grid;
	place-items: center;
	flex: none;
	inline-size: var(--ts-control-sm);
	block-size: var(--ts-control-sm);
	border-radius: var(--ts-radius-md);
	background: var(--nb-tint, var(--ts-tint-end));
	color: var(--ts-node-ink);
}
.nb-kind--sm {
	inline-size: var(--ts-control-2xs);
	block-size: var(--ts-control-2xs);
	border-radius: var(--ts-radius-sm);
}
.nb-kind svg { inline-size: var(--ts-icon-xs); block-size: var(--ts-icon-xs); }
[data-family="agent"] { --nb-tint: var(--ts-tint-agent); }
[data-family="logic"] { --nb-tint: var(--ts-tint-logic); }
[data-family="end"] { --nb-tint: var(--ts-tint-end); }
[data-family="tool"] { --nb-tint: var(--ts-tint-tool); }
[data-family="data"] { --nb-tint: var(--ts-tint-data); }
[data-family="note"] { --nb-tint: var(--ts-tint-note); }

/* Floating builder panels aligned to header's 24 px (--ts-space-6) gutters */
.nb-float {
	position: absolute;
	background: var(--ts-panel);
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-2xl);
	box-shadow: var(--ts-shadow-overlay);
}
.nb-palette {
	inset-block-start: var(--ts-space-5);
	inset-inline-start: var(--ts-space-6);
	inline-size: 220px;
	padding: var(--ts-space-2);
	display: grid;
	gap: var(--ts-space-0-5);
}
.nb-palette__add {
	display: flex;
	align-items: center;
	justify-content: space-between;
	inline-size: 100%;
	block-size: var(--ts-control-md);
	padding-inline: var(--ts-space-2-5);
	border-radius: var(--ts-radius-md);
	background: var(--ts-surface-secondary);
	color: var(--ts-text-emphasis);
	font-size: var(--ts-text-xs-font-size);
	font-weight: 500;
}
.nb-palette__grp {
	padding: var(--ts-space-1-5) var(--ts-space-2) var(--ts-space-0-5);
	color: var(--ts-text-tertiary);
	font-size: var(--ts-text-2xs-font-size);
	font-weight: 500;
}
.nb-palette__item {
	display: flex;
	align-items: center;
	gap: var(--ts-space-2);
	padding: var(--ts-space-1) var(--ts-space-2);
	border-radius: var(--ts-radius-md);
	color: var(--ts-text-emphasis);
	font-size: var(--ts-text-xs-font-size);
}

.nb-inspector {
	inset-block-start: var(--ts-space-5);
	inset-block-end: var(--ts-space-5);
	inset-inline-end: var(--ts-space-6);
	inline-size: 312px;
	display: flex;
	flex-direction: column;
	overflow: hidden;
}
.nb-insp__head {
	display: flex;
	align-items: center;
	gap: var(--ts-space-2-5);
	padding: var(--ts-space-3) var(--ts-space-4);
	border-block-end: 1px solid var(--ts-border-subtle);
}
.nb-insp__head strong { display: block; color: var(--ts-text-emphasis); font-size: var(--ts-text-sm-font-size); font-weight: 600; }
.nb-insp__head small { display: block; color: var(--ts-text-secondary); font-size: var(--ts-text-xs-font-size); }
.nb-insp__body {
	flex: 1;
	padding: var(--ts-space-3) var(--ts-space-4);
	display: flex;
	flex-direction: column;
	gap: var(--ts-space-3);
	overflow: hidden;
}
.nb-field { display: grid; gap: var(--ts-space-1); }
.nb-field label { color: var(--ts-text-secondary); font-size: var(--ts-text-xs-font-size); font-weight: 500; }
.nb-input {
	padding: var(--ts-space-2) var(--ts-space-2-5);
	border-radius: var(--ts-radius-md);
	background: var(--ts-input-bg);
	color: var(--ts-text-emphasis);
	font-size: var(--ts-text-xs-font-size);
	line-height: 1.45;
}
.nb-input--select { display: flex; align-items: center; justify-content: space-between; gap: var(--ts-space-2); }
.nb-conn-list { display: grid; gap: var(--ts-space-1-5); }
.nb-conn-row {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: var(--ts-space-2);
	padding: var(--ts-space-1-5) var(--ts-space-2-5);
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-md);
	color: var(--ts-text-emphasis);
	font-size: var(--ts-text-xs-font-size);
}
.nb-conn-row span { color: var(--ts-text-secondary); }
.nb-conn-row--add { border-style: dashed; border-color: var(--ts-border); color: var(--ts-text-secondary); }
.nb-insp__foot {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: var(--ts-space-2);
	padding: var(--ts-space-3) var(--ts-space-4);
	border-block-start: 1px solid var(--ts-border-subtle);
}

.nb-minimap {
	inset-block-end: var(--ts-space-5);
	inset-inline-start: var(--ts-space-6);
	inline-size: 168px;
	block-size: 92px;
	padding: var(--ts-space-2);
}
.nb-minimap svg { inline-size: 100%; block-size: 100%; }

.nb-toolbar {
	inset-block-end: var(--ts-space-5);
	inset-inline: 268px 360px;
	inline-size: max-content;
	margin-inline: auto;
	display: flex;
	align-items: center;
	gap: var(--ts-space-1);
	padding: var(--ts-space-1-5);
	border-radius: var(--ts-radius-full);
	background: var(--ts-toolbar-bg);
	box-shadow: var(--ts-shadow-toolbar), var(--ts-shadow-hairline);
}

/* Nodes phone layout (390px) */
.nb-phone-main {
	position: relative;
	padding: var(--ts-space-4);
	display: grid;
	gap: var(--ts-space-3);
	align-content: start;
}
.nb-phone-menu {
	position: absolute;
	inset-block-start: var(--ts-space-1);
	inset-inline-end: var(--ts-space-4);
	z-index: 10;
	inline-size: 11.5rem;
	padding: var(--ts-space-1-5);
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-xl);
	background: var(--ts-surface-elevated);
	box-shadow: var(--ts-shadow-overlay);
	display: grid;
	gap: var(--ts-space-0-5);
}
.nb-menu-item {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: var(--ts-space-2);
	padding: var(--ts-space-2) var(--ts-space-2-5);
	border-radius: var(--ts-radius-md);
	color: var(--ts-text-emphasis);
	font-size: var(--ts-text-sm-font-size);
}
.nb-phone-switches {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: var(--ts-space-2);
}
.nb-phone-flow { display: grid; }
.nb-phone-conn { display: flex; justify-content: center; block-size: var(--ts-space-3); }
.nb-phone-conn::before {
	content: "";
	inline-size: 2px;
	block-size: 100%;
	border-radius: var(--ts-radius-full);
	background: var(--ts-edge);
}
.nb-phone-conn[data-path="true"]::before { background: var(--ts-info-solid); }
.nb-phone-step {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: var(--ts-space-2);
	padding: var(--ts-space-2-5) var(--ts-space-3);
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-xl);
	background: var(--ts-surface);
}
.nb-phone-step[data-path="true"] { border-color: var(--ts-info-solid); }
.nb-phone-step[data-selected="true"] { box-shadow: var(--ts-shadow-node-selected), 0 0 0 2px var(--ts-info-solid); }
.nb-phone-step[data-needs="true"] { border-color: var(--ts-warning-solid); }
.nb-phone-step__main { display: flex; align-items: center; gap: var(--ts-space-2-5); min-inline-size: 0; }
.nb-phone-step__copy strong { display: block; color: var(--ts-text-emphasis); font-size: var(--ts-text-sm-font-size); font-weight: 500; }
.nb-phone-step__copy span { display: block; color: var(--ts-text-secondary); font-size: var(--ts-text-xs-font-size); }

@media (max-width: 63.9375rem) {
	.nb-bar { padding-inline: var(--ts-space-4); }
	.nb-bar__action { display: none; }
	.nb-bar__menu-btn { display: inline-flex; }
}
`;

// ---------------------------------------------------------------------------
// Generate all 16 HTML files
// ---------------------------------------------------------------------------
const outDir = new URL("./", import.meta.url);
mkdirSync(outDir, { recursive: true });
const write = (name, opts) => writeFileSync(new URL(name, outDir), page({ ...opts, css: layoutCss }));

write("layout-spec-en-light.html", {
	title: "Site layout system — Annotated spec (en, light)",
	locale: "en",
	theme: "light",
	body: layoutSpecBody(),
});

write("template-page-1440-en-light.html", {
	title: "Team board — Site layout comp (1440, en, light)",
	locale: "en",
	theme: "light",
	body: templatePageBody({ locale: "en", theme: "light" }),
});

write("template-page-1440-en-dark.html", {
	title: "Team board — Site layout comp (1440, en, dark)",
	locale: "en",
	theme: "dark",
	body: templatePageBody({ locale: "en", theme: "dark" }),
});

write("template-page-1440-ar-light.html", {
	title: "لوحة الفريق — Site layout comp (1440, ar, light)",
	locale: "ar",
	theme: "light",
	body: templatePageBody({ locale: "ar", theme: "light" }),
});

write("template-page-1920-en-light.html", {
	title: "Team board — Site layout comp (1920, en, light)",
	locale: "en",
	theme: "light",
	body: templatePageBody({ locale: "en", theme: "light" }),
});

write("template-page-1024-en-light.html", {
	title: "Team board — Site layout comp (1024, en, light)",
	locale: "en",
	theme: "light",
	body: templatePageBody({ locale: "en", theme: "light" }),
});

write("template-page-390-en-light.html", {
	title: "Team board — Site layout comp (390, en, light)",
	locale: "en",
	theme: "light",
	body: templatePageBody({ locale: "en", theme: "light", phonePreview: true }),
});

write("component-page-1440-en-light.html", {
	title: "Timeline — Site layout comp (1440, en, light)",
	locale: "en",
	theme: "light",
	body: componentPageBody({ locale: "en", theme: "light" }),
});

write("component-page-1440-ar-light.html", {
	title: "Timeline — Site layout comp (1440, ar, light)",
	locale: "ar",
	theme: "light",
	body: componentPageBody({ locale: "ar", theme: "light" }),
});

write("components-index-1440-en-light.html", {
	title: "Components index — Site layout comp (1440, en, light)",
	locale: "en",
	theme: "light",
	body: componentsIndexBody({ locale: "en", theme: "light" }),
});

write("foundations-colour-1440-en-light.html", {
	title: "Foundations Colour — Site layout comp (1440, en, light)",
	locale: "en",
	theme: "light",
	body: foundationsColourBody({ locale: "en", theme: "light" }),
});

write("dashboard-home-1440-en-light.html", {
	title: "Store owner dashboard — Site layout comp (1440, en, light)",
	locale: "en",
	theme: "light",
	body: dashboardHomeBody({ locale: "en", theme: "light" }),
});

write("nodes-1440-en-light.html", {
	title: "Nodes builder — Site layout comp (1440, en, light)",
	locale: "en",
	theme: "light",
	body: nodesBuilderBody({ locale: "en", theme: "light" }),
});

write("nodes-1440-en-dark.html", {
	title: "Nodes builder — Site layout comp (1440, en, dark)",
	locale: "en",
	theme: "dark",
	body: nodesBuilderBody({ locale: "en", theme: "dark" }),
});

write("nodes-1440-ar-light.html", {
	title: "محرّر العُقَد — Site layout comp (1440, ar, light)",
	locale: "ar",
	theme: "light",
	body: nodesBuilderBody({ locale: "ar", theme: "light" }),
});

write("nodes-390-en-light.html", {
	title: "Nodes builder — Site layout comp (390, en, light)",
	locale: "en",
	theme: "light",
	body: nodesBuilderBody({ locale: "en", theme: "light", phone: true }),
});

console.log("Generated 16 site-layout comps in apps/preview/.impeccable/mocks/site-layout/");
