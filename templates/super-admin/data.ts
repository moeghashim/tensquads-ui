/* Sample data. Every store and person is fictional. "Now" is 22 December 2026, 14:20 UTC. */
import type { AdminUser, Approval, ErrorGroup, Localized, ServerState, StoreRecord, Visit } from "./types";

export const sampleNow = "2026-12-22T14:20:00Z";

export const sampleAdmin: AdminUser = {
	name: { en: "Moe Ghashim", ar: "مهند غشيم" },
	role: { en: "Super admin", ar: "مشرف المنصة" },
};

const both = (en: string, ar: string): Localized => ({ en, ar });
const at = (time: string) => `2026-12-22T${time}:00Z`;

const plans = {
	Scale: { name: both("Scale", "التوسّع"), price: 399 },
	Growth: { name: both("Growth", "النمو"), price: 149 },
	Starter: { name: both("Starter", "البداية"), price: 49 },
};

// Two weeks of daily sales that add up to 14 of the 22 days of this month.
function daily(id: string, month: number) {
	const shape = [0.82, 0.86, 0.9, 1.12, 1.3, 1.18, 0.8, 0.84, 0.92, 0.97, 1.2, 1.36, 1.02, 0.95];
	const seed = [...id].reduce((sum, letter) => sum + letter.charCodeAt(0), 0);
	const raw = shape.map((factor, i) => factor * (1 + (((i * ((seed % 5) + 2) + seed) % 7) - 3) * 0.045));
	const sum = raw.reduce((total, value) => total + value, 0);
	return raw.map((factor) => Math.round((month * (14 / 22) * factor) / sum));
}

type Seed = Pick<StoreRecord, "id" | "kind" | "state" | "tasks" | "trialEndsInDays" | "trialNote" | "waitingOrders"> & {
	name: [string, string];
	city: [string, string];
	owner: [string, string, string, string];
	plan: keyof typeof plans;
	sales: [total: number, month: number, orders: number];
	cost: [models: number, servers: number, messages: number, search: number];
	uptime: [web: number, squad: number, db: number] | null;
	errors?: ErrorGroup[];
	stopped?: { squad: string };
};

function store({ name, city, owner, plan, sales, cost, uptime, errors = [], stopped, ...rest }: Seed): StoreRecord {
	const server = (index: 0 | 1 | 2, state: ServerState = uptime ? "running" : "off") => ({
		state,
		uptime: uptime?.[index] ?? null,
	});
	const [total, month, orders] = sales;
	const [models, servers, messages, search] = cost;
	return {
		...rest,
		name: both(...name),
		city: both(...city),
		owner: { name: both(owner[0], owner[1]), firstName: both(owner[2], owner[3]) },
		plan: plans[plan],
		currency: "USD",
		sales: { total, month, orders, daily: daily(rest.id, month) },
		cost: { models, servers, messages, search },
		servers: {
			web: server(0),
			squad: stopped ? { ...server(1, "stopped"), stoppedAt: stopped.squad } : server(1),
			db: server(2),
		},
		errors,
	};
}

const error = (
	id: string,
	what: [string, string],
	where: [string, string],
	count: number,
	time: string,
	server?: ErrorGroup["server"],
): ErrorGroup => ({ id, what: both(...what), where: both(...where), count, lastSeen: at(time), server });

const website: [string, string] = ["Website", "الموقع"];
const payments: [string, string] = ["Payments are not connected", "المدفوعات غير مربوطة"];

