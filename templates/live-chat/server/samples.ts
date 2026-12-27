import type { Locale } from "@tensquads/ui/schemas";
import { copy } from "../copy";

/**
 * Replies that Claude gave to the first questions, with this data. The route streams them when it has no model.
 */
export const recorded: { [L in Locale]: Record<keyof (typeof copy)[L]["questions"], string> } = {
	en: {
		sales: `Sales were up this week: **SAR 40,310**, about 9% more than the week before. Friday and Saturday brought in the most, and 20:00 to 23:00 on Friday was the busiest window.

\`\`\`openui
root = Card("Sales this week", "Mon to Sun", null, [sales, orders], null, null, null, "stat-grid")
sales = StatTile("Sales", "SAR 40,310", null, null, "Week before: SAR 36,900", {text: "+9.2%", tone: "positive"})
orders = StatTile("Orders", "612", null, null, "Average order SAR 65.90")
\`\`\`

\`\`\`openui
root = BarChart([{label: "Mon", value: 4210}, {label: "Tue", value: 3980}, {label: "Wed", value: 4550}, {label: "Thu", value: 6120}, {label: "Fri", value: 8240}, {label: "Sat", value: 7900}, {label: "Sun", value: 5310}], null, "Fri", "Sales by day in SAR")
\`\`\``,
		orders: `Four orders are waiting, and **#1042 needs you**: Noura's refund of SAR 142 is above your SAR 100 limit.

\`\`\`openui
root = DataTable("Orders waiting", [{key: "order", label: "Order", mono: true}, {key: "customer", label: "Customer"}, {key: "items", label: "Items", align: "end"}, {key: "total", label: "Total", align: "end"}, {key: "status", label: "Status"}, {key: "since", label: "Waiting", align: "end"}], [{id: "1042", cells: {order: "#1042", customer: "Noura", items: "3", total: "SAR 142", status: "Refund asked", since: "12 min"}}, {id: "1044", cells: {order: "#1044", customer: "Fahad", items: "1", total: "SAR 39", status: "Preparing", since: "6 min"}}, {id: "1045", cells: {order: "#1045", customer: "Sara", items: "5", total: "SAR 231", status: "Preparing", since: "4 min"}}, {id: "1046", cells: {order: "#1046", customer: "Omar", items: "2", total: "SAR 88", status: "New", since: "1 min"}}])
\`\`\``,
		refund: `Yes, you can, and it needs your approval because SAR 142 is above your SAR 100 limit.

\`\`\`openui
root = ApprovalCard("refund-1042", "Refund SAR 142 for order 1042", "Noura says the order arrived cold and attached a photo. 3 items, total SAR 142.", "refund-1042", "Refunds above SAR 100 need the owner")
\`\`\``,
		delivery: `A few details will let me set up delivery. The one review complaint in the data is slow delivery after 21:00, so choose your hours with that in mind.

\`\`\`openui
root = Form("setup-delivery", [area, fee, minimum, from, to, drivers, notes], "Send delivery details", {type: "setup-delivery"})
area = Textarea("Delivery areas", "Neighbourhoods or a radius from the store")
fee = CurrencyInput("Delivery fee", "SAR")
minimum = CurrencyInput("Minimum order", "SAR")
from = TimeInput("Delivery starts")
to = TimeInput("Delivery ends")
drivers = Select("Who delivers", ["Our own drivers", "A delivery company", "Both"], null, "Choose one")
notes = Textarea("Anything else", "Delivery apps you use, free delivery offers, limits at busy times")
\`\`\``,
	},
	ar: {
		sales: `المبيعات هذا الأسبوع **٤٠٬٣١٠ ر.س** من ٦١٢ طلباً، بزيادة ٩٫٢٪ عن الأسبوع السابق. أقوى يوم كان الجمعة، وأكثر الطلبات جاءت بين ٨ و١١ مساءً.

\`\`\`openui
root = Card("مبيعات هذا الأسبوع", "من الاثنين إلى الأحد", null, [total, orders, average], null, null, null, "stat-grid")
total = StatTile("المبيعات", "٤٠٬٣١٠ ر.س", null, null, "الأسبوع السابق: ٣٦٬٩٠٠ ر.س", {text: "+٩٫٢٪", tone: "positive"})
orders = StatTile("الطلبات", "٦١٢")
average = StatTile("متوسط الطلب", "٦٥٫٩ ر.س")
\`\`\`

\`\`\`openui
root = BarChart([{label: "الاثنين", value: 4210}, {label: "الثلاثاء", value: 3980}, {label: "الأربعاء", value: 4550}, {label: "الخميس", value: 6120}, {label: "الجمعة", value: 8240}, {label: "السبت", value: 7900}, {label: "الأحد", value: 5310}], null, "الجمعة", "المبيعات اليومية بالريال")
\`\`\``,
		orders: `أربعة طلبات تنتظر، و**الطلب ١٠٤٢** يحتاج قرارك.

\`\`\`openui
root = DataTable("الطلبات المفتوحة الآن", [{key: "id", label: "الطلب"}, {key: "customer", label: "العميل"}, {key: "items", label: "الأصناف", align: "end"}, {key: "total", label: "المبلغ", align: "end"}, {key: "status", label: "الحالة"}, {key: "since", label: "منذ"}], [{id: "1042", cells: {id: "١٠٤٢", customer: "نورة", items: "٣", total: "١٤٢ ر.س", status: "طلب استرداد", since: "١٢ دقيقة"}}, {id: "1044", cells: {id: "١٠٤٤", customer: "فهد", items: "١", total: "٣٩ ر.س", status: "قيد التحضير", since: "٦ دقائق"}}, {id: "1045", cells: {id: "١٠٤٥", customer: "سارة", items: "٥", total: "٢٣١ ر.س", status: "قيد التحضير", since: "٤ دقائق"}}, {id: "1046", cells: {id: "١٠٤٦", customer: "عمر", items: "٢", total: "٨٨ ر.س", status: "جديد", since: "دقيقة"}}])
\`\`\``,
		refund: `نعم، ويحتاج موافقتك لأن المبلغ يزيد على **١٠٠ ر.س**.

\`\`\`openui
root = ApprovalCard("refund-1042", "استرداد ١٤٢ ر.س للطلب ١٠٤٢ (نورة)", "وصل الطلب باردًا، والصورة مرفقة.", "refund-1042", "أي استرداد يزيد على ١٠٠ ر.س يحتاج إلى موافقتك")
\`\`\``,
		product: `هذا نموذج إضافة منتج جديد إلى القائمة. املأ البيانات ثم اضغط "إضافة المنتج".

\`\`\`openui
root = Form("add-product", [name, category, price, description, available], "إضافة المنتج", {type: "add-product"})
name = Field("اسم المنتج", "name", "مثال: برجر ترافل")
category = Select("التصنيف", ["برجر", "وجبات جانبية", "مشروبات"], null, "اختر التصنيف")
price = CurrencyInput("السعر", "SAR", null, "٠٫٠٠")
description = Textarea("الوصف", "مكونات المنتج باختصار")
available = Switch("متاح للبيع الآن", true)
\`\`\``,
	},
};

