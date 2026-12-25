import { AGENT_SLUG_TO_ROLE, type AgentSlug, type Locale } from "@tensquads/ui/schemas";
import { shownRoleTag } from "@tensquads/ui/squadmates";
import type { MenuKind } from "./menus";

export type OnboardingStageId = "idea" | "market" | "website" | "menu" | "launch";
export type PriceLevel = "budget" | "mid" | "premium";
export type PriceFilter = "all" | PriceLevel;

export interface OnboardingStageMeta {
	readonly id: OnboardingStageId;
	readonly agent: AgentSlug;
	readonly en: { readonly label: string; readonly title: string };
	readonly ar: { readonly label: string; readonly title: string };
}

export const ONBOARDING_STAGES: readonly OnboardingStageMeta[] = [
	{
		id: "idea",
		agent: "petra",
		en: { label: "Idea", title: "Getting to know your idea" },
		ar: { label: "الفكرة", title: "التعرّف على فكرة مشروعك" },
	},
	{
		id: "market",
		agent: "machu",
		en: { label: "Market", title: "Researching your market" },
		ar: { label: "السوق", title: "دراسة السوق والمنافسين" },
	},
	{
		id: "website",
		agent: "angkor",
		en: { label: "Website", title: "Building your website" },
		ar: { label: "الموقع", title: "بناء موقعك الإلكتروني" },
	},
	{
		id: "menu",
		agent: "pisa",
		en: { label: "Menu", title: "Interactive menu" },
		ar: { label: "القائمة", title: "القائمة التفاعلية" },
	},
	{
		id: "launch",
		agent: "rio",
		en: { label: "Launch", title: "Ready to launch" },
		ar: { label: "الإطلاق", title: "جاهز للإطلاق" },
	},
];

function rosterRole(slug: AgentSlug, fallback: string): string {
	return shownRoleTag(AGENT_SLUG_TO_ROLE[slug]) ?? fallback;
}

export const AGENT_ROLES: Partial<Record<AgentSlug, Record<Locale, string>>> = {
	petra: { en: "Lead", ar: "القائدة" },
	machu: { en: rosterRole("machu", "Market researcher"), ar: "باحث السوق" },
	angkor: { en: rosterRole("angkor", "Website builder"), ar: "باني الموقع" },
	alexandria: { en: rosterRole("alexandria", "Catalog"), ar: "القائمة والمنتجات" },
	rio: { en: rosterRole("rio", "Marketing"), ar: "التسويق" },
	pisa: { en: rosterRole("pisa", "Orders"), ar: "الطلبات" },
};

export interface CommonCopy {
	readonly demoData: string;
	readonly brand: string;
	readonly working: string;
	readonly composerIdle: string;
	readonly composerWorking: string;
	readonly composerLabel: string;
	readonly researchPriceLevel: string;
	readonly send: string;
	readonly assignGoal: string;
	readonly goalAssigned: string;
	readonly running: string;
	readonly scheduled: string;
	readonly activeSquad: string;
	readonly openSquad: string;
	readonly viewMenu: string;
	readonly buildWebsite: string;
	readonly startResearch: string;
	readonly viewCompletedResearch: string;
	readonly restartDemo: string;
	readonly backToResearch: string;
	readonly publishedTitle: string;
	readonly publishedBody: string;
	readonly statusRunning: string;
	readonly statusPlanning: string;
	readonly statusLoading: string;
	readonly researchRunning: string;
	readonly researchDone: string;
	readonly websiteRunning: string;
	readonly websiteDone: string;
	readonly mapResolving: string;
	readonly filterPriceLabel: string;
	readonly noMatchingCompetitors: string;
	readonly clearFilters: string;
}

export const COMMON_COPY: Record<Locale, CommonCopy> = {
	en: {
		demoData: "Demo data",
		brand: "tensquads",
		working: "Working on it…",
		composerIdle: "Describe your idea in a sentence",
		composerWorking: "Message Petra without interrupting…",
		composerLabel: "Message Petra",
		researchPriceLevel: "Mid-range",
		send: "Send",
		assignGoal: "Assign goal",
		goalAssigned: "Goal queued for Petra",
		running: "Running",
		scheduled: "Scheduled",
		activeSquad: "Squad activity",
		openSquad: "Open squad panel",
		viewMenu: "Try interactive menu",
		buildWebsite: "Build website with these insights",
		startResearch: "Start market research",
		viewCompletedResearch: "View completed research",
		restartDemo: "Start over",
		backToResearch: "Back to research",
		publishedTitle: "Your store is live",
		publishedBody: "Rio published your demo store. Start over to try another path.",
		statusRunning: "Running",
		statusPlanning: "Planning",
		statusLoading: "Loading",
		researchRunning: "Research in progress",
		researchDone: "Research complete",
		websiteRunning: "Build in progress",
		websiteDone: "Website ready",
		mapResolving: "District map and competitor profiles",
		filterPriceLabel: "Price level filter",
		noMatchingCompetitors: "No competitors match the current filters.",
		clearFilters: "Clear filters",
	},
	ar: {
		demoData: "بيانات تجريبية",
		brand: "بنّاء",
		working: "قيد العمل…",
		composerIdle: "صف فكرة مشروعك في جملة واحدة",
		composerWorking: "أرسل رسالة إلى بترا دون مقاطعة العمل…",
		composerLabel: "راسل بترا",
		researchPriceLevel: "متوسط",
		send: "إرسال",
		assignGoal: "تعيين هدف",
		goalAssigned: "أُضيف الهدف إلى قائمة بترا",
		running: "قيد العمل",
		scheduled: "مجدول",
		activeSquad: "نشاط الفريق",
		openSquad: "فتح لوحة الفريق",
		viewMenu: "جرّب القائمة التفاعلية",
		buildWebsite: "ابنِ الموقع بهذه النتائج",
		startResearch: "ابدأ دراسة السوق",
		viewCompletedResearch: "عرض نتائج البحث المكتملة",
		restartDemo: "ابدأ من جديد",
		backToResearch: "العودة إلى البحث",
		publishedTitle: "متجرك متاح الآن",
		publishedBody: "نشر ريو متجرك التجريبي. ابدأ من جديد لتجربة مسار آخر.",
		statusRunning: "قيد العمل",
		statusPlanning: "تخطيط",
		statusLoading: "جاري التحميل",
		researchRunning: "البحث جارٍ",
		researchDone: "اكتمل البحث",
		websiteRunning: "البناء جارٍ",
		websiteDone: "الموقع جاهز",
		mapResolving: "خريطة الحي وملفات المنافسين",
		filterPriceLabel: "تصفية مستوى السعر",
		noMatchingCompetitors: "لا يوجد منافسون يطابقون عوامل التصفية الحالية.",
		clearFilters: "مسح التصفية",
	},
};

export interface SquadRunningTask {
	readonly id: string;
	readonly agent: AgentSlug;
	readonly state: "running" | "planning";
	readonly en: { readonly title: string; readonly detail: string };
	readonly ar: { readonly title: string; readonly detail: string };
}

export interface SquadScheduledTask {
	readonly id: string;
	readonly enabled: boolean;
	readonly en: { readonly title: string; readonly nextRun: string };
	readonly ar: { readonly title: string; readonly nextRun: string };
}

export const INITIAL_RUNNING_TASKS: readonly SquadRunningTask[] = [
	{
		id: "r1",
		agent: "machu",
		state: "running",
		en: { title: "Scanning district competitors", detail: "Public listings · prices and hours" },
		ar: { title: "مسح المنافسين في الحي", detail: "القوائم العامة · الأسعار وساعات العمل" },
	},
	{
		id: "r2",
		agent: "angkor",
		state: "planning",
		en: { title: "Preparing one-page site draft", detail: "Waiting for gap insights" },
		ar: { title: "تجهيز مسودة الموقع", detail: "بانتظار نتائج الفجوات" },
	},
];

export const INITIAL_SCHEDULED_TASKS: readonly SquadScheduledTask[] = [
	{
		id: "s1",
		enabled: true,
		en: { title: "Competitor price watch", nextRun: "Next run Tue 15 Dec, 09:30" },
		ar: { title: "مراقبة أسعار المنافسين", nextRun: "التشغيل القادم الثلاثاء ١٥ ديسمبر، ٠٩:٣٠" },
	},
	{
		id: "s2",
		enabled: true,
		en: { title: "Weekly market digest", nextRun: "Next run Sun 20 Dec, 08:00" },
		ar: { title: "ملخص السوق الأسبوعي", nextRun: "التشغيل القادم الأحد ٢٠ ديسمبر، ٠٨:٠٠" },
	},
	{
		id: "s3",
		enabled: false,
		en: { title: "Late-night review monitor", nextRun: "Next run Wed 16 Dec, 03:00" },
		ar: { title: "متابعة مراجعات آخر الليل", nextRun: "التشغيل القادم الأربعاء ١٦ ديسمبر، ٠٣:٠٠" },
	},
];

export interface InterviewPathCopy {
	readonly q2: string;
	readonly q2Chips: readonly string[];
	readonly q3: string;
	readonly q3Chips: readonly string[];
	readonly handoff: string;
}

export interface InterviewCopy {
	readonly greeting: string;
	readonly q1: string;
	readonly q1Chips: readonly { readonly path: MenuKind; readonly label: string }[];
	readonly fallbackReply: (userText: string) => string;
	readonly fallbackOptions: readonly {
		readonly path: MenuKind;
		readonly label: string;
		readonly sub: string;
	}[];
	readonly noteAck: string;
	readonly sampleNote: (district: string) => string;
	readonly byPath: Record<MenuKind, InterviewPathCopy>;
}

export const INTERVIEW_COPY: Record<Locale, InterviewCopy> = {
	en: {
		greeting:
			"I'm Petra. Tell me what you want to open and I'll coordinate the squad to research your district, build your site, and set up your menu.",
		q1: "What kind of place are you opening?",
		q1Chips: [
			{ path: "burgers", label: "Late-night smash burgers" },
			{ path: "cafe", label: "Specialty coffee & matcha café" },
			{ path: "cantina", label: "Modern Mexican cantina" },
		],
		fallbackReply: (userText: string) =>
			`I'd love to help with “${userText}”. This interactive demo includes three complete sample menus so you can explore the full flow from market research to tap-to-order checkout. Which of these is closest to what you'd like to preview?`,
		fallbackOptions: [
			{ path: "burgers", label: "Burgers", sub: "Smash burgers, sides & drinks" },
			{ path: "cafe", label: "Café", sub: "Matcha, karak, espresso & cold drinks" },
			{ path: "cantina", label: "Cantina", sub: "Tacos, mole & dietary filters" },
		],
		noteAck: "Noted — I've shared that with the squad without interrupting their work.",
		sampleNote: (district) => `This demo researches ${district} at mid-range prices; with your real store, Machu researches the district and price you choose.`,
		byPath: {
			burgers: {
				q2: "Great choice. Where in the city will it be, and what makes it different?",
				q2Chips: ["Olaya District · open till 3 am"],
				q3: "Last question before Machu scans the district: what price level fits your classic burger?",
				q3Chips: ["Mid-range (SAR 32–36)"],
				handoff:
					"Got it. I've briefed Machu to scan burger spots within 2 km of Olaya District, compare menu prices, and map opening hours. You can watch the findings stream in or keep messaging me here.",
			},
			cafe: {
				q2: "Great choice. Where will your café sit, and what is its daily rhythm?",
				q2Chips: ["As Sulaymaniyah · open from 6 am"],
				q3: "Last question before Machu scans the district: what price level fits your signature latte or matcha?",
				q3Chips: ["Mid-range (SAR 20–24)"],
				handoff:
					"Got it. I've briefed Machu to scan cafés within 2 km of As Sulaymaniyah, compare specialty drink prices, and check early-morning opening hours.",
			},
			cantina: {
				q2: "Great choice. Where will your cantina open, and who are you cooking for?",
				q2Chips: ["Hittin · clear Halal & allergen labels"],
				q3: "Last question before Machu scans the district: what price level fits your signature main?",
				q3Chips: ["Mid-range (SAR 44–50)"],
				handoff:
					"Got it. I've briefed Machu to scan cantina and grill spots within 2 km of Hittin, compare dish prices, and review dietary clarity.",
			},
		},
	},
	ar: {
		greeting:
			"أنا بترا. أخبرني بالمشروع الذي تريد إطلاقه، وسأنسّق مع الفريق لدراسة حيك، وبناء موقعك، وتجهيز قائمتك التفاعلية.",
		q1: "ما نوع المشروع الذي تخطط لافتتاحه؟",
		q1Chips: [
			{ path: "burgers", label: "برجر سماش لآخر الليل" },
			{ path: "cafe", label: "مقهى قهوة مختصة وماتشا" },
			{ path: "cantina", label: "مطعم مكسيكي حديث" },
		],
		fallbackReply: (userText: string) =>
			`يسعدني مساعدتك في «${userText}». يضم هذا العرض التفاعلي ثلاث قوائم تجريبية كاملة لتجربة المسار من دراسة السوق حتى إتمام الطلب. أي منها الأقرب لما تود معاينته؟`,
		fallbackOptions: [
			{ path: "burgers", label: "برجر", sub: "برجر سماش وإضافات ومشروبات" },
			{ path: "cafe", label: "مقهى", sub: "ماتشا وكرك وإسبريسو ومشروبات باردة" },
			{ path: "cantina", label: "كانتينا", sub: "تاكو ومولي وفلاتر غذائية وحساسية" },
		],
		noteAck: "وصلت ملاحظتك — شاركتها مع الفريق دون إيقاف العمل الجاري.",
		sampleNote: (district) => `يدرس هذا العرض التجريبي ${district} بأسعار متوسطة؛ أما لمتجرك الحقيقي، فيدرس ماتشو الحي والفئة السعرية اللذين تختارهما.`,
		byPath: {
			burgers: {
				q2: "اختيار موفق. في أي حي سيكون الموقع، وما الذي يميّزه عن غيره؟",
				q2Chips: ["حي العليا · مفتوح حتى ٣ فجراً"],
				q3: "سؤال أخير قبل أن يبدأ ماتشو مسح الحي: ما الفئة السعرية المناسبة للبرجر الكلاسيكي؟",
				q3Chips: ["متوسط (٣٢–٣٦ ر.س)"],
				handoff:
					"تم. أبلغت ماتشو بمسح مطاعم البرجر ضمن نطاق ٢ كم في حي العليا، ومقارنة أسعار القوائم وساعات العمل. يمكنك متابعة النتائج مباشرة أو مراسلتي هنا في أي وقت.",
			},
			cafe: {
				q2: "اختيار موفق. أين سيكون المقهى، وما إيقاع العمل اليومي الذي تستهدفه؟",
				q2Chips: ["حي السليمانية · يفتح من ٦ صباحاً"],
				q3: "سؤال أخير قبل أن يبدأ ماتشو مسح الحي: ما الفئة السعرية المناسبة للاتيه أو الماتشا؟",
				q3Chips: ["متوسط (٢٠–٢٤ ر.س)"],
				handoff:
					"تم. أبلغت ماتشو بمسح المقاهي ضمن نطاق ٢ كم في حي السليمانية، ومقارنة أسعار المشروبات المختصة وساعات الفتح الصباحية.",
			},
			cantina: {
				q2: "اختيار موفق. أين سيقع المطعم، وما الذي يهم ضيوفك أكثر؟",
				q2Chips: ["حي حطين · بطاقات حلال ومسببات حساسية واضحة"],
				q3: "سؤال أخير قبل أن يبدأ ماتشو مسح الحي: ما الفئة السعرية المناسبة للطبق الرئيسي؟",
				q3Chips: ["متوسط (٤٤–٥٠ ر.س)"],
				handoff:
					"تم. أبلغت ماتشو بمسح المطاعم المكسيكية والمشاوي ضمن نطاق ٢ كم في حي حطين، ومقارنة الأسعار ووضوح البطاقات الغذائية.",
			},
		},
	},
};