export const sampleStores: StoreRecord[] = [
	store({
		id: "olive-thyme",
		name: ["Olive & Thyme", "زيتون وزعتر"],
		city: ["Austin", "أوستن"],
		owner: ["Sara Haddad", "سارة حداد", "Sara", "سارة"],
		kind: "restaurant",
		plan: "Scale",
		state: "active",
		sales: [412860, 38420, 1212],
		cost: [74.2, 28, 14.1, 5.1],
		uptime: [99.99, 99.97, 99.99],
		tasks: 418,
	}),
	store({
		id: "harbor-grill",
		name: ["Harbor Grill", "مشويات المرفأ"],
		city: ["Boston", "بوسطن"],
		owner: ["Daniel Reyes", "دانيال رييس", "Daniel", "دانيال"],
		kind: "restaurant",
		plan: "Scale",
		state: "active",
		sales: [366210, 29180, 894],
		cost: [112.6, 34, 16.2, 6.1],
		uptime: [99.96, 99.41, 99.98],
		stopped: { squad: at("14:06") },
		waitingOrders: 6,
		errors: [
			error("timeout", ["Order intake timed out", "انتهت مهلة استقبال الطلبات"], ["Squad server", "خادم الفريق"], 34, "14:19", "squad"),
			error("printer", ["Kitchen printer did not answer", "طابعة المطبخ لا تستجيب"], ["Kitchen printer", "طابعة المطبخ"], 7, "13:41"),
		],
		tasks: 301,
	}),
	store({
		id: "saffron-house",
		name: ["Saffron House", "بيت الزعفران"],
		city: ["Chicago", "شيكاغو"],
		owner: ["Layla Nasser", "ليلى ناصر", "Layla", "ليلى"],
		kind: "restaurant",
		plan: "Growth",
		state: "active",
		sales: [188540, 17960, 603],
		cost: [134.5, 21, 10.4, 5.3],
		uptime: [99.98, 99.9, 99.99],
		errors: [
			error("bounce", ["Supplier email bounced", "ارتدّ بريد المورّد"], ["Inventory", "المخزون"], 2, "11:05"),
			error("photo", ["Menu photo upload failed", "تعذّر رفع صورة القائمة"], website, 1, "09:32"),
		],
		tasks: 264,
	}),
	store({
		id: "juniper-bakery",
		name: ["Juniper Bakery", "مخبز العرعر"],
		city: ["Portland", "بورتلاند"],
		owner: ["Tom Whitfield", "توم ويتفيلد", "Tom", "توم"],
		kind: "bakery",
		plan: "Growth",
		state: "active",
		sales: [142300, 12840, 1038],
		cost: [21.7, 18, 6.2, 2.2],
		uptime: [99.99, 99.98, 99.99],
		tasks: 196,
	}),
	store({
		id: "cedar-coffee",
		name: ["Cedar Coffee", "قهوة الصنوبر"],
		city: ["Denver", "دنفر"],
		owner: ["Rana Khoury", "رنا خوري", "Rana", "رنا"],
		kind: "cafe",
		plan: "Growth",
		state: "active",
		sales: [97480, 9310, 1164],
		cost: [14.9, 18, 4.8, 1.9],
		uptime: [99.97, 99.99, 99.99],
		errors: [error("retry", ["Card payment was tried again", "أُعيدت محاولة الدفع بالبطاقة"], website, 1, "08:14")],
		tasks: 173,
	}),
	store({
		id: "little-plum",
		name: ["Little Plum", "البرقوقة الصغيرة"],
		city: ["Seattle", "سياتل"],
		owner: ["Mei Tanaka", "مي تاناكا", "Mei", "مي"],
		kind: "restaurant",
		plan: "Starter",
		state: "active",
		sales: [31720, 4150, 131],
		cost: [6.1, 9, 2.1, 1.1],
		uptime: [99.98, 99.96, 99.99],
		tasks: 58,
	}),
	store({
		id: "casa-verde",
		name: ["Casa Verde", "البيت الأخضر"],
		city: ["Miami", "ميامي"],
		owner: ["Ana Duarte", "آنا دوارتي", "Ana", "آنا"],
		kind: "restaurant",
		plan: "Growth",
		state: "trial",
		trialEndsInDays: 2,
		trialNote: both("Payments are not connected yet.", "لم يكتمل ربط المدفوعات بعد."),
		sales: [6240, 2180, 72],
		cost: [9.8, 9, 2.4, 1.5],
		uptime: [99.95, 99.93, 99.99],
		errors: [error("payments", payments, ["Checkout", "صفحة الدفع"], 2, "12:48")],
		tasks: 41,
	}),
	store({
		id: "northstar-goods",
		name: ["Northstar Goods", "بضائع نجمة الشمال"],
		city: ["Nashville", "ناشفيل"],
		owner: ["Owen Clarke", "أوين كلارك", "Owen", "أوين"],
		kind: "shop",
		plan: "Starter",
		state: "trial",
		sales: [3910, 1460, 38],
		cost: [3.6, 9, 0.9, 0.7],
		uptime: [99.97, 99.95, 99.99],
		tasks: 19,
	}),
	store({
		id: "marrow-rye",
		name: ["Marrow & Rye", "مارو وراي"],
		city: ["Detroit", "ديترويت"],
		owner: ["Joel Brandt", "جويل برانت", "Joel", "جويل"],
		kind: "restaurant",
		plan: "Growth",
		state: "paused",
		sales: [54070, 0, 0],
		cost: [0, 1.9, 0, 0],
		uptime: null,
		tasks: 0,
	}),
];

