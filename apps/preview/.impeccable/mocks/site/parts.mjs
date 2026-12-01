// Shared pieces for the site redesign comps (v0.5-site 001, D40).
// Uses real library CSS, design-system CSS, tokens, fonts, and squadmate SVGs from the repo.
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { fmt, page, R } from "../date-range/kit.mjs";

export { fmt, page, R };

const read = (p) => readFileSync(`${R}/${p}`, "utf8");
const svgDataUri = (p) => `data:image/svg+xml;base64,${readFileSync(`${R}/${p}`).toString("base64")}`;

export const logoLightUri = svgDataUri("design/logo/logo.svg");
export const logoDarkUri = svgDataUri("design/logo/logo-dark.svg");

// Load real squadmate SVG generator from packages/ui/src/squadmates.
const SRC = `${R}/packages/ui/src/squadmates`;
const tmp = mkdtempSync(`${tmpdir()}/site-comps-`);
for (const f of ["mascots", "roster", "draw"]) {
	writeFileSync(`${tmp}/${f}.ts`, readFileSync(`${SRC}/${f}.ts`, "utf8").replaceAll('.js"', '.ts"'));
}
const { squadmateMarkup } = await import(`${tmp}/draw.ts`);
const { SQUADMATES } = await import(`${tmp}/roster.ts`);
const BY = Object.fromEntries(SQUADMATES.map((m) => [m.name.toLowerCase(), m]));

let uid = 0;
export function mate(slug, size = 32, state = "idle") {
	const n = ++uid;
	return squadmateMarkup(BY[slug].id, state, size).replaceAll(`sm-${slug}-`, `sm-${slug}${n}-`);
}

export const AR_MATE_NAMES = {
	petra: "بترا",
	pisa: "بيزا",
	kyoto: "كيوتو",
	rio: "ريو",
	zurich: "زيورخ",
	giza: "الجيزة",
	delphi: "دلفي",
	angkor: "أنغكور",
};

export const mateName = (slug, l) => (l === "ar" ? AR_MATE_NAMES[slug] ?? BY[slug].name : BY[slug].name);

export const INSTALL_CMD = "npm install github:moeghashim/tensquads-ui#&lt;commit-sha&gt;";
export const PKG_VERSION = JSON.parse(read("package.json")).version;

// Exact groups from apps/preview/src/catalog-groups.ts
export const CATALOG_GROUPS = [
	{
		id: "actions",
		en: "Actions",
		ar: "الإجراءات",
		leadEn: "Controls for common actions and choices.",
		leadAr: "عناصر التحكّم للإجراءات والخيارات الشائعة.",
		items: ["Button", "Menu", "Tooltip", "Chip", "SegmentedControl"],
	},
	{
		id: "forms",
		en: "Forms",
		ar: "النماذج",
		leadEn: "Collect values and preferences.",
		leadAr: "جمع القيم والتفضيلات.",
		items: ["Input", "Field", "DateRangePicker", "Switch", "Form"],
	},
	{
		id: "feedback",
		en: "Feedback",
		ar: "التغذية الراجعة",
		leadEn: "Show state or confirm the next step.",
		leadAr: "عرض الحالة أو تأكيد الخطوة التالية.",
		items: ["Badge", "Dialog", "EmptyState"],
	},
	{
		id: "data",
		en: "Data and charts",
		ar: "البيانات والرسوم البيانية",
		leadEn: "Numbers people can scan at a glance.",
		leadAr: "أرقام تسهل قراءتها بنظرة سريعة.",
		items: ["StatTile", "BarChart", "Bars", "Distribution", "DataTable", "Card"],
	},
	{
		id: "chat",
		en: "Chat and agents",
		ar: "المحادثة والوكلاء",
		leadEn: "Conversations and actions for agents.",
		leadAr: "محادثات الوكلاء والإجراءات المرتبطة بها.",
		items: ["Chat", "ChatReply", "ChatLauncher", "ApprovalCard", "OwnerMessageView", "Squadmate"],
	},
	{
		id: "app",
		en: "App shell",
		ar: "هيكل التطبيق",
		leadEn: "Navigation and tools shared across screens.",
		leadAr: "تنقّل وأدوات مشتركة بين الشاشات.",
		items: ["PageHeader", "Sidebar", "ThemeToggle", "Toolbar", "CommandPalette"],
	},
	{
		id: "workflow",
		en: "Workflow",
		ar: "سير العمل",
		leadEn: "Build and edit squad workflows.",
		leadAr: "بناء مسارات عمل الفريق وتعديلها.",
		items: ["Node", "Canvas", "Palette", "Inspector", "MiniMap", "WorkflowCard"],
	},
];

export const OPENUI_SET = new Set([
	"Button",
	"Badge",
	"Dialog",
	"Field",
	"Form",
	"Input",
	"DateRangePicker",
	"Chip",
	"Squadmate",
	"Menu",
	"Switch",
	"SegmentedControl",
	"Tooltip",
	"Card",
	"PageHeader",
	"StatTile",
	"BarChart",
	"Bars",
	"Distribution",
	"DataTable",
	"EmptyState",
	"ApprovalCard",
	"ChatLauncher",
	"WorkflowCard",
]);

export const TOTAL_COMPONENTS = CATALOG_GROUPS.reduce((sum, g) => sum + g.items.length, 0); // 36
export const OPENUI_COUNT = OPENUI_SET.size; // 24