export interface CompetitorRecord {
	readonly id: string;
	readonly pin: number;
	readonly lat: number;
	readonly lng: number;
	readonly distanceKm: number;
	readonly rating: number;
	readonly reviews: number;
	readonly priceLevel: PriceLevel;
	readonly price: number;
	readonly openHour: number;
	readonly closeHour: number;
	readonly openNow: boolean;
	readonly en: {
		readonly name: string;
		readonly priceLabel: string;
		readonly signature: string;
		readonly hours: string;
		readonly praise: string;
		readonly complaint: string;
	};
	readonly ar: {
		readonly name: string;
		readonly priceLabel: string;
		readonly signature: string;
		readonly hours: string;
		readonly praise: string;
		readonly complaint: string;
	};
}

const SEARCH_SOURCES = {
	places: { en: ["Maps", "Listings"], ar: ["الخرائط", "الأدلة"] },
	reviews: { en: ["Reviews", "Blogs"], ar: ["المراجعات", "المدونات"] },
	prices: { en: ["Menus", "Delivery"], ar: ["القوائم", "التوصيل"] },
	hours: { en: ["Websites", "Social"], ar: ["المواقع", "المنشورات"] },
} as const;

export interface LiveFeedStep {
	readonly sources: Readonly<Record<Locale, readonly [string, string]>>;
	readonly id: string;
	readonly count: number;
	readonly en: { readonly query: string; readonly text: string; readonly unit: string };
	readonly ar: { readonly query: string; readonly text: string; readonly unit: string };
}

export interface ReviewTheme {
	readonly id: string;
	readonly count: number;
	readonly en: string;
	readonly ar: string;
}

export type WebsiteSectionId = "hero" | "story" | "menu" | "location";

export interface GapInsight {
	readonly id: string;
	readonly defaultApplied: boolean;
	readonly targetSection: WebsiteSectionId;
	readonly en: {
		readonly badge: string;
		readonly title: string;
		readonly body: string;
		readonly websiteTag: string;
		readonly websiteHighlight: string;
		readonly websiteWhy: string;
	};
	readonly ar: {
		readonly badge: string;
		readonly title: string;
		readonly body: string;
		readonly websiteTag: string;
		readonly websiteHighlight: string;
		readonly websiteWhy: string;
	};
}

export interface WebsiteSectionBase {
	readonly id: WebsiteSectionId;
	readonly tagTone: "discovery" | "info" | "success" | "default";
	readonly en: {
		readonly label: string;
		readonly tag: string;
		readonly headline: string;
		readonly body?: string;
		readonly cta?: string;
		readonly address?: string;
		readonly hours?: string;
		readonly pickup?: string;
		readonly why: string;
	};
	readonly ar: {
		readonly label: string;
		readonly tag: string;
		readonly headline: string;
		readonly body?: string;
		readonly cta?: string;
		readonly address?: string;
		readonly hours?: string;
		readonly pickup?: string;
		readonly why: string;
	};
}

export interface PathDataset {
	readonly id: MenuKind;
	readonly domain: string;
	/** The owner\'s spot in the district. */
	readonly spot: { readonly lat: number; readonly lng: number };
	readonly radiusKm: number;
	readonly radiusLabel: Record<Locale, string>;
	readonly districtLabel: Record<Locale, string>;
	readonly yourTargetPrice: number;
	readonly yourTargetRating: number;
	readonly areaAvgPrice: number;
	readonly reviewCount: number;
	readonly priceDomain: readonly [number, number];
	readonly hoursStart: number;
	readonly hoursEnd: number;
	readonly yourOpenSpan: { readonly start: number; readonly end: number };
	readonly hoursGap: {
		readonly start: number;
		readonly end: number;
		readonly label: Record<Locale, string>;
	};
	readonly competitors: readonly CompetitorRecord[];
	readonly liveSteps: readonly LiveFeedStep[];
	readonly praiseThemes: readonly ReviewTheme[];
	readonly complaintThemes: readonly ReviewTheme[];
	readonly gaps: readonly GapInsight[];
	readonly websiteSections: readonly WebsiteSectionBase[];
	readonly copy: Record<
		Locale,
		{
			readonly pageTitle: string;
			readonly pageSubtitle: string;
			readonly liveTitle: string;
			readonly liveSubtitle: string;
			readonly liveFeedTitle: string;
			readonly statLabels: {
				readonly competitors: string;
				readonly competitorsFoot: string;
				readonly reviews: string;
				readonly reviewsFoot: string;
				readonly avgPrice: string;
				readonly gap: string;
				readonly gapValue: string;
			};
			readonly liveStats: readonly {
				readonly label: string;
				readonly target: number;
				readonly foot: string;
			}[];
			readonly filterAll: string;
			readonly filterBudget: string;
			readonly filterMid: string;
			readonly filterPremium: string;
			readonly filterOpenNow: string;
			readonly mapTitle: string;
			readonly mapSubtitle: string;
			readonly mapLabel: string;
			readonly yourSpot: string;
			readonly tableTitle: string;
			readonly tableCaption: string;
			readonly tableCols: {
				readonly name: string;
				readonly distance: string;
				readonly rating: string;
				readonly price: string;
				readonly hours: string;
			};
			readonly detailSignature: string;
			readonly detailReviews: string;
			readonly detailHours: string;
			readonly detailPraise: string;
			readonly detailComplaint: string;
			readonly priceChartTitle: string;
			readonly priceChartSubtitle: string;
			readonly scatterTitle: string;
			readonly scatterSubtitle: string;
			readonly scatterXLabel: string;
			readonly scatterYLabel: string;
			readonly hoursTitle: string;
			readonly hoursSubtitle: string;
			readonly hoursCaption: string;
			readonly themesTitle: string;
			readonly themesSubtitle: string;
			readonly praiseHeading: string;
			readonly complaintHeading: string;
			readonly gapsTitle: string;
			readonly gapsSubtitle: string;
			readonly useThis: string;
			readonly usedLabel: string;
			readonly websiteBuildingTitle: string;
			readonly websiteBuildingSubtitle: string;
			readonly websiteDoneTitle: string;
			readonly websiteDoneSubtitle: string;
		}
	>;
}

