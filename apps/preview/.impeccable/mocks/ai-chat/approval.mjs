// ApprovalCard upgrades comp: risk level, expiry, Allow once / Always allow / Deny, drawn marks (v0.6-ai-chat 001, task 003, D38).
// Run: node apps/preview/.impeccable/mocks/ai-chat/approval.mjs
// Writes approval-{en-light,en-dark,ar-light}.html.
import { writeFileSync } from "node:fs";
import { apiCaption, fmt, icon, mate, mateName, motionCaption, page } from "./parts.mjs";

const copy = {
	en: {
		eyebrow: "v0.6-ai-chat · Task 003",
		title: "ApprovalCard: risk, expiry, Allow once and Always allow",
		lead: "Upgrades to ApprovalCard for live agent actions. Adds a risk level badge, an expiry countdown, optional Allow once / Always allow controls, and a D36 drawn mark on decision. Existing cards without the new props stay unchanged.",
		secChat: "In context: approvals inside a chat with Petra",
		secChatSub: "Three risk levels in one thread. High risk hides Always allow and highlights an urgent countdown.",
		secDecided: "Decided and expired states",
		secDecidedSub: "Once a person answers, or the timer runs out, the card locks and draws its outcome mark.",
		secCompat: "Backward compatibility (default props)",
		secCompatSub: "When risk, expiresAt and allowAlways are omitted, ApprovalCard renders the exact v0.2 Approve / Decline layout.",
		role: "Squad lead",
		newChat: "New chat",
		petraIntro: "Three actions need your decision before the squad continues.",
		risk: { low: "Low risk", medium: "Medium risk", high: "High risk" },
		expiresIn: (t) => `Expires in ${t}`,
		expired: "Expired",
		task: "Task",
		amount: "Amount",
		limit: "Refund limit",
		allowOnce: "Allow once",
		alwaysAllow: "Always allow",
		deny: "Deny",
		approve: "Approve",
		decline: "Decline",
		alwaysHint: "Always allow creates a standing rule for refunds under SAR 250.",
		outcomes: {
			once: "Allowed once",
			always: "Always allowed · rule saved",
			denied: "Denied",
			expired: "Expired · action canceled",
		},
		cards: {
			medium: {
				title: "Issue customer refund",
				agent: "pisa",
				taskId: "task-1044",
				content: "Refund SAR 240.00 to Yousef Nasser for order #1044 (damaged stoneware mugs verified by Kyoto).",
				amount: fmt.sar(240, "en"),
				limitLabel: "Refund limit",
				limit: fmt.sar(250, "en"),
				timer: "14:32",
			},
			high: {
				title: "Release supplier payout",
				agent: "zurich",
				taskId: "task-1048",
				content: "Transfer SAR 18,500.00 to Riyadh Packaging Co. for November invoice #INV-882.",
				amount: fmt.sar(18500, "en"),
				limitLabel: "Payout limit",
				limit: fmt.sar(10000, "en"),
				timer: "01:45",
			},
			low: {
				title: "Publish catalog price update",
				agent: "rio",
				taskId: "task-1051",
				content: "Update 6 seasonal homeware listings with the approved 10% weekend discount.",
				timer: "58:10",
			},
			legacy: {
				title: "Send restock purchase order",
				agent: "giza",
				taskId: "task-1039",
				content: "Order 40 units of Linen throw, sand from Al-Noor Textiles.",
				amount: fmt.sar(4800, "en"),
				limitLabel: "Order limit",
				limit: fmt.sar(5000, "en"),
			},
		},
		apiApproval: '<code>risk="high"</code> hides "Always allow" automatically. The callback reports <code>onDecision(decision, { scope: "once" | "always" })</code>; the host maps the scope to the platform.',
		motionDraw: "Outcome check and cross use SVG <code>stroke-dashoffset</code> draw over <code>--ts-duration-enter</code> (240 ms) with <code>--ts-ease-enter</code>. Reduced motion fades the mark in without stroke movement.",
		motionUrgent: "Expiry ticks calmly in tabular numerals; below 2 minutes it switches to <code>--ts-warning-text</code> without pulsing or flashing.",
	},
	ar: {
		eyebrow: "v0.6-ai-chat · المهمة ٠٠٣",
		title: "بطاقة الموافقة: المخاطرة، المهلة، السماح مرة واحدة، والسماح دائمًا",
		lead: "ترقيات لبطاقة الموافقة لإجراءات الوكلاء. تضيف شارة مستوى المخاطرة، عدّاد المهلة، خيارات السماح مرة واحدة أو دائمًا، وعلامة مرسومة عند القرار وفق D36. البطاقات الحالية دون الخصائص الجديدة تبقى دون تغيير.",
		secChat: "في السياق: موافقات داخل محادثة مع بترا",
		secChatSub: "ثلاثة مستويات مخاطرة في سلسلة واحدة. المخاطرة العالية تخفي خيار السماح دائمًا وتبرز المهلة القريبة.",
		secDecided: "حالات القرار وانتهاء المهلة",
		secDecidedSub: "عند اتخاذ القرار أو انتهاء الوقت تقفل البطاقة وتظهر علامة النتيجة المرسومة.",
		secCompat: "التوافق السابق (الخصائص الافتراضية)",
		secCompatSub: "عند عدم تمرير المخاطرة أو المهلة أو السماح دائمًا، تظهر البطاقة بنفس تخطيط v0.2 (موافقة / رفض).",
		role: "قائدة الفريق",
		newChat: "محادثة جديدة",
		petraIntro: "ثلاثة إجراءات تنتظر قرارك قبل أن يواصل الفريق العمل.",
		risk: { low: "مخاطرة منخفضة", medium: "مخاطرة متوسطة", high: "مخاطرة عالية" },
		expiresIn: (t) => `تنتهي خلال ${t}`,
		expired: "انتهت المهلة",
		task: "المهمة",
		amount: "المبلغ",
		limit: "حد الاسترداد",
		allowOnce: "السماح مرة واحدة",
		alwaysAllow: "السماح دائمًا",
		deny: "رفض",
		approve: "موافقة",
		decline: "رفض",
		alwaysHint: "السماح دائمًا ينشئ قاعدة دائمة للاستردادات الأقل من ٢٥٠ ر.س.",
		outcomes: {
			once: "تم السماح مرة واحدة",
			always: "مسموح دائمًا · حُفظت القاعدة",
			denied: "تم الرفض",
			expired: "انتهت المهلة · أُلغي الإجراء",
		},
		cards: {
			medium: {
				title: "إصدار استرداد للعميل",
				agent: "pisa",
				taskId: "task-1044",
				content: "استرداد ٢٤٠٫٠٠ ر.س. إلى يوسف ناصر للطلب #١٠٤٤ (تلف أكواب فخارية تحقق منه كيوتو).",
				amount: fmt.sar(240, "ar"),
				limitLabel: "حد الاسترداد",
				limit: fmt.sar(250, "ar"),
				timer: "١٤:٣٢",
			},
			high: {
				title: "تحويل دفعة المورّد",
				agent: "zurich",
				taskId: "task-1048",
				content: "تحويل ١٨٬٥٠٠٫٠٠ ر.س. إلى شركة الرياض للتغليف لفاتورة نوفمبر #INV-882.",
				amount: fmt.sar(18500, "ar"),
				limitLabel: "حد التحويل",
				limit: fmt.sar(10000, "ar"),
				timer: "٠١:٤٥",
			},
			low: {
				title: "نشر تحديث أسعار المتجر",
				agent: "rio",
				taskId: "task-1051",
				content: "تحديث ٦ منتجات منزلية بخصم نهاية الأسبوع المعتمد بنسبة ١٠٪.",
				timer: "٥٨:١٠",
			},
			legacy: {
				title: "إرسال أمر شراء للمخزون",
				agent: "giza",
				taskId: "task-1039",
				content: "طلب ٤٠ قطعة من غطاء كتان رملي من النور للمنسوجات.",
				amount: fmt.sar(4800, "ar"),
				limitLabel: "حد الطلب",
				limit: fmt.sar(5000, "ar"),
			},
		},
		apiApproval: 'القيمة <code>risk="high"</code> تخفي «السماح دائمًا» تلقائيًا. ويُبلغ ردّ النداء بـ <code>onDecision(decision, { scope: "once" | "always" })</code> ليحوّل المضيف النطاق إلى المنصة.',
		motionDraw: "علامة الصح أو الخطأ تُرسم بـ <code>stroke-dashoffset</code> خلال <code>--ts-duration-enter</code> (240ms) بـ <code>--ts-ease-enter</code>، وتتحول إلى تلاشي عند تقليل الحركة.",
		motionUrgent: "يعدّ المؤقت بهدوء بأرقام مجدولة؛ وتحت دقيقتين يتحول لونه إلى <code>--ts-warning-text</code> دون وميض.",
	},
};