const words = {
	en: {
		note: "These are sample replies. Set ANTHROPIC_API_KEY on the server for real answers.",
		approved: "This is a sample: I noted your approval, but no money moved.",
		declined: "This is a sample: I noted your refusal, and nothing changed.",
		form: "This is a sample: I received your details, but nothing was saved.",
		other: "This sample knows only the first questions.",
	},
	ar: {
		note: "هذه ردود تجريبية. اضبط ANTHROPIC_API_KEY على الخادم للحصول على إجابات حقيقية.",
		approved: "هذا رد تجريبي: سجّلت موافقتك، لكن لم يتحرك أي مبلغ.",
		declined: "هذا رد تجريبي: سجّلت رفضك، ولم يتغير شيء.",
		form: "هذا رد تجريبي: استلمت بياناتك، لكن لم يُحفظ شيء.",
		other: "يعرف هذا المثال الأسئلة الأولى فقط.",
	},
};

/** The route gives an approval or a form to the model as a sentence that starts like this. */
const ACTION = /^(The user chose the action|اختار المستخدم الإجراء) /;

function answer(said: string, locale: Locale): string {
	const replies: Record<Locale, Record<string, string>> = recorded;
	for (const language of ["en", "ar"] as const) {
		const question = Object.entries(copy[language].questions).find(([, text]) => text === said);
		if (question) {
			const [id] = question;
			const reply = replies[locale][id] ?? replies[language][id];
			if (reply) return reply;
		}
	}
	const text = words[locale];
	if (!ACTION.test(said)) return text.other;
	if (said.includes('"decision":"approve"')) return text.approved;
	return said.includes('"decision":"reject"') ? text.declined : text.form;
}

export function sampleReply(turns: readonly { role: string; content: string }[], locale: Locale): string {
	const reply = answer(turns.at(-1)?.content.trim() ?? "", locale);
	const first = !turns.some((turn) => turn.role === "assistant");
	return first ? `${reply}\n\n${words[locale].note}` : reply;
}