const BURGERS_DATASET: PathDataset = {
	id: "burgers",
	domain: "nightgriddle.sa",
	spot: { lat: 24.6935, lng: 46.685 },
	radiusKm: 2,
	radiusLabel: { en: "2 km", ar: "٢ كم" },
	districtLabel: { en: "Olaya District", ar: "حي العليا" },
	yourTargetPrice: 34,
	yourTargetRating: 4.65,
	areaAvgPrice: 38,
	reviewCount: 1240,
	priceDomain: [28, 52],
	hoursStart: 11,
	hoursEnd: 3,
	yourOpenSpan: { start: 18, end: 3 },
	hoursGap: {
		start: 1,
		end: 3,
		label: { en: "0 open after 01:00", ar: "لا أحد مفتوح بعد ٠١:٠٠" },
	},
	competitors: [
		{
			id: "griddle",
			pin: 1,
			lat: 24.6953,
			lng: 46.68157,
			distanceKm: 0.4,
			rating: 4.6,
			reviews: 412,
			priceLevel: "mid",
			price: 41,
			openHour: 12,
			closeHour: 1,
			openNow: true,
			en: {
				name: "Griddle & Co.",
				priceLabel: "Mid",
				signature: "Classic Double Smash",
				hours: "12:00 – 01:00",
				praise: "Crispy lacy edges and consistent brioche toast.",
				complaint: "45-minute delivery waits on Thursday nights.",
			},
			ar: {
				name: "غريدل آند كو",
				priceLabel: "متوسط",
				signature: "كلاسيك دبل سماش",
				hours: "١٢:٠٠ – ٠١:٠٠",
				praise: "أطراف مقرمشة وخبز بريوش متقن باستمرار.",
				complaint: "تأخر التوصيل ٤٥ دقيقة في ليالي الخميس.",
			},
		},
		{
			id: "olaya-smash",
			pin: 2,
			lat: 24.69966,
			lng: 46.68644,
			distanceKm: 0.7,
			rating: 4.4,
			reviews: 288,
			priceLevel: "mid",
			price: 38,
			openHour: 13,
			closeHour: 0.5,
			openNow: true,
			en: {
				name: "Olaya Smash House",
				priceLabel: "Mid",
				signature: "Olaya Smash Stack",
				hours: "13:00 – 00:30",
				praise: "Generous portions and house pickles.",
				complaint: "Closes right as late-night orders peak.",
			},
			ar: {
				name: "بيت سماش العليا",
				priceLabel: "متوسط",
				signature: "سماش ستاك العليا",
				hours: "١٣:٠٠ – ٠٠:٣٠",
				praise: "كميات سخية ومخلل محضّر يومياً.",
				complaint: "يغلق مع بداية ذروة طلبات آخر الليل.",
			},
		},
		{
			id: "stack-bun",
			pin: 3,
			lat: 24.68826,
			lng: 46.67577,
			distanceKm: 1.1,
			rating: 4.2,
			reviews: 195,
			priceLevel: "budget",
			price: 32,
			openHour: 11.5,
			closeHour: 0,
			openNow: true,
			en: {
				name: "Stack & Bun",
				priceLabel: "Budget",
				signature: "House Single Burger",
				hours: "11:30 – 00:00",
				praise: "Fast counter pickup and approachable prices.",
				complaint: "Thin single patty; fries arrive lukewarm.",
			},
			ar: {
				name: "ستاك آند بن",
				priceLabel: "اقتصادي",
				signature: "برجر هاوس سنجل",
				hours: "١١:٣٠ – ٠٠:٠٠",
				praise: "استلام سريع وأسعار في متناول الجميع.",
				complaint: "شريحة لحم رفيعة وبطاطس تصل فاترة.",
			},
		},
		{
			id: "copper-grill",
			pin: 4,
			lat: 24.70434,
			lng: 46.68018,
			distanceKm: 1.3,
			rating: 4.7,
			reviews: 164,
			priceLevel: "premium",
			price: 48,
			openHour: 16,
			closeHour: 1,
			openNow: false,
			en: {
				name: "Copper Grill",
				priceLabel: "Premium",
				signature: "Wagyu Brioche Melt",
				hours: "16:00 – 01:00",
				praise: "Standout beef quality and clean packaging.",
				complaint: "SAR 48 without fries feels steep for a weekday.",
			},
			ar: {
				name: "كوبر غريل",
				priceLabel: "فاخر",
				signature: "واغيو بريوش ميلت",
				hours: "١٦:٠٠ – ٠١:٠٠",
				praise: "جودة لحم مميزة وتغليف نظيف.",
				complaint: "٤٨ ر.س بدون بطاطس يعد مرتفعاً لأيام الأسبوع.",
			},
		},
		{
			id: "lane-9",
			pin: 5,
			lat: 24.6955,
			lng: 46.66932,
			distanceKm: 1.6,
			rating: 3.9,
			reviews: 118,
			priceLevel: "budget",
			price: 33,
			openHour: 12,
			closeHour: 23.5,
			openNow: false,
			en: {
				name: "Lane 9 Burgers",
				priceLabel: "Budget",
				signature: "Crispy Smash",
				hours: "12:00 – 23:30",
				praise: "Good value combos for lunch.",
				complaint: "Buns turn soggy in delivery bags; frequent missing sauces.",
			},
			ar: {
				name: "لين ٩ برجر",
				priceLabel: "اقتصادي",
				signature: "كريسبي سماش",
				hours: "١٢:٠٠ – ٢٣:٣٠",
				praise: "وجبات غداء بقيمة مناسبة.",
				complaint: "الخبز يلين في أكياس التوصيل والصلصات تُنسى كثيراً.",
			},
		},
		{
			id: "cedar-patty",
			pin: 6,
			lat: 24.67707,
			lng: 46.67982,
			distanceKm: 1.9,
			rating: 4.5,
			reviews: 63,
			priceLevel: "mid",
			price: 39,
			openHour: 13,
			closeHour: 0.5,
			openNow: true,
			en: {
				name: "Cedar Patty",
				priceLabel: "Mid",
				signature: "Truffle Swiss Melt",
				hours: "13:00 – 00:30",
				praise: "Strong truffle sauce and neat dine-in seating.",
				complaint: "Slow prep times after 22:00.",
			},
			ar: {
				name: "سيدار باتي",
				priceLabel: "متوسط",
				signature: "ترافل سويس ميلت",
				hours: "١٣:٠٠ – ٠٠:٣٠",
				praise: "صلصة ترافل غنية وجلسات داخلية مرتبة.",
				complaint: "بطء التحضير بعد العاشرة مساءً.",
			},
		},
	],
	liveSteps: [
		{
			id: "s1",
			sources: SEARCH_SOURCES.places,
			count: 6,
			en: { query: "burger spots near Olaya District", text: "Mapping burger spots within 2 km of Olaya District", unit: "places" },
			ar: { query: "مطاعم برجر قرب حي العليا", text: "رصد مطاعم برجر ضمن نطاق ٢ كم في حي العليا", unit: "مطاعم" },
		},
		{
			id: "s2",
			sources: SEARCH_SOURCES.reviews,
			count: 1240,
			en: {
				query: "burger reviews, delivery waits",
				text: "Reading customer reviews and grouping themes",
				unit: "reviews",
			},
			ar: {
				query: "مراجعات البرجر وأوقات التوصيل",
				text: "قراءة مراجعات العملاء وتصنيف المواضيع المتكررة",
				unit: "مراجعة",
			},
		},
		{
			id: "s3",
			sources: SEARCH_SOURCES.prices,
			count: 54,
			en: {
				query: "classic burger and add-on prices",
				text: "Comparing prices for menu items and add-ons",
				unit: "items",
			},
			ar: { query: "أسعار البرجر الكلاسيكي والإضافات", text: "مقارنة أسعار أصناف القائمة والإضافات", unit: "صنفاً" },
		},
		{
			id: "s4",
			sources: SEARCH_SOURCES.hours,
			count: 16,
			en: {
				query: "late-night opening hours",
				text: "Checking daily opening hours and late-night coverage",
				unit: "hours/day",
			},
			ar: {
				query: "ساعات العمل في آخر الليل",
				text: "التحقق من ساعات العمل اليومية وتغطية آخر الليل",
				unit: "ساعة يومياً",
			},
		},
	],
	praiseThemes: [
		{ id: "p1", count: 312, en: "“Crispy seared edges on the patty”", ar: "«أطراف مقرمشة ومتماسكة لشريحة اللحم»" },
		{ id: "p2", count: 224, en: "“Soft brioche bun that holds up”", ar: "«خبز بريوش طري يحافظ على قوامه»" },
		{ id: "p3", count: 168, en: "“Fast counter pickup under 10 minutes”", ar: "«استلام سريع من الكاونتر في أقل من ١٠ دقائق»" },
	],
	complaintThemes: [
		{
			id: "c1",
			count: 148,
			en: "“45+ min delivery waits on weekends”",
			ar: "«انتظار التوصيل أكثر من ٤٥ دقيقة في عطلة الأسبوع»",
		},
		{ id: "c2", count: 119, en: "“Soggy buns by the time it arrives”", ar: "«الخبز يلين قبل وصول الطلب»" },
		{ id: "c3", count: 94, en: "“Closed when late-night cravings hit”", ar: "«المطاعم مغلقة عند طلبات آخر الليل»" },
	],
	gaps: [
		{
			id: "gap-late",
			defaultApplied: true,
			targetSection: "hero",
			en: {
				badge: "Hours gap",
				title: "No late-night smash burgers within 2 km",
				body: "Every competitor in Olaya District closes by 01:00. Opening till 03:00 captures the entire post-midnight delivery and pickup window.",
				websiteTag: "Open till 3 am — no one else is",
				websiteHighlight: "Open daily until 03:00 while every nearby burger spot closes by 01:00.",
				websiteWhy:
					"Machu's hours grid found 0 of 6 Olaya District competitors open after 01:00. Leading with late-night hours answers the #1 unmet craving immediately.",
			},
			ar: {
				badge: "فجوة الساعات",
				title: "لا يوجد برجر سماش لآخر الليل ضمن ٢ كم",
				body: "جميع المنافسين في حي العليا يغلقون بحلول ٠١:٠٠. العمل حتى ٠٣:٠٠ يمنحك كامل طلبات ما بعد منتصف الليل.",
				websiteTag: "مفتوح حتى ٣ فجراً — بلا منافس",
				websiteHighlight: "مفتوح يومياً حتى ٠٣:٠٠ بينما يغلق جميع المنافسين في الحي بحلول ٠١:٠٠.",
				websiteWhy:
					"أظهر جدول الساعات لدى ماتشو أن ٠ من ٦ منافسين في حي العليا يفتحون بعد ٠١:٠٠. البدء بساعات آخر الليل يغطي أكبر فجوة في الحي.",
			},
		},
		{
			id: "gap-price",
			defaultApplied: true,
			targetSection: "menu",
			en: {
				badge: "Pricing",
				title: "Average classic burger SAR 38; yours can sit at SAR 34",
				body: "Positioning your Classic Smash at SAR 34 undercuts the area average by 11% while staying above budget single-patty chains.",
				websiteTag: "Priced under the area average",
				websiteHighlight: "Classic Smash at SAR 34 — 11% below the SAR 38 district average.",
				websiteWhy:
					"Area average for a classic burger is SAR 38 (range SAR 32–48). Highlighting Classic Smash at SAR 34 shows clear value before guests tap into the full menu.",
			},
			ar: {
				badge: "التسعير",
				title: "متوسط البرجر ٣٨ ر.س؛ يمكنك التسعير عند ٣٤ ر.س",
				body: "تسعير كلاسيك سماش عند ٣٤ ر.س يضعك أقل من متوسط الحي بنسبة ١١٪ مع الحفاظ على هامش ربحي جيد.",
				websiteTag: "أقل من متوسط أسعار الحي",
				websiteHighlight: "كلاسيك سماش بسعر ٣٤ ر.س — أقل بنسبة ١١٪ من متوسط الحي البالغ ٣٨ ر.س.",
				websiteWhy:
					"متوسط البرجر الكلاسيكي في الحي ٣٨ ر.س. إبراز كلاسيك سماش بسعر ٣٤ ر.س يوضح القيمة مباشرة قبل فتح القائمة الكاملة.",
			},
		},
		{
			id: "gap-speed",
			defaultApplied: false,
			targetSection: "story",
			en: {
				badge: "Operations",
				title: "Complaints about slow delivery at 3 of 6 places",
				body: "148 reviews cite 45+ minute waits and soggy buns. Vented packaging and an 18-minute prep promise stand out immediately.",
				websiteTag: "18-minute prep & vented packaging",
				websiteHighlight: "18-minute prep promise and steam-vented cartons to end 45-minute soggy deliveries.",
				websiteWhy:
					"148 reviews flagged 45+ minute waits and 119 cited soggy buns. Promising 18-minute prep in vented cartons directly answers both complaints.",
			},
			ar: {
				badge: "التشغيل",
				title: "شكاوى من بطء التوصيل لدى ٣ من ٦ منافسين",
				body: "١٤٨ مراجعة تذكر انتظاراً يتجاوز ٤٥ دقيقة. التغليف المهوى والتحضير خلال ١٨ دقيقة يميّزانك فوراً.",
				websiteTag: "تحضير خلال ١٨ دقيقة وتغليف مهوّى",
				websiteHighlight: "وعد تحضير خلال ١٨ دقيقة وعلب مهوّاة لمعالجة شكاوى التأخر والخبز اللين.",
				websiteWhy:
					"ذكرت ١٤٨ مراجعة تأخر التوصيل لأكثر من ٤٥ دقيقة و١١٩ مراجعة شكت من ليونة الخبز. إبراز التحضير خلال ١٨ دقيقة يعالج الشكويين مباشرة.",
			},
		},
	],
	websiteSections: [
		{
			id: "hero",
			tagTone: "discovery",
			en: {
				label: "Hero & late-night promise",
				tag: "Olaya District · Smash burgers",
				headline: "Crisp smash burgers in Olaya District, hot until 3 am",
				body: "Double-seared beef on toasted brioche, made to order from evening through late night. Classic Smash at SAR 34.",
				cta: "Order from interactive menu",
				why: "Positions Night Griddle clearly for Olaya District diners with a direct path to the interactive menu.",
			},
			ar: {
				label: "الواجهة ووعد آخر الليل",
				tag: "حي العليا · برجر سماش",
				headline: "برجر سماش مقرمش في حي العليا، ساخن حتى ٣ فجراً",
				body: "شريحتا لحم محمّرتان على خبز بريوش محمّص، تُحضّر عند الطلب من المساء حتى آخر الليل. كلاسيك سماش بسعر ٣٤ ر.س.",
				cta: "اطلب من القائمة التفاعلية",
				why: "يقدّم نايت غريدل بوضوح لضيوف حي العليا مع مسار مباشر إلى القائمة التفاعلية.",
			},
		},
		{
			id: "story",
			tagTone: "info",
			en: {
				label: "Our craft & packaging",
				tag: "Fixes soggy-bun complaints",
				headline: "Built for the ride home, not just the counter",
				body: "We sear two 90 g patties to a lacy edge, rest them for 20 seconds, and pack every order in steam-vented cartons so the brioche stays crisp across Olaya District.",
				why: "119 customer reviews complained about soggy buns in delivery bags. This block highlights toasted brioche and crisp edges.",
			},
			ar: {
				label: "التحضير والتغليف",
				tag: "يعالج شكوى الخبز اللين",
				headline: "مصمم ليصل مقرمشاً حتى باب بيتك",
				body: "نحمّر شريحتين بوزن ٩٠ جم حتى تتماسك الأطراف، ونغلّف كل طلب في علب بفتحات بخار تحافظ على قوام البريوش في حي العليا.",
				why: "ذكرت ١١٩ مراجعة أن الخبز يلين أثناء التوصيل. يوضح هذا القسم طريقة التحضير والتغليف المهوّى.",
			},
		},
		{
			id: "menu",
			tagTone: "success",
			en: {
				label: "Menu preview",
				tag: "Focused burger lineup",
				headline: "Four focused burgers, made to order",
				why: "Shows the four signature burgers upfront so guests see transparent SAR pricing before customising.",
			},
			ar: {
				label: "معاينة القائمة",
				tag: "تشكيلة برجر مركّزة",
				headline: "أربع وصفات برجر مركّزة، تُحضّر عند الطلب",
				why: "يعرض أبرز أربع وصفات برجر مع أسعار واضحة بالريال قبل فتح التخصيص.",
			},
		},
		{
			id: "location",
			tagTone: "default",
			en: {
				label: "Location & hours",
				tag: "Olaya District · 18:00 – 03:00 daily",
				headline: "Visit or pick up in Olaya District",
				address: "Parkway & Cedar Rd corner, Olaya District",
				hours: "Daily · 18:00 – 03:00",
				pickup: "Counter pickup in 12 min · local delivery in 22 min",
				why: "Shows clear evening-to-late-night hours and a 12-minute counter pickup promise for neighborhood guests.",
			},
			ar: {
				label: "الموقع وساعات العمل",
				tag: "حي العليا، ١٨:٠٠ – ٠٣:٠٠ يومياً",
				headline: "زُرنا أو استلم طلبك في حي العليا",
				address: "تقاطع باركواي وشارع الأرز، حي العليا",
				hours: "يومياً، ١٨:٠٠ – ٠٣:٠٠",
				pickup: "استلام من الفرع خلال ١٢ دقيقة · توصيل داخل الحي خلال ٢٢ دقيقة",
				why: "يبرز ساعات المساء وآخر الليل بوضوح مع وعد الاستلام خلال ١٢ دقيقة لسكان الحي.",
			},
		},
	],
	copy: {
		en: {
			pageTitle: "Olaya District burger market research",
			pageSubtitle: "Conducted by Machu · 2 km radius around Olaya District",
			liveTitle: "Researching Olaya District burger market",
			liveSubtitle: "Machu is scanning maps, delivery apps, social posts and public reviews",
			liveFeedTitle: "Live research activity",
			statLabels: {
				competitors: "Competitors mapped",
				competitorsFoot: "Within 2 km",
				reviews: "Reviews analysed",
				reviewsFoot: "Maps & delivery apps",
				avgPrice: "Avg classic burger",
				gap: "Late-night gap",
				gapValue: "After 01:00",
			},
			liveStats: [
				{ label: "Competitors found", target: 6, foot: "Maps · Olaya District 2 km" },
				{ label: "Reviews read", target: 1240, foot: "Streaming live" },
				{ label: "Menu items compared", target: 54, foot: "Delivery apps" },
				{ label: "Hours windows checked", target: 96, foot: "Detecting gaps…" },
			],
			filterAll: "All prices",
			filterBudget: "Budget",
			filterMid: "Mid",
			filterPremium: "Premium",
			filterOpenNow: "Open now",
			mapTitle: "Who the competitors are",
			mapSubtitle: "Select a pin or row to inspect a competitor",
			mapLabel: "Map of competitors",
			yourSpot: "Your spot",
			tableTitle: "Competitors",
			tableCaption: "District burger competitors",
			tableCols: { name: "Competitor", distance: "Distance", rating: "Rating", price: "Classic", hours: "Hours" },
			detailSignature: "Signature item",
			detailReviews: "Reviews",
			detailHours: "Hours",
			detailPraise: "Customers praise",
			detailComplaint: "Common complaint",
			priceChartTitle: "Comparable classic burger price",
			priceChartSubtitle: "SAR per house burger · your SAR 34 plan compared with nearby competitors",
			scatterTitle: "Price vs rating",
			scatterSubtitle: "Positioning across nearby competitors · solid dot marks your planned spot",
			scatterXLabel: "Classic burger price (SAR)",
			scatterYLabel: "Rating",
			hoursTitle: "When they are open",
			hoursSubtitle: "Hourly coverage from 11:00 to 03:00 · highlighted window has zero local competitors",
			hoursCaption: "Competitor opening hours in Olaya District",
			themesTitle: "What customers say",
			themesSubtitle: "Most repeated themes across 1,240 public reviews",
			praiseHeading: "Top praise",
			complaintHeading: "Top complaints",
			gapsTitle: "The gaps you can own",
			gapsSubtitle: "Pick the insights Angkor should carry straight into your website",
			useThis: "Use this",
			usedLabel: "Applied to website",
			websiteBuildingTitle: "Building your website",
			websiteBuildingSubtitle: "Angkor is assembling your one-page site from Machu's Olaya District research",
			websiteDoneTitle: "Your website is ready",
			websiteDoneSubtitle: "Click any section to inspect why Angkor built it that way",
		},
		ar: {
			pageTitle: "دراسة سوق البرجر في حي العليا",
			pageSubtitle: "أعدّها ماتشو · نطاق ٢ كم حول حي العليا",
			liveTitle: "جاري دراسة سوق البرجر في حي العليا",
			liveSubtitle: "يفحص ماتشو الخرائط وتطبيقات التوصيل ومنشورات الشبكات والمراجعات",
			liveFeedTitle: "نشاط البحث المباشر",
			statLabels: {
				competitors: "المنافسون المرصودون",
				competitorsFoot: "ضمن ٢ كم",
				reviews: "المراجعات المحلّلة",
				reviewsFoot: "خرائط وتوصيل",
				avgPrice: "متوسط البرجر الكلاسيكي",
				gap: "فجوة آخر الليل",
				gapValue: "بعد ٠١:٠٠",
			},
			liveStats: [
				{ label: "المنافسون المرصودون", target: 6, foot: "الخرائط · حي العليا ٢ كم" },
				{ label: "المراجعات المقروءة", target: 1240, foot: "تحديث مباشر" },
				{ label: "الأصناف المقارنة", target: 54, foot: "تطبيقات التوصيل" },
				{ label: "فترات الساعات المفحوصة", target: 96, foot: "رصد الفجوات…" },
			],
			filterAll: "كل الأسعار",
			filterBudget: "اقتصادي",
			filterMid: "متوسط",
			filterPremium: "فاخر",
			filterOpenNow: "مفتوح الآن",
			mapTitle: "من هم المنافسون",
			mapSubtitle: "اختر دبوساً أو صفاً لعرض تفاصيل المنافس",
			mapLabel: "خريطة المنافسين",
			yourSpot: "موقعك المقترح",
			tableTitle: "المنافسون",
			tableCaption: "منافسو البرجر في الحي",
			tableCols: { name: "المنافس", distance: "المسافة", rating: "التقييم", price: "الكلاسيك", hours: "الساعات" },
			detailSignature: "الصنف الأشهر",
			detailReviews: "المراجعات",
			detailHours: "ساعات العمل",
			detailPraise: "ما يمدحه العملاء",
			detailComplaint: "أبرز شكوى",
			priceChartTitle: "مقارنة سعر البرجر الكلاسيكي",
			priceChartSubtitle: "بالريال السعودي · خطتك عند ٣٤ ر.س مقارنة بالمنافسين القريبين",
			scatterTitle: "السعر مقابل التقييم",
			scatterSubtitle: "توزيع المنافسين القريبين · النقطة الداكنة تمثل موقعك المستهدف",
			scatterXLabel: "سعر البرجر الكلاسيكي (ر.س)",
			scatterYLabel: "التقييم",
			hoursTitle: "ساعات عمل المنافسين",
			hoursSubtitle: "التغطية بالساعة من ١١:٠٠ حتى ٠٣:٠٠، الفجوة المظللة بلا منافسين",
			hoursCaption: "ساعات عمل المنافسين في حي العليا",
			themesTitle: "ماذا يقول العملاء",
			themesSubtitle: "أكثر المواضيع تكراراً في ١٬٢٤٠ مراجعة عامة",
			praiseHeading: "أبرز الإشادات",
			complaintHeading: "أبرز الشكاوى",
			gapsTitle: "الفجوات التي يمكنك استثمارها",
			gapsSubtitle: "اختر النتائج التي يبني عليها أنغكور موقعك مباشرة",
			useThis: "اعتماد هذه الميزة",
			usedLabel: "معتمدة في الموقع",
			websiteBuildingTitle: "بناء موقعك الإلكتروني",
			websiteBuildingSubtitle: "يقوم أنغكور ببناء صفحة موقعك اعتماداً على نتائج بحث ماتشو في حي العليا",
			websiteDoneTitle: "موقعك الإلكتروني جاهز",
			websiteDoneSubtitle: "اضغط على أي قسم لمعرفة سبب بنائه بهذا الشكل",
		},
	},
};

