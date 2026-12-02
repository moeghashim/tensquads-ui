// Templates index (/templates) redesign comp; see ../README.md for its task.
//
// Layout choice & justification:
// Seven templates in a plain 2- or 3-column grid leave an orphan card on the last row.
// This comp promotes the flagship Team board template to a full-width featured card at the
// top and arranges the remaining six templates (App shell, Dashboard, List and table,
// List and detail, Settings, Chat) in an equal-height 3x2 grid (1 + 6 = 7).
// - Desktop (> 64rem): 1 featured horizontal card + 3x2 grid (zero orphans).
// - Tablet (<= 64rem): 1 featured stacked card + 2x3 grid (zero orphans).
// - Phone (390px): single-column stack with zero horizontal overflow.
// Group filter tabs (All 7, Workspace 2, Data 3, Conversation 2) mirror /components
// (components-index.mjs) while keeping every template scannable under All.
// Each card leads with a fixed-height token-only miniature preview of its real layout,
// followed by title, group label, description and component meta so varying title widths
// never misalign descriptions or break card heights.
//
// Run: node apps/preview/.impeccable/mocks/site/templates-index.mjs
// Writes templates-index-{en-light,en-dark,ar-light}.html.
import { writeFileSync } from "node:fs";
import { fmt, icons, mate, page, sharedSiteCss, siteFooter, siteHeader } from "./parts.mjs";

const GROUPS = [
	{ id: "workspace", en: "Workspace", ar: "مساحة العمل", count: 2 },
	{ id: "data", en: "Data", ar: "البيانات", count: 3 },
	{ id: "conversation", en: "Conversation", ar: "المحادثة", count: 2 },
];

// Real copy from apps/preview/src/template-catalog.ts and component imports from templates/*/*.tsx.
const TEMPLATES = [
	{
		id: "team-board",
		featured: true,
		group: "conversation",
		components: ["Chat", "AgentRun", "RunWaterfall", "AvatarStack", "Timeline"],
		totalComponents: 15,
		en: {
			title: "Team board",
			description:
				"People and squadmates in one live thread, with presence, AgentRuns and a RunWaterfall work pane.",
		},
		ar: {
			title: "لوحة الفريق",
			description: "أشخاص وأعضاء الفريق في محادثة واحدة مع حالة الحضور وبطاقات المهام ولوحة العمل الجاري.",
		},
	},
	{
		id: "app-shell",
		group: "workspace",
		components: ["Sidebar", "PageHeader", "ChatLauncher"],
		totalComponents: 4,
		en: {
			title: "App shell",
			description: "Lay out a workspace with side navigation and a content panel.",
		},
		ar: {
			title: "هيكل التطبيق",
			description: "أنشئ مساحة عمل بقائمة جانبية ولوحة محتوى.",
		},
	},
	{
		id: "dashboard",
		group: "data",
		components: ["StatTile", "BarChart", "Bars", "DataTable"],
		totalComponents: 8,
		en: {
			title: "Dashboard",
			description: "Show headline metrics, a trend, a breakdown and recent activity.",
		},
		ar: {
			title: "لوحة المؤشرات",
			description: "اعرض المؤشرات الرئيسية والاتجاهات وتوزيع العمل وآخر الأنشطة.",
		},
	},
	{
		id: "list",
		group: "data",
		components: ["DataTable", "Card", "Input"],
		totalComponents: 7,
		en: {
			title: "List and table",
			description: "Make a set of records searchable and show an empty state when needed.",
		},
		ar: {
			title: "القائمة والجدول",
			description: "أتح البحث في السجلات واعرض حالة فارغة عند الحاجة.",
		},
	},
	{
		id: "list-detail",
		group: "data",
		components: ["DataTable", "DateRangePicker", "Dialog"],
		totalComponents: 11,
		en: {
			title: "List and detail",
			description: "Filter a table and show the selected order’s details.",
		},
		ar: {
			title: "القائمة والتفاصيل",
			description: "صفِّ الطلبات واعرض تفاصيل الطلب المحدد.",
		},
	},
	{
		id: "settings",
		group: "workspace",
		components: ["Form", "Field", "Switch"],
		totalComponents: 10,
		en: {
			title: "Settings",
			description: "Show existing rules, a form to add a rule and workspace limits.",
		},
		ar: {
			title: "الإعدادات",
			description: "اعرض القواعد الحالية ونموذج إضافة قاعدة وحدود مساحة العمل.",
		},
	},
	{
		id: "chat",
		group: "conversation",
		components: ["Chat", "ChatReply", "Squadmate"],
		totalComponents: 5,
		en: {
			title: "Chat",
			description: "Show a conversation with Petra, an inline form and squad hand-offs.",
		},
		ar: {
			title: "المحادثة",
			description: "اعرض محادثة مع بترا ونموذجًا ضمن الرد والمهام المحالة إلى الفريق.",
		},
	},
];

const copy = {
	en: {
		title: "Templates",
		lead: "Copy a page layout and its styles to start a tensquads screen.",
		all: "All",
		guide: "Design guide",
		featured: "Featured",
		openTemplate: "Open template",
		componentsLabel: (n) => `${n} components`,
		statesTitle: "Card states and D36 motion",
		statesLead:
			"Interactive states for template cards. Hover lifts 2 px with --ts-shadow-300; focus uses the 2 px --ts-ring outline; press scales to 0.99 with --ts-duration-press and --ts-ease-pop.",
		stateHover: "Hover",
		stateHoverMeta: "translateY(-2px) · --ts-shadow-300 · --ts-duration-basic",
		stateFocus: "Focus-visible",
		stateFocusMeta: "outline: 2px solid var(--ts-ring) · offset 2px",
		statePress: "Press (D36)",
		statePressMeta: "scale(0.99) · --ts-duration-press (100ms) · --ts-ease-pop",
		reducedNote:
			"Reduced motion: under prefers-reduced-motion: reduce, translateY and scale are disabled; border-color and shadow feedback remain.",
		phoneTitle: "Phone layout · 390 px",
		phoneLead: "Single-column stack with horizontally scrollable group tabs and zero horizontal overflow.",
	},
	ar: {
		title: "القوالب",
		lead: "انسخ تخطيط الصفحة وأنماطها لتبدأ بناء شاشة لفريقك.",
		all: "الكل",
		guide: "دليل التصميم",
		featured: "مميز",
		openTemplate: "فتح القالب",
		componentsLabel: (n) => `${fmt.num(n, "ar")} مكوّنات`,
		statesTitle: "حالات البطاقة وحركة D36",
		statesLead:
			"الحالات التفاعلية لبطاقات القوالب. عند التمرير ترتفع ٢ بكسل مع --ts-shadow-300؛ التركيز يستخدم إطار --ts-ring بسمك ٢ بكسل؛ الضغط يتقلّص إلى ٠٫٩٩ مع --ts-duration-press و--ts-ease-pop.",
		stateHover: "التمرير",
		stateHoverMeta: "translateY(-2px) · --ts-shadow-300 · --ts-duration-basic",
		stateFocus: "التركيز بلوحة المفاتيح",
		stateFocusMeta: "outline: 2px solid var(--ts-ring) · offset 2px",
		statePress: "الضغط (D36)",
		statePressMeta: "scale(0.99) · --ts-duration-press (100ms) · --ts-ease-pop",
		reducedNote:
			"الحركة المخفّضة: عند تفعيل prefers-reduced-motion: reduce تتعطّل إزاحة الارتفاع والتقليص، ويبقى تغيير الحدود والظل.",
		phoneTitle: "تخطيط الهاتف · ٣٩٠ بكسل",
		phoneLead: "عمود واحد مع شريط مجموعات قابل للتمرير أفقيًا ودون أي تمرير أفقي للصفحة.",
	},
};

