// Numbers and locale inputs comp: RollingNumber, CurrencyInput, PhoneInput, StatusIcon (v0.6-ai-chat 001, task 005, D38).
// Run: node apps/preview/.impeccable/mocks/ai-chat/numbers-and-inputs.mjs
// Writes numbers-and-inputs-{en-light,en-dark,ar-light}.html.
import { writeFileSync } from "node:fs";
import { apiCaption, fmt, mate, mateName, motionCaption, page } from "./parts.mjs";

const copy = {
	en: {
		eyebrow: "v0.6-ai-chat · Task 005",
		title: "RollingNumber, CurrencyInput, PhoneInput and StatusIcon",
		lead: "Locale-aware numbers, Saudi defaults (SAR and +966) and eight calm task status icons. Arabic formats numbers in Arabic-Indic digits while phone numbers stay left to right inside RTL.",
		secStats: "In context: RollingNumber inside StatTiles",
		secStatsSub: "Tabular digits that roll per column when live figures update, supporting both Latin and Arabic-Indic numerals.",
		secForm: "In context: CurrencyInput and PhoneInput in a customer form",
		secFormSub: "CurrencyInput defaults to SAR; PhoneInput defaults to +966 and keeps the number left to right in both directions.",
		secTasks: "In context: StatusIcon in a squad task list",
		secTasksSub: "All eight states paired with words and squadmates. Never colour alone.",
		secSpecs: "Component states and motion",
		secSpecsSub: "Digit reel anatomy, input states (default, focus, invalid, disabled) and the full StatusIcon matrix.",
		tiles: [
			["Today's revenue", fmt.sar(14820.5, "en"), "+12.4%", "positive", "vs yesterday"],
			["Open orders", fmt.num(128, "en"), "+9", "positive", "vs yesterday"],
			["Average order", fmt.sar(312, "en"), "-1.8%", "negative", "vs last week"],
		],
		formTitle: "Customer profile · Yousef Nasser",
		formSub: "Billing credit limit and delivery contact.",
		creditLabel: "Credit limit",
		creditDesc: "Formatted in SAR with locale digits.",
		creditVal: "1,250.50",
		phoneLabel: "Mobile number",
		phoneDesc: "Saudi Arabia (+966) default; stays left to right in Arabic.",
		phoneVal: "55 412 8890",
		saveBtn: "Save customer",
		cancelBtn: "Cancel",
		tasksTitle: "Squad tasks",
		tasksSub: "Active store operations across the squad.",
		statuses: {
			backlog: "Backlog",
			todo: "To do",
			"in-progress": "In progress",
			"in-review": "In review",
			ready: "Ready",
			done: "Done",
			canceled: "Canceled",
			blocked: "Blocked",
		},
		tasks: [
			["in-progress", "Reconcile November Mada payouts", "TS-108", "zurich"],
			["in-review", "Verify stoneware damage photos for #1043", "TS-107", "kyoto"],
			["ready", "Publish weekend 10% homeware discount", "TS-106", "rio"],
			["blocked", "Approve supplier transfer #INV-882", "TS-105", "petra"],
			["done", "Dispatch Riyadh morning batch (18 orders)", "TS-104", "pisa"],
			["todo", "Count olive wood board stock in Jeddah", "TS-103", "giza"],
			["backlog", "Draft Q1 seasonal restock forecast", "TS-102", "giza"],
			["canceled", "Retry expired carrier webhook #991", "TS-101", "pisa"],
		],
		specReel: "RollingNumber · before and after",
		specInputs: "CurrencyInput & PhoneInput · states",
		specIcons: "StatusIcon · all 8 states (14 px & 16 px)",
		reelBefore: "Before",
		reelAfter: "After",
		stFocused: "Focused",
		stInvalid: "Invalid",
		stDisabled: "Disabled",
		errCurrency: "Amount must be greater than SAR 0.00.",
		errPhone: "Enter a 9-digit Saudi mobile number.",
		apiPhone: '<code>PhoneInput</code> uses a fixed <code>+966</code> prefix with <code>defaultCountry="SA"</code>; no country picker in v0.6.',
		motionRoll: "Each changed digit slides vertically through a clipped <code>1em</code> reel over <code>--ts-duration-enter</code> (240 ms) with <code>--ts-ease-enter</code>. Reduced motion crossfades in place.",
		motionIcons: "StatusIcon swaps use the D36 icon swap (scale 0.5 to 1 + fade over <code>--ts-duration-basic</code>) when a task changes state.",
	},
	ar: {
		eyebrow: "v0.6-ai-chat · المهمة ٠٠٥",
		title: "الرقم المتدحرج، حقل العملة، حقل الهاتف، وأيقونة الحالة",
		lead: "أرقام متوافقة مع اللغة، إعدادات افتراضية للسعودية (ر.س. و+966)، وثماني أيقونات حالة هادئة. تستخدم العربية الأرقام العربية الهندية مع بقاء رقم الهاتف من اليسار لليمين.",
		secStats: "في السياق: الرقم المتدحرج داخل بطاقات الإحصاء",
		secStatsSub: "أرقام مجدولة تتدحرج لكل خانة عند تحديث القيم الحية، وتدعم الأرقام اللاتينية والعربية الهندية.",
		secForm: "في السياق: حقل العملة وحقل الهاتف في نموذج عميل",
		secFormSub: "حقل العملة يبدأ بالريال السعودي والأرقام العربية الهندية، وحقل الهاتف يبدأ بـ +966 ويبقى من اليسار لليمين داخل العربية.",
		secTasks: "في السياق: أيقونة الحالة في قائمة مهام الفريق",
		secTasksSub: "جميع الحالات الثماني مقترنة بكلمة واسم عضو الفريق. لا يُعتمد على اللون وحده.",
		secSpecs: "حالات المكوّنات والحركة",
		secSpecsSub: "تشريح عجلة الأرقام، حالات الحقول (افتراضي، تركيز، خطأ، معطّل)، ومصفوفة أيقونات الحالة.",
		tiles: [
			["إيرادات اليوم", fmt.sar(14820.5, "ar"), "+١٢٫٤٪", "positive", "مقارنة بالأمس"],
			["الطلبات المفتوحة", fmt.num(128, "ar"), "+٩", "positive", "مقارنة بالأمس"],
			["متوسط الطلب", fmt.sar(312, "ar"), "-١٫٨٪", "negative", "مقارنة بالأسبوع الماضي"],
		],
		formTitle: "ملف العميل · يوسف ناصر",
		formSub: "حد الائتمان ورقم التواصل للتوصيل.",
		creditLabel: "حد الائتمان",
		creditDesc: "منسّق بالريال السعودي وبأرقام عربية هندية.",
		creditVal: "١٬٢٥٠٫٥٠",
		phoneLabel: "رقم الجوال",
		phoneDesc: "المقدمة الافتراضية +966 ويبقى الرقم من اليسار لليمين.",
		phoneVal: "55 412 8890",
		saveBtn: "حفظ العميل",
		cancelBtn: "إلغاء",
		tasksTitle: "مهام الفريق",
		tasksSub: "العمليات الجارية عبر أعضاء الفريق.",
		statuses: {
			backlog: "في الانتظار",
			todo: "مطلوب",
			"in-progress": "قيد التنفيذ",
			"in-review": "قيد المراجعة",
			ready: "جاهز",
			done: "مكتمل",
			canceled: "ملغى",
			blocked: "متوقف",
		},
		tasks: [
			["in-progress", "مطابقة تسويات مدى لشهر نوفمبر", "TS-108", "zurich"],
			["in-review", "التحقق من صور تلف الأكواب للطلب #١٠٤٣", "TS-107", "kyoto"],
			["ready", "نشر خصم ١٠٪ على مستلزمات المنزل لنهاية الأسبوع", "TS-106", "rio"],
			["blocked", "اعتماد تحويل المورّد #INV-882", "TS-105", "petra"],
			["done", "شحن دفعة صباح الرياض (١٨ طلبًا)", "TS-104", "pisa"],
			["todo", "جرد ألواح خشب الزيتون في مستودع جدة", "TS-103", "giza"],
			["backlog", "إعداد توقعات مخزون الربع الأول", "TS-102", "giza"],
			["canceled", "إعادة إرسال ويبهوك الشحن المنتهي #991", "TS-101", "pisa"],
		],
		specReel: "الرقم المتدحرج · قبل وبعد",
		specInputs: "حقل العملة والهاتف · الحالات",
		specIcons: "أيقونة الحالة · الحالات الثماني (14px و16px)",
		reelBefore: "قبل",
		reelAfter: "بعد",
		stFocused: "تركيز",
		stInvalid: "غير صالح",
		stDisabled: "معطّل",
		errCurrency: "يجب أن يكون المبلغ أكبر من ٠٫٠٠ ر.س.",
		errPhone: "أدخل رقم جوال سعودي مكوّن من ٩ أرقام.",
		apiPhone: 'يستخدم <code>PhoneInput</code> بادئة <code>+966</code> ثابتة مع <code>defaultCountry="SA"</code>، دون منتقي دول في v0.6.',
		motionRoll: "كل خانة متغيرة تنزلق عموديًا داخل نافذة <code>1em</code> خلال <code>--ts-duration-enter</code> (240ms) بـ <code>--ts-ease-enter</code>. وتتحول إلى تلاشي عند تقليل الحركة.",
		motionIcons: "تغيّر حالة المهمة يستخدم وصفة تبديل الرمز في D36 خلال <code>--ts-duration-basic</code> (150ms).",
	},
};

