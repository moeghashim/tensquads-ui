/** What the model may answer from. Put your own numbers and records here, or read them for each request. */
export const storeData = {
	store: "Sidra Burgers, Riyadh",
	currency: "SAR",
	today: "Sunday 27 December 2026",
	salesLast7Days: [
		["Mon", 4210],
		["Tue", 3980],
		["Wed", 4550],
		["Thu", 6120],
		["Fri", 8240],
		["Sat", 7900],
		["Sun", 5310],
	],
	salesPrevious7DaysTotal: 36900,
	ordersThisWeek: 612,
	busiestOrderWindow: "Friday 20:00 to 23:00",
	reviewComplaints: ["Slow delivery after 21:00"],
	averageOrder: 65.9,
	ordersWaiting: [
		{ id: 1042, customer: "Noura", items: 3, total: 142, status: "Refund asked", since: "12 min" },
		{ id: 1044, customer: "Fahad", items: 1, total: 39, status: "Preparing", since: "6 min" },
		{ id: 1045, customer: "Sara", items: 5, total: 231, status: "Preparing", since: "4 min" },
		{ id: 1046, customer: "Omar", items: 2, total: 88, status: "New", since: "1 min" },
	],
	refundRequest: {
		order: 1042,
		amountSAR: 142,
		reason: "Arrived cold, photo attached",
		rule: "Refunds above 100 SAR need the owner",
	},
};
