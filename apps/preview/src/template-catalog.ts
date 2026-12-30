import type { ComponentName } from "./catalog-groups";
import type { Locale } from "./state";

export type TemplateGroupId = "workspace" | "data" | "conversation";

export type TemplateComponentUsage = {
	name: ComponentName;
	role: Record<Locale, string>;
};

export type TemplateDocSection = {
	whenToUse: readonly string[];
	whenNotToUse: readonly { text: string; alternative?: string }[];
	layoutRows: readonly [string, string][];
	motionRows: readonly [string, string, string][];
	motionNote: string;
};

export type TemplateEntry = {
	file: string;
	group: TemplateGroupId;
	highlightComponents: readonly ComponentName[];
	components: readonly TemplateComponentUsage[];
	en: {
		title: string;
		description: string;
		docs: TemplateDocSection;
	};
	ar: {
		title: string;
		description: string;
		docs: TemplateDocSection;
	};
};

export const templateGroupOrder: readonly TemplateGroupId[] = ["workspace", "data", "conversation"];

export const templateGroupCopy: Record<Locale, Record<TemplateGroupId, string>> = {
	en: {
		workspace: "Workspace",
		data: "Data",
		conversation: "Conversation",
	},
	ar: {
		workspace: "مساحة العمل",
		data: "البيانات",
		conversation: "المحادثة",
	},
};

