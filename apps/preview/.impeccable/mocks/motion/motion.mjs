// Motion comps (v0.5-motion 001, PLAN.md D36). Run: node motion.mjs
// Writes motion-{en-light,en-dark,ar-light}.html. Each recipe plays on real library classes.
// Recipe ideas come from UI Stacks (MIT); everything here is rebuilt on our tokens.
import { writeFileSync } from "node:fs";
import { page, fmt } from "../date-range/kit.mjs";

const out = new URL(".", import.meta.url).pathname;

const T = {
	en: {
		title: "Motion",
		lead: "Motion confirms an action or explains a change. It never decorates. Every recipe has a reduced-motion version that fades instead of moving.",
		full: "Full motion",
		reduced: "Reduced motion",
		playAll: "Play all",
		play: "Play",
		tokens: "Tokens",
		proposed: "new",
		name: "Token",
		value: "Value",
		use: "Use",
		reducedLabel: "Reduced",
		r: {
			press: ["Press", "Controls shrink a little while pressed, then settle.", "No scale; the pressed colour only."],
			swap: ["Icon swap", "A state change swaps the icon with a small pop. The control keeps its width.", "Cross-fade, no scale."],
			enter: ["Enter and exit", "Popups grow from their anchor and fade in. Exit is faster than enter.", "Fade only."],
			slide: ["Sliding indicator", "The selection moves to the new item instead of jumping.", "The indicator fades to its new place."],
			reorder: ["Reorder", "Rows slide to their new places when the order changes.", "Rows cross-fade in place."],
			draw: ["Drawn marks", "A result mark draws itself once the decision lands.", "The mark fades in, already drawn."],
			roll: ["Rolling digits", "Only the digits that change roll, one after another from the end of the number.", "The new value fades in."],
			reveal: ["Reveal once in view", "Bars grow from their baseline the first time the chart scrolls into view.", "Bars fade in at full size."],
			resolve: ["Content resolve", "The skeleton gives way to content piece by piece.", "One fade for the whole block."],
		},
		copy: "Copy",
		copied: "Copied",
		save: "Save",
		menu: ["Refund", "Resend receipt", "Cancel order"],
		actions: "Actions",
		tabs: ["Orders", "Returns", "Payouts"],
		rows: [["Pisa", "Orders"], ["Kyoto", "Support"], ["Rio", "Marketing"], ["Zurich", "Finance"]],
		approved: "Approved by Moe",
		refund: "Refund SAR 779.70 to Yousef Nasser",
		revenue: "Revenue this week",
		bars: [["Sun", 42], ["Mon", 64], ["Tue", 51], ["Wed", 88], ["Thu", 73], ["Fri", 36], ["Sat", 58]],
		order: "Order",
		customer: "Yousef Nasser",
		meta: "2 items · Paid",
	},
	ar: {
		title: "الحركة",
		lead: "الحركة تؤكد فعلًا أو تشرح تغييرًا، ولا تُستخدم للزينة. لكل وصفة نسخة للحركة المخففة تتلاشى بدل أن تتحرك.",
		full: "حركة كاملة",
		reduced: "حركة مخففة",
		playAll: "تشغيل الكل",
		play: "تشغيل",
		tokens: "الرموز",
		proposed: "جديد",
		name: "الرمز",
		value: "القيمة",
		use: "الاستخدام",
		reducedLabel: "مخففة",
		r: {
			press: ["الضغط", "يصغر العنصر قليلًا أثناء الضغط ثم يستقر.", "بلا تصغير؛ لون الضغط فقط."],
			swap: ["تبديل الأيقونة", "يتبدل الرمز بقفزة صغيرة عند تغير الحالة، ويبقى عرض الزر كما هو.", "تلاشٍ متبادل بلا تكبير."],
			enter: ["الظهور والاختفاء", "تنمو النوافذ المنبثقة من موضعها وتظهر تدريجيًا. الاختفاء أسرع من الظهور.", "تلاشٍ فقط."],
			slide: ["المؤشر المنزلق", "ينتقل التحديد إلى العنصر الجديد بدل أن يقفز.", "يتلاشى المؤشر إلى مكانه الجديد."],
			reorder: ["إعادة الترتيب", "تنزلق الصفوف إلى أماكنها الجديدة عند تغير الترتيب.", "تتلاشى الصفوف في أماكنها."],
			draw: ["العلامات المرسومة", "ترسم علامة النتيجة نفسها عند صدور القرار.", "تظهر العلامة مرسومة بالتلاشي."],
			roll: ["الأرقام الدوّارة", "تدور الأرقام المتغيرة فقط، واحدًا بعد الآخر من آخر الرقم.", "تظهر القيمة الجديدة بالتلاشي."],
			reveal: ["الظهور عند الوصول", "تنمو الأعمدة من خط الأساس أول مرة يظهر فيها المخطط.", "تظهر الأعمدة كاملة بالتلاشي."],
			resolve: ["ظهور المحتوى", "يفسح الهيكل المجال للمحتوى قطعة بعد قطعة.", "تلاشٍ واحد للكتلة كلها."],
		},
		copy: "نسخ",
		copied: "تم النسخ",
		save: "حفظ",
		menu: ["استرداد", "إعادة إرسال الإيصال", "إلغاء الطلب"],
		actions: "الإجراءات",
		tabs: ["الطلبات", "المرتجعات", "المدفوعات"],
		rows: [["بيزا", "الطلبات"], ["كيوتو", "الدعم"], ["ريو", "التسويق"], ["زيورخ", "المالية"]],
		approved: "وافق عليه مو",
		refund: "استرداد ٧٧٩٫٧٠ ر.س. إلى يوسف ناصر",
		revenue: "الإيرادات هذا الأسبوع",
		bars: [["أحد", 42], ["إثنين", 64], ["ثلاثاء", 51], ["أربعاء", 88], ["خميس", 73], ["جمعة", 36], ["سبت", 58]],
		order: "الطلب",
		customer: "يوسف ناصر",
		meta: "منتجان · مدفوع",
	},
};

