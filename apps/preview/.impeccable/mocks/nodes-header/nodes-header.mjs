// Nodes builder app-mode header design comps (v0.5-site, D30 / D36 / D40 / D42).
// Compares Option A (merged single bar, recommended) and Option B (compact site bar + full-bleed builder bar).
// Run from repo root: node apps/preview/.impeccable/mocks/nodes-header/nodes-header.mjs
import { writeFileSync } from "node:fs";
import { icons, logoDarkUri, logoLightUri, mate, page, sharedSiteCss } from "../site/parts.mjs";

const out = new URL(".", import.meta.url).pathname;

const ico = {
	...icons,
	pause: '<svg aria-hidden="true" viewBox="0 0 16 16" fill="currentColor"><rect x="4" y="3.5" width="2.5" height="9" rx="0.8"/><rect x="9.5" y="3.5" width="2.5" height="9" rx="0.8"/></svg>',
	play: '<svg aria-hidden="true" viewBox="0 0 16 16" fill="currentColor"><path d="M5 3.6a.6.6 0 0 1 .9-.52l7 4.4a.6.6 0 0 1 0 1.04l-7 4.4A.6.6 0 0 1 5 12.4V3.6Z"/></svg>',
	tidy: '<svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="2.5" width="4.5" height="4.5" rx="1"/><rect x="9.5" y="2.5" width="4.5" height="4.5" rx="1"/><rect x="9.5" y="9" width="4.5" height="4.5" rx="1"/><path d="M6.5 4.75h3M6.5 4.75c1.5 0 1.5 6.5 3 6.5"/></svg>',
	dots: '<svg aria-hidden="true" viewBox="0 0 16 16" fill="currentColor"><circle cx="3.5" cy="8" r="1.25"/><circle cx="8" cy="8" r="1.25"/><circle cx="12.5" cy="8" r="1.25"/></svg>',
	plus: '<svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M8 3.5v9M3.5 8h9"/></svg>',
	hand: '<svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5.5 8V3.5a1 1 0 1 1 2 0V7m0-4.5a1 1 0 1 1 2 0V7m0-3a1 1 0 1 1 2 0v4.5a4 4 0 0 1-4 4H7a3.5 3.5 0 0 1-3-1.7L2.6 8.6a1 1 0 0 1 1.6-1.2L5.5 9"/></svg>',
	cursor:
		'<svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="m3.5 2.5 9 4.2-4 1.3-1.3 4-3.7-9.5Z"/></svg>',
	undo: '<svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 6H10a3.5 3.5 0 1 1 0 7H7.5M4.5 6l2.5-2.5M4.5 6l2.5 2.5"/></svg>',
	redo: '<svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M11.5 6H6a3.5 3.5 0 1 0 0 7h2.5M11.5 6 9 3.5M11.5 6 9 8.5"/></svg>',
	branch:
		'<svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="4" cy="4" r="1.5"/><circle cx="12" cy="4" r="1.5"/><circle cx="12" cy="12" r="1.5"/><path d="M5.5 4h5M4 5.5V9a3 3 0 0 0 3 3h3.5"/></svg>',
	agent: '<svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><path d="m8 2 1.8 4.2L14 8l-4.2 1.8L8 14l-1.8-4.2L2 8l4.2-1.8L8 2Z"/></svg>',
	userCheck:
		'<svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="6.5" cy="5" r="2.2"/><path d="M2.5 13a4 4 0 0 1 8 0M10.5 8.5l1.5 1.5 2.5-3"/></svg>',
	end: '<svg aria-hidden="true" viewBox="0 0 16 16" fill="currentColor"><rect x="4" y="4" width="8" height="8" rx="1.5"/></svg>',
	tool: '<svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M10.5 3a3 3 0 0 0-2.8 4L3 11.7a1.2 1.2 0 1 0 1.7 1.7L9.4 8.7A3 3 0 1 0 10.5 3Z"/></svg>',
	data: '<svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M3 5h10M3 8h10M3 11h6"/></svg>',
	note: '<svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 3h9v7.5L10 13H3.5V3Z"/><path d="M10 10.5V13"/></svg>',
	dup: '<svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="5.5" y="5.5" width="7.5" height="7.5" rx="1.5"/><path d="M10.5 5.5V4A1.5 1.5 0 0 0 9 2.5H4A1.5 1.5 0 0 0 2.5 4v5A1.5 1.5 0 0 0 4 10.5h1.5"/></svg>',
	trash: '<svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 4.5h10M6 4.5V3h4v1.5M4.5 4.5l.7 8.5h5.6l.7-8.5"/></svg>',
};

