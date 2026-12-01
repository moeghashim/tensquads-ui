// Chat set comp: Citation, Feedback, Suggestions, StarterCards, BranchSwitcher (v0.6-ai-chat 001, task 002, D38).
// Run: node apps/preview/.impeccable/mocks/ai-chat/chat-set.mjs
// Writes chat-set-{en-light,en-dark,ar-light}.html.
import { writeFileSync } from "node:fs";
import { apiCaption, fmt, icon, mate, mateName, motionCaption, page } from "./parts.mjs";

const copy = {
	en: {
		eyebrow: "v0.6-ai-chat · Task 002",
		title: "Chat set: Citation, Feedback, Suggestions, StarterCards and BranchSwitcher",
		lead: "Five chat parts that sit inside Chat and ChatReply. Quiet neutral surfaces, token-only states, and D36 motion recipes that confirm actions without noise.",
		secActive: "In context: reply with citations, feedback and branches",
		secActiveSub: "Petra answers an owner question with inline numbered sources, an open citation popover, feedback controls and a 2 of 3 branch switcher.",
		secEmpty: "In context: empty chat with StarterCards and Suggestions",
		secEmptySub: "Before the first turn, StarterCards offer four clear starting points while Suggestions sit above the composer.",
		secSpecs: "Component states and motion",
		secSpecsSub: "Every state for the five components, with D36 motion recipes.",
		role: "Squad lead",
		newChat: "New chat",
		userPrompt: "Why did refunds rise this week?",
		replyP1a: "Refunds rose from 1.8% to 3.4% between Tuesday and Thursday, driven by two late shipments from the Riyadh warehouse",
		replyP1b: "and a damaged stoneware batch on order #1043",
		replyP1c: "Pisa paused automatic replacement offers above SAR 250 until Zurich signs off on the carrier claim",
		popoverTitle: "Order #1043 · Return note",
		popoverDomain: "orders/1043 · Kyoto",
		popoverExcerpt: "Customer reported two cracked stoneware mugs on delivery. Photos verified by Kyoto; refund queued under carrier claim.",
		popoverLink: "Open record",
		sourcesLabel: "Sources",
		sources: [
			["Warehouse SLA log", "giza/sla-nov-24"],
			["Order #1043 return", "orders/1043"],
			["Refund rule · SAR 250", "rules/refund-cap"],
		],
		helpful: "Helpful",
		notHelpful: "Not helpful",
		branchOf: (a, b) => `${fmt.num(a, "en")} of ${fmt.num(b, "en")}`,
		prevBranch: "Previous version",
		nextBranch: "Next version",
		suggestions: [
			"Draft the carrier claim",
			"List affected orders",
			"Lower the auto-refund cap",
		],
		placeholder: "Ask Petra anything",
		send: "Send",
		emptyTitle: "What should the squad look at?",
		emptyDesc: "Petra coordinates Pisa, Kyoto, Rio, Zurich and Giza across your store.",
		starters: [
			["barChart", "Review this week's revenue", "Compare daily SAR totals and refund rate against last week."],
			["inbox", "Triage pending approvals", "Inspect refunds and payouts waiting on your decision."],
			["shield", "Check carrier SLA breaches", "Find delayed Riyadh and Jeddah shipments before customers write in."],
			["fileText", "Prepare the weekly digest", "Summarize orders, stock alerts and open support tickets."],
		],
		emptySuggestions: ["Show today's orders", "Check low stock with Giza", "Summarize support inbox"],
		specCitation: "Citation · inline pills and popover",
		specFeedback: "Feedback · idle, helpful, not helpful with note",
		specBranch: "BranchSwitcher · boundaries and active",
		feedbackPrompt: "What was missing or inaccurate?",
		feedbackPlaceholder: "Add a short note (optional)",
		feedbackSubmit: "Send feedback",
		feedbackCancel: "Cancel",
		feedbackSaved: "Feedback recorded",
		apiFeedback: "The note field is built in and opt-in; it is shown when <code>onNoteSubmit</code> is set.",
		motionFeedback: "Press scales the icon button to 0.97 over <code>--ts-duration-press</code> (100 ms); selected icon swaps with scale 0.5 to 1 + fade.",
		motionCitation: "Popover enters over <code>--ts-duration-enter</code> (240 ms) with <code>--ts-ease-enter</code>; exits over <code>--ts-duration-exit</code> (120 ms). Reduced motion uses fade only.",
		motionBranch: "Switching branches crossfades reply content over <code>--ts-duration-basic</code> (150 ms) with directional inline offset that mirrors in RTL.",
	},
	ar: {
		eyebrow: "v0.6-ai-chat · المهمة ٠٠٢",
		title: "مجموعة المحادثة: الاقتباس، التقييم، الاقتراحات، بطاقات البداية، ومبدّل النسخ",
		lead: "خمسة مكوّنات تعمل داخل المحادثة والردود. سطوح رمادية هادئة، حالات مبنية بالمتغيرات فقط، ووصفات حركة D36 تؤكد الفعل دون ضجيج.",
		secActive: "في السياق: رد يحمل اقتباسات وتقييمًا ومبدّل نسخ",
		secActiveSub: "تجيب بترا على سؤال صاحب المتجر بمصادر مرقّمة وبطاقة اقتباس مفتوحة وأزرار تقييم ومبدّل نسخ «٢ من ٣».",
		secEmpty: "في السياق: محادثة فارغة مع بطاقات البداية والاقتراحات",
		secEmptySub: "قبل أول رسالة، تعرض بطاقات البداية أربع نقاط انطلاق واضحة بينما تجلس الاقتراحات فوق حقل الكتابة.",
		secSpecs: "حالات المكوّنات والحركة",
		secSpecsSub: "كل حالة للمكوّنات الخمسة مع وصفات حركة D36.",
		role: "قائدة الفريق",
		newChat: "محادثة جديدة",
		userPrompt: "لماذا ارتفعت عمليات الاسترداد هذا الأسبوع؟",
		replyP1a: "ارتفع معدل الاسترداد من ١٫٨٪ إلى ٣٫٤٪ بين الثلاثاء والخميس بسبب شحنتين متأخرتين من مستودع الرياض",
		replyP1b: "ودفعة أكواب فخارية تالفة في الطلب #١٠٤٣",
		replyP1c: "أوقف بيزا عروض الاستبدال التلقائي فوق ٢٥٠ ر.س. حتى يعتمد زيورخ مطالبة شركة الشحن",
		popoverTitle: "الطلب #١٠٤٣ · ملاحظة الإرجاع",
		popoverDomain: "orders/1043 · Kyoto",
		popoverExcerpt: "أبلغ العميل عن كسر كوبين فخاريين عند التسليم. تحقق كيوتو من الصور وأدرج الاسترداد ضمن مطالبة الشحن.",
		popoverLink: "فتح السجل",
		sourcesLabel: "المصادر",
		sources: [
			["سجل التزام المستودع", "giza/sla-nov-24"],
			["إرجاع الطلب #١٠٤٣", "orders/1043"],
			["قاعدة الاسترداد · ٢٥٠ ر.س.", "rules/refund-cap"],
		],
		helpful: "مفيد",
		notHelpful: "غير مفيد",
		branchOf: (a, b) => `${fmt.num(a, "ar")} من ${fmt.num(b, "ar")}`,
		prevBranch: "النسخة السابقة",
		nextBranch: "النسخة التالية",
		suggestions: [
			"إعداد مطالبة الشحن",
			"عرض الطلبات المتأثرة",
			"خفض حد الاسترداد التلقائي",
		],
		placeholder: "اسأل بترا أي شيء",
		send: "إرسال",
		emptyTitle: "بماذا يبدأ الفريق اليوم؟",
		emptyDesc: "تنسّق بترا عمل بيزا وكيوتو وريو وزيورخ والجيزة عبر متجرك.",
		starters: [
			["barChart", "مراجعة إيرادات الأسبوع", "قارن الإجمالي اليومي بالريال ومعدل الاسترداد بالأسبوع الماضي."],
			["inbox", "فرز الموافقات المعلّقة", "راجع طلبات الاسترداد والدفعات التي تنتظر قرارك."],
			["shield", "فحص تأخر الشحنات", "اكتشف شحنات الرياض وجدة المتأخرة قبل تواصل العملاء."],
			["fileText", "إعداد الملخص الأسبوعي", "لخّص الطلبات وتنبيهات المخزون وتذاكر الدعم المفتوحة."],
		],
		emptySuggestions: ["عرض طلبات اليوم", "فحص نقص المخزون مع الجيزة", "ملخص رسائل الدعم"],
		specCitation: "الاقتباس · أزرار مرقّمة ونافذة المصدر",
		specFeedback: "التقييم · افتراضي، مفيد، غير مفيد مع ملاحظة",
		specBranch: "مبدّل النسخ · الحدود والحالة النشطة",
		feedbackPrompt: "ما الذي كان ناقصًا أو غير دقيق؟",
		feedbackPlaceholder: "أضف ملاحظة قصيرة (اختياري)",
		feedbackSubmit: "إرسال التقييم",
		feedbackCancel: "إلغاء",
		feedbackSaved: "تم حفظ التقييم",
		apiFeedback: "حقل الملاحظة مدمج واختياري، ويظهر فقط عند تمرير <code>onNoteSubmit</code>.",
		motionFeedback: "الضغط يصغّر الزر إلى 0.97 خلال <code>--ts-duration-press</code> (100ms)، ويتبدّل الرمز بقياس 0.5 إلى 1 مع تلاشي.",
		motionCitation: "تظهر البطاقة خلال <code>--ts-duration-enter</code> (240ms) بـ <code>--ts-ease-enter</code> وتختفي خلال <code>--ts-duration-exit</code> (120ms).",
		motionBranch: "التبديل بين النسخ يستخدم تلاشيًا خلال <code>--ts-duration-basic</code> (150ms) مع إزاحة خطية تنعكس في العربية.",
	},
};