function groupLabel(groupId, locale) {
	const g = GROUPS.find((item) => item.id === groupId);
	return locale === "ar" ? g.ar : g.en;
}

// Faithful, token-only miniature previews of each template's real layout.
function templateThumb(id, locale) {
	const ar = locale === "ar";
	switch (id) {
		case "app-shell":
			return `<div class="mini-shell" aria-hidden="true">
				<div class="mini-side">
					<div class="mini-brand"><i></i><span></span></div>
					<div class="mini-nav">
						<span class="is-on"></span>
						<span></span>
						<span></span>
						<span></span>
					</div>
					<div class="mini-side__foot"><i></i><i></i><i></i></div>
				</div>
				<div class="mini-panel">
					<div class="mini-ph">
						<span class="mini-line is-title"></span>
						<span class="mini-line is-sub"></span>
					</div>
					<div class="mini-card-block">
						<span class="mini-line is-head"></span>
						<span class="mini-line is-sub"></span>
					</div>
					<div class="mini-launcher">
						${mate("petra", 14, "idle")}
						<span></span>
					</div>
				</div>
			</div>`;

		case "dashboard":
			return `<div class="mini-dash" aria-hidden="true">
				<div class="mini-dash__stats">
					<div class="mini-stat"><b>${ar ? "٨٬٤٢٠" : "$8,420"}</b><i class="is-pos"></i></div>
					<div class="mini-stat"><b>${fmt.num(186, locale)}</b><i></i></div>
					<div class="mini-stat"><b>${ar ? "٣١٪" : "31%"}</b><i></i></div>
				</div>
				<div class="mini-dash__mid">
					<div class="mini-box mini-chart">
						<i style="block-size:42%"></i>
						<i style="block-size:64%"></i>
						<i style="block-size:50%"></i>
						<i style="block-size:84%" class="is-hi"></i>
						<i style="block-size:68%"></i>
						<i style="block-size:94%" class="is-hi"></i>
					</div>
					<div class="mini-box mini-hbars">
						<div><span style="inline-size:84%"></span></div>
						<div><span style="inline-size:62%"></span></div>
						<div><span style="inline-size:44%"></span></div>
						<div><span style="inline-size:32%"></span></div>
					</div>
				</div>
				<div class="mini-box mini-strip">
					<span class="mini-line is-head"></span>
					<span class="mini-dot is-ok"></span>
				</div>
			</div>`;

		case "list":
			return `<div class="mini-list" aria-hidden="true">
				<div class="mini-list__head">
					<span class="mini-line is-head"></span>
					<div class="mini-list__tools">
						<span class="mini-input"></span>
						<span class="mini-pill"></span>
					</div>
				</div>
				<div class="mini-tbl">
					<div class="mini-tbl__row is-th"><span></span><span></span><span></span></div>
					<div class="mini-tbl__row"><span class="is-strong"></span><i class="mini-b is-ok"></i><span class="is-num"></span></div>
					<div class="mini-tbl__row"><span class="is-strong"></span><i class="mini-b is-ok"></i><span class="is-num"></span></div>
					<div class="mini-tbl__row"><span class="is-strong"></span><i class="mini-b is-warn"></i><span class="is-num"></span></div>
					<div class="mini-tbl__row"><span class="is-strong"></span><i class="mini-b is-ok"></i><span class="is-num"></span></div>
				</div>
			</div>`;

		case "list-detail":
			return `<div class="mini-ld" aria-hidden="true">
				<div class="mini-tbl mini-ld__tbl">
					<div class="mini-tbl__row is-th"><span></span><span></span></div>
					<div class="mini-tbl__row is-sel"><span class="is-strong"></span><i class="mini-b is-info"></i></div>
					<div class="mini-tbl__row"><span class="is-strong"></span><i class="mini-b is-ok"></i></div>
					<div class="mini-tbl__row"><span class="is-strong"></span><i class="mini-b is-warn"></i></div>
					<div class="mini-tbl__row"><span class="is-strong"></span><i class="mini-b is-ok"></i></div>
				</div>
				<div class="mini-ld__pane">
					<div class="mini-ld__head">
						<span class="mini-line is-head"></span>
						<i class="mini-b is-info"></i>
					</div>
					<div class="mini-dl">
						<div><span></span><b></b></div>
						<div><span></span><b></b></div>
						<div><span></span><b></b></div>
					</div>
					<div class="mini-ld__actions">
						<span class="mini-btn is-solid"></span>
						<span class="mini-btn is-soft"></span>
					</div>
				</div>
			</div>`;

		case "settings":
			return `<div class="mini-set" aria-hidden="true">
				<div class="mini-box mini-rules">
					<div class="mini-rule"><span class="mini-line is-head"></span><i class="mini-sw is-on"></i></div>
					<div class="mini-rule"><span class="mini-line is-head"></span><i class="mini-sw is-on"></i></div>
					<div class="mini-rule"><span class="mini-line is-sub"></span><i class="mini-sw"></i></div>
				</div>
				<div class="mini-set__bot">
					<div class="mini-box mini-form">
						<span class="mini-input"></span>
						<span class="mini-btn is-solid"></span>
					</div>
					<div class="mini-box mini-limits">
						<div><span></span><b></b></div>
						<div><span></span><b></b></div>
					</div>
				</div>
			</div>`;

		case "chat":
			return `<div class="mini-chat" aria-hidden="true">
				<div class="mini-chat__main">
					<div class="mini-chat__head">
						${mate("petra", 16, "idle")}
						<span class="mini-line is-head"></span>
					</div>
					<div class="mini-chat__log">
						<div class="mini-bubble is-user"><span></span></div>
						<div class="mini-turn">
							${mate("petra", 14, "done")}
							<div class="mini-turn__body">
								<span class="mini-line is-head"></span>
								<div class="mini-inline-form">
									<span class="mini-input"></span>
									<span class="mini-btn is-solid"></span>
								</div>
							</div>
						</div>
					</div>
					<div class="mini-composer"><span></span><i></i></div>
				</div>
				<div class="mini-chat__side">
					<span class="mini-line is-head"></span>
					<div class="mini-handoff">${mate("kyoto", 14, "done")}<span></span></div>
					<div class="mini-handoff">${mate("giza", 14, "idle")}<span></span></div>
					<div class="mini-handoff">${mate("pisa", 14, "running")}<span></span></div>
				</div>
			</div>`;

		case "team-board":
			return `<div class="mini-tb" aria-hidden="true">
				<div class="mini-tb__side">
					<div class="mini-brand"><i></i></div>
					<span class="is-on"></span>
					<span></span>
					<span></span>
				</div>
				<div class="mini-tb__work">
					<div class="mini-tb__header">
						<span class="mini-line is-title"></span>
						<div class="mini-tb__avatars">
							<i class="mini-av"></i><i class="mini-av"></i><i class="mini-av"></i>
							<span class="mini-b is-ok">${ar ? "٦ متصلون" : "6 online"}</span>
						</div>
					</div>
					<div class="mini-tb__cols">
						<div class="mini-tb__thread">
							<div class="mini-tb__msg">
								<i class="mini-av"></i>
								<div class="mini-tb__msg-body">
									<span class="mini-line is-head"></span>
									<span class="mini-line is-sub"></span>
								</div>
							</div>
							<div class="mini-tb__msg">
								${mate("pisa", 18, "running")}
								<div class="mini-tb__run">
									<div class="mini-tb__run-top">
										<span class="mini-line is-head"></span>
										<i class="mini-b is-info">${ar ? "قيد العمل" : "Working"}</i>
									</div>
									<div class="mini-prog"><i style="inline-size:62%"></i></div>
								</div>
							</div>
							<div class="mini-composer"><span></span><i></i></div>
						</div>
						<div class="mini-tb__pane">
							<div class="mini-wf">
								<div class="mini-wf__head">
									<span class="mini-line is-head"></span>
									<span class="mini-wf__playhead"></span>
								</div>
								<div class="mini-wf__lane">
									${mate("pisa", 14, "running")}
									<div class="mini-wf__track">
										<i class="mini-wf__bar is-done" style="inset-inline-start:0%;inline-size:38%"></i>
										<i class="mini-wf__bar is-run" style="inset-inline-start:38%;inline-size:44%"></i>
									</div>
								</div>
								<div class="mini-wf__lane">
									${mate("kyoto", 14, "done")}
									<div class="mini-wf__track">
										<i class="mini-wf__bar is-done" style="inset-inline-start:18%;inline-size:48%"></i>
									</div>
								</div>
								<div class="mini-wf__lane">
									${mate("giza", 14, "idle")}
									<div class="mini-wf__track">
										<i class="mini-wf__bar is-wait" style="inset-inline-start:56%;inline-size:34%"></i>
									</div>
								</div>
							</div>
							<div class="mini-tl">
								<div class="mini-tl__item"><i class="is-ok"></i><span></span></div>
								<div class="mini-tl__item"><i class="is-info"></i><span></span></div>
							</div>
						</div>
					</div>
				</div>
			</div>`;

		default:
			return "";
	}
}