const T = {
	en: {
		docTitle: "Nodes builder header — Design comps",
		eyebrow: "v0.5-site · Nodes builder app-mode header",
		title: "One header row for the Nodes builder",
		lead: "Replaces the stacked site header and constrained builder toolbar with an aligned app-mode chrome, one ⌘K owner, a dedicated A shortcut for Add a step, and a clean active nav state with keyboard-only focus rings.",
		brand: "Design system",
		nav: [
			{ id: "foundations", label: "Foundations" },
			{ id: "components", label: "Components" },
			{ id: "templates", label: "Templates" },
			{ id: "nodes", label: "Nodes" },
			{ id: "chat", label: "Chat" },
			{ id: "get-started", label: "Get started" },
		],
		workflows: "Workflows",
		workflowName: "Support triage",
		running: "Running",
		paused: "Paused",
		pause: "Pause",
		resume: "Resume",
		guide: "Guide",
		search: "Search",
		tidy: "Tidy layout",
		addStep: "Add a step",
		inspector: "Inspector",
		siteMenuLabel: "Site navigation",
		moreActions: "Workflow actions",
		nextLocale: "العربية",
		nextLocaleCode: "ar",
		themeLabel: "Theme",
		themeLight: "Light",
		themeDark: "Dark",
		themeSystem: "System",
		recommended: "Recommended",
		optATitle: "Option A · Merged single bar",
		optASub:
			"54 px total height · Full-bleed edges aligned with palette, canvas and inspector · Site nav & settings in a compact menu + ⌘K.",
		optBTitle: "Option B · Compact site bar + full-bleed builder bar",
		optBSub:
			"92 px total height (44 px + 48 px) · Site nav stays visible without ⌘K hint · Builder bar stretches full-bleed to match canvas.",
		optAPoints: [
			"Reclaims 38–58 px of vertical canvas height on desktop and 44 px on 390 px phones.",
			"Zero double-header visual noise; matches real app-mode editors.",
			"One ⌘K button in the entire viewport; site pages live in both the compact menu and ⌘K.",
		],
		optBPoints: [
			"Keeps all six top-level site links visible in one click without opening a menu.",
			"Fixes edge misalignment by making both bars full-bleed with matching inline gutters.",
			"Removes ⌘K from the site Search button so the builder bar is the sole ⌘K owner.",
		],
		secOptA: "Option A · Merged single header (Recommended)",
		secOptADesc:
			"Full-bleed 54 px app bar: site menu trigger, brand mark, breadcrumb, Running badge on inline start; Pause, Guide, Tidy layout ⌘⇧L and the single Search ⌘K on inline end.",
		secOptB: "Option B · Compact site bar + full-bleed builder bar",
		secOptBDesc:
			"Slim 44 px full-bleed site bar (active Nodes pill without focus outline, Search with no ⌘K hint) over a 48 px full-bleed builder bar aligned to the same inline gutters.",
		secPopover: "Option A companion surfaces · Site menu & unified ⌘K palette",
		siteMenuTitle: "Site menu (from header button)",
		siteMenuNote: "Active item uses soft fill only; no focus ring after pointer click.",
		cmdTitle: "Unified CommandPalette (⌘K)",
		cmdPlaceholder: "Search steps, actions, and pages…",
		cmdGroups: [
			{
				label: "Add node",
				items: [
					{ icon: "agent", family: "agent", text: "Agent", hint: "A" },
					{ icon: "branch", family: "logic", text: "Classify", hint: "" },
				],
			},
			{
				label: "Jump to",
				items: [
					{ icon: "agent", family: "agent", text: "Refund agent", hint: "Pisa" },
					{ icon: "userCheck", family: "logic", text: "Ask a person", hint: "Needs you" },
				],
			},
			{
				label: "Actions",
				items: [
					{ icon: "tidy", family: "", text: "Tidy layout", hint: "⌘⇧L" },
					{ icon: "pause", family: "", text: "Pause live flow", hint: "" },
				],
			},
			{
				label: "Go to",
				items: [
					{ icon: "list", family: "", text: "Components", hint: "/components" },
					{ icon: "list", family: "", text: "Templates", hint: "/templates" },
				],
			},
		],
		secSpecimens: "Shortcut map, focus states & Running / Paused header",
		shortcutTitle: "Single shortcut map (no duplicates)",
		shortcutCols: ["Key", "Action", "Visible hint", "Notes"],
		shortcuts: [
			[
				"⌘K",
				"Open unified command palette",
				"Header Search button (once)",
				"SiteCommandPalette does not bind ⌘K on /nodes.",
			],
			[
				"A",
				"Add a step (focus palette / picker)",
				"Palette Add a step button",
				"Single-key canvas tool like V and S; ignored in text inputs.",
			],
			["⌘⇧L", "Tidy layout", "Header Tidy layout button", "Applies tidyLayout as one undo step."],
			["V / S", "Pan / Select tool", "Bottom toolbar tooltips", "Single-key canvas mode switches."],
			["⌘Z / ⌘⇧Z", "Undo / Redo", "Guide card & toolbar", "Reverts or reapplies graph edits."],
			[
				"⌘D / ⌫",
				"Duplicate / Delete selected step",
				"Inspector footer",
				"Disabled while typing in inspector fields.",
			],
		],
		focusTitle: "Active nav vs keyboard :focus-visible",
		focusPointerCap: 'Pointer click (aria-current="page") — soft fill only, NO blue outline',
		focusKeyCap: "Keyboard Tab (:focus-visible) — 2 px var(--ts-ring) outline with 2 px offset",
		stateTitle: "Running vs Paused header state",
		stateRunningCap: "Running — info badge + soft Pause button (D42 flow dots moving)",
		statePausedCap: "Paused — neutral badge + solid Resume button (D42 flow dots stopped)",
		guideTitle: "How to build a workflow",
		hideGuide: "Hide guide",
		guideSteps: [
			["Add", "Drag a step from the palette, or press it", "A"],
			["Commands", "Jump to steps, run actions, or switch pages", "⌘K"],
			["Connect", "Drag from a port dot to the next step", "Inspector"],
			["Move", "Drag a step, or nudge it with the keyboard", "⇧ arrows"],
			["Delete", "Select a step and remove it", "⌫"],
			["Undo", "Take back any change", "⌘Z"],
		],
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
		secPhone: "Phone layout at 390 px",
		secPhoneDesc:
			"Builder actions collapse into a single overflow menu button (⋯) so the header stays on one row with zero horizontal overflow. Option A saves 44 px above the fold.",
		phoneOptALabel: "Option A · 390 px (single 54 px bar + overflow menu)",
		phoneOptBLabel: "Option B · 390 px (44 px site bar + 48 px builder bar)",
		secMotion: "D36 motion intent",
		motionCols: ["Interaction", "Recipe", "Tokens", "Reduced motion"],
		motionRows: [
			[
				"Site menu & overflow popover",
				"Popup enter / exit (data-starting-style)",
				"--ts-duration-enter, --ts-ease-pop",
				"Opacity fade only; no scale or slide.",
			],
			[
				"Pause ↔ Resume icon swap",
				"Icon swap (scale 0.5 → 1, fixed width)",
				"--ts-duration-basic, --ts-ease-move",
				"Immediate icon swap without scale.",
			],
			[
				"Guide card show / hide",
				"Enter / exit with subtle block slide",
				"--ts-duration-enter, --ts-ease-enter",
				"Fade in / out in place.",
			],
			[
				"Tidy layout (⌘⇧L)",
				"Node position & viewport glide",
				"--ts-duration-basic, --ts-ease-move",
				"Nodes snap directly to tidy positions.",
			],
			[
				"Header button press",
				"Press feedback (scale 0.97)",
				"--ts-duration-press, --ts-ease-basic",
				"No scale; background tint change only.",
			],
		],
	},
	ar: {
		docTitle: "ترويسة محرّر العُقَد — نماذج التصميم",
		eyebrow: "v0.5-site · ترويسة محرّر العُقَد بوضع التطبيق",
		title: "صف ترويسة واحد لمحرّر العُقَد",
		lead: "يستبدل الشريطين المتراكمين بترويسة موحّدة بمحاذاة حواف مساحة العمل، ومالك واحد لاختصار ⌘K، واختصار A لإضافة خطوة، وحالة تنقّل نشطة نظيفة دون إطار تركيز أزرق عند النقر بالفأرة.",
		brand: "نظام التصميم",
		nav: [
			{ id: "foundations", label: "الأسس" },
			{ id: "components", label: "المكوّنات" },
			{ id: "templates", label: "القوالب" },
			{ id: "nodes", label: "العُقَد" },
			{ id: "chat", label: "المحادثة" },
			{ id: "get-started", label: "البدء" },
		],
		workflows: "مسارات العمل",
		workflowName: "فرز طلبات الدعم",
		running: "قيد التشغيل",
		paused: "متوقف مؤقتًا",
		pause: "إيقاف مؤقت",
		resume: "استئناف",
		guide: "الدليل",
		search: "بحث",
		tidy: "ترتيب الخطوات",
		addStep: "إضافة خطوة",
		inspector: "لوحة الخصائص",
		siteMenuLabel: "تنقّل الموقع",
		moreActions: "إجراءات مسار العمل",
		nextLocale: "English",
		nextLocaleCode: "en",
		themeLabel: "السمة",
		themeLight: "فاتحة",
		themeDark: "داكنة",
		themeSystem: "النظام",
		recommended: "موصى به",
		optATitle: "الخيار أ · شريط واحد مدمج",
		optASub: "ارتفاع ٥٤ بكسل · محاذاة كاملة مع القائمة ومساحة العمل والخصائص · تنقّل الموقع في قائمة مدمجة و⌘K.",
		optBTitle: "الخيار ب · شريط موقع مضغوط + شريط محرّر بعرض كامل",
		optBSub: "ارتفاع ٩٢ بكسل (٤٤ + ٤٨ بكسل) · يبقى تنقّل الموقع ظاهرًا دون ⌘K · يمتد شريط المحرّر بمحاذاة المساحة.",
		optAPoints: [
			"يوفّر ٣٨–٥٨ بكسل من ارتفاع مساحة العمل على سطح المكتب و٤٤ بكسل على شاشة ٣٩٠ بكسل.",
			"يزيل الازدواج البصري للشريطين ويتوافق مع محرّرات التطبيقات.",
			"زر ⌘K واحد فقط في كامل الصفحة، مع وصول سريع لصفحات الموقع من القائمة أو ⌘K.",
		],
		optBPoints: [
			"يبقي روابط الموقع الستة ظاهرة بنقرة واحدة دون فتح قائمة.",
			"يصلح عدم محاذاة الحواف بجعل الشريطين بعرض كامل وبنفس الهوامش.",
			"يزيل تلميح ⌘K من بحث الموقع ليبقى المحرّر المالك الوحيد للاختصار.",
		],
		secOptA: "الخيار أ · ترويسة واحدة مدمجة (موصى به)",
		secOptADesc:
			"شريط تطبيق بعرض كامل (٥٤ بكسل): زر قائمة الموقع، الشعار، المسار، وشارة قيد التشغيل في البداية؛ إيقاف مؤقت، الدليل، ترتيب الخطوات ⌘⇧L، وزر بحث ⌘K الوحيد في النهاية.",
		secOptB: "الخيار ب · شريط موقع مضغوط + شريط محرّر بعرض كامل",
		secOptBDesc:
			"شريط موقع نحيف (٤٤ بكسل) بعرض كامل (عنصر العُقَد نشط دون إطار أزرق، وبحث دون تلميح ⌘K) فوق شريط المحرّر (٤٨ بكسل) بنفس المحاذاة.",
		secPopover: "الأسطح المرافقة للخيار أ · قائمة الموقع ولوحة أوامر ⌘K الموحّدة",
		siteMenuTitle: "قائمة الموقع (من زر الترويسة)",
		siteMenuNote: "يستخدم العنصر النشط خلفية ناعمة فقط دون إطار تركيز عند النقر.",
		cmdTitle: "لوحة الأوامر الموحّدة (⌘K)",
		cmdPlaceholder: "ابحث في الخطوات والإجراءات والصفحات…",
		cmdGroups: [
			{
				label: "إضافة عقدة",
				items: [
					{ icon: "agent", family: "agent", text: "وكيل", hint: "A" },
					{ icon: "branch", family: "logic", text: "تصنيف", hint: "" },
				],
			},
			{
				label: "الانتقال إلى",
				items: [
					{ icon: "agent", family: "agent", text: "وكيل الاسترداد", hint: "بيزا" },
					{ icon: "userCheck", family: "logic", text: "طلب قرار بشري", hint: "بانتظارك" },
				],
			},
			{
				label: "الإجراءات",
				items: [
					{ icon: "tidy", family: "", text: "ترتيب الخطوات", hint: "⌘⇧L" },
					{ icon: "pause", family: "", text: "إيقاف التدفق مؤقتًا", hint: "" },
				],
			},
			{
				label: "الصفحات",
				items: [
					{ icon: "list", family: "", text: "المكوّنات", hint: "/components" },
					{ icon: "list", family: "", text: "القوالب", hint: "/templates" },
				],
			},
		],
		secSpecimens: "خريطة الاختصارات، حالات التركيز، وحالة التشغيل والإيقاف",
		shortcutTitle: "خريطة اختصارات واحدة (دون تكرار)",
		shortcutCols: ["المفتاح", "الإجراء", "موضع التلميح", "ملاحظات"],
		shortcuts: [
			[
				"⌘K",
				"فتح لوحة الأوامر الموحّدة",
				"زر بحث في الترويسة (مرة واحدة)",
				"لا يسجّل SiteCommandPalette اختصار ⌘K في /nodes.",
			],
			["A", "إضافة خطوة (تركيز القائمة)", "زر إضافة خطوة في اللوحة", "مفتاح واحد مثل V وS؛ يُتجاهل داخل حقول النص."],
			["⌘⇧L", "ترتيب الخطوات", "زر ترتيب الخطوات في الترويسة", "يطبّق الترتيب كخطوة تراجع واحدة."],
			["V / S", "تحريك العرض / تحديد", "تلميحات الشريط السفلي", "تبديل سريع لأداة مساحة العمل."],
			["⌘Z / ⌘⇧Z", "تراجع / إعادة", "بطاقة الدليل والشريط السفلي", "يتراجع عن تعديلات المسار أو يعيدها."],
			["⌘D / ⌫", "تكرار / حذف الخطوة المحدّدة", "تذييل لوحة الخصائص", "معطّل أثناء الكتابة في الحقول."],
		],
		focusTitle: "حالة العنصر النشط مقابل التركيز بلوحة المفاتيح (:focus-visible)",
		focusPointerCap: 'بعد النقر بالفأرة (aria-current="page") — خلفية ناعمة فقط دون إطار أزرق',
		focusKeyCap: "عند التنقّل بلوحة المفاتيح (:focus-visible) — إطار 2px بلون var(--ts-ring) وإزاحة 2px",
		stateTitle: "حالة الترويسة: قيد التشغيل مقابل متوقف مؤقتًا",
		stateRunningCap: "قيد التشغيل — شارة معلومات + زر إيقاف مؤقت ناعم (نقاط التدفق تتحرك)",
		statePausedCap: "متوقف مؤقتًا — شارة محايدة + زر استئناف بارز (نقاط التدفق متوقفة)",
		guideTitle: "كيفية بناء مسار عمل",
		hideGuide: "إخفاء الدليل",
		guideSteps: [
			["إضافة", "يمكن سحب خطوة من القائمة أو الضغط عليها", "A"],
			["الأوامر", "انتقل للخطوات أو نفّذ الإجراءات أو الصفحات", "⌘K"],
			["ربط", "اسحب من نقطة الحافة إلى الخطوة التالية", "لوحة الخصائص"],
			["نقل", "اسحب الخطوة أو حرّكها بمفاتيح الأسهم", "⇧ الأسهم"],
			["حذف", "حدّد خطوة ثم احذفها", "⌫"],
			["تراجع", "تراجع عن أي تغيير", "⌘Z"],
		],
		paletteGroups: [
			["أساسي", [["agent", "agent", "وكيل"]]],
			[
				"منطق",
				[
					["logic", "branch", "تصنيف"],
					["logic", "branch", "شرط"],
					["logic", "userCheck", "موافقة بشرية"],
				],
			],
			[
				"أدوات",
				[
					["tool", "search", "بحث في الملفات"],
					["tool", "tool", "MCP"],
				],
			],
			["بيانات", [["data", "data", "تعيين الحالة"]]],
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
			faq: { title: "إجابة من الأسئلة الشائعة", meta: "وكيل · دلفي" },
			approval: { title: "طلب قرار بشري", meta: "منطق · موافقة المستخدم" },
			end: { title: "النهاية", meta: "" },
		},
		needsYou: "بانتظارك",
		inspSub: "وكيل · محدّدة",
		inspTitle: "العنوان",
		inspMate: "عضو الفريق",
		inspMateVal: "بيزا · الطلبات",
		inspInst: "التعليمات",
		inspInstVal: "راجع الطلب ونفّذ عمليات الاسترداد حتى ٢٠ دولارًا، واطلب موافقة بشرية على أي مبلغ أكبر.",
		inspConn: "الروابط",
		inspFrom: "من تصنيف الطلب",
		inspFromTag: "استرداد",
		inspTo: "إلى النهاية",
		inspToTag: "المخرج",
		inspAddConn: "ربط بخطوة",
		duplicate: "تكرار",
		deleteStep: "حذف الخطوة",
		pan: "تحريك",
		select: "تحديد",
		undo: "تراجع",
		redo: "إعادة",
		secPhone: "تخطيط الهاتف بعرض ٣٩٠ بكسل",
		secPhoneDesc:
			"تُجمع إجراءات المحرّر داخل قائمة إضافية واحدة (⋯) ليبقى الشريط في صف واحد دون تمرير أفقي. يوفّر الخيار أ ٤٤ بكسل أعلى الشاشة.",
		phoneOptALabel: "الخيار أ · ٣٩٠ بكسل (شريط واحد ٥٤ بكسل + قائمة إجراءات)",
		phoneOptBLabel: "الخيار ب · ٣٩٠ بكسل (شريط موقع ٤٤ بكسل + شريط محرّر ٤٨ بكسل)",
		secMotion: "حركة D36 المقصودة",
		motionCols: ["التفاعل", "الوصفة", "المتغيرات", "الحركة المخفّضة"],
		motionRows: [
			[
				"قائمة الموقع وقائمة الإجراءات",
				"ظهور واختفاء نافذة منبثقة (data-starting-style)",
				"--ts-duration-enter, --ts-ease-pop",
				"تلاشي شفافية فقط دون تكبير أو إزاحة.",
			],
			[
				"تبديل أيقونة إيقاف ↔ استئناف",
				"تبديل أيقونة (مقياس ٠٫٥ إلى ١ بعرض ثابت)",
				"--ts-duration-basic, --ts-ease-move",
				"تبديل مباشر للأيقونة دون تحجيم.",
			],
			[
				"إظهار / إخفاء بطاقة الدليل",
				"ظهور واختفاء مع إزاحة عمودية خفيفة",
				"--ts-duration-enter, --ts-ease-enter",
				"تلاشي في نفس الموضع.",
			],
			[
				"ترتيب الخطوات (⌘⇧L)",
				"انزلاق العُقَد وإطار العرض",
				"--ts-duration-basic, --ts-ease-move",
				"تنتقل العُقَد مباشرة إلى مواقعها المرتّبة.",
			],
			[
				"الضغط على أزرار الترويسة",
				"استجابة ضغط (مقياس ٠٫٩٧)",
				"--ts-duration-press, --ts-ease-basic",
				"دون تحجيم؛ تغيّر لون الخلفية فقط.",
			],
		],
	},
};