const CAFE_DATASET: PathDataset = {
	id: "cafe",
	domain: "dunesroastery.sa",
	spot: { lat: 24.705, lng: 46.703 },
	radiusKm: 2,
	radiusLabel: { en: "2 km", ar: "٢ كم" },
	districtLabel: { en: "As Sulaymaniyah", ar: "حي السليمانية" },
	yourTargetPrice: 22,
	yourTargetRating: 4.7,
	areaAvgPrice: 26,
	reviewCount: 980,
	priceDomain: [16, 34],
	hoursStart: 6,
	hoursEnd: 22,
	yourOpenSpan: { start: 6, end: 22 },
	hoursGap: {
		start: 6,
		end: 8,
		label: { en: "0 open before 08:00", ar: "لا أحد مفتوح قبل ٠٨:٠٠" },
	},
	competitors: [
		{
			id: "roast-loom",
			pin: 1,
			lat: 24.70691,
			lng: 46.7009,
			distanceKm: 0.3,
			rating: 4.6,
			reviews: 318,
			priceLevel: "mid",
			price: 26,
			openHour: 8,
			closeHour: 22,
			openNow: true,
			en: {
				name: "Roast & Loom",
				priceLabel: "Mid",
				signature: "Iced Oat Matcha",
				hours: "08:00 – 22:00",
				praise: "Smooth ceremonial matcha and calm seating.",
				complaint: "Opens too late for the 7 am office rush.",
			},
			ar: {
				name: "روست آند لوم",
				priceLabel: "متوسط",
				signature: "ماتشا مثلجة بالشوفان",
				hours: "٠٨:٠٠ – ٢٢:٠٠",
				praise: "ماتشا ناعمة وجلسات هادئة للعمل.",
				complaint: "يفتح متأخراً عن ذروة السابعة صباحاً.",
			},
		},
		{
			id: "amber-pour",
			pin: 2,
			lat: 24.70903,
			lng: 46.70695,
			distanceKm: 0.6,
			rating: 4.5,
			reviews: 242,
			priceLevel: "premium",
			price: 31,
			openHour: 9,
			closeHour: 22,
			openNow: true,
			en: {
				name: "Amber Pour",
				priceLabel: "Premium",
				signature: "Single-Origin Cortado",
				hours: "09:00 – 22:00",
				praise: "Balanced espresso dial-in and bright pastries.",
				complaint: "Oat milk surcharge adds SAR 5 on every cup.",
			},
			ar: {
				name: "أمبر بور",
				priceLabel: "فاخر",
				signature: "كورتادو أحادي المصدر",
				hours: "٠٩:٠٠ – ٢٢:٠٠",
				praise: "إسبريسو متوازن ومخبوزات طازجة.",
				complaint: "رسوم حليب الشوفان تضيف ٥ ر.س لكل كوب.",
			},
		},
		{
			id: "quiet-kettle",
			pin: 3,
			lat: 24.69854,
			lng: 46.69764,
			distanceKm: 0.9,
			rating: 4.2,
			reviews: 174,
			priceLevel: "budget",
			price: 19,
			openHour: 8,
			closeHour: 21,
			openNow: true,
			en: {
				name: "Quiet Kettle",
				priceLabel: "Budget",
				signature: "Cardamom Karak",
				hours: "08:00 – 21:00",
				praise: "Warm karak tea at everyday prices.",
				complaint: "No decaf or low-sweetness options.",
			},
			ar: {
				name: "الغلاية الهادئة",
				priceLabel: "اقتصادي",
				signature: "كرك بالهيل",
				hours: "٠٨:٠٠ – ٢١:٠٠",
				praise: "شاي كرك دافئ بأسعار يومية مناسبة.",
				complaint: "لا تتوفر خيارات بدون كافيين أو بسكر خفيف.",
			},
		},
		{
			id: "cedar-matcha",
			pin: 4,
			lat: 24.70017,
			lng: 46.71362,
			distanceKm: 1.2,
			rating: 4.7,
			reviews: 126,
			priceLevel: "premium",
			price: 32,
			openHour: 10,
			closeHour: 22,
			openNow: false,
			en: {
				name: "Cedar Matcha Bar",
				priceLabel: "Premium",
				signature: "Whisked Uji Matcha",
				hours: "10:00 – 22:00",
				praise: "Vibrant matcha colour and neat cups.",
				complaint: "15-minute morning queues with only one whisk station.",
			},
			ar: {
				name: "بار ماتشا الأرز",
				priceLabel: "فاخر",
				signature: "ماتشا أوجي مخفوقة",
				hours: "١٠:٠٠ – ٢٢:٠٠",
				praise: "لون ماتشا غني وأكواب أنيقة.",
				complaint: "طوابير ١٥ دقيقة صباحاً بسبب محطة تحضير واحدة.",
			},
		},
		{
			id: "dawn-cup",
			pin: 5,
			lat: 24.71415,
			lng: 46.69209,
			distanceKm: 1.5,
			rating: 4.0,
			reviews: 78,
			priceLevel: "budget",
			price: 20,
			openHour: 8.5,
			closeHour: 20,
			openNow: false,
			en: {
				name: "Dawn Cup",
				priceLabel: "Budget",
				signature: "Classic Iced Latte",
				hours: "08:30 – 20:00",
				praise: "Quick walk-up window.",
				complaint: "Overly sweet syrups and inconsistent ice levels.",
			},
			ar: {
				name: "كوب الفجر",
				priceLabel: "اقتصادي",
				signature: "لاتيه مثلج كلاسيكي",
				hours: "٠٨:٣٠ – ٢٠:٠٠",
				praise: "نافذة استلام سريعة.",
				complaint: "نكهات حلوة أكثر من اللازم وكمية ثلج غير ثابتة.",
			},
		},
		{
			id: "stone-steam",
			pin: 6,
			lat: 24.68964,
			lng: 46.70863,
			distanceKm: 1.8,
			rating: 4.4,
			reviews: 42,
			priceLevel: "mid",
			price: 25,
			openHour: 9,
			closeHour: 22,
			openNow: true,
			en: {
				name: "Stone & Steam",
				priceLabel: "Mid",
				signature: "Honey Oat Latte",
				hours: "09:00 – 22:00",
				praise: "Friendly baristas and reliable Wi-Fi.",
				complaint: "Limited cold tea selection in summer.",
			},
			ar: {
				name: "ستون آند ستيم",
				priceLabel: "متوسط",
				signature: "لاتيه العسل والشوفان",
				hours: "٠٩:٠٠ – ٢٢:٠٠",
				praise: "فريق ودود وإنترنت مستقر للعمل.",
				complaint: "خيارات محدودة من الشاي البارد صيفاً.",
			},
		},
	],
	liveSteps: [
		{
			id: "s1",
			sources: SEARCH_SOURCES.places,
			count: 6,
			en: { query: "specialty cafés near As Sulaymaniyah", text: "Mapping specialty cafés within 2 km of As Sulaymaniyah", unit: "places" },
			ar: { query: "مقاهٍ مختصة قرب حي السليمانية", text: "رصد مقاهٍ مختصة ضمن نطاق ٢ كم في حي السليمانية", unit: "مقاهٍ" },
		},
		{
			id: "s2",
			sources: SEARCH_SOURCES.reviews,
			count: 980,
			en: { query: "café reviews, taste notes", text: "Reading guest reviews and grouping taste notes", unit: "reviews" },
			ar: { query: "مراجعات المقاهي وملاحظات الذوق", text: "قراءة مراجعات الزوّار وتصنيف ملاحظات الذوق والخدمة", unit: "مراجعة" },
		},
		{
			id: "s3",
			sources: SEARCH_SOURCES.prices,
			count: 42,
			en: { query: "coffee, matcha and karak prices", text: "Comparing coffee, matcha and karak prices", unit: "items" },
			ar: { query: "أسعار القهوة والماتشا والكرك", text: "مقارنة أسعار القهوة والماتشا والكرك", unit: "مشروباً" },
		},
		{
			id: "s4",
			sources: SEARCH_SOURCES.hours,
			count: 16,
			en: { query: "morning opening hours", text: "Checking morning opening hours from 06:00 onward", unit: "hours/day" },
			ar: { query: "ساعات الفتح الصباحية", text: "التحقق من ساعات الفتح الصباحية بدءاً من ٠٦:٠٠", unit: "ساعة يومياً" },
		},
	],
	praiseThemes: [
		{ id: "p1", count: 246, en: "“Smooth matcha without bitterness”", ar: "«ماتشا ناعمة بلا مرارة»" },
		{ id: "p2", count: 184, en: "“Exact sweetness and milk customisation”", ar: "«تخصيص دقيق للحلاوة ونوع الحليب»" },
		{ id: "p3", count: 132, en: "“Ready at the pickup shelf in 4 minutes”", ar: "«جاهز على رف الاستلام خلال ٤ دقائق»" },
	],
	complaintThemes: [
		{ id: "c1", count: 138, en: "“Nothing opens before 8 am for commuters”", ar: "«لا يوجد مقهى يفتح قبل الثامنة صباحاً»" },
		{ id: "c2", count: 96, en: "“Steep extra charges for oat milk”", ar: "«رسوم إضافية مرتفعة لحليب الشوفان»" },
		{ id: "c3", count: 74, en: "“Slow morning queues before 9 am”", ar: "«طوابير صباحية بطيئة قبل التاسعة»" },
	],
	gaps: [
		{
			id: "gap-early",
			defaultApplied: true,
			targetSection: "hero",
			en: {
				badge: "Hours gap",
				title: "Zero cafés open between 06:00 and 08:00",
				body: "Every nearby café in As Sulaymaniyah opens at 08:00 or later. Opening at 06:00 wins the entire commuter coffee and karak window.",
				websiteTag: "Open from 6 am — first cup in the district",
				websiteHighlight: "Serving from 06:00 daily while every nearby café opens at 08:00 or later.",
				websiteWhy:
					"Machu's hours grid found 0 of 6 As Sulaymaniyah cafés open before 08:00. Leading with 06:00 opening directly serves early commuters.",
			},
			ar: {
				badge: "فجوة الساعات",
				title: "لا يوجد مقهى مفتوح بين ٠٦:٠٠ و٠٨:٠٠",
				body: "جميع المقاهي القريبة في حي السليمانية تفتح الساعة ٠٨:٠٠ أو بعدها. الفتح عند ٠٦:٠٠ يمنحك كامل ذروة الصباح.",
				websiteTag: "نفتح من ٦ صباحاً — أول كوب في الحي",
				websiteHighlight: "نستقبلك من ٠٦:٠٠ يومياً بينما تفتح بقية مقاهي الحي عند ٠٨:٠٠ أو بعدها.",
				websiteWhy:
					"أظهر جدول الساعات لدى ماتشو أن ٠ من ٦ مقاهٍ في حي السليمانية تفتح قبل ٠٨:٠٠. البدء بساعة الفتح المبكرة يخدم موظفي الصباح فوراً.",
			},
		},
		{
			id: "gap-price",
			defaultApplied: true,
			targetSection: "menu",
			en: {
				badge: "Pricing",
				title: "Area latte average SAR 26; your menu starts at SAR 16",
				body: "Clear SAR 22 signature drinks with honest milk and sweetness options sit 15% under the As Sulaymaniyah average.",
				websiteTag: "Honest pricing under the district average",
				websiteHighlight: "Signature drinks around SAR 22 — 15% below the SAR 26 district average.",
				websiteWhy:
					"The average specialty drink in As Sulaymaniyah is SAR 26. Showing transparent prices and milk choices builds trust before ordering.",
			},
			ar: {
				badge: "التسعير",
				title: "متوسط اللاتيه ٢٦ ر.س؛ وقائمتك تبدأ من ١٦ ر.س",
				body: "مشروبات مميزة بمتوسط ٢٢ ر.س مع خيارات واضحة للحليب والحلاوة أقل بنسبة ١٥٪ من متوسط حي السليمانية.",
				websiteTag: "تسعير واضح أقل من متوسط الحي",
				websiteHighlight: "مشروبات مميزة حول ٢٢ ر.س — أقل بنسبة ١٥٪ من متوسط الحي البالغ ٢٦ ر.س.",
				websiteWhy:
					"متوسط المشروب المختص في حي السليمانية ٢٦ ر.س. عرض الأسعار وخيارات الحليب بشفافية يشجّع على الطلب السريع.",
			},
		},
		{
			id: "gap-custom",
			defaultApplied: false,
			targetSection: "story",
			en: {
				badge: "Experience",
				title: "Guests want sweetness, milk and caffeine control",
				body: "96 reviews mention steep milk surcharges and overly sweet drinks. Tap-to-pick sweetness and caffeine controls make every cup predictable.",
				websiteTag: "Dialed sweetness, milk & caffeine",
				websiteHighlight: "Every drink lets guests pick temperature, milk, sweetness, and caffeine with no surprise fees.",
				websiteWhy:
					"96 guest reviews complained about overly sweet syrups and hidden milk fees. Putting customisation front and centre answers both.",
			},
			ar: {
				badge: "التجربة",
				title: "الضيوف يريدون تحكماً بالحلاوة والحليب والكافيين",
				body: "تذكر ٩٦ مراجعة رسوماً مرتفعة للحليب وحلاوة زائدة. اختيار درجة الحلاوة والكافيين بلمسة واحدة يضمن كوباً متقناً كل مرة.",
				websiteTag: "تحكم دقيق بالحلاوة والحليب والكافيين",
				websiteHighlight: "كل مشروب يتيح اختيار الحرارة والحليب والحلاوة والكافيين بوضوح دون رسوم مفاجئة.",
				websiteWhy:
					"اشتكت ٩٦ مراجعة من الحلاوة الزائدة ورسوم الحليب. إبراز التخصيص الدقيق يعالج هاتين النقطتين مباشرة.",
			},
		},
	],
	websiteSections: [
		{
			id: "hero",
			tagTone: "discovery",
			en: {
				label: "Hero & morning promise",
				tag: "As Sulaymaniyah · Specialty café",
				headline: "Small-batch coffee, matcha and karak from 6 am",
				body: "Whisked matcha, cardamom karak, and balanced espresso poured fast for As Sulaymaniyah mornings.",
				cta: "Order from interactive menu",
				why: "Introduces Dunes Roastery with its signature drinks and a direct button into the interactive kiosk.",
			},
			ar: {
				label: "الواجهة ووعد الصباح",
				tag: "حي السليمانية · مقهى مختص",
				headline: "قهوة مختصة وماتشا وكرك من ٦ صباحاً",
				body: "ماتشا مخفوقة وكرك بالهيل وإسبريسو متوازن يُحضّر بسرعة لصباح حي السليمانية.",
				cta: "اطلب من القائمة التفاعلية",
				why: "يعرّف بمحمصة الكثبان ومشروباتها المميزة مع زر مباشر إلى القائمة التفاعلية.",
			},
		},
		{
			id: "story",
			tagTone: "info",
			en: {
				label: "Craft & customisation",
				tag: "4-minute pickup shelf",
				headline: "Poured to your exact sweetness and milk",
				body: "Dual espresso and matcha bars keep morning orders moving in under four minutes without rushing the cup.",
				why: "Addresses the morning queue complaints found in As Sulaymaniyah reviews.",
			},
			ar: {
				label: "الحرفية والتخصيص",
				tag: "رف استلام خلال ٤ دقائق",
				headline: "يُحضّر بدرجة الحلاوة ونوع الحليب الذي تفضّله",
				body: "محطتان منفصلتان للإسبريسو والماتشا تحافظان على سرعة التحضير خلال أربع دقائق دون التنازل عن الجودة.",
				why: "يعالج شكاوى الطوابير الصباحية التي رصدها البحث في حي السليمانية.",
			},
		},
		{
			id: "menu",
			tagTone: "success",
			en: {
				label: "Drink preview",
				tag: "Five focused drinks",
				headline: "Matcha, karak, espresso and iced tea",
				why: "Shows the core five drinks with clear SAR pricing before guests customise milk, ice, or sweetness.",
			},
			ar: {
				label: "معاينة المشروبات",
				tag: "خمسة مشروبات مركّزة",
				headline: "ماتشا وكرك وإسبريسو وشاي مثلج",
				why: "يعرض المشروبات الخمسة الأساسية بأسعار واضحة قبل تخصيص الحليب أو الثلج أو الحلاوة.",
			},
		},
		{
			id: "location",
			tagTone: "default",
			en: {
				label: "Location & hours",
				tag: "As Sulaymaniyah · 06:00 – 22:00 daily",
				headline: "Stop by As Sulaymaniyah",
				address: "Courtyard Lane & North Walk, As Sulaymaniyah",
				hours: "Daily · 06:00 – 22:00",
				pickup: "Pickup shelf ready in 4 min · local delivery in 18 min",
				why: "Highlights the 06:00 opening time and fast commuter pickup.",
			},
			ar: {
				label: "الموقع وساعات العمل",
				tag: "حي السليمانية، ٠٦:٠٠ – ٢٢:٠٠ يومياً",
				headline: "توقف لدينا في حي السليمانية",
				address: "ممر الفناء والممشى الشمالي، حي السليمانية",
				hours: "يومياً، ٠٦:٠٠ – ٢٢:٠٠",
				pickup: "رف الاستلام جاهز خلال ٤ دقائق · توصيل محلي خلال ١٨ دقيقة",
				why: "يوضح ساعة الفتح المبكرة عند ٠٦:٠٠ وسرعة الاستلام للصباح.",
			},
		},
	],
	copy: {
		en: {
			pageTitle: "As Sulaymaniyah café market research",
			pageSubtitle: "Conducted by Machu · 2 km radius around As Sulaymaniyah",
			liveTitle: "Researching As Sulaymaniyah café market",
			liveSubtitle: "Machu is scanning maps, delivery apps, social posts and public reviews",
			liveFeedTitle: "Live research activity",
			statLabels: {
				competitors: "Competitors mapped",
				competitorsFoot: "Within 2 km",
				reviews: "Reviews analysed",
				reviewsFoot: "Maps & delivery apps",
				avgPrice: "Avg signature drink",
				gap: "Morning gap",
				gapValue: "06:00 – 08:00",
			},
			liveStats: [
				{ label: "Competitors found", target: 6, foot: "Maps · As Sulaymaniyah 2 km" },
				{ label: "Reviews read", target: 980, foot: "Streaming live" },
				{ label: "Drinks compared", target: 42, foot: "Delivery apps" },
				{ label: "Hours windows checked", target: 96, foot: "Detecting gaps…" },
			],
			filterAll: "All prices",
			filterBudget: "Budget",
			filterMid: "Mid",
			filterPremium: "Premium",
			filterOpenNow: "Open now",
			mapTitle: "Who the competitors are",
			mapSubtitle: "Select a pin or row to inspect a competitor",
			mapLabel: "Map of competitors",
			yourSpot: "Your spot",
			tableTitle: "Competitors",
			tableCaption: "District café competitors",
			tableCols: { name: "Competitor", distance: "Distance", rating: "Rating", price: "Signature", hours: "Hours" },
			detailSignature: "Signature drink",
			detailReviews: "Reviews",
			detailHours: "Hours",
			detailPraise: "Customers praise",
			detailComplaint: "Common complaint",
			priceChartTitle: "Comparable signature drink price",
			priceChartSubtitle: "SAR per house latte or matcha · your SAR 22 plan compared with nearby cafés",
			scatterTitle: "Price vs rating",
			scatterSubtitle: "Positioning across nearby cafés · solid dot marks your planned spot",
			scatterXLabel: "Signature drink price (SAR)",
			scatterYLabel: "Rating",
			hoursTitle: "When they are open",
			hoursSubtitle: "Hourly coverage from 06:00 to 22:00 · highlighted window has zero local competitors",
			hoursCaption: "Competitor opening hours in As Sulaymaniyah",
			themesTitle: "What customers say",
			themesSubtitle: "Most repeated themes across 980 public reviews",
			praiseHeading: "Top praise",
			complaintHeading: "Top complaints",
			gapsTitle: "The gaps you can own",
			gapsSubtitle: "Pick the insights Angkor should carry straight into your website",
			useThis: "Use this",
			usedLabel: "Applied to website",
			websiteBuildingTitle: "Building your website",
			websiteBuildingSubtitle: "Angkor is assembling your one-page site from Machu's As Sulaymaniyah research",
			websiteDoneTitle: "Your website is ready",
			websiteDoneSubtitle: "Click any section to inspect why Angkor built it that way",
		},
		ar: {
			pageTitle: "دراسة سوق المقاهي في حي السليمانية",
			pageSubtitle: "أعدّها ماتشو · نطاق ٢ كم حول حي السليمانية",
			liveTitle: "جاري دراسة سوق المقاهي في حي السليمانية",
			liveSubtitle: "يفحص ماتشو الخرائط وتطبيقات التوصيل ومنشورات الشبكات والمراجعات",
			liveFeedTitle: "نشاط البحث المباشر",
			statLabels: {
				competitors: "المنافسون المرصودون",
				competitorsFoot: "ضمن ٢ كم",
				reviews: "المراجعات المحلّلة",
				reviewsFoot: "خرائط وتوصيل",
				avgPrice: "متوسط المشروب المميز",
				gap: "فجوة الصباح",
				gapValue: "٠٦:٠٠ – ٠٨:٠٠",
			},
			liveStats: [
				{ label: "المنافسون المرصودون", target: 6, foot: "الخرائط · حي السليمانية ٢ كم" },
				{ label: "المراجعات المقروءة", target: 980, foot: "تحديث مباشر" },
				{ label: "المشروبات المقارنة", target: 42, foot: "تطبيقات التوصيل" },
				{ label: "فترات الساعات المفحوصة", target: 96, foot: "رصد الفجوات…" },
			],
			filterAll: "كل الأسعار",
			filterBudget: "اقتصادي",
			filterMid: "متوسط",
			filterPremium: "فاخر",
			filterOpenNow: "مفتوح الآن",
			mapTitle: "من هم المنافسون",
			mapSubtitle: "اختر دبوساً أو صفاً لعرض تفاصيل المنافس",
			mapLabel: "خريطة المنافسين",
			yourSpot: "موقعك المقترح",
			tableTitle: "المنافسون",
			tableCaption: "منافسو المقاهي في الحي",
			tableCols: { name: "المنافس", distance: "المسافة", rating: "التقييم", price: "المشروب", hours: "الساعات" },
			detailSignature: "المشروب الأشهر",
			detailReviews: "المراجعات",
			detailHours: "ساعات العمل",
			detailPraise: "ما يمدحه العملاء",
			detailComplaint: "أبرز شكوى",
			priceChartTitle: "مقارنة سعر المشروب المميز",
			priceChartSubtitle: "بالريال السعودي · خطتك عند ٢٢ ر.س مقارنة بالمقاهي القريبة",
			scatterTitle: "السعر مقابل التقييم",
			scatterSubtitle: "توزيع المقاهي القريبة · النقطة الداكنة تمثل موقعك المستهدف",
			scatterXLabel: "سعر المشروب المميز (ر.س)",
			scatterYLabel: "التقييم",
			hoursTitle: "ساعات عمل المنافسين",
			hoursSubtitle: "التغطية بالساعة من ٠٦:٠٠ حتى ٢٢:٠٠، الفجوة المظللة بلا منافسين",
			hoursCaption: "ساعات عمل المنافسين في حي السليمانية",
			themesTitle: "ماذا يقول العملاء",
			themesSubtitle: "أكثر المواضيع تكراراً في ٩٨٠ مراجعة عامة",
			praiseHeading: "أبرز الإشادات",
			complaintHeading: "أبرز الشكاوى",
			gapsTitle: "الفجوات التي يمكنك استثمارها",
			gapsSubtitle: "اختر النتائج التي يبني عليها أنغكور موقعك مباشرة",
			useThis: "اعتماد هذه الميزة",
			usedLabel: "معتمدة في الموقع",
			websiteBuildingTitle: "بناء موقعك الإلكتروني",
			websiteBuildingSubtitle: "يقوم أنغكور ببناء صفحة موقعك اعتماداً على نتائج بحث ماتشو في حي السليمانية",
			websiteDoneTitle: "موقعك الإلكتروني جاهز",
			websiteDoneSubtitle: "اضغط على أي قسم لمعرفة سبب بنائه بهذا الشكل",
		},
	},
};

