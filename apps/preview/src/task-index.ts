import type { ComponentName } from "./catalog-groups";
import type { SiteSearchPageItem } from "./components/site-shell-data";
import type { Locale } from "./state";
import type { TemplateName } from "./template-catalog";

type Phrases = Record<Locale, readonly [string, string, ...string[]]>;
function phrases(first: string, second: string, arFirst: string, arSecond: string): Phrases {
	return { en: [first, second], ar: [arFirst, arSecond] };
}

const components = {
	RecordTable: phrases("edit prices", "update inventory", "تعديل الأسعار", "تحديث المخزون"),
	CurrencyInput: phrases("enter a price", "edit prices in SAR", "إدخال سعر", "تعديل الأسعار بالريال"),
	InlineEdit: phrases("edit text in place", "edit prices inline", "تعديل النص مباشرة", "تعديل الأسعار في مكانها"),
	DataTable: phrases(
		"compare products",
		"review rows before you edit prices",
		"مقارنة المنتجات",
		"مراجعة الصفوف قبل تعديل الأسعار",
	),
	Button: phrases("submit once", "save changes", "إرسال مرة واحدة", "حفظ التغييرات"),
	Chip: phrases("open an attached object", "link to a record", "فتح عنصر مرفق", "ربط بسجل"),
	CodeBlock: phrases("display source code", "highlight syntax", "عرض الشيفرة المصدرية", "تمييز بنية الشيفرة"),
	CopyButton: phrases("copy to clipboard", "copy a link", "نسخ إلى الحافظة", "نسخ رابط"),
	CopyField: phrases("copy a tracking number", "share a URL", "نسخ رقم التتبع", "مشاركة رابط"),
	Menu: phrases("open actions", "show more options", "فتح قائمة الإجراءات", "عرض المزيد من الخيارات"),
	SegmentedControl: phrases("switch views", "choose a display mode", "تبديل طريقة العرض", "اختيار وضع العرض"),
	SplitButton: phrases("save a draft", "offer alternate actions", "حفظ مسودة", "عرض إجراءات بديلة"),
	Tooltip: phrases("explain an icon", "show a hint", "شرح أيقونة", "عرض تلميح"),
	Autocomplete: phrases("suggest products", "complete a search", "اقتراح منتجات", "إكمال البحث"),
	Checkbox: phrases("accept terms", "select multiple items", "قبول الشروط", "تحديد عدة عناصر"),
	Combobox: phrases("search a list", "find a customer", "البحث في قائمة", "العثور على عميل"),
	DateRangePicker: phrases(
		"choose report dates",
		"compare date ranges",
		"اختيار تواريخ التقرير",
		"مقارنة الفترات الزمنية",
	),
	Field: phrases("label an input", "show a field error", "تسمية حقل", "عرض خطأ في حقل"),
	FileInput: phrases("upload files", "attach photos", "رفع ملفات", "إرفاق صور"),
	Form: phrases("validate fields", "submit a form", "التحقق من الحقول", "إرسال نموذج"),
	Input: phrases("enter a name", "type a short answer", "إدخال اسم", "كتابة إجابة قصيرة"),
	NumberInput: phrases("change quantity", "set a stock count", "تغيير الكمية", "تحديد كمية المخزون"),
	OtpInput: phrases("enter verification code", "confirm a phone number", "إدخال رمز التحقق", "تأكيد رقم الهاتف"),
	PasswordInput: phrases("show password", "hide password", "إظهار كلمة المرور", "إخفاء كلمة المرور"),
	PhoneInput: phrases(
		"enter a phone number",
		"validate a Saudi mobile number",
		"إدخال رقم الهاتف",
		"التحقق من رقم جوال سعودي",
	),
	Radio: phrases("choose one option", "select a payment method", "اختيار خيار واحد", "تحديد طريقة الدفع"),
	Rating: phrases("rate a product", "give stars", "تقييم منتج", "منح نجوم"),
	Select: phrases("pick a category", "choose from a dropdown", "اختيار فئة", "الاختيار من قائمة منسدلة"),
	Slider: phrases("adjust a discount", "set a limit", "ضبط الخصم", "تحديد حد أقصى"),
	Switch: phrases("enable notifications", "turn off alerts", "تفعيل الإشعارات", "إيقاف التنبيهات"),
	Textarea: phrases("write a description", "add notes", "كتابة وصف", "إضافة ملاحظات"),
	TimeInput: phrases("enter opening time", "set a pickup time", "إدخال وقت الفتح", "تحديد وقت الاستلام"),
	TokenInput: phrases("add tags", "enter multiple emails", "إضافة وسوم", "إدخال عدة عناوين بريد"),
	AlertBanner: phrases("show a warning", "announce an outage", "عرض تحذير", "الإبلاغ عن انقطاع الخدمة"),
	AlertDialog: phrases("confirm deletion", "prevent accidental changes", "تأكيد الحذف", "منع التغييرات غير المقصودة"),
	Badge: phrases("label an order", "show order status", "وضع علامة على طلب", "عرض حالة الطلب"),
	Dialog: phrases("open a modal", "ask for details", "فتح نافذة حوار", "طلب تفاصيل"),
	Drawer: phrases("open a side panel", "show filters on mobile", "فتح لوحة جانبية", "عرض الفلاتر على الهاتف"),
	EmptyState: phrases("show an empty cart", "explain missing results", "عرض سلة فارغة", "توضيح غياب النتائج"),
	HoverCard: phrases("preview a profile", "show details on hover", "معاينة ملف شخصي", "عرض التفاصيل عند التمرير"),
	Kbd: phrases(
		"display a keyboard shortcut",
		"show key combinations",
		"عرض اختصار لوحة المفاتيح",
		"عرض مجموعات المفاتيح",
	),
	Meter: phrases("show usage", "measure capacity", "عرض الاستهلاك", "قياس السعة"),
	Popover: phrases("open quick settings", "anchor a popup", "فتح الإعدادات السريعة", "ربط نافذة منبثقة بزر"),
	Progress: phrases("track an upload", "show completion percentage", "تتبع رفع ملف", "عرض نسبة الإنجاز"),
	Skeleton: phrases(
		"show loading placeholders",
		"reserve space while loading",
		"عرض هيكل مؤقت",
		"حجز مساحة أثناء التحميل",
	),
	Toast: phrases("confirm a save", "show a notification", "تأكيد الحفظ", "عرض إشعار"),
	StatTile: phrases("show total sales", "track a metric", "عرض إجمالي المبيعات", "تتبع مؤشر"),
	RollingNumber: phrases("animate a counter", "update a total", "تحريك عداد", "تحديث المجموع"),
	StatusIcon: phrases("mark success", "indicate a failure", "تمييز النجاح", "الإشارة إلى فشل"),
	LineChart: phrases("compare with last month", "show a long trend", "مقارنة بالشهر الماضي", "اتجاه المبيعات"),
	BarChart: phrases("chart monthly sales", "compare revenue", "رسم المبيعات الشهرية", "مقارنة الإيرادات"),
	Bars: phrases("rank best sellers", "compare targets", "ترتيب المنتجات الأكثر مبيعًا", "مقارنة الأهداف"),
	Distribution: phrases("show market share", "break down orders", "عرض الحصة السوقية", "تحليل توزيع الطلبات"),
	ScatterPlot: phrases("compare price and rating", "plot two metrics", "مقارنة السعر والتقييم", "رسم مؤشرين"),
	AreaMap: phrases(
		"show places on a real map",
		"find the gap near my spot",
		"عرض الأماكن على خريطة حقيقية",
		"إيجاد الفجوة قرب موقعي",
	),
	CompetitorMap: phrases(
		"map competitors",
		"compare market positions",
		"رسم خريطة المنافسين",
		"مقارنة المواقع في السوق",
	),
	HoursGrid: phrases("compare shift coverage", "show opening hours", "مقارنة تغطية المناوبات", "عرض أوقات الدوام"),
	InsightCard: phrases("highlight an opportunity", "show a market gap", "إبراز فرصة", "عرض فجوة في السوق"),
	Card: phrases("group related content", "summarize an order", "تجميع محتوى مترابط", "تلخيص طلب"),
	VideoPlayer: phrases("play video", "video preview", "تشغيل فيديو", "معاينة فيديو"),
	Timeline: phrases("show order history", "trace events", "عرض سجل الطلب", "تتبع الأحداث"),
	ActivityFeed: phrases("follow recent activity", "monitor research", "متابعة النشاط الأخير", "مراقبة البحث"),
	AgentRun: phrases("finish a step", "track agent progress", "إكمال خطوة", "تتبع تقدم الوكيل"),
	ApprovalCard: phrases("approve a refund", "decline a request", "الموافقة على استرداد المبلغ", "رفض طلب"),
	Avatar: phrases("show a profile photo", "display initials", "عرض صورة شخصية", "عرض الأحرف الأولى"),
	AvatarStack: phrases("show team members", "list participants", "عرض أعضاء الفريق", "سرد المشاركين"),
	BranchSwitcher: phrases("compare replies", "switch chat branches", "مقارنة الردود", "تبديل فروع المحادثة"),
	BuildStatus: phrases("show build progress", "follow what is built now", "عرض تقدم البناء", "متابعة ما يُبنى الآن"),
	BulkGeneration: phrases(
		"generate descriptions in bulk",
		"review generated content",
		"إنشاء أوصاف دفعة واحدة",
		"مراجعة المحتوى المولّد",
	),
	Chat: phrases("send a message", "start a conversation", "إرسال رسالة", "بدء محادثة"),
	CompetitorReport: phrases(
		"show a competitor study",
		"save a report as PDF",
		"عرض دراسة المنافسين",
		"حفظ التقرير بصيغة PDF",
	),
	ReportCard: phrases(
		"open a report from the chat",
		"link to a full report",
		"افتح تقريرًا من المحادثة",
		"رابط التقرير الكامل",
	),
	AskBar: phrases(
		"let the owner ask from a page",
		"ask about this report",
		"أتح للمالك السؤال من الصفحة",
		"اسأل عن هذا التقرير",
	),
	ChatLauncher: phrases("open support chat", "ask Petra", "فتح محادثة الدعم", "سؤال بترا"),
	ChatReply: phrases("stream a response", "render markdown", "بث رد", "عرض نص ماركداون"),
	Citation: phrases("cite a source", "link evidence", "ذكر مصدر", "ربط الأدلة"),
	Feedback: phrases("rate an answer", "flag a bad response", "تقييم إجابة", "الإبلاغ عن رد سيئ"),
	GoalCard: phrases("track a goal", "show a sales target", "تتبع هدف", "عرض هدف المبيعات"),
	GenerationQueue: phrases(
		"track generation jobs",
		"review pending drafts",
		"تتبع مهام الإنشاء",
		"مراجعة المسودات المعلقة",
	),
	OwnerMessageView: phrases("answer an agent", "display owner messages", "الرد على وكيل", "عرض رسائل صاحب المتجر"),
	RunWaterfall: phrases(
		"compare task durations",
		"inspect overlapping runs",
		"مقارنة مدد المهام",
		"فحص عمليات متزامنة",
	),
	SiteBuildMap: phrases("show site build progress", "map page sections", "عرض تقدم بناء الموقع", "خريطة أقسام الصفحة"),
	Squadmate: phrases("show agent status", "display an agent portrait", "عرض حالة الوكيل", "عرض صورة الوكيل"),
	SearchActivity: phrases("show a web search", "follow market research", "عرض بحث في الويب", "متابعة دراسة السوق"),
	StageTrack: phrases("show setup stages", "mark the current step", "عرض مراحل الإعداد", "تحديد الخطوة الحالية"),
	StarterCards: phrases("suggest a first question", "start a new chat", "اقتراح سؤال أول", "بدء محادثة جديدة"),
	Suggestions: phrases("offer follow up questions", "show quick replies", "اقتراح أسئلة متابعة", "عرض ردود سريعة"),
	LiveRuns: phrases("monitor active agents", "watch running tasks", "مراقبة الوكلاء النشطين", "متابعة المهام الجارية"),
	TaskQueue: phrases("prioritize tasks", "review pending work", "ترتيب أولويات المهام", "مراجعة العمل المعلق"),
	WebsiteBuildFrame: phrases("preview a website", "follow a site build", "معاينة موقع", "متابعة بناء موقع"),
	Accordion: phrases("expand answers", "collapse sections", "توسيع الإجابات", "طي الأقسام"),
	Breadcrumbs: phrases("show a page path", "return to a parent page", "عرض مسار الصفحة", "العودة إلى الصفحة الأم"),
	CommandPalette: phrases("search commands", "open quick actions", "البحث عن الأوامر", "فتح الإجراءات السريعة"),
	PageHeader: phrases("title a page", "add page actions", "تسمية صفحة", "إضافة إجراءات الصفحة"),
	Pagination: phrases("go to next page", "browse results", "الانتقال إلى الصفحة التالية", "تصفح النتائج"),
	AccessBar: {
		en: ["view as owner", "show who is signed in as another user"],
		ar: ["استعرض كمالك", "إظهار من يستخدم حساب غيره", "عرض كمالك"],
	},
	Sidebar: phrases("navigate the app", "switch sections", "التنقل في التطبيق", "تبديل الأقسام"),
	Tabs: phrases("organize panels", "switch tabs", "تنظيم اللوحات", "تبديل علامات التبويب"),
	ThemeToggle: phrases("enable dark mode", "switch theme", "تفعيل الوضع الداكن", "تبديل السمة"),
	Toolbar: phrases("group editing tools", "arrange actions", "تجميع أدوات التحرير", "تنظيم الإجراءات"),
	Tree: phrases("browse folders", "expand nested items", "تصفح المجلدات", "توسيع العناصر المتداخلة"),
	Node: phrases("add a workflow step", "show a decision branch", "إضافة خطوة لسير العمل", "عرض فرع قرار"),
	Canvas: phrases("connect steps", "draw a workflow", "ربط الخطوات", "رسم سير العمل"),
	Palette: phrases("pick a node", "browse step types", "اختيار عقدة", "تصفح أنواع الخطوات"),
	Inspector: phrases("configure a step", "edit node properties", "إعداد خطوة", "تعديل خصائص العقدة"),
	MiniMap: phrases("navigate a large graph", "locate visible nodes", "التنقل في مخطط كبير", "تحديد العقد الظاهرة"),
	WorkflowCard: phrases("summarize a workflow", "preview automation", "تلخيص سير العمل", "معاينة الأتمتة"),
} satisfies Record<ComponentName, Phrases>;