const css = `${sharedSiteCss()}
.nh-page {
	inline-size: min(88rem, calc(100% - 2 * var(--ts-space-6)));
	margin-inline: auto;
	padding-block: var(--ts-space-8) var(--ts-space-16);
	display: grid;
	gap: var(--ts-space-10);
}
.nh-head {
	display: grid;
	gap: var(--ts-space-2);
	max-inline-size: 62rem;
}
.nh-eyebrow {
	margin: 0;
	color: var(--ts-text-tertiary);
	font-size: var(--ts-text-xs-font-size);
	font-weight: 600;
	letter-spacing: 0.04em;
	text-transform: uppercase;
}
.nh-head h1 {
	margin: 0;
	color: var(--ts-text-emphasis);
	font-size: var(--ts-page-title-font-size);
	line-height: var(--ts-page-title-line-height);
	font-weight: var(--ts-page-title-font-weight);
	letter-spacing: var(--ts-page-title-letter-spacing);
}
.nh-lead {
	margin: 0;
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-md-font-size);
	line-height: var(--ts-text-md-line-height);
}
.nh-compare {
	display: grid;
	grid-template-columns: repeat(2, minmax(0, 1fr));
	gap: var(--ts-space-4);
}
.nh-card {
	display: grid;
	align-content: start;
	gap: var(--ts-space-2-5);
	padding: var(--ts-space-5);
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-2xl);
	background: var(--ts-surface);
	box-shadow: var(--ts-shadow-hairline);
}
.nh-card--rec {
	border-color: var(--ts-border-strong);
}
.nh-card__top {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: var(--ts-space-2);
}
.nh-card__top h2,
.nh-card__top h3 {
	margin: 0;
	color: var(--ts-text-emphasis);
	font-size: var(--ts-heading-xs-font-size);
	font-weight: 600;
}
.nh-card__sub {
	margin: 0;
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-sm-font-size);
}
.nh-list {
	margin: 0;
	padding-inline-start: var(--ts-space-4);
	display: grid;
	gap: var(--ts-space-1-5);
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-sm-font-size);
}
.nh-section {
	display: grid;
	gap: var(--ts-space-3);
}
.nh-sec-head {
	display: flex;
	flex-wrap: wrap;
	align-items: baseline;
	justify-content: space-between;
	gap: var(--ts-space-2);
}
.nh-sec-head h2 {
	margin: 0;
	color: var(--ts-text-emphasis);
	font-size: var(--ts-heading-sm-font-size);
	font-weight: 600;
}
.nh-sec-head p {
	margin: 0;
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-sm-font-size);
}

/* Desktop app-mode frame */
.nh-frame-scroll {
	overflow-x: auto;
	border: 1px solid var(--ts-border);
	border-radius: var(--ts-radius-2xl);
	background: var(--ts-canvas);
	box-shadow: var(--ts-shadow-100);
}
.nh-app {
	inline-size: 1360px;
	min-inline-size: 100%;
	display: flex;
	flex-direction: column;
	background: var(--ts-canvas);
}

/* Option A: single merged full-bleed header (54px) */
.nh-bar-a {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: var(--ts-space-3);
	block-size: var(--ts-header-height);
	padding-inline: var(--ts-space-4);
	background: var(--ts-surface);
	border-block-end: 1px solid var(--ts-border-subtle);
}
.nh-bar-start,
.nh-bar-end {
	display: flex;
	align-items: center;
	gap: var(--ts-space-2);
	min-inline-size: 0;
}
.nh-brand-mark {
	display: inline-flex;
	align-items: center;
	flex: none;
}
.nh-brand-mark img {
	inline-size: var(--ts-space-6);
	block-size: var(--ts-space-6);
}
[data-theme="dark"] .nh-brand-mark img:first-child { display: none; }
[data-theme="light"] .nh-brand-mark .theme-mark-dark { display: none; }
.nh-crumb {
	display: inline-flex;
	align-items: center;
	gap: var(--ts-space-1-5);
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-sm-font-size);
	white-space: nowrap;
}
.nh-crumb a {
	color: inherit;
	text-decoration: none;
	border-radius: var(--ts-radius-sm);
	padding-inline: var(--ts-space-1);
}
.nh-crumb a:hover {
	color: var(--ts-text-emphasis);
	background: var(--ts-ghost-hover);
}
.nh-crumb .nh-sep {
	color: var(--ts-text-tertiary);
}
.nh-crumb strong {
	color: var(--ts-text-emphasis);
	font-weight: var(--ts-panel-title-font-weight);
}
.nh-divider-v {
	inline-size: 1px;
	block-size: var(--ts-space-4);
	background: var(--ts-border-subtle);
	margin-inline: var(--ts-space-0-5);
}

/* Option B: compact full-bleed site bar (44px) + full-bleed builder bar (48px) */
.nh-site-slim {
	display: grid;
	grid-template-columns: 1fr auto 1fr;
	align-items: center;
	gap: var(--ts-space-3);
	block-size: var(--ts-control-2xl);
	padding-inline: var(--ts-space-4);
	background: var(--ts-canvas);
	border-block-end: 1px solid var(--ts-border-subtle);
}
.nh-site-slim__brand {
	display: inline-flex;
	align-items: center;
	justify-self: start;
	gap: var(--ts-space-2);
	color: var(--ts-text-emphasis);
	font-size: var(--ts-text-sm-font-size);
	font-weight: 600;
	text-decoration: none;
	white-space: nowrap;
}
.nh-site-slim__nav {
	display: flex;
	align-items: center;
	gap: var(--ts-space-1);
}
.nh-nav-link {
	padding: var(--ts-space-1) var(--ts-space-2-5);
	border-radius: var(--ts-radius-md);
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-sm-font-size);
	text-decoration: none;
	white-space: nowrap;
}
.nh-nav-link[aria-current="page"] {
	color: var(--ts-text-emphasis);
	background: var(--ts-primary-soft);
	font-weight: 500;
}
.nh-nav-link.is-focus-visible,
.nh-focus-ring {
	outline: 2px solid var(--ts-ring);
	outline-offset: 2px;
}
.nh-bar-b {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: var(--ts-space-3);
	block-size: var(--ts-control-3xl);
	padding-inline: var(--ts-space-4);
	background: var(--ts-surface);
	border-block-end: 1px solid var(--ts-border-subtle);
}

/* Buttons, icons, kbd */
.nh-btn {
	display: inline-flex;
	align-items: center;
	justify-content: center;
	gap: var(--ts-space-1-5);
	block-size: var(--ts-control-md);
	padding-inline: var(--ts-space-3);
	border: 0;
	border-radius: var(--ts-radius-full);
	background: var(--ts-surface-tertiary);
	color: var(--ts-text-emphasis);
	font: 500 var(--ts-text-sm-font-size)/1 var(--ts-font-sans);
	white-space: nowrap;
	cursor: pointer;
}
.nh-btn--sm {
	block-size: var(--ts-control-sm);
	padding-inline: var(--ts-space-2-5);
	font-size: var(--ts-text-xs-font-size);
}
.nh-btn--ghost {
	background: transparent;
	color: var(--ts-text-secondary);
}
.nh-btn--solid {
	background: var(--ts-primary-solid);
	color: var(--ts-text-inverse);
}
.nh-btn--icon {
	inline-size: var(--ts-control-md);
	padding-inline: 0;
	border-radius: var(--ts-radius-md);
}
.nh-btn--icon.nh-btn--sm {
	inline-size: var(--ts-control-sm);
}
.nh-btn--danger {
	background: var(--ts-danger-surface);
	color: var(--ts-danger-surface-text);
}
[data-theme="dark"] .nh-btn--danger { color: var(--ts-red-300); }
.nh-btn svg {
	inline-size: var(--ts-icon-xs);
	block-size: var(--ts-icon-xs);
	flex: none;
}
.nh-kbd {
	display: inline-flex;
	align-items: center;
	padding-block: 1px;
	padding-inline: var(--ts-space-1-5);
	border: 1px solid var(--ts-border);
	border-radius: var(--ts-radius-xs);
	background: var(--ts-surface);
	color: var(--ts-text-secondary);
	font-family: var(--ts-font-mono);
	font-size: var(--ts-text-2xs-font-size, 11px);
	line-height: 1.3;
	white-space: nowrap;
}
.nh-kbd--ar {
	font-family: var(--ts-font-sans);
}
.nh-btn--solid .nh-kbd {
	background: transparent;
	color: inherit;
	border-color: currentColor;
	opacity: 0.7;
}

/* Builder Stage */
.nh-stage {
	position: relative;
	block-size: 600px;
	overflow: hidden;
	background-color: var(--ts-canvas);
	background-image: radial-gradient(circle, var(--ts-dot-grid) 1px, transparent 1px);
	background-size: 20px 20px;
}
.nh-edges {
	position: absolute;
	inset: 0;
	inline-size: 100%;
	block-size: 100%;
	pointer-events: none;
}
.nh-edge {
	fill: none;
	stroke: var(--ts-edge);
	stroke-width: 1.6;
}
.nh-edge[data-dim="true"] { opacity: 0.42; }
.nh-edge[data-path="true"] { stroke: var(--ts-info-solid); stroke-width: 2.2; }
.nh-dot { fill: var(--ts-info-solid); }
.nh-dot--halo { fill: var(--ts-info-surface); stroke: var(--ts-info-solid); stroke-width: 1.2; }

/* Nodes on canvas */
.nh-node {
	position: absolute;
	background: var(--ts-node-surface);
	border: 1px solid var(--ts-node-ring);
	border-radius: var(--ts-radius-xl);
	box-shadow: var(--ts-shadow-node);
}
.nh-node[data-dim="true"] { opacity: 0.56; }
.nh-node[data-path="true"] { border-color: var(--ts-info-solid); }
.nh-node[data-selected="true"] {
	box-shadow: var(--ts-shadow-node-selected), 0 0 0 2px var(--ts-info-solid);
}
.nh-node[data-needs="true"] {
	border-color: var(--ts-warning-solid);
	box-shadow: 0 0 0 2px var(--ts-warning-solid);
}
.nh-node__needs {
	position: absolute;
	inset-block-start: calc(-1 * var(--ts-space-3));
	inset-inline-end: var(--ts-space-2);
}
.nh-node__head {
	display: flex;
	align-items: center;
	gap: var(--ts-space-2-5);
	block-size: 54px;
	padding-inline: var(--ts-space-3);
}
.nh-node__head strong {
	display: block;
	color: var(--ts-text-emphasis);
	font-size: var(--ts-text-sm-font-size);
	font-weight: 600;
	line-height: 1.25;
}
.nh-node__head small {
	display: block;
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-xs-font-size);
	line-height: 1.25;
}
.nh-node__br {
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
.nh-port {
	position: absolute;
	inline-size: 9px;
	block-size: 9px;
	border-radius: var(--ts-radius-full);
	background: var(--ts-surface);
	border: 2px solid var(--ts-border-strong);
}
.nh-port--in { inset-inline-start: -5px; inset-block-start: 22px; }
.nh-port--out { inset-inline-end: -5px; inset-block-start: 22px; }
.nh-node__br .nh-port--out { inset-inline-end: -13px; inset-block-start: 9px; }

.nh-kind {
	display: grid;
	place-items: center;
	flex: none;
	inline-size: var(--ts-control-sm);
	block-size: var(--ts-control-sm);
	border-radius: var(--ts-radius-md);
	background: var(--nh-tint, var(--ts-tint-end));
	color: var(--ts-node-ink);
}
.nh-kind--sm {
	inline-size: var(--ts-control-2xs);
	block-size: var(--ts-control-2xs);
	border-radius: var(--ts-radius-sm);
}
.nh-kind svg { inline-size: var(--ts-icon-xs); block-size: var(--ts-icon-xs); }
[data-family="agent"] { --nh-tint: var(--ts-tint-agent); }
[data-family="logic"] { --nh-tint: var(--ts-tint-logic); }
[data-family="end"] { --nh-tint: var(--ts-tint-end); }
[data-family="tool"] { --nh-tint: var(--ts-tint-tool); }
[data-family="data"] { --nh-tint: var(--ts-tint-data); }
[data-family="note"] { --nh-tint: var(--ts-tint-note); }

/* Floating builder panels aligned to header padding (--ts-space-4) */
.nh-float {
	position: absolute;
	background: var(--ts-panel);
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-2xl);
	box-shadow: var(--ts-shadow-overlay);
}
.nh-palette {
	inset-block-start: var(--ts-space-4);
	inset-inline-start: var(--ts-space-4);
	inline-size: calc(var(--ts-palette-width) + var(--ts-space-4));
	padding: var(--ts-space-2);
	display: grid;
	gap: var(--ts-space-0-5);
}
.nh-palette__add {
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
.nh-palette__grp {
	padding: var(--ts-space-1-5) var(--ts-space-2) var(--ts-space-0-5);
	color: var(--ts-text-tertiary);
	font-size: var(--ts-text-2xs-font-size, 11px);
	font-weight: 500;
}
.nh-palette__item {
	display: flex;
	align-items: center;
	gap: var(--ts-space-2);
	padding: var(--ts-space-1) var(--ts-space-2);
	border-radius: var(--ts-radius-md);
	color: var(--ts-text-emphasis);
	font-size: var(--ts-text-xs-font-size);
}

.nh-guide {
	inset-block-start: var(--ts-space-4);
	inset-inline: 256px 344px;
	max-inline-size: 37rem;
	margin-inline: auto;
	padding: var(--ts-space-3) var(--ts-space-3-5);
	background: var(--ts-surface-elevated);
}
.nh-guide__head {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: var(--ts-space-2);
	margin-block-end: var(--ts-space-2);
}
.nh-guide__head strong {
	color: var(--ts-text-emphasis);
	font-size: var(--ts-text-sm-font-size);
	font-weight: 600;
}
.nh-guide__hide {
	display: inline-flex;
	align-items: center;
	gap: var(--ts-space-1);
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-xs-font-size);
}
.nh-guide__hide svg { inline-size: var(--ts-icon-xs); block-size: var(--ts-icon-xs); }
.nh-guide__grid {
	display: grid;
	grid-template-columns: repeat(3, minmax(0, 1fr));
	gap: var(--ts-space-1-5);
}
.nh-guide__cell {
	padding: var(--ts-space-1-5) var(--ts-space-2);
	border-radius: var(--ts-radius-md);
	background: var(--ts-surface-secondary);
}
.nh-guide__cell div {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: var(--ts-space-1);
}
.nh-guide__cell strong {
	color: var(--ts-text-emphasis);
	font-size: var(--ts-text-xs-font-size);
	font-weight: 600;
}
.nh-guide__cell p {
	margin: var(--ts-space-0-5) 0 0;
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-2xs-font-size, 11px);
	line-height: 1.35;
}

.nh-inspector {
	inset-block-start: var(--ts-space-4);
	inset-block-end: var(--ts-space-4);
	inset-inline-end: var(--ts-space-4);
	inline-size: 312px;
	display: flex;
	flex-direction: column;
	overflow: hidden;
}
.nh-insp__head {
	display: flex;
	align-items: center;
	gap: var(--ts-space-2-5);
	padding: var(--ts-space-3-5) var(--ts-space-4);
	border-block-end: 1px solid var(--ts-border-subtle);
}
.nh-insp__head strong {
	display: block;
	color: var(--ts-text-emphasis);
	font-size: var(--ts-text-sm-font-size);
	font-weight: 600;
}
.nh-insp__head small {
	display: block;
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-xs-font-size);
}
.nh-insp__body {
	flex: 1;
	padding: var(--ts-space-3-5) var(--ts-space-4);
	display: flex;
	flex-direction: column;
	gap: var(--ts-space-3);
	overflow: hidden;
}
.nh-field { display: grid; gap: var(--ts-space-1); }
.nh-field label {
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-xs-font-size);
	font-weight: 500;
}
.nh-input {
	padding: var(--ts-space-2) var(--ts-space-2-5);
	border-radius: var(--ts-radius-md);
	background: var(--ts-input-bg);
	color: var(--ts-text-emphasis);
	font-size: var(--ts-text-xs-font-size);
	line-height: 1.45;
}
.nh-input--select {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: var(--ts-space-2);
}
.nh-input--select svg { inline-size: var(--ts-icon-xs); block-size: var(--ts-icon-xs); color: var(--ts-text-tertiary); }
.nh-conn-list { display: grid; gap: var(--ts-space-1-5); }
.nh-conn-row {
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
.nh-conn-row span { color: var(--ts-text-secondary); }
.nh-conn-row--add {
	border-style: dashed;
	border-color: var(--ts-border);
	color: var(--ts-text-secondary);
}
.nh-insp__foot {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: var(--ts-space-2);
	padding: var(--ts-space-3) var(--ts-space-4);
	border-block-start: 1px solid var(--ts-border-subtle);
}

.nh-minimap {
	inset-block-end: var(--ts-space-4);
	inset-inline-start: var(--ts-space-4);
	inline-size: 168px;
	block-size: 84px;
	padding: var(--ts-space-2);
}
.nh-minimap svg { inline-size: 100%; block-size: 100%; }

.nh-toolbar {
	inset-block-end: var(--ts-space-4);
	inset-inline: 256px 344px;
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

/* Companion surfaces: Site Menu & Command Palette */
.nh-two-col {
	display: grid;
	grid-template-columns: repeat(2, minmax(0, 1fr));
	gap: var(--ts-space-4);
}
.nh-popover {
	max-inline-size: 18rem;
	padding: var(--ts-space-2);
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-xl);
	background: var(--ts-surface-elevated);
	box-shadow: var(--ts-shadow-overlay);
	display: grid;
	gap: var(--ts-space-0-5);
}
.nh-popover__item {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: var(--ts-space-2);
	padding: var(--ts-space-2) var(--ts-space-2-5);
	border-radius: var(--ts-radius-md);
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-sm-font-size);
}
.nh-popover__item.is-active {
	background: var(--ts-primary-soft);
	color: var(--ts-text-emphasis);
	font-weight: 500;
}
.nh-popover__sep {
	block-size: 1px;
	margin-block: var(--ts-space-1);
	background: var(--ts-border-subtle);
}
.nh-popover__foot {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: var(--ts-space-2);
	padding: var(--ts-space-1) var(--ts-space-2);
}

.nh-cmd {
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-2xl);
	background: var(--ts-surface-elevated);
	box-shadow: var(--ts-shadow-overlay);
	overflow: hidden;
}
.nh-cmd__input {
	display: flex;
	align-items: center;
	gap: var(--ts-space-2);
	padding: var(--ts-space-3) var(--ts-space-4);
	border-block-end: 1px solid var(--ts-border-subtle);
	color: var(--ts-text-tertiary);
	font-size: var(--ts-text-sm-font-size);
}
.nh-cmd__input svg { inline-size: var(--ts-icon-sm); block-size: var(--ts-icon-sm); }
.nh-cmd__body {
	padding: var(--ts-space-2);
	display: grid;
	gap: var(--ts-space-2);
}
.nh-cmd__grp-label {
	padding: var(--ts-space-1) var(--ts-space-2-5);
	color: var(--ts-text-tertiary);
	font-size: var(--ts-text-xs-font-size);
	font-weight: 500;
}
.nh-cmd__row {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: var(--ts-space-2);
	padding: var(--ts-space-1-5) var(--ts-space-2-5);
	border-radius: var(--ts-radius-md);
	color: var(--ts-text-emphasis);
	font-size: var(--ts-text-sm-font-size);
}
.nh-cmd__row.is-hi { background: var(--ts-primary-soft); }
.nh-cmd__row-start {
	display: flex;
	align-items: center;
	gap: var(--ts-space-2);
}
.nh-cmd__row-start svg { inline-size: var(--ts-icon-xs); block-size: var(--ts-icon-xs); color: var(--ts-text-secondary); }
.nh-cmd__hint {
	color: var(--ts-text-tertiary);
	font-size: var(--ts-text-xs-font-size);
}

/* Tables */
.nh-table-wrap {
	overflow-x: auto;
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-xl);
	background: var(--ts-surface);
}
.nh-table {
	inline-size: 100%;
	border-collapse: collapse;
	font-size: var(--ts-text-sm-font-size);
	text-align: start;
}
.nh-table th,
.nh-table td {
	padding: var(--ts-space-2-5) var(--ts-space-3-5);
	border-block-end: 1px solid var(--ts-border-subtle);
	vertical-align: top;
}
.nh-table tr:last-child td { border-block-end: 0; }
.nh-table th {
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-xs-font-size);
	font-weight: 600;
	background: var(--ts-surface-secondary);
}
.nh-table td { color: var(--ts-text); }

/* Specimen strips */
.nh-strip {
	display: grid;
	gap: var(--ts-space-3);
}
.nh-strip__item {
	display: grid;
	gap: var(--ts-space-1-5);
}
.nh-strip__cap {
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-xs-font-size);
}
.nh-strip__bar {
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	justify-content: space-between;
	gap: var(--ts-space-2);
	padding: var(--ts-space-2-5) var(--ts-space-3-5);
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-xl);
	background: var(--ts-surface);
}

/* Phone frames at 390px */
.nh-phones {
	display: flex;
	flex-wrap: wrap;
	gap: var(--ts-space-6);
	align-items: start;
}
.nh-phone-col {
	display: grid;
	gap: var(--ts-space-2);
	inline-size: 390px;
	max-inline-size: 100%;
}
.nh-phone-cap {
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-xs-font-size);
	font-weight: 500;
}
.nh-phone {
	inline-size: 390px;
	max-inline-size: 100%;
	border: 1px solid var(--ts-border);
	border-radius: var(--ts-radius-2xl);
	background: var(--ts-canvas);
	box-shadow: var(--ts-shadow-100);
	overflow: hidden;
}
.nh-phone-bar {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: var(--ts-space-2);
	block-size: var(--ts-header-height);
	padding-inline: var(--ts-space-3);
	background: var(--ts-surface);
	border-block-end: 1px solid var(--ts-border-subtle);
}
.nh-phone-bar--slim {
	block-size: var(--ts-control-2xl);
	background: var(--ts-canvas);
}
.nh-phone-bar--sub {
	block-size: var(--ts-control-3xl);
}
.nh-phone-title {
	display: flex;
	align-items: center;
	gap: var(--ts-space-2);
	min-inline-size: 0;
}
.nh-phone-title strong {
	color: var(--ts-text-emphasis);
	font-size: var(--ts-text-sm-font-size);
	font-weight: 600;
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
}
.nh-phone-body {
	position: relative;
	padding: var(--ts-space-3);
	display: grid;
	gap: var(--ts-space-3);
}
.nh-phone-switches {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: var(--ts-space-2);
}
.nh-phone-menu-float {
	position: absolute;
	inset-block-start: var(--ts-space-1);
	inset-inline-end: var(--ts-space-3);
	z-index: 4;
	inline-size: 12.5rem;
	padding: var(--ts-space-1-5);
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-xl);
	background: var(--ts-surface-elevated);
	box-shadow: var(--ts-shadow-overlay);
	display: grid;
	gap: var(--ts-space-0-5);
}
.nh-phone-flow {
	display: grid;
}
.nh-phone-conn {
	display: flex;
	justify-content: center;
	block-size: var(--ts-space-2-5);
}
.nh-phone-conn::before {
	content: "";
	inline-size: 2px;
	block-size: 100%;
	border-radius: var(--ts-radius-full);
	background: var(--ts-edge);
}
.nh-phone-conn[data-path="true"]::before { background: var(--ts-info-solid); }
.nh-phone-step {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: var(--ts-space-2);
	padding: var(--ts-space-2-5) var(--ts-space-3);
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-xl);
	background: var(--ts-surface);
}
.nh-phone-step[data-path="true"] { border-color: var(--ts-info-solid); }
.nh-phone-step[data-selected="true"] { box-shadow: var(--ts-shadow-node-selected); }
.nh-phone-step[data-needs="true"] { border-color: var(--ts-warning-solid); }
.nh-phone-step__main {
	display: flex;
	align-items: center;
	gap: var(--ts-space-2-5);
	min-inline-size: 0;
}
.nh-phone-step__copy strong {
	display: block;
	color: var(--ts-text-emphasis);
	font-size: var(--ts-text-sm-font-size);
	font-weight: 500;
}
.nh-phone-step__copy span {
	display: block;
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-xs-font-size);
}

@media (max-width: 56rem) {
	.nh-compare,
	.nh-two-col { grid-template-columns: 1fr; }
}
`;

