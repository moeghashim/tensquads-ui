// Overlays comp (v0.6-sdk-wraps 001 / 004): Popover, HoverCard, Drawer, AlertDialog.
// Run: node apps/preview/.impeccable/mocks/sdk-wraps/overlays.mjs
import { bdi, fmt, icons, mate, mateName, motionNote, specNote, utc, writeBatch } from "./parts.mjs";

const copy = {
	en: {
		eyebrow: "v0.6-sdk-wraps · Batch 3 (task 004)",
		title: "Overlays",
		lead: "Popover, HoverCard, Drawer and AlertDialog. Elevated surfaces on Agent-UI tokens, matching Dialog and Menu. Drawer slides from inline-end on desktop and mirrors to the left in Arabic RTL.",
		states: {
			closed: "Closed · Focus · Disabled",
			open: "Open",
			desktop: "Desktop: inline-end drawer",
			mobile: "Phone: bottom sheet",
		},
		popover: {
			title: "Popover",
			meta: "Anchored floating panel for inline controls and quick edits",
			trigger: "Assign courier",
			disabled: "Courier locked",
			heading: "Dispatch settings",
			desc: "Changes apply to order #1044 only.",
			fieldLabel: "Courier window",
			fieldVal: "Today, 14:00 – 18:00",
			cancel: "Cancel",
			save: "Save",
			motion: "Enters via <code>data-starting-style</code> (<code>opacity: 0; scale: 0.96</code>) over <code>--ts-duration-enter</code> <code>--ts-ease-enter</code>; exits over <code>--ts-duration-exit</code> <code>--ts-ease-exit</code>.",
		},
		hoverCard: {
			title: "HoverCard",
			meta: "Read-only preview on hover or focus with open/close delay",
			triggerHint: "Hover or focus a squadmate name",
			role: "Orders squadmate",
			status: "Running",
			summary: "Handles order capture, carrier labels and return checks for the store workspace.",
			stats: [["Active orders", 18], ["On-time rate", "98%"]],
			motion: "Opens after hover delay with <code>--ts-duration-enter</code> <code>--ts-ease-enter</code> (scale <code>0.96</code> to <code>1</code>); closes with <code>--ts-duration-exit</code>.",
		},
		drawer: {
			title: "Drawer",
			meta: "Real-use example: Order details drawer (inline-end on desktop, bottom sheet on phones)",
			orderLabel: "Order",
			paid: "Paid",
			customer: "Yousef Nasser",
			email: "yousef@example.com",
			placed: "Placed",
			payment: "Payment",
			card: "Mada •• 4421",
			items: "Items",
			products: [
				["Linen throw, sand", 1, 289],
				["Stoneware mug set", 2, 120],
				["Olive wood board", 1, 149],
			],
			subtotal: "Subtotal",
			vat: "VAT 15%",
			total: "Total",
			handled: "Handled by Pisa",
			refund: "Refund",
			contact: "Contact customer",
			spec: "Default <code>side=\"inline-end\"</code> on desktop, bottom sheet on phones. Optional <code>side</code>: <code>inline-end | inline-start | bottom</code>.",
			motion: "Slides in from <code>inline-end</code> (<code>translateX(100%)</code> in LTR, <code>-100%</code> in RTL) over <code>--ts-duration-enter</code> <code>--ts-ease-enter</code>; backdrop fades over <code>--ts-duration-exit</code>.",
		},
		alertDialog: {
			title: "AlertDialog",
			meta: "Real-use example: Destructive refund confirmation (D31 person-confirmed)",
			heading: "Refund order #1044?",
			desc: "This returns the full amount to Yousef Nasser’s Mada card ending in 4421. This action cannot be undone.",
			amountLabel: "Refund amount",
			guard: "Person confirmation required. Pisa cannot issue refunds without Moe’s approval.",
			cancel: "Keep order",
			confirm: "Refund order",
			spec: "Initial focus on the safe action.",
			motion: "Backdrop fades (<code>--ts-duration-exit</code>); panel scales from <code>0.98</code> to <code>1</code> with <code>--ts-duration-enter</code> <code>--ts-ease-enter</code>. Escape does not confirm.",
		},
	},
	ar: {
		eyebrow: "v0.6-sdk-wraps · الدفعة ٣ (المهمة ٠٠٤)",
		title: "الطبقات العائمة",
		lead: "Popover وHoverCard وDrawer وAlertDialog. أسطح مرتفعة برموز Agent-UI تطابق Dialog وMenu. ينزلق الدرج من نهاية السطر على سطح المكتب وينعكس لليسار في العربية.",
		states: {
			closed: "مغلق · تركيز · معطّل",
			open: "مفتوح",
			desktop: "سطح المكتب: درج من نهاية السطر",
			mobile: "الهاتف: لوحة سفلية",
		},
		popover: {
			title: "النافذة المنبثقة (Popover)",
			meta: "لوحة عائمة مرتبطة بالزر للتعديلات السريعة",
			trigger: "تعيين المندوب",
			disabled: "المندوب مقفل",
			heading: "إعدادات التوصيل",
			desc: "تُطبّق التغييرات على الطلب #1044 فقط.",
			fieldLabel: "فترة التوصيل",
			fieldVal: "اليوم، ١٤:٠٠ – ١٨:٠٠",
			cancel: "إلغاء",
			save: "حفظ",
			motion: "تدخل عبر <code>data-starting-style</code> ‏(<code>opacity: 0; scale: 0.96</code>) بـ <code>--ts-duration-enter</code> <code>--ts-ease-enter</code>؛ وتخرج بـ <code>--ts-duration-exit</code>.",
		},
		hoverCard: {
			title: "بطاقة التمرير (HoverCard)",
			meta: "معاينة للقراءة فقط عند التمرير أو التركيز مع تأخير",
			triggerHint: "مرّر أو ركّز على اسم عضو الفريق",
			role: "عضو فريق الطلبات",
			status: "قيد العمل",
			summary: "يتولى استقبال الطلبات وبوالص الشحن ومراجعة المرتجعات لمساحة عمل المتجر.",
			stats: [["طلبات نشطة", 18], ["الالتزام بالموعد", "٩٨٪"]],
			motion: "تفتح بعد تأخير التمرير بـ <code>--ts-duration-enter</code> <code>--ts-ease-enter</code> ‏(مقياس <code>0.96</code> إلى <code>1</code>) وتغلق بـ <code>--ts-duration-exit</code>.",
		},
		drawer: {
			title: "الدرج الجانبي (Drawer)",
			meta: "في سياق حقيقي: درج تفاصيل الطلب (نهاية السطر على سطح المكتب، ولوحة سفلية على الهواتف)",
			orderLabel: "الطلب",
			paid: "مدفوع",
			customer: "يوسف ناصر",
			email: "yousef@example.com",
			placed: "تاريخ الطلب",
			payment: "الدفع",
			card: "مدى •• ٤٤٢١",
			items: "المنتجات",
			products: [
				["غطاء كتان رملي", 1, 289],
				["طقم أكواب فخارية", 2, 120],
				["لوح خشب زيتون", 1, 149],
			],
			subtotal: "المجموع الفرعي",
			vat: "ضريبة القيمة المضافة ١٥٪",
			total: "الإجمالي",
			handled: "يتابعه بيزا",
			refund: "استرداد",
			contact: "مراسلة العميل",
			spec: "الافتراضي <code>side=\"inline-end\"</code> على سطح المكتب، ولوحة سفلية على الهواتف. الخاصية الاختيارية <code>side</code>: <code>inline-end | inline-start | bottom</code>.",
			motion: "ينزلق من <code>inline-end</code> ‏(يمينًا في الإنجليزية ويسارًا في العربية) بـ <code>--ts-duration-enter</code> <code>--ts-ease-enter</code>؛ وتتلاشى الخلفية بـ <code>--ts-duration-exit</code>.",
		},
		alertDialog: {
			title: "حوار التنبيه (AlertDialog)",
			meta: "في سياق حقيقي: تأكيد استرداد حرج (موافقة شخص وفق D31)",
			heading: "استرداد مبلغ الطلب #1044؟",
			desc: "يعيد هذا الإجراء كامل المبلغ إلى بطاقة مدى المنتهية بـ ٤٤٢١ للعميل يوسف ناصر. لا يمكن التراجع عنه.",
			amountLabel: "مبلغ الاسترداد",
			guard: "موافقة شخص مطلوبة. لا يستطيع بيزا تنفيذ الاسترداد دون تأكيد مو.",
			cancel: "الإبقاء على الطلب",
			confirm: "تأكيد الاسترداد",
			spec: "التركيز الابتدائي على الإجراء الآمن.",
			motion: "تتلاشى الخلفية (<code>--ts-duration-exit</code>)؛ وتتوسع اللوحة من <code>0.98</code> إلى <code>1</code> بـ <code>--ts-duration-enter</code> <code>--ts-ease-enter</code>.",
		},
	},
};