const templates = {
	"super-admin": phrases("watch every store", "view a store as its owner", "متابعة كل المتاجر", "استعراض متجر كمالك"),
	"owner-home": phrases("decide as an owner", "see today at a glance", "اتخاذ قرار المالك", "نظرة على يومك"),
	"team-board": phrases("follow a team thread", "track live work", "متابعة نقاش الفريق", "تتبع العمل المباشر"),
	"app-shell": phrases("build app navigation", "set up a workspace", "بناء تنقل التطبيق", "إعداد مساحة عمل"),
	dashboard: phrases("review store performance", "monitor sales", "مراجعة أداء المتجر", "مراقبة المبيعات"),
	list: phrases("browse orders", "filter records", "تصفح الطلبات", "تصفية السجلات"),
	"list-detail": phrases("inspect an order", "open record details", "فحص طلب", "فتح تفاصيل سجل"),
	products: phrases("manage products", "browse inventory", "إدارة المنتجات", "تصفح المخزون"),
	settings: phrases("change account settings", "update preferences", "تغيير إعدادات الحساب", "تحديث التفضيلات"),
	chat: phrases("build a chat page", "message an assistant", "بناء صفحة محادثة", "مراسلة مساعد"),
	"competitor-report": phrases(
		"study the places nearby",
		"open a report from a chat",
		"دراسة الأماكن القريبة",
		"فتح تقرير من المحادثة",
	),
	"live-chat": phrases(
		"draw UI in a chat",
		"connect a model to a chat",
		"رسم الواجهة في المحادثة",
		"ربط نموذج بالمحادثة",
	),
	onboarding: phrases("research a market", "launch a store", "دراسة السوق", "إطلاق متجر"),
} satisfies Record<TemplateName, Phrases>;