const riskTone = { low: "default", medium: "warning", high: "danger" };

const drawnCheck =
	'<svg class="ap-draw" aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path class="ap-draw__path" d="m3 8.2 3.2 3.2L13 4.6"/></svg>';
const drawnCross =
	'<svg class="ap-draw" aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path class="ap-draw__path" d="m4 4 8 8M12 4l-8 8"/></svg>';

function approvalCard(l, card, { risk, urgent = false, allowAlways = false, hint = "", outcome = null, legacy = false } = {}) {
	const c = copy[l];
	const locked = Boolean(outcome);
	const riskBadge = risk
		? `<span data-slot="badge" class="ts-badge ts-badge--${riskTone[risk]}">${c.risk[risk]}</span>`
		: "";
	const expiry = card.timer
		? `<span class="ts-approval-card__expiry${urgent ? " is-urgent" : ""}${outcome === "expired" ? " is-expired" : ""}">${icon.clock}<span>${outcome === "expired" ? c.expired : c.expiresIn(card.timer)}</span></span>`
		: "";

	let outcomeHtml = "";
	if (outcome === "once" || outcome === "always") {
		outcomeHtml = `<span class="ts-approval-card__outcome" data-decision="approve">${drawnCheck}<span>${c.outcomes[outcome]}</span></span>`;
	} else if (outcome === "denied") {
		outcomeHtml = `<span class="ts-approval-card__outcome" data-decision="reject">${drawnCross}<span>${c.outcomes.denied}</span></span>`;
	} else if (outcome === "expired") {
		outcomeHtml = `<span class="ts-approval-card__outcome" data-decision="expired">${icon.clock}<span>${c.outcomes.expired}</span></span>`;
	}

	const buttons = legacy
		? `<button type="button" class="ts-button ts-button--solid ts-button--md ts-button--pill" data-slot="button">${c.approve}</button>
		   <button type="button" class="ts-button ts-button--soft ts-button--md ts-button--pill" data-slot="button">${c.decline}</button>`
		: `<button type="button" class="ts-button ts-button--solid ts-button--md ts-button--pill" data-slot="button" ${locked ? "disabled data-disabled" : ""} data-agent-confirm="Confirm ${card.title}">${c.allowOnce}</button>
		   ${allowAlways ? `<button type="button" class="ts-button ts-button--soft ts-button--md ts-button--pill" data-slot="button" ${locked ? "disabled data-disabled" : ""} data-agent-confirm="Always allow ${card.title}">${c.alwaysAllow}</button>` : ""}
		   <button type="button" class="ts-button ts-button--outline ts-button--md ts-button--pill" data-slot="button" ${locked ? "disabled data-disabled" : ""}>${c.deny}</button>`;

	return `<section data-slot="card" data-variant="inset" class="ts-card ts-approval-card${risk === "high" ? " ts-approval-card--high" : ""}">
	<header class="ts-card__header" data-slot="card-header">
		<div class="ts-card__heading"><div class="ts-card__title-row"><h3 class="ts-card__title">${card.title}</h3></div></div>
		${riskBadge || expiry ? `<div class="ts-card__head-end ap-head-end">${expiry}${riskBadge}</div>` : ""}
	</header>
	<div class="ts-card__body" data-slot="card-body">
		<div class="ts-approval-card__meta">
			<span class="ts-approval-card__agent">${mate(card.agent, 20, outcome ? "done" : "waiting")}${mateName(card.agent, l)}</span>
			<span class="ts-approval-card__task">${c.task}: <bdi dir="ltr">${card.taskId}</bdi></span>
		</div>
		<p class="ts-approval-card__content">${card.content}</p>
		${card.amount ? `<p class="ts-approval-card__limit"><span><span>${c.amount} </span><strong class="ts-approval-card__amount">${card.amount}</strong></span><span>${card.limitLabel ?? c.limit} ${card.limit}</span></p>` : ""}
		<div class="ts-approval-card__footer">${outcomeHtml}${buttons}</div>
		${hint && !locked ? `<p class="ts-approval-card__hint">${hint}</p>` : ""}
	</div>
</section>`;
}

