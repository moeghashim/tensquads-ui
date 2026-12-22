import type { Locale } from "../state";
import { formatNumber, formatSar } from "./home";

export type StageView = "dashboard" | "chat" | "website" | "menu";
export type StageAgent = "machu" | "angkor" | "alexandria" | "giza";
export type StageAnswer =
	| "refundApproved"
	| "refundDeclined"
	| "priceApproved"
	| "priceDeclined"
	| "published"
	| "unpublished";

export const stageViews: readonly StageView[] = ["dashboard", "chat", "website", "menu"];
export const stageSquad: readonly StageAgent[] = ["machu", "angkor", "alexandria", "giza"];

/** The café sells these drinks today, in the order of the menu in `templates/onboarding/data/menus`. */
export const drinksToday = [38, 31, 22, 17] as const;
export const salesByDay = [2900, 3300, 4100, 4700, 3800, 3500, 4280] as const;
export const supplierPrices = [14, 12, 11] as const;
export const oatMilkLitres = 9;

function onSaleEn(count: number) {
	if (count === 0) return "No drinks on sale";
	return count === 1 ? "1 drink on sale" : `${formatNumber(count, "en")} drinks on sale`;
}

function onSaleAr(count: number) {
	if (count === 0) return "لا مشروبات معروضة";
	if (count === 1) return "مشروب واحد معروض";
	if (count === 2) return "مشروبان معروضان";
	return `${formatNumber(count, "ar")} مشروبات معروضة`;
}

function cupsAr(count: number) {
	return `${formatNumber(count, "ar")} ${count <= 10 ? "أكواب" : "كوبًا"}`;
}

function litres(count: number, locale: Locale) {
	return locale === "ar" ? `${formatNumber(count, "ar")} لترات` : `${formatNumber(count, "en")} litres`;
}