export type GalleryTask = {
	route: string;
	phrases: Phrases;
} & (
	| { kind: "component"; name: ComponentName; example?: string }
	| { kind: "template"; name: TemplateName }
	| { kind: "stage"; name: TemplateName; stage: string }
	| { kind: "page"; name: SiteSearchPageItem["id"] }
);

export const pagePhrases = {
	home: phrases("explore the design system", "browse examples", "استكشاف نظام التصميم", "تصفح الأمثلة"),
	components: phrases("find a component", "browse controls", "البحث عن مكوّن", "تصفح عناصر التحكم"),
	templates: phrases("copy a screen", "browse layouts", "نسخ شاشة", "تصفح التخطيطات"),
	foundations: phrases("find design tokens", "choose colors", "البحث عن رموز التصميم", "اختيار الألوان"),
	chat: phrases("try the chat demo", "watch a conversation", "تجربة المحادثة", "مشاهدة محادثة"),
	admin: phrases("manage companies", "review deployments", "إدارة الشركات", "مراجعة عمليات النشر"),
	store: phrases("check store sales", "review store activity", "التحقق من مبيعات المتجر", "مراجعة نشاط المتجر"),
	"get-started": phrases("install the library", "set up a new app", "تثبيت المكتبة", "إعداد تطبيق جديد"),
	nodes: phrases("build a workflow", "automate a task", "بناء سير عمل", "أتمتة مهمة"),
} satisfies Record<SiteSearchPageItem["id"], Phrases>;