function statusSvg(state, size = 16) {
	const paths = {
		backlog:
			'<circle cx="8" cy="8" r="5.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-dasharray="2.2 2.2"/>',
		todo: '<circle cx="8" cy="8" r="5.5" fill="none" stroke="currentColor" stroke-width="1.5"/>',
		"in-progress":
			'<circle cx="8" cy="8" r="5.5" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M8 2.5A5.5 5.5 0 0 1 13.5 8H8Z" fill="currentColor"/>',
		"in-review":
			'<circle cx="8" cy="8" r="5.5" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="8" cy="8" r="2.4" fill="currentColor"/>',
		ready:
			'<circle cx="8" cy="8" r="5.5" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="m5.6 8.2 1.6 1.6 3.2-3.4" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>',
		done: '<circle cx="8" cy="8" r="6.2" fill="currentColor"/><path d="m5.4 8.2 1.8 1.8 3.5-3.8" fill="none" stroke="var(--ts-text-inverse)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>',
		canceled:
			'<circle cx="8" cy="8" r="5.5" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="m6 6 4 4m0-4-4 4" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>',
		blocked:
			'<circle cx="8" cy="8" r="5.5" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M5.2 8h5.6" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>',
	};
	return `<svg class="ts-status-icon ts-status-icon--${state}" data-slot="status-icon" data-status="${state}" width="${size}" height="${size}" viewBox="0 0 16 16" aria-hidden="true">${paths[state]}</svg>`;
}

