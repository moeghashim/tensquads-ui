// Status and feedback comp (v0.6-sdk-wraps 001 / 006): Meter, Skeleton, Kbd, AlertBanner.
// Run: node apps/preview/.impeccable/mocks/sdk-wraps/status-and-feedback.mjs
import { bdi, fmt, icons, mate, mateName, motionNote, specNote, writeBatch } from "./parts.mjs";

const copy = {
	en: {
		eyebrow: "v0.6-sdk-wraps · Batch 5 (task 006)",
		title: "Status and feedback",
		lead: "Meter, Skeleton, Kbd and AlertBanner. Status tones always pair color with words; keyboard hints stay left to right and isolated in Arabic RTL.",
		meter: {
			title: "Meter",
			meta: "Colors from low, high and optimum thresholds with optional tone override; fills from inline-start",
			rows: [
				{ label: "Same-day SLA compliance", val: "94%", pct: 94, tone: "success", note: "On target · optimum ≥ 90%" },
				{ label: "Riyadh hub capacity", val: "78%", pct: 78, tone: "warning", note: "Near limit · high 75%" },
				{ label: "Daily refund budget", val: "96%", pct: 96, tone: "danger", note: "Requires owner review · above high" },
				{ label: "Monthly API quota", val: "42%", pct: 42, tone: "neutral", note: "420 of 1,000 calls · tone='neutral'" },
			],
			spec: "Bar color derives from <code>low</code> / <code>high</code> / <code>optimum</code> thresholds, with an optional <code>tone</code> override (<code>neutral | success | warning | danger</code>).",
			motion: "Fill inline-size transitions with <code>--ts-duration-enter</code> <code>--ts-ease-move</code>; reduced motion updates immediately.",
		},
		skeleton: {
			title: "Skeleton",
			meta: "Loading placeholders and D36 content-resolve transition",
			loadingLabel: "Loading placeholders",
			resolveLabel: "Content resolve (skeleton → live card)",
			resolvedTitle: "Order #1044 · Yousef Nasser",
			resolvedSub: "Packed by Giza · Ready for Riyadh courier",
			resolvedStatus: "Paid",
			motion: "Subtle opacity pulse while loading (paused under <code>prefers-reduced-motion</code>); resolves to live content with cross-fade over <code>--ts-duration-enter</code> (D36 content resolve).",
		},
		kbd: {
			title: "Kbd",
			meta: "Radius --ts-radius-xs; always LTR and isolated via &lt;bdi dir='ltr'&gt;",
			singleLabel: "Single keys & combos",
			inlineLabel: "Inside triggers & hints",
			searchBtn: "Search orders",
			approveHint: "Approve selected",
			closeHint: "Close drawer",
			motion: "Static indicator; no motion.",
		},
		alertBanner: {
			title: "AlertBanner",
			meta: "Four tones (info, success, warning, danger) with title, description, optional action and dismiss",
			dismissLabel: "Dismiss",
			items: [
				{ tone: "info", title: "Scheduled carrier sync", desc: "Pisa will refresh Riyadh tracking numbers at 18:00.", action: "View schedule", dismiss: true },
				{ tone: "success", title: "VAT batch exported", desc: "Zurich generated 128 compliant PDF invoices for November.", action: "Download", dismiss: true },
				{ tone: "warning", title: "Low stock on stoneware mugs", desc: "Giza reports 6 units remaining at Riyadh North Hub.", action: "Restock", dismiss: true },
				{ tone: "danger", title: "Refund awaiting your approval", desc: "Order #1044 (SAR 779.70) is paused until Moe confirms.", action: "Review refund", dismiss: false },
			],
			motion: "Banner enters with fade and 4px block slide (<code>--ts-duration-enter</code> <code>--ts-ease-enter</code>); dismiss fades out (<code>--ts-duration-exit</code>).",
		},
		demo: {
			title: "In context: Store operations status",
			meta: "Store workspace · Live operations bar",
			heading: "Today’s operations",
			sub: "Real-time health from Petra, Pisa, Giza and Zurich.",
			shortcuts: "Shortcuts",
		},
	},
	ar: {
		eyebrow: "v0.6-sdk-wraps · الدفعة ٥ (المهمة ٠٠٦)",
		title: "الحالة والتنبيهات",
		lead: "Meter وSkeleton وKbd وAlertBanner. تقترن ألوان الحالة دائمًا بالكلمات؛ وتبقى تلميحات لوحة المفاتيح من اليسار إلى اليمين ومعزولة في العربية.",
		meter: {
			title: "المقياس (Meter)",
			meta: "الألوان من عتبات low وhigh وoptimum مع خاصية tone اختيارية؛ يمتلئ من بداية السطر",
			rows: [
				{ label: "الالتزام بتوصيل اليوم نفسه", val: "٩٤٪", pct: 94, tone: "success", note: "ضمن الهدف · مثالي ≥ ٩٠٪" },
				{ label: "سعة مركز الرياض", val: "٧٨٪", pct: 78, tone: "warning", note: "قريب من الحد · حد مرتفع ٧٥٪" },
				{ label: "ميزانية الاسترداد اليومية", val: "٩٦٪", pct: 96, tone: "danger", note: "يتطلب مراجعة المالك · فوق الحد المرتفع" },
				{ label: "حصة واجهة البرمجة الشهرية", val: "٤٢٪", pct: 42, tone: "neutral", note: "٤٢٠ من ١٬٠٠٠ طلب · tone='neutral'" },
			],
			spec: "تُشتق ألوان الشريط من عتبات <code>low</code> و<code>high</code> و<code>optimum</code>، مع خاصية <code>tone</code> اختيارية للتجاوز (<code>neutral | success | warning | danger</code>).",
			motion: "يتحرك امتلاء المقياس بـ <code>--ts-duration-enter</code> <code>--ts-ease-move</code>؛ وتقليل الحركة يحدّثه فورًا.",
		},
		skeleton: {
			title: "الهيكل المؤقت (Skeleton)",
			meta: "عناصر تحميل مؤقتة وانتقال ظهور المحتوى (D36)",
			loadingLabel: "قوالب التحميل",
			resolveLabel: "ظهور المحتوى (هيكل ← بطاقة حية)",
			resolvedTitle: "الطلب #1044 · يوسف ناصر",
			resolvedSub: "جهّزه الجيزة · جاهز لمندوب الرياض",
			resolvedStatus: "مدفوع",
			motion: "نبض شفافية خفيف أثناء التحميل (يتوقف مع <code>prefers-reduced-motion</code>)؛ ويظهر المحتوى بتلاشي متقاطع بـ <code>--ts-duration-enter</code>.",
		},
		kbd: {
			title: "مفتاح الاختصار (Kbd)",
			meta: "انحناء --ts-radius-xs؛ يبقى دائمًا LTR ومعزولًا عبر &lt;bdi dir='ltr'&gt;",
			singleLabel: "مفاتيح مفردة ومركّبة",
			inlineLabel: "داخل الأزرار والتلميحات",
			searchBtn: "البحث في الطلبات",
			approveHint: "اعتماد المحدد",
			closeHint: "إغلاق الدرج",
			motion: "مؤشر ثابت دون حركة.",
		},
		alertBanner: {
			title: "شريط التنبيه (AlertBanner)",
			meta: "أربع نغمات (info وsuccess وwarning وdanger) مع عنوان ووصف وإجراء وإغلاق اختياريين",
			dismissLabel: "إغلاق",
			items: [
				{ tone: "info", title: "مزامنة مجدولة مع شركة الشحن", desc: "سيحدّث بيزا أرقام تتبع الرياض الساعة ١٨:٠٠.", action: "عرض الجدول", dismiss: true },
				{ tone: "success", title: "تم تصدير دفعة فواتير الضريبة", desc: "أنشأ زيورخ ١٢٨ فاتورة PDF متوافقة لشهر نوفمبر.", action: "تنزيل", dismiss: true },
				{ tone: "warning", title: "انخفاض مخزون الأكواب الفخارية", desc: "يفيد الجيزة ببقاء ٦ قطع فقط في مركز شمال الرياض.", action: "إعادة التخزين", dismiss: true },
				{ tone: "danger", title: "استرداد بانتظار موافقتك", desc: "الطلب #1044 ‏(٧٧٩٫٧٠ ر.س.) متوقف حتى يؤكد مو.", action: "مراجعة الاسترداد", dismiss: false },
			],
			motion: "يدخل الشريط بتلاشي وانزلاق ٤ بكسل (<code>--ts-duration-enter</code> <code>--ts-ease-enter</code>)؛ ويختفي بتلاشي (<code>--ts-duration-exit</code>).",
		},
		demo: {
			title: "في سياق حقيقي: حالة عمليات المتجر",
			meta: "مساحة عمل المتجر · شريط العمليات المباشر",
			heading: "عمليات اليوم",
			sub: "حالة فورية من بترا وبيزا والجيزة وزيورخ.",
			shortcuts: "الاختصارات",
		},
	},
};