export const componentExamples = [
	{
		kind: "component",
		name: "RecordTable",
		route: "/components/RecordTable",
		example: "edit-price",
		phrases: phrases(
			"edit a price",
			"Save a cell and retry a failed change",
			"تعديل سعر",
			"حفظ خلية وإعادة المحاولة عند تعذّر الحفظ",
		),
	},
	{
		kind: "component",
		name: "Button",
		route: "/components/Button",
		example: "submit-once",
		phrases: phrases(
			"submit once",
			"Prevent a second submission while saving",
			"إرسال مرة واحدة",
			"منع تكرار الإرسال أثناء الحفظ",
		),
	},
	{
		kind: "component",
		name: "AgentRun",
		route: "/components/AgentRun",
		example: "finish-step",
		phrases: phrases(
			"finish a step",
			"Complete the last step of a run",
			"إكمال خطوة",
			"إنهاء الخطوة الأخيرة من المهمة",
		),
	},
] as const satisfies readonly GalleryTask[];

export function componentExample(name: string, id?: unknown) {
	return componentExamples.find((task) => task.name === name && (id === undefined || task.example === id));
}

function stage(name: TemplateName, stage: string, phrases: Phrases): GalleryTask {
	return { kind: "stage", name, route: `/templates/${name}`, stage, phrases };
}