function currencyInput(l, { value, state = "", id = "" } = {}) {
	const cur = l === "ar" ? "ر.س." : "SAR";
	const disabled = state === "disabled";
	const invalid = state === "invalid";
	return `<div class="ts-currency-input${state ? ` is-${state}` : ""}" data-slot="currency-input">
	<span class="ts-currency-input__unit">${cur}</span>
	<input type="text" inputmode="decimal" class="ts-currency-input__control" ${id ? `id="${id}"` : ""} value="${value}" ${disabled ? "disabled" : ""} ${invalid ? 'aria-invalid="true"' : ""} aria-label="${copy[l].creditLabel}"/>
</div>`;
}

function phoneInput(l, { value, state = "", id = "" } = {}) {
	const disabled = state === "disabled";
	const invalid = state === "invalid";
	return `<div class="ts-phone-input${state ? ` is-${state}` : ""}" data-slot="phone-input" dir="ltr">
	<span class="ts-phone-input__code"><span class="ts-phone-input__iso">SA</span><span>+966</span></span>
	<input type="tel" class="ts-phone-input__control" ${id ? `id="${id}"` : ""} value="${value}" ${disabled ? "disabled" : ""} ${invalid ? 'aria-invalid="true"' : ""} aria-label="${copy[l].phoneLabel}"/>
</div>`;
}