const css = `
/* Popover & HoverCard */
.ov-pop{box-sizing:border-box;inline-size:min(100%,19rem);padding:var(--ts-space-4);border:1px solid var(--ts-border-subtle);border-radius:var(--ts-radius-xl);background:var(--ts-surface-elevated);box-shadow:var(--ts-shadow-overlay),var(--ts-shadow-hairline);display:grid;gap:var(--ts-space-3)}
.ov-pop__head{display:flex;align-items:flex-start;justify-content:space-between;gap:var(--ts-space-2)}
.ov-pop__title{margin:0;color:var(--ts-text-emphasis);font-size:var(--ts-text-sm-font-size);font-weight:600}
.ov-pop__desc{margin:var(--ts-space-0-5) 0 0;color:var(--ts-text-secondary);font-size:var(--ts-text-xs-font-size);line-height:var(--ts-text-xs-line-height)}
.ov-close{display:inline-grid;place-items:center;inline-size:var(--ts-control-2xs);block-size:var(--ts-control-2xs);border-radius:var(--ts-radius-md);color:var(--ts-text-secondary);flex:none}
.ov-close svg{inline-size:var(--ts-icon-xs);block-size:var(--ts-icon-xs)}
.ov-pop__foot{display:flex;justify-content:flex-end;gap:var(--ts-space-2)}

/* HoverCard trigger & body */
.ov-link{display:inline-flex;align-items:center;gap:var(--ts-space-1-5);padding:var(--ts-space-1) var(--ts-space-2);border-radius:var(--ts-radius-full);background:var(--ts-primary-soft);color:var(--ts-text-emphasis);font-size:var(--ts-text-sm-font-size);font-weight:500}
.ov-hc-head{display:flex;align-items:center;gap:var(--ts-space-3)}
.ov-hc-copy{display:grid;flex:1;min-inline-size:0}
.ov-hc-copy strong{color:var(--ts-text-emphasis);font-size:var(--ts-text-sm-font-size);font-weight:600}
.ov-hc-copy span{color:var(--ts-text-secondary);font-size:var(--ts-text-xs-font-size)}
.ov-hc-stats{display:grid;grid-template-columns:1fr 1fr;gap:var(--ts-space-2);padding-block-start:var(--ts-space-2-5);border-block-start:1px solid var(--ts-border-subtle)}
.ov-hc-stat{display:grid;gap:var(--ts-space-0-5)}
.ov-hc-stat span{color:var(--ts-text-tertiary);font-size:var(--ts-text-xs-font-size)}
.ov-hc-stat strong{color:var(--ts-text-emphasis);font-size:var(--ts-text-sm-font-size);font-weight:600;font-variant-numeric:tabular-nums}

/* Drawer stage */
.ov-stage{position:relative;overflow:hidden;border:1px solid var(--ts-panel-border);border-radius:var(--ts-radius-2xl);background:var(--ts-canvas);min-block-size:29rem;display:grid}
.ov-stage__bg{padding:var(--ts-space-6);opacity:0.45;pointer-events:none;display:grid;align-content:start;gap:var(--ts-space-3)}
.ov-ghost-bar{block-size:var(--ts-space-4);inline-size:40%;border-radius:var(--ts-radius-md);background:var(--ts-alpha-12)}
.ov-ghost-row{block-size:var(--ts-control-lg);inline-size:100%;border-radius:var(--ts-radius-lg);background:var(--ts-surface)}
.ov-stage__dim{position:absolute;inset:0;background:var(--ts-backdrop)}
.ov-drawer{position:absolute;inset-block:0;inset-inline-end:0;box-sizing:border-box;inline-size:min(100%,24rem);background:var(--ts-panel);border-inline-start:1px solid var(--ts-panel-border);box-shadow:var(--ts-shadow-overlay);padding:var(--ts-space-5);display:grid;align-content:space-between;gap:var(--ts-space-4);overflow:auto}
.ov-drawer__handle{display:none;inline-size:var(--ts-space-9);block-size:var(--ts-space-1);border-radius:var(--ts-radius-full);background:var(--ts-border-strong);justify-self:center}
@media (max-width: 32rem){
  .ov-stage{min-block-size:34rem}
  .ov-drawer{inset-block:auto 0;inset-inline:0;inline-size:100%;max-block-size:88%;border-inline-start:0;border-block-start:1px solid var(--ts-panel-border);border-radius:var(--ts-radius-2xl) var(--ts-radius-2xl) 0 0;padding:var(--ts-space-4)}
  .ov-drawer__handle{display:block}
}
.ov-drawer__top{display:grid;gap:var(--ts-space-4)}
.ov-drawer__head{display:flex;align-items:flex-start;justify-content:space-between;gap:var(--ts-space-2)}
.ov-drawer__head h3{margin:0;color:var(--ts-text-emphasis);font-size:var(--ts-heading-md-font-size);font-weight:600;font-variant-numeric:tabular-nums}
.ov-drawer__eyebrow{margin:0;color:var(--ts-text-tertiary);font-size:var(--ts-text-xs-font-size)}
.ov-meta-box{display:grid;grid-template-columns:1fr 1fr;gap:var(--ts-space-3);padding:var(--ts-space-3);border-radius:var(--ts-radius-lg);background:var(--ts-surface-secondary);margin:0}
.ov-meta-box dt{color:var(--ts-text-secondary);font-size:var(--ts-text-xs-font-size)}
.ov-meta-box dd{margin:var(--ts-space-0-5) 0 0;color:var(--ts-text-emphasis);font-size:var(--ts-text-sm-font-size);font-weight:500}
.ov-items{display:grid;gap:var(--ts-space-2);margin:0;padding:0;list-style:none;font-size:var(--ts-text-sm-font-size)}
.ov-items li{display:grid;grid-template-columns:auto 1fr auto;gap:var(--ts-space-2);color:var(--ts-text)}
.ov-items__qty{color:var(--ts-text-tertiary);font-variant-numeric:tabular-nums}
.ov-totals{display:grid;gap:var(--ts-space-1);padding-block-start:var(--ts-space-2-5);border-block-start:1px dashed var(--ts-border);margin:0;font-size:var(--ts-text-sm-font-size)}
.ov-totals div{display:flex;justify-content:space-between}
.ov-totals dt{color:var(--ts-text-secondary)}
.ov-totals dd{margin:0;color:var(--ts-text-emphasis);font-variant-numeric:tabular-nums}
.ov-totals .is-total dt,.ov-totals .is-total dd{color:var(--ts-text-emphasis);font-weight:600}
.ov-handler{display:flex;align-items:center;gap:var(--ts-space-2);color:var(--ts-text-secondary);font-size:var(--ts-text-xs-font-size)}
.ov-drawer__foot{display:grid;grid-template-columns:1fr 1fr;gap:var(--ts-space-2);padding-block-start:var(--ts-space-3);border-block-start:1px solid var(--ts-border-subtle)}

/* AlertDialog stage */
.ov-alert-stage{position:relative;overflow:hidden;border:1px solid var(--ts-panel-border);border-radius:var(--ts-radius-2xl);background:var(--ts-canvas);padding:var(--ts-space-8) var(--ts-space-4);display:grid;place-items:center}
.ov-alert{position:relative;z-index:1;box-sizing:border-box;inline-size:min(100%,28rem);padding:var(--ts-space-6);border:1px solid var(--ts-panel-border);border-radius:var(--ts-radius-2xl);background:var(--ts-panel);box-shadow:var(--ts-shadow-overlay);display:grid;gap:var(--ts-space-4)}
.ov-alert__title{margin:0;color:var(--ts-text-emphasis);font-family:var(--ts-panel-title-font-family);font-size:var(--ts-panel-title-font-size);line-height:var(--ts-panel-title-line-height);font-weight:var(--ts-panel-title-font-weight)}
.ov-alert__desc{margin:0;color:var(--ts-text-secondary);font-size:var(--ts-text-sm-font-size);line-height:var(--ts-text-sm-line-height)}
.ov-alert__fact{display:flex;align-items:center;justify-content:space-between;padding:var(--ts-space-3);border-radius:var(--ts-radius-lg);background:var(--ts-surface-secondary);font-size:var(--ts-text-sm-font-size)}
.ov-alert__fact span{color:var(--ts-text-secondary)}
.ov-alert__fact strong{color:var(--ts-text-emphasis);font-weight:600;font-variant-numeric:tabular-nums}
.ov-alert__guard{margin:0;color:var(--ts-text-tertiary);font-size:var(--ts-text-xs-font-size);line-height:var(--ts-text-xs-line-height)}
.ov-alert__actions{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:var(--ts-space-2)}
`;