export const taskIndex: GalleryTask[] = [
	...(Object.keys(components) as ComponentName[]).map((name) => ({
		kind: "component" as const,
		name,
		route: `/components/${name}`,
		phrases: components[name],
	})),
	...componentExamples,
	...(Object.keys(templates) as TemplateName[]).map((name) => ({
		kind: "template" as const,
		name,
		route: `/templates/${name}`,
		phrases: templates[name],
	})),
	stage(
		"onboarding",
		"idea",
		phrases("describe a business idea", "start Petra’s interview", "وصف فكرة المشروع", "بدء المقابلة مع بترا"),
	),
	stage(
		"onboarding",
		"market",
		phrases("research a market", "compare local competitors", "دراسة السوق", "مقارنة المنافسين في الحي"),
	),
	stage(
		"onboarding",
		"website",
		phrases("build a store website", "preview a mobile site", "إنشاء موقع للمتجر", "معاينة الموقع على الهاتف"),
	),
	stage(
		"onboarding",
		"menu",
		phrases("customize a menu order", "try checkout", "تخصيص طلب من القائمة", "تجربة إتمام الطلب"),
	),
	stage(
		"onboarding",
		"launch",
		phrases("review the store launch", "check launch status", "مراجعة إطلاق المتجر", "التحقق من حالة الإطلاق"),
	),
	stage(
		"team-board",
		"thread",
		phrases("reply in the team thread", "mention a teammate", "الرد في نقاش الفريق", "الإشارة إلى عضو في الفريق"),
	),
	stage(
		"team-board",
		"live-work",
		phrases("inspect live work", "follow a job timeline", "متابعة العمل الجاري", "تتبّع مراحل المهمة"),
	),
];

export function commandId(task: GalleryTask) {
	if (task.kind === "page") return task.name;
	if (task.kind === "stage") return `stage-${task.name}--${task.stage}`;
	if (task.kind === "component" && task.example) return `component-${task.name}--${task.example}`;
	return `${task.kind}-${task.name}`;
}

export function taskParams(task: GalleryTask) {
	if (task.kind === "stage") return { stage: task.stage };
	if (task.kind === "component" && task.example) return { example: task.example };
	return {};
}

export function taskText(route: string) {
	const phrases = taskIndex.flatMap((task) => (task.route === route ? [...task.phrases.en, ...task.phrases.ar] : []));
	return [...new Set(phrases)].join(" • ");
}

export function taskPhrase(task: GalleryTask, locale: Locale) {
	const phrase = task.phrases[locale][0];
	return locale === "en" ? phrase.charAt(0).toUpperCase() + phrase.slice(1) : phrase;
}

export function isGuidedTask(task: GalleryTask) {
	return task.kind === "stage" || (task.kind === "component" && Boolean(task.example));
}

export function taskJumps(area: "components" | "templates", locale: Locale) {
	const title = locale === "ar" ? "الانتقال إلى مهمة" : "Jump to a task";
	const entries = taskIndex.flatMap((task) => {
		if (task.kind !== "component" && task.kind !== "stage") return [];
		if (task.kind === "component" ? area !== "components" || !task.example : area !== "templates") return [];
		return [{ task, label: taskPhrase(task, locale) }];
	});
	return { title, entries };
}
