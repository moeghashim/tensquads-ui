import type { CompetitorReportData } from "@tensquads/ui/schemas";

// Sample data: the store, the places, the prices and the reviews are invented.

const PLACES = [
	["griddle", 24.6953, 46.68157, 4.6, 412, 41, 12, 1],
	["olaya", 24.69966, 46.68644, 4.4, 288, 38, 13, 0.5],
	["stack", 24.68826, 46.67577, 4.2, 195, 32, 11.5, 0],
	["copper", 24.70434, 46.68018, 4.7, 164, 48, 16, 1],
	["lane", 24.6955, 46.66932, 3.9, 118, 33, 12, 23.5],
	["cedar", 24.67707, 46.67982, 4.5, 63, 39, 13, 0.5],
] as const;

const COPY = {
	en: {
		shop: "Your shop",
		area: "Olaya",
		priceItem: "Classic burger",
		day: "Thursday",
		names: ["Griddle & Co.", "Olaya Smash House", "Stack & Bun", "Copper Grill", "Lane 9 Burgers", "Cedar Patty"],
		notes: [
			"Slow delivery on Thursday nights",
			"Closes when late orders peak",
			"Fries arrive lukewarm",
			"Expensive for a weekday",
			"Soggy buns in delivery",
			"Slow after 22:00",
		],
		complaints: ["Delivery took 45 minutes or more", "Soggy buns", "Closed late at night"],
		praise: ["Crispy seared edges", "Soft bun that holds up", "Pickup in under 10 minutes"],
		sources: [
			{ id: "maps", title: "Public map listings", quote: "Open until 01:00 on Thursday" },
			{
				id: "griddle-menu",
				title: "Griddle & Co. menu",
				url: "https://example.com/griddle/menu",
				quote: "Classic burger, SAR 41",
			},
			{
				id: "reviews",
				title: "Public reviews of places in Olaya",
				url: "https://example.com/olaya/reviews",
				quote: "We waited 50 minutes and the bun was soggy",
			},
		],
		title: "Burger places near you",
		summary:
			"Your price is right. Your biggest chance is late at night: all six places near you are closed after 01:00, and guests complain about it. Start with Thursday and Friday nights.",
		actions: [
			{
				id: "late",
				title: "Stay open later on weekend nights",
				finding:
					"Every place nearby is closed after 01:00. 94 reviews complain about finding a closed kitchen late at night.",
				metric: { value: "6 of 6", label: "closed after 01:00" },
				actionLabel: "Plan it with Petra",
				sourceIds: ["maps", "reviews"],
			},
			{
				id: "delivery",
				title: "Win on delivery",
				finding:
					"148 reviews mention waits of 45 minutes or more, and 119 mention soggy buns. Vented boxes and an honest delivery time fix both.",
				metric: { value: "148", label: "reviews about slow delivery" },
				actionLabel: "Ask for a delivery plan",
				sourceIds: ["reviews"],
			},
			{
				id: "price",
				title: "Keep your price at SAR 36",
				finding:
					"The two cheaper places have lower ratings than yours, so a lower price is not what guests are missing.",
				metric: { value: "SAR 38.50", label: "average near you" },
				actionLabel: "Watch their prices",
				sourceIds: ["griddle-menu"],
			},
		],
		findings: [
			{ text: "Copper Grill has the highest rating, 4.7, and the highest price, SAR 48.", sourceIds: ["maps"] },
			{ text: "Guests at Cedar Patty say that service is slow after 22:00.", sourceIds: ["reviews"] },
		],
		gaps: [
			"Delivery fees: none of the six places publishes them.",
			"Weekend prices at Copper Grill: the menu page has no date.",
		],
	},
	ar: {
		shop: "محلك",
		area: "العليا",
		priceItem: "برجر كلاسيكي",
		day: "الخميس",
		names: ["غريدل آند كو", "بيت سماش العليا", "ستاك آند بن", "كوبر غريل", "لين ٩ برجر", "سيدار باتي"],
		notes: [
			"تأخر التوصيل ليلة الخميس",
			"يغلق وقت ذروة الطلبات المتأخرة",
			"البطاطس تصل فاترة",
			"سعره مرتفع لأيام الأسبوع",
			"الخبز يلين في التوصيل",
			"بطيء بعد ٢٢:٠٠",
		],
		complaints: ["التوصيل استغرق ٤٥ دقيقة أو أكثر", "خبز طري أكثر من اللازم", "مغلق في آخر الليل"],
		praise: ["أطراف مقرمشة", "خبز طري متماسك", "استلام في أقل من ١٠ دقائق"],
		sources: [
			{ id: "maps", title: "بيانات خرائط عامة", quote: "مفتوح حتى ٠١:٠٠ يوم الخميس" },
			{
				id: "griddle-menu",
				title: "قائمة غريدل آند كو",
				url: "https://example.com/griddle/menu",
				quote: "برجر كلاسيكي، ٤١ ر.س",
			},
			{
				id: "reviews",
				title: "مراجعات عامة لمطاعم العليا",
				url: "https://example.com/olaya/reviews",
				quote: "انتظرنا ٥٠ دقيقة وكان الخبز طريًا",
			},
		],
		title: "مطاعم البرجر القريبة منك",
		summary:
			"سعرك مناسب. فرصتك الأكبر في آخر الليل: المطاعم الستة القريبة منك كلها مغلقة بعد ٠١:٠٠، والزبائن يشتكون من ذلك. ابدأ بليلتي الخميس والجمعة.",
		actions: [
			{
				id: "late",
				title: "افتح وقتًا أطول في ليالي عطلة الأسبوع",
				finding: "كل المطاعم القريبة مغلقة بعد ٠١:٠٠. تشتكي ٩٤ مراجعة من مطابخ مغلقة في آخر الليل.",
				metric: { value: "٦ من ٦", label: "مغلق بعد ٠١:٠٠" },
				actionLabel: "خطّط لها مع بترا",
				sourceIds: ["maps", "reviews"],
			},
			{
				id: "delivery",
				title: "تفوّق في التوصيل",
				finding:
					"تذكر ١٤٨ مراجعة انتظار ٤٥ دقيقة أو أكثر، وتذكر ١١٩ مراجعة خبزًا طريًا أكثر من اللازم. علب بفتحات تهوية ووقت توصيل صادق يحلّان الأمرين.",
				metric: { value: "١٤٨", label: "مراجعة عن بطء التوصيل" },
				actionLabel: "اطلب خطة للتوصيل",
				sourceIds: ["reviews"],
			},
			{
				id: "price",
				title: "أبقِ سعرك ٣٦ ر.س",
				finding: "المطعمان الأرخص منك تقييمهما أقل من تقييمك، فالسعر الأقل ليس ما ينقص الزبائن.",
				metric: { value: "٣٨٫٥٠ ر.س", label: "المتوسط حولك" },
				actionLabel: "راقب أسعارهم",
				sourceIds: ["griddle-menu"],
			},
		],
		findings: [
			{ text: "كوبر غريل هو الأعلى تقييمًا، ٤٫٧، والأعلى سعرًا، ٤٨ ر.س.", sourceIds: ["maps"] },
			{ text: "يقول زبائن سيدار باتي إن الخدمة بطيئة بعد ٢٢:٠٠.", sourceIds: ["reviews"] },
		],
		gaps: ["رسوم التوصيل: لا ينشرها أي من المطاعم الستة.", "أسعار نهاية الأسبوع في كوبر غريل: صفحة القائمة بلا تاريخ."],
	},
};