const css = `
.ni-grid-2{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.25fr);gap:var(--ts-space-4);align-items:start}

/* RollingNumber */
.ts-rolling-number{display:inline-flex;align-items:baseline;font-variant-numeric:tabular-nums}
.ni-reel-pair{display:flex;align-items:center;justify-content:space-between;gap:var(--ts-space-3);padding:var(--ts-space-4);border-radius:var(--ts-radius-lg);background:var(--ts-surface);border:1px solid var(--ts-border-subtle)}
.ni-reel-step{display:grid;gap:var(--ts-space-1);justify-items:start}
.ni-reel-num{display:inline-flex;align-items:baseline;color:var(--ts-text-emphasis);font-size:var(--ts-heading-xl-font-size);line-height:1.15;font-weight:600;font-variant-numeric:tabular-nums}
.ni-reel-changed{display:inline-block;border-radius:var(--ts-radius-xs);background:var(--ts-primary-soft);color:var(--ts-text-emphasis);padding-inline:var(--ts-space-0-5)}
.ni-reel-arrow{color:var(--ts-text-tertiary);font-size:var(--ts-text-md-font-size);line-height:1}

/* CurrencyInput */
.ts-currency-input{display:flex;align-items:center;gap:var(--ts-space-2);min-inline-size:0;block-size:var(--ts-control-lg);padding-inline:var(--ts-space-3);border:1px solid transparent;border-radius:var(--ts-radius-md);background:var(--ts-input-bg);transition:border-color var(--ts-duration-basic) var(--ts-ease-basic)}
.ts-currency-input__unit{color:var(--ts-text-secondary);font-size:var(--ts-text-xs-font-size);font-weight:600;flex:0 0 auto;white-space:nowrap}
.ts-currency-input__control{flex:1 1 auto;min-inline-size:0;border:0;background:transparent;color:var(--ts-text-emphasis);font-family:var(--ts-input-text-font-family);font-size:var(--ts-input-text-font-size);font-weight:500;font-variant-numeric:tabular-nums;outline:none;text-align:start}
.ts-currency-input.is-focused,.ts-currency-input:focus-within{border-color:var(--ts-input-border-focus);outline:2px solid var(--ts-ring);outline-offset:2px}
.ts-currency-input.is-invalid{border-color:var(--ts-input-border-invalid)}
.ts-currency-input.is-disabled{background:var(--ts-alpha-05);color:var(--ts-text-disabled);cursor:not-allowed}
.ts-currency-input.is-disabled .ts-currency-input__unit,.ts-currency-input.is-disabled .ts-currency-input__control{color:var(--ts-text-disabled);cursor:not-allowed}

/* PhoneInput (always dir="ltr" on root so +966 stays on the left in Arabic) */
.ts-phone-input{display:flex;align-items:center;gap:var(--ts-space-2);min-inline-size:0;block-size:var(--ts-control-lg);padding-inline:var(--ts-space-2) var(--ts-space-3);border:1px solid transparent;border-radius:var(--ts-radius-md);background:var(--ts-input-bg);transition:border-color var(--ts-duration-basic) var(--ts-ease-basic)}
.ts-phone-input__code{display:inline-flex;align-items:center;gap:var(--ts-space-1);padding:var(--ts-space-0-5) var(--ts-space-2);border-radius:var(--ts-radius-xs);background:var(--ts-surface);color:var(--ts-text-emphasis);font-size:var(--ts-text-xs-font-size);font-weight:600;font-variant-numeric:tabular-nums;flex:0 0 auto;border:1px solid var(--ts-border-subtle)}
.ts-phone-input__iso{color:var(--ts-text-tertiary);font-weight:500}
.ts-phone-input__control{flex:1 1 auto;min-inline-size:0;border:0;background:transparent;color:var(--ts-text-emphasis);font-family:var(--ts-input-text-font-family);font-size:var(--ts-input-text-font-size);font-weight:500;font-variant-numeric:tabular-nums;outline:none;text-align:start}
.ts-phone-input.is-focused,.ts-phone-input:focus-within{border-color:var(--ts-input-border-focus);outline:2px solid var(--ts-ring);outline-offset:2px}
.ts-phone-input.is-invalid{border-color:var(--ts-input-border-invalid)}
.ts-phone-input.is-disabled{background:var(--ts-alpha-05);cursor:not-allowed}
.ts-phone-input.is-disabled .ts-phone-input__code,.ts-phone-input.is-disabled .ts-phone-input__control{color:var(--ts-text-disabled);cursor:not-allowed}

.ni-form{display:grid;gap:var(--ts-space-4)}
.ni-form-field{display:grid;gap:var(--ts-space-1-5)}
.ni-form-field label{color:var(--ts-text-emphasis);font-size:var(--ts-field-label-font-size);font-weight:500}
.ni-form-field .ni-desc{margin:0;color:var(--ts-text-secondary);font-size:var(--ts-text-xs-font-size)}
.ni-err{margin:0;color:var(--ts-danger-text);font-size:var(--ts-text-xs-font-size)}
[data-theme="dark"] .ni-err{color:var(--ts-red-300)}
.ni-form-actions{display:flex;flex-wrap:wrap;gap:var(--ts-space-2);padding-block-start:var(--ts-space-1)}

/* StatusIcon */
.ts-status-icon{flex:0 0 auto;display:inline-block}
.ts-status-icon--backlog{color:var(--ts-text-tertiary)}
.ts-status-icon--todo{color:var(--ts-text-secondary)}
.ts-status-icon--in-progress{color:var(--ts-warning-solid)}
.ts-status-icon--in-review{color:var(--ts-discovery-solid)}
.ts-status-icon--ready{color:var(--ts-info-solid)}
.ts-status-icon--done{color:var(--ts-success-solid)}
.ts-status-icon--canceled{color:var(--ts-text-tertiary)}
.ts-status-icon--blocked{color:var(--ts-danger-solid)}

.ni-tasks{margin:0;padding:0;list-style:none;display:grid}
.ni-tasks li{display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:var(--ts-space-3);padding:var(--ts-space-2-5) var(--ts-space-5);border-block-end:1px solid var(--ts-border-subtle)}
.ni-tasks li:last-child{border-block-end:0}
.ni-task-main{min-inline-size:0;display:grid;gap:var(--ts-space-0-5)}
.ni-task-title{color:var(--ts-text-emphasis);font-size:var(--ts-text-sm-font-size);font-weight:500;overflow-wrap:anywhere}
.ni-task-meta{display:flex;flex-wrap:wrap;align-items:center;gap:var(--ts-space-2);color:var(--ts-text-secondary);font-size:var(--ts-text-xs-font-size)}
.ni-task-id{font-family:var(--ts-font-mono);color:var(--ts-text-tertiary)}
.ni-task-agent{display:inline-flex;align-items:center;gap:var(--ts-space-1-5);color:var(--ts-text-secondary);font-size:var(--ts-text-xs-font-size);white-space:nowrap}

.ni-icon-matrix{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--ts-space-2)}
.ni-icon-row{display:flex;align-items:center;justify-content:space-between;gap:var(--ts-space-2);padding:var(--ts-space-2) var(--ts-space-2-5);border-radius:var(--ts-radius-md);background:var(--ts-surface);border:1px solid var(--ts-border-subtle);font-size:var(--ts-text-xs-font-size);color:var(--ts-text-emphasis)}
.ni-icon-pair{display:inline-flex;align-items:center;gap:var(--ts-space-1-5)}
.ni-state-label{color:var(--ts-text-tertiary);font-size:var(--ts-text-xs-font-size);font-weight:500}

@media (max-width:56rem){
	.ni-grid-2{grid-template-columns:minmax(0,1fr)}
}
@media (max-width:44rem){
	.ni-tasks li{padding-inline:var(--ts-space-4);grid-template-columns:auto minmax(0,1fr)}
	.ni-task-agent{grid-column:2;justify-self:start}
}
`;