const STAGE_W = 1360;
const CANVAS_NODES = [
	{ id: "start", x: 288, y: 318, w: 112, h: 54, family: "end", icon: "play", onPath: true },
	{ id: "classify", x: 444, y: 268, w: 186, h: 146, family: "logic", icon: "branch", onPath: true, hasBranches: true },
	{ id: "refund", x: 688, y: 218, w: 194, h: 54, family: "agent", icon: "agent", onPath: true, selected: true },
	{ id: "faq", x: 688, y: 318, w: 194, h: 54, family: "agent", icon: "agent", onPath: false },
	{ id: "approval", x: 688, y: 418, w: 194, h: 54, family: "logic", icon: "userCheck", onPath: false, needs: true },
	{ id: "end", x: 924, y: 318, w: 96, h: 54, family: "end", icon: "end", onPath: true },
];

const CANVAS_EDGES = [
	{ from: "start", to: "classify", path: true, busy: true },
	{ from: "classify", branch: 0, to: "refund", path: true, busy: true },
	{ from: "classify", branch: 1, to: "faq", path: false, busy: false },
	{ from: "classify", branch: 2, to: "approval", path: false, busy: true },
	{ from: "refund", to: "end", path: true, busy: true },
	{ from: "faq", to: "end", path: false, busy: false },
	{ from: "approval", to: "end", path: false, busy: false },
];