const cite = (n, l, { active = false } = {}) =>
	`<button type="button" class="ts-citation${active ? " is-open" : ""}" data-slot="citation" aria-expanded="${active}" aria-label="${l === "ar" ? `المصدر ${fmt.num(n, l)}` : `Source ${n}`}">${fmt.num(n, l)}</button>`;

function chatHeader(l) {
	const c = copy[l];
	return `<header class="ts-chat__header" data-slot="chat-header">
	<div class="cs-agent-head">${mate("petra", 36, "idle")}<div><strong>${mateName("petra", l)}</strong><span>${c.role}</span></div></div>
	<button type="button" class="ts-button ts-button--soft ts-button--sm ts-button--pill" data-slot="button">${c.newChat}</button>
</header>`;
}

function composer(l, suggestions) {
	const c = copy[l];
	return `<div class="cs-composer-wrap">
	<div class="ts-suggestions" data-slot="suggestions" role="group" aria-label="${l === "ar" ? "اقتراحات" : "Suggestions"}">
		${suggestions.map((s) => `<button type="button" class="ts-suggestion" data-slot="suggestion">${s}</button>`).join("")}
	</div>
	<div class="ts-chat__composer" data-slot="chat-composer">
		<textarea class="ts-chat__textarea" rows="1" placeholder="${c.placeholder}" aria-label="${c.placeholder}"></textarea>
		<div class="ts-chat__composer-actions">
			<button type="button" class="ts-button ts-button--solid ts-button--pill ts-button--icon-only ts-chat__send" data-slot="button" aria-label="${c.send}">${icon.send}</button>
		</div>
	</div>
</div>`;
}