export const templates = {
	"competitor-report": {
		file: "CompetitorReportPage.tsx",
		group: "data",
		highlightComponents: ["CompetitorReport", "AreaMap", "DataTable"],
		components: [
			{ name: "Chat", role: { en: "The answer of Petra and the composer.", ar: "إجابة بترا ومربع الكتابة." } },
			{ name: "ChatReply", role: { en: "Draws the text of each reply.", ar: "يرسم نص كل رد." } },
			{ name: "Squadmate", role: { en: "The face of Petra.", ar: "وجه بترا." } },
			{ name: "Card", role: { en: "The report card in the chat.", ar: "بطاقة التقرير في المحادثة." } },
			{ name: "Button", role: { en: "Opens the full report.", ar: "يفتح التقرير الكامل." } },
			{
				name: "CompetitorReport",
				role: { en: "The report page, its ask bar and its PDF.", ar: "صفحة التقرير وشريط السؤال وملف PDF." },
			},
		],
		en: {
			title: "Competitor report",
			description: "A chat with a report card, the study of the places nearby, and a question back to the chat.",
			docs: {
				whenToUse: [
					"Showing an owner a study of the places near their store, with a map, prices, hours and sources.",
					"Giving the owner a report to save as PDF and to ask about.",
				],
				whenNotToUse: [
					{
						text: "For numbers that change during the day, use Dashboard instead.",
						alternative: "Dashboard",
					},
				],
				layoutRows: [
					["All widths", "The chat takes the whole height. The report is one column of at most 68rem."],
					["Above 48rem", "Price against rating sits beside complaints and praise."],
					["Right to left (ar)", "The page, the digits and the dates follow the locale."],
				],
				motionRows: [["Actions", "--ts-duration-enter", "An applied action changes its card."]],
				motionNote: "Under prefers-reduced-motion: reduce, nothing moves.",
			},
		},
		ar: {
			title: "تقرير المنافسين",
			description: "محادثة مع بطاقة تقرير، ودراسة الأماكن القريبة، وسؤال يعود إلى المحادثة.",
			docs: {
				whenToUse: [
					"لعرض دراسة الأماكن القريبة من المتجر على صاحبه، مع خريطة وأسعار وساعات ومصادر.",
					"ليحفظ صاحب المتجر التقرير بصيغة PDF ويسأل عنه.",
				],
				whenNotToUse: [
					{
						text: "للأرقام التي تتغير خلال اليوم، استخدم لوحة المؤشرات.",
						alternative: "لوحة المؤشرات",
					},
				],
				layoutRows: [
					["كل المقاسات", "تأخذ المحادثة كامل الارتفاع. التقرير عمود واحد لا يتجاوز 68rem."],
					["أكبر من 48rem", "يظهر السعر مقابل التقييم بجانب الشكاوى والإشادات."],
					["من اليمين إلى اليسار (ar)", "تتبع الصفحة والأرقام والتواريخ اللغة."],
				],
				motionRows: [["الإجراءات", "--ts-duration-enter", "الإجراء المطبّق يغيّر بطاقته."]],
				motionNote: "عند تفعيل prefers-reduced-motion: reduce لا يتحرك شيء.",
			},
		},
	},
	"super-admin": {
		file: "SuperAdmin.tsx",
		group: "workspace",
		highlightComponents: ["DataTable", "StatTile", "AccessBar"],
		components: [
			{ name: "Sidebar", role: { en: "Stores, access log and the admin.", ar: "المتاجر وسجل الدخول والمشرف." } },
			{ name: "PageHeader", role: { en: "Page title and actions.", ar: "عنوان الصفحة وأزرارها." } },
			{ name: "StatTile", role: { en: "Five equal totals.", ar: "خمسة إجماليات متساوية." } },
			{ name: "Card", role: { en: "Frames each question.", ar: "إطار كل سؤال." } },
			{ name: "Bars", role: { en: "Cost by category.", ar: "التكلفة حسب البند." } },
			{ name: "AlertBanner", role: { en: "The problem of a store and its fix.", ar: "مشكلة المتجر وحلّها." } },
			{ name: "BarChart", role: { en: "Sales of fourteen days.", ar: "مبيعات أربعة عشر يومًا." } },
			{ name: "DataTable", role: { en: "All stores in five views.", ar: "كل المتاجر بخمس طرق عرض." } },
			{ name: "SegmentedControl", role: { en: "Picks the table view.", ar: "اختيار طريقة عرض الجدول." } },
			{ name: "Input", role: { en: "Store search.", ar: "البحث في المتاجر." } },
			{ name: "Badge", role: { en: "One health word for each store.", ar: "كلمة واحدة لحالة كل متجر." } },
			{ name: "Button", role: { en: "One action for each row.", ar: "إجراء واحد لكل صف." } },
			{
				name: "AccessBar",
				role: { en: "Shows who is viewed and the mode.", ar: "يبيّن من يُستعرض حسابه ونوع الدخول." },
			},
			{ name: "Dialog", role: { en: "Asks why changes are needed.", ar: "يسأل عن سبب التعديل." } },
			{ name: "ApprovalCard", role: { en: "The decisions of the owner.", ar: "قرارات المالك." } },
		],
		en: {
			title: "Super admin",
			description: "Every store on the platform: what needs you, what it costs and what its owner sees.",
			docs: {
				whenToUse: ["The admin of a platform watches many stores and opens one as its owner."],
				whenNotToUse: [{ text: "For the numbers of one store, use Dashboard instead.", alternative: "Dashboard" }],
				layoutRows: [
					["Desktop (>= 960 px)", "Sidebar beside five totals, the lists and one table."],
					["Phone (< 960 px)", "The sidebar is a sheet. The totals stack and the table scrolls."],
					["Right to left (ar)", "The layout and the numbers follow the language."],
				],
				motionRows: [["Reveal once", "--ts-duration-enter (240ms)", "Numbers roll and bars grow once."]],
				motionNote: "Under prefers-reduced-motion: reduce, nothing moves.",
			},
		},
		ar: {
			title: "الإشراف العام",
			description: "كل متاجر المنصة: ما يحتاج إلى تدخّل، وتكلفة كل متجر، وما يراه مالكه.",
			docs: {
				whenToUse: ["يتابع مشرف المنصة متاجر كثيرة ويستعرض أحدها كمالك."],
				whenNotToUse: [{ text: "لأرقام متجر واحد، استخدم لوحة المؤشرات.", alternative: "لوحة المؤشرات" }],
				layoutRows: [
					["سطح المكتب (>= ٩٦٠ بكسل)", "القائمة الجانبية بجانب خمسة إجماليات والقوائم وجدول واحد."],
					["الهاتف (< ٩٦٠ بكسل)", "القائمة الجانبية لوحة منزلقة، والإجماليات متراصة، والجدول يُمرَّر."],
					["من اليمين إلى اليسار (ar)", "يتبع التخطيط والأرقام اللغة."],
				],
				motionRows: [
					["الظهور مرة واحدة", "--ts-duration-enter (٢٤٠ مللي ثانية)", "تدور الأرقام وتنمو الأعمدة مرة واحدة."],
				],
				motionNote: "مع تقليل الحركة لا يتحرك شيء.",
			},
		},
	},
	"owner-home": {
		file: "OwnerHome.tsx",
		group: "workspace",
		highlightComponents: ["ApprovalCard", "TaskQueue", "StatTile"],
		components: [
			{ name: "PageHeader", role: { en: "Business name, date and actions.", ar: "اسم النشاط والتاريخ والأزرار." } },
			{ name: "Squadmate", role: { en: "Petra, who speaks to the owner.", ar: "بترا التي تخاطب المالك." } },
			{ name: "Badge", role: { en: "Marks sample data.", ar: "تمييز البيانات التجريبية." } },
			{ name: "Button", role: { en: "Ask Petra and the language switch.", ar: "سؤال بترا وتبديل اللغة." } },
			{ name: "ThemeToggle", role: { en: "Light and dark.", ar: "المظهر الفاتح والداكن." } },
			{ name: "Dialog", role: { en: "Holds the request to Petra.", ar: "نافذة طلبك إلى بترا." } },
			{ name: "Input", role: { en: "The request text.", ar: "نص الطلب." } },
			{ name: "StatTile", role: { en: "Four headline numbers.", ar: "أربعة أرقام رئيسية." } },
			{ name: "Card", role: { en: "Frames the decision and the chart.", ar: "إطار القرار والمخطط." } },
			{ name: "ApprovalCard", role: { en: "Approve or decline.", ar: "الموافقة أو الرفض." } },
			{ name: "BarChart", role: { en: "Sales of seven days.", ar: "مبيعات سبعة أيام." } },
			{ name: "TaskQueue", role: { en: "The squad's work with progress.", ar: "عمل الفريق مع التقدم." } },
		],
		en: {
			title: "Owner home",
			description: "Show the owner today's numbers, one decision and the squad's work.",
			docs: {
				whenToUse: ["The first screen: what happened and what needs a decision."],
				whenNotToUse: [
					{ text: "For many metrics and a records table, use Dashboard instead.", alternative: "Dashboard" },
				],
				layoutRows: [
					["Desktop (> 960 px)", "Four numbers, then the decision over the chart beside the queue."],
					["Phone (<= 960 px)", "Two numbers in a row, then decision, chart and queue."],
					["Right to left (ar)", "The layout, the chart and the numbers follow the language."],
				],
				motionRows: [["Reveal once", "--ts-duration-enter (240ms)", "The chart grows when it comes into view."]],
				motionNote: "Under prefers-reduced-motion: reduce, nothing moves.",
			},
		},
		ar: {
			title: "الصفحة الرئيسية للمالك",
			description: "أرقام اليوم وقرار واحد وعمل الفريق في شاشة واحدة.",
			docs: {
				whenToUse: ["أول شاشة للمالك: ما حدث وما ينتظر قراره."],
				whenNotToUse: [{ text: "لمؤشرات كثيرة وجدول سجلات، استخدم لوحة المؤشرات.", alternative: "لوحة المؤشرات" }],
				layoutRows: [
					["سطح المكتب (> ٩٦٠ بكسل)", "أربعة أرقام، ثم القرار فوق المخطط بجانب قائمة المهام."],
					["الهاتف (<= ٩٦٠ بكسل)", "رقمان في الصف، ثم القرار والمخطط والمهام."],
					["من اليمين إلى اليسار (ar)", "يتبع التخطيط والمخطط والأرقام اللغة."],
				],
				motionRows: [["ظهور لمرة واحدة", "--ts-duration-enter (٢٤٠ مللي ثانية)", "يرتفع المخطط عند ظهوره."]],
				motionNote: "عند تفعيل prefers-reduced-motion: reduce لا يتحرك شيء.",
			},
		},
	},
	"team-board": {
		file: "TeamBoard.tsx",
		group: "conversation",
		highlightComponents: ["Chat", "AgentRun", "RunWaterfall", "AvatarStack", "Timeline"],
		components: [
			{
				name: "Sidebar",
				role: {
					en: "Workspace chrome with navigation links and the online squad list via AppShell.",
					ar: "هيكل مساحة العمل مع روابط التنقل وقائمة أعضاء الفريق المتصلين عبر AppShell.",
				},
			},
			{
				name: "PageHeader",
				role: {
					en: "Board title, subtitle, AvatarStack presence summary and Board rules action.",
					ar: "عنوان اللوحة والوصف ومجموعة صور الحضور AvatarStack وزر قواعد اللوحة.",
				},
			},
			{
				name: "Avatar",
				role: {
					en: "Person and squadmate avatars with live presence dots in the thread.",
					ar: "صور الأشخاص وأعضاء الفريق مع مؤشرات الحضور الحي في المحادثة.",
				},
			},
			{
				name: "AvatarStack",
				role: {
					en: "Overlapping presence summary of online people and squadmates in the header.",
					ar: "ملخص متداخل لحضور الأشخاص وأعضاء الفريق المتصلين في الترويسة.",
				},
			},
			{
				name: "Chat",
				role: {
					en: "Shared message stream with @mention menu and reply composition.",
					ar: "سجل الرسائل المشترك مع قائمة الإشارة @mention وكتابة الردود.",
				},
			},
			{
				name: "AgentRun",
				role: {
					en: "Inline step-by-step run card inside squadmate replies and attention queue.",
					ar: "بطاقة خطوات المهمة داخل ردود الفريق وقائمة المهام الجارية.",
				},
			},
			{
				name: "RunWaterfall",
				role: {
					en: "Multi-lane timeline for long background jobs with playhead and step details.",
					ar: "مسار زمني متعدد المسارات للمهام الطويلة مع مؤشر الوقت وتفاصيل الخطوات.",
				},
			},
			{
				name: "Timeline",
				role: {
					en: "Chronological event log for the selected run.",
					ar: "سجل زمني مرتّب لأحداث المهمة المحددة.",
				},
			},
			{
				name: "SegmentedControl",
				role: {
					en: "Switches between Thread and Live work on phones.",
					ar: "التبديل بين المحادثة والعمل الجاري على الهاتف.",
				},
			},
			{
				name: "Dialog",
				role: {
					en: "Opens the run Timeline in a bottom sheet on phones.",
					ar: "يعرض السجل الزمني للمهمة في لوحة سفلية على الهاتف.",
				},
			},
			{
				name: "Card",
				role: {
					en: "Structured panels for live work, attention runs and timeline.",
					ar: "حاويات منظمة للعمل الجاري والمهام التي تحتاج مراجعة والسجل الزمني.",
				},
			},
			{
				name: "Badge",
				role: {
					en: "Online presence and run state indicators.",
					ar: "شارات حالة الاتصال وحالة المهام.",
				},
			},
			{
				name: "Button",
				role: {
					en: "Board rules, mention trigger and run actions.",
					ar: "أزرار قواعد اللوحة والإشارة وإجراءات المهام.",
				},
			},
			{
				name: "Menu",
				role: {
					en: "Keyboard-accessible @mention picker for people and squadmates.",
					ar: "قائمة @mention قابلة للتنقل بلوحة المفاتيح للأشخاص وأعضاء الفريق.",
				},
			},
			{
				name: "Toast",
				role: {
					en: "Isolated action confirmations for sample run actions.",
					ar: "إشعارات معزولة لتأكيد إجراءات المهام التجريبية.",
				},
			},
		],
		en: {
			title: "Team board",
			description:
				"People and squadmates in one live thread, with presence, AgentRuns and a RunWaterfall work pane.",
			docs: {
				whenToUse: [
					"People and multiple squadmates collaborate in one shared thread and need to inspect background jobs beside the chat.",
					"Reviewers need live presence, @mention hand-offs, inline AgentRun progress and a RunWaterfall timeline in one workspace.",
				],
				whenNotToUse: [
					{
						text: "For a 1-on-1 conversation with Petra and inline OpenUI forms, use Chat instead.",
						alternative: "Chat",
					},
					{
						text: "For reviewing metrics, trends and completed tasks without a live thread, use Dashboard instead.",
						alternative: "Dashboard",
					},
				],
				layoutRows: [
					[
						"Desktop (>= 1024 px)",
						"Thread and Live work pane sit side by side (minmax(0, 1fr) minmax(20rem, 25rem)).",
					],
					[
						"Phone (< 1024 px)",
						"SegmentedControl switches between Thread and Live work; Timeline opens in a bottom-sheet Dialog.",
					],
					[
						"Right to left (ar)",
						"Sidebar, thread alignment, RunWaterfall time axis and directional icons mirror automatically.",
					],
				],
				motionRows: [
					[
						"Squadmate",
						"One performer at a time",
						"Only the active running squadmate animates; others stay still.",
					],
					["Press", "--ts-duration-press (100ms)", "Action buttons scale to 0.97 with --ts-ease-pop on press."],
					[
						"Enter and exit",
						"--ts-duration-enter (240ms)",
						"Bottom-sheet Dialog and @mention Menu enter with --ts-ease-enter.",
					],
				],
				motionNote:
					"Under prefers-reduced-motion: reduce, squadmates stay still, waterfall growth stops, and transitions fade.",
			},
		},
		ar: {
			title: "لوحة الفريق",
			description: "أشخاص وأعضاء الفريق في محادثة واحدة مع حالة الحضور وبطاقات المهام ولوحة العمل الجاري.",
			docs: {
				whenToUse: [
					"يتعاون أشخاص وعدة وكلاء من الفريق في محادثة واحدة مع متابعة المهام الخلفية بجانبها.",
					"يحتاج المراجعون إلى رؤية الحضور الحي والإشارات (@mention) وتقدّم AgentRun ومسار RunWaterfall معًا.",
				],
				whenNotToUse: [
					{
						text: "لمحادثة فردية مع بترا ونماذج OpenUI المضمنة، استخدم قالب المحادثة بدلًا منه.",
						alternative: "المحادثة",
					},
					{
						text: "لمتابعة المؤشرات والاتجاهات والمهام المكتملة دون محادثة حية، استخدم لوحة المؤشرات بدلًا منه.",
						alternative: "لوحة المؤشرات",
					},
				],
				layoutRows: [
					[
						"سطح المكتب (>= ١٠٢٤ بكسل)",
						"تجاور المحادثة ولوحة العمل الجاري بنمط minmax(0, 1fr) minmax(20rem, 25rem).",
					],
					[
						"الهاتف (< ١٠٢٤ بكسل)",
						"يتبدل SegmentedControl بين المحادثة والعمل الجاري ويفتح Timeline في لوحة سفلية.",
					],
					[
						"من اليمين إلى اليسار (ar)",
						"تنعكس القائمة الجانبية والمحادثة ومحور الزمن في RunWaterfall وأيقونات الاتجاه تلقائيًا.",
					],
				],
				motionRows: [
					["Squadmate", "شخصية متحركة واحدة", "تتحرك شخصية الوكيل النشط فقط وتبقى بقية الشخصيات ساكنة."],
					[
						"الضغط (Press)",
						"--ts-duration-press (١٠٠ مللي ثانية)",
						"تتقلّص أزرار الإجراءات إلى ٠٫٩٧ بمنحنى --ts-ease-pop عند الضغط.",
					],
					[
						"الدخول والخروج",
						"--ts-duration-enter (٢٤٠ مللي ثانية)",
						"تظهر اللوحة السفلية وقائمة @mention بمنحنى --ts-ease-enter.",
					],
				],
				motionNote:
					"عند تفعيل prefers-reduced-motion: reduce تتوقف حركة الشخصيات ونمو الأشرطة وتُستبدل الانتقالات بتلاشي.",
			},
		},
	},
	"app-shell": {
		file: "AppShell.tsx",
		group: "workspace",
		highlightComponents: ["Sidebar", "PageHeader", "ChatLauncher"],
		components: [
			{
				name: "Sidebar",
				role: {
					en: "Workspace navigation, squad list and signed-in account footer.",
					ar: "التنقل في مساحة العمل وقائمة الفريق وتذييل الحساب المسجّل.",
				},
			},
			{
				name: "PageHeader",
				role: {
					en: "Top heading and subtitle at the top of the content area.",
					ar: "العنوان الرئيسي والوصف أعلى منطقة المحتوى.",
				},
			},
			{
				name: "Card",
				role: {
					en: "Raised content surface on the workspace ground.",
					ar: "بطاقة محتوى مرتفعة فوق أرضية مساحة العمل.",
				},
			},
			{
				name: "ChatLauncher",
				role: {
					en: "Floating Ask Petra trigger anchored at the inline end of the content area.",
					ar: "زر عائم لفتح محادثة بترا مثبت عند نهاية منطقة المحتوى.",
				},
			},
		],
		en: {
			title: "App shell",
			description: "Lay out a workspace with side navigation and a content area on the canvas ground.",
			docs: {
				whenToUse: [
					"Starting any signed-in tensquads workspace screen that needs persistent navigation and squad status.",
					"Wrapping Dashboard, List, Settings, or a custom detail page in one shared frame.",
				],
				whenNotToUse: [
					{
						text: "For a full-bleed workflow editor canvas, use the Nodes builder layout instead.",
						alternative: "Nodes",
					},
					{
						text: "For a public documentation or marketing page, use the site layout instead.",
						alternative: "Site shell",
					},
				],
				layoutRows: [
					[
						"Desktop (>= 960 px)",
						"Sidebar sits beside the canvas content area with a subtle end divider and ChatLauncher at the inline end.",
					],
					[
						"Phone (< 960 px)",
						"Sidebar collapses into a top bar with a bottom divider and drawer button; content spans full width.",
					],
					["Right to left (ar)", "Sidebar, divider edge and ChatLauncher placement mirror via logical CSS."],
				],
				motionRows: [
					["Press", "--ts-duration-press (100ms)", "Navigation items and ChatLauncher scale softly on press."],
					[
						"Enter and exit",
						"--ts-duration-enter (240ms)",
						"Mobile navigation sheet slides in from inline-start.",
					],
				],
				motionNote: "Under prefers-reduced-motion: reduce, the mobile sheet fades in without sliding.",
			},
		},
		ar: {
			title: "هيكل التطبيق",
			description: "أنشئ مساحة عمل بقائمة جانبية ومنطقة محتوى على أرضية الصفحة.",
			docs: {
				whenToUse: [
					"عند بدء أي شاشة مساحة عمل مسجّلة تحتاج إلى تنقّل ثابت وحالة الفريق.",
					"لتغليف لوحة المؤشرات أو القوائم أو الإعدادات أو صفحة تفاصيل داخل إطار موحّد.",
				],
				whenNotToUse: [
					{
						text: "لمحرر سير العمل بملء الشاشة، استخدم تخطيط منشئ العقد بدلًا منه.",
						alternative: "العقد",
					},
					{
						text: "لصفحات التوثيق العامة، استخدم هيكل الموقع بدلًا منه.",
						alternative: "هيكل الموقع",
					},
				],
				layoutRows: [
					[
						"سطح المكتب (>= ٩٦٠ بكسل)",
						"تظهر القائمة الجانبية بجانب منطقة المحتوى مع فاصل خفيف وزر بترا العائم في الطرف النهائي.",
					],
					[
						"الهاتف (< ٩٦٠ بكسل)",
						"تنطوي القائمة الجانبية إلى شريط علوي مع فاصل سفلي وزر قائمة وتمتد المنطقة بعرض الشاشة.",
					],
					["من اليمين إلى اليسار (ar)", "تنعكس القائمة الجانبية وحافة الفاصل وموضع ChatLauncher تلقائيًا."],
				],
				motionRows: [
					[
						"الضغط (Press)",
						"--ts-duration-press (١٠٠ مللي ثانية)",
						"تتجاوب عناصر التنقل وزر المحادثة بتقليص خفيف عند الضغط.",
					],
					["الدخول والخروج", "--ts-duration-enter (٢٤٠ مللي ثانية)", "تنسدل قائمة الجوال من بداية السطر."],
				],
				motionNote: "عند تفعيل prefers-reduced-motion: reduce تظهر قائمة الجوال بتلاشي دون انزلاق.",
			},
		},
	},
	dashboard: {
		file: "Dashboard.tsx",
		group: "data",
		highlightComponents: ["StatTile", "BarChart", "Bars", "DataTable"],
		components: [
			{
				name: "PageHeader",
				role: {
					en: "Overview title, subtitle and Sample data badge.",
					ar: "عنوان النظرة العامة والوصف وشارة البيانات التجريبية.",
				},
			},
			{
				name: "Badge",
				role: {
					en: "Marks sample figures clearly in the header.",
					ar: "توضّح أن الأرقام المعروضة تجريبية في الترويسة.",
				},
			},
			{
				name: "StatTile",
				role: {
					en: "Six headline metrics with comparison deltas and trend sparklines.",
					ar: "ست بطاقات مؤشرات رئيسية مع نسب التغيير وخطوط الاتجاه.",
				},
			},
			{
				name: "Card",
				role: {
					en: "Frames the revenue chart, squad breakdown and recent activity table.",
					ar: "تؤطّر مخطط الإيرادات وتوزيع العمل وجدول الأنشطة الأخيرة.",
				},
			},
			{
				name: "BarChart",
				role: {
					en: "14-day daily revenue trend.",
					ar: "اتجاه الإيرادات اليومية لآخر ١٤ يومًا.",
				},
			},
			{
				name: "Bars",
				role: {
					en: "Ranked horizontal bars of tasks completed by squad.",
					ar: "أشرطة أفقية مرتّبة للمهام المنجزة حسب كل فريق.",
				},
			},
			{
				name: "DataTable",
				role: {
					en: "Recent squad activity with status cells.",
					ar: "جدول أحدث أنشطة الفريق مع خلايا الحالة.",
				},
			},
			{
				name: "EmptyState",
				role: {
					en: "Quiet placeholder when no recent tasks exist.",
					ar: "حالة فارغة هادئة عند عدم وجود مهام حديثة.",
				},
			},
		],
		en: {
			title: "Dashboard",
			description: "Show headline metrics, a trend, a breakdown and recent activity.",
			docs: {
				whenToUse: [
					"Summarizing store health at a glance with headline KPIs, a time-series trend and a squad breakdown.",
					"Pairing high-level metrics with a short recent activity table.",
				],
				whenNotToUse: [
					{
						text: "For searching, filtering and inspecting individual records, use List and detail instead.",
						alternative: "List and detail",
					},
					{
						text: "For live squad collaboration and running jobs, use Team board instead.",
						alternative: "Team board",
					},
				],
				layoutRows: [
					[
						"Desktop (>= 960 px)",
						"3-column stat grid above a 3:2 chart and breakdown row, followed by full-width activity.",
					],
					[
						"Phone (< 960 px)",
						"Stat tiles stack cleanly and charts switch to single-column cards with no overflow.",
					],
					["Right to left (ar)", "Stat alignment, horizontal bars and table columns mirror automatically."],
				],
				motionRows: [
					["Reveal once", "--ts-duration-enter (240ms)", "BarChart and Bars animate into view once when entered."],
				],
				motionNote: "Under prefers-reduced-motion: reduce, charts render at their final values immediately.",
			},
		},
		ar: {
			title: "لوحة المؤشرات",
			description: "اعرض المؤشرات الرئيسية والاتجاهات وتوزيع العمل وآخر الأنشطة.",
			docs: {
				whenToUse: [
					"لتلخيص أداء المتجر بنظرة سريعة عبر المؤشرات الرئيسية ومخطط الاتجاه وتوزيع المهام.",
					"لربط المؤشرات العامة بجدول مختصر لأحدث الأنشطة.",
				],
				whenNotToUse: [
					{
						text: "للبحث والتصفية ومعاينة تفاصيل كل سجل، استخدم القائمة والتفاصيل بدلًا منها.",
						alternative: "القائمة والتفاصيل",
					},
					{
						text: "للتعاون الحي مع الفريق ومتابعة المهام الجارية، استخدم لوحة الفريق بدلًا منها.",
						alternative: "لوحة الفريق",
					},
				],
				layoutRows: [
					["سطح المكتب (>= ٩٦٠ بكسل)", "شبكة مؤشرات من ٣ أعمدة فوق صف ٣:٢ للمخطط والتوزيع ثم جدول النشاط."],
					["الهاتف (< ٩٦٠ بكسل)", "تتراص البطاقات في عمود واحد دون أي تمرير أفقي."],
					["من اليمين إلى اليسار (ar)", "تنعكس محاذاة الأرقام والأشرطة الأفقية وأعمدة الجدول تلقائيًا."],
				],
				motionRows: [
					[
						"الظهور مرة واحدة",
						"--ts-duration-enter (٢٤٠ مللي ثانية)",
						"تظهر أشرطة BarChart وBars مرة واحدة عند دخولها الشاشة.",
					],
				],
				motionNote: "عند تفعيل prefers-reduced-motion: reduce تظهر المخططات بقيمها النهائية مباشرة.",
			},
		},
	},
	list: {
		file: "List.tsx",
		group: "data",
		highlightComponents: ["DataTable", "Card", "Input"],
		components: [
			{
				name: "Sidebar",
				role: {
					en: "Workspace navigation frame via AppShell.",
					ar: "إطار التنقل في مساحة العمل عبر AppShell.",
				},
			},
			{
				name: "PageHeader",
				role: {
					en: "Accounts heading and short subtitle.",
					ar: "عنوان الحسابات والوصف المختصر.",
				},
			},
			{
				name: "Card",
				role: {
					en: "Flush table card with search and filter controls in its header.",
					ar: "بطاقة جدول بحواف ممتدة تضم البحث والتصفية في ترويستها.",
				},
			},
			{
				name: "Input",
				role: {
					en: "Search box to filter companies by name or domain.",
					ar: "حقل بحث لتصفية الشركات حسب الاسم أو النطاق.",
				},
			},
			{
				name: "Button",
				role: {
					en: "Active-only toggle and Clear filters recovery action.",
					ar: "زر تصفية النشطة فقط وزر مسح عوامل التصفية.",
				},
			},
			{
				name: "DataTable",
				role: {
					en: "Tabular list with EntityCell and StatusCell.",
					ar: "جدول سجلات مع EntityCell وStatusCell.",
				},
			},
			{
				name: "EmptyState",
				role: {
					en: "Distinct states for no records yet and no search matches.",
					ar: "حالتان واضحتان لعدم وجود سجلات أو عدم تطابق البحث.",
				},
			},
		],
		en: {
			title: "List and table",
			description: "Make a set of records searchable and show an empty state when needed.",
			docs: {
				whenToUse: [
					"Displaying a searchable directory of accounts, stores, or items that do not need a side detail pane.",
					"Providing clear empty-state recovery when combined filters return zero rows.",
				],
				whenNotToUse: [
					{
						text: "When users inspect and act on a selected row beside the table, use List and detail instead.",
						alternative: "List and detail",
					},
				],
				layoutRows: [
					["Desktop (>= 960 px)", "Card header keeps search and filter inline beside the table title."],
					[
						"Phone (< 960 px)",
						"Toolbar controls wrap neatly and DataTable scrolls only inside its own container if needed.",
					],
					["Right to left (ar)", "Table alignment, search input and numeric columns mirror automatically."],
				],
				motionRows: [
					[
						"Press",
						"--ts-duration-press (100ms)",
						"Filter toggle and Clear filters button use the standard press scale.",
					],
				],
				motionNote:
					"Under prefers-reduced-motion: reduce, press scale is disabled while focus and hover remain clear.",
			},
		},
		ar: {
			title: "القائمة والجدول",
			description: "أتح البحث في السجلات واعرض حالة فارغة عند الحاجة.",
			docs: {
				whenToUse: [
					"لعرض دليل قابل للبحث للحسابات أو المتاجر لا يحتاج إلى لوحة تفاصيل جانبية.",
					"لتوفير حالة فارغة واضحة مع زر استعادة عند عدم تطابق البحث.",
				],
				whenNotToUse: [
					{
						text: "عند الحاجة لمعاينة الصف المحدد واتخاذ إجراءات عليه بجانب الجدول، استخدم القائمة والتفاصيل بدلًا منه.",
						alternative: "القائمة والتفاصيل",
					},
				],
				layoutRows: [
					["سطح المكتب (>= ٩٦٠ بكسل)", "تبقى أدوات البحث والتصفية على سطر واحد مع عنوان البطاقة."],
					["الهاتف (< ٩٦٠ بكسل)", "تلتف أدوات التصفية بسلاسة دون تمرير أفقي للصفحة."],
					["من اليمين إلى اليسار (ar)", "تنعكس محاذاة الجدول وحقل البحث والأعمدة الرقمية تلقائيًا."],
				],
				motionRows: [
					[
						"الضغط (Press)",
						"--ts-duration-press (١٠٠ مللي ثانية)",
						"يستخدم زر التصفية وزر المسح تقليص الضغط القياسي.",
					],
				],
				motionNote: "عند تفعيل prefers-reduced-motion: reduce يتعطّل التقليص مع بقاء إشارات التركيز والتمرير.",
			},
		},
	},
	"list-detail": {
		file: "ListDetail.tsx",
		group: "data",
		highlightComponents: ["DataTable", "DateRangePicker", "Dialog"],
		components: [
			{
				name: "Sidebar",
				role: {
					en: "Workspace navigation frame via AppShell.",
					ar: "إطار التنقل في مساحة العمل عبر AppShell.",
				},
			},
			{
				name: "PageHeader",
				role: {
					en: "Orders title, subtitle and CSV Export action.",
					ar: "عنوان الطلبات والوصف وزر التصدير بصيغة CSV.",
				},
			},
			{
				name: "Card",
				role: {
					en: "Containers for the orders table and sticky detail summary.",
					ar: "حاويات لجدول الطلبات ولوحة التفاصيل المثبّتة.",
				},
			},
			{
				name: "Input",
				role: {
					en: "Order number and customer search field.",
					ar: "حقل البحث برقم الطلب أو اسم العميل.",
				},
			},
			{
				name: "Menu",
				role: {
					en: "Status filter dropdown using MenuRadioGroup.",
					ar: "قائمة تصفية الحالة باستخدام MenuRadioGroup.",
				},
			},
			{
				name: "DateRangePicker",
				role: {
					en: "Filters orders by Gregorian date range with presets.",
					ar: "تصفية الطلبات حسب نطاق التاريخ الميلادي مع خيارات سريعة.",
				},
			},
			{
				name: "DataTable",
				role: {
					en: "Keyboard-selectable orders table with arrow-key navigation.",
					ar: "جدول طلبات قابل للتحديد والتنقل بلوحة المفاتيح.",
				},
			},
			{
				name: "Dialog",
				role: {
					en: "Bottom-sheet order detail drawer on viewports below 1024 px.",
					ar: "لوحة تفاصيل سفلية للطلب على الشاشات الأصغر من ١٠٢٤ بكسل.",
				},
			},
			{
				name: "Button",
				role: {
					en: "Pagination, Export, Contact and agent-confirmed Refund actions.",
					ar: "أزرار التنقل بين الصفحات والتصدير والتواصل والاسترداد.",
				},
			},
			{
				name: "Squadmate",
				role: {
					en: "Shows the assigned squadmate handling the selected order.",
					ar: "يعرض عضو الفريق المسؤول عن معالجة الطلب المحدد.",
				},
			},
			{
				name: "EmptyState",
				role: {
					en: "One-click Clear filters state when no orders match.",
					ar: "حالة فارغة مع مسح التصفية بنقرة واحدة عند عدم وجود نتائج.",
				},
			},
		],
		en: {
			title: "List and detail",
			description: "Filter a table and show the selected order’s details.",
			docs: {
				whenToUse: [
					"Reviewing operational queues like orders, refunds, or tickets where users inspect details beside the list.",
					"Combining search, status menu, date range filtering and keyboard row selection.",
				],
				whenNotToUse: [
					{
						text: "For a simple searchable directory without a detail panel, use List and table instead.",
						alternative: "List and table",
					},
				],
				layoutRows: [
					[
						"Desktop (>= 1024 px)",
						"Table and sticky detail panel sit side by side; Escape closes the panel and restores row focus.",
					],
					[
						"Phone (< 1024 px)",
						"Selecting a row opens a bottom-sheet Dialog; Escape dismisses it and returns focus to the row.",
					],
					[
						"Right to left (ar)",
						"List and detail columns, pagination chevrons and currency formatting mirror automatically.",
					],
				],
				motionRows: [
					[
						"Enter and exit",
						"--ts-duration-enter (240ms)",
						"Status Menu, DateRangePicker popup and mobile bottom sheet animate cleanly.",
					],
					[
						"Press",
						"--ts-duration-press (100ms)",
						"Filter and order action buttons use the standard press recipe.",
					],
				],
				motionNote:
					"Under prefers-reduced-motion: reduce, popups and the mobile bottom sheet cross-fade without translation.",
			},
		},
		ar: {
			title: "القائمة والتفاصيل",
			description: "صفِّ الطلبات واعرض تفاصيل الطلب المحدد.",
			docs: {
				whenToUse: [
					"لمراجعة قوائم التشغيل مثل الطلبات أو الاستردادات حيث يعاين المستخدم التفاصيل بجانب الجدول.",
					"للجمع بين البحث وقائمة الحالة ونطاق التاريخ والتحديد بلوحة المفاتيح.",
				],
				whenNotToUse: [
					{
						text: "لدليل بسيط قابل للبحث دون لوحة تفاصيل، استخدم القائمة والجدول بدلًا منه.",
						alternative: "القائمة والجدول",
					},
				],
				layoutRows: [
					[
						"سطح المكتب (>= ١٠٢٤ بكسل)",
						"يتجاور الجدول ولوحة التفاصيل المثبّتة؛ زر Escape يغلق اللوحة ويعيد التركيز للصف.",
					],
					["الهاتف (< ١٠٢٤ بكسل)", "يفتح تحديد الصف لوحة سفلية ويعيد Escape التركيز إلى الصف."],
					["من اليمين إلى اليسار (ar)", "تنعكس الأعمدة وأسهم الترقيم وتنسيق العملة تلقائيًا."],
				],
				motionRows: [
					[
						"الدخول والخروج",
						"--ts-duration-enter (٢٤٠ مللي ثانية)",
						"تظهر قائمة الحالة ومنتقي التاريخ واللوحة السفلية بسلاسة.",
					],
					[
						"الضغط (Press)",
						"--ts-duration-press (١٠٠ مللي ثانية)",
						"تستخدم أزرار التصفية وإجراءات الطلب وصفة الضغط القياسية.",
					],
				],
				motionNote:
					"عند تفعيل prefers-reduced-motion: reduce تتلاشى النوافذ المنبثقة واللوحة السفلية دون حركة انتقال.",
			},
		},
	},
	products: {
		file: "Products.tsx",
		group: "data",
		highlightComponents: ["RecordTable", "Squadmate", "Card"],
		components: [
			{
				name: "Sidebar",
				role: {
					en: "Workspace navigation and squad list via AppShell.",
					ar: "تنقّل مساحة العمل وقائمة الفريق عبر AppShell.",
				},
			},
			{
				name: "PageHeader",
				role: {
					en: "Products heading, subtitle, Demo data badge and Add product primary action.",
					ar: "عنوان المنتجات والوصف وشارة البيانات التجريبية وزر إضافة منتج الرئيسي.",
				},
			},
			{
				name: "Card",
				role: {
					en: "Raised catalog card with one rounded search-and-filter bar holding the view picker, search input, Filter and Columns.",
					ar: "بطاقة الكتالوج المرتفعة بشريط بحث وتصفية موحّد يضم منتقي العرض والبحث والتصفية والأعمدة.",
				},
			},
			{
				name: "Input",
				role: {
					en: "Search box to filter products by name, SKU or description.",
					ar: "حقل بحث لتصفية المنتجات حسب الاسم أو الرمز أو الوصف.",
				},
			},
			{
				name: "RecordTable",
				role: {
					en: "Calm-look editable grid with comfortable density, thumbnails, hidden SKU column, currency in header, status badges, opt-in totals and an agent column.",
					ar: "جدول قابل للتعديل بمظهر هادئ وكثافة مريحة وصور مصغّرة وعمود رمز مخفي افتراضيًا والعملة في الترويسة وشارات الحالة وإجماليات اختيارية وعمود الوكيل.",
				},
			},
			{
				name: "Squadmate",
				role: {
					en: "Alexandria avatar in the agent column header and selection bar action.",
					ar: "شخصية الإسكندرية في ترويسة عمود الوكيل وزر شريط التحديد.",
				},
			},
			{
				name: "Button",
				role: {
					en: "Add product, selection bar bulk actions and empty-state recovery.",
					ar: "زر إضافة منتج وإجراءات شريط التحديد واستعادة الحالة الفارغة.",
				},
			},
			{
				name: "Badge",
				role: {
					en: "Demo data indicator and Status column tags.",
					ar: "مؤشر البيانات التجريبية وشارات عمود الحالة.",
				},
			},
			{
				name: "EmptyState",
				role: {
					en: "Clear filters state when search or filters return zero products.",
					ar: "حالة فارغة مع مسح التصفيات عند عدم تطابق أي منتج.",
				},
			},
		],
		en: {
			title: "Products",
			description: "Edit prices, stock and squadmate-written descriptions in one virtualized record grid.",
			docs: {
				whenToUse: [
					"Managing a catalog where store owners edit prices, stock, tags and booleans directly in the grid.",
					"Reviewing and running a squadmate agent column with coverage, cell states and Retry controls.",
				],
				whenNotToUse: [
					{
						text: "For a simple read-only list without inline editing or multi-row selection, use List and table instead.",
						alternative: "List and table",
					},
					{
						text: "For inspecting one record in a sticky side panel beside the list, use List and detail instead.",
						alternative: "List and detail",
					},
				],
				layoutRows: [
					[
						"Desktop (>= 960 px)",
						"Add product sits in the PageHeader; the Card head holds one search-and-filter bar (view picker, search, Filter, Columns) above the pinned grid.",
					],
					[
						"Phone (< 960 px)",
						"The shell uses a top bar. The search-and-filter bar stays on one row between 640 and 960 px; below 640 px, search spans its own top row above the view picker, Filter and Columns. The grid scrolls horizontally inside the card with zero page overflow.",
					],
					[
						"Right to left (ar)",
						"Pinned columns, arrow keys, currency formatting (SAR with Arabic-Indic digits) and agent states mirror automatically.",
					],
				],
				motionRows: [
					[
						"Drawn marks",
						"--ts-duration-enter (240ms)",
						"Saved cell check marks draw in and fade out after an inline commit.",
					],
					[
						"Enter and exit",
						"--ts-duration-enter (240ms)",
						"Selection bar, column menu, filter popover and columns panel enter and exit smoothly.",
					],
					[
						"Reorder",
						"--ts-duration-enter (240ms)",
						"Reordered columns glide to their new position along the inline axis.",
					],
				],
				motionNote:
					"Under prefers-reduced-motion: reduce, the scripted agent run resolves directly to its end states without skeleton shimmer.",
			},
		},
		ar: {
			title: "المنتجات",
			description: "عدّل الأسعار والمخزون وأوصاف الوكيل في جدول سجلات واحد قابل للتعديل.",
			docs: {
				whenToUse: [
					"لإدارة كتالوج يحتاج فيه المالك لتعديل الأسعار والمخزون والحالات مباشرة داخل الجدول.",
					"لمراجعة وتشغيل عمود وكيل مع نسبة التغطية وحالات الخلايا وإعادة المحاولة.",
				],
				whenNotToUse: [
					{
						text: "لقائمة قراءة فقط دون تعديل مضمّن أو تحديد متعدد، استخدم القائمة والجدول بدلًا منه.",
						alternative: "القائمة والجدول",
					},
					{
						text: "لمعاينة سجل واحد في لوحة تفاصيل جانبية، استخدم القائمة والتفاصيل بدلًا منه.",
						alternative: "القائمة والتفاصيل",
					},
				],
				layoutRows: [
					[
						"سطح المكتب (>= ٩٦٠ بكسل)",
						"يستقر زر إضافة منتج في ترويسة الصفحة، ويضم رأس البطاقة شريط بحث وتصفية موحّد (منتقي العرض والبحث والتصفية والأعمدة) فوق الجدول المثبّت.",
					],
					[
						"الهاتف (< ٩٦٠ بكسل)",
						"يستخدم هيكل التطبيق شريطًا علويًا. يبقى شريط البحث والتصفية في صف واحد بين ٦٤٠ و٩٦٠ بكسل؛ وعند عرض أقل من ٦٤٠ بكسل، يمتد البحث في صف علوي مستقل فوق منتقي العرض والتصفية والأعمدة. يتحرّك الجدول أفقيًا داخل البطاقة دون تمرير أفقي للصفحة.",
					],
					[
						"من اليمين إلى اليسار (ar)",
						"تنعكس الأعمدة المثبّتة وأسهم لوحة المفاتيح وتنسيق الريال السعودي بالأرقام العربية تلقائيًا.",
					],
				],
				motionRows: [
					[
						"العلامات المرسومة",
						"--ts-duration-enter (٢٤٠ مللي ثانية)",
						"تُرسم علامة الحفظ بعد تعديل الخلية ثم تتلاشى.",
					],
					[
						"الدخول والخروج",
						"--ts-duration-enter (٢٤٠ مللي ثانية)",
						"يدخل شريط التحديد والقوائم المنبثقة بسلاسة ويخرج بتلاشي.",
					],
					[
						"إعادة الترتيب",
						"--ts-duration-enter (٢٤٠ مللي ثانية)",
						"تنزلق الأعمدة المعاد ترتيبها إلى موضعها الجديد.",
					],
				],
				motionNote:
					"عند تفعيل prefers-reduced-motion: reduce يعرض تشغيل الوكيل التجريبي النتائج النهائية مباشرة دون وميض.",
			},
		},
	},
	settings: {
		file: "Settings.tsx",
		group: "workspace",
		highlightComponents: ["Form", "Field", "Switch"],
		components: [
			{
				name: "PageHeader",
				role: {
					en: "Rules title and workspace policy description.",
					ar: "عنوان القواعد ووصف سياسات مساحة العمل.",
				},
			},
			{
				name: "Card",
				role: {
					en: "Groups existing rules, the New rule form and workspace limits.",
					ar: "تنظّم القواعد الحالية ونموذج إضافة قاعدة وحدود مساحة العمل.",
				},
			},
			{
				name: "Switch",
				role: {
					en: "Enables or pauses each rule in place.",
					ar: "لتفعيل أو إيقاف كل قاعدة مباشرة.",
				},
			},
			{
				name: "Form",
				role: {
					en: "Accessible form container for creating a new rule.",
					ar: "حاوية نموذج مهيأة لإضافة قاعدة جديدة.",
				},
			},
			{
				name: "Field",
				role: {
					en: "Labeled input wrapper for the rule name.",
					ar: "غلاف مسمى لحقل اسم القاعدة.",
				},
			},
			{
				name: "Input",
				role: {
					en: "Single-line text entry for the rule title.",
					ar: "حقل نصي من سطر واحد لعنوان القاعدة.",
				},
			},
			{
				name: "SegmentedControl",
				role: {
					en: "Chooses between Ask me first and Within limit approval modes.",
					ar: "لاختيار وضع الموافقة بين اسألني أولًا وضمن الحد.",
				},
			},
			{
				name: "Button",
				role: {
					en: "Submits the new rule form.",
					ar: "يحفظ القاعدة الجديدة.",
				},
			},
			{
				name: "Badge",
				role: {
					en: "Confirms when a rule has been saved.",
					ar: "تؤكّد حفظ القاعدة بنجاح.",
				},
			},
			{
				name: "EmptyState",
				role: {
					en: "Guides the user when no rules are configured yet.",
					ar: "يرشد المستخدم عند عدم وجود قواعد مضافة بعد.",
				},
			},
		],
		en: {
			title: "Settings",
			description: "Show existing rules, a form to add a rule and workspace limits.",
			docs: {
				whenToUse: [
					"Managing workspace rules, approval thresholds and toggleable automation policies.",
					"Combining a live list of toggles with a creation form and read-only limits summary.",
				],
				whenNotToUse: [
					{
						text: "For browsing large searchable tables of records, use List and table instead.",
						alternative: "List and table",
					},
				],
				layoutRows: [
					["Desktop (>= 960 px)", "Rulebook card above a two-column form and operating limits row."],
					["Phone (< 960 px)", "All cards stack into one column with full-width controls."],
					["Right to left (ar)", "Rule rows, switches, segmented controls and labels mirror automatically."],
				],
				motionRows: [
					[
						"Sliding indicator",
						"--ts-duration-basic",
						"SegmentedControl indicator glides between approval modes.",
					],
					[
						"Press",
						"--ts-duration-press (100ms)",
						"Switch thumbs and Save rule button respond with tactile feedback.",
					],
				],
				motionNote: "Under prefers-reduced-motion: reduce, the indicator snaps cleanly and switches cross-fade.",
			},
		},
		ar: {
			title: "الإعدادات",
			description: "اعرض القواعد الحالية ونموذج إضافة قاعدة وحدود مساحة العمل.",
			docs: {
				whenToUse: [
					"لإدارة قواعد مساحة العمل وحدود الموافقة وسياسات الأتمتة القابلة للتفعيل.",
					"للجمع بين قائمة مفاتيح تشغيل ونموذج إضافة وملخص للحدود التشغيلية.",
				],
				whenNotToUse: [
					{
						text: "لتصفح جداول كبيرة قابلة للبحث، استخدم القائمة والجدول بدلًا منها.",
						alternative: "القائمة والجدول",
					},
				],
				layoutRows: [
					["سطح المكتب (>= ٩٦٠ بكسل)", "بطاقة القواعد فوق صف من عمودين للنموذج والحدود التشغيلية."],
					["الهاتف (< ٩٦٠ بكسل)", "تتراص البطاقات في عمود واحد مع عناصر تحكم بعرض كامل."],
					["من اليمين إلى اليسار (ar)", "تنعكس صفوف القواعد والمفاتيح وأدوات الاختيار تلقائيًا."],
				],
				motionRows: [
					["المؤشر المنزلق", "--ts-duration-basic", "ينزلق مؤشر SegmentedControl بين خيارات الموافقة."],
					["الضغط (Press)", "--ts-duration-press (١٠٠ مللي ثانية)", "تستجيب المفاتيح وزر الحفظ بحركة ضغط خفيفة."],
				],
				motionNote: "عند تفعيل prefers-reduced-motion: reduce ينتقل المؤشر فورًا دون انزلاق.",
			},
		},
	},
	chat: {
		file: "ChatPage.tsx",
		group: "conversation",
		highlightComponents: ["Chat", "ChatReply", "Squadmate"],
		components: [
			{
				name: "Chat",
				role: {
					en: "Full conversation container with log, messages, steps and composer.",
					ar: "حاوية المحادثة الكاملة مع السجل والرسائل والخطوات ومربع الكتابة.",
				},
			},
			{
				name: "ChatReply",
				role: {
					en: "Renders Markdown text alongside fenced inline OpenUI forms.",
					ar: "يعرض نص Markdown مع نماذج OpenUI المضمنة بالترتيب.",
				},
			},
			{
				name: "Squadmate",
				role: {
					en: "Displays Petra in the header and squadmates in the hand-off panel.",
					ar: "يعرض بترا في الترويسة وأعضاء الفريق في لوحة الإحالات.",
				},
			},
			{
				name: "Card",
				role: {
					en: "Side panel listing squad hand-offs and follow-up suggestions.",
					ar: "اللوحة الجانبية التي تعرض المهام المحالة والاقتراحات.",
				},
			},
			{
				name: "Button",
				role: {
					en: "Replay conversation, suggestion pills and inline form submission.",
					ar: "زر إعادة التشغيل واقتراحات البدء وإرسال النموذج المضمن.",
				},
			},
		],
		en: {
			title: "Chat",
			description: "Show a conversation with Petra, an inline form and squad hand-offs.",
			docs: {
				whenToUse: [
					"Building a 1-on-1 assistant workspace with Petra, inline OpenUI action forms and squad hand-offs.",
					"Demonstrating D22 mixed Markdown + OpenUI replies and D23 action turns that lock after submit.",
				],
				whenNotToUse: [
					{
						text: "For multi-person threads with live presence and RunWaterfall jobs, use Team board instead.",
						alternative: "Team board",
					},
				],
				layoutRows: [
					["Desktop (>= 960 px)", "Main chat stream sits beside the squad hand-offs card."],
					["Phone (< 960 px)", "Chat stream appears first with hand-offs stacked cleanly below."],
					["Right to left (ar)", "Message alignment, send arrow and side panel mirror automatically."],
				],
				motionRows: [
					[
						"Press",
						"--ts-duration-press (100ms)",
						"Replay, suggestion buttons and send button respond with press scale.",
					],
					[
						"Enter and exit",
						"--ts-duration-enter (240ms)",
						"New action turns and replies appear smoothly in the log.",
					],
				],
				motionNote: "Under prefers-reduced-motion: reduce, message entries fade in without vertical shift.",
			},
		},
		ar: {
			title: "المحادثة",
			description: "اعرض محادثة مع بترا ونموذجًا ضمن الرد والمهام المحالة إلى الفريق.",
			docs: {
				whenToUse: [
					"لبناء محادثة فردية مع بترا تضم نماذج OpenUI مضمنة ومهام محالة إلى الفريق.",
					"لعرض ردود Markdown الممزوجة مع OpenUI وإجراءات الدورات التي تُقفل بعد الإرسال.",
				],
				whenNotToUse: [
					{
						text: "لمحادثات جماعية تضم الحضور الحي ومسار RunWaterfall، استخدم لوحة الفريق بدلًا منها.",
						alternative: "لوحة الفريق",
					},
				],
				layoutRows: [
					["سطح المكتب (>= ٩٦٠ بكسل)", "تجاور المحادثة الرئيسية بطاقة المهام المحالة للفريق."],
					["الهاتف (< ٩٦٠ بكسل)", "تظهر المحادثة أولًا وتليها بطاقة المهام المحالة."],
					["من اليمين إلى اليسار (ar)", "تنعكس محاذاة الرسائل وسهم الإرسال واللوحة الجانبية تلقائيًا."],
				],
				motionRows: [
					[
						"الضغط (Press)",
						"--ts-duration-press (١٠٠ مللي ثانية)",
						"تستجيب أزرار الإعادة والاقتراحات والإرسال بتقليص خفيف.",
					],
					[
						"الدخول والخروج",
						"--ts-duration-enter (٢٤٠ مللي ثانية)",
						"تظهر الرسائل والردود الجديدة بسلاسة في السجل.",
					],
				],
				motionNote: "عند تفعيل prefers-reduced-motion: reduce تظهر الرسائل بتلاشي دون إزاحة عمودية.",
			},
		},
	},
	"live-chat": {
		file: "LiveChat.tsx",
		group: "conversation",
		highlightComponents: ["ChatReply", "ApprovalCard", "BarChart"],
		components: [
			{ name: "Chat", role: { en: "The log, the messages and the composer.", ar: "السجل والرسائل ومربع الكتابة." } },
			{ name: "ChatReply", role: { en: "Draws the text and the UI of each reply.", ar: "يرسم نص كل رد وواجهته." } },
			{ name: "Suggestions", role: { en: "The first questions.", ar: "الأسئلة الأولى." } },
			{ name: "ThemeToggle", role: { en: "Light and dark.", ar: "الفاتح والداكن." } },
			{ name: "Button", role: { en: "Changes the language.", ar: "يغيّر اللغة." } },
			{
				name: "StatTile",
				role: { en: "Headline numbers in a sales reply.", ar: "الأرقام الرئيسية في رد المبيعات." },
			},
			{ name: "BarChart", role: { en: "Sales by day in a reply.", ar: "المبيعات اليومية في الرد." } },
			{ name: "DataTable", role: { en: "Waiting orders in a reply.", ar: "الطلبات المنتظرة في الرد." } },
			{ name: "ApprovalCard", role: { en: "A refund that the owner decides.", ar: "استرداد يقرره المالك." } },
			{
				name: "Form",
				role: { en: "Questions that the reader answers in the chat.", ar: "أسئلة يجيب عنها القارئ في المحادثة." },
			},
		],
		en: {
			title: "Live chat",
			description: "A full-height chat that draws charts, tables, approvals and forms, with its server route.",
			docs: {
				whenToUse: [
					"Adding a working chat that draws UI to an app, before and after you have a model key.",
					"Letting a model answer from your own data, with approvals and forms in the reply.",
				],
				whenNotToUse: [
					{
						text: "For a chat beside a squad hand-off panel with a scripted demo, use Chat instead.",
						alternative: "Chat",
					},
				],
				layoutRows: [
					["All widths", "The page takes the whole height; only the log scrolls, so the composer stays in view."],
					["Phone (< 640 px)", "The first questions wrap above the composer."],
					["Right to left (ar)", "Messages, composer and reply blocks mirror automatically."],
				],
				motionRows: [["Stream", "--ts-spring-gentle", "New blocks enter and the reply grows smoothly."]],
				motionNote: "Under prefers-reduced-motion: reduce, blocks fade in without movement.",
			},
		},
		ar: {
			title: "محادثة حية",
			description: "محادثة بكامل الارتفاع ترسم الرسوم والجداول والموافقات والنماذج، مع مسار الخادم.",
			docs: {
				whenToUse: [
					"لإضافة محادثة ترسم الواجهة إلى تطبيقك، قبل الحصول على مفتاح النموذج وبعده.",
					"ليجيب النموذج من بياناتك، مع موافقات ونماذج داخل الرد.",
				],
				whenNotToUse: [
					{
						text: "لمحادثة تجاور لوحة المهام المحالة مع عرض جاهز، استخدم قالب المحادثة.",
						alternative: "المحادثة",
					},
				],
				layoutRows: [
					["كل المقاسات", "تأخذ الصفحة كامل الارتفاع ويتمرر السجل وحده، فيبقى مربع الكتابة ظاهرًا."],
					["الهاتف (< ٦٤٠ بكسل)", "تلتف الأسئلة الأولى فوق مربع الكتابة."],
					["من اليمين إلى اليسار (ar)", "تنعكس الرسائل ومربع الكتابة وعناصر الرد تلقائيًا."],
				],
				motionRows: [["البث", "--ts-spring-gentle", "تدخل العناصر الجديدة ويكبر الرد بسلاسة."]],
				motionNote: "عند تفعيل prefers-reduced-motion: reduce تظهر العناصر بتلاشي دون حركة.",
			},
		},
	},
	onboarding: {
		file: "OnboardingDemo.tsx",
		group: "conversation",
		highlightComponents: ["BuildStatus", "AreaMap", "WebsiteBuildFrame"],
		components: [
			{
				name: "AreaMap",
				role: {
					en: "Real district streets with numbered competitor pins and a 2 km ring, synced with the competitor table and detail card.",
					ar: "شوارع الحي الحقيقية بدبابيس مرقمة للمنافسين ونطاق ٢ كم، متزامنة مع الجدول وبطاقة التفاصيل.",
				},
			},
			{
				name: "HoursGrid",
				role: {
					en: "Hourly opening coverage comparing nearby competitors and highlighting the uncovered gap.",
					ar: "جدول ساعات العمل بالساعة لمقارنة المنافسين وإبراز الفجوة غير المغطاة.",
				},
			},
			{
				name: "WebsiteBuildFrame",
				role: {
					en: "Assembles the one-page site section by section with research why notes, device and language switches.",
					ar: "يبني صفحة الموقع قسماً تلو الآخر مع ملاحظات البحث ومبدلات الجهاز واللغة.",
				},
			},
			{
				name: "BuildStatus",
				role: {
					en: "Read-only rail that shows the stage meter, the working squadmate, one work scene and the done and next stages.",
					ar: "لوحة للقراءة فقط تعرض مقياس المراحل وعضو الفريق العامل ومشهد العمل والمراحل المنجزة والتالية.",
				},
			},
			{
				name: "SearchActivity",
				role: {
					en: "Market scene in the rail: the query, the sources Machu reads and the findings, from the same events as the feed.",
					ar: "مشهد السوق في اللوحة: البحث والمصادر التي يقرؤها ماتشو والنتائج، من أحداث السجل نفسها.",
				},
			},
			{
				name: "SiteBuildMap",
				role: {
					en: "Website scene in the rail: a small map of the page that fills section by section with the preview.",
					ar: "مشهد الموقع في اللوحة: خريطة صغيرة للصفحة تمتلئ قسماً تلو الآخر مع المعاينة.",
				},
			},
			{
				name: "ActivityFeed",
				role: {
					en: "Host-driven live research feed with Machu, step states, rolling counts and a single polite status region.",
					ar: "سجل نشاط بحث مباشر يقوده القالب مع ماتشو وحالات الخطوات والعدادات ومنطقة إعلان واحدة.",
				},
			},
			{
				name: "Bars",
				role: {
					en: "Comparable SAR prices (with highlighted owner row and target price marker) and praise/complaint review themes.",
					ar: "مقارنة أسعار الأصناف بالريال (مع صف المالك المميز وعلامة السعر المستهدف) ومواضيع الإشادات والشكاوى.",
				},
			},
			{
				name: "ScatterPlot",
				role: {
					en: "Price-against-rating scatter plot with HTML axis titles, selectable competitor points and the owner's highlight spot.",
					ar: "مخطط السعر مقابل التقييم بعناوين محاور HTML ونقاط منافسين قابلة للتحديد وموقعك المستهدف.",
				},
			},
			{
				name: "InsightCard",
				role: {
					en: "Research gap cards attributed to Machu with Use this toggles that carry into WebsiteBuildFrame.",
					ar: "بطاقات الفجوات البحثية المنسوبة لماتشو مع أزرار الاعتماد التي تنتقل إلى إطار بناء الموقع.",
				},
			},
			{
				name: "StatTile",
				role: {
					en: "Headline market research figures and ticking live feed counts.",
					ar: "الأرقام الرئيسية لدراسة السوق وعدادات النشاط المباشر.",
				},
			},
			{
				name: "DataTable",
				role: {
					en: "Selectable competitor table synced with map pins and scatter plot dots.",
					ar: "جدول منافسين قابل للتحديد ومتزامن مع دبابيس الخريطة ونقاط التوزيع.",
				},
			},
			{
				name: "Squadmate",
				role: {
					en: "Portraits for Petra, Machu, Angkor, Alexandria, Pisa and Rio across every stage.",
					ar: "صور أعضاء الفريق بترا وماتشو وأنغكور والإسكندرية وبيزا وريو في كل مرحلة.",
				},
			},
			{
				name: "Popover",
				role: {
					en: "Petra's squad panel in the top bar showing running and scheduled tasks.",
					ar: "لوحة الفريق من بترا في الشريط العلوي لعرض المهام الجارية والمجدولة.",
				},
			},
			{
				name: "Drawer",
				role: {
					en: "Tap-only item customisation sheet inside the interactive menu kiosk.",
					ar: "لوحة تخصيص الأصناف باللمس داخل القائمة التفاعلية.",
				},
			},
			{
				name: "SegmentedControl",
				role: {
					en: "Price-level filters, menu categories and item customisation choices.",
					ar: "تصفية مستويات الأسعار وفئات القائمة وخيارات تخصيص الأصناف.",
				},
			},
			{
				name: "Switch",
				role: {
					en: "Open-now filter, scheduled squad task toggles and menu topping toggles.",
					ar: "مبدل مفتوح الآن والمهام المجدولة وإضافات القائمة.",
				},
			},
			{
				name: "Card",
				role: {
					en: "Raised surfaces for research panels, order summary, receipt and launch confirmation.",
					ar: "بطاقات مرتفعة للوحات البحث وملخص الطلب والإيصال وتأكيد الإطلاق.",
				},
			},
			{
				name: "Badge",
				role: {
					en: "Persistent Demo data label on every screen, status tones and applied insight tags.",
					ar: "شارة البيانات التجريبية الظاهرة في كل شاشة وشارات الحالة والميزات المعتمدة.",
				},
			},
			{
				name: "Button",
				role: {
					en: "Quick replies, stage actions, Use this insight toggles and checkout controls.",
					ar: "الردود السريعة وأزرار الانتقال واعتماد الفجوات وإتمام الطلب.",
				},
			},
			{
				name: "Input",
				role: {
					en: "Interview composer with touch-friendly 16 px text sizing.",
					ar: "حقل كتابة الرسائل في المقابلة بحجم نص ١٦ بكسل على شاشات اللمس.",
				},
			},
			{
				name: "Skeleton",
				role: {
					en: "Placeholder cards while Machu streams live market findings.",
					ar: "عناصر تحميل مؤقتة أثناء تدفق نتائج دراسة السوق من ماتشو.",
				},
			},
			{
				name: "EmptyState",
				role: {
					en: "Clear-filters recovery when combined research filters match zero competitors.",
					ar: "حالة فارغة مع زر مسح التصفية عند عدم تطابق أي منافس.",
				},
			},
		],
		en: {
			title: "Onboarding demo",
			description:
				"Guided five-stage squad onboarding: Petra's interview, Machu's market research, Angkor's website build and a menu kiosk with tap and simulated voice ordering.",
			docs: {
				whenToUse: [
					"Showing a complete multi-agent onboarding journey from initial business idea to market research, website assembly and checkout.",
					"Combining conversational intake with interactive maps, charts, gap cards and a kiosk that accepts taps and simulated voice orders.",
				],
				whenNotToUse: [
					{
						text: "For a single-stage 1-on-1 chat with inline OpenUI forms, use Chat instead.",
						alternative: "Chat",
					},
					{
						text: "For ongoing team collaboration over a live thread and RunWaterfall, use Team board instead.",
						alternative: "Team board",
					},
				],
				layoutRows: [
					[
						"Desktop (> 960 px)",
						"Top bar with the brand, a hand-built nav of five stage buttons and the Demo data badge. Below it, the work view with the Petra bar at its end, and the read-only BuildStatus rail at the inline end.",
					],
					[
						"Tablet and phone (<= 960 px)",
						"The rail folds into a one-line status strip above the work view; the strip opens the same panel in a Drawer. Wide tables and HoursGrid scroll inside their frames with zero page overflow.",
					],
					[
						"Right to left (ar)",
						"Top bar, BuildStatus, ActivityFeed, DataTable, Bars, ScatterPlot, HoursGrid, InsightCard, WebsiteBuildFrame and MenuKiosk mirror automatically via logical CSS and Intl. AreaMap does not mirror: east stays on the right.",
					],
				],
				motionRows: [
					[
						"BuildStatus",
						"--ts-duration-enter (240ms)",
						"The stage meter and the scene follow the work view, and only the Now card's Squadmate animates.",
					],
					[
						"Content resolve",
						"--ts-duration-enter (240ms)",
						"ActivityFeed steps and counts tick deterministically and WebsiteBuildFrame assembles section by section.",
					],
					[
						"Enter and exit",
						"--ts-duration-enter (240ms)",
						"Petra's squad Popover and the menu customise Drawer animate on open and close.",
					],
				],
				motionNote:
					"Under prefers-reduced-motion: reduce or [data-ts-motion-reduced], ActivityFeed shows its finished state at once (resolving straight to the completed report) and WebsiteBuildFrame renders all sections done immediately.",
			},
		},
		ar: {
			title: "عرض التأسيس التفاعلي",
			description:
				"رحلة تأسيس من خمس مراحل: مقابلة بترا، ودراسة السوق من ماتشو، وبناء الموقع من أنغكور، وقائمة تتيح الطلب باللمس ومحاكاة الطلب الصوتي.",
			docs: {
				whenToUse: [
					"لعرض رحلة كاملة لعمل الفريق من فكرة المشروع إلى دراسة السوق وبناء الموقع وإتمام الطلب.",
					"للجمع بين المحادثة الإرشادية والخرائط التفاعلية والمخططات وبطاقات الفجوات وقائمة تتيح الطلب باللمس ومحاكاة الطلب الصوتي.",
				],
				whenNotToUse: [
					{
						text: "لمحادثة فردية بمرحلة واحدة مع نماذج OpenUI المضمنة، استخدم قالب المحادثة بدلًا منه.",
						alternative: "المحادثة",
					},
					{
						text: "للتعاون المستمر في محادثة الفريق مع RunWaterfall، استخدم لوحة الفريق بدلًا منه.",
						alternative: "لوحة الفريق",
					},
				],
				layoutRows: [
					[
						"سطح المكتب (> ٩٦٠ بكسل)",
						"شريط علوي فيه الشعار وتنقّل مبني يدويًا من خمسة أزرار للمراحل وشارة البيانات التجريبية. أسفله مساحة العمل وفي نهايتها شريط بترا، ولوحة BuildStatus للقراءة فقط في الطرف المقابل.",
					],
					[
						"الجهاز اللوحي والهاتف (<= ٩٦٠ بكسل)",
						"تنطوي اللوحة في شريط حالة من سطر واحد أعلى مساحة العمل، ويفتح الشريط اللوحة نفسها في Drawer. تُمرَّر الجداول العريضة وجدول الساعات داخل إطاراتها دون أي تجاوز أفقي.",
					],
					[
						"من اليمين إلى اليسار (ar)",
						"ينعكس الشريط العلوي وBuildStatus وActivityFeed وDataTable وBars وScatterPlot وHoursGrid وInsightCard وWebsiteBuildFrame وMenuKiosk تلقائيًا باستخدام CSS المنطقي وIntl. أما AreaMap فلا تنعكس: يبقى الشرق على اليمين.",
					],
				],
				motionRows: [
					[
						"حالة البناء",
						"--ts-duration-enter (٢٤٠ مللي ثانية)",
						"يتبع مقياس المراحل والمشهد مساحة العمل، ولا يتحرك إلا عضو الفريق في بطاقة «الآن».",
					],
					[
						"اكتمال المحتوى",
						"--ts-duration-enter (٢٤٠ مللي ثانية)",
						"تتحدث خطوات وعدّادات ActivityFeed ويبني WebsiteBuildFrame أقسامه بالتتابع.",
					],
					[
						"الدخول والخروج",
						"--ts-duration-enter (٢٤٠ مللي ثانية)",
						"تظهر لوحة الفريق المنبثقة ولوحة تخصيص القائمة بسلاسة.",
					],
				],
				motionNote:
					"عند تفعيل prefers-reduced-motion: reduce أو [data-ts-motion-reduced] يعرض ActivityFeed حالته النهائية فورًا (ينتقل مباشرة إلى تقرير البحث المكتمل) وتظهر أقسام WebsiteBuildFrame مكتملة دون حركة.",
			},
		},
	},
} as const satisfies Record<string, TemplateEntry>;