export const stageCopy = {
	en: {
		start: "Start from",
		language: "Language",
		theme: "Theme",
		light: "Light",
		dark: "Dark",
		play: "Play the tour",
		stop: "Stop the tour",
		screenLabel: "A tensquads workspace that you can change",
		views: { dashboard: "Dashboard", chat: "Chat", website: "Website", menu: "Menu" },
		brand: "Palm Café",
		brandSub: "Coffee shop",
		squad: "Your squad",
		nav: "Workspace",
		roles: { machu: "Research", angkor: "Website", alexandria: "Menu", giza: "Stock" },
		leadRole: "Team lead",
		demo: "Demo data",
		composer: "Message Petra",
		now: {
			dashboard: { agent: "giza", title: "Counting today's stock", sub: "Milk is enough for two days" },
			website: { agent: "angkor", title: "Building your visit section", sub: "Section 3 of 3" },
			menu: { agent: "alexandria", title: "Checking the menu photos", sub: "Every drink has one" },
		},
		petra: {
			dashboard: "A good morning. One refund needs your decision.",
			website: "Your site is taking shape. Tell me what to change.",
			menu: "Your menu is ready. Publish it when you like it.",
		},
		log: {
			machu: "found two cafés near you that open later",
			angkor: "finished the first page of your site",
			alexandria: "matched a photo to every drink",
			giza: "checked the fridge when the café opened",
		},
		demoReply:
			"This is a demo, so I cannot do that here. In a real workspace I ask your squad and tell you what they find.",
		answers: {
			refundApproved: `Done. ${formatSar(34, "en")} goes back for order 1042 today.`,
			refundDeclined: "Understood. Order 1042 is not refunded. I will tell the customer why.",
			priceApproved: "Done. The new price starts tomorrow morning.",
			priceDeclined: "Understood. The price stays as it is.",
			published: "Your menu is live. Customers can order from it now.",
			unpublished: "Your menu is hidden again. Nothing was lost.",
		} satisfies Record<StageAnswer, string>,
		dash: {
			title: "Today",
			sub: "Palm Café, Tuesday",
			stats: [
				{ label: "Sales", value: formatSar(4280, "en"), delta: "+12%", foot: "vs last week" },
				{ label: "Orders", value: formatNumber(126, "en"), delta: "+8%", foot: "vs last week" },
				{ label: "Average order", value: formatSar(34, "en"), delta: "+4%", foot: "vs last week" },
			],
			chart: "Sales, last 7 days",
			days: ["Wed", "Thu", "Fri", "Sat", "Sun", "Mon", "Tue"],
			top: "Top drinks today",
			cups: (count: number) => `${formatNumber(count, "en")} cups`,
		},
		earlier: {
			ask: "How did we do yesterday?",
			reply: `${formatSar(3500, "en")} in sales. A quiet Monday, and nothing needed you.`,
		},
		newPrices: { title: "Oat milk drinks, new price", off: 2 },
		refundAction: "Refund",
		refund: `Order 1042, ${formatSar(34, "en")}: the cup arrived broken`,
		ask: "Can we lower the price of oat milk drinks?",
		reply: "I asked the team. One supplier is cheaper, and nothing changes until you approve.",
		steps: [
			{ agent: "machu", text: "compared three oat milk suppliers" },
			{ agent: "giza", text: `checked stock: ${litres(oatMilkLitres, "en")} left` },
		],
		priceAction: "Change price",
		price: `Buy from Green Farm and take ${formatSar(2, "en")} off each oat milk drink`,
		suppliers: {
			title: "Oat milk, price per litre",
			names: ["Now", "Valley Dairy", "Green Farm"],
			price: (value: number) => formatSar(value, "en"),
		},
		stock: { label: "Oat milk left", value: litres(oatMilkLitres, "en"), foot: "Enough for two days" },
		web: {
			title: "Your website",
			address: "palm-cafe.tensquads.site",
			hero: {
				tag: "Roasted daily",
				title: "Slow coffee, every morning",
				body: "Order on your phone and pick up at the window.",
				why: "People near you look for fast pick-up.",
			},
			menu: { tag: "Menu", title: "Our drinks", why: "The menu is the page people open most." },
			visit: { tag: "Visit", title: "Open from 7 in the morning", why: "Most of your visitors come early." },
		},
		menu: {
			title: "Menu",
			onSale: onSaleEn,
			publish: "Publish",
			unpublish: "Unpublish",
			live: "Live",
			available: "On sale",
			soldOut: "Sold out",
		},
	},
	ar: {
		start: "ابدأ من",
		language: "اللغة",
		theme: "المظهر",
		light: "فاتح",
		dark: "داكن",
		play: "شغّل الجولة",
		stop: "أوقف الجولة",
		screenLabel: "مساحة عمل tensquads يمكنك تغييرها",
		views: { dashboard: "لوحة اليوم", chat: "المحادثة", website: "الموقع", menu: "القائمة" },
		brand: "مقهى النخلة",
		brandSub: "مقهى",
		squad: "فريقك",
		nav: "مساحة العمل",
		roles: { machu: "البحث", angkor: "الموقع", alexandria: "القائمة", giza: "المخزون" },
		leadRole: "قائدة الفريق",
		demo: "بيانات تجريبية",
		composer: "راسل بترا",
		now: {
			dashboard: { agent: "giza", title: "جرد مخزون اليوم", sub: "الحليب يكفي يومين" },
			website: { agent: "angkor", title: "بناء قسم الزيارة", sub: "القسم ٣ من ٣" },
			menu: { agent: "alexandria", title: "مراجعة صور القائمة", sub: "لكل مشروب صورة" },
		},
		petra: {
			dashboard: "صباح الخير. هناك استرداد ينتظر قرارك.",
			website: "موقعك يتشكّل. أخبرني بما تريد تغييره.",
			menu: "قائمتك جاهزة. انشرها متى أعجبتك.",
		},
		log: {
			machu: "وجد مقهيين قريبين يغلقان في وقت متأخر",
			angkor: "أنهى الصفحة الأولى من موقعك",
			alexandria: "وضعت صورة لكل مشروب",
			giza: "فحصت الثلاجة عند فتح المقهى",
		},
		demoReply: "هذا عرض تجريبي، فلا أستطيع تنفيذ ذلك هنا. في مساحة عمل حقيقية أسأل فريقك وأخبرك بما يجدونه.",
		answers: {
			refundApproved: `تم. يعود ${formatSar(34, "ar")} عن الطلب ١٠٤٢ اليوم.`,
			refundDeclined: "حسنًا. لن يُسترد الطلب ١٠٤٢، وسأخبر العميل بالسبب.",
			priceApproved: "تم. يبدأ السعر الجديد صباح الغد.",
			priceDeclined: "حسنًا. يبقى السعر كما هو.",
			published: "قائمتك منشورة، ويستطيع العملاء الطلب منها الآن.",
			unpublished: "أُخفيت قائمتك من جديد، ولم يُحذف شيء.",
		} satisfies Record<StageAnswer, string>,
		dash: {
			title: "اليوم",
			sub: "مقهى النخلة، الثلاثاء",
			stats: [
				{ label: "المبيعات", value: formatSar(4280, "ar"), delta: "+١٢٪", foot: "مقارنة بالأسبوع الماضي" },
				{ label: "الطلبات", value: formatNumber(126, "ar"), delta: "+٨٪", foot: "مقارنة بالأسبوع الماضي" },
				{ label: "متوسط الطلب", value: formatSar(34, "ar"), delta: "+٤٪", foot: "مقارنة بالأسبوع الماضي" },
			],
			chart: "المبيعات خلال آخر ٧ أيام",
			days: ["أربعاء", "خميس", "جمعة", "سبت", "أحد", "اثنين", "ثلاثاء"],
			top: "أكثر المشروبات طلبًا اليوم",
			cups: cupsAr,
		},
		earlier: {
			ask: "كيف كان يوم أمس؟",
			reply: `المبيعات ${formatSar(3500, "ar")}. يوم اثنين هادئ، ولم يحتج شيء إلى قرارك.`,
		},
		newPrices: { title: "مشروبات حليب الشوفان بالسعر الجديد", off: 2 },
		refundAction: "استرداد",
		refund: `الطلب ١٠٤٢، ${formatSar(34, "ar")}: وصل الكوب مكسورًا`,
		ask: "هل نخفّض سعر مشروبات حليب الشوفان؟",
		reply: "سألتُ الفريق. هناك مورّد أرخص، ولن يتغير شيء قبل موافقتك.",
		steps: [
			{ agent: "machu", text: "قارن أسعار ثلاثة موردين لحليب الشوفان" },
			{ agent: "giza", text: `فحصت المخزون: بقيت ${litres(oatMilkLitres, "ar")}` },
		],
		priceAction: "تغيير السعر",
		price: `الشراء من المزرعة الخضراء وخصم ${formatSar(2, "ar")} من كل مشروب بحليب الشوفان`,
		suppliers: {
			title: "حليب الشوفان، سعر اللتر",
			names: ["الحالي", "ألبان الوادي", "المزرعة الخضراء"],
			price: (value: number) => formatSar(value, "ar"),
		},
		stock: { label: "المتبقي من حليب الشوفان", value: litres(oatMilkLitres, "ar"), foot: "يكفي يومين" },
		web: {
			title: "موقعك",
			address: "palm-cafe.tensquads.site",
			hero: {
				tag: "محمصة يومية",
				title: "قهوة مختصة على مهل",
				body: "اطلب من هاتفك واستلم من النافذة.",
				why: "يبحث الزبائن القريبون عن الاستلام السريع.",
			},
			menu: { tag: "القائمة", title: "مشروباتنا", why: "القائمة هي أكثر صفحة تُفتح." },
			visit: { tag: "الزيارة", title: "نفتح من السابعة صباحًا", why: "يأتي أغلب زوّارك مبكرًا." },
		},
		menu: {
			title: "القائمة",
			onSale: onSaleAr,
			publish: "نشر",
			unpublish: "إخفاء",
			live: "منشورة",
			available: "معروض",
			soldOut: "نفد",
		},
	},
} as const;