export const COMPONENT_LEADS = {
	en: {
		Button: "Run a primary or secondary action.",
		Menu: "Open a list of actions.",
		Tooltip: "Give a short hint on hover or focus.",
		Chip: "Open an attached tool or schema.",
		SegmentedControl: "Choose one of several options.",
		DateRangePicker: "Choose a start and end date.",
		Input: "Enter one line of text.",
		Field: "Label an input and show guidance.",
		Switch: "Turn a setting on or off.",
		Form: "Collect values and submit them together.",
		Badge: "Name a status in a small label.",
		Dialog: "Focus attention on one task.",
		EmptyState: "Explain what will appear here.",
		StatTile: "Show a metric and its trend.",
		BarChart: "Compare values over time.",
		Bars: "Rank values with horizontal bars.",
		Distribution: "Show the parts of a whole.",
		DataTable: "Display labelled columns and records.",
		Card: "Group related dashboard content.",
		Chat: "Compose a conversation with an agent.",
		ChatReply: "Render Markdown and inline OpenUI.",
		ChatLauncher: "Open the assistant conversation.",
		ApprovalCard: "Ask for approval or rejection.",
		OwnerMessageView: "Show updates from the platform.",
		Squadmate: "Show a squadmate and its state.",
		PageHeader: "Introduce a page and its actions.",
		Sidebar: "Navigate among sections of an app.",
		ThemeToggle: "Switch between light and dark.",
		Toolbar: "Group icon controls for an area.",
		CommandPalette: "Find and run commands by keyboard.",
		Node: "Show one workflow step and its ports.",
		Canvas: "Pan, zoom and connect steps.",
		Palette: "Add a step to the canvas.",
		Inspector: "Edit the selected step.",
		MiniMap: "Navigate a graph that extends beyond the canvas.",
		WorkflowCard: "Summarize a workflow with a graph and three stats.",
	},
	ar: {
		Button: "تنفيذ إجراء رئيسي أو ثانوي.",
		Menu: "فتح قائمة من الإجراءات.",
		Tooltip: "عرض تلميح قصير عند المرور أو التركيز.",
		Chip: "فتح أداة أو مخطّط مرفق.",
		SegmentedControl: "اختيار واحد من عدة خيارات.",
		DateRangePicker: "اختيار تاريخ البداية وتاريخ النهاية.",
		Input: "إدخال سطر واحد من النص.",
		Field: "تسمية حقل الإدخال وعرض الإرشادات.",
		Switch: "تفعيل إعداد أو إيقافه.",
		Form: "جمع القيم وإرسالها معًا.",
		Badge: "عرض اسم الحالة في تسمية صغيرة.",
		Dialog: "تركيز الانتباه على مهمة واحدة.",
		EmptyState: "توضيح ما سيظهر في هذا الموضع.",
		StatTile: "عرض مقياس واتجاه تغيّره.",
		BarChart: "مقارنة القيم على مدى زمني.",
		Bars: "ترتيب القيم بأشرطة أفقية.",
		Distribution: "عرض الأجزاء التي تكوّن الكل.",
		DataTable: "عرض السجلات في أعمدة معنونة.",
		Card: "جمع محتوى مترابط في لوحة المعلومات.",
		Chat: "بناء واجهة محادثة مع وكيل.",
		ChatReply: "عرض Markdown ومكوّنات OpenUI ضمن الرد.",
		ChatLauncher: "فتح محادثة المساعد.",
		ApprovalCard: "طلب اعتماد إجراء أو رفضه.",
		OwnerMessageView: "عرض التحديثات من المنصّة.",
		Squadmate: "عرض شخصية من الفريق وحالة عملها.",
		PageHeader: "التعريف بالصفحة وإجراءاتها.",
		Sidebar: "التنقّل بين أقسام التطبيق.",
		ThemeToggle: "التبديل بين المظهر الفاتح والداكن.",
		Toolbar: "جمع عناصر تحكّم مرتبطة في شريط واحد.",
		CommandPalette: "العثور على الأوامر وتشغيلها بلوحة المفاتيح.",
		Node: "عرض خطوة واحدة ومنافذ الربط فيها.",
		Canvas: "تحريك مساحة العمل وتكبيرها وربط الخطوات.",
		Palette: "إضافة خطوة إلى مساحة العمل.",
		Inspector: "تعديل الخطوة المحدّدة.",
		MiniMap: "التنقّل في مخطط يتجاوز مساحة العمل.",
		WorkflowCard: "عرض ملخّص لسير العمل مع مخطط وثلاث إحصاءات.",
	},
};

export const icons = {
	search: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 5 5"/></svg>',
	copy: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
	sparkle: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3 1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3Z"/></svg>',
	code: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="m8 7-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/></svg>',
	doc: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z"/><path d="M14 3v5h5M9 13h6M9 17h4"/></svg>',
	chevronEnd: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m9.5 6 6 6-6 6"/></svg>',
	chevronDown: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>',
	check: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 4.5 4.5L19 7"/></svg>',
	x: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
	menu: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
	sun: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19m0-14-1.5 1.5m-11 11L5 19m11-7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z"/></svg>',
	moon: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M21 13a9 9 0 1 1-10-10 7.5 7.5 0 0 0 10 10Z"/></svg>',
	monitor: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 4h18v13H3zM8 21h8m-4-4v4"/></svg>',
	phone: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 17h2"/></svg>',
	desktop: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/></svg>',
	replay: '<svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M13 8a5 5 0 1 1-1.5-3.6M13 3v3h-3"/></svg>',
	arrowEnd: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14m-5-5 5 5-5 5"/></svg>',
	list: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M4 6h16M4 12h10M4 18h14"/></svg>',
	calendar: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>',
	chat: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5h16v11H9l-5 4z"/></svg>',
	stop: '<svg aria-hidden="true" viewBox="0 0 16 16" fill="currentColor"><rect x="4" y="4" width="8" height="8" rx="1.5"/></svg>',
};