const tokens = (t) => [
	["--ts-duration-press", "100ms", { en: "Press and release", ar: "الضغط والإفلات" }, true],
	["--ts-duration-basic", "150ms", { en: "Colour changes, fades", ar: "تغير اللون والتلاشي" }],
	["--ts-duration-exit", "120ms", { en: "Leaving", ar: "الاختفاء" }],
	["--ts-duration-enter", "240ms", { en: "Popups, panels, reorder", ar: "النوافذ واللوحات وإعادة الترتيب" }],
	["--ts-stagger", "40ms", { en: "Gap between items in a sequence", ar: "الفاصل بين العناصر المتتابعة" }, true],
	["--ts-ease-pop", "cubic-bezier(0.34, 1.4, 0.64, 1)", { en: "Pops and settles: icon swap, press release", ar: "القفزات والاستقرار" }, true],
	["--ts-ease-enter", "cubic-bezier(0.19, 1, 0.22, 1)", { en: "Appearing", ar: "الظهور" }],
	["--ts-ease-exit", "cubic-bezier(0.8, 0, 0.4, 1)", { en: "Leaving", ar: "الاختفاء" }],
	["--ts-ease-move", "cubic-bezier(0.65, 0, 0.35, 1)", { en: "Moving: indicators, rows, digits", ar: "التحريك: المؤشرات والصفوف والأرقام" }],
];

const svg = {
	copy: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg>`,
	check: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>`,
	spin: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true" class="mo-spin"><path d="M12 3a9 9 0 1 0 9 9"/></svg>`,
	dots: `<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/></svg>`,
};