const CANTINA_DATASET: PathDataset = {
	id: "cantina",
	domain: "solcomal.sa",
	spot: { lat: 24.764, lng: 46.601 },
	radiusKm: 2,
	radiusLabel: { en: "2 km", ar: "٢ كم" },
	districtLabel: { en: "Hittin", ar: "حي حطين" },
	yourTargetPrice: 46,
	yourTargetRating: 4.65,
	areaAvgPrice: 52,
	reviewCount: 860,
	priceDomain: [34, 68],
	hoursStart: 12,
	hoursEnd: 24,
	yourOpenSpan: { start: 12, end: 0 },
	hoursGap: {
		start: 14,
		end: 17,
		label: { en: "0 open 14:00 – 17:00", ar: "لا أحد مفتوح ١٤:٠٠ – ١٧:٠٠" },
	},
	competitors: [
		{
			id: "mesa-verde",
			pin: 1,
			lat: 24.76671,
			lng: 46.59839,
			distanceKm: 0.4,
			rating: 4.5,
			reviews: 274,
			priceLevel: "mid",
			price: 52,
			openHour: 17,
			closeHour: 0,
			openNow: true,
			en: {
				name: "Mesa Verde Grill",
				priceLabel: "Mid",
				signature: "Braised Beef Tacos",
				hours: "17:00 – 00:00",
				praise: "Deep slow-braised flavours and warm tortillas.",
				complaint: "No clear allergen notes for sesame or nuts on the menu.",
			},
			ar: {
				name: "ميسا فيردي غريل",
				priceLabel: "متوسط",
				signature: "تاكو لحم مطهو ببطء",
				hours: "١٧:٠٠ – ٠٠:٠٠",
				praise: "نكهات غنية وتورتيلا دافئة.",
				complaint: "لا توجد ملاحظات واضحة لمسببات حساسية السمسم والمكسرات.",
			},
		},
		{
			id: "baja-ember",
			pin: 2,
			lat: 24.76968,
			lng: 46.60586,
			distanceKm: 0.8,
			rating: 4.6,
			reviews: 210,
			priceLevel: "premium",
			price: 62,
			openHour: 18,
			closeHour: 0,
			openNow: true,
			en: {
				name: "Baja Ember",
				priceLabel: "Premium",
				signature: "Charred Mole Chicken",
				hours: "18:00 – 00:00",
				praise: "Rich house mole and attentive table service.",
				complaint: "Closed during midday and late-lunch hours.",
			},
			ar: {
				name: "باها إمبر",
				priceLabel: "فاخر",
				signature: "دجاج مولي مشوي",
				hours: "١٨:٠٠ – ٠٠:٠٠",
				praise: "صلصة مولي غنية وخدمة طاولات مميزة.",
				complaint: "مغلق طوال فترة الظهر والغداء المتأخر.",
			},
		},
		{
			id: "cactus-lime",
			pin: 3,
			lat: 24.75711,
			lng: 46.59463,
			distanceKm: 1.0,
			rating: 4.1,
			reviews: 152,
			priceLevel: "budget",
			price: 38,
			openHour: 12,
			closeHour: 14,
			openNow: false,
			en: {
				name: "Cactus & Lime",
				priceLabel: "Budget",
				signature: "Street Corn Bowl",
				hours: "12:00 – 14:00",
				praise: "Bright lime salsa and quick lunch bowls.",
				complaint: "Closes right at 14:00 and skips dinner.",
			},
			ar: {
				name: "كاكتوس آند لايم",
				priceLabel: "اقتصادي",
				signature: "وعاء الذرة المشوية",
				hours: "١٢:٠٠ – ١٤:٠٠",
				praise: "صلصة ليمون منعشة ووجبات غداء سريعة.",
				complaint: "يغلق عند ١٤:٠٠ ولا يقدّم خدمة العشاء.",
			},
		},
		{
			id: "comal-house",
			pin: 4,
			lat: 24.76002,
			lng: 46.61415,
			distanceKm: 1.4,
			rating: 4.7,
			reviews: 108,
			priceLevel: "premium",
			price: 64,
			openHour: 17,
			closeHour: 23.5,
			openNow: true,
			en: {
				name: "Comal House",
				priceLabel: "Premium",
				signature: "Heirloom Masa Tacos",
				hours: "17:00 – 23:30",
				praise: "Freshly pressed corn tortillas.",
				complaint: "Guests have to ask staff which dishes are nut-free.",
			},
			ar: {
				name: "بيت كومال",
				priceLabel: "فاخر",
				signature: "تاكو ذرة طازجة",
				hours: "١٧:٠٠ – ٢٣:٣٠",
				praise: "تورتيلا ذرة تُحضر طازجة عند الطلب.",
				complaint: "يضطر الضيوف لسؤال الطاقم عن الأطباق الخالية من المكسرات.",
			},
		},
		{
			id: "saffron-tortilla",
			pin: 5,
			lat: 24.77289,
			lng: 46.5873,
			distanceKm: 1.7,
			rating: 4.0,
			reviews: 68,
			priceLevel: "budget",
			price: 42,
			openHour: 17.5,
			closeHour: 23,
			openNow: false,
			en: {
				name: "Saffron Tortilla",
				priceLabel: "Budget",
				signature: "Crispy Quesadilla",
				hours: "17:30 – 23:00",
				praise: "Good family share platters.",
				complaint: "Limited vegan and gluten-free choices.",
			},
			ar: {
				name: "زعفران تورتيلا",
				priceLabel: "اقتصادي",
				signature: "كاساديا مقرمشة",
				hours: "١٧:٣٠ – ٢٣:٠٠",
				praise: "أطباق مشاركة مناسبة للعائلات.",
				complaint: "خيارات محدودة للنباتيين والخالية من الغلوتين.",
			},
		},
		{
			id: "norte-kitchen",
			pin: 6,
			lat: 24.74742,
			lng: 46.60556,
			distanceKm: 1.9,
			rating: 4.4,
			reviews: 48,
			priceLevel: "mid",
			price: 54,
			openHour: 17,
			closeHour: 0,
			openNow: true,
			en: {
				name: "Norte Kitchen",
				priceLabel: "Mid",
				signature: "Birria Dip Plate",
				hours: "17:00 – 00:00",
				praise: "Rich consommé and tender beef.",
				complaint: "Heavy spice defaults with no mild toggle.",
			},
			ar: {
				name: "مطبخ نورتي",
				priceLabel: "متوسط",
				signature: "طبق بيريا مع المرق",
				hours: "١٧:٠٠ – ٠٠:٠٠",
				praise: "مرق غني ولحم طري.",
				complaint: "الحرارة مرتفعة افتراضياً دون خيار هادئ.",
			},
		},
	],
	liveSteps: [
		{
			id: "s1",
			sources: SEARCH_SOURCES.places,
			count: 6,
			en: { query: "Mexican spots near Hittin", text: "Mapping cantina spots within 2 km of Hittin", unit: "places" },
			ar: { query: "مطاعم مكسيكية قرب حي حطين", text: "رصد مطاعم مكسيكية ضمن نطاق ٢ كم في حي حطين", unit: "مطاعم" },
		},
		{
			id: "s2",
			sources: SEARCH_SOURCES.reviews,
			count: 860,
			en: { query: "cantina reviews, allergens", text: "Reading reviews for flavour and allergen feedback", unit: "reviews" },
			ar: { query: "مراجعات المطاعم المكسيكية والحساسية", text: "قراءة المراجعات لرصد الملاحظات عن النكهة والحساسية", unit: "مراجعة" },
		},
		{
			id: "s3",
			sources: SEARCH_SOURCES.prices,
			count: 48,
			en: { query: "taco, mole and dessert prices", text: "Comparing taco, mole and dessert prices", unit: "items" },
			ar: { query: "أسعار التاكو والمولي والحلويات", text: "مقارنة أسعار التاكو والمولي والحلويات", unit: "صنفاً" },
		},
		{
			id: "s4",
			sources: SEARCH_SOURCES.hours,
			count: 12,
			en: { query: "midday and evening hours", text: "Checking midday and evening opening coverage", unit: "hours/day" },
			ar: { query: "ساعات الظهر والمساء", text: "التحقق من تغطية ساعات الظهر والمساء", unit: "ساعة يومياً" },
		},
	],
	praiseThemes: [
		{ id: "p1", count: 214, en: "“Fresh corn tortillas and slow-braised beef”", ar: "«تورتيلا ذرة طازجة ولحم مطهو ببطء»" },
		{ id: "p2", count: 162, en: "“Warm churros and tres leches for sharing”", ar: "«تشوروز دافئ وتريس ليتشيز للمشاركة»" },
		{ id: "p3", count: 118, en: "“Generous salsas and lime on the side”", ar: "«صلصات سخية وليمون طازج جانبي»" },
	],
	complaintThemes: [
		{ id: "c1", count: 134, en: "“No allergen labels for nuts or sesame in mole”", ar: "«لا توجد بطاقات حساسية للمكسرات أو السمسم في المولي»" },
		{ id: "c2", count: 98, en: "“Closed between 14:00 and 17:00 for late lunch”", ar: "«مغلق بين ١٤:٠٠ و١٧:٠٠ في وقت الغداء المتأخر»" },
		{ id: "c3", count: 72, en: "“Hard to tell which dishes are Halal or vegan”", ar: "«صعوبة معرفة الأطباق الحلال أو النباتية»" },
	],
	gaps: [
		{
			id: "gap-midday",
			defaultApplied: true,
			targetSection: "hero",
			en: {
				badge: "Hours gap",
				title: "No cantina open between 14:00 and 17:00",
				body: "Five of six spots open only at dinner and the sixth closes at 14:00. All-day service from 12:00 captures late lunches.",
				websiteTag: "All-day kitchen · 12:00 – 00:00",
				websiteHighlight: "Open straight through 14:00–17:00 when every other Hittin cantina is closed.",
				websiteWhy:
					"Machu's hours grid found 0 of 6 cantina spots open between 14:00 and 17:00. All-day service fills the entire late-lunch window.",
			},
			ar: {
				badge: "فجوة الساعات",
				title: "لا يوجد مطعم مكسيكي مفتوح بين ١٤:٠٠ و١٧:٠٠",
				body: "خمسة من ستة منافسين يفتحون للعشاء فقط والسادس يغلق عند ١٤:٠٠. الخدمة طوال اليوم من ١٢:٠٠ تغطي الغداء المتأخر.",
				websiteTag: "مطبخ مفتوح طوال اليوم، ١٢:٠٠ – ٠٠:٠٠",
				websiteHighlight: "مفتوح خلال ١٤:٠٠–١٧:٠٠ بينما تغلق جميع المطاعم المكسيكية الأخرى في الحي.",
				websiteWhy:
					"أظهر جدول الساعات لدى ماتشو أن ٠ من ٦ منافسين يفتحون بين ١٤:٠٠ و١٧:٠٠. الخدمة طوال اليوم تملأ فجوة الغداء المتأخر بالكامل.",
			},
		},
		{
			id: "gap-price",
			defaultApplied: true,
			targetSection: "menu",
			en: {
				badge: "Pricing",
				title: "Area main average SAR 52; your Birria Tacos sit at SAR 46",
				body: "Pricing signature plates around SAR 46 stays 12% under the Hittin average without cutting portions.",
				websiteTag: "12% below the Hittin average",
				websiteHighlight: "Signature Birria Tacos at SAR 46 versus the SAR 52 district average.",
				websiteWhy:
					"Average main price in Hittin is SAR 52. Leading with SAR 46 Birria Tacos highlights clear value for families and lunch guests.",
			},
			ar: {
				badge: "التسعير",
				title: "متوسط الطبق ٥٢ ر.س؛ وتاكو البيريا لديك ٤٦ ر.س",
				body: "تسعير الأطباق المميزة حول ٤٦ ر.س يضعك أقل بنسبة ١٢٪ من متوسط حي حطين مع الحفاظ على الكمية.",
				websiteTag: "أقل بنسبة ١٢٪ من متوسط حطين",
				websiteHighlight: "تاكو البيريا المميز بسعر ٤٦ ر.س مقارنة بمتوسط الحي البالغ ٥٢ ر.س.",
				websiteWhy:
					"متوسط الطبق الرئيسي في حي حطين ٥٢ ر.س. إبراز تاكو البيريا بسعر ٤٦ ر.س يوضّح القيمة مباشرة للضيوف.",
			},
		},
		{
			id: "gap-dietary",
			defaultApplied: false,
			targetSection: "story",
			en: {
				badge: "Dietary clarity",
				title: "134 reviews ask for clear Halal and allergen labels",
				body: "Guests want instant filters for Halal, vegan, nuts, dairy, gluten, and sesame before tapping an order.",
				websiteTag: "Built-in Halal & allergen filters",
				websiteHighlight: "Every dish carries clear Halal, vegan, and 5-allergen badges with live menu filtering.",
				websiteWhy:
					"134 reviews flagged missing allergen labels on mole and sauces. Live dietary and allergen filters turn uncertainty into confidence.",
			},
			ar: {
				badge: "الوضوح الغذائي",
				title: "١٣٤ مراجعة تطلب بطاقات حلال ومسببات حساسية واضحة",
				body: "يريد الضيوف فلاتر فورية للحلال والنباتي والمكسرات والألبان والغلوتين والسمسم قبل الطلب.",
				websiteTag: "فلاتر حلال ومسببات حساسية مدمجة",
				websiteHighlight: "كل طبق يحمل بطاقات حلال ونباتي ومسببات الحساسية الخمسة مع تصفية فورية في القائمة.",
				websiteWhy:
					"أشارت ١٣٤ مراجعة إلى غياب بطاقات الحساسية في المولي والصلصات. الفلاتر المباشرة تمنح الضيف ثقة فورية.",
			},
		},
	],
	websiteSections: [
		{
			id: "hero",
			tagTone: "discovery",
			en: {
				label: "Hero & all-day promise",
				tag: "Hittin · Modern cantina",
				headline: "Hand-pressed tacos and slow-simmered mole, all day",
				body: "Halal filter on by default in Hittin with clear allergen badges on every dish. Birria Tacos at SAR 46.",
				cta: "Order from interactive menu",
				why: "Introduces Sol & Comal Cantina with clear dietary confidence and direct entry into the interactive menu.",
			},
			ar: {
				label: "الواجهة ووعد اليوم الكامل",
				tag: "حي حطين · مطعم مكسيكي حديث",
				headline: "تاكو طازج ومولي مطهو ببطء طوال اليوم",
				body: "فلتر الحلال مفعّل افتراضيًا في حي حطين مع بطاقات مسببات حساسية واضحة على كل طبق. تاكو البيريا بسعر ٤٦ ر.س.",
				cta: "اطلب من القائمة التفاعلية",
				why: "يعرّف بمطعم سول آند كومال مع ثقة غذائية واضحة ودخول مباشر إلى القائمة التفاعلية.",
			},
		},
		{
			id: "story",
			tagTone: "info",
			en: {
				label: "Kitchen craft & clarity",
				tag: "Transparent ingredients",
				headline: "Bold spices, zero guesswork on allergens",
				body: "Every sauce lists nuts, dairy, gluten, egg, and sesame upfront, and guests pick mild, medium, or hot spice on every plate.",
				why: "Responds directly to Hittin reviews asking for clear ingredient notes and adjustable heat.",
			},
			ar: {
				label: "حرفية المطبخ والوضوح",
				tag: "مكونات شفافة",
				headline: "نكهات جريئة دون أي تخمين حول الحساسية",
				body: "كل صلصة توضّح وجود المكسرات والألبان والغلوتين والبيض والسمسم مسبقاً مع اختيار درجة الحرارة لكل طبق.",
				why: "يستجيب مباشرة لمراجعات حي حطين التي طلبت توضيح المكونات والتحكم بالحرارة.",
			},
		},
		{
			id: "menu",
			tagTone: "success",
			en: {
				label: "Menu preview",
				tag: "Tacos, mole & desserts",
				headline: "Six signature dishes with live dietary filters",
				why: "Previews top cantina dishes and SAR prices before guests filter by Halal, vegan, or allergens.",
			},
			ar: {
				label: "معاينة القائمة",
				tag: "تاكو ومولي وحلويات",
				headline: "ستة أطباق مميزة مع فلاتر غذائية مباشرة",
				why: "يعرض أبرز أطباق الكانتينا وأسعارها بالريال قبل التصفية حسب الحلال أو النباتي أو الحساسية.",
			},
		},
		{
			id: "location",
			tagTone: "default",
			en: {
				label: "Location & hours",
				tag: "Hittin · 12:00 – 00:00 daily",
				headline: "Dine in or pick up in Hittin",
				address: "Garden Walk & Courtyard St., Hittin",
				hours: "Daily · 12:00 – 00:00",
				pickup: "Counter pickup in 10 min · local delivery in 24 min",
				why: "Confirms continuous midday-to-midnight hours and quick pickup.",
			},
			ar: {
				label: "الموقع وساعات العمل",
				tag: "حي حطين، ١٢:٠٠ – ٠٠:٠٠ يومياً",
				headline: "تفضل لدينا أو استلم طلبك في حي حطين",
				address: "ممر الحديقة وشارع الفناء، حي حطين",
				hours: "يومياً، ١٢:٠٠ – ٠٠:٠٠",
				pickup: "استلام من الفرع خلال ١٠ دقائق · توصيل محلي خلال ٢٤ دقيقة",
				why: "يؤكد ساعات العمل المتواصلة من الظهر حتى منتصف الليل وسرعة الاستلام.",
			},
		},
	],
	copy: {
		en: {
			pageTitle: "Hittin cantina market research",
			pageSubtitle: "Conducted by Machu · 2 km radius around Hittin",
			liveTitle: "Researching Hittin cantina market",
			liveSubtitle: "Machu is scanning maps, delivery apps, social posts and public reviews",
			liveFeedTitle: "Live research activity",
			statLabels: {
				competitors: "Competitors mapped",
				competitorsFoot: "Within 2 km",
				reviews: "Reviews analysed",
				reviewsFoot: "Maps & delivery apps",
				avgPrice: "Avg signature main",
				gap: "Midday gap",
				gapValue: "14:00 – 17:00",
			},
			liveStats: [
				{ label: "Competitors found", target: 6, foot: "Maps · Hittin 2 km" },
				{ label: "Reviews read", target: 860, foot: "Streaming live" },
				{ label: "Dishes compared", target: 48, foot: "Delivery apps" },
				{ label: "Hours windows checked", target: 72, foot: "Detecting gaps…" },
			],
			filterAll: "All prices",
			filterBudget: "Budget",
			filterMid: "Mid",
			filterPremium: "Premium",
			filterOpenNow: "Open now",
			mapTitle: "Who the competitors are",
			mapSubtitle: "Select a pin or row to inspect a competitor",
			mapLabel: "Map of competitors",
			yourSpot: "Your spot",
			tableTitle: "Competitors",
			tableCaption: "District cantina competitors",
			tableCols: { name: "Competitor", distance: "Distance", rating: "Rating", price: "Main", hours: "Hours" },
			detailSignature: "Signature dish",
			detailReviews: "Reviews",
			detailHours: "Hours",
			detailPraise: "Customers praise",
			detailComplaint: "Common complaint",
			priceChartTitle: "Comparable signature main price",
			priceChartSubtitle: "SAR per main plate · your SAR 46 plan compared with nearby cantinas",
			scatterTitle: "Price vs rating",
			scatterSubtitle: "Positioning across nearby cantinas · solid dot marks your planned spot",
			scatterXLabel: "Signature main price (SAR)",
			scatterYLabel: "Rating",
			hoursTitle: "When they are open",
			hoursSubtitle: "Hourly coverage from 12:00 to 00:00 · highlighted window has zero local competitors",
			hoursCaption: "Competitor opening hours in Hittin",
			themesTitle: "What customers say",
			themesSubtitle: "Most repeated themes across 860 public reviews",
			praiseHeading: "Top praise",
			complaintHeading: "Top complaints",
			gapsTitle: "The gaps you can own",
			gapsSubtitle: "Pick the insights Angkor should carry straight into your website",
			useThis: "Use this",
			usedLabel: "Applied to website",
			websiteBuildingTitle: "Building your website",
			websiteBuildingSubtitle: "Angkor is assembling your one-page site from Machu's Hittin research",
			websiteDoneTitle: "Your website is ready",
			websiteDoneSubtitle: "Click any section to inspect why Angkor built it that way",
		},
		ar: {
			pageTitle: "دراسة سوق المطاعم المكسيكية في حي حطين",
			pageSubtitle: "أعدّها ماتشو · نطاق ٢ كم حول حي حطين",
			liveTitle: "جاري دراسة سوق المطاعم المكسيكية في حي حطين",
			liveSubtitle: "يفحص ماتشو الخرائط وتطبيقات التوصيل ومنشورات الشبكات والمراجعات",
			liveFeedTitle: "نشاط البحث المباشر",
			statLabels: {
				competitors: "المنافسون المرصودون",
				competitorsFoot: "ضمن ٢ كم",
				reviews: "المراجعات المحلّلة",
				reviewsFoot: "خرائط وتوصيل",
				avgPrice: "متوسط الطبق الرئيسي",
				gap: "فجوة الغداء المتأخر",
				gapValue: "١٤:٠٠ – ١٧:٠٠",
			},
			liveStats: [
				{ label: "المنافسون المرصودون", target: 6, foot: "الخرائط · حي حطين ٢ كم" },
				{ label: "المراجعات المقروءة", target: 860, foot: "تحديث مباشر" },
				{ label: "الأطباق المقارنة", target: 48, foot: "تطبيقات التوصيل" },
				{ label: "فترات الساعات المفحوصة", target: 72, foot: "رصد الفجوات…" },
			],
			filterAll: "كل الأسعار",
			filterBudget: "اقتصادي",
			filterMid: "متوسط",
			filterPremium: "فاخر",
			filterOpenNow: "مفتوح الآن",
			mapTitle: "من هم المنافسون",
			mapSubtitle: "اختر دبوساً أو صفاً لعرض تفاصيل المنافس",
			mapLabel: "خريطة المنافسين",
			yourSpot: "موقعك المقترح",
			tableTitle: "المنافسون",
			tableCaption: "منافسو المطاعم المكسيكية في الحي",
			tableCols: { name: "المنافس", distance: "المسافة", rating: "التقييم", price: "الطبق", hours: "الساعات" },
			detailSignature: "الطبق الأشهر",
			detailReviews: "المراجعات",
			detailHours: "ساعات العمل",
			detailPraise: "ما يمدحه العملاء",
			detailComplaint: "أبرز شكوى",
			priceChartTitle: "مقارنة سعر الطبق الرئيسي",
			priceChartSubtitle: "بالريال السعودي · خطتك عند ٤٦ ر.س مقارنة بالمطاعم القريبة",
			scatterTitle: "السعر مقابل التقييم",
			scatterSubtitle: "توزيع المطاعم القريبة · النقطة الداكنة تمثل موقعك المستهدف",
			scatterXLabel: "سعر الطبق الرئيسي (ر.س)",
			scatterYLabel: "التقييم",
			hoursTitle: "ساعات عمل المنافسين",
			hoursSubtitle: "التغطية بالساعة من ١٢:٠٠ حتى ٠٠:٠٠، الفجوة المظللة بلا منافسين",
			hoursCaption: "ساعات عمل المنافسين في حي حطين",
			themesTitle: "ماذا يقول العملاء",
			themesSubtitle: "أكثر المواضيع تكراراً في ٨٦٠ مراجعة عامة",
			praiseHeading: "أبرز الإشادات",
			complaintHeading: "أبرز الشكاوى",
			gapsTitle: "الفجوات التي يمكنك استثمارها",
			gapsSubtitle: "اختر النتائج التي يبني عليها أنغكور موقعك مباشرة",
			useThis: "اعتماد هذه الميزة",
			usedLabel: "معتمدة في الموقع",
			websiteBuildingTitle: "بناء موقعك الإلكتروني",
			websiteBuildingSubtitle: "يقوم أنغكور ببناء صفحة موقعك اعتماداً على نتائج بحث ماتشو في حي حطين",
			websiteDoneTitle: "موقعك الإلكتروني جاهز",
			websiteDoneSubtitle: "اضغط على أي قسم لمعرفة سبب بنائه بهذا الشكل",
		},
	},
};