export function siteHeader({ locale, theme, active = "" }) {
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
	return `<header class="site-header site-header--redesign">
	<div class="site-wrap site-header__inner">
		<a class="site-brand" href="#">
			<img src="${logoLightUri}" alt="" />
			<img class="theme-mark-dark" src="${logoDarkUri}" alt="" />
			<span>${brand}</span>
		</a>
		<nav class="site-nav" aria-label="${ar ? "التنقل الرئيسي" : "Primary navigation"}">
			${nav.map((n) => `<a href="#"${n.id === active ? ' aria-current="page"' : ""}>${n.label}</a>`).join("")}
		</nav>
		<div class="site-controls">
			<button type="button" data-slot="button" class="ts-button ts-button--ghost ts-button--sm site-search-button">
				${icons.search}
				<span>${ar ? "بحث" : "Search"}</span>
				<kbd dir="ltr">⌘K</kbd>
			</button>
			<button type="button" data-slot="button" class="ts-button ts-button--ghost ts-button--sm" lang="${nextLocale}">${nextLocaleLabel}</button>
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

export function siteFooter({ locale }) {
	const ar = locale === "ar";
	return `<footer class="site-footer">
	<div class="site-footer__inner site-wrap">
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

// Real ApprovalCard markup using packages/ui/src/styles/approval-card.css and card.css
export function approvalCardMarkup({ locale, decided = false } = {}) {
	const ar = locale === "ar";
	const title = ar ? "استرداد" : "Refund";
	const taskLabel = ar ? "المهمة" : "Task";
	const content = ar ? "استرداد قيمة الطلب ١٠٤٢" : "Refund order 1042";
	const amountLabel = ar ? "المبلغ" : "Amount";
	const amountVal = ar ? "٤٢٫٠٠ $" : "$42.00";
	const limitText = ar ? "حد الاسترداد ٢٠٫٠٠ $" : "Refund limit $20.00";
	const approve = ar ? "موافقة" : "Approve";
	const decline = ar ? "رفض" : "Decline";
	const approved = ar ? "تمت الموافقة" : "Approved";
	return `<section data-slot="card" data-variant="inset" class="ts-card ts-approval-card">
	<header class="ts-card__header" data-slot="card-header">
		<div class="ts-card__heading">
			<div class="ts-card__title-row">
				<h3 class="ts-card__title">${title}</h3>
			</div>
		</div>
	</header>
	<div class="ts-card__body" data-slot="card-body">
		<div class="ts-approval-card__meta">
			<span class="ts-approval-card__agent">${mate("petra", 20, "waiting")}<span>${mateName("petra", locale)}</span></span>
			<span class="ts-approval-card__task">${taskLabel}: <bdi dir="ltr">task-1042</bdi></span>
		</div>
		<p class="ts-approval-card__content">${content}</p>
		<p class="ts-approval-card__limit">
			<span><span>${amountLabel} </span><strong class="ts-approval-card__amount">${amountVal}</strong></span>
			<span>${limitText}</span>
		</p>
		<div class="ts-approval-card__footer">
			${decided ? `<span class="ts-approval-card__outcome" data-decision="approve">${icons.check}<span>${approved}</span></span>` : ""}
			<button type="button" data-slot="button" class="ts-button ts-button--solid ts-button--md ts-button--pill"${decided ? ' data-disabled="" disabled' : ""}>${approve}</button>
			<button type="button" data-slot="button" class="ts-button ts-button--soft ts-button--md ts-button--pill"${decided ? ' data-disabled="" disabled' : ""}>${decline}</button>
		</div>
	</div>
</section>`;
}

// Live preview specimens for all 36 components using real library classes
export function componentSpecimen(name, locale) {
	const ar = locale === "ar";
	switch (name) {
		case "Button":
			return `<div class="spec-row"><button type="button" data-slot="button" class="ts-button ts-button--solid ts-button--md ts-button--pill">${ar ? "حفظ" : "Save"}</button><button type="button" data-slot="button" class="ts-button ts-button--soft ts-button--md ts-button--pill">${ar ? "إلغاء" : "Cancel"}</button></div>`;
		case "Menu":
			return `<div class="spec-menu"><div class="spec-menu__item is-hi">${ar ? "تعديل القاعدة" : "Edit rule"}</div><div class="spec-menu__item">${ar ? "نسخ المعرّف" : "Copy ID"}</div><div class="spec-menu__sep"></div><div class="spec-menu__item is-danger">${ar ? "إيقاف مؤقت" : "Pause"}</div></div>`;
		case "Tooltip":
			return `<div class="spec-stack-center"><span class="spec-tooltip">${ar ? "إرسال إلى الفريق" : "Send to squad"}</span><button type="button" data-slot="button" class="ts-button ts-button--soft ts-button--sm">${ar ? "مراجعة" : "Review"}</button></div>`;
		case "Chip":
			return `<div class="spec-row"><button type="button" data-slot="button" class="ts-chip"><span class="ts-chip__icon">${icons.code}</span><span class="ts-chip__name">${ar ? "مخطّط الطلب" : "Order schema"}</span></button></div>`;
		case "SegmentedControl":
			return `<div data-slot="segmented-control" class="ts-segmented-control"><button type="button" data-slot="segmented-control-item" class="ts-segmented-control__item is-active" data-checked="">${ar ? "أسبوعي" : "Weekly"}</button><button type="button" data-slot="segmented-control-item" class="ts-segmented-control__item">${ar ? "شهري" : "Monthly"}</button></div>`;
		case "Input":
			return `<input type="text" data-slot="input" class="ts-input ts-input--soft spec-w-full" value="${ar ? "مساحة المتجر" : "Store workspace"}" readonly aria-label="${ar ? "الاسم" : "Name"}" />`;
		case "Field":
			return `<div data-slot="field" class="ts-field spec-field-col"><label data-slot="field-label" class="ts-field__label">${ar ? "اسم المتجر" : "Workspace"}</label><input data-slot="field-control" class="ts-field__control" value="${ar ? "مساحة المتجر" : "Store workspace"}" readonly /></div>`;
		case "DateRangePicker":
			return `<div class="spec-date-pill">${icons.calendar}<span>${ar ? "١ نوفمبر" : "Nov 1"}</span><span class="spec-muted">–</span><span>${ar ? "٢٦ نوفمبر" : "Nov 26"}</span></div>`;
		case "Switch":
			return `<label class="ts-switch-field"><span data-slot="switch" class="ts-switch" data-checked=""><span data-slot="switch-thumb" class="ts-switch__thumb" data-checked=""></span></span><span>${ar ? "إشعار عند الانتهاء" : "Notify when done"}</span></label>`;
		case "Form":
			return `<div class="spec-form-mini"><input data-slot="input" class="ts-input ts-input--soft" value="${ar ? "حد الاسترداد" : "Refund limit"}" readonly /><div class="spec-row spec-end"><button type="button" data-slot="button" class="ts-button ts-button--solid ts-button--sm ts-button--pill">${ar ? "حفظ" : "Save"}</button></div></div>`;
		case "Badge":
			return `<div class="spec-row"><span data-slot="badge" class="ts-badge ts-badge--success">${ar ? "جاهز" : "Ready"}</span><span data-slot="badge" class="ts-badge ts-badge--info">${ar ? "قيد التحقق" : "Checking"}</span><span data-slot="badge" class="ts-badge ts-badge--warning">${ar ? "معلّق" : "Pending"}</span></div>`;
		case "Dialog":
			return `<div class="spec-dialog-mini"><strong>${ar ? "إيقاف القاعدة؟" : "Pause rule?"}</strong><p>${ar ? "لن تُنفّذ بترا الاسترداد تلقائيًا." : "Petra will ask before issuing refunds."}</p><div class="spec-row spec-end"><button type="button" data-slot="button" class="ts-button ts-button--soft ts-button--sm">${ar ? "إلغاء" : "Cancel"}</button><button type="button" data-slot="button" class="ts-button ts-button--solid ts-button--sm">${ar ? "تأكيد" : "Confirm"}</button></div></div>`;
		case "EmptyState":
			return `<div class="spec-empty-mini"><strong>${ar ? "لا توجد طلبات معلّقة" : "No pending requests"}</strong><span>${ar ? "ستظهر الموافقات الجديدة هنا." : "New approvals will appear here."}</span></div>`;
		case "StatTile":
			return `<div class="ts-stat-tile spec-stat-mini"><div class="ts-stat-tile__label-row"><span>${ar ? "الإيرادات" : "Revenue"}</span></div><div class="ts-stat-tile__main"><div class="ts-stat-tile__measure"><span class="ts-stat-tile__value">${ar ? "٢٤٬٦١٥" : "$24,615"}</span></div></div><div class="ts-stat-tile__footer"><span class="ts-stat-tile__delta ts-stat-tile__delta--positive">${ar ? "+١٢٪" : "+12%"}</span><span class="ts-stat-tile__foot">${ar ? "هذا الأسبوع" : "this week"}</span></div></div>`;
		case "BarChart":
			return `<div class="spec-bars-v"><span style="block-size:44%"></span><span style="block-size:68%"></span><span style="block-size:52%"></span><span style="block-size:88%" class="is-hi"></span><span style="block-size:74%"></span><span style="block-size:95%" class="is-hi"></span></div>`;
		case "Bars":
			return `<div class="spec-bars-h"><div><span>${ar ? "المتجر" : "Store"}</span><i><b style="inline-size:82%"></b></i></div><div><span>${ar ? "مباشر" : "Direct"}</span><i><b style="inline-size:54%"></b></i></div><div><span>${ar ? "الجملة" : "Wholesale"}</span><i><b style="inline-size:31%"></b></i></div></div>`;
		case "Distribution":
			return `<div class="spec-dist"><div class="spec-dist__bar"><i style="inline-size:52%" class="c1"></i><i style="inline-size:30%" class="c2"></i><i style="inline-size:18%" class="c3"></i></div><div class="spec-dist__legend"><span>${ar ? "مدفوع ٥٢٪" : "Paid 52%"}</span><span>${ar ? "قيد التجهيز ٣٠٪" : "Active 30%"}</span></div></div>`;
		case "DataTable":
			return `<div class="spec-table-mini"><div class="spec-table-mini__row is-head"><span>${ar ? "الطلب" : "Order"}</span><span>${ar ? "الحالة" : "Status"}</span><span>${ar ? "الإجمالي" : "Total"}</span></div><div class="spec-table-mini__row"><b dir="ltr">#1044</b><span data-slot="badge" class="ts-badge ts-badge--success">${ar ? "مدفوع" : "Paid"}</span><span>${ar ? "٧٨٠ ر.س" : "SAR 780"}</span></div><div class="spec-table-mini__row"><b dir="ltr">#1046</b><span data-slot="badge" class="ts-badge ts-badge--info">${ar ? "قيد التجهيز" : "Active"}</span><span>${ar ? "١٬٢٩٠ ر.س" : "SAR 1,290"}</span></div></div>`;
		case "Card":
			return `<section data-slot="card" class="ts-card spec-card-mini"><header class="ts-card__header"><div class="ts-card__title-row"><h4 class="ts-card__title">${ar ? "ملخّص الأسبوع" : "Weekly summary"}</h4><span class="ts-card__count">${fmt.num(12, locale)}</span></div></header><div class="ts-card__body"><span class="spec-muted">${ar ? "١٢ مهمة مكتملة بواسطة الفريق." : "12 tasks completed by the squad."}</span></div></section>`;
		case "Chat":
			return `<div class="spec-chat-mini"><div class="spec-chat-mini__msg">${mate("petra", 24, "idle")}<span>${ar ? "ارتفعت المبيعات هذا الأسبوع." : "Sales are up 12% this week."}</span></div><div class="spec-chat-mini__input"><span>${ar ? "اسأل بترا…" : "Ask Petra…"}</span></div></div>`;
		case "ChatReply":
			return `<div class="spec-reply-mini"><div class="spec-reply-mini__who">${mate("petra", 22, "done")}<strong>${mateName("petra", locale)}</strong></div><p>${ar ? "تم تحديث أسعار ٣ منتجات وإرسال الملخّص." : "Updated 3 prices and prepared the summary."}</p><span data-slot="badge" class="ts-badge ts-badge--success">${ar ? "تم" : "Done"}</span></div>`;
		case "ChatLauncher":
			return `<div class="spec-launcher">${mate("petra", 26, "idle")}<span>${ar ? "اسأل بترا" : "Ask Petra"}</span></div>`;
		case "ApprovalCard":
			return `<div class="spec-approval-wrap">${approvalCardMarkup({ locale })}</div>`;
		case "OwnerMessageView":
			return `<div class="spec-owner-mini"><div class="spec-row"><span data-slot="badge" class="ts-badge ts-badge--info">${ar ? "تحديث" : "Update"}</span><span class="spec-muted" dir="ltr">task-1042</span></div><p>${ar ? "أكملت بيزا تجهيز ٦ طلبات." : "Pisa packed 6 orders for dispatch."}</p></div>`;
		case "Squadmate":
			return `<div class="spec-row">${mate("petra", 40, "done")}${mate("pisa", 40, "running")}${mate("kyoto", 40, "waiting")}</div>`;
		case "PageHeader":
			return `<div class="spec-ph-mini"><div><strong>${ar ? "الطلبات" : "Orders"}</strong><span>${ar ? "الأحدث أولًا" : "Newest first"}</span></div><button type="button" data-slot="button" class="ts-button ts-button--soft ts-button--sm">${ar ? "تصدير" : "Export"}</button></div>`;
		case "Sidebar":
			return `<div class="spec-side-mini"><span class="is-on">${ar ? "نظرة عامة" : "Overview"}</span><span>${ar ? "الطلبات" : "Orders"}</span><span>${ar ? "القواعد" : "Rules"}</span></div>`;
		case "ThemeToggle":
			return `<div data-slot="segmented-control" class="ts-segmented-control"><button type="button" data-slot="segmented-control-item" class="ts-segmented-control__item is-active" data-checked="">${icons.sun}</button><button type="button" data-slot="segmented-control-item" class="ts-segmented-control__item">${icons.moon}</button></div>`;
		case "Toolbar":
			return `<div class="spec-toolbar-mini"><button type="button" class="is-on">${ar ? "تحديد" : "Select"}</button><button type="button">${ar ? "تحريك" : "Pan"}</button><button type="button">${ar ? "إضافة" : "Add"}</button></div>`;
		case "CommandPalette":
			return `<div class="spec-cmd-mini"><div class="spec-cmd-mini__q">${icons.search}<span>${ar ? "الانتقال إلى…" : "Jump to…"}</span><kbd dir="ltr">⌘K</kbd></div><div class="spec-cmd-mini__row is-hi">ApprovalCard</div><div class="spec-cmd-mini__row">Squadmate</div></div>`;
		case "Node":
			return `<div class="spec-node-mini"><i class="spec-node-mini__dot"></i><div><strong>${ar ? "وكيل الطلبات" : "Orders agent"}</strong><span>${mateName("pisa", locale)}</span></div></div>`;
		case "Canvas":
			return `<div class="spec-canvas-mini"><span class="spec-canvas-node">${ar ? "البدء" : "Start"}</span><i class="spec-canvas-edge"></i><span class="spec-canvas-node is-agent">${mateName("petra", locale)}</span></div>`;
		case "Palette":
			return `<div class="spec-palette-mini"><span>${ar ? "وكيل" : "Agent"}</span><span>${ar ? "شرط" : "Condition"}</span><span>${ar ? "أداة" : "Tool"}</span></div>`;
		case "Inspector":
			return `<div class="spec-insp-mini"><strong>${ar ? "إعدادات الخطوة" : "Step config"}</strong><div class="spec-insp-mini__row"><span>${ar ? "المسؤول" : "Owner"}</span><b>${mateName("kyoto", locale)}</b></div></div>`;
		case "MiniMap":
			return `<div class="spec-minimap-mini"><i class="a"></i><i class="b"></i><i class="c"></i><span class="vp"></span></div>`;
		case "WorkflowCard":
			return `<div class="spec-wf-mini"><strong>${ar ? "معالجة الاسترداد" : "Refund triage"}</strong><div class="spec-row"><span data-slot="badge" class="ts-badge ts-badge--success">${ar ? "نشط" : "Active"}</span><span class="spec-muted">${fmt.num(3, locale)} ${ar ? "خطوات" : "steps"}</span></div></div>`;
		default:
			return `<span class="spec-muted">${name}</span>`;
	}
}

export function componentPreviewCard(name, locale) {
	const ar = locale === "ar";
	const openui = OPENUI_SET.has(name);
	const lead = COMPONENT_LEADS[locale][name] ?? "";
	return `<a class="idx-card" href="#">
	<div class="idx-card__head">
		<div class="idx-card__title-row">
			<strong dir="ltr">${name}</strong>
			${openui ? `<span class="idx-card__pill" dir="ltr">OpenUI</span>` : ""}
		</div>
		<p>${lead}</p>
	</div>
	<div class="idx-card__stage" aria-hidden="true">
		${componentSpecimen(name, locale)}
	</div>
</a>`;
}

// Shared site CSS — 100% tokens from packages/ui/src/tokens/tokens.css, logical properties only.
export const sharedSiteCss = () => `
${read("apps/preview/src/styles/design-system.css")}
${read("apps/preview/src/styles/stream-demo.css")}

:root {
	--site-max-wide: 84rem;
}

body {
	background: var(--ts-canvas);
	color: var(--ts-text);
	font-family: var(--ts-font-sans);
	font-size: var(--ts-text-sm-font-size);
	line-height: var(--ts-text-sm-line-height);
}

.site-wrap {
	box-sizing: border-box;
	inline-size: min(var(--site-max-wide), calc(100% - 2 * var(--site-gutter)));
	margin-inline: auto;
}

/* Header refinements matching site-shell.tsx with static active segmented state */
.site-header--redesign {
	position: sticky;
	inset-block-start: 0;
	z-index: 20;
	background: var(--ts-canvas);
	border-block-end: 1px solid var(--ts-border-subtle);
}
.site-header--redesign .site-header__inner {
	min-block-size: 3.75rem;
}
.site-theme .ts-segmented-control__item.is-active {
	background: var(--ts-segmented-thumb);
	color: var(--ts-text-emphasis);
	box-shadow: var(--ts-shadow-100);
}
.ts-segmented-control__item.is-active {
	background: var(--ts-segmented-thumb);
	color: var(--ts-text-emphasis);
	box-shadow: var(--ts-shadow-100);
}
.site-controls .ts-segmented-control__item svg {
	inline-size: var(--ts-icon-sm);
	block-size: var(--ts-icon-sm);
}

/* Shared icon sizing & RTL flip */
.ic {
	display: inline-flex;
	align-items: center;
	justify-content: center;
	flex: none;
}
.ic svg {
	inline-size: var(--ts-icon-xs);
	block-size: var(--ts-icon-xs);
}
.ic--sm svg {
	inline-size: var(--ts-icon-sm);
	block-size: var(--ts-icon-sm);
}
[dir="rtl"] .flip-rtl svg {
	transform: scaleX(-1);
}

/* Shared install command bar */
.cmd-bar {
	display: inline-flex;
	align-items: center;
	gap: var(--ts-space-2-5);
	min-inline-size: 0;
	max-inline-size: 100%;
	padding-block: var(--ts-space-1-5);
	padding-inline: var(--ts-space-4) var(--ts-space-2);
	border: 1px solid var(--ts-border);
	border-radius: var(--ts-radius-lg);
	background: var(--ts-surface);
	font-family: var(--ts-font-mono);
	font-size: var(--ts-code-font-size);
	color: var(--ts-text-emphasis);
	direction: ltr;
	overflow: hidden;
}
.cmd-bar__prompt {
	flex: none;
	color: var(--ts-text-tertiary);
	user-select: none;
}
.cmd-bar code {
	flex: 1;
	min-inline-size: 0;
	font-family: inherit;
	font-size: inherit;
	text-align: start;
	overflow-x: auto;
	white-space: nowrap;
	scrollbar-width: none;
}
.cmd-bar__copy {
	all: unset;
	display: inline-grid;
	place-items: center;
	flex: none;
	inline-size: var(--ts-control-sm);
	block-size: var(--ts-control-sm);
	border-radius: var(--ts-radius-md);
	color: var(--ts-text-secondary);
	cursor: pointer;
}
.cmd-bar__copy:hover {
	background: var(--ts-ghost-hover);
	color: var(--ts-text-emphasis);
}
.cmd-bar__copy svg {
	inline-size: var(--ts-icon-xs);
	block-size: var(--ts-icon-xs);
}

/* Preview card (shared by /components index and Home browse grid) */
.idx-card {
	display: flex;
	flex-direction: column;
	min-inline-size: 0;
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-2xl);
	background: var(--ts-surface);
	color: inherit;
	text-decoration: none;
	overflow: hidden;
	transition: border-color var(--ts-duration-basic) var(--ts-ease-basic), box-shadow var(--ts-duration-basic) var(--ts-ease-basic);
}
.idx-card:hover {
	border-color: var(--ts-border-strong);
	box-shadow: var(--ts-shadow-200);
}
.idx-card__head {
	padding: var(--ts-space-4) var(--ts-space-4) var(--ts-space-3);
}
.idx-card__title-row {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: var(--ts-space-2);
}
.idx-card__head strong {
	color: var(--ts-text-emphasis);
	font-size: var(--ts-text-sm-font-size);
	font-weight: 600;
}
.idx-card__pill {
	padding-block: var(--ts-space-0-5);
	padding-inline: var(--ts-space-2);
	border-radius: var(--ts-radius-full);
	background: var(--ts-info-surface);
	color: var(--ts-info-surface-text);
	font-size: var(--ts-text-2xs-font-size);
	font-weight: 600;
}
.idx-card__head p {
	margin: var(--ts-space-1) 0 0;
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-xs-font-size);
	line-height: var(--ts-text-xs-line-height);
}
.idx-card__stage {
	flex: 1;
	display: grid;
	place-items: center;
	min-block-size: 10.5rem;
	margin: 0 var(--ts-space-3) var(--ts-space-3);
	padding: var(--ts-space-4);
	border-radius: var(--ts-radius-xl);
	background: var(--ts-surface-secondary);
	overflow: hidden;
}
.idx-card__stage .ts-segmented-control__item svg {
	inline-size: var(--ts-icon-sm);
	block-size: var(--ts-icon-sm);
}

/* Mini specimen helpers inside preview cards */
.spec-row { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: var(--ts-space-2); }
.spec-end { justify-content: flex-end; }
.spec-stack-center { display: grid; justify-items: center; gap: var(--ts-space-2); }
.spec-muted { color: var(--ts-text-secondary); font-size: var(--ts-text-xs-font-size); }
.spec-w-full { inline-size: 100%; max-inline-size: 13rem; }
.spec-field-col { grid-template-columns: minmax(0, 1fr); gap: var(--ts-space-1); inline-size: 100%; max-inline-size: 13rem; }
.spec-tooltip {
	padding: var(--ts-space-1) var(--ts-space-2-5);
	border-radius: var(--ts-radius-md);
	background: var(--ts-tooltip-compact-bg);
	color: var(--ts-gray-0);
	font-size: var(--ts-text-xs-font-size);
}
[data-theme="dark"] .spec-tooltip { color: var(--ts-gray-1000); }
.spec-menu {
	inline-size: 11.5rem;
	padding: var(--ts-space-1-5);
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-lg);
	background: var(--ts-surface);
	box-shadow: var(--ts-shadow-200);
	font-size: var(--ts-text-xs-font-size);
}
.spec-menu__item { padding: var(--ts-space-1-5) var(--ts-space-2); border-radius: var(--ts-radius-sm); color: var(--ts-text); }
.spec-menu__item.is-hi { background: var(--ts-primary-soft); color: var(--ts-text-emphasis); font-weight: 500; }
.spec-menu__item.is-danger { color: var(--ts-danger-text); }
.spec-menu__sep { block-size: 1px; margin-block: var(--ts-space-1); background: var(--ts-border-subtle); }
.spec-date-pill {
	display: inline-flex; align-items: center; gap: var(--ts-space-2);
	padding: var(--ts-space-2) var(--ts-space-3);
	border: 1px solid var(--ts-border); border-radius: var(--ts-radius-md);
	background: var(--ts-surface); color: var(--ts-text-emphasis);
	font-size: var(--ts-text-xs-font-size); font-weight: 500;
}
.spec-date-pill svg { inline-size: var(--ts-icon-xs); block-size: var(--ts-icon-xs); color: var(--ts-text-secondary); }
.spec-form-mini { display: grid; gap: var(--ts-space-2); inline-size: 100%; max-inline-size: 13rem; }
.spec-dialog-mini {
	display: grid; gap: var(--ts-space-2); inline-size: 100%; max-inline-size: 14rem;
	padding: var(--ts-space-3); border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-lg); background: var(--ts-surface); box-shadow: var(--ts-shadow-200);
}
.spec-dialog-mini strong { color: var(--ts-text-emphasis); font-size: var(--ts-text-xs-font-size); }
.spec-dialog-mini p { margin: 0; color: var(--ts-text-secondary); font-size: var(--ts-text-2xs-font-size); }
.spec-empty-mini { display: grid; gap: var(--ts-space-1); text-align: center; }
.spec-empty-mini strong { color: var(--ts-text-emphasis); font-size: var(--ts-text-xs-font-size); }
.spec-empty-mini span { color: var(--ts-text-secondary); font-size: var(--ts-text-2xs-font-size); }
.spec-stat-mini { inline-size: 100%; max-inline-size: 13rem; padding: var(--ts-space-3); gap: var(--ts-space-1-5); }
.spec-stat-mini .ts-stat-tile__value { font-size: var(--ts-heading-md-font-size); line-height: 1.2; }
.spec-bars-v { display: flex; align-items: flex-end; gap: var(--ts-space-2); block-size: 5rem; inline-size: 10rem; }
.spec-bars-v span { flex: 1; border-radius: var(--ts-radius-sm) var(--ts-radius-sm) 0 0; background: var(--ts-primary-soft-hover); }
.spec-bars-v span.is-hi { background: var(--ts-primary-solid); }
.spec-bars-h { display: grid; gap: var(--ts-space-2); inline-size: 100%; max-inline-size: 13rem; font-size: var(--ts-text-xs-font-size); }
.spec-bars-h > div { display: grid; grid-template-columns: 4rem 1fr; align-items: center; gap: var(--ts-space-2); color: var(--ts-text-secondary); }
.spec-bars-h i { display: block; block-size: var(--ts-space-2); border-radius: var(--ts-radius-full); background: var(--ts-alpha-08); overflow: hidden; }
.spec-bars-h b { display: block; block-size: 100%; border-radius: inherit; background: var(--ts-primary-solid); }
.spec-dist { display: grid; gap: var(--ts-space-2); inline-size: 100%; max-inline-size: 13rem; }
.spec-dist__bar { display: flex; gap: var(--ts-space-0-5); block-size: var(--ts-space-3); border-radius: var(--ts-radius-full); overflow: hidden; }
.spec-dist__bar .c1 { background: var(--ts-success-solid); }
.spec-dist__bar .c2 { background: var(--ts-info-solid); }
.spec-dist__bar .c3 { background: var(--ts-border-strong); }
.spec-dist__legend { display: flex; justify-content: space-between; color: var(--ts-text-secondary); font-size: var(--ts-text-2xs-font-size); }
.spec-table-mini {
	inline-size: 100%; max-inline-size: 15rem;
	border: 1px solid var(--ts-border-subtle); border-radius: var(--ts-radius-lg);
	background: var(--ts-surface); overflow: hidden; font-size: var(--ts-text-2xs-font-size);
}
.spec-table-mini__row {
	display: grid; grid-template-columns: auto 1fr auto; align-items: center; gap: var(--ts-space-2);
	padding: var(--ts-space-1-5) var(--ts-space-2-5);
}
.spec-table-mini__row + .spec-table-mini__row { border-block-start: 1px solid var(--ts-border-subtle); }
.spec-table-mini__row.is-head { background: var(--ts-surface-secondary); color: var(--ts-text-secondary); font-weight: 600; }
.spec-card-mini { inline-size: 100%; max-inline-size: 14rem; }
.spec-card-mini .ts-card__header { padding: var(--ts-space-3) var(--ts-space-3) 0; }
.spec-card-mini .ts-card__body { padding: var(--ts-space-2) var(--ts-space-3) var(--ts-space-3); }
.spec-chat-mini { display: grid; gap: var(--ts-space-2); inline-size: 100%; max-inline-size: 14.5rem; }
.spec-chat-mini__msg {
	display: flex; align-items: center; gap: var(--ts-space-2);
	padding: var(--ts-space-2) var(--ts-space-2-5); border-radius: var(--ts-radius-lg);
	background: var(--ts-surface); border: 1px solid var(--ts-border-subtle); font-size: var(--ts-text-xs-font-size);
}
.spec-chat-mini__input {
	padding: var(--ts-space-2) var(--ts-space-3); border-radius: var(--ts-radius-full);
	background: var(--ts-surface); border: 1px solid var(--ts-border); color: var(--ts-text-tertiary); font-size: var(--ts-text-xs-font-size);
}
.spec-reply-mini {
	display: grid; gap: var(--ts-space-1-5); justify-items: start; inline-size: 100%; max-inline-size: 14.5rem;
	padding: var(--ts-space-3); border-radius: var(--ts-radius-lg); background: var(--ts-surface); border: 1px solid var(--ts-border-subtle);
}
.spec-reply-mini__who { display: flex; align-items: center; gap: var(--ts-space-1-5); font-size: var(--ts-text-xs-font-size); color: var(--ts-text-emphasis); }
.spec-reply-mini p { margin: 0; font-size: var(--ts-text-xs-font-size); color: var(--ts-text-secondary); }
.spec-launcher {
	display: inline-flex; align-items: center; gap: var(--ts-space-2);
	padding: var(--ts-space-1-5) var(--ts-space-4) var(--ts-space-1-5) var(--ts-space-2);
	border-radius: var(--ts-radius-full); background: var(--ts-surface);
	border: 1px solid var(--ts-border); box-shadow: var(--ts-shadow-200);
	color: var(--ts-text-emphasis); font-size: var(--ts-text-xs-font-size); font-weight: 600;
}
.spec-approval-wrap { inline-size: 100%; max-inline-size: 15.5rem; }
.spec-approval-wrap .ts-approval-card { background: var(--ts-surface); border: 1px solid var(--ts-border-subtle); padding: var(--ts-space-3); }
.spec-approval-wrap .ts-approval-card .ts-card__title { font-size: var(--ts-text-sm-font-size); }
.spec-approval-wrap .ts-approval-card__content { font-size: var(--ts-text-xs-font-size); }
.spec-approval-wrap .ts-approval-card__meta,
.spec-approval-wrap .ts-approval-card__limit { font-size: var(--ts-text-2xs-font-size); }
.spec-approval-wrap .ts-button--md { block-size: var(--ts-control-sm); padding-inline: var(--ts-space-3); font-size: var(--ts-button-sm-font-size); }
.spec-owner-mini {
	display: grid; gap: var(--ts-space-1-5); inline-size: 100%; max-inline-size: 14rem;
	padding: var(--ts-space-3); border-radius: var(--ts-radius-lg); background: var(--ts-surface); border: 1px solid var(--ts-border-subtle);
}
.spec-owner-mini .spec-row { justify-content: space-between; }
.spec-owner-mini p { margin: 0; font-size: var(--ts-text-xs-font-size); color: var(--ts-text); }
.spec-ph-mini {
	display: flex; align-items: center; justify-content: space-between; gap: var(--ts-space-3);
	inline-size: 100%; max-inline-size: 14.5rem; padding: var(--ts-space-3);
	border-radius: var(--ts-radius-lg); background: var(--ts-surface); border: 1px solid var(--ts-border-subtle);
}
.spec-ph-mini > div { display: grid; }
.spec-ph-mini strong { font-size: var(--ts-text-sm-font-size); color: var(--ts-text-emphasis); }
.spec-ph-mini span { font-size: var(--ts-text-2xs-font-size); color: var(--ts-text-secondary); }
.spec-side-mini {
	display: grid; gap: var(--ts-space-1); inline-size: 10rem; padding: var(--ts-space-2);
	border-radius: var(--ts-radius-lg); background: var(--ts-surface); border: 1px solid var(--ts-border-subtle); font-size: var(--ts-text-xs-font-size);
}
.spec-side-mini span { padding: var(--ts-space-1) var(--ts-space-2); border-radius: var(--ts-radius-sm); color: var(--ts-text-secondary); }
.spec-side-mini span.is-on { background: var(--ts-primary-soft); color: var(--ts-text-emphasis); font-weight: 500; }
.spec-toolbar-mini {
	display: inline-flex; gap: var(--ts-space-1); padding: var(--ts-space-1);
	border-radius: var(--ts-radius-lg); background: var(--ts-surface); border: 1px solid var(--ts-border-subtle); box-shadow: var(--ts-shadow-100);
}
.spec-toolbar-mini button { all: unset; padding: var(--ts-space-1) var(--ts-space-2-5); border-radius: var(--ts-radius-sm); font-size: var(--ts-text-xs-font-size); color: var(--ts-text-secondary); }
.spec-toolbar-mini button.is-on { background: var(--ts-primary-soft); color: var(--ts-text-emphasis); font-weight: 500; }
.spec-cmd-mini {
	inline-size: 100%; max-inline-size: 14rem; border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-lg); background: var(--ts-surface); box-shadow: var(--ts-shadow-200); overflow: hidden; font-size: var(--ts-text-xs-font-size);
}
.spec-cmd-mini__q { display: flex; align-items: center; gap: var(--ts-space-2); padding: var(--ts-space-2) var(--ts-space-2-5); border-block-end: 1px solid var(--ts-border-subtle); color: var(--ts-text-tertiary); }
.spec-cmd-mini__q svg { inline-size: var(--ts-icon-xs); block-size: var(--ts-icon-xs); }
.spec-cmd-mini__q kbd { margin-inline-start: auto; font-size: var(--ts-text-2xs-font-size); color: var(--ts-text-secondary); }
.spec-cmd-mini__row { padding: var(--ts-space-1-5) var(--ts-space-2-5); color: var(--ts-text-secondary); }
.spec-cmd-mini__row.is-hi { background: var(--ts-primary-soft); color: var(--ts-text-emphasis); font-weight: 500; }
.spec-node-mini {
	display: flex; align-items: center; gap: var(--ts-space-2-5); padding: var(--ts-space-2-5) var(--ts-space-3);
	border-radius: var(--ts-radius-lg); background: var(--ts-node-surface); box-shadow: var(--ts-shadow-node);
}
.spec-node-mini__dot { inline-size: var(--ts-space-3); block-size: var(--ts-space-3); border-radius: var(--ts-radius-sm); background: var(--ts-tint-agent); border: 1px solid var(--ts-border); }
.spec-node-mini > div { display: grid; }
.spec-node-mini strong { font-size: var(--ts-text-xs-font-size); color: var(--ts-text-emphasis); }
.spec-node-mini span { font-size: var(--ts-text-2xs-font-size); color: var(--ts-text-secondary); }
.spec-canvas-mini { display: flex; align-items: center; gap: var(--ts-space-2); }
.spec-canvas-node { padding: var(--ts-space-1-5) var(--ts-space-3); border-radius: var(--ts-radius-md); background: var(--ts-node-surface); box-shadow: var(--ts-shadow-node); font-size: var(--ts-text-xs-font-size); font-weight: 500; color: var(--ts-text-emphasis); }
.spec-canvas-node.is-agent { background: var(--ts-tint-agent); color: var(--ts-tint-ink-dark); }
.spec-canvas-edge { inline-size: var(--ts-space-6); block-size: 2px; background: var(--ts-edge); }
.spec-palette-mini { display: flex; gap: var(--ts-space-1-5); flex-wrap: wrap; justify-content: center; }
.spec-palette-mini span { padding: var(--ts-space-1) var(--ts-space-2-5); border-radius: var(--ts-radius-md); background: var(--ts-surface); border: 1px solid var(--ts-border-subtle); font-size: var(--ts-text-xs-font-size); color: var(--ts-text-emphasis); }
.spec-insp-mini { display: grid; gap: var(--ts-space-2); inline-size: 100%; max-inline-size: 13.5rem; padding: var(--ts-space-3); border-radius: var(--ts-radius-lg); background: var(--ts-surface); border: 1px solid var(--ts-border-subtle); font-size: var(--ts-text-xs-font-size); }
.spec-insp-mini strong { color: var(--ts-text-emphasis); }
.spec-insp-mini__row { display: flex; justify-content: space-between; color: var(--ts-text-secondary); }
.spec-insp-mini__row b { color: var(--ts-text-emphasis); font-weight: 500; }
.spec-minimap-mini { position: relative; inline-size: 10rem; block-size: 5rem; border-radius: var(--ts-radius-md); background: var(--ts-surface); border: 1px solid var(--ts-border-subtle); }
.spec-minimap-mini i { position: absolute; inline-size: 1.5rem; block-size: .75rem; border-radius: var(--ts-radius-2xs); background: var(--ts-border-strong); }
.spec-minimap-mini .a { inset-block-start: 1rem; inset-inline-start: 1rem; }
.spec-minimap-mini .b { inset-block-start: 2.2rem; inset-inline-start: 3.7rem; background: var(--ts-info-solid); }
.spec-minimap-mini .c { inset-block-start: 1.2rem; inset-inline-start: 6.8rem; }
.spec-minimap-mini .vp { position: absolute; inset-block-start: .6rem; inset-inline-start: .6rem; inline-size: 5.4rem; block-size: 3.2rem; border: 1.5px solid var(--ts-ring); border-radius: var(--ts-radius-xs); }
.spec-wf-mini { display: grid; gap: var(--ts-space-2); justify-items: start; inline-size: 100%; max-inline-size: 13.5rem; padding: var(--ts-space-3); border-radius: var(--ts-radius-lg); background: var(--ts-surface); border: 1px solid var(--ts-border-subtle); }
.spec-wf-mini strong { color: var(--ts-text-emphasis); font-size: var(--ts-text-xs-font-size); }

/* Mobile header safety at 390px */
@media (max-width: 45rem) {
	.site-wrap {
		inline-size: calc(100% - 2 * var(--ts-space-4));
	}
	.site-header--redesign .site-header__inner {
		grid-template-columns: minmax(0, 1fr) auto;
		gap: var(--ts-space-2);
		padding-block: var(--ts-space-2);
	}
	.site-nav {
		grid-column: 1 / -1;
		flex-wrap: nowrap;
		overflow-x: auto;
		scrollbar-width: none;
	}
	.site-nav a {
		flex: none;
	}
}
`;