function metaChips(t, locale) {
	const c = copy[locale];
	const shown = t.components.slice(0, 3);
	return `<div class="tpl-card__meta">
		<div class="tpl-card__chips" dir="ltr">
			${shown.map((name) => `<span class="tpl-chip">${name}</span>`).join("")}
		</div>
		<span class="tpl-card__count">${c.componentsLabel(t.totalComponents)}</span>
	</div>`;
}

function featuredCard(t, locale) {
	const c = copy[locale];
	const tc = t[locale];
	return `<a class="tpl-featured" href="#">
		<div class="tpl-featured__stage">
			${templateThumb(t.id, locale)}
		</div>
		<div class="tpl-featured__body">
			<div class="tpl-featured__tags">
				<span class="tpl-tag is-accent">${c.featured}</span>
				<span class="tpl-tag">${groupLabel(t.group, locale)}</span>
			</div>
			<h2>${tc.title}</h2>
			<p>${tc.description}</p>
			<div class="tpl-featured__chips" dir="ltr">
				${t.components.map((name) => `<span class="tpl-chip">${name}</span>`).join("")}
				<span class="tpl-chip is-muted">+${fmt.num(t.totalComponents - t.components.length, locale)}</span>
			</div>
			<div class="tpl-featured__foot">
				<span class="tpl-card__count">${c.componentsLabel(t.totalComponents)}</span>
				<span class="tpl-featured__cta">
					<span>${c.openTemplate}</span>
					<span class="ic flip-rtl">${icons.arrowEnd}</span>
				</span>
			</div>
		</div>
	</a>`;
}

function templateCard(t, locale, extraClass = "") {
	const tc = t[locale];
	return `<a class="tpl-card${extraClass ? ` ${extraClass}` : ""}" href="#">
		<div class="tpl-card__stage">
			${templateThumb(t.id, locale)}
		</div>
		<div class="tpl-card__body">
			<div class="tpl-card__title-row">
				<h3>${tc.title}</h3>
				<span class="tpl-tag">${groupLabel(t.group, locale)}</span>
			</div>
			<p>${tc.description}</p>
		</div>
		${metaChips(t, locale)}
	</a>`;
}

function statesSection(locale) {
	const c = copy[locale];
	const sample = TEMPLATES[2]; // Dashboard
	return `<section class="tpl-spec" aria-labelledby="states-heading">
		<header class="tpl-spec__head">
			<h2 id="states-heading">${c.statesTitle}</h2>
			<p>${c.statesLead}</p>
		</header>
		<div class="tpl-spec__grid">
			<div class="tpl-state-col">
				<div class="tpl-state-label">
					<strong>${c.stateHover}</strong>
					<code dir="ltr">${c.stateHoverMeta}</code>
				</div>
				${templateCard(sample, locale, "is-hover")}
			</div>
			<div class="tpl-state-col">
				<div class="tpl-state-label">
					<strong>${c.stateFocus}</strong>
					<code dir="ltr">${c.stateFocusMeta}</code>
				</div>
				${templateCard(sample, locale, "is-focus")}
			</div>
			<div class="tpl-state-col">
				<div class="tpl-state-label">
					<strong>${c.statePress}</strong>
					<code dir="ltr">${c.statePressMeta}</code>
				</div>
				${templateCard(sample, locale, "is-press")}
			</div>
		</div>
		<p class="tpl-spec__note">${c.reducedNote}</p>
	</section>`;
}