function activeChat(l) {
	const c = copy[l];
	return `<section class="cs-frame" aria-label="${c.secActive}">
<div class="ts-chat">
	${chatHeader(l)}
	<div class="ts-chat__log">
		<div class="ts-chat__log-content">
			<div class="ts-chat__user-message" data-slot="chat-user-message">${c.userPrompt}</div>
			<div class="cs-turn">
				<div class="cs-turn__avatar">${mate("petra", 32, "idle")}</div>
				<div class="ts-chat__assistant cs-turn__body">
					<div class="ts-chat-reply">
						<div class="ts-chat-reply__markdown">
							<p>${c.replyP1a} ${cite(1, l)} ${c.replyP1b} ${cite(2, l, { active: true })}. ${c.replyP1c} ${cite(3, l)}.</p>
						</div>
					</div>
					<div class="ts-citation-popover" data-slot="citation-popover" role="dialog" aria-label="${c.popoverTitle}">
						<div class="ts-citation-popover__head">
							<span class="ts-citation is-static">${fmt.num(2, l)}</span>
							<div class="ts-citation-popover__meta">
								<strong>${c.popoverTitle}</strong>
								<span dir="ltr">${c.popoverDomain}</span>
							</div>
						</div>
						<p class="ts-citation-popover__excerpt">${c.popoverExcerpt}</p>
						<a href="#" class="ts-citation-popover__link">${c.popoverLink}<span class="flip-rtl">${icon.external}</span></a>
					</div>
					<div class="ts-citation-list" data-slot="citation-list" aria-label="${c.sourcesLabel}">
						${c.sources
							.map(
								([title, path], i) =>
									`<a href="#" class="ts-citation-chip${i === 1 ? " is-active" : ""}"><span class="ts-citation-chip__num">${fmt.num(i + 1, l)}</span><span class="ts-citation-chip__title">${title}</span><span class="ts-citation-chip__path" dir="ltr">${path}</span></a>`,
							)
							.join("")}
					</div>
					<div class="cs-reply-bar">
						<div class="ts-feedback" data-slot="feedback" role="group" aria-label="${l === "ar" ? "تقييم الرد" : "Rate reply"}">
							<button type="button" class="ts-feedback__btn is-active" data-slot="feedback-up" aria-pressed="true" aria-label="${c.helpful}">${icon.thumbUp}</button>
							<button type="button" class="ts-feedback__btn" data-slot="feedback-down" aria-pressed="false" aria-label="${c.notHelpful}">${icon.thumbDown}</button>
						</div>
						<div class="ts-branch-switcher" data-slot="branch-switcher" role="group" aria-label="${l === "ar" ? "نسخ الرد" : "Reply versions"}">
							<button type="button" class="ts-branch-switcher__btn" data-slot="branch-prev" aria-label="${c.prevBranch}"><span class="flip-rtl">${icon.prev}</span></button>
							<span class="ts-branch-switcher__count">${c.branchOf(2, 3)}</span>
							<button type="button" class="ts-branch-switcher__btn" data-slot="branch-next" aria-label="${c.nextBranch}"><span class="flip-rtl">${icon.next}</span></button>
						</div>
					</div>
				</div>
			</div>
		</div>
	</div>
	${composer(l, c.suggestions)}
</div>
</section>`;
}

