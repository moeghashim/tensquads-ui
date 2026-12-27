const store = `Store data (JSON). Answer from it only.\n` + JSON.stringify({
  store: "Sidra Burgers, Riyadh", currency: "SAR", today: "Sunday 27 December 2026",
  salesLast7Days: [["Mon", 4210], ["Tue", 3980], ["Wed", 4550], ["Thu", 6120], ["Fri", 8240], ["Sat", 7900], ["Sun", 5310]], salesPrevious7DaysTotal: 36900, ordersThisWeek: 612, averageOrder: 65.9,
  topDishes: [["Smash classic", 214], ["Truffle double", 131], ["Chicken crisp", 118], ["Loaded fries", 97], ["Halloumi stack", 52]],
  ordersWaiting: [{ id: 1042, customer: "Noura", items: 3, total: 142, status: "Refund asked", since: "12 min" }, { id: 1044, customer: "Fahad", items: 1, total: 39, status: "Preparing", since: "6 min" }, { id: 1045, customer: "Sara", items: 5, total: 231, status: "Preparing", since: "4 min" }, { id: 1046, customer: "Omar", items: 2, total: 88, status: "New", since: "1 min" }],
  refundRequest: { order: 1042, amountSAR: 142, reason: "Arrived cold, photo attached", rule: "Refunds above 100 SAR need the owner" },
  ordersByHour: { "12-14": 74, "14-17": 41, "17-20": 160, "20-23": 248, "23-02": 89 }, busiest: "Friday 20:00 to 23:00",
  squadNow: [{ agent: "rio", task: "Answering 3 Google reviews", state: "working", progress: 60 }, { agent: "kyoto", task: "Photos for 2 new dishes", state: "working", progress: 25 }, { agent: "zurich", task: "Weekly cost check", state: "done" }, { agent: "giza", task: "Order buns from supplier", state: "waiting for your approval" }],
  menuChanges: [{ date: "3 Dec", change: "Added Truffle double at 48 SAR" }, { date: "11 Dec", change: "Smash classic from 29 to 31 SAR" }, { date: "20 Dec", change: "Removed Beet burger" }],
  reviews: { average: 4.6, count: 1284, newThisWeek: 23, complaint: "Delivery is slow after 21:00" },
  plans: [{ name: "Starter", price: 199, bots: 3, branches: 1 }, { name: "Growth", price: 499, bots: 8, branches: 3, current: true }, { name: "Scale", price: 1199, bots: 13, branches: 10 }],
}) + `\nThe squad lead is Petra. You are Petra. The reader is the store owner.`;
export const extra = store;
export const cases = [
  ["sales-en", "en", "How did sales go this week?"], ["sales-ar", "ar", "كيف كانت المبيعات هذا الأسبوع؟"],
  ["orders-en", "en", "Which orders are waiting?"], ["refund-en", "en", "Can we refund order 1042? Let me decide."],
  ["product-ar", "ar", "أريد إضافة منتج جديد إلى القائمة. اعرض لي النموذج."], ["squad-en", "en", "What is the squad doing right now?"],
  ["dishes-en", "en", "Compare my top five dishes."], ["busy-ar", "ar", "متى يكون المطعم أكثر ازدحاماً؟"],
  ["menu-en", "en", "What changed on my menu this month?"], ["plans-ar", "ar", "قارن بين الباقات المتاحة لي."],
  ["report-en", "en", "Give me my morning report: sales, orders, the squad and what needs me."], ["report-ar", "ar", "أعطني تقرير الصباح: المبيعات والطلبات والفريق وما يحتاج قراري."],
  ["delivery-en", "en", "Set up delivery for me. Ask me what you need to know."], ["thanks-en", "en", "Thanks, that is all for now."],
];