function cubicPoint(x1, y1, cx1, cy1, cx2, cy2, x2, y2, t) {
	const u = 1 - t;
	return [
		u * u * u * x1 + 3 * u * u * t * cx1 + 3 * u * t * t * cx2 + t * t * t * x2,
		u * u * u * y1 + 3 * u * u * t * cy1 + 3 * u * t * t * cy2 + t * t * t * y2,
	];
}

function kbd(text, ar = false) {
	const isLatin = /^[⌘⇧⌫A-Za-z0-9/ ]+$/.test(text);
	return `<kbd class="nh-kbd${!isLatin && ar ? " nh-kbd--ar" : ""}"${isLatin ? ' dir="ltr"' : ""}>${text}</kbd>`;
}

function renderStage(locale) {
	const t = T[locale];
	const rtl = locale === "ar";
	const byId = Object.fromEntries(CANVAS_NODES.map((n) => [n.id, n]));
	const boxX = (n) => (rtl ? STAGE_W - n.x - n.w : n.x);
	const outPt = (n, branchIdx) => {
		const x = rtl ? boxX(n) : boxX(n) + n.w;
		const y = branchIdx !== undefined ? n.y + 54 + 14 + branchIdx * 28 : n.y + 27;
		return [x, y];
	};
	const inPt = (n) => [rtl ? boxX(n) + n.w : boxX(n), n.y + 27];

	const edgesMarkup = CANVAS_EDGES.map((e) => {
		const [x1, y1] = outPt(byId[e.from], e.branch);
		const [x2, y2] = inPt(byId[e.to]);
		const dx = (x2 - x1) * 0.45;
		const d = `M${x1} ${y1} C${x1 + dx} ${y1} ${x2 - dx} ${y2} ${x2} ${y2}`;
		let dots = "";
		if (e.busy) {
			const [px, py] = cubicPoint(x1, y1, x1 + dx, y1, x2 - dx, y2, x2, y2, 0.56);
			dots = `<circle class="nh-dot--halo" cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="6"/><circle class="nh-dot" cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="3"/>`;
		}
		return `<path class="nh-edge" d="${d}"${e.path ? ' data-path="true"' : ' data-dim="true"'}/><g>${dots}</g>`;
	}).join("");

	const nodesMarkup = CANVAS_NODES.map((n) => {
		const copy = t.nodes[n.id];
		const left = boxX(n);
		const dim = !n.onPath && !n.needs;
		const branches = n.hasBranches
			? copy.branches.map((b) => `<div class="nh-node__br">${b}<i class="nh-port nh-port--out"></i></div>`).join("")
			: "";
		return `<div class="nh-node" style="inset-inline-start:${n.x}px;inset-block-start:${n.y}px;inline-size:${n.w}px" data-family="${n.family}"${n.onPath ? ' data-path="true"' : ""}${n.selected ? ' data-selected="true"' : ""}${n.needs ? ' data-needs="true"' : ""}${dim ? ' data-dim="true"' : ""} data-x="${left}">
			${n.needs ? `<span class="nh-node__needs"><span data-slot="badge" class="ts-badge ts-badge--warning">${t.needsYou}</span></span>` : ""}
			${n.id !== "start" ? '<i class="nh-port nh-port--in"></i>' : ""}
			<div class="nh-node__head">
				<span class="nh-kind" data-family="${n.family}">${ico[n.icon]}</span>
				<div><strong>${copy.title}</strong>${copy.meta ? `<small>${copy.meta}</small>` : ""}</div>
			</div>
			${branches}
			${!n.hasBranches && n.id !== "end" ? '<i class="nh-port nh-port--out"></i>' : ""}
		</div>`;
	}).join("");

	const paletteMarkup = `<aside class="nh-float nh-palette" aria-label="${t.addStep}">
		<div class="nh-palette__add"><span>${t.addStep}</span>${kbd("A", rtl)}</div>
		${t.paletteGroups
			.map(
				([group, items]) =>
					`<div class="nh-palette__grp">${group}</div>${items
						.map(
							([family, iconName, label]) =>
								`<div class="nh-palette__item"><span class="nh-kind nh-kind--sm" data-family="${family}">${ico[iconName]}</span><span>${label}</span></div>`,
						)
						.join("")}`,
			)
			.join("")}
	</aside>`;

	const guideMarkup = `<aside class="nh-float nh-guide" aria-label="${t.guideTitle}">
		<div class="nh-guide__head">
			<strong>${t.guideTitle}</strong>
			<span class="nh-guide__hide">${t.hideGuide} ${ico.x}</span>
		</div>
		<div class="nh-guide__grid">
			${t.guideSteps
				.map(
					([step, desc, key]) =>
						`<div class="nh-guide__cell"><div><strong>${step}</strong>${kbd(key, rtl)}</div><p>${desc}</p></div>`,
				)
				.join("")}
		</div>
	</aside>`;

	const inspectorMarkup = `<aside class="nh-float nh-inspector" aria-label="${t.inspector}">
		<div class="nh-insp__head">
			<span class="nh-kind" data-family="agent">${ico.agent}</span>
			<div><strong>${t.nodes.refund.title}</strong><small>${t.inspSub}</small></div>
		</div>
		<div class="nh-insp__body">
			<div class="nh-field"><label>${t.inspTitle}</label><div class="nh-input">${t.nodes.refund.title}</div></div>
			<div class="nh-field"><label>${t.inspMate}</label><div class="nh-input nh-input--select"><span>${t.inspMateVal}</span>${ico.chevronDown}</div></div>
			<div class="nh-field"><label>${t.inspInst}</label><div class="nh-input">${t.inspInstVal}</div></div>
			<div class="nh-field">
				<label>${t.inspConn}</label>
				<div class="nh-conn-list">
					<div class="nh-conn-row"><strong>${t.inspFrom}</strong><span>${t.inspFromTag}</span></div>
					<div class="nh-conn-row"><strong>${t.inspTo}</strong><span>${t.inspToTag}</span></div>
					<div class="nh-conn-row nh-conn-row--add"><span>+ ${t.inspAddConn}</span></div>
				</div>
			</div>
		</div>
		<div class="nh-insp__foot">
			<button type="button" class="nh-btn nh-btn--sm">${ico.dup}<span>${t.duplicate}</span>${kbd("⌘D", rtl)}</button>
			<button type="button" class="nh-btn nh-btn--sm nh-btn--danger">${ico.trash}<span>${t.deleteStep}</span>${kbd("⌫", rtl)}</button>
		</div>
	</aside>`;

	const minimapMarkup = `<div class="nh-float nh-minimap" aria-hidden="true">
		<svg viewBox="260 190 800 310">
			${CANVAS_NODES.map(
				(n) =>
					`<rect x="${boxX(n)}" y="${n.y}" width="${n.w}" height="${n.h}" rx="10" fill="var(--ts-surface-tertiary)" stroke="var(--ts-border-strong)" stroke-width="2"/>`,
			).join("")}
			<rect x="274" y="204" width="760" height="282" rx="10" fill="none" stroke="var(--ts-text-emphasis)" stroke-width="3"/>
		</svg>
	</div>`;

	const toolbarMarkup = `<div class="nh-float nh-toolbar" role="toolbar" aria-label="${t.workflowName}">
		<button type="button" class="nh-btn nh-btn--sm nh-btn--ghost">${ico.hand}<span>${t.pan}</span>${kbd("V", rtl)}</button>
		<button type="button" class="nh-btn nh-btn--sm nh-btn--solid">${ico.cursor}<span>${t.select}</span>${kbd("S", rtl)}</button>
		<span class="nh-divider-v" aria-hidden="true"></span>
		<button type="button" class="nh-btn nh-btn--sm nh-btn--ghost">${ico.undo}<span>${t.undo}</span></button>
		<button type="button" class="nh-btn nh-btn--sm nh-btn--ghost">${ico.redo}<span>${t.redo}</span></button>
	</div>`;

	return `<div class="nh-stage">
		<svg class="nh-edges" viewBox="0 0 ${STAGE_W} 600">${edgesMarkup}</svg>
		${nodesMarkup}
		${paletteMarkup}
		${guideMarkup}
		${inspectorMarkup}
		${minimapMarkup}
		${toolbarMarkup}
	</div>`;
}