const css = `
.ap-frame{border:1px solid var(--ts-border-subtle);border-radius:var(--ts-radius-3xl);overflow:hidden;box-shadow:var(--ts-shadow-100);background:var(--ts-surface)}
.ap-frame .ts-chat__header{padding-block:var(--ts-space-3);padding-inline:var(--ts-space-5)}
.ap-agent-head{display:flex;align-items:center;gap:var(--ts-space-3)}
.ap-agent-head > div{display:grid}
.ap-agent-head strong{color:var(--ts-text-emphasis);font-size:var(--ts-text-sm-font-size);line-height:var(--ts-text-sm-line-height);font-weight:600}
.ap-agent-head span{color:var(--ts-text-secondary);font-size:var(--ts-text-xs-font-size)}
.ap-turn{display:flex;align-items:flex-start;gap:var(--ts-space-3);min-inline-size:0}
.ap-turn__body{display:grid;gap:var(--ts-space-3);flex:1 1 auto;min-inline-size:0}
.ap-intro{margin:0;color:var(--ts-text-emphasis);font-size:var(--ts-text-md-font-size);line-height:var(--ts-text-md-line-height)}

/* ApprovalCard additions */
.ts-approval-card--high{border-inline-start:2px solid var(--ts-danger-solid) !important}
.ap-head-end{gap:var(--ts-space-2)}
.ts-approval-card__expiry{display:inline-flex;align-items:center;gap:var(--ts-space-1);color:var(--ts-text-secondary);font-size:var(--ts-text-xs-font-size);line-height:var(--ts-text-xs-line-height);font-weight:500;font-variant-numeric:tabular-nums;white-space:nowrap}
.ts-approval-card__expiry svg{inline-size:var(--ts-icon-xs);block-size:var(--ts-icon-xs);flex:none}
.ts-approval-card__expiry.is-urgent{color:var(--ts-warning-text)}
[data-theme="dark"] .ts-approval-card__expiry.is-urgent{color:var(--ts-warning-surface-text)}
.ts-approval-card__expiry.is-expired{color:var(--ts-text-tertiary)}
.ts-approval-card__hint{margin:0;color:var(--ts-text-secondary);font-size:var(--ts-text-xs-font-size);line-height:var(--ts-text-xs-line-height)}
.ts-approval-card__outcome[data-decision="expired"]{color:var(--ts-text-secondary)}
.ap-draw__path{stroke-dasharray:28;stroke-dashoffset:0;animation:ap-stroke var(--ts-duration-enter) var(--ts-ease-enter) both}
@keyframes ap-stroke{from{stroke-dashoffset:28}to{stroke-dashoffset:0}}
@media (prefers-reduced-motion:reduce){.ap-draw__path{animation:none}}

.ap-decided-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--ts-space-4)}
.ap-compat-wrap{max-inline-size:40rem}
@media (max-width:52rem){
	.ap-decided-grid{grid-template-columns:minmax(0,1fr)}
	.ap-turn{flex-direction:column;gap:var(--ts-space-2)}
}
`;