const css = `
.mo{max-inline-size:72rem;margin-inline:auto;padding:var(--ts-space-8) var(--ts-space-6) var(--ts-space-12)}
.mo-head{display:flex;flex-wrap:wrap;align-items:end;justify-content:space-between;gap:var(--ts-space-4);margin-block-end:var(--ts-space-6)}
.mo-head h1{margin:0;font-family:var(--ts-page-title-font-family);font-size:var(--ts-page-title-font-size);line-height:var(--ts-page-title-line-height);font-weight:var(--ts-page-title-font-weight);letter-spacing:var(--ts-page-title-letter-spacing);color:var(--ts-text-emphasis)}
.mo-head p{margin:var(--ts-space-2) 0 0;max-inline-size:44rem;color:var(--ts-text-secondary)}
.mo-tools{display:flex;gap:var(--ts-space-2);align-items:center}
.mo-mode{display:inline-flex;padding:2px;border-radius:var(--ts-radius-md);background:var(--ts-surface-secondary);border:1px solid var(--ts-border-subtle)}
.mo-mode button{all:unset;cursor:pointer;padding:var(--ts-space-1) var(--ts-space-3);border-radius:calc(var(--ts-radius-md) - 2px);font-size:var(--ts-text-sm-font-size);color:var(--ts-text-secondary)}
.mo-mode button[aria-pressed="true"]{background:var(--ts-surface);color:var(--ts-text-emphasis);box-shadow:var(--ts-shadow-hairline)}
.mo-mode button:focus-visible{outline:2px solid var(--ts-ring);outline-offset:2px}
.mo-tokens{margin-block-end:var(--ts-space-8)}
.mo-tokens table{inline-size:100%;border-collapse:collapse;font-size:var(--ts-text-sm-font-size)}
.mo-tokens th,.mo-tokens td{text-align:start;padding:var(--ts-space-2) var(--ts-space-3);border-block-end:1px solid var(--ts-border-subtle)}
.mo-tokens th{color:var(--ts-text-secondary);font-weight:500}
.mo-tokens code{font-family:var(--ts-font-mono);font-size:var(--ts-text-xs-font-size);color:var(--ts-text-emphasis)}
.mo-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(20rem,1fr));gap:var(--ts-space-4)}
.mo-card{display:grid;grid-template-rows:auto 1fr auto;gap:var(--ts-space-3);padding:var(--ts-space-4);border:1px solid var(--ts-border-subtle);border-radius:var(--ts-radius-lg);background:var(--ts-surface)}
.mo-card h2{margin:0;font-size:var(--ts-text-md-font-size);font-weight:600;color:var(--ts-text-emphasis)}
.mo-card p{margin:var(--ts-space-1) 0 0;font-size:var(--ts-text-sm-font-size);color:var(--ts-text-secondary)}
.mo-card__top{display:flex;justify-content:space-between;gap:var(--ts-space-3);align-items:start}
.mo-stage{position:relative;display:grid;place-items:center;min-block-size:11rem;padding:var(--ts-space-4);border-radius:var(--ts-radius-md);background:var(--ts-canvas);overflow:hidden}
.mo-spec{display:flex;flex-wrap:wrap;gap:var(--ts-space-1);font-size:var(--ts-text-xs-font-size);color:var(--ts-text-secondary)}
.mo-spec code{font-family:var(--ts-font-mono);padding:1px var(--ts-space-1);border-radius:var(--ts-radius-sm);background:var(--ts-canvas);color:var(--ts-text)}
.mo-spec .mo-rm{flex-basis:100%;margin-block-start:var(--ts-space-1)}
/* 1 press */
.mo-press [data-slot="button"]{transition:transform var(--ts-duration-press) var(--ts-ease-pop)}
.mo-press [data-slot="button"]:active,.mo-press .is-pressed{transform:scale(.97)}
/* 2 icon swap */
.mo-swap{display:flex;gap:var(--ts-space-3);flex-wrap:wrap;justify-content:center}
.mo-icon{display:inline-grid;place-items:center;inline-size:16px;block-size:16px}
.mo-icon>*{grid-area:1/1;transition:transform var(--ts-duration-enter) var(--ts-ease-pop),opacity var(--ts-duration-basic) var(--ts-ease-basic)}
.mo-icon>[data-off]{transform:scale(.5);opacity:0}
.mo-label{display:inline-grid}.mo-label>*{grid-area:1/1;transition:opacity var(--ts-duration-basic) var(--ts-ease-basic)}.mo-label>[data-off]{opacity:0}
.mo-spin{animation:mo-spin .75s linear infinite}@keyframes mo-spin{to{transform:rotate(360deg)}}
/* 3 enter and exit */
.mo-anchor{position:relative;display:grid;justify-items:start;gap:var(--ts-space-1);align-self:start}
.mo-pop{position:absolute;inset-block-start:calc(100% + var(--ts-space-1));inset-inline-start:0;min-inline-size:12rem;padding:var(--ts-space-1);border-radius:var(--ts-radius-md);background:var(--ts-surface-elevated);box-shadow:var(--ts-shadow-overlay);transform-origin:top left;transition:transform var(--ts-duration-enter) var(--ts-ease-enter),opacity var(--ts-duration-enter) var(--ts-ease-enter)}
[dir="rtl"] .mo-pop{transform-origin:top right}
.mo-pop[data-ending-style],.mo-pop[data-starting-style]{opacity:0;transform:scale(.96) translateY(-4px)}
.mo-pop[data-ending-style]{transition-duration:var(--ts-duration-exit);transition-timing-function:var(--ts-ease-exit)}
.mo-pop div{padding:var(--ts-space-2) var(--ts-space-3);border-radius:var(--ts-radius-sm);font-size:var(--ts-text-sm-font-size)}
.mo-pop div:first-child{background:var(--ts-surface-secondary)}
/* 4 sliding indicator */
.mo-tabs{position:relative;display:flex;gap:var(--ts-space-1);border-block-end:1px solid var(--ts-border-subtle)}
.mo-tabs button{all:unset;cursor:pointer;padding:var(--ts-space-2) var(--ts-space-3);font-size:var(--ts-text-sm-font-size);color:var(--ts-text-secondary)}
.mo-tabs button[aria-selected="true"]{color:var(--ts-text-emphasis);font-weight:500}
.mo-tabs button:focus-visible{outline:2px solid var(--ts-ring);outline-offset:-2px;border-radius:var(--ts-radius-sm)}
.mo-ind{position:absolute;inset-block-end:-1px;block-size:2px;background:var(--ts-primary-solid);border-radius:2px;transition:inset-inline-start var(--ts-duration-enter) var(--ts-ease-move),inline-size var(--ts-duration-enter) var(--ts-ease-move),opacity var(--ts-duration-basic)}
/* 5 reorder */
.mo-list{display:grid;gap:var(--ts-space-1);inline-size:100%;margin:0;padding:0;list-style:none}
.mo-list li{display:flex;align-items:center;gap:var(--ts-space-3);padding:var(--ts-space-2) var(--ts-space-3);border-radius:var(--ts-radius-md);background:var(--ts-surface);border:1px solid var(--ts-border-subtle);font-size:var(--ts-text-sm-font-size)}
.mo-list b{font-weight:600;color:var(--ts-text-emphasis);inline-size:1.5rem}
.mo-list span:last-child{margin-inline-start:auto;color:var(--ts-text-secondary);font-variant-numeric:tabular-nums}
/* 6 drawn marks */
.mo-result{display:flex;align-items:center;gap:var(--ts-space-3);padding:var(--ts-space-3) var(--ts-space-4);border-radius:var(--ts-radius-md);background:var(--ts-surface);border:1px solid var(--ts-border-subtle);font-size:var(--ts-text-sm-font-size)}
.mo-mark{display:grid;place-items:center;inline-size:28px;block-size:28px;border-radius:50%;background:var(--ts-success-surface);color:var(--ts-success-surface-text)}
.mo-mark path{stroke-dasharray:24;stroke-dashoffset:0;transition:stroke-dashoffset 340ms var(--ts-ease-enter) 120ms}
.mo-mark.is-off path{stroke-dashoffset:24;transition:none}
/* 7 rolling digits */
.mo-num{display:flex;align-items:baseline;gap:var(--ts-space-2)}
.mo-num small{color:var(--ts-text-secondary);font-size:var(--ts-text-sm-font-size)}
.mo-roll{display:inline-flex;direction:ltr;font-size:var(--ts-heading-xl-font-size);font-weight:600;font-variant-numeric:tabular-nums;color:var(--ts-text-emphasis);line-height:1.15}
.mo-wheel{display:inline-block;block-size:1.15em;overflow:hidden}
.mo-wheel>span{display:flex;flex-direction:column;transition:transform 520ms var(--ts-ease-move)}
.mo-wheel>span>span{block-size:1.15em;text-align:center}
/* 8 reveal */
.mo-bars{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;align-items:end;gap:var(--ts-space-2);inline-size:100%;block-size:8rem}
.mo-bar{display:grid;grid-template-rows:1fr auto;gap:var(--ts-space-1);block-size:100%;text-align:center;font-size:var(--ts-text-xs-font-size);color:var(--ts-text-secondary)}
.mo-bar i{align-self:end;display:block;border-radius:var(--ts-radius-sm) var(--ts-radius-sm) 0 0;background:var(--ts-primary-solid);transform-origin:bottom;transition:transform var(--ts-duration-enter) var(--ts-ease-enter),opacity var(--ts-duration-basic)}
.mo-bars.is-off i{transform:scaleY(0)}
/* 9 content resolve */
.mo-res{display:grid;gap:var(--ts-space-2);inline-size:100%;padding:var(--ts-space-4);border-radius:var(--ts-radius-md);background:var(--ts-surface);border:1px solid var(--ts-border-subtle)}
.mo-res>div{position:relative}
.mo-res .sk{position:absolute;inset:0;border-radius:var(--ts-radius-sm);background:var(--ts-surface-tertiary);transition:opacity var(--ts-duration-basic) var(--ts-ease-basic)}
.mo-res .ct{transition:opacity var(--ts-duration-enter) var(--ts-ease-enter),filter var(--ts-duration-enter) var(--ts-ease-enter)}
.mo-res.is-off .ct{opacity:0;filter:blur(4px)}.mo-res:not(.is-off) .sk{opacity:0}
.mo-res .t{font-weight:600;color:var(--ts-text-emphasis)}.mo-res .m{font-size:var(--ts-text-sm-font-size);color:var(--ts-text-secondary)}
/* reduced motion: fade instead of move */
.rm *{transition-property:opacity!important}
.rm .mo-press .is-pressed,.rm .mo-press [data-slot="button"]:active{transform:none}
.rm .mo-icon>[data-off]{transform:none}
.rm .mo-pop[data-starting-style],.rm .mo-pop[data-ending-style]{transform:none}
.rm .mo-mark.is-off path{stroke-dashoffset:0;opacity:0}.rm .mo-mark path{transition:opacity var(--ts-duration-basic)!important}
.rm .mo-bars.is-off i{transform:none;opacity:0}
.rm .mo-res.is-off .ct{filter:none}
.rm .mo-spin:not([data-off]){animation-duration:1.4s;animation-name:mo-pulse}@keyframes mo-pulse{50%{opacity:.4}}
@media (prefers-reduced-motion: reduce){.mo-spin:not([data-off]){animation-name:mo-pulse}}
`;