export const PATH_DATASETS: Record<MenuKind, PathDataset> = {
	burgers: BURGERS_DATASET,
	cafe: CAFE_DATASET,
	cantina: CANTINA_DATASET,
};

export function getPathDataset(path: MenuKind): PathDataset {
	return PATH_DATASETS[path];
}

export function getDefaultAppliedGapIds(path: MenuKind): string[] {
	return PATH_DATASETS[path].gaps.filter((gap) => gap.defaultApplied).map((gap) => gap.id);
}

/** Copy for the Build status rail (D70). `{name}` is the squadmate's localized name. */
export interface BuildStatusCopy {
	readonly heading: string;
	readonly briefFields: readonly [string, string, string];
	readonly briefWaiting: string;
	readonly briefTitle: string;
	readonly briefDoneTitle: string;
	readonly answers: (count: string, total: string) => string;
	readonly answersDone: (count: string) => string;
	readonly searchingTitle: string;
	readonly searchedTitle: string;
	readonly searchStatus: (index: string, total: string, source: string) => string;
	readonly searchDoneStatus: (searches: string, sources: string) => string;
	readonly searchStatusLines: {
		readonly starting: string;
		readonly searching: (query: string) => string;
		readonly summarizing: string;
		readonly reading: (source: string) => string;
		readonly found: (finding: string) => string;
		readonly ready: string;
	};
	readonly buildingTitle: string;
	readonly builtTitle: string;
	readonly sectionStatus: (label: string, index: string, total: string) => string;
	readonly nextSectionStatus: (label: string) => string;
	readonly builtStatus: (count: string) => string;
	readonly sectionShortLabels: Record<"hero" | "story" | "menu" | "location", string>;
	readonly menuTitle: string;
	readonly menuStatus: (items: string) => string;
	readonly launchTitle: string;
	readonly launchStatus: string;
	readonly publishedTitle: string;
	readonly publishedStatus: (domain: string) => string;
	readonly details: {
		readonly market: string;
		readonly website: string;
		readonly menu: string;
		readonly launch: string;
		readonly marketDone: (findings: string, picked: string) => string;
		readonly websiteDone: (sections: string, domain: string) => string;
		readonly menuDone: (items: string) => string;
		readonly launchDone: string;
	};
}