function body(l) {
	const c = copy[l];
	const d = c.drawer;
	const sub = d.products.reduce((a, [, q, p]) => a + q * p, 0);
	const vat = Math.round(sub * 0.15 * 100) / 100;

	return `<main class="board">
<p class="board__eyebrow">${c.eyebrow}</p>
<h1 class="board__title">${c.title}</h1>
<p class="board__lead">${c.lead}</p>

<section class="section">
  <div class="section__head"><h2 class="section__title">${c.popover.title}</h2><p class="section__meta">${c.popover.meta}</p></div>
  <div class="spec-grid spec-grid--2">
    <div class="cell"><p class="cell__label">${c.states.closed}</p><div class="row">
      <button class="ts-button ts-button--soft ts-button--md" data-slot="button" type="button">${c.popover.trigger}</button>
      <button class="ts-button ts-button--soft ts-button--md is-focus-ring" data-slot="button" type="button">${c.popover.trigger}</button>
      <button class="ts-button ts-button--soft ts-button--md" data-slot="button" data-disabled type="button" disabled>${c.popover.disabled}</button>
    </div></div>
    <div class="cell"><p class="cell__label">${c.states.open}</p><div class="stack">
      <div><button class="ts-button ts-button--soft ts-button--sm" data-slot="button" type="button" aria-expanded="true">${c.popover.trigger}</button></div>
      <div class="ov-pop">
        <div class="ov-pop__head"><div><p class="ov-pop__title">${c.popover.heading}</p><p class="ov-pop__desc">${c.popover.desc}</p></div><span class="ov-close">${icons.close}</span></div>
        <div class="field-stack"><span class="field-lbl">${c.popover.fieldLabel}</span><input class="ts-input ts-input--soft" data-slot="input" value="${c.popover.fieldVal}" readonly/></div>
        <div class="ov-pop__foot"><button class="ts-button ts-button--ghost ts-button--sm" data-slot="button" type="button">${c.popover.cancel}</button><button class="ts-button ts-button--solid ts-button--sm" data-slot="button" type="button">${c.popover.save}</button></div>
      </div>
    </div></div>
  </div>
  ${motionNote(l, copy.en.popover.motion, copy.ar.popover.motion)}
</section>

<section class="section">
  <div class="section__head"><h2 class="section__title">${c.hoverCard.title}</h2><p class="section__meta">${c.hoverCard.meta}</p></div>
  <div class="spec-grid spec-grid--2">
    <div class="cell"><p class="cell__label">${c.states.closed}</p><div class="stack"><p class="help-msg">${c.hoverCard.triggerHint}</p><div class="row"><span class="ov-link">${mate("pisa", 20, "running")}${mateName("pisa", l)}</span><span class="ov-link is-focus-ring">${mate("petra", 20, "planning")}${mateName("petra", l)}</span></div></div></div>
    <div class="cell"><p class="cell__label">${c.states.open}</p><div class="stack">
      <div><span class="ov-link">${mate("pisa", 20, "running")}${mateName("pisa", l)}</span></div>
      <div class="ov-pop">
        <div class="ov-hc-head">${mate("pisa", 36, "running")}<div class="ov-hc-copy"><strong>${mateName("pisa", l)}</strong><span>${c.hoverCard.role}</span></div><span data-slot="badge" class="ts-badge ts-badge--info">${c.hoverCard.status}</span></div>
        <p class="ov-pop__desc">${c.hoverCard.summary}</p>
        <div class="ov-hc-stats">
          <div class="ov-hc-stat"><span>${c.hoverCard.stats[0][0]}</span><strong>${fmt.num(c.hoverCard.stats[0][1], l)}</strong></div>
          <div class="ov-hc-stat"><span>${c.hoverCard.stats[1][0]}</span><strong>${c.hoverCard.stats[1][1]}</strong></div>
        </div>
      </div>
    </div></div>
  </div>
  ${motionNote(l, copy.en.hoverCard.motion, copy.ar.hoverCard.motion)}
</section>

<section class="section">
  <div class="section__head"><h2 class="section__title">${d.title}</h2><p class="section__meta">${d.meta}</p></div>
  <div class="ov-stage">
    <div class="ov-stage__bg" aria-hidden="true"><div class="ov-ghost-bar"></div><div class="ov-ghost-row"></div><div class="ov-ghost-row"></div><div class="ov-ghost-row"></div><div class="ov-ghost-row"></div></div>
    <div class="ov-stage__dim" aria-hidden="true"></div>
    <aside class="ov-drawer">
      <div class="ov-drawer__top">
        <span class="ov-drawer__handle" aria-hidden="true"></span>
        <div class="ov-drawer__head">
          <div><p class="ov-drawer__eyebrow">${d.orderLabel}</p><h3>${bdi("#1044")}</h3></div>
          <div class="row"><span data-slot="badge" class="ts-badge ts-badge--success">${d.paid}</span><span class="ov-close">${icons.close}</span></div>
        </div>
        <dl class="ov-meta-box">
          <div><dt>${d.placed}</dt><dd>${fmt.short(utc(2026, 10, 23), l)}</dd></div>
          <div><dt>${d.payment}</dt><dd>${d.card}</dd></div>
        </dl>
        <div class="stack">
          <span class="field-lbl">${d.items}</span>
          <ul class="ov-items">${d.products.map(([p, q, pr]) => `<li><span class="ov-items__qty">${fmt.num(q, l)}×</span><span>${p}</span><span class="tabular">${fmt.sar(q * pr, l)}</span></li>`).join("")}</ul>
          <dl class="ov-totals">
            <div><dt>${d.subtotal}</dt><dd>${fmt.sar(sub, l)}</dd></div>
            <div><dt>${d.vat}</dt><dd>${fmt.sar(vat, l)}</dd></div>
            <div class="is-total"><dt>${d.total}</dt><dd>${fmt.sar(sub + vat, l)}</dd></div>
          </dl>
        </div>
        <div class="ov-handler">${mate("pisa", 24, "running")}<span>${d.handled} · ${d.customer}</span></div>
      </div>
      <div class="ov-drawer__foot">
        <button class="ts-button ts-button--soft ts-button--md" data-slot="button" type="button">${d.refund}</button>
        <button class="ts-button ts-button--solid ts-button--md" data-slot="button" type="button">${d.contact}</button>
      </div>
    </aside>
  </div>
  ${specNote(l, copy.en.drawer.spec, copy.ar.drawer.spec)}
  ${motionNote(l, copy.en.drawer.motion, copy.ar.drawer.motion)}
</section>

<section class="section">
  <div class="section__head"><h2 class="section__title">${c.alertDialog.title}</h2><p class="section__meta">${c.alertDialog.meta}</p></div>
  <div class="ov-alert-stage">
    <div class="ov-stage__dim" aria-hidden="true"></div>
    <div class="ov-alert" role="alertdialog" aria-label="${c.alertDialog.heading}">
      <div class="stack">
        <h3 class="ov-alert__title">${c.alertDialog.heading}</h3>
        <p class="ov-alert__desc">${c.alertDialog.desc}</p>
      </div>
      <div class="ov-alert__fact"><span>${c.alertDialog.amountLabel}</span><strong>${fmt.sar(sub + vat, l)}</strong></div>
      <p class="ov-alert__guard">${c.alertDialog.guard}</p>
      <div class="ov-alert__actions">
        <button class="ts-button ts-button--soft ts-button--md is-focus-ring" data-slot="button" type="button">${c.alertDialog.cancel}</button>
        <button class="ts-button ts-button--danger ts-button--md" data-slot="button" type="button">${c.alertDialog.confirm}</button>
      </div>
    </div>
  </div>
  ${specNote(l, copy.en.alertDialog.spec, copy.ar.alertDialog.spec)}
  ${motionNote(l, copy.en.alertDialog.motion, copy.ar.alertDialog.motion)}
</section>
</main>`;
}

writeBatch(import.meta.url, "overlays", "Overlays comp", css, body);