const css = `
/* Meter */
.sf-meter{display:grid;gap:var(--ts-space-1-5)}
.sf-meter__head{display:flex;align-items:baseline;justify-content:space-between;gap:var(--ts-space-2);font-size:var(--ts-text-sm-font-size)}
.sf-meter__label{color:var(--ts-text-emphasis);font-weight:500}
.sf-meter__val{color:var(--ts-text-secondary);font-variant-numeric:tabular-nums;font-size:var(--ts-text-xs-font-size);font-weight:600}
.sf-meter__track{position:relative;inline-size:100%;block-size:var(--ts-space-2);border-radius:var(--ts-radius-full);background:var(--ts-alpha-10);overflow:hidden}
.sf-meter__fill{position:absolute;inset-block:0;inset-inline-start:0;inline-size:var(--pct,50%);border-radius:var(--ts-radius-full)}
.sf-meter__fill--success{background:var(--ts-success-solid)}
.sf-meter__fill--warning{background:var(--ts-warning-solid)}
.sf-meter__fill--danger{background:var(--ts-danger-solid)}
.sf-meter__fill--neutral{background:var(--ts-primary-solid)}
.sf-meter__note{color:var(--ts-text-tertiary);font-size:var(--ts-text-xs-font-size)}

/* Skeleton */
@keyframes sf-pulse{0%,100%{opacity:1}50%{opacity:0.45}}
.sf-sk{display:block;border-radius:var(--ts-radius-md);background:var(--ts-alpha-08);animation:sf-pulse 1.8s var(--ts-ease-basic) infinite}
@media (prefers-reduced-motion: reduce){.sf-sk{animation:none}}
.sf-sk--circle{border-radius:var(--ts-radius-full);inline-size:var(--ts-control-lg);block-size:var(--ts-control-lg);flex:none}
.sf-sk--line{block-size:var(--ts-space-3)}
.sf-sk--title{block-size:var(--ts-space-4);inline-size:62%}
.sf-sk-card{display:flex;align-items:center;gap:var(--ts-space-3);padding:var(--ts-space-3);border:1px solid var(--ts-border-subtle);border-radius:var(--ts-radius-xl);background:var(--ts-surface)}
.sf-sk-card__copy{display:grid;gap:var(--ts-space-1-5);flex:1;min-inline-size:0}
.sf-live-card{display:flex;align-items:center;gap:var(--ts-space-3);padding:var(--ts-space-3);border:1px solid var(--ts-border-subtle);border-radius:var(--ts-radius-xl);background:var(--ts-surface)}
.sf-live-card__copy{display:grid;gap:var(--ts-space-0-5);flex:1;min-inline-size:0}
.sf-live-card__copy strong{color:var(--ts-text-emphasis);font-size:var(--ts-text-sm-font-size);font-weight:600}
.sf-live-card__copy span{color:var(--ts-text-secondary);font-size:var(--ts-text-xs-font-size)}

/* Kbd */
.sf-kbd{display:inline-flex;align-items:center;justify-content:center;min-inline-size:var(--ts-control-3xs);block-size:var(--ts-control-3xs);padding-inline:var(--ts-space-1-5);border:1px solid var(--ts-border);border-radius:var(--ts-radius-xs);background:var(--ts-surface-secondary);box-shadow:0 1px 0 var(--ts-border);color:var(--ts-text-emphasis);font-family:var(--ts-font-mono);font-size:var(--ts-text-xs-font-size);font-weight:500;line-height:1;unicode-bidi:isolate}
.sf-kbd-group{display:inline-flex;align-items:center;gap:var(--ts-space-1);direction:ltr}
.sf-kbd-row{display:flex;align-items:center;justify-content:space-between;gap:var(--ts-space-3);padding:var(--ts-space-2) var(--ts-space-3);border:1px solid var(--ts-border-subtle);border-radius:var(--ts-radius-md);background:var(--ts-surface);font-size:var(--ts-text-sm-font-size);color:var(--ts-text)}

/* AlertBanner */
.sf-banner{display:flex;flex-wrap:wrap;align-items:flex-start;gap:var(--ts-space-3);padding:var(--ts-space-3) var(--ts-space-4);border-radius:var(--ts-radius-xl);font-size:var(--ts-text-sm-font-size);line-height:var(--ts-text-sm-line-height)}
.sf-banner--info{background:var(--ts-info-surface);color:var(--ts-info-surface-text)}
.sf-banner--success{background:var(--ts-success-surface);color:var(--ts-success-surface-text)}
.sf-banner--warning{background:var(--ts-warning-surface);color:var(--ts-warning-surface-text)}
.sf-banner--danger{background:var(--ts-danger-surface);color:var(--ts-danger-surface-text)}
[data-theme="dark"] .sf-banner--danger{color:var(--ts-red-200)}
.sf-banner__ico{display:inline-grid;place-items:center;inline-size:var(--ts-icon-md);block-size:var(--ts-icon-md);flex:none;margin-block-start:var(--ts-space-0-5)}
.sf-banner__ico svg{inline-size:100%;block-size:100%}
.sf-banner__copy{flex:1;min-inline-size:12rem;display:grid;gap:var(--ts-space-0-5)}
.sf-banner__title{margin:0;font-weight:600;font-size:var(--ts-text-sm-font-size)}
.sf-banner__desc{margin:0;opacity:0.9;font-size:var(--ts-text-xs-font-size);line-height:var(--ts-text-xs-line-height)}
.sf-banner__end{display:inline-flex;align-items:center;gap:var(--ts-space-1-5);flex:none}
.sf-banner__dismiss{display:inline-grid;place-items:center;inline-size:var(--ts-control-sm);block-size:var(--ts-control-sm);padding:0;border:0;border-radius:var(--ts-radius-md);background:transparent;color:currentColor;cursor:pointer;opacity:0.75}
.sf-banner__dismiss:hover{background:var(--ts-alpha-08);opacity:1}
.sf-banner__dismiss svg{inline-size:var(--ts-icon-xs);block-size:var(--ts-icon-xs)}
`;