export const BUILD_STATUS_COPY: Record<Locale, BuildStatusCopy> = {
	en: {
		heading: "Build status",
		briefFields: ["Business", "Location and hours", "Price range"],
		briefWaiting: "Waiting for your answer",
		briefTitle: "{name} is writing your brief",
		briefDoneTitle: "{name} has your brief",
		answers: (count, total) => `${count} of ${total} answers`,
		answersDone: (count) => `${count} of ${count} answers · ready for market research`,
		searchingTitle: "{name} is searching the web",
		searchedTitle: "{name} finished the market check",
		searchStatus: (index, total, source) => `Search ${index} of ${total} · ${source}`,
		searchDoneStatus: (searches, sources) => `${searches} searches · ${sources} sources read`,
		searchStatusLines: {
			starting: "Starting the search",
			searching: (query) => `Searching “${query}”`,
			summarizing: "Summarizing results",
			reading: (source) => `Reading · ${source}`,
			found: (finding) => `Found · ${finding}`,
			ready: "Market report ready",
		},
		buildingTitle: "{name} is building your website",
		builtTitle: "{name} finished your website",
		sectionStatus: (label, index, total) => `${label} · section ${index} of ${total}`,
		nextSectionStatus: (label) => `Next · ${label}`,
		builtStatus: (count) => `${count} of ${count} sections ready`,
		sectionShortLabels: { hero: "Hero", story: "Story", menu: "Menu", location: "Location" },
		menuTitle: "Your menu is ready",
		menuStatus: (items) => `${items} items · Voice ordering is on · Try an order`,
		launchTitle: "Your store is ready to publish",
		launchStatus: "Check the receipt, then select Publish",
		publishedTitle: "{name} published your store",
		publishedStatus: (domain) => `Live at ${domain} · Start over to try another path`,
		details: {
			market: "{name} searches the web for your market",
			website: "{name} builds your site from the findings",
			menu: "{name} sets up ordering",
			launch: "{name} publishes and announces",
			marketDone: (findings, picked) => `${findings} · ${picked} insights picked`,
			websiteDone: (sections, domain) => `${sections} sections · ${domain}`,
			menuDone: (items) => `${items} items · Voice ordering on`,
			launchDone: "Store published",
		},
	},
	ar: {
		heading: "حالة البناء",
		briefFields: ["المشروع", "الموقع وساعات العمل", "السعر"],
		briefWaiting: "بانتظار إجابتك",
		briefTitle: "{name} تكتب ملخص مشروعك",
		briefDoneTitle: "ملخص مشروعك جاهز لدى {name}",
		answers: (count, total) => `${count} من ${total} إجابات`,
		answersDone: (count) => `${count} من ${count} إجابات، جاهز لدراسة السوق`,
		searchingTitle: "{name} يبحث في الويب",
		searchedTitle: "أنهى {name} دراسة السوق",
		searchStatus: (index, total, source) => `البحث ${index} من ${total}، ${source}`,
		searchDoneStatus: (searches, sources) => `عمليات البحث: ${searches}، المصادر المقروءة: ${sources}`,
		searchStatusLines: {
			starting: "بدء البحث",
			searching: (query) => `جارٍ البحث عن «${query}»`,
			summarizing: "تلخيص النتائج",
			reading: (source) => `قراءة: ${source}`,
			found: (finding) => `تم العثور على ${finding}`,
			ready: "تقرير السوق جاهز",
		},
		buildingTitle: "{name} يبني موقعك",
		builtTitle: "أنهى {name} موقعك",
		sectionStatus: (label, index, total) => `${label}، القسم ${index} من ${total}`,
		nextSectionStatus: (label) => `التالي: ${label}`,
		builtStatus: (count) => `${count} من ${count} أقسام جاهزة`,
		sectionShortLabels: { hero: "الواجهة", story: "القصة", menu: "القائمة", location: "الموقع" },
		menuTitle: "قائمتك جاهزة",
		menuStatus: (items) => `عدد الأصناف: ${items}، الطلب الصوتي مفعّل، جرّب طلبًا`,
		launchTitle: "متجرك جاهز للنشر",
		launchStatus: "راجع الإيصال، ثم اختر النشر",
		publishedTitle: "نشر {name} متجرك",
		publishedStatus: (domain) => `متاح على ${domain}، ابدأ من جديد لتجربة مسار آخر`,
		details: {
			market: "{name} يبحث في الويب عن سوقك",
			website: "{name} يبني موقعك من النتائج",
			menu: "{name} يجهّز الطلبات",
			launch: "{name} ينشر المتجر ويعلن عنه",
			marketDone: (findings, picked) => `${findings}، النتائج المختارة: ${picked}`,
			websiteDone: (sections, domain) => `الأقسام: ${sections}، ${domain}`,
			menuDone: (items) => `عدد الأصناف: ${items}، الطلب الصوتي مفعّل`,
			launchDone: "تم نشر المتجر",
		},
	},
};