function emptyChat(l) {
	const c = copy[l];
	return `<section class="cs-frame" aria-label="${c.secEmpty}">
<div class="ts-chat">
	${chatHeader(l)}
	<div class="ts-chat__log">
		<div class="ts-chat__log-content cs-empty-col">
			<div class="cs-empty-hero">
				${mate("petra", 56, "idle")}
				<h3>${c.emptyTitle}</h3>
				<p>${c.emptyDesc}</p>
			</div>
			<div class="ts-starter-cards" data-slot="starter-cards">
				${c.starters
					.map(
						([ic, title, desc]) =>
							`<button type="button" class="ts-starter-card" data-slot="starter-card"><span class="ts-starter-card__icon" aria-hidden="true">${icon[ic]}</span><span class="ts-starter-card__copy"><strong>${title}</strong><span>${desc}</span></span></button>`,
					)
					.join("")}
			</div>
		</div>
	</div>
	${composer(l, c.emptySuggestions)}
</div>
</section>`;
}

function specimens(l) {
	const c = copy[l];
	return `<div class="spec-grid">
	<article class="spec-cell">
		<h3>${c.specCitation}</h3>
		<div class="stack">
			<div class="row-wrap">
				<span class="cs-label">${l === "ar" ? "افتراضي" : "Rest"}</span>
				${cite(1, l)} ${cite(2, l)} ${cite(3, l)}
				<span class="cs-label">${l === "ar" ? "مفتوح" : "Open"}</span>
				${cite(2, l, { active: true })}
			</div>
			<div class="ts-citation-popover">
				<div class="ts-citation-popover__head">
					<span class="ts-citation is-static">${fmt.num(1, l)}</span>
					<div class="ts-citation-popover__meta">
						<strong>${c.sources[0][0]}</strong>
						<span dir="ltr">${c.sources[0][1]}</span>
					</div>
				</div>
				<p class="ts-citation-popover__excerpt">${c.popoverExcerpt}</p>
			</div>
		</div>
		${motionCaption(l === "ar" ? "دخول وخروج" : "Enter and exit", c.motionCitation)}
	</article>
	<article class="spec-cell">
		<h3>${c.specFeedback}</h3>
		<div class="stack">
			<div class="row-wrap">
				<div class="ts-feedback" data-slot="feedback">
					<button type="button" class="ts-feedback__btn" aria-pressed="false" aria-label="${c.helpful}">${icon.thumbUp}</button>
					<button type="button" class="ts-feedback__btn" aria-pressed="false" aria-label="${c.notHelpful}">${icon.thumbDown}</button>
				</div>
				<div class="ts-feedback" data-slot="feedback">
					<button type="button" class="ts-feedback__btn is-active" aria-pressed="true" aria-label="${c.helpful}">${icon.thumbUp}</button>
					<button type="button" class="ts-feedback__btn" aria-pressed="false" aria-label="${c.notHelpful}">${icon.thumbDown}</button>
				</div>
				<span class="cs-saved">${icon.check}${c.feedbackSaved}</span>
			</div>
			<div class="ts-feedback-drawer" data-slot="feedback-note">
				<div class="row-wrap">
					<div class="ts-feedback" data-slot="feedback">
						<button type="button" class="ts-feedback__btn" aria-pressed="false" aria-label="${c.helpful}">${icon.thumbUp}</button>
						<button type="button" class="ts-feedback__btn is-active" aria-pressed="true" aria-label="${c.notHelpful}">${icon.thumbDown}</button>
					</div>
					<span class="cs-prompt">${c.feedbackPrompt}</span>
				</div>
				<input type="text" class="ts-input" data-slot="input" placeholder="${c.feedbackPlaceholder}" aria-label="${c.feedbackPlaceholder}" value=""/>
				<div class="row-wrap">
					<button type="button" class="ts-button ts-button--solid ts-button--sm" data-slot="button">${c.feedbackSubmit}</button>
					<button type="button" class="ts-button ts-button--ghost ts-button--sm" data-slot="button">${c.feedbackCancel}</button>
				</div>
			</div>
		</div>
		${apiCaption(l, c.apiFeedback)}
		${motionCaption(l === "ar" ? "ضغط وتبديل رمز" : "Press + icon swap", c.motionFeedback)}
	</article>
	<article class="spec-cell">
		<h3>${c.specBranch}</h3>
		<div class="stack">
			<div class="cs-branch-row">
				<span class="cs-label">${l === "ar" ? "الأولى" : "First"}</span>
				<div class="ts-branch-switcher">
					<button type="button" class="ts-branch-switcher__btn" disabled aria-label="${c.prevBranch}"><span class="flip-rtl">${icon.prev}</span></button>
					<span class="ts-branch-switcher__count">${c.branchOf(1, 3)}</span>
					<button type="button" class="ts-branch-switcher__btn" aria-label="${c.nextBranch}"><span class="flip-rtl">${icon.next}</span></button>
				</div>
			</div>
			<div class="cs-branch-row">
				<span class="cs-label">${l === "ar" ? "الوسطى" : "Middle"}</span>
				<div class="ts-branch-switcher">
					<button type="button" class="ts-branch-switcher__btn" aria-label="${c.prevBranch}"><span class="flip-rtl">${icon.prev}</span></button>
					<span class="ts-branch-switcher__count">${c.branchOf(2, 3)}</span>
					<button type="button" class="ts-branch-switcher__btn" aria-label="${c.nextBranch}"><span class="flip-rtl">${icon.next}</span></button>
				</div>
			</div>
			<div class="cs-branch-row">
				<span class="cs-label">${l === "ar" ? "الأخيرة" : "Last"}</span>
				<div class="ts-branch-switcher">
					<button type="button" class="ts-branch-switcher__btn" aria-label="${c.prevBranch}"><span class="flip-rtl">${icon.prev}</span></button>
					<span class="ts-branch-switcher__count">${c.branchOf(3, 3)}</span>
					<button type="button" class="ts-branch-switcher__btn" disabled aria-label="${c.nextBranch}"><span class="flip-rtl">${icon.next}</span></button>
				</div>
			</div>
		</div>
		${motionCaption(l === "ar" ? "تبديل النسخ" : "Branch transition", c.motionBranch)}
	</article>
</div>`;
}