function renderThemeSegmented(locale, theme) {
	const t = T[locale];
	const modes = [
		{ id: "light", label: t.themeLight, svg: ico.sun },
		{ id: "dark", label: t.themeDark, svg: ico.moon },
		{ id: "system", label: t.themeSystem, svg: ico.monitor },
	];
	return `<div data-slot="segmented-control" class="ts-segmented-control site-theme" role="radiogroup" aria-label="${t.themeLabel}">
		${modes
			.map(
				(m) =>
					`<button type="button" data-slot="segmented-control-item" class="ts-segmented-control__item${m.id === theme ? " is-active" : ""}" ${m.id === theme ? 'data-checked="" aria-checked="true"' : 'aria-checked="false"'} role="radio" aria-label="${m.label}" title="${m.label}">${m.svg}</button>`,
			)
			.join("")}
	</div>`;
}

function renderOptionAHeader(locale, { paused = false } = {}) {
	const t = T[locale];
	const rtl = locale === "ar";
	return `<header class="nh-bar-a">
		<div class="nh-bar-start">
			<button type="button" class="nh-btn nh-btn--ghost nh-btn--icon" aria-label="${t.siteMenuLabel}" title="${t.siteMenuLabel}">${ico.menu}</button>
			<span class="nh-brand-mark">
				<img src="${logoLightUri}" alt="" />
				<img class="theme-mark-dark" src="${logoDarkUri}" alt="" />
			</span>
			<nav class="nh-crumb" aria-label="Breadcrumb">
				<a href="#">${t.brand}</a>
				<span class="nh-sep" aria-hidden="true">/</span>
				<a href="#">${t.nav[3].label}</a>
				<span class="nh-sep" aria-hidden="true">/</span>
				<strong>${t.workflowName}</strong>
			</nav>
			<span data-slot="badge" class="ts-badge ${paused ? "ts-badge--neutral" : "ts-badge--info"}">${paused ? t.paused : t.running}</span>
		</div>
		<div class="nh-bar-end">
			<button type="button" class="nh-btn nh-btn--sm${paused ? " nh-btn--solid" : ""}">${paused ? ico.play : ico.pause}<span>${paused ? t.resume : t.pause}</span></button>
			<button type="button" class="nh-btn nh-btn--sm nh-btn--solid" aria-pressed="true"><span>${t.guide}</span></button>
			<button type="button" class="nh-btn nh-btn--sm">${ico.tidy}<span>${t.tidy}</span>${kbd("⌘⇧L", rtl)}</button>
			<button type="button" class="nh-btn nh-btn--sm">${ico.search}<span>${t.search}</span>${kbd("⌘K", rtl)}</button>
		</div>
	</header>`;
}