export interface PetraChip {
	readonly label: string;
	readonly reply: string;
}

export type PetraBarIntro = "market" | "marketDone" | "website" | "websiteDone" | "menu" | "launch" | "published";

/** Copy for the Petra bar that docks under the work view from Market on (D70). */
export interface PetraBarCopy {
	readonly inputLabel: string;
	readonly conversation: string;
	readonly logLabel: string;
	readonly introduction: string;
	readonly intro: Record<PetraBarIntro, string>;
	readonly ask: Record<"market" | "website" | "menu" | "launch", PetraChip>;
	readonly next: (label: string) => string;
}

export const PETRA_BAR_COPY: Record<Locale, PetraBarCopy> = {
	en: {
		inputLabel: "Ask Petra",
		conversation: "Conversation",
		logLabel: "Conversation with Petra",
		introduction: "I’m Petra.",
		intro: {
			market: "Machu and the squad are checking your market. Ask me anything while they work.",
			marketDone: "Machu finished the market check. Pick the insights for your website, or ask me anything.",
			website: "Angkor is building your site. Ask me anything while it comes together.",
			websiteDone: "Your site is ready. Open any section to see why Angkor built it that way.",
			menu: "Your menu is ready. Try an order, or ask me about it.",
			launch: "Check the receipt, then publish your store.",
			published: "Your store is live. Start over to try another path.",
		},
		ask: {
			market: {
				label: "What are they checking?",
				reply: "Machu reads maps, reviews, menus and social posts near your spot. Each finding lands in the report as it arrives.",
			},
			website: {
				label: "What should I check?",
				reply: "Open a section’s explanation to see the research behind it. Switch to Phone to check the small screen.",
			},
			menu: {
				label: "How does voice ordering work?",
				reply: "Tap the mic to add a sample order, or choose Keyboard to type your own.",
			},
			launch: {
				label: "What happens after launch?",
				reply: "Rio announces your store and watches the first orders. You can change the menu at any time.",
			},
		},
		next: (label) => `Next · ${label}`,
	},
	ar: {
		inputLabel: "اسأل بترا",
		conversation: "المحادثة",
		logLabel: "المحادثة مع بترا",
		introduction: "أنا بترا.",
		intro: {
			market: "يدرس ماتشو والفريق سوقك الآن. اسألني عن أي شيء أثناء عملهم.",
			marketDone: "أنهى ماتشو دراسة السوق. اختر النتائج التي تريدها لموقعك، أو اسألني عن أي شيء.",
			website: "يبني أنغكور موقعك الآن. اسألني عن أي شيء أثناء البناء.",
			websiteDone: "موقعك جاهز. افتح أي قسم لترى لماذا بناه أنغكور بهذه الطريقة.",
			menu: "قائمتك جاهزة. جرّب طلبًا أو اسألني عنها.",
			launch: "راجع الإيصال، ثم انشر متجرك.",
			published: "متجرك متاح الآن. ابدأ من جديد لتجربة مسار آخر.",
		},
		ask: {
			market: {
				label: "ماذا يفحصون؟",
				reply: "يقرأ ماتشو الخرائط والمراجعات والقوائم ومنشورات التواصل قرب موقعك. تظهر كل نتيجة في التقرير فور وصولها.",
			},
			website: {
				label: "ماذا أراجع؟",
				reply: "افتح شرح أي قسم لترى البحث الذي بُني عليه. اختر الهاتف لمراجعة الشاشة الصغيرة.",
			},
			menu: {
				label: "كيف يعمل الطلب الصوتي؟",
				reply: "اضغط على الميكروفون لإضافة طلب تجريبي، أو اختر «لوحة المفاتيح» لكتابة طلبك.",
			},
			launch: {
				label: "ماذا يحدث بعد الإطلاق؟",
				reply: "يعلن ريو عن متجرك ويتابع الطلبات الأولى. يمكنك تعديل القائمة في أي وقت.",
			},
		},
		next: (label) => `التالي · ${label}`,
	},
};