const btn = (cls, inner, attrs = "") => `<button class="ts-button ${cls}" data-slot="button" type="button" ${attrs}>${inner}</button>`;

function body(l) {
	const t = T[l];
	const card = (id, stage, spec) => {
		const [title, rule, rm] = t.r[id];
		return `<section class="mo-card" data-recipe="${id}"><div class="mo-card__top"><div><h2>${title}</h2><p>${rule}</p></div>${btn("ts-button--ghost ts-button--sm", t.play, `data-play="${id}"`)}</div><div class="mo-stage">${stage}</div><div class="mo-spec">${spec.map((s) => `<code dir="ltr">${s}</code>`).join("")}<span class="mo-rm">${t.reducedLabel}: ${rm}</span></div></section>`;
	};
	const digits = l === "ar" ? "٠١٢٣٤٥٦٧٨٩" : "0123456789";
	const rows = t.rows.map(([n, r], i) => `<li data-key="${i}"><b>${fmt.num(i + 1, l)}</b><span>${n}</span><span>${r}</span></li>`).join("");
	const bars = t.bars.map(([d, v]) => `<div class="mo-bar"><i style="block-size:${v}%"></i><span>${d}</span></div>`).join("");
	return `<main class="mo">
<header class="mo-head"><div><h1>${t.title}</h1><p>${t.lead}</p></div>
<div class="mo-tools"><div class="mo-mode" role="group"><button type="button" aria-pressed="true" data-mode="full">${t.full}</button><button type="button" aria-pressed="false" data-mode="reduced">${t.reduced}</button></div>${btn("ts-button--solid ts-button--md", t.playAll, 'data-play="all"')}</div></header>
<section class="mo-tokens"><table><thead><tr><th>${t.name}</th><th>${t.value}</th><th>${t.use}</th></tr></thead><tbody>${tokens(t)
		.map(([n, v, u, p]) => `<tr><td><code dir="ltr">${n}</code>${p ? ` <span class="ts-badge ts-badge--info" data-slot="badge">${t.proposed}</span>` : ""}</td><td><code dir="ltr">${v}</code></td><td>${u[l]}</td></tr>`)
		.join("")}</tbody></table></section>
<div class="mo-grid">
${card("press", `<div class="mo-press">${btn("ts-button--solid ts-button--md", t.save, 'data-press')}</div>`, ["scale(0.97)", "--ts-duration-press", "--ts-ease-pop"])}
${card("swap", `<div class="mo-swap">${btn("ts-button--soft ts-button--md", `<span class="mo-icon" data-swap-icon>${svg.copy.replace("<svg", "<svg data-on")}${svg.check.replace("<svg", "<svg data-off")}</span><span class="mo-label"><span data-on>${t.copy}</span><span data-off>${t.copied}</span></span>`, 'data-swap="copy"')}${btn("ts-button--solid ts-button--md", `<span class="mo-icon">${svg.check.replace("<svg", "<svg data-on")}${svg.spin.replace("<svg", "<svg data-off")}</span>${t.save}`, 'data-swap="load"')}</div>`, ["scale(0.5 → 1)", "--ts-duration-enter", "--ts-ease-pop"])}
${card("enter", `<div class="mo-anchor">${btn("ts-button--soft ts-button--sm ts-menu-trigger", `${svg.dots} ${t.actions}`, 'data-slot="menu-trigger" aria-expanded="true"')}<div class="mo-pop" role="menu">${t.menu.map((m) => `<div role="menuitem">${m}</div>`).join("")}</div></div>`, ["scale(0.96 → 1)", "--ts-duration-enter", "--ts-ease-enter", "exit: --ts-duration-exit"])}
${card("slide", `<div class="mo-tabs" role="tablist">${t.tabs.map((x, i) => `<button role="tab" aria-selected="${i === 0}">${x}</button>`).join("")}<span class="mo-ind"></span></div>`, ["--ts-duration-enter", "--ts-ease-move"])}
${card("reorder", `<ol class="mo-list">${rows}</ol>`, ["FLIP / View Transitions", "--ts-duration-enter", "--ts-ease-move"])}
${card("draw", `<div class="mo-result"><span class="mo-mark">${svg.check.replace('width="16" height="16"', 'width="18" height="18"')}</span><div><div>${t.refund}</div><div class="m" style="color:var(--ts-text-secondary);font-size:var(--ts-text-xs-font-size)">${t.approved}</div></div></div>`, ["stroke draw 340ms", "--ts-ease-enter"])}
${card("roll", `<div class="mo-num"><span class="mo-roll" data-roll data-digits="${digits}" aria-live="polite"></span><small>${l === "ar" ? "ر.س." : "SAR"}</small></div>`, ["--ts-stagger", "--ts-ease-move", "520ms"])}
${card("reveal", `<div class="mo-bars" aria-label="${t.revenue}">${bars}</div>`, ["scaleY(0 → 1)", "--ts-stagger", "--ts-ease-enter"])}
${card("resolve", `<div class="mo-res"><div><span class="sk"></span><div class="ct t">${t.order} <bdi dir="ltr">#1044</bdi></div></div><div><span class="sk"></span><div class="ct">${t.customer}</div></div><div><span class="sk"></span><div class="ct m">${t.meta}</div></div></div>`, ["--ts-stagger", "--ts-duration-enter", "blur(4px → 0)"])}
</div></main>
<script>${script(l)}</script>`;
}

const script = (l) => `
const loc=${JSON.stringify(l === "ar" ? "ar-EG-u-nu-arab" : "en-US")};
const html=document.documentElement;
const reduced=()=>html.classList.contains("rm");
const wait=(ms)=>new Promise(r=>setTimeout(r,ms));
const frame=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
document.querySelectorAll("[data-mode]").forEach(b=>b.addEventListener("click",()=>{document.querySelectorAll("[data-mode]").forEach(x=>x.setAttribute("aria-pressed",String(x===b)));html.classList.toggle("rm",b.dataset.mode==="reduced");}));
if(matchMedia("(prefers-reduced-motion: reduce)").matches)document.querySelector('[data-mode="reduced"]').click();
const P={
 async press(){const b=document.querySelector("[data-press]");b.classList.add("is-pressed");await wait(160);b.classList.remove("is-pressed");},
 async swap(){for(const b of document.querySelectorAll("[data-swap]")){const w=b.offsetWidth;b.style.minInlineSize=w+"px";const flip=()=>b.querySelectorAll("[data-on],[data-off]").forEach(e=>{if(e.hasAttribute("data-on")){e.removeAttribute("data-on");e.setAttribute("data-off","")}else{e.removeAttribute("data-off");e.setAttribute("data-on","")}});flip();await wait(1100);flip();}},
 async enter(){const p=document.querySelector(".mo-pop");p.setAttribute("data-ending-style","");await wait(500);p.removeAttribute("data-ending-style");p.setAttribute("data-starting-style","");await frame();p.removeAttribute("data-starting-style");},
 async slide(){const tabs=[...document.querySelectorAll(".mo-tabs [role=tab]")];for(const i of [1,2,0]){select(tabs[i]);await wait(520);}},
 async reorder(){const ol=document.querySelector(".mo-list");const items=[...ol.children];const first=new Map(items.map(e=>[e,e.getBoundingClientRect().top]));const order=items.slice().reverse();order.forEach((e,i)=>{ol.appendChild(e);e.querySelector("b").textContent=new Intl.NumberFormat(loc).format(i+1)});order.forEach(e=>{const dy=first.get(e)-e.getBoundingClientRect().top;if(reduced()){e.animate([{opacity:.2},{opacity:1}],{duration:150});return}e.animate([{transform:"translateY("+dy+"px)"},{transform:"none"}],{duration:240,easing:"cubic-bezier(0.65,0,0.35,1)"})});},
 async draw(){const m=document.querySelector(".mo-mark");m.classList.add("is-off");await frame();m.classList.remove("is-off");},
 async roll(){rollTo(rollVals[(++rollAt)%rollVals.length]);},
 async reveal(){const b=document.querySelector(".mo-bars");const bars=[...b.querySelectorAll("i")];bars.forEach(e=>{e.style.transition="none";e.style.transitionDelay="0ms"});b.classList.add("is-off");void b.offsetHeight;bars.forEach((e,i)=>{e.style.transition="";e.style.transitionDelay=(reduced()?0:i*40)+"ms"});b.classList.remove("is-off");},
 async resolve(){const r=document.querySelector(".mo-res");r.classList.add("is-off");await wait(700);r.querySelectorAll(".ct").forEach((e,i)=>e.style.transitionDelay=(reduced()?0:i*40)+"ms");r.classList.remove("is-off");},
};
function select(tab){const list=tab.parentElement;list.querySelectorAll("[role=tab]").forEach(t=>t.setAttribute("aria-selected",String(t===tab)));const ind=list.querySelector(".mo-ind");const a=list.getBoundingClientRect(),b=tab.getBoundingClientRect();const start=getComputedStyle(list).direction==="rtl"?a.right-b.right:b.left-a.left;if(reduced()){ind.style.opacity=0;setTimeout(()=>{ind.style.insetInlineStart=start+"px";ind.style.inlineSize=b.width+"px";ind.style.opacity=1},150)}else{ind.style.insetInlineStart=start+"px";ind.style.inlineSize=b.width+"px"}}
document.querySelectorAll(".mo-tabs [role=tab]").forEach(t=>t.addEventListener("click",()=>select(t)));
const rollVals=[12480,12960,13105,9870];let rollAt=0;const roller=document.querySelector("[data-roll]");const D=roller.dataset.digits;
function rollTo(v){const s=new Intl.NumberFormat(loc,{minimumFractionDigits:0}).format(v);const chars=[...s];const old=roller.dataset.v||"";roller.textContent="";let order=0;
 chars.toReversed().forEach((c,i)=>{const fromEnd=i+1;const oldC=old[old.length-fromEnd];const d=D.indexOf(c);if(d<0){const sp=document.createElement("span");sp.textContent=c;roller.prepend(sp);return}
  const w=document.createElement("span");w.className="mo-wheel";const col=document.createElement("span");for(const g of D){const x=document.createElement("span");x.textContent=g;col.appendChild(x)}w.appendChild(col);roller.prepend(w);
  const from=oldC&&D.indexOf(oldC)>=0?D.indexOf(oldC):d;col.style.transition="none";col.style.transform="translateY(-"+from*1.15+"em)";
  if(from!==d){const delay=reduced()?0:(order++)*40;requestAnimationFrame(()=>requestAnimationFrame(()=>{if(reduced()){col.style.transform="translateY(-"+d*1.15+"em)";w.animate([{opacity:0},{opacity:1}],{duration:150});return}col.style.transition="";col.style.transitionDelay=delay+"ms";col.style.transform="translateY(-"+d*1.15+"em)"}))}});
 roller.dataset.v=s;roller.setAttribute("aria-label",s);}
rollTo(rollVals[0]);
select(document.querySelector(".mo-tabs [role=tab]"));
document.querySelectorAll("[data-play]").forEach(b=>b.addEventListener("click",async()=>{const k=b.dataset.play;if(k==="all"){for(const f of Object.values(P))f();}else P[k]();}));
document.querySelectorAll("[data-swap]").forEach(b=>b.addEventListener("click",()=>P.swap()));
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){P.reveal();io.disconnect()}}));io.observe(document.querySelector(".mo-bars"));
`;

for (const [l, theme] of [["en", "light"], ["en", "dark"], ["ar", "light"]]) {
	writeFileSync(`${out}motion-${l}-${theme}.html`, page({ title: `${T[l].title} · tensquads`, locale: l, theme, css, body: body(l) }));
}
console.log("wrote motion comps");