function body(l) {
	const c = copy[l];
	const allStates = ["backlog", "todo", "in-progress", "in-review", "ready", "done", "canceled", "blocked"];
	const prevDigit = l === "ar" ? "٧" : "7";
	const curDigit = l === "ar" ? "٨" : "8";
	const prefixDigits = l === "ar" ? "١٢" : "12";

	return `<main class="board">
	<p class="eyebrow">${c.eyebrow}</p>
	<h1>${c.title}</h1>
	<p class="lead">${c.lead}</p>

	<div class="section-head"><h2>${c.secStats}</h2><p>${c.secStatsSub}</p></div>
	<div class="ts-stat-grid" style="--ts-stat-grid-columns:3">
		${c.tiles
			.map(
				([label, value, delta, tone, foot]) => `<article class="ts-stat-tile" data-slot="stat-tile">
			<div class="ts-stat-tile__label-row"><span>${label}</span></div>
			<div class="ts-stat-tile__main"><div class="ts-stat-tile__measure"><span class="ts-stat-tile__value ts-rolling-number" data-slot="rolling-number">${value}</span></div></div>
			<div class="ts-stat-tile__footer"><span class="ts-stat-tile__delta ts-stat-tile__delta--${tone}">${delta}</span><span class="ts-stat-tile__foot">${foot}</span></div>
		</article>`,
			)
			.join("")}
	</div>

	<div class="section-head"><h2>${c.secForm}</h2><p>${c.secFormSub}</p></div>
	<div class="ni-grid-2">
		<section data-slot="card" class="ts-card">
			<header class="ts-card__header"><div class="ts-card__heading"><h3 class="ts-card__title">${c.formTitle}</h3><p class="ts-card__subtitle">${c.formSub}</p></div></header>
			<div class="ts-card__body">
				<form class="ni-form" onsubmit="return false">
					<div class="ni-form-field">
						<label for="cur-main">${c.creditLabel}</label>
						${currencyInput(l, { value: c.creditVal, id: "cur-main" })}
						<p class="ni-desc">${c.creditDesc}</p>
					</div>
					<div class="ni-form-field">
						<label for="ph-main">${c.phoneLabel}</label>
						${phoneInput(l, { value: c.phoneVal, id: "ph-main" })}
						<p class="ni-desc">${c.phoneDesc}</p>
					</div>
					<div class="ni-form-actions">
						<button type="button" class="ts-button ts-button--solid ts-button--md" data-slot="button">${c.saveBtn}</button>
						<button type="button" class="ts-button ts-button--soft ts-button--md" data-slot="button">${c.cancelBtn}</button>
					</div>
				</form>
			</div>
		</section>

		<section data-slot="card" class="ts-card ts-card--flush">
			<header class="ts-card__header"><div class="ts-card__heading"><div class="ts-card__title-row"><h3 class="ts-card__title">${c.tasksTitle}</h3><span class="ts-card__count">${fmt.num(8, l)}</span></div><p class="ts-card__subtitle">${c.tasksSub}</p></div></header>
			<div class="ts-card__body">
				<ul class="ni-tasks">
					${c.tasks
						.map(
							([st, title, id, agent]) => `<li>
						${statusSvg(st, 16)}
						<div class="ni-task-main">
							<span class="ni-task-title">${title}</span>
							<span class="ni-task-meta"><span class="ni-task-id" dir="ltr">${id}</span><span>·</span><span>${c.statuses[st]}</span></span>
						</div>
						<span class="ni-task-agent">${mate(agent, 22, st === "done" ? "done" : st === "blocked" ? "blocked" : "idle")}${mateName(agent, l)}</span>
					</li>`,
						)
						.join("")}
				</ul>
			</div>
		</section>
	</div>

	<div class="section-head"><h2>${c.secSpecs}</h2><p>${c.secSpecsSub}</p></div>
	<div class="spec-grid">
		<article class="spec-cell">
			<h3>${c.specReel}</h3>
			<div class="ni-reel-pair">
				<div class="ni-reel-step">
					<span class="ni-state-label">${c.reelBefore}</span>
					<span class="ni-reel-num" dir="ltr">${prefixDigits}${prevDigit}</span>
				</div>
				<span class="ni-reel-arrow" aria-hidden="true">${l === "ar" ? "←" : "→"}</span>
				<div class="ni-reel-step">
					<span class="ni-state-label">${c.reelAfter}</span>
					<span class="ni-reel-num" dir="ltr"><span>${prefixDigits}</span><span class="ni-reel-changed">${curDigit}</span></span>
				</div>
			</div>
			${motionCaption(l === "ar" ? "أرقام متدحرجة" : "Rolling digits", c.motionRoll)}
		</article>
		<article class="spec-cell">
			<h3>${c.specInputs}</h3>
			<div class="stack">
				<span class="ni-state-label">${c.stFocused}</span>
				${currencyInput(l, { value: c.creditVal, state: "focused" })}
				<span class="ni-state-label">${c.stInvalid}</span>
				${phoneInput(l, { value: "55 412", state: "invalid" })}
				<p class="ni-err">${c.errPhone}</p>
				<span class="ni-state-label">${c.stDisabled}</span>
				${currencyInput(l, { value: c.creditVal, state: "disabled" })}
			</div>
			${apiCaption(l, c.apiPhone)}
		</article>
		<article class="spec-cell">
			<h3>${c.specIcons}</h3>
			<div class="ni-icon-matrix">
				${allStates
					.map(
						(st) => `<div class="ni-icon-row">
					<span class="ni-icon-pair">${statusSvg(st, 14)}${statusSvg(st, 16)}</span>
					<span>${c.statuses[st]}</span>
				</div>`,
					)
					.join("")}
			</div>
			${motionCaption(l === "ar" ? "تبديل الحالة" : "State change", c.motionIcons)}
		</article>
	</div>
</main>`;
}

const out = (name) => new URL(name, import.meta.url);
for (const [l, theme] of [["en", "light"], ["en", "dark"], ["ar", "light"]]) {
	writeFileSync(
		out(`numbers-and-inputs-${l}-${theme}.html`),
		page({ title: `Numbers and inputs comp (${l}, ${theme})`, locale: l, theme, css, body: body(l) }),
	);
}