function renderOptionBHeaders(locale, theme) {
	const t = T[locale];
	const rtl = locale === "ar";
	return `<header class="nh-site-slim">
		<a class="nh-site-slim__brand" href="#">
			<span class="nh-brand-mark">
				<img src="${logoLightUri}" alt="" />
				<img class="theme-mark-dark" src="${logoDarkUri}" alt="" />
			</span>
			<span>${t.brand}</span>
		</a>
		<nav class="nh-site-slim__nav" aria-label="${t.siteMenuLabel}">
			${t.nav
				.map(
					(n) => `<a class="nh-nav-link" href="#"${n.id === "nodes" ? ' aria-current="page"' : ""}>${n.label}</a>`,
				)
				.join("")}
		</nav>
		<div class="site-controls">
			<button type="button" class="nh-btn nh-btn--sm nh-btn--ghost">${ico.search}<span>${t.search}</span></button>
			<button type="button" class="nh-btn nh-btn--sm nh-btn--ghost" lang="${t.nextLocaleCode}">${t.nextLocale}</button>
			${renderThemeSegmented(locale, theme)}
		</div>
	</header>
	<div class="nh-bar-b">
		<div class="nh-bar-start">
			<nav class="nh-crumb" aria-label="Breadcrumb">
				<a href="#">${t.workflows}</a>
				<span class="nh-sep" aria-hidden="true">/</span>
				<strong>${t.workflowName}</strong>
			</nav>
			<span data-slot="badge" class="ts-badge ts-badge--info">${t.running}</span>
		</div>
		<div class="nh-bar-end">
			<button type="button" class="nh-btn nh-btn--sm">${ico.pause}<span>${t.pause}</span></button>
			<button type="button" class="nh-btn nh-btn--sm nh-btn--solid" aria-pressed="true"><span>${t.guide}</span></button>
			<button type="button" class="nh-btn nh-btn--sm">${ico.search}<span>${t.search}</span>${kbd("⌘K", rtl)}</button>
			<button type="button" class="nh-btn nh-btn--sm">${ico.tidy}<span>${t.tidy}</span>${kbd("⌘⇧L", rtl)}</button>
		</div>
	</div>`;
}

function renderPhoneFlow(locale) {
	const t = T[locale];
	const steps = [
		{ id: "start", family: "end", icon: "play", path: true },
		{ id: "classify", family: "logic", icon: "branch", path: true },
		{ id: "refund", family: "agent", mate: "pisa", path: true, selected: true },
		{ id: "faq", family: "agent", mate: "delphi", path: false },
		{ id: "approval", family: "logic", icon: "userCheck", path: false, needs: true },
		{ id: "end", family: "end", icon: "end", path: true },
	];
	return `<div class="nh-phone-flow">
		${steps
			.map((s, idx) => {
				const copy = t.nodes[s.id];
				return `${idx > 0 ? `<div class="nh-phone-conn"${s.path ? ' data-path="true"' : ""}></div>` : ""}
				<div class="nh-phone-step"${s.path ? ' data-path="true"' : ""}${s.selected ? ' data-selected="true"' : ""}${s.needs ? ' data-needs="true"' : ""}>
					<div class="nh-phone-step__main">
						${s.mate ? mate(s.mate, 28, s.selected ? "running" : "idle") : `<span class="nh-kind nh-kind--sm" data-family="${s.family}">${ico[s.icon]}</span>`}
						<div class="nh-phone-step__copy">
							<strong>${copy.title}</strong>
							${copy.meta ? `<span>${copy.meta}</span>` : ""}
						</div>
					</div>
					${s.needs ? `<span data-slot="badge" class="ts-badge ts-badge--warning">${t.needsYou}</span>` : ""}
				</div>`;
			})
			.join("")}
	</div>`;
}

