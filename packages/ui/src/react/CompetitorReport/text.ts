import type { Locale } from "../../schemas/index.js";
import type { AreaMapDirection } from "../AreaMap/types.js";

const en = {
	back: "Back to chat",
	pdf: "Save as PDF",
	header: "Report",
	summary: "Summary",
	todo: "What to do",
	also: "Also found",
	where: "Where they are",
	mapLabel: "Map of places near you",
	yourShop: "Your shop",
	you: "You",
	value: "Price against rating",
	price: "Price",
	rating: "Rating",
	ratingAxis: "Rating out of 5",
	complaints: "What guests complain about",
	praise: "What guests love",
	mentions: "Number of mentions",
	hours: "When they are open",
	all: "All places",
	number: "#",
	place: "Place",
	distance: "Distance",
	reviews: "Reviews",
	priceLevel: "Price level",
	note: "Note",
	hoursColumn: "Hours",
	notFound: "Not found",
	closed: "Closed",
	allDay: "24 hours",
	km: "km",
	gaps: "What Machu could not find",
	gapsSub: "Not in this report",
	how: "How Machu made this",
	change: "Prices and hours can change.",
	again: "Check again",
	ask: "Ask Petra about this report",
	list: ", ",
	dot: " · ",
};

export type Text = typeof en;

const ar: Text = {
	back: "العودة إلى المحادثة",
	pdf: "حفظ PDF",
	header: "التقرير",
	summary: "الخلاصة",
	todo: "ماذا تفعل",
	also: "وجد ماتشو أيضًا",
	where: "أين هم",
	mapLabel: "خريطة الأماكن القريبة منك",
	yourShop: "محلك",
	you: "أنت",
	value: "السعر مقابل التقييم",
	price: "السعر",
	rating: "التقييم",
	ratingAxis: "التقييم من ٥",
	complaints: "مم يشتكي الزبائن",
	praise: "ماذا يحب الزبائن",
	mentions: "عدد مرات ذكرها",
	hours: "متى يفتحون",
	all: "كل الأماكن",
	number: "#",
	place: "المكان",
	distance: "المسافة",
	reviews: "المراجعات",
	priceLevel: "مستوى السعر",
	note: "ملاحظة",
	hoursColumn: "ساعات العمل",
	notFound: "غير متوفر",
	closed: "مغلق",
	allDay: "٢٤ ساعة",
	km: "كم",
	gaps: "ما لم يجده ماتشو",
	gapsSub: "غير مذكور في هذا التقرير",
	how: "كيف أعدّ ماتشو هذا التقرير",
	change: "قد تتغير الأسعار والساعات.",
	again: "تحقق مجددًا",
	ask: "اسأل بترا عن هذا التقرير",
	list: "، ",
	dot: "، ",
};

export const TEXT: Record<Locale, Text> = { en, ar };

const DIRECTIONS: Record<Locale, Record<AreaMapDirection, string>> = {
	en: {
		north: "north",
		northeast: "northeast",
		east: "east",
		southeast: "southeast",
		south: "south",
		southwest: "southwest",
		west: "west",
		northwest: "northwest",
	},
	ar: {
		north: "الشمال",
		northeast: "الشمال الشرقي",
		east: "الشرق",
		southeast: "الجنوب الشرقي",
		south: "الجنوب",
		southwest: "الجنوب الغربي",
		west: "الغرب",
		northwest: "الشمال الغربي",
	},
};

export function gapSentence(locale: Locale, direction: AreaMapDirection, radius: string | undefined): string {
	const side = DIRECTIONS[locale][direction];
	if (locale === "ar") return `لم يجد ماتشو أي مكان جهة ${side}${radius ? ` ضمن ${radius} كم` : ""}`;
	return `Machu found no place to the ${side}${radius ? ` within ${radius} km` : ""}`;
}

/** "Machu compared 6 places within 2 km of your shop in Olaya". Each part is there only with its fact. */
export function subtitle(
	locale: Locale,
	{
		places,
		count,
		radius,
		owner,
		area,
	}: { places: number; count: string; radius?: string; owner: boolean; area?: string },
): string {
	if (locale === "ar") {
		const what =
			places === 1 ? "مكانًا واحدًا" : places === 2 ? "مكانين" : places <= 10 ? `${count} أماكن` : `${count} مكانًا`;
		const near = owner ? (radius ? ` ضمن ${radius} كم من محلك` : " قرب محلك") : "";
		return `قارن ماتشو ${what}${near}${area ? ` في ${area}` : ""}`;
	}
	const what = `${count} ${places === 1 ? "place" : "places"}`;
	const near = owner ? (radius ? ` within ${radius} km of your shop` : " near your shop") : "";
	return `Machu compared ${what}${near}${area ? ` in ${area}` : ""}`;
}

export function reviewsRead(locale: Locale, count: number, written: string): string {
	if (locale === "ar") {
		const what = count >= 3 && count <= 10 ? "مراجعات" : "مراجعة";
		return `قرأ ماتشو ${written} ${what}`;
	}
	return `${written} ${count === 1 ? "review" : "reviews"} read`;
}

export function checkedOn(locale: Locale, date: string): string {
	return locale === "ar" ? `تم التحقق في ${date}.` : `Checked on ${date}.`;
}

/** The hours in which every place with known hours is closed. `times` are the ranges, already written. */
export function closedSentence(
	locale: Locale,
	{
		times,
		known,
		total,
		count,
		day,
	}: { times: string[] | "day"; known: number; total: number; count: string; day?: string },
): string {
	const some = known < total;
	if (locale === "ar") {
		const who = some
			? `من بين الأماكن المعروفة مواعيدها (${count})، `
			: known === 2
				? "المكانان "
				: `كل الأماكن (${count}) `;
		const all = some ? "كلها مغلقة" : known === 2 ? "مغلقان" : "مغلقة";
		const when = times === "day" ? "طوال اليوم" : times.join(" و");
		return `${who}${all} ${when}${day ? ` (${day})` : ""}`;
	}
	const who = some
		? `Of the ${count} places with known hours, all are`
		: known === 2
			? "Both places are"
			: `All ${count} places are`;
	const when = times === "day" ? "all day" : times.join(" and ");
	return `${who} closed ${when}${day ? ` on ${day}` : ""}`;
}

export function range(locale: Locale, from: string, to: string): string {
	return locale === "ar" ? `من ${from} إلى ${to}` : `from ${from} to ${to}`;
}

export function priceAxis(locale: Locale, item: string | undefined, currency: string): string {
	if (locale === "ar") return item ? `السعر: ${item} (${currency})` : `السعر (${currency})`;
	return item ? `Price: ${item} (${currency})` : `Price (${currency})`;
}