function phoneFrameSection(locale) {
	const c = copy[locale];
	const ar = locale === "ar";
	const featured = TEMPLATES[0];
	const phoneItems = TEMPLATES.slice(1, 3); // App shell + Dashboard
	return `<section class="tpl-spec" aria-labelledby="phone-heading">
		<header class="tpl-spec__head">
			<h2 id="phone-heading">${c.phoneTitle}</h2>
			<p>${c.phoneLead}</p>
		</header>
		<div class="tpl-phone-wrap">
			<div class="tpl-phone" aria-label="${c.phoneTitle}">
				<div class="tpl-phone__bar">
					<span class="tpl-phone__brand">${ar ? "نظام التصميم" : "Design system"}</span>
					<span class="tpl-phone__pill" dir="ltr">390px</span>
				</div>
				<div class="tpl-phone__content">
					<div class="tpl-phone__hero">
						<h3>${c.title}</h3>
						<p>${c.lead}</p>
						<div class="tpl-phone__actions">
							<span class="ts-button ts-button--outline ts-button--sm ts-button--pill"><span class="ic flip-rtl">${icons.doc}</span><span dir="ltr">llms.txt</span></span>
						</div>
					</div>
					<div class="tpl-phone__tabs">
						<span class="idx-tab is-active"><span>${c.all}</span><span class="idx-tab__count">${fmt.num(TEMPLATES.length, locale)}</span></span>
						${GROUPS.map((g) => `<span class="idx-tab"><span>${ar ? g.ar : g.en}</span><span class="idx-tab__count">${fmt.num(g.count, locale)}</span></span>`).join("")}
					</div>
					<div class="tpl-phone__stack">
						${templateCard(featured, locale)}
						${phoneItems.map((t) => templateCard(t, locale)).join("")}
					</div>
				</div>
			</div>
		</div>
	</section>`;
}

function body(locale, theme) {
	const c = copy[locale];
	const ar = locale === "ar";
	const featured = TEMPLATES[0];
	const rest = TEMPLATES.slice(1);
	return `${siteHeader({ locale, theme, active: "templates" })}
<main class="site-wrap tpl-page">
	<header class="idx-hero">
		<div class="idx-hero__copy">
			<h1>${c.title}</h1>
			<p>${c.lead}</p>
		</div>
		<div class="idx-hero__controls">
			<a href="#" data-slot="button" class="ts-button ts-button--soft ts-button--sm ts-button--pill">
				<span>${c.guide}</span>
			</a>
			<a href="#" data-slot="button" class="ts-button ts-button--outline ts-button--sm ts-button--pill">
				<span class="ic flip-rtl">${icons.doc}</span>
				<span dir="ltr">llms.txt</span>
			</a>
		</div>
	</header>

	<nav class="idx-tabs" aria-label="${ar ? "مجموعات القوالب" : "Template groups"}">
		<a class="idx-tab is-active" href="#all-templates" aria-current="page">
			<span>${c.all}</span>
			<span class="idx-tab__count">${fmt.num(TEMPLATES.length, locale)}</span>
		</a>
		${GROUPS.map(
			(g) => `<a class="idx-tab" href="#group-${g.id}">
			<span>${ar ? g.ar : g.en}</span>
			<span class="idx-tab__count">${fmt.num(g.count, locale)}</span>
		</a>`,
		).join("")}
	</nav>

	<section id="all-templates" class="tpl-catalog" aria-label="${c.title}">
		${featuredCard(featured, locale)}
		<div class="tpl-grid">
			${rest.map((t) => templateCard(t, locale)).join("")}
		</div>
	</section>

	${statesSection(locale)}
	${phoneFrameSection(locale)}
</main>
${siteFooter({ locale })}`;
}