function build(locale, theme) {
	const t = T[locale];
	const rtl = locale === "ar";
	const body = `<main class="nh-page">
		<header class="nh-head">
			<p class="nh-eyebrow">${t.eyebrow}</p>
			<h1>${t.title}</h1>
			<p class="nh-lead">${t.lead}</p>
		</header>

		<section class="nh-compare" aria-label="Options comparison">
			<article class="nh-card nh-card--rec">
				<div class="nh-card__top">
					<h2>${t.optATitle}</h2>
					<span data-slot="badge" class="ts-badge ts-badge--success">${t.recommended}</span>
				</div>
				<p class="nh-card__sub">${t.optASub}</p>
				<ul class="nh-list">${t.optAPoints.map((p) => `<li>${p}</li>`).join("")}</ul>
			</article>
			<article class="nh-card">
				<div class="nh-card__top">
					<h2>${t.optBTitle}</h2>
				</div>
				<p class="nh-card__sub">${t.optBSub}</p>
				<ul class="nh-list">${t.optBPoints.map((p) => `<li>${p}</li>`).join("")}</ul>
			</article>
		</section>

		<section class="nh-section">
			<div class="nh-sec-head">
				<h2>${t.secOptA}</h2>
				<p>${t.secOptADesc}</p>
			</div>
			<div class="nh-frame-scroll">
				<div class="nh-app">
					${renderOptionAHeader(locale)}
					${renderStage(locale)}
				</div>
			</div>
		</section>

		<section class="nh-section">
			<div class="nh-sec-head">
				<h2>${t.secPopover}</h2>
			</div>
			<div class="nh-two-col">
				<div class="nh-card">
					<div class="nh-card__top"><h3>${t.siteMenuTitle}</h3></div>
					<p class="nh-card__sub">${t.siteMenuNote}</p>
					<div class="nh-popover" role="menu">
						${t.nav
							.map(
								(n) =>
									`<div class="nh-popover__item${n.id === "nodes" ? " is-active" : ""}" role="menuitem"><span>${n.label}</span>${n.id === "nodes" ? ico.check : ""}</div>`,
							)
							.join("")}
						<div class="nh-popover__sep"></div>
						<div class="nh-popover__foot">
							<button type="button" class="nh-btn nh-btn--sm nh-btn--ghost" lang="${t.nextLocaleCode}">${t.nextLocale}</button>
							${renderThemeSegmented(locale, theme)}
						</div>
					</div>
				</div>

				<div class="nh-card">
					<div class="nh-card__top"><h3>${t.cmdTitle}</h3>${kbd("⌘K", rtl)}</div>
					<div class="nh-cmd">
						<div class="nh-cmd__input">${ico.search}<span>${t.cmdPlaceholder}</span></div>
						<div class="nh-cmd__body">
							${t.cmdGroups
								.map(
									(g, gi) => `<div>
									<div class="nh-cmd__grp-label">${g.label}</div>
									${g.items
										.map(
											(it, ii) => `<div class="nh-cmd__row${gi === 0 && ii === 0 ? " is-hi" : ""}">
											<span class="nh-cmd__row-start">
												${it.family ? `<span class="nh-kind nh-kind--sm" data-family="${it.family}">${ico[it.icon]}</span>` : ico[it.icon]}
												<span>${it.text}</span>
											</span>
											${it.hint ? (it.hint.startsWith("⌘") || it.hint === "A" ? kbd(it.hint, rtl) : `<span class="nh-cmd__hint" dir="${it.hint.startsWith("/") ? "ltr" : rtl ? "rtl" : "ltr"}">${it.hint}</span>`) : ""}
										</div>`,
										)
										.join("")}
								</div>`,
								)
								.join("")}
						</div>
					</div>
				</div>
			</div>
		</section>

		<section class="nh-section">
			<div class="nh-sec-head">
				<h2>${t.secOptB}</h2>
				<p>${t.secOptBDesc}</p>
			</div>
			<div class="nh-frame-scroll">
				<div class="nh-app">
					${renderOptionBHeaders(locale, theme)}
					${renderStage(locale)}
				</div>
			</div>
		</section>

		<section class="nh-section">
			<div class="nh-sec-head">
				<h2>${t.secSpecimens}</h2>
			</div>
			<div class="nh-two-col">
				<div class="nh-card">
					<div class="nh-card__top"><h3>${t.shortcutTitle}</h3></div>
					<div class="nh-table-wrap">
						<table class="nh-table">
							<thead><tr>${t.shortcutCols.map((c) => `<th>${c}</th>`).join("")}</tr></thead>
							<tbody>
								${t.shortcuts
									.map(
										([k, act, where, note]) =>
											`<tr><td>${kbd(k, rtl)}</td><td><strong>${act}</strong></td><td>${where}</td><td>${note}</td></tr>`,
									)
									.join("")}
							</tbody>
						</table>
					</div>
				</div>

				<div class="nh-strip">
					<div class="nh-card">
						<div class="nh-card__top"><h3>${t.focusTitle}</h3></div>
						<div class="nh-strip__item">
							<span class="nh-strip__cap">${t.focusPointerCap}</span>
							<div class="nh-strip__bar">
								<nav class="nh-site-slim__nav">
									<a class="nh-nav-link" href="#">${t.nav[1].label}</a>
									<a class="nh-nav-link" href="#">${t.nav[2].label}</a>
									<a class="nh-nav-link" href="#" aria-current="page">${t.nav[3].label}</a>
									<a class="nh-nav-link" href="#">${t.nav[4].label}</a>
								</nav>
							</div>
						</div>
						<div class="nh-strip__item">
							<span class="nh-strip__cap">${t.focusKeyCap}</span>
							<div class="nh-strip__bar">
								<nav class="nh-site-slim__nav">
									<a class="nh-nav-link" href="#">${t.nav[2].label}</a>
									<a class="nh-nav-link is-focus-visible" href="#" aria-current="page">${t.nav[3].label}</a>
								</nav>
								<button type="button" class="nh-btn nh-btn--sm nh-focus-ring">${ico.pause}<span>${t.pause}</span></button>
							</div>
						</div>
					</div>

					<div class="nh-card">
						<div class="nh-card__top"><h3>${t.stateTitle}</h3></div>
						<div class="nh-strip__item">
							<span class="nh-strip__cap">${t.stateRunningCap}</span>
							<div class="nh-strip__bar">
								<div class="nh-bar-start">
									<strong>${t.workflowName}</strong>
									<span data-slot="badge" class="ts-badge ts-badge--info">${t.running}</span>
								</div>
								<button type="button" class="nh-btn nh-btn--sm">${ico.pause}<span>${t.pause}</span></button>
							</div>
						</div>
						<div class="nh-strip__item">
							<span class="nh-strip__cap">${t.statePausedCap}</span>
							<div class="nh-strip__bar">
								<div class="nh-bar-start">
									<strong>${t.workflowName}</strong>
									<span data-slot="badge" class="ts-badge ts-badge--neutral">${t.paused}</span>
								</div>
								<button type="button" class="nh-btn nh-btn--sm nh-btn--solid">${ico.play}<span>${t.resume}</span></button>
							</div>
						</div>
					</div>
				</div>
			</div>
		</section>

		<section class="nh-section">
			<div class="nh-sec-head">
				<h2>${t.secPhone}</h2>
				<p>${t.secPhoneDesc}</p>
			</div>
			<div class="nh-phones">
				<div class="nh-phone-col">
					<span class="nh-phone-cap">${t.phoneOptALabel}</span>
					<div class="nh-phone">
						<header class="nh-phone-bar">
							<div class="nh-phone-title">
								<button type="button" class="nh-btn nh-btn--ghost nh-btn--icon nh-btn--sm" aria-label="${t.siteMenuLabel}">${ico.menu}</button>
								<strong>${t.workflowName}</strong>
								<span data-slot="badge" class="ts-badge ts-badge--info">${t.running}</span>
							</div>
							<button type="button" class="nh-btn nh-btn--sm nh-btn--icon" aria-label="${t.moreActions}" aria-expanded="true">${ico.dots}</button>
						</header>
						<div class="nh-phone-body">
							<div class="nh-phone-menu-float" role="menu">
								<div class="nh-popover__item" role="menuitem"><span>${t.pause}</span>${ico.pause}</div>
								<div class="nh-popover__item is-active" role="menuitem"><span>${t.guide}</span>${ico.check}</div>
								<div class="nh-popover__item" role="menuitem"><span>${t.search}</span>${kbd("⌘K", rtl)}</div>
								<div class="nh-popover__item" role="menuitem"><span>${t.tidy}</span>${ico.tidy}</div>
							</div>
							<div class="nh-phone-switches">
								<button type="button" class="nh-btn nh-btn--sm">${ico.plus}<span>${t.addStep}</span></button>
								<button type="button" class="nh-btn nh-btn--sm"><span>${t.inspector}</span></button>
							</div>
							${renderPhoneFlow(locale)}
						</div>
					</div>
				</div>

				<div class="nh-phone-col">
					<span class="nh-phone-cap">${t.phoneOptBLabel}</span>
					<div class="nh-phone">
						<header class="nh-phone-bar nh-phone-bar--slim">
							<div class="nh-phone-title">
								<span class="nh-brand-mark">
									<img src="${logoLightUri}" alt="" />
									<img class="theme-mark-dark" src="${logoDarkUri}" alt="" />
								</span>
								<strong>${t.brand}</strong>
							</div>
							<div class="nh-bar-end">
								<button type="button" class="nh-btn nh-btn--ghost nh-btn--sm" lang="${t.nextLocaleCode}">${t.nextLocale}</button>
								<button type="button" class="nh-btn nh-btn--ghost nh-btn--icon nh-btn--sm" aria-label="${t.siteMenuLabel}">${ico.menu}</button>
							</div>
						</header>
						<div class="nh-phone-bar nh-phone-bar--sub">
							<div class="nh-phone-title">
								<strong>${t.workflowName}</strong>
								<span data-slot="badge" class="ts-badge ts-badge--info">${t.running}</span>
							</div>
							<button type="button" class="nh-btn nh-btn--sm nh-btn--icon" aria-label="${t.moreActions}">${ico.dots}</button>
						</div>
						<div class="nh-phone-body">
							<div class="nh-phone-switches">
								<button type="button" class="nh-btn nh-btn--sm">${ico.plus}<span>${t.addStep}</span></button>
								<button type="button" class="nh-btn nh-btn--sm"><span>${t.inspector}</span></button>
							</div>
							${renderPhoneFlow(locale)}
						</div>
					</div>
				</div>
			</div>
		</section>

		<section class="nh-section">
			<div class="nh-sec-head">
				<h2>${t.secMotion}</h2>
			</div>
			<div class="nh-table-wrap">
				<table class="nh-table">
					<thead><tr>${t.motionCols.map((c) => `<th>${c}</th>`).join("")}</tr></thead>
					<tbody>
						${t.motionRows
							.map(
								([name, recipe, tokens, reduced]) =>
									`<tr><td><strong>${name}</strong></td><td>${recipe}</td><td><code dir="ltr">${tokens}</code></td><td>${reduced}</td></tr>`,
							)
							.join("")}
					</tbody>
				</table>
			</div>
		</section>
	</main>`;

	return page({ title: t.docTitle, locale, theme, css, body });
}

writeFileSync(`${out}nodes-header-en-light.html`, build("en", "light"));
writeFileSync(`${out}nodes-header-en-dark.html`, build("en", "dark"));
writeFileSync(`${out}nodes-header-ar-light.html`, build("ar", "light"));
console.log("Wrote nodes-header comps (en-light, en-dark, ar-light)");
