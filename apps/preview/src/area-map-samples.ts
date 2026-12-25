import type { AreaMapPlace, AreaMapSpot } from "@tensquads/ui/react";
import type { Locale } from "@tensquads/ui/schemas";

type Pair = [en: string, ar: string];

interface Sample {
	id: string;
	lat: number;
	lng: number;
	km: number;
	rating: number;
	reviews: number;
	late: boolean;
	name: Pair;
	level: Pair;
	hours: Pair;
	praise: Pair;
	complaint: Pair;
}

// Fictional places around a sample spot in Olaya.
export const SAMPLES: Sample[] = [
	{
		id: "griddle",
		lat: 24.6953,
		lng: 46.68157,
		km: 0.4,
		rating: 4.6,
		reviews: 412,
		late: true,
		name: ["Griddle & Co.", "غريدل آند كو"],
		level: ["Mid", "متوسط"],
		hours: ["12:00 – 01:00", "١٢:٠٠ – ٠١:٠٠"],
		praise: ["Crispy lacy edges and consistent brioche toast.", "أطراف مقرمشة وخبز بريوش متقن باستمرار."],
		complaint: ["45-minute delivery waits on Thursday nights.", "تأخر التوصيل ٤٥ دقيقة في ليالي الخميس."],
	},
	{
		id: "olaya",
		lat: 24.69966,
		lng: 46.68644,
		km: 0.7,
		rating: 4.4,
		reviews: 288,
		late: true,
		name: ["Olaya Smash House", "بيت سماش العليا"],
		level: ["Mid", "متوسط"],
		hours: ["13:00 – 00:30", "١٣:٠٠ – ٠٠:٣٠"],
		praise: ["Generous portions and house pickles.", "كميات سخية ومخلل محضّر يومياً."],
		complaint: ["Closes right as late-night orders peak.", "يغلق مع بداية ذروة طلبات آخر الليل."],
	},
	{
		id: "stack",
		lat: 24.68826,
		lng: 46.67577,
		km: 1.1,
		rating: 4.2,
		reviews: 195,
		late: false,
		name: ["Stack & Bun", "ستاك آند بن"],
		level: ["Budget", "اقتصادي"],
		hours: ["11:30 – 00:00", "١١:٣٠ – ٠٠:٠٠"],
		praise: ["Fast counter pickup and approachable prices.", "استلام سريع وأسعار في متناول الجميع."],
		complaint: ["Thin single patty; fries arrive lukewarm.", "شريحة لحم رفيعة وبطاطس تصل فاترة."],
	},
	{
		id: "copper",
		lat: 24.70434,
		lng: 46.68018,
		km: 1.3,
		rating: 4.7,
		reviews: 164,
		late: true,
		name: ["Copper Grill", "كوبر غريل"],
		level: ["Premium", "فاخر"],
		hours: ["16:00 – 01:00", "١٦:٠٠ – ٠١:٠٠"],
		praise: ["Standout beef quality and clean packaging.", "جودة لحم مميزة وتغليف نظيف."],
		complaint: ["SAR 48 without fries feels steep for a weekday.", "٤٨ ر.س بدون بطاطس يعد مرتفعاً لأيام الأسبوع."],
	},
	{
		id: "lane",
		lat: 24.6955,
		lng: 46.66932,
		km: 1.6,
		rating: 3.9,
		reviews: 118,
		late: false,
		name: ["Lane 9 Burgers", "لين ٩ برجر"],
		level: ["Budget", "اقتصادي"],
		hours: ["12:00 – 23:30", "١٢:٠٠ – ٢٣:٣٠"],
		praise: ["Good value combos for lunch.", "وجبات غداء بقيمة مناسبة."],
		complaint: ["Buns turn soggy in delivery bags.", "الخبز يلين في أكياس التوصيل."],
	},
	{
		id: "cedar",
		lat: 24.67837,
		lng: 46.68023,
		km: 1.75,
		rating: 4.5,
		reviews: 63,
		late: true,
		name: ["Cedar Patty", "سيدار باتي"],
		level: ["Mid", "متوسط"],
		hours: ["13:00 – 00:30", "١٣:٠٠ – ٠٠:٣٠"],
		praise: ["Strong truffle sauce and neat dine-in seating.", "صلصة ترافل غنية وجلسات داخلية مرتبة."],
		complaint: ["Slow prep times after 22:00.", "بطء التحضير بعد العاشرة مساءً."],
	},
];

const COPY = {
	en: {
		spot: "Your spot",
		away: "km away",
		facts: ["Distance", "Reviews", "Hours"],
		praise: "Customers praise",
		complaint: "Common complaint",
	},
	ar: {
		spot: "موقعك",
		away: "كم",
		facts: ["المسافة", "التقييمات", "ساعات العمل"],
		praise: "ما يمدحه العملاء",
		complaint: "شكوى متكررة",
	},
} as const;

export function sampleMapSpot(locale: Locale): AreaMapSpot {
	return { lat: 24.6935, lng: 46.685, label: COPY[locale].spot };
}

export function sampleMapPlaces(locale: Locale): AreaMapPlace[] {
	const index = locale === "ar" ? 1 : 0;
	const copy = COPY[locale];
	const number = new Intl.NumberFormat(locale === "ar" ? "ar-EG-u-nu-arab" : "en-US");
	return SAMPLES.map((sample, position) => ({
		id: sample.id,
		number: position + 1,
		name: sample.name[index],
		lat: sample.lat,
		lng: sample.lng,
		details: {
			badge: sample.level[index],
			facts: [
				{ label: copy.facts[0], value: `${number.format(sample.km)} ${copy.away}` },
				{ label: copy.facts[1], value: `${number.format(sample.rating)} (${number.format(sample.reviews)})` },
				{ label: copy.facts[2], value: sample.hours[index] },
			],
			notes: [
				{ label: copy.praise, value: sample.praise[index], tone: "success" },
				{ label: copy.complaint, value: sample.complaint[index], tone: "danger" },
			],
		},
	}));
}