const COMPLAINTS = [148, 119, 94];
const PRAISE = [312, 224, 168];

/** In your app, fill the facts from your own data and let a model write the words (CompetitorReportWordsSchema). */
export function sampleReport(locale: "en" | "ar"): CompetitorReportData {
	const t = COPY[locale];
	return {
		id: `olaya-burgers-${locale}`,
		area: t.area,
		checkedAt: "2026-12-28",
		radiusKm: 2,
		currency: "SAR",
		priceItem: t.priceItem,
		hoursDay: t.day,
		reviewsRead: 1240,
		owner: { name: t.shop, lat: 24.6935, lng: 46.685, rating: 4.3, price: 36, hours: [{ start: 12, end: 0 }] },
		places: PLACES.map(([id, lat, lng, rating, reviewCount, price, start, end], index) => ({
			id,
			name: t.names[index]!,
			lat,
			lng,
			rating,
			reviewCount,
			price,
			hours: [{ start, end }],
			note: t.notes[index]!,
		})),
		complaints: t.complaints.map((label, index) => ({ label, count: COMPLAINTS[index]! })),
		praise: t.praise.map((label, index) => ({ label, count: PRAISE[index]! })),
		sources: t.sources,
		title: t.title,
		summary: t.summary,
		actions: t.actions,
		findings: t.findings,
		gaps: t.gaps,
	};
}