function body(l) {
	const c = copy[l];
	return `<main class="board">
	<p class="eyebrow">${c.eyebrow}</p>
	<h1>${c.title}</h1>
	<p class="lead">${c.lead}</p>

	<div class="section-head"><h2>${c.secChat}</h2><p>${c.secChatSub}</p></div>
	<section class="ap-frame" aria-label="${c.secChat}">
		<div class="ts-chat">
			<header class="ts-chat__header">
				<div class="ap-agent-head">${mate("petra", 36, "waiting")}<div><strong>${mateName("petra", l)}</strong><span>${c.role}</span></div></div>
				<button type="button" class="ts-button ts-button--soft ts-button--sm ts-button--pill" data-slot="button">${c.newChat}</button>
			</header>
			<div class="ts-chat__log">
				<div class="ts-chat__log-content">
					<div class="ap-turn">
						<div>${mate("petra", 32, "waiting")}</div>
						<div class="ap-turn__body">
							<p class="ap-intro">${c.petraIntro}</p>
							${approvalCard(l, c.cards.medium, { risk: "medium", allowAlways: true, hint: c.alwaysHint })}
							${approvalCard(l, c.cards.high, { risk: "high", urgent: true, allowAlways: false })}
							${approvalCard(l, c.cards.low, { risk: "low", allowAlways: true })}
						</div>
					</div>
				</div>
			</div>
		</div>
	</section>

	<div class="section-head"><h2>${c.secDecided}</h2><p>${c.secDecidedSub}</p></div>
	<div class="ap-decided-grid">
		<div class="spec-cell">
			<h3>${c.outcomes.once}</h3>
			${approvalCard(l, c.cards.medium, { risk: "medium", allowAlways: true, outcome: "once" })}
		</div>
		<div class="spec-cell">
			<h3>${c.outcomes.always}</h3>
			${approvalCard(l, c.cards.low, { risk: "low", allowAlways: true, outcome: "always" })}
		</div>
		<div class="spec-cell">
			<h3>${c.outcomes.denied}</h3>
			${approvalCard(l, c.cards.high, { risk: "high", outcome: "denied" })}
		</div>
		<div class="spec-cell">
			<h3>${c.outcomes.expired}</h3>
			${approvalCard(l, c.cards.medium, { risk: "medium", allowAlways: true, outcome: "expired" })}
		</div>
	</div>
	<div class="stack" style="margin-block-start:var(--ts-space-4)">
		${apiCaption(l, c.apiApproval)}
		${motionCaption(l === "ar" ? "علامة مرسومة" : "Drawn marks", c.motionDraw)}
		${motionCaption(l === "ar" ? "عدّاد هادئ" : "Calm countdown", c.motionUrgent)}
	</div>

	<div class="section-head"><h2>${c.secCompat}</h2><p>${c.secCompatSub}</p></div>
	<div class="ap-compat-wrap">
		${approvalCard(l, c.cards.legacy, { legacy: true })}
	</div>
</main>`;
}

const out = (name) => new URL(name, import.meta.url);
for (const [l, theme] of [["en", "light"], ["en", "dark"], ["ar", "light"]]) {
	writeFileSync(
		out(`approval-${l}-${theme}.html`),
		page({ title: `ApprovalCard comp (${l}, ${theme})`, locale: l, theme, css, body: body(l) }),
	);
}