const css = `
.cs-frame{border:1px solid var(--ts-border-subtle);border-radius:var(--ts-radius-3xl);overflow:hidden;box-shadow:var(--ts-shadow-100);background:var(--ts-surface)}
.cs-frame .ts-chat__header{padding-block:var(--ts-space-3);padding-inline:var(--ts-space-5)}
.cs-agent-head{display:flex;align-items:center;gap:var(--ts-space-3);min-inline-size:0}
.cs-agent-head > div{display:grid;min-inline-size:0}
.cs-agent-head strong{color:var(--ts-text-emphasis);font-size:var(--ts-text-sm-font-size);line-height:var(--ts-text-sm-line-height);font-weight:600}
.cs-agent-head span{color:var(--ts-text-secondary);font-size:var(--ts-text-xs-font-size);line-height:var(--ts-text-xs-line-height)}
.cs-turn{display:flex;align-items:flex-start;gap:var(--ts-space-3);min-inline-size:0}
.cs-turn__avatar{flex:0 0 auto;padding-block-start:var(--ts-space-0-5)}
.cs-turn__body{display:grid;gap:var(--ts-space-3);flex:1 1 auto;min-inline-size:0}

/* Citation */
.ts-citation{display:inline-flex;align-items:center;justify-content:center;vertical-align:text-top;min-inline-size:1.25rem;block-size:1.25rem;padding-inline:var(--ts-space-1);margin-inline:var(--ts-space-0-5);border:1px solid var(--ts-border-subtle);border-radius:var(--ts-radius-full);background:var(--ts-surface-secondary);color:var(--ts-text-secondary);font-family:var(--ts-font-sans);font-size:var(--ts-text-2xs-font-size);line-height:1;font-weight:600;font-variant-numeric:tabular-nums;cursor:pointer;transition:background-color var(--ts-duration-basic) var(--ts-ease-basic),color var(--ts-duration-basic) var(--ts-ease-basic),transform var(--ts-duration-press) var(--ts-ease-basic)}
.ts-citation:hover{background:var(--ts-primary-soft);color:var(--ts-text-emphasis)}
.ts-citation:active{transform:scale(.97)}
.ts-citation.is-open,.ts-citation.is-static{background:var(--ts-primary-solid);border-color:transparent;color:var(--ts-text-inverse)}
.ts-citation:focus-visible{outline:2px solid var(--ts-ring);outline-offset:2px}

.ts-citation-popover{max-inline-size:24rem;display:grid;gap:var(--ts-space-2);padding:var(--ts-space-3);border:1px solid var(--ts-border-subtle);border-radius:var(--ts-radius-xl);background:var(--ts-surface-elevated);box-shadow:var(--ts-shadow-overlay),var(--ts-shadow-hairline)}
.ts-citation-popover__head{display:flex;align-items:flex-start;gap:var(--ts-space-2)}
.ts-citation-popover__meta{display:grid;min-inline-size:0}
.ts-citation-popover__meta strong{color:var(--ts-text-emphasis);font-size:var(--ts-text-sm-font-size);line-height:var(--ts-text-sm-line-height);font-weight:600}
.ts-citation-popover__meta span{color:var(--ts-text-tertiary);font-family:var(--ts-font-mono);font-size:var(--ts-text-xs-font-size);line-height:var(--ts-text-xs-line-height);overflow-wrap:anywhere}
.ts-citation-popover__excerpt{margin:0;color:var(--ts-text-secondary);font-size:var(--ts-text-sm-font-size);line-height:var(--ts-text-sm-line-height)}
.ts-citation-popover__link{display:inline-flex;align-items:center;gap:var(--ts-space-1);justify-self:start;color:var(--ts-link);font-size:var(--ts-text-xs-font-size);font-weight:500;text-decoration:none}
.ts-citation-popover__link:hover{color:var(--ts-link-hover);text-decoration:underline}
.ts-citation-popover__link svg{inline-size:var(--ts-icon-xs);block-size:var(--ts-icon-xs)}

.ts-citation-list{display:flex;flex-wrap:wrap;gap:var(--ts-space-1-5)}
.ts-citation-chip{display:inline-flex;align-items:center;gap:var(--ts-space-1-5);max-inline-size:100%;padding:var(--ts-space-1) var(--ts-space-2-5);border:1px solid var(--ts-border-subtle);border-radius:var(--ts-radius-full);background:var(--ts-surface-secondary);color:var(--ts-text-secondary);font-size:var(--ts-text-xs-font-size);line-height:var(--ts-text-xs-line-height);text-decoration:none}
.ts-citation-chip.is-active{border-color:var(--ts-border-strong);color:var(--ts-text-emphasis);background:var(--ts-primary-soft)}
.ts-citation-chip__num{display:inline-grid;place-items:center;inline-size:1.125rem;block-size:1.125rem;border-radius:var(--ts-radius-full);background:var(--ts-alpha-08);color:var(--ts-text-emphasis);font-size:var(--ts-text-2xs-font-size);font-weight:600;font-variant-numeric:tabular-nums;flex:0 0 auto}
.ts-citation-chip__title{color:var(--ts-text-emphasis);font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ts-citation-chip__path{color:var(--ts-text-tertiary);font-family:var(--ts-font-mono);font-size:var(--ts-text-2xs-font-size);white-space:nowrap}

/* Reply action bar: Feedback + BranchSwitcher */
.cs-reply-bar{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:var(--ts-space-3);padding-block-start:var(--ts-space-1)}
.ts-feedback{display:inline-flex;align-items:center;gap:var(--ts-space-1)}
.ts-feedback__btn{display:inline-grid;place-items:center;inline-size:var(--ts-control-sm);block-size:var(--ts-control-sm);padding:0;border:1px solid transparent;border-radius:var(--ts-radius-md);background:transparent;color:var(--ts-text-secondary);cursor:pointer;transition:background-color var(--ts-duration-basic) var(--ts-ease-basic),color var(--ts-duration-basic) var(--ts-ease-basic),transform var(--ts-duration-press) var(--ts-ease-basic)}
.ts-feedback__btn:hover{background:var(--ts-ghost-hover);color:var(--ts-text-emphasis)}
.ts-feedback__btn:active{transform:scale(.97)}
.ts-feedback__btn.is-active{background:var(--ts-primary-soft);color:var(--ts-text-emphasis)}
.ts-feedback__btn svg{inline-size:var(--ts-icon-sm);block-size:var(--ts-icon-sm)}
.ts-feedback__btn:focus-visible{outline:2px solid var(--ts-ring);outline-offset:2px}

.ts-feedback-drawer{display:grid;gap:var(--ts-space-2-5);padding:var(--ts-space-3);border:1px solid var(--ts-border-subtle);border-radius:var(--ts-radius-lg);background:var(--ts-surface)}
.cs-prompt{color:var(--ts-text-secondary);font-size:var(--ts-text-xs-font-size)}
.cs-saved{display:inline-flex;align-items:center;gap:var(--ts-space-1);color:var(--ts-success-text);font-size:var(--ts-text-xs-font-size);font-weight:500}
.cs-saved svg{inline-size:var(--ts-icon-xs);block-size:var(--ts-icon-xs)}

/* BranchSwitcher */
.ts-branch-switcher{display:inline-flex;align-items:center;gap:var(--ts-space-0-5)}
.ts-branch-switcher__btn{display:inline-grid;place-items:center;inline-size:var(--ts-control-xs);block-size:var(--ts-control-xs);padding:0;border:0;border-radius:var(--ts-radius-md);background:transparent;color:var(--ts-text-secondary);cursor:pointer;transition:background-color var(--ts-duration-basic) var(--ts-ease-basic),color var(--ts-duration-basic) var(--ts-ease-basic)}
.ts-branch-switcher__btn:hover:not(:disabled){background:var(--ts-ghost-hover);color:var(--ts-text-emphasis)}
.ts-branch-switcher__btn:disabled{color:var(--ts-text-disabled);cursor:not-allowed}
.ts-branch-switcher__btn svg{inline-size:var(--ts-icon-xs);block-size:var(--ts-icon-xs)}
.ts-branch-switcher__btn:focus-visible{outline:2px solid var(--ts-ring);outline-offset:2px}
.ts-branch-switcher__count{min-inline-size:3rem;text-align:center;color:var(--ts-text-secondary);font-size:var(--ts-text-xs-font-size);line-height:var(--ts-text-xs-line-height);font-weight:500;font-variant-numeric:tabular-nums}

/* Suggestions */
.cs-composer-wrap{display:grid;gap:var(--ts-space-2-5);padding-inline:var(--ts-space-4);padding-block-end:var(--ts-space-4)}
.cs-composer-wrap .ts-chat__composer{inline-size:100%;margin-inline:auto;margin-block-end:0}
.ts-suggestions{display:flex;flex-wrap:wrap;justify-content:center;gap:var(--ts-space-2);max-inline-size:48rem;inline-size:100%;margin-inline:auto}
.ts-suggestion{display:inline-flex;align-items:center;block-size:var(--ts-control-sm);padding-inline:var(--ts-space-3);border:1px solid var(--ts-border-subtle);border-radius:var(--ts-radius-full);background:var(--ts-surface-secondary);color:var(--ts-text-emphasis);font-family:var(--ts-button-sm-font-family);font-size:var(--ts-text-xs-font-size);font-weight:500;cursor:pointer;transition:background-color var(--ts-duration-basic) var(--ts-ease-basic),border-color var(--ts-duration-basic) var(--ts-ease-basic),transform var(--ts-duration-press) var(--ts-ease-basic)}
.ts-suggestion:hover{background:var(--ts-primary-soft);border-color:var(--ts-border)}
.ts-suggestion:active{transform:scale(.97)}
.ts-suggestion:focus-visible{outline:2px solid var(--ts-ring);outline-offset:2px}

/* StarterCards */
.cs-empty-col{align-items:center;padding-block:var(--ts-space-4)}
.cs-empty-hero{display:grid;justify-items:center;text-align:center;gap:var(--ts-space-2);max-inline-size:32rem}
.cs-empty-hero h3{margin:var(--ts-space-1) 0 0;color:var(--ts-text-emphasis);font-size:var(--ts-heading-md-font-size);line-height:var(--ts-heading-md-line-height);font-weight:600}
.cs-empty-hero p{margin:0;color:var(--ts-text-secondary);font-size:var(--ts-text-sm-font-size);line-height:var(--ts-text-sm-line-height)}
.ts-starter-cards{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--ts-space-3);inline-size:100%;max-inline-size:42rem}
.ts-starter-card{display:flex;align-items:flex-start;gap:var(--ts-space-3);padding:var(--ts-space-4);border:1px solid var(--ts-border-subtle);border-radius:var(--ts-radius-xl);background:var(--ts-surface);text-align:start;cursor:pointer;transition:background-color var(--ts-duration-basic) var(--ts-ease-basic),border-color var(--ts-duration-basic) var(--ts-ease-basic),transform var(--ts-duration-press) var(--ts-ease-basic)}
.ts-starter-card:hover{background:var(--ts-surface-secondary);border-color:var(--ts-border)}
.ts-starter-card:active{transform:scale(.98)}
.ts-starter-card:focus-visible{outline:2px solid var(--ts-ring);outline-offset:2px}
.ts-starter-card__icon{display:grid;place-items:center;flex:0 0 auto;inline-size:var(--ts-control-md);block-size:var(--ts-control-md);border-radius:var(--ts-radius-md);background:var(--ts-surface-secondary);color:var(--ts-text-emphasis)}
.ts-starter-card__icon svg{inline-size:var(--ts-icon-sm);block-size:var(--ts-icon-sm)}
.ts-starter-card__copy{display:grid;gap:var(--ts-space-0-5);min-inline-size:0}
.ts-starter-card__copy strong{color:var(--ts-text-emphasis);font-size:var(--ts-text-sm-font-size);line-height:var(--ts-text-sm-line-height);font-weight:600}
.ts-starter-card__copy span{color:var(--ts-text-secondary);font-size:var(--ts-text-xs-font-size);line-height:var(--ts-text-xs-line-height)}

.cs-label{color:var(--ts-text-tertiary);font-size:var(--ts-text-xs-font-size);font-weight:500}
.cs-branch-row{display:flex;align-items:center;justify-content:space-between;padding:var(--ts-space-2) var(--ts-space-3);border-radius:var(--ts-radius-md);background:var(--ts-surface)}
@media (max-width:44rem){
	.ts-starter-cards{grid-template-columns:minmax(0,1fr)}
	.cs-turn{flex-direction:column;gap:var(--ts-space-2)}
	.ts-citation-chip__path{display:none}
}
`;

function body(l) {
	const c = copy[l];
	return `<main class="board">
	<p class="eyebrow">${c.eyebrow}</p>
	<h1>${c.title}</h1>
	<p class="lead">${c.lead}</p>

	<div class="section-head"><h2>${c.secActive}</h2><p>${c.secActiveSub}</p></div>
	${activeChat(l)}

	<div class="section-head"><h2>${c.secEmpty}</h2><p>${c.secEmptySub}</p></div>
	${emptyChat(l)}

	<div class="section-head"><h2>${c.secSpecs}</h2><p>${c.secSpecsSub}</p></div>
	${specimens(l)}
</main>`;
}

const out = (name) => new URL(name, import.meta.url);
for (const [l, theme] of [["en", "light"], ["en", "dark"], ["ar", "light"]]) {
	writeFileSync(
		out(`chat-set-${l}-${theme}.html`),
		page({ title: `Chat set comp (${l}, ${theme})`, locale: l, theme, css, body: body(l) }),
	);
}