const css = `${sharedSiteCss()}
.tpl-page {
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
	gap: var(--ts-space-2);
}

/* Group tabs bar (shared language with components-index.mjs) */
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

/* Catalog layout: 1 featured + 3x2 grid */
.tpl-catalog { display: grid; gap: var(--ts-space-5); }

.tpl-featured {
	display: grid;
	grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr);
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-2xl);
	background: var(--ts-surface);
	color: inherit;
	text-decoration: none;
	overflow: hidden;
	transition:
		transform var(--ts-duration-basic) var(--ts-ease-basic),
		border-color var(--ts-duration-basic) var(--ts-ease-basic),
		box-shadow var(--ts-duration-basic) var(--ts-ease-basic);
}
.tpl-featured:hover {
	transform: translateY(-2px);
	border-color: var(--ts-border-strong);
	box-shadow: var(--ts-shadow-300);
}
.tpl-featured:focus-visible {
	outline: 2px solid var(--ts-ring);
	outline-offset: 2px;
}
.tpl-featured:active {
	transform: scale(0.99);
	transition-duration: var(--ts-duration-press);
	transition-timing-function: var(--ts-ease-pop);
}
.tpl-featured__stage {
	display: grid;
	place-items: stretch;
	padding: var(--ts-space-4);
	margin: var(--ts-space-3);
	border-radius: var(--ts-radius-xl);
	background: var(--ts-surface-secondary);
	min-block-size: 15.5rem;
}
.tpl-featured__body {
	display: flex;
	flex-direction: column;
	gap: var(--ts-space-3);
	padding-block: var(--ts-space-6) var(--ts-space-5);
	padding-inline: var(--ts-space-3) var(--ts-space-6);
}
.tpl-featured__tags { display: flex; flex-wrap: wrap; align-items: center; gap: var(--ts-space-2); }
.tpl-featured__body h2 {
	margin: 0;
	color: var(--ts-text-emphasis);
	font-size: var(--ts-heading-lg-font-size);
	line-height: var(--ts-heading-lg-line-height);
	font-weight: var(--ts-heading-lg-font-weight);
}
.tpl-featured__body p {
	margin: 0;
	max-inline-size: 46ch;
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-sm-font-size);
	line-height: var(--ts-text-sm-line-height);
}
.tpl-featured__chips {
	display: flex;
	flex-wrap: wrap;
	gap: var(--ts-space-1-5);
}
.tpl-featured__foot {
	margin-block-start: auto;
	padding-block-start: var(--ts-space-3);
	border-block-start: 1px solid var(--ts-border-subtle);
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: var(--ts-space-3);
}
.tpl-featured__cta {
	display: inline-flex;
	align-items: center;
	gap: var(--ts-space-1-5);
	color: var(--ts-text-emphasis);
	font-size: var(--ts-text-xs-font-size);
	font-weight: 600;
}

/* Standard 3x2 template grid */
.tpl-grid {
	display: grid;
	grid-template-columns: repeat(3, minmax(0, 1fr));
	gap: var(--ts-space-4);
}
.tpl-card {
	display: flex;
	flex-direction: column;
	min-inline-size: 0;
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-2xl);
	background: var(--ts-surface);
	color: inherit;
	text-decoration: none;
	overflow: hidden;
	transition:
		transform var(--ts-duration-basic) var(--ts-ease-basic),
		border-color var(--ts-duration-basic) var(--ts-ease-basic),
		box-shadow var(--ts-duration-basic) var(--ts-ease-basic);
}
.tpl-card:hover,
.tpl-card.is-hover {
	transform: translateY(-2px);
	border-color: var(--ts-border-strong);
	box-shadow: var(--ts-shadow-300);
}
.tpl-card:focus-visible,
.tpl-card.is-focus {
	outline: 2px solid var(--ts-ring);
	outline-offset: 2px;
}
.tpl-card:active,
.tpl-card.is-press {
	transform: scale(0.99);
	border-color: var(--ts-border-strong);
	transition-duration: var(--ts-duration-press);
	transition-timing-function: var(--ts-ease-pop);
}
.tpl-card__stage {
	display: grid;
	place-items: stretch;
	block-size: 11.75rem;
	margin: var(--ts-space-3) var(--ts-space-3) 0;
	padding: var(--ts-space-3);
	border-radius: var(--ts-radius-xl);
	background: var(--ts-surface-secondary);
	overflow: hidden;
}
.tpl-card__body {
	flex: 1;
	display: grid;
	align-content: start;
	gap: var(--ts-space-1-5);
	padding: var(--ts-space-4) var(--ts-space-4) var(--ts-space-3);
}
.tpl-card__title-row {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: var(--ts-space-2);
}
.tpl-card__title-row h3 {
	margin: 0;
	color: var(--ts-text-emphasis);
	font-size: var(--ts-text-sm-font-size);
	line-height: var(--ts-text-sm-line-height);
	font-weight: 600;
}
.tpl-card__body p {
	margin: 0;
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-xs-font-size);
	line-height: var(--ts-text-xs-line-height);
	display: -webkit-box;
	-webkit-line-clamp: 2;
	-webkit-box-orient: vertical;
	overflow: hidden;
	min-block-size: calc(2 * var(--ts-text-xs-line-height));
}
.tpl-card__meta {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: var(--ts-space-2);
	padding: var(--ts-space-3) var(--ts-space-4);
	border-block-start: 1px solid var(--ts-border-subtle);
}
.tpl-card__chips {
	display: flex;
	flex-wrap: nowrap;
	align-items: center;
	gap: var(--ts-space-1);
	min-inline-size: 0;
	overflow: hidden;
}
.tpl-chip {
	flex: none;
	padding: var(--ts-space-0-5) var(--ts-space-1-5);
	border-radius: var(--ts-radius-sm);
	background: var(--ts-surface-secondary);
	color: var(--ts-text-secondary);
	font-family: var(--ts-font-mono);
	font-size: var(--ts-text-2xs-font-size);
	line-height: 1.4;
}
.tpl-chip.is-muted {
	color: var(--ts-text-tertiary);
}
.tpl-card__count {
	flex: none;
	color: var(--ts-text-tertiary);
	font-size: var(--ts-text-2xs-font-size);
	font-variant-numeric: tabular-nums;
	white-space: nowrap;
}
.tpl-tag {
	flex: none;
	padding: var(--ts-space-0-5) var(--ts-space-2);
	border-radius: var(--ts-radius-full);
	background: var(--ts-surface-secondary);
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-2xs-font-size);
	font-weight: 500;
}
.tpl-tag.is-accent {
	background: var(--ts-info-surface);
	color: var(--ts-info-surface-text);
	font-weight: 600;
}

/* =====================================================================
   Token-only miniature template previews
   ===================================================================== */
.mini-line {
	display: block;
	block-size: var(--ts-space-1-5);
	border-radius: var(--ts-radius-full);
	background: var(--ts-border-strong);
}
.mini-line.is-title { inline-size: 46%; block-size: var(--ts-space-2); background: var(--ts-text-emphasis); opacity: 0.72; }
.mini-line.is-head { inline-size: 52%; background: var(--ts-text-emphasis); opacity: 0.55; }
.mini-line.is-sub { inline-size: 74%; background: var(--ts-border); }
.mini-box {
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-md);
	background: var(--ts-surface);
	padding: var(--ts-space-2);
}
.mini-input {
	display: block;
	block-size: var(--ts-space-3);
	border-radius: var(--ts-radius-xs);
	background: var(--ts-surface-secondary);
	border: 1px solid var(--ts-border-subtle);
}
.mini-btn {
	display: inline-block;
	inline-size: 2.2rem;
	block-size: var(--ts-space-3);
	border-radius: var(--ts-radius-full);
}
.mini-btn.is-solid { background: var(--ts-primary-solid); }
.mini-btn.is-soft { background: var(--ts-primary-soft); }
.mini-b {
	display: inline-flex;
	align-items: center;
	padding-inline: var(--ts-space-1-5);
	min-inline-size: 1.4rem;
	block-size: var(--ts-space-3);
	border-radius: var(--ts-radius-full);
	font-size: var(--ts-text-2xs-font-size);
	font-weight: 600;
	line-height: 1;
}
.mini-b.is-ok { background: var(--ts-success-surface); color: var(--ts-success-surface-text); }
.mini-b.is-info { background: var(--ts-info-surface); color: var(--ts-info-surface-text); }
.mini-b.is-warn { background: var(--ts-warning-surface); color: var(--ts-warning-surface-text); }

/* 1. App shell miniature */
.mini-shell {
	display: grid;
	grid-template-columns: 3.75rem minmax(0, 1fr);
	gap: var(--ts-space-1-5);
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-lg);
	background: var(--ts-canvas);
	padding: var(--ts-space-1-5);
	overflow: hidden;
}
.mini-side {
	display: flex;
	flex-direction: column;
	gap: var(--ts-space-2);
	padding: var(--ts-space-1);
}
.mini-brand { display: flex; align-items: center; gap: var(--ts-space-1); }
.mini-brand i { inline-size: var(--ts-space-3); block-size: var(--ts-space-3); border-radius: var(--ts-radius-xs); background: var(--ts-primary-solid); flex: none; }
.mini-brand span { inline-size: 100%; block-size: var(--ts-space-1-5); border-radius: var(--ts-radius-full); background: var(--ts-border-strong); }
.mini-nav { display: grid; gap: var(--ts-space-1); }
.mini-nav span { display: block; block-size: var(--ts-space-2-5); border-radius: var(--ts-radius-xs); background: var(--ts-alpha-05); }
.mini-nav span.is-on { background: var(--ts-alpha-12); }
.mini-side__foot { margin-block-start: auto; display: flex; gap: var(--ts-space-1); }
.mini-side__foot i { inline-size: var(--ts-space-2-5); block-size: var(--ts-space-2-5); border-radius: var(--ts-radius-full); background: var(--ts-border-strong); }
.mini-panel {
	position: relative;
	display: grid;
	align-content: start;
	gap: var(--ts-space-2);
	padding: var(--ts-space-2-5);
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-md);
	background: var(--ts-panel);
}
.mini-ph { display: grid; gap: var(--ts-space-1); }
.mini-card-block {
	display: grid;
	gap: var(--ts-space-1-5);
	padding: var(--ts-space-2);
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-sm);
	background: var(--ts-surface);
}
.mini-launcher {
	position: absolute;
	inset-block-end: var(--ts-space-2);
	inset-inline-end: var(--ts-space-2);
	display: inline-flex;
	align-items: center;
	gap: var(--ts-space-1);
	padding-block: var(--ts-space-0-5);
	padding-inline: var(--ts-space-1) var(--ts-space-2);
	border-radius: var(--ts-radius-full);
	background: var(--ts-primary-solid);
}
.mini-launcher span { inline-size: 1.8rem; block-size: var(--ts-space-1); border-radius: var(--ts-radius-full); background: var(--ts-text-inverse); opacity: 0.7; }

/* 2. Dashboard miniature */
.mini-dash { display: grid; gap: var(--ts-space-1-5); align-content: stretch; }
.mini-dash__stats { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--ts-space-1-5); }
.mini-stat {
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding: var(--ts-space-1-5) var(--ts-space-2);
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-md);
	background: var(--ts-surface);
}
.mini-stat b { color: var(--ts-text-emphasis); font-size: var(--ts-text-2xs-font-size); font-variant-numeric: tabular-nums; }
.mini-stat i { inline-size: var(--ts-space-2); block-size: var(--ts-space-1); border-radius: var(--ts-radius-full); background: var(--ts-border); }
.mini-stat i.is-pos { background: var(--ts-success-solid); }
.mini-dash__mid { display: grid; grid-template-columns: 3fr 2fr; gap: var(--ts-space-1-5); }
.mini-chart {
	display: flex;
	align-items: flex-end;
	gap: var(--ts-space-1);
	block-size: 4.5rem;
}
.mini-chart i { flex: 1; border-radius: var(--ts-radius-2xs) var(--ts-radius-2xs) 0 0; background: var(--ts-primary-soft-hover); }
.mini-chart i.is-hi { background: var(--ts-primary-solid); }
.mini-hbars { display: grid; align-content: center; gap: var(--ts-space-1-5); }
.mini-hbars > div { block-size: var(--ts-space-1-5); border-radius: var(--ts-radius-full); background: var(--ts-alpha-08); overflow: hidden; }
.mini-hbars span { display: block; block-size: 100%; border-radius: inherit; background: var(--ts-primary-solid); opacity: 0.75; }
.mini-strip { display: flex; align-items: center; justify-content: space-between; padding: var(--ts-space-1-5) var(--ts-space-2); }
.mini-dot { inline-size: var(--ts-space-2); block-size: var(--ts-space-2); border-radius: var(--ts-radius-full); }
.mini-dot.is-ok { background: var(--ts-success-solid); }

/* 3. List and table miniature */
.mini-list {
	display: grid;
	grid-template-rows: auto 1fr;
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-lg);
	background: var(--ts-surface);
	overflow: hidden;
}
.mini-list__head {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: var(--ts-space-2);
	padding: var(--ts-space-2);
	border-block-end: 1px solid var(--ts-border-subtle);
}
.mini-list__tools { display: flex; align-items: center; gap: var(--ts-space-1); }
.mini-list__tools .mini-input { inline-size: 4.2rem; }
.mini-pill { inline-size: 2rem; block-size: var(--ts-space-3); border-radius: var(--ts-radius-full); background: var(--ts-primary-soft); }
.mini-tbl { display: grid; }
.mini-tbl__row {
	display: grid;
	grid-template-columns: 1.4fr auto 0.7fr;
	align-items: center;
	gap: var(--ts-space-2);
	padding: var(--ts-space-1-5) var(--ts-space-2);
}
.mini-tbl__row + .mini-tbl__row { border-block-start: 1px solid var(--ts-border-subtle); }
.mini-tbl__row span { display: block; block-size: var(--ts-space-1); border-radius: var(--ts-radius-full); background: var(--ts-border); }
.mini-tbl__row span.is-strong { background: var(--ts-text-emphasis); opacity: 0.5; inline-size: 78%; }
.mini-tbl__row span.is-num { inline-size: 68%; margin-inline-start: auto; }
.mini-tbl__row.is-th { background: var(--ts-surface-secondary); }
.mini-tbl__row.is-sel { background: var(--ts-primary-soft); }

/* 4. List and detail miniature */
.mini-ld { display: grid; grid-template-columns: 1.15fr 1fr; gap: var(--ts-space-2); }
.mini-ld__tbl {
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-md);
	background: var(--ts-surface);
	overflow: hidden;
}
.mini-ld__tbl .mini-tbl__row { grid-template-columns: 1fr auto; }
.mini-ld__pane {
	display: flex;
	flex-direction: column;
	gap: var(--ts-space-2);
	padding: var(--ts-space-2);
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-md);
	background: var(--ts-surface);
}
.mini-ld__head { display: flex; align-items: center; justify-content: space-between; gap: var(--ts-space-1); }
.mini-dl { display: grid; gap: var(--ts-space-1-5); }
.mini-dl > div { display: flex; justify-content: space-between; gap: var(--ts-space-2); }
.mini-dl span { inline-size: 35%; block-size: var(--ts-space-1); border-radius: var(--ts-radius-full); background: var(--ts-border); }
.mini-dl b { inline-size: 42%; block-size: var(--ts-space-1); border-radius: var(--ts-radius-full); background: var(--ts-text-emphasis); opacity: 0.5; }
.mini-ld__actions { margin-block-start: auto; display: flex; gap: var(--ts-space-1); }

/* 5. Settings miniature */
.mini-set { display: grid; gap: var(--ts-space-1-5); }
.mini-rules { display: grid; gap: var(--ts-space-1-5); }
.mini-rule { display: flex; align-items: center; justify-content: space-between; gap: var(--ts-space-2); }
.mini-sw {
	position: relative;
	inline-size: 1.5rem;
	block-size: 0.85rem;
	border-radius: var(--ts-radius-full);
	background: var(--ts-border-strong);
	flex: none;
}
.mini-sw::after {
	content: "";
	position: absolute;
	inset-block-start: 2px;
	inset-inline-start: 2px;
	inline-size: 0.6rem;
	block-size: 0.6rem;
	border-radius: var(--ts-radius-full);
	background: var(--ts-surface);
}
.mini-sw.is-on { background: var(--ts-primary-solid); }
.mini-sw.is-on::after { inset-inline-start: auto; inset-inline-end: 2px; }
.mini-set__bot { display: grid; grid-template-columns: 1.2fr 1fr; gap: var(--ts-space-1-5); }
.mini-form { display: grid; gap: var(--ts-space-1-5); align-content: space-between; }
.mini-limits { display: grid; gap: var(--ts-space-1-5); align-content: center; }
.mini-limits > div { display: flex; justify-content: space-between; }
.mini-limits span { inline-size: 45%; block-size: var(--ts-space-1); border-radius: var(--ts-radius-full); background: var(--ts-border); }
.mini-limits b { inline-size: 28%; block-size: var(--ts-space-1); border-radius: var(--ts-radius-full); background: var(--ts-text-emphasis); opacity: 0.55; }

/* 6. Chat miniature */
.mini-chat { display: grid; grid-template-columns: 1.5fr 0.85fr; gap: var(--ts-space-2); }
.mini-chat__main {
	display: flex;
	flex-direction: column;
	gap: var(--ts-space-1-5);
	padding: var(--ts-space-2);
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-md);
	background: var(--ts-surface);
}
.mini-chat__head { display: flex; align-items: center; gap: var(--ts-space-1-5); padding-block-end: var(--ts-space-1); border-block-end: 1px solid var(--ts-border-subtle); }
.mini-chat__log { display: grid; gap: var(--ts-space-1-5); }
.mini-bubble.is-user {
	justify-self: end;
	inline-size: 56%;
	padding: var(--ts-space-1-5) var(--ts-space-2);
	border-radius: var(--ts-radius-lg);
	background: var(--ts-primary-solid);
}
.mini-bubble.is-user span { display: block; block-size: var(--ts-space-1); border-radius: var(--ts-radius-full); background: var(--ts-text-inverse); opacity: 0.7; }
.mini-turn { display: flex; align-items: flex-start; gap: var(--ts-space-1-5); }
.mini-turn__body { flex: 1; display: grid; gap: var(--ts-space-1); }
.mini-inline-form {
	display: flex;
	align-items: center;
	gap: var(--ts-space-1);
	padding: var(--ts-space-1);
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-sm);
	background: var(--ts-surface-secondary);
}
.mini-inline-form .mini-input { flex: 1; }
.mini-composer {
	margin-block-start: auto;
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding: var(--ts-space-1) var(--ts-space-2);
	border: 1px solid var(--ts-border);
	border-radius: var(--ts-radius-full);
	background: var(--ts-surface);
}
.mini-composer span { inline-size: 50%; block-size: var(--ts-space-1); border-radius: var(--ts-radius-full); background: var(--ts-border); }
.mini-composer i { inline-size: var(--ts-space-3); block-size: var(--ts-space-3); border-radius: var(--ts-radius-full); background: var(--ts-primary-solid); }
.mini-chat__side {
	display: grid;
	align-content: start;
	gap: var(--ts-space-1-5);
	padding: var(--ts-space-2);
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-md);
	background: var(--ts-surface);
}
.mini-handoff { display: flex; align-items: center; gap: var(--ts-space-1); }
.mini-handoff span { flex: 1; block-size: var(--ts-space-1); border-radius: var(--ts-radius-full); background: var(--ts-border); }

/* 7. Team board featured miniature */
.mini-tb {
	display: grid;
	grid-template-columns: 2.5rem minmax(0, 1fr);
	gap: var(--ts-space-2);
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-lg);
	background: var(--ts-canvas);
	padding: var(--ts-space-2);
	overflow: hidden;
}
.mini-tb__side { display: grid; align-content: start; gap: var(--ts-space-1-5); padding: var(--ts-space-1); }
.mini-tb__side span { display: block; block-size: var(--ts-space-2-5); border-radius: var(--ts-radius-xs); background: var(--ts-alpha-05); }
.mini-tb__side span.is-on { background: var(--ts-alpha-12); }
.mini-tb__work {
	display: grid;
	grid-template-rows: auto 1fr;
	gap: var(--ts-space-2);
	padding: var(--ts-space-2-5);
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-md);
	background: var(--ts-panel);
}
.mini-tb__header { display: flex; align-items: center; justify-content: space-between; gap: var(--ts-space-2); }
.mini-tb__avatars { display: flex; align-items: center; gap: var(--ts-space-1); }
.mini-av {
	inline-size: var(--ts-space-4);
	block-size: var(--ts-space-4);
	border-radius: var(--ts-radius-full);
	background: var(--ts-surface-secondary);
	border: 1px solid var(--ts-border);
	flex: none;
}
.mini-tb__cols { display: grid; grid-template-columns: 1.15fr 1fr; gap: var(--ts-space-2); }
.mini-tb__thread {
	display: flex;
	flex-direction: column;
	gap: var(--ts-space-2);
	padding: var(--ts-space-2);
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-md);
	background: var(--ts-surface);
}
.mini-tb__msg { display: flex; align-items: flex-start; gap: var(--ts-space-1-5); }
.mini-tb__msg-body { flex: 1; display: grid; gap: var(--ts-space-1); }
.mini-tb__run {
	flex: 1;
	display: grid;
	gap: var(--ts-space-1-5);
	padding: var(--ts-space-1-5);
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-sm);
	background: var(--ts-surface-secondary);
}
.mini-tb__run-top { display: flex; align-items: center; justify-content: space-between; gap: var(--ts-space-1); }
.mini-prog { block-size: var(--ts-space-1-5); border-radius: var(--ts-radius-full); background: var(--ts-alpha-08); overflow: hidden; }
.mini-prog i { display: block; block-size: 100%; border-radius: inherit; background: var(--ts-info-solid); }
.mini-tb__pane { display: grid; gap: var(--ts-space-1-5); align-content: start; }
.mini-wf {
	position: relative;
	display: grid;
	gap: var(--ts-space-1-5);
	padding: var(--ts-space-2);
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-md);
	background: var(--ts-surface);
}
.mini-wf__head { display: flex; align-items: center; justify-content: space-between; }
.mini-wf__playhead {
	position: absolute;
	inset-block: var(--ts-space-5) var(--ts-space-2);
	inset-inline-start: 74%;
	inline-size: 1.5px;
	background: var(--ts-info-solid);
	opacity: 0.7;
}
.mini-wf__lane { display: flex; align-items: center; gap: var(--ts-space-1-5); }
.mini-wf__track {
	position: relative;
	flex: 1;
	block-size: var(--ts-space-2-5);
	border-radius: var(--ts-radius-xs);
	background: var(--ts-surface-secondary);
}
.mini-wf__bar {
	position: absolute;
	inset-block: 1px;
	border-radius: var(--ts-radius-2xs);
}
.mini-wf__bar.is-done { background: var(--ts-primary-solid); opacity: 0.78; }
.mini-wf__bar.is-run { background: var(--ts-info-surface); border: 1px dashed var(--ts-info-solid); }
.mini-wf__bar.is-wait { background: var(--ts-border-strong); }
.mini-tl {
	display: grid;
	gap: var(--ts-space-1);
	padding: var(--ts-space-2);
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-md);
	background: var(--ts-surface);
}
.mini-tl__item { display: flex; align-items: center; gap: var(--ts-space-1-5); }
.mini-tl__item i { inline-size: var(--ts-space-1-5); block-size: var(--ts-space-1-5); border-radius: var(--ts-radius-full); flex: none; }
.mini-tl__item i.is-ok { background: var(--ts-success-solid); }
.mini-tl__item i.is-info { background: var(--ts-info-solid); }
.mini-tl__item span { flex: 1; block-size: var(--ts-space-1); border-radius: var(--ts-radius-full); background: var(--ts-border); }

/* =====================================================================
   Comp annotation sections: States & Motion + 390px Phone frame
   ===================================================================== */
.tpl-spec {
	display: grid;
	gap: var(--ts-space-4);
	padding-block-start: var(--ts-space-8);
	border-block-start: 1px solid var(--ts-border-subtle);
}
.tpl-spec__head { display: grid; gap: var(--ts-space-1); }
.tpl-spec__head h2 {
	margin: 0;
	color: var(--ts-text-emphasis);
	font-size: var(--ts-heading-md-font-size);
	line-height: var(--ts-heading-md-line-height);
	font-weight: var(--ts-heading-md-font-weight);
}
.tpl-spec__head p {
	margin: 0;
	max-inline-size: 68ch;
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-sm-font-size);
}
.tpl-spec__grid {
	display: grid;
	grid-template-columns: repeat(3, minmax(0, 1fr));
	gap: var(--ts-space-5);
}
.tpl-state-col { display: grid; gap: var(--ts-space-2-5); align-content: start; }
.tpl-state-label { display: grid; gap: var(--ts-space-0-5); }
.tpl-state-label strong { color: var(--ts-text-emphasis); font-size: var(--ts-text-xs-font-size); font-weight: 600; }
.tpl-state-label code {
	color: var(--ts-text-secondary);
	font-family: var(--ts-font-mono);
	font-size: var(--ts-text-2xs-font-size);
}
.tpl-spec__note {
	margin: 0;
	padding: var(--ts-space-3) var(--ts-space-4);
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-lg);
	background: var(--ts-surface);
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-xs-font-size);
}

/* 390px Phone frame */
.tpl-phone-wrap { display: flex; justify-content: flex-start; }
.tpl-phone {
	inline-size: 24.375rem; /* 390px */
	max-inline-size: 100%;
	border: 1px solid var(--ts-border);
	border-radius: var(--ts-radius-3xl);
	background: var(--ts-canvas);
	box-shadow: var(--ts-shadow-300);
	overflow: hidden;
}
.tpl-phone__bar {
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding: var(--ts-space-3) var(--ts-space-4);
	border-block-end: 1px solid var(--ts-border-subtle);
	background: var(--ts-canvas);
}
.tpl-phone__brand { color: var(--ts-text-emphasis); font-size: var(--ts-text-xs-font-size); font-weight: 600; }
.tpl-phone__pill {
	padding: var(--ts-space-0-5) var(--ts-space-2);
	border-radius: var(--ts-radius-full);
	background: var(--ts-surface-secondary);
	color: var(--ts-text-secondary);
	font-family: var(--ts-font-mono);
	font-size: var(--ts-text-2xs-font-size);
}
.tpl-phone__content { display: grid; gap: var(--ts-space-4); padding: var(--ts-space-4); }
.tpl-phone__hero { display: grid; gap: var(--ts-space-2); }
.tpl-phone__hero h3 {
	margin: 0;
	color: var(--ts-text-emphasis);
	font-size: var(--ts-heading-xl-font-size);
	line-height: var(--ts-heading-xl-line-height);
	font-weight: 600;
}
.tpl-phone__hero p {
	margin: 0;
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-xs-font-size);
	line-height: var(--ts-text-xs-line-height);
}
.tpl-phone__actions { display: flex; gap: var(--ts-space-2); }
.tpl-phone__tabs {
	display: flex;
	flex-wrap: nowrap;
	gap: var(--ts-space-1-5);
	overflow-x: auto;
	scrollbar-width: none;
	padding-block: var(--ts-space-2);
	border-block: 1px solid var(--ts-border-subtle);
}
.tpl-phone__stack { display: grid; gap: var(--ts-space-3); }
.tpl-phone__stack .mini-tb { grid-template-columns: minmax(0, 1fr); }
.tpl-phone__stack .mini-tb__side { display: none; }
.tpl-phone__stack .mini-tb__cols { grid-template-columns: minmax(0, 1fr); }
.tpl-phone__stack .mini-tb__pane { display: none; }

@media (prefers-reduced-motion: reduce) {
	.tpl-featured,
	.tpl-card {
		transition: border-color var(--ts-duration-basic) var(--ts-ease-basic), box-shadow var(--ts-duration-basic) var(--ts-ease-basic);
	}
	.tpl-featured:hover,
	.tpl-featured:active,
	.tpl-card:hover,
	.tpl-card:active {
		transform: none;
	}
}

@media (max-width: 64rem) {
	.tpl-featured { grid-template-columns: minmax(0, 1fr); }
	.tpl-featured__body { padding: var(--ts-space-4) var(--ts-space-5) var(--ts-space-5); }
	.tpl-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
	.tpl-spec__grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 40rem) {
	.tpl-page { padding-block: var(--ts-space-6) var(--ts-space-10); }
	.idx-hero h1 { font-size: var(--ts-heading-2xl-font-size); line-height: var(--ts-heading-2xl-line-height); }
	.idx-tabs { flex-wrap: nowrap; overflow-x: auto; scrollbar-width: none; }
	.tpl-grid,
	.tpl-spec__grid { grid-template-columns: minmax(0, 1fr); }
}
`;

const out = (name) => new URL(name, import.meta.url);
for (const [locale, theme] of [
	["en", "light"],
	["en", "dark"],
	["ar", "light"],
]) {
	writeFileSync(
		out(`templates-index-${locale}-${theme}.html`),
		page({
			title: `Templates — Index comp (${locale}, ${theme})`,
			locale,
			theme,
			css,
			body: body(locale, theme),
		}),
	);
}