const bannerIcon = {
	info: icons.info,
	success: icons.checkCircle,
	warning: icons.warning,
	danger: icons.danger,
};

function banner(item, dismissLabel) {
	const actionBtn = item.action
		? `<button class="ts-button ts-button--soft ts-button--sm" data-slot="button" type="button">${item.action}</button>`
		: "";
	const dismissBtn = item.dismiss
		? `<button class="sf-banner__dismiss" type="button" aria-label="${dismissLabel}">${icons.close}</button>`
		: "";
	return `<div class="sf-banner sf-banner--${item.tone}" role="${item.tone === "danger" ? "alert" : "status"}">
  <span class="sf-banner__ico">${bannerIcon[item.tone]}</span>
  <div class="sf-banner__copy"><p class="sf-banner__title">${item.title}</p><p class="sf-banner__desc">${item.desc}</p></div>
  ${actionBtn || dismissBtn ? `<div class="sf-banner__end">${actionBtn}${dismissBtn}</div>` : ""}
</div>`;
}

function body(l) {
	const c = copy[l];

	return `<main class="board">
<p class="board__eyebrow">${c.eyebrow}</p>
<h1 class="board__title">${c.title}</h1>
<p class="board__lead">${c.lead}</p>

<section class="section">
  <div class="section__head"><h2 class="section__title">${c.meter.title}</h2><p class="section__meta">${c.meter.meta}</p></div>
  <div class="spec-grid spec-grid--2">
    ${c.meter.rows
			.map(
				(r) => `<div class="cell"><div class="sf-meter">
      <div class="sf-meter__head"><span class="sf-meter__label">${r.label}</span><span class="sf-meter__val">${r.val}</span></div>
      <div class="sf-meter__track" role="meter" aria-valuenow="${r.pct}" aria-valuemin="0" aria-valuemax="100" aria-label="${r.label}"><div class="sf-meter__fill sf-meter__fill--${r.tone}" style="--pct:${r.pct}%"></div></div>
      <span class="sf-meter__note">${r.note}</span>
    </div></div>`,
			)
			.join("")}
  </div>
  ${specNote(l, copy.en.meter.spec, copy.ar.meter.spec)}
  ${motionNote(l, copy.en.meter.motion, copy.ar.meter.motion)}
</section>

<section class="section">
  <div class="section__head"><h2 class="section__title">${c.skeleton.title}</h2><p class="section__meta">${c.skeleton.meta}</p></div>
  <div class="spec-grid spec-grid--2">
    <div class="cell"><p class="cell__label">${c.skeleton.loadingLabel}</p><div class="stack">
      <div class="sf-sk-card"><span class="sf-sk sf-sk--circle"></span><div class="sf-sk-card__copy"><span class="sf-sk sf-sk--title"></span><span class="sf-sk sf-sk--line" style="inline-size:88%"></span></div></div>
      <div class="stack"><span class="sf-sk sf-sk--line" style="inline-size:100%"></span><span class="sf-sk sf-sk--line" style="inline-size:74%"></span></div>
    </div></div>
    <div class="cell"><p class="cell__label">${c.skeleton.resolveLabel}</p><div class="stack">
      <div class="sf-sk-card"><span class="sf-sk sf-sk--circle"></span><div class="sf-sk-card__copy"><span class="sf-sk sf-sk--title"></span><span class="sf-sk sf-sk--line" style="inline-size:82%"></span></div></div>
      <div class="sf-live-card">${mate("giza", 36, "done")}<div class="sf-live-card__copy"><strong>${c.skeleton.resolvedTitle}</strong><span>${c.skeleton.resolvedSub}</span></div><span data-slot="badge" class="ts-badge ts-badge--success">${c.skeleton.resolvedStatus}</span></div>
    </div></div>
  </div>
  ${motionNote(l, copy.en.skeleton.motion, copy.ar.skeleton.motion)}
</section>

<section class="section">
  <div class="section__head"><h2 class="section__title">${c.kbd.title}</h2><p class="section__meta">${c.kbd.meta}</p></div>
  <div class="spec-grid spec-grid--2">
    <div class="cell"><p class="cell__label">${c.kbd.singleLabel}</p><div class="row">
      <kbd class="sf-kbd">${bdi("Esc")}</kbd>
      <kbd class="sf-kbd">${bdi("Enter")}</kbd>
      <span class="sf-kbd-group"><kbd class="sf-kbd">⌘</kbd><kbd class="sf-kbd">K</kbd></span>
      <span class="sf-kbd-group"><kbd class="sf-kbd">⇧</kbd><kbd class="sf-kbd">⌘</kbd><kbd class="sf-kbd">P</kbd></span>
    </div></div>
    <div class="cell"><p class="cell__label">${c.kbd.inlineLabel}</p><div class="stack">
      <div class="sf-kbd-row"><span>${c.kbd.searchBtn}</span><span class="sf-kbd-group"><kbd class="sf-kbd">⌘</kbd><kbd class="sf-kbd">K</kbd></span></div>
      <div class="sf-kbd-row"><span>${c.kbd.approveHint}</span><span class="sf-kbd-group"><kbd class="sf-kbd">⌘</kbd><kbd class="sf-kbd">↵</kbd></span></div>
      <div class="sf-kbd-row"><span>${c.kbd.closeHint}</span><kbd class="sf-kbd">${bdi("Esc")}</kbd></div>
    </div></div>
  </div>
  ${motionNote(l, copy.en.kbd.motion, copy.ar.kbd.motion)}
</section>

<section class="section">
  <div class="section__head"><h2 class="section__title">${c.alertBanner.title}</h2><p class="section__meta">${c.alertBanner.meta}</p></div>
  <div class="wide">
    <div class="stack">${c.alertBanner.items.map((item) => banner(item, c.alertBanner.dismissLabel)).join("")}</div>
  </div>
  ${motionNote(l, copy.en.alertBanner.motion, copy.ar.alertBanner.motion)}
</section>

<section class="section">
  <div class="section__head"><h2 class="section__title">${c.demo.title}</h2><p class="section__meta">${c.demo.meta}</p></div>
  <div class="demo-shell">
    <div class="demo-head"><div><h3>${c.demo.heading}</h3><p>${c.demo.sub}</p></div><span data-slot="badge" class="ts-badge ts-badge--default">${mateName("petra", l)}</span></div>
    ${banner(c.alertBanner.items[3], c.alertBanner.dismissLabel)}
    <div class="demo-grid">
      <div class="stack">
        ${c.meter.rows
					.slice(0, 2)
					.map(
						(r) => `<div class="sf-meter">
          <div class="sf-meter__head"><span class="sf-meter__label">${r.label}</span><span class="sf-meter__val">${r.val}</span></div>
          <div class="sf-meter__track"><div class="sf-meter__fill sf-meter__fill--${r.tone}" style="--pct:${r.pct}%"></div></div>
        </div>`,
					)
					.join("")}
      </div>
      <div class="stack">
        <div class="sf-live-card">${mate("giza", 32, "done")}<div class="sf-live-card__copy"><strong>${c.skeleton.resolvedTitle}</strong><span>${c.skeleton.resolvedSub}</span></div><span data-slot="badge" class="ts-badge ts-badge--success">${c.skeleton.resolvedStatus}</span></div>
        <div class="sf-kbd-row"><span>${c.demo.shortcuts}: ${c.kbd.searchBtn}</span><span class="sf-kbd-group"><kbd class="sf-kbd">⌘</kbd><kbd class="sf-kbd">K</kbd></span></div>
      </div>
    </div>
  </div>
</section>
</main>`;
}

writeBatch(import.meta.url, "status-and-feedback", "Status and feedback comp", css, body);