const moe = sampleAdmin.name;
const priya = both("Priya Shah", "بريا شاه");

const visit = (
	admin: Localized,
	storeId: string,
	day: number,
	time: string,
	seconds: number,
	reason?: [string, string],
): Visit => ({
	id: `${storeId}-${day}`,
	admin,
	storeId,
	at: `2026-12-${String(day).padStart(2, "0")}T${time}:00Z`,
	mode: reason ? "changes" : "view",
	reason: reason && both(...reason),
	seconds,
});

export const sampleVisits: Visit[] = [
	visit(priya, "harbor-grill", 18, "09:42", 360),
	visit(moe, "saffron-house", 16, "16:05", 660, ["Fix a menu price the owner asked about", "تصحيح سعر في القائمة بطلب من المالك"]),
	visit(moe, "harbor-grill", 11, "11:20", 840, ["Connect the kitchen printer", "ربط طابعة المطبخ"]),
	visit(priya, "olive-thyme", 9, "15:31", 240),
	visit(priya, "casa-verde", 8, "10:12", 180),
	visit(moe, "marrow-rye", 1, "17:48", 300, ["Pause the store for the owner", "إيقاف المتجر مؤقتًا بطلب من المالك"]),
];

const supplier: Record<string, [price: number, en: string, ar: string]> = {
	"olive-thyme": [684, "Order 12 cases of olive oil", "شراء ١٢ صندوقًا من زيت الزيتون"],
	"harbor-grill": [612, "Order 40 lb of salmon", "شراء ٤٠ رطلًا من السلمون"],
	"saffron-house": [96, "Order 30 lb of basmati rice", "شراء ٣٠ رطلًا من أرز البسمتي"],
	"juniper-bakery": [148, "Order 200 lb of bread flour", "شراء ٢٠٠ رطل من دقيق الخبز"],
	"cedar-coffee": [295, "Order 25 lb of espresso beans", "شراء ٢٥ رطلًا من حبوب الإسبريسو"],
	"little-plum": [58, "Order 20 lb of tomatoes", "شراء ٢٠ رطلًا من الطماطم"],
	"casa-verde": [58, "Order 20 lb of tomatoes", "شراء ٢٠ رطلًا من الطماطم"],
	"northstar-goods": [540, "Order 60 canvas totes", "شراء ٦٠ حقيبة قماشية"],
};

/** What waits for the owner of a sample store. */
export function sampleApprovals(store: StoreRecord): Approval[] {
	const order = supplier[store.id];
	if (store.state === "paused" || !order) return [];
	const [price, en, ar] = order;
	return [
		{
			id: "refund",
			title: both("Refund", "ردّ مبلغ"),
			agent: "kyoto",
			content: both(
				"Refund $42.00 for order 2198. One dish was missing.",
				"ردّ \u2068٤٢ $\u2069 عن الطلب رقم ٢١٩٨ بسبب طبق ناقص.",
			),
			amount: 42,
		},
		{
			id: "order",
			title: both("Supplier order", "طلب من المورّد"),
			agent: "giza",
			content: both(`${en}, $${price}.`, `${ar} بقيمة \u2068${new Intl.NumberFormat("ar-EG-u-nu-arab").format(price)} $\u2069.`),
			amount: price,
		},
	];
}