export type TemplateName = keyof typeof templates;
export const templateNames = Object.keys(templates) as TemplateName[];

export const featuredTemplateName = "team-board" as const;

export const gridTemplateNames: readonly TemplateName[] = templateNames.filter((name) => name !== featuredTemplateName);

export function templatesByGroup(group: TemplateGroupId): readonly TemplateName[] {
	return templateNames.filter((name) => templates[name].group === group);
}

export function isTemplate(name: string): name is TemplateName {
	return Object.hasOwn(templates, name);
}

export function isTemplateGroup(value: unknown): value is TemplateGroupId {
	return typeof value === "string" && templateGroupOrder.includes(value as TemplateGroupId);
}

export function templatePath(name: TemplateName) {
	return `templates/${name}`;
}

export function formatTemplateNumber(value: number, locale: Locale): string {
	return new Intl.NumberFormat(locale === "ar" ? "ar-EG-u-nu-arab" : "en-US").format(value);
}

export function formatComponentCount(count: number, locale: Locale): string {
	const num = formatTemplateNumber(count, locale);
	if (locale === "ar") {
		return count >= 3 && count <= 10 ? `${num} مكوّنات` : `${num} مكوّنًا`;
	}
	return count === 1 ? `${num} component` : `${num} components`;
}

export const templateCopy = {
	en: {
		title: "Templates",
		lead: "Copy a page layout and its styles to start a tensquads screen.",
		all: "All",
		allTemplates: "All templates",
		templatesMenu: "Templates",
		groupsLabel: "Template groups",
		catalogLabel: "Template catalog",
		breadcrumbLabel: "Breadcrumb",
		guide: "Design guide",
		featured: "Featured",
		openTemplate: "Open template",
		files: "Template files",
		source: "Copy source",
		styles: "Copy styles",
		copyPage: "Copy page",
		github: "View on GitHub",
		copyFailed: "Could not copy. Open the Markdown page to select either file.",
		tabs: {
			preview: "Preview",
			code: "Code",
			components: "Components used",
		},
		previewLanguage: "Preview language",
		previewTheme: "Preview theme",
		previewWidth: "Preview width",
		previewRegion: "Live template preview",
		light: "Light",
		dark: "Dark",
		widthFit: "Fit",
		widthPhone: "390px",
		expand: "Expand",
		close: "Close",
		onPage: "On this page",
		toc: {
			overview: "Overview",
			whenToUse: "When to use",
			componentsUsed: "Components used",
			code: "Code",
			layout: "Layout",
			motion: "Motion",
		},
		askTitle: "Ask your agent",
		askLead: (name: string) =>
			`Paste the prompt into your coding agent to add the ${name} screen and wire your live data.`,
		copyPrompt: "Copy prompt",
		copyCode: "Copy",
		whenTitle: "When to use",
		whenLead: (title: string) => `What ${title} is built for, and when another template fits better.`,
		useTitle: "Use it when",
		notTitle: "When not to use",
		compTitle: "Components used",
		compLead: (file: string) =>
			`Every piece of ${file} comes from @tensquads/ui/react with no external UI libraries.`,
		compCols: ["Component", "Role in template"] as const,
		codeTitle: "Code",
		layoutTitle: "Layout and responsive behavior",
		layoutLead: "Responsive breakpoints and automatic logical mirroring in RTL.",
		layoutCols: ["Breakpoint", "Behavior"] as const,
		motionTitle: "Motion",
		motionLead: "Follows D36 motion recipes and D33 squadmate rules.",
		motionCols: ["Recipe (D36)", "Token", "Behavior"] as const,
		detail: "Build a detail page",
		detailBody: "Use the app shell for navigation, then add a page header, summary, key numbers and history.",
		readmeLanguageNote: "",
	},
	ar: {
		title: "القوالب",
		lead: "انسخ تخطيط الصفحة وأنماطها لتبدأ بناء شاشة لفريقك.",
		all: "الكل",
		allTemplates: "كل القوالب",
		templatesMenu: "القوالب",
		groupsLabel: "مجموعات القوالب",
		catalogLabel: "فهرس القوالب",
		breadcrumbLabel: "مسار التنقل",
		guide: "دليل التصميم",
		featured: "مميز",
		openTemplate: "فتح القالب",
		files: "ملفات القالب",
		source: "نسخ المصدر",
		styles: "نسخ الأنماط",
		copyPage: "نسخ الصفحة",
		github: "عرض على GitHub",
		copyFailed: "تعذّر النسخ. افتح صفحة Markdown لتحديد الملف المطلوب.",
		tabs: {
			preview: "معاينة",
			code: "الشيفرة",
			components: "المكوّنات المستخدمة",
		},
		previewLanguage: "لغة المعاينة",
		previewTheme: "مظهر المعاينة",
		previewWidth: "عرض المعاينة",
		previewRegion: "معاينة القالب الحية",
		light: "فاتح",
		dark: "داكن",
		widthFit: "ملاءمة",
		widthPhone: "٣٩٠ بكسل",
		expand: "توسيع",
		close: "إغلاق",
		onPage: "في هذه الصفحة",
		toc: {
			overview: "نظرة عامة",
			whenToUse: "متى تستخدمه",
			componentsUsed: "المكوّنات المستخدمة",
			code: "الشيفرة",
			layout: "التخطيط",
			motion: "الحركة",
		},
		askTitle: "اطلب من وكيلك",
		askLead: (name: string) => `الصق التوجيه في وكيل البرمجة لإضافة شاشة «${name}» وربطها ببياناتك الحية.`,
		copyPrompt: "نسخ التوجيه",
		copyCode: "نسخ",
		whenTitle: "متى تستخدمه",
		whenLead: (title: string) => `الحالات التي صُمّم لها قالب ${title}، ومتى يناسب قالب آخر.`,
		useTitle: "استخدمه عندما",
		notTitle: "متى لا تستخدمه",
		compTitle: "المكوّنات المستخدمة",
		compLead: (file: string) => `كل جزء في ${file} مبني من @tensquads/ui/react دون مكتبات واجهة خارجية.`,
		compCols: ["المكوّن", "الدور في القالب"] as const,
		codeTitle: "الشيفرة",
		layoutTitle: "التخطيط والاستجابة",
		layoutLead: "نقاط التوقف المستجيبة والانعكاس المنطقي التلقائي في RTL.",
		layoutCols: ["نقطة التوقف", "السلوك"] as const,
		motionTitle: "الحركة",
		motionLead: "يتبع وصفات الحركة D36 وقواعد حركة شخصيات الفريق D33.",
		motionCols: ["الوصفة (D36)", "الرمز", "السلوك"] as const,
		detail: "بناء صفحة تفاصيل",
		detailBody: "استخدم هيكل التطبيق للتنقّل، ثم أضف عنوان الصفحة والملخّص والمؤشرات الرئيسية والسجل.",
		readmeLanguageNote: "يتوفر دليل هذا القالب باللغة الإنجليزية.",
	},
};
