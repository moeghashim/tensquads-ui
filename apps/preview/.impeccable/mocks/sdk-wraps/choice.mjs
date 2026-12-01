// Choice controls comp (v0.6-sdk-wraps 001 / 002): Checkbox, Radio, Select, Combobox, Autocomplete, Slider, Rating.
// Run: node apps/preview/.impeccable/mocks/sdk-wraps/choice.mjs
import { bdi, fmt, icons, mateName, motionNote, writeBatch } from "./parts.mjs";

const copy = {
	en: {
		eyebrow: "v0.6-sdk-wraps · Batch 1 (task 002)",
		title: "Choice controls",
		lead: "Checkbox, Radio, Select, Combobox, Autocomplete, Slider and Rating. Built on UI SDK behaviors and Agent-UI tokens so they sit on the same baseline as Input, Field, Switch and Menu.",
		states: {
			default: "Default",
			focus: "Hover / focus",
			checked: "Selected / checked",
			open: "Open",
			disabled: "Disabled",
			invalid: "Invalid",
		},
		checkbox: {
			title: "Checkbox",
			meta: "Single, indeterminate, group, invalid, disabled",
			unchecked: "Notify customer by SMS",
			focused: "Include VAT invoice PDF",
			checked: "Auto-assign to Pisa",
			indeterminate: "Order statuses (2 of 4)",
			disabled: "Archive closed orders",
			disabledChecked: "Audit log required",
			invalid: "Accept refund policy",
			err: "Confirm the refund policy before continuing.",
			motion: "Drawn checkmark via stroke-dashoffset (<code>--ts-duration-basic</code>, <code>--ts-ease-enter</code>); box press scale <code>0.97</code> (<code>--ts-duration-press</code>). Reduced motion fades.",
		},
		radio: {
			title: "Radio",
			meta: "Single choice group, focus ring, disabled, invalid",
			legend: "Fulfillment channel",
			opts: ["Same-day Riyadh courier", "Standard national carrier", "Store pickup"],
			disabledOpt: "International express (unavailable)",
			err: "Select a fulfillment channel.",
			motion: "Inner dot pops from scale <code>0.5</code> to <code>1</code> with <code>--ts-duration-basic</code> and <code>--ts-ease-pop</code>. Reduced motion fades.",
		},
		select: {
			title: "Select",
			meta: "Matches Input height and soft fill; popup matches Menu",
			label: "Assigned squadmate",
			placeholder: "Choose squadmate",
			selected: "Pisa · Orders",
			opts: [
				{ name: "Petra · Squad lead", selected: false },
				{ name: "Pisa · Orders", selected: true },
				{ name: "Kyoto · Support", selected: false, hi: true },
				{ name: "Zurich · Finance", selected: false },
				{ name: "Giza · Inventory", selected: false, disabled: true },
			],
			err: "Assign a squadmate to this queue.",
			motion: "Popup enters and exits via <code>data-starting-style</code> / <code>data-ending-style</code> (<code>--ts-duration-enter</code> / <code>--ts-duration-exit</code>, scale <code>0.96</code>).",
		},
		combobox: {
			title: "Combobox",
			meta: "Filterable single or multi-select with search input and empty state",
			label: "Destination city",
			query: "Riy",
			opts: [
				{ name: "Riyadh", meta: "Central · 42 orders", selected: true },
				{ name: "Riyadh North Hub", meta: "Warehouse · 18 orders", hi: true },
			],
			emptyQuery: "Abha",
			emptyText: "No cities match “Abha”.",
			err: "Select a supported shipping city.",
			motion: "Same enter/exit overlay recipe as Select; filtered rows update without layout jump.",
		},
		autocomplete: {
			title: "Autocomplete",
			meta: "Free-text input with inline typeahead suggestions",
			label: "Product SKU or title",
			value: "Linen",
			opts: [
				{ sku: "SKU-104", name: "Linen throw, sand", hi: true },
				{ sku: "SKU-108", name: "Linen cushion cover, oat" },
				{ sku: "SKU-112", name: "Linen table runner, stone" },
			],
			placeholder: "Search SKU or product name",
			motion: "Suggestion list enters with <code>--ts-duration-enter</code> and <code>--ts-ease-enter</code>; exits with <code>--ts-duration-exit</code>.",
		},
		slider: {
			title: "Slider",
			meta: "Single value and two-thumb range; fills from inline-start",
			singleLabel: "Auto-approve threshold",
			rangeLabel: "Order total range",
			disabledLabel: "Locked daily cap",
			motion: "Thumb press scales to <code>0.97</code> (<code>--ts-duration-press</code>); keyboard step animates track fill with <code>--ts-duration-basic</code> <code>--ts-ease-move</code>.",
		},
		rating: {
			title: "Rating",
			meta: "Interactive 5-step rating and read-only summary; neutral stars (no yellow)",
			label: "Delivery experience",
			focusedLabel: "Support response (focus on 4)",
			readonlyLabel: "Customer average",
			disabledLabel: "Locked review",
			outOf: (v) => `${v} of 5`,
			motion: "Star press scales <code>0.97</code> then pops to <code>1</code> with <code>--ts-ease-pop</code> (<code>--ts-duration-press</code>).",
		},
		demo: {
			title: "In context: Order filter form",
			meta: "Store workspace · Store operations",
			heading: "Filter orders",
			sub: "Narrow the queue before exporting or assigning to a squadmate.",
			statusLabel: "Order status",
			statuses: ["Paid", "Processing", "Pending", "Refunded"],
			fulfillmentLabel: "Fulfillment",
			fulfillmentOpts: ["All orders", "Same-day courier", "Store pickup"],
			squadLabel: "Squadmate",
			cityLabel: "City",
			cityVal: "Riyadh",
			skuLabel: "Contains product",
			skuVal: "Linen throw, sand",
			totalLabel: "Order total",
			ratingLabel: "Minimum rating",
			reset: "Reset",
			apply: "Apply filters",
		},
	},
	ar: {
		eyebrow: "v0.6-sdk-wraps · الدفعة ١ (المهمة ٠٠٢)",
		title: "عناصر الاختيار",
		lead: "Checkbox وRadio وSelect وCombobox وAutocomplete وSlider وRating. مبنية على سلوكيات UI SDK ورموز Agent-UI لتقف على خط الأساس نفسه مع Input وField وSwitch وMenu.",
		states: {
			default: "افتراضي",
			focus: "تمرير / تركيز",
			checked: "محدد",
			open: "مفتوح",
			disabled: "معطّل",
			invalid: "غير صالح",
		},
		checkbox: {
			title: "مربع الاختيار (Checkbox)",
			meta: "مفرد، غير محدد جزئيًا، مجموعة، غير صالح، معطّل",
			unchecked: "إشعار العميل برسالة نصية",
			focused: "إرفاق فاتورة الضريبة بصيغة PDF",
			checked: "إسناد تلقائي إلى بيزا",
			indeterminate: "حالات الطلبات (٢ من ٤)",
			disabled: "أرشفة الطلبات المغلقة",
			disabledChecked: "سجل التدقيق مطلوب",
			invalid: "الموافقة على سياسة الاسترداد",
			err: "أكّد سياسة الاسترداد قبل المتابعة.",
			motion: "رسم علامة الصح عبر <code>stroke-dashoffset</code> ‏(<code>--ts-duration-basic</code>، <code>--ts-ease-enter</code>)؛ وضغط المربع <code>0.97</code> ‏(<code>--ts-duration-press</code>). وتقليل الحركة يبدّلها بتلاشي.",
		},
		radio: {
			title: "زر الاختيار (Radio)",
			meta: "اختيار واحد من مجموعة، حلقة التركيز، معطّل، غير صالح",
			legend: "قناة التنفيذ",
			opts: ["توصيل الرياض في اليوم نفسه", "شحن وطني قياسي", "استلام من المتجر"],
			disabledOpt: "شحن دولي سريع (غير متاح)",
			err: "اختر قناة تنفيذ.",
			motion: "تظهر النقطة الداخلية بتكبير <code>0.5</code> إلى <code>1</code> عبر <code>--ts-duration-basic</code> و<code>--ts-ease-pop</code>.",
		},
		select: {
			title: "القائمة المنسدلة (Select)",
			meta: "تطابق ارتفاع Input وتعبئته الناعمة؛ والقائمة تطابق Menu",
			label: "عضو الفريق المكلّف",
			placeholder: "اختر عضو فريق",
			selected: "بيزا · الطلبات",
			opts: [
				{ name: "بترا · قائدة الفريق", selected: false },
				{ name: "بيزا · الطلبات", selected: true },
				{ name: "كيوتو · الدعم", selected: false, hi: true },
				{ name: "زيورخ · المالية", selected: false },
				{ name: "الجيزة · المخزون", selected: false, disabled: true },
			],
			err: "أسند عضو فريق لهذه القائمة.",
			motion: "دخول وخروج النافذة عبر <code>data-starting-style</code> و<code>data-ending-style</code> ‏(<code>--ts-duration-enter</code> / <code>--ts-duration-exit</code>، مقياس <code>0.96</code>).",
		},
		combobox: {
			title: "قائمة البحث والاختيار (Combobox)",
			meta: "اختيار مع بحث مباشر وحالة فراغ",
			label: "مدينة الشحن",
			query: "الريا",
			opts: [
				{ name: "الرياض", meta: "الوسطى · ٤٢ طلبًا", selected: true },
				{ name: "مركز شمال الرياض", meta: "مستودع · ١٨ طلبًا", hi: true },
			],
			emptyQuery: "أبها",
			emptyText: "لا توجد مدن مطابقة لـ «أبها».",
			err: "اختر مدينة شحن مدعومة.",
			motion: "وصفة الدخول والخروج نفسها في Select؛ وتتحدث الصفوف المصفّاة دون اهتزاز.",
		},
		autocomplete: {
			title: "الإكمال التلقائي (Autocomplete)",
			meta: "حقل نص حر مع اقتراحات فورية أثناء الكتابة",
			label: "رمز المنتج أو اسمه",
			value: "كتان",
			opts: [
				{ sku: "SKU-104", name: "غطاء كتان رملي", hi: true },
				{ sku: "SKU-108", name: "غطاء وسادة كتان شوفاني" },
				{ sku: "SKU-112", name: "مفرش طاولة كتان حجري" },
			],
			placeholder: "ابحث برمز المنتج أو اسمه",
			motion: "دخول قائمة الاقتراحات بـ <code>--ts-duration-enter</code> و<code>--ts-ease-enter</code> وخروجها بـ <code>--ts-duration-exit</code>.",
		},
		slider: {
			title: "شريط التمرير (Slider)",
			meta: "قيمة واحدة ونطاق بمقبضين؛ يمتلئ من بداية السطر",
			singleLabel: "حد الموافقة التلقائية",
			rangeLabel: "نطاق إجمالي الطلب",
			disabledLabel: "سقف يومي مقفل",
			motion: "ضغط المقبض يتقلص إلى <code>0.97</code> ‏(<code>--ts-duration-press</code>)؛ وخطوة لوحة المفاتيح تحرك الشريط بـ <code>--ts-duration-basic</code> <code>--ts-ease-move</code>.",
		},
		rating: {
			title: "التقييم (Rating)",
			meta: "تقييم تفاعلي من ٥ درجات وملخص للقراءة فقط؛ نجوم محايدة (دون لون أصفر)",
			label: "تجربة التوصيل",
			focusedLabel: "سرعة الدعم (التركيز على ٤)",
			readonlyLabel: "متوسط العملاء",
			disabledLabel: "تقييم مقفل",
			outOf: (v) => `${fmt.num(v, "ar")} من ٥`,
			motion: "ضغط النجمة يتقلص إلى <code>0.97</code> ثم يرتد بـ <code>--ts-ease-pop</code> ‏(<code>--ts-duration-press</code>).",
		},
		demo: {
			title: "في سياق حقيقي: نموذج تصفية الطلبات",
			meta: "مساحة عمل المتجر · عمليات المتجر",
			heading: "تصفية الطلبات",
			sub: "ضيّق القائمة قبل التصدير أو الإسناد إلى عضو فريق.",
			statusLabel: "حالة الطلب",
			statuses: ["مدفوع", "قيد التجهيز", "معلّق", "مسترد"],
			fulfillmentLabel: "التنفيذ",
			fulfillmentOpts: ["كل الطلبات", "توصيل اليوم نفسه", "استلام من المتجر"],
			squadLabel: "عضو الفريق",
			cityLabel: "المدينة",
			cityVal: "الرياض",
			skuLabel: "يحتوي على منتج",
			skuVal: "غطاء كتان رملي",
			totalLabel: "إجمالي الطلب",
			ratingLabel: "الحد الأدنى للتقييم",
			reset: "إعادة ضبط",
			apply: "تطبيق التصفية",
		},
	},
};

const css = `
/* Checkbox & Radio */
.ch-row{display:flex;align-items:center;gap:var(--ts-space-2-5);color:var(--ts-text);font-size:var(--ts-text-sm-font-size);line-height:var(--ts-text-sm-line-height);cursor:pointer}
.ch-row.is-disabled{color:var(--ts-text-disabled);cursor:not-allowed}
.ch-box{display:inline-grid;place-items:center;flex:none;inline-size:var(--ts-icon-md);block-size:var(--ts-icon-md);border:1.5px solid var(--ts-text-tertiary);border-radius:var(--ts-radius-xs);background:var(--ts-surface);color:var(--ts-text-inverse);transition:background-color var(--ts-duration-basic) var(--ts-ease-basic),border-color var(--ts-duration-basic) var(--ts-ease-basic)}
.ch-box svg{inline-size:var(--ts-icon-xs);block-size:var(--ts-icon-xs)}
.ch-box.is-checked,.ch-box.is-indet{background:var(--ts-primary-solid);border-color:var(--ts-primary-solid)}
.ch-box.is-invalid{border-color:var(--ts-input-border-invalid)}
.ch-box.is-disabled{opacity:0.45}
.ch-radio{display:inline-grid;place-items:center;flex:none;inline-size:var(--ts-icon-md);block-size:var(--ts-icon-md);border:1.5px solid var(--ts-text-tertiary);border-radius:var(--ts-radius-full);background:var(--ts-surface)}
.ch-radio.is-checked{border-color:var(--ts-primary-solid)}
.ch-radio.is-checked::after{content:"";inline-size:var(--ts-space-2);block-size:var(--ts-space-2);border-radius:var(--ts-radius-full);background:var(--ts-primary-solid)}
.ch-radio.is-invalid{border-color:var(--ts-input-border-invalid)}
.ch-radio.is-disabled{opacity:0.45}

/* Select, Combobox, Autocomplete triggers & popups */
.ch-trigger{box-sizing:border-box;display:flex;align-items:center;justify-content:space-between;gap:var(--ts-space-2);inline-size:100%;min-inline-size:0;block-size:var(--ts-control-sm);padding-inline:var(--ts-space-2-5);border:1px solid transparent;border-radius:var(--ts-radius-md);background:var(--ts-input-bg);color:var(--ts-text);font-family:var(--ts-input-text-font-family);font-size:var(--ts-input-text-font-size);line-height:var(--ts-input-text-line-height)}
.ch-trigger.is-open{border-color:var(--ts-input-border-focus)}
.ch-trigger.is-invalid{border-color:var(--ts-input-border-invalid)}
.ch-trigger.is-disabled{color:var(--ts-text-disabled);background:var(--ts-alpha-05);cursor:not-allowed}
.ch-trigger__ph{color:var(--ts-text-tertiary)}
.ch-trigger__val{min-inline-size:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ch-trigger__icon{display:inline-grid;place-items:center;flex:none;inline-size:var(--ts-icon-sm);block-size:var(--ts-icon-sm);color:var(--ts-text-secondary)}
.ch-trigger__icon svg{inline-size:100%;block-size:100%}
.ch-trigger.is-disabled .ch-trigger__icon{color:var(--ts-text-disabled)}
.ch-combo{display:flex;align-items:center;gap:var(--ts-space-1-5);inline-size:100%;min-inline-size:0;block-size:var(--ts-control-sm);padding-inline:var(--ts-space-2-5);border:1px solid transparent;border-radius:var(--ts-radius-md);background:var(--ts-input-bg);color:var(--ts-text);font-size:var(--ts-input-text-font-size)}
.ch-combo.is-open{border-color:var(--ts-input-border-focus)}
.ch-combo.is-invalid{border-color:var(--ts-input-border-invalid)}
.ch-combo.is-disabled{color:var(--ts-text-disabled);background:var(--ts-alpha-05)}
.ch-combo__text{flex:1;min-inline-size:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ch-combo__caret{display:inline-block;inline-size:1.5px;block-size:0.95em;background:var(--ts-text-emphasis);vertical-align:text-bottom;margin-inline-start:1px}
.ch-pop{box-sizing:border-box;inline-size:100%;padding:var(--ts-space-1-5);border:1px solid var(--ts-border-subtle);border-radius:var(--ts-radius-md);background:var(--ts-surface-elevated);box-shadow:var(--ts-shadow-overlay),var(--ts-shadow-hairline);display:grid;gap:var(--ts-space-0-5)}
.ch-opt{display:flex;align-items:center;justify-content:space-between;gap:var(--ts-space-2);min-block-size:var(--ts-control-sm);padding:var(--ts-space-1) var(--ts-space-2);border-radius:var(--ts-radius-xs);color:var(--ts-text-secondary);font-size:var(--ts-text-sm-font-size);line-height:var(--ts-text-sm-line-height)}
.ch-opt.is-hi{background:var(--ts-ghost-hover);color:var(--ts-text-emphasis)}
.ch-opt.is-sel{color:var(--ts-text-emphasis);font-weight:500}
.ch-opt.is-disabled{color:var(--ts-text-disabled)}
.ch-opt__meta{color:var(--ts-text-tertiary);font-size:var(--ts-text-xs-font-size)}
.ch-opt__check{inline-size:var(--ts-icon-xs);block-size:var(--ts-icon-xs);color:var(--ts-text-emphasis);flex:none}
.ch-opt__sku{font-family:var(--ts-font-mono);font-size:var(--ts-text-xs-font-size);color:var(--ts-text-tertiary);margin-inline-end:var(--ts-space-2)}
.ch-empty{padding:var(--ts-space-3) var(--ts-space-2);text-align:center;color:var(--ts-text-secondary);font-size:var(--ts-text-sm-font-size)}

/* Slider */
.ch-slider-head{display:flex;align-items:baseline;justify-content:space-between;gap:var(--ts-space-2);font-size:var(--ts-text-sm-font-size)}
.ch-slider-val{color:var(--ts-text-emphasis);font-weight:500;font-variant-numeric:tabular-nums}
.ch-track{position:relative;inline-size:100%;block-size:var(--ts-space-1-5);margin-block:var(--ts-space-2-5);border-radius:var(--ts-radius-full);background:var(--ts-alpha-12)}
.ch-fill{position:absolute;inset-block:0;inset-inline-start:var(--start,0%);inline-size:var(--size,60%);border-radius:var(--ts-radius-full);background:var(--ts-primary-solid)}
.ch-thumb{position:absolute;inset-block-start:50%;inset-inline-start:var(--pos,60%);transform:translate(-50%,-50%);inline-size:var(--ts-icon-md);block-size:var(--ts-icon-md);border-radius:var(--ts-radius-full);background:var(--ts-surface);border:2px solid var(--ts-primary-solid);box-shadow:var(--ts-shadow-100)}
[dir="rtl"] .ch-thumb{transform:translate(50%,-50%)}
.ch-slider.is-disabled .ch-fill{background:var(--ts-text-disabled)}
.ch-slider.is-disabled .ch-thumb{border-color:var(--ts-text-disabled);background:var(--ts-surface-secondary)}
.ch-slider-scale{display:flex;justify-content:space-between;color:var(--ts-text-tertiary);font-size:var(--ts-text-xs-font-size);font-variant-numeric:tabular-nums}

/* Rating */
.ch-rating{display:inline-flex;align-items:center;gap:var(--ts-space-1)}
.ch-star{display:inline-grid;place-items:center;inline-size:var(--ts-control-sm);block-size:var(--ts-control-sm);border-radius:var(--ts-radius-md);color:var(--ts-border-strong)}
.ch-star svg{inline-size:var(--ts-icon-md);block-size:var(--ts-icon-md)}
.ch-star.is-on{color:var(--ts-text-emphasis)}
.ch-star.is-hover{background:var(--ts-ghost-hover);color:var(--ts-text-emphasis)}
.ch-rating.is-disabled .ch-star{opacity:0.45}
.ch-rating-val{margin-inline-start:var(--ts-space-2);color:var(--ts-text-secondary);font-size:var(--ts-text-xs-font-size);font-variant-numeric:tabular-nums}
`;

function checkbox(label, { checked = false, indet = false, focus = false, disabled = false, invalid = false } = {}) {
	const cls = [
		"ch-box",
		checked && "is-checked",
		indet && "is-indet",
		focus && "is-focus-ring",
		disabled && "is-disabled",
		invalid && "is-invalid",
	]
		.filter(Boolean)
		.join(" ");
	const mark = checked ? icons.check : indet ? icons.minus : "";
	return `<label class="ch-row${disabled ? " is-disabled" : ""}"><span class="${cls}" aria-hidden="true">${mark}</span><span>${label}</span></label>`;
}

function radio(label, { checked = false, focus = false, disabled = false, invalid = false } = {}) {
	const cls = [
		"ch-radio",
		checked && "is-checked",
		focus && "is-focus-ring",
		disabled && "is-disabled",
		invalid && "is-invalid",
	]
		.filter(Boolean)
		.join(" ");
	return `<label class="ch-row${disabled ? " is-disabled" : ""}"><span class="${cls}" aria-hidden="true"></span><span>${label}</span></label>`;
}

function stars(count, { focusAt = 0, disabled = false } = {}) {
	return `<div class="ch-rating${disabled ? " is-disabled" : ""}">${Array.from({ length: 5 }, (_, i) => {
		const idx = i + 1;
		const on = idx <= count;
		const cls = ["ch-star", on && "is-on", focusAt === idx && "is-focus-ring is-hover"].filter(Boolean).join(" ");
		return `<span class="${cls}">${on ? icons.starFilled : icons.starOutline}</span>`;
	}).join("")}</div>`;
}

function body(l) {
	const c = copy[l];
	const st = c.states;

	return `<main class="board">
<p class="board__eyebrow">${c.eyebrow}</p>
<h1 class="board__title">${c.title}</h1>
<p class="board__lead">${c.lead}</p>

<section class="section">
  <div class="section__head"><h2 class="section__title">${c.checkbox.title}</h2><p class="section__meta">${c.checkbox.meta}</p></div>
  <div class="spec-grid">
    <div class="cell"><p class="cell__label">${st.default} · ${st.focus}</p><div class="stack">${checkbox(c.checkbox.unchecked)}${checkbox(c.checkbox.focused, { focus: true })}</div></div>
    <div class="cell"><p class="cell__label">${st.checked}</p><div class="stack">${checkbox(c.checkbox.checked, { checked: true })}${checkbox(c.checkbox.indeterminate, { indet: true })}</div></div>
    <div class="cell"><p class="cell__label">${st.invalid} · ${st.disabled}</p><div class="stack"><div>${checkbox(c.checkbox.invalid, { invalid: true })}<p class="err-msg">${c.checkbox.err}</p></div>${checkbox(c.checkbox.disabled, { disabled: true })}${checkbox(c.checkbox.disabledChecked, { checked: true, disabled: true })}</div></div>
  </div>
  ${motionNote(l, copy.en.checkbox.motion, copy.ar.checkbox.motion)}
</section>

<section class="section">
  <div class="section__head"><h2 class="section__title">${c.radio.title}</h2><p class="section__meta">${c.radio.meta}</p></div>
  <div class="spec-grid">
    <div class="cell"><p class="cell__label">${st.default} · ${st.checked}</p><div class="stack"><span class="field-lbl">${c.radio.legend}</span>${radio(c.radio.opts[0], { checked: true })}${radio(c.radio.opts[1])}${radio(c.radio.opts[2])}</div></div>
    <div class="cell"><p class="cell__label">${st.focus} · ${st.disabled}</p><div class="stack">${radio(c.radio.opts[0], { checked: true, focus: true })}${radio(c.radio.disabledOpt, { disabled: true })}</div></div>
    <div class="cell"><p class="cell__label">${st.invalid}</p><div class="stack">${radio(c.radio.opts[0], { invalid: true })}${radio(c.radio.opts[1], { invalid: true })}<p class="err-msg">${c.radio.err}</p></div></div>
  </div>
  ${motionNote(l, copy.en.radio.motion, copy.ar.radio.motion)}
</section>

<section class="section">
  <div class="section__head"><h2 class="section__title">${c.select.title}</h2><p class="section__meta">${c.select.meta}</p></div>
  <div class="spec-grid">
    <div class="cell"><p class="cell__label">${st.default} · ${st.focus}</p><div class="stack">
      <div class="field-stack"><span class="field-lbl">${c.select.label}</span><div class="ch-trigger"><span class="ch-trigger__ph">${c.select.placeholder}</span><span class="ch-trigger__icon">${icons.chevron}</span></div></div>
      <div class="field-stack"><span class="field-lbl">${c.select.label}</span><div class="ch-trigger is-open is-focus-ring"><span class="ch-trigger__val">${c.select.selected}</span><span class="ch-trigger__icon">${icons.chevron}</span></div></div>
    </div></div>
    <div class="cell"><p class="cell__label">${st.open}</p><div class="stack">
      <div class="ch-trigger is-open"><span class="ch-trigger__val">${c.select.selected}</span><span class="ch-trigger__icon">${icons.chevron}</span></div>
      <div class="ch-pop">${c.select.opts.map((o) => `<div class="ch-opt${o.selected ? " is-sel" : ""}${o.hi ? " is-hi" : ""}${o.disabled ? " is-disabled" : ""}"><span>${o.name}</span>${o.selected ? `<span class="ch-opt__check">${icons.check}</span>` : ""}</div>`).join("")}</div>
    </div></div>
    <div class="cell"><p class="cell__label">${st.invalid} · ${st.disabled}</p><div class="stack">
      <div class="field-stack"><span class="field-lbl">${c.select.label}</span><div class="ch-trigger is-invalid"><span class="ch-trigger__ph">${c.select.placeholder}</span><span class="ch-trigger__icon">${icons.chevron}</span></div><p class="err-msg">${c.select.err}</p></div>
      <div class="ch-trigger is-disabled"><span class="ch-trigger__val">${c.select.selected}</span><span class="ch-trigger__icon">${icons.chevron}</span></div>
    </div></div>
  </div>
  ${motionNote(l, copy.en.select.motion, copy.ar.select.motion)}
</section>

<section class="section">
  <div class="section__head"><h2 class="section__title">${c.combobox.title}</h2><p class="section__meta">${c.combobox.meta}</p></div>
  <div class="spec-grid">
    <div class="cell"><p class="cell__label">${st.open}</p><div class="stack">
      <div class="field-stack"><span class="field-lbl">${c.combobox.label}</span><div class="ch-combo is-open is-focus-ring"><span class="ch-trigger__icon">${icons.search}</span><span class="ch-combo__text">${c.combobox.query}<span class="ch-combo__caret"></span></span><span class="ch-trigger__icon">${icons.chevron}</span></div></div>
      <div class="ch-pop">${c.combobox.opts.map((o) => `<div class="ch-opt${o.selected ? " is-sel" : ""}${o.hi ? " is-hi" : ""}"><span>${o.name}</span><span class="ch-opt__meta">${o.meta}</span></div>`).join("")}</div>
    </div></div>
    <div class="cell"><p class="cell__label">${l === "ar" ? "لا توجد نتائج" : "No matches"}</p><div class="stack">
      <div class="field-stack"><span class="field-lbl">${c.combobox.label}</span><div class="ch-combo is-open"><span class="ch-trigger__icon">${icons.search}</span><span class="ch-combo__text">${c.combobox.emptyQuery}</span><span class="ch-trigger__icon">${icons.close}</span></div></div>
      <div class="ch-pop"><div class="ch-empty">${c.combobox.emptyText}</div></div>
    </div></div>
    <div class="cell"><p class="cell__label">${st.invalid} · ${st.disabled}</p><div class="stack">
      <div class="field-stack"><span class="field-lbl">${c.combobox.label}</span><div class="ch-combo is-invalid"><span class="ch-trigger__icon">${icons.search}</span><span class="ch-combo__text ch-trigger__ph">${c.combobox.label}</span><span class="ch-trigger__icon">${icons.chevron}</span></div><p class="err-msg">${c.combobox.err}</p></div>
      <div class="ch-combo is-disabled"><span class="ch-trigger__icon">${icons.search}</span><span class="ch-combo__text">${c.combobox.opts[0].name}</span><span class="ch-trigger__icon">${icons.chevron}</span></div>
    </div></div>
  </div>
  ${motionNote(l, copy.en.combobox.motion, copy.ar.combobox.motion)}
</section>

<section class="section">
  <div class="section__head"><h2 class="section__title">${c.autocomplete.title}</h2><p class="section__meta">${c.autocomplete.meta}</p></div>
  <div class="spec-grid spec-grid--2">
    <div class="cell"><p class="cell__label">${st.open} · ${st.focus}</p><div class="stack">
      <div class="field-stack"><span class="field-lbl">${c.autocomplete.label}</span><div class="ch-combo is-open is-focus-ring"><span class="ch-combo__text">${c.autocomplete.value}<span class="ch-combo__caret"></span></span><span class="ch-trigger__icon">${icons.close}</span></div></div>
      <div class="ch-pop">${c.autocomplete.opts.map((o) => `<div class="ch-opt${o.hi ? " is-hi" : ""}"><span><span class="ch-opt__sku">${bdi(o.sku)}</span>${o.name}</span></div>`).join("")}</div>
    </div></div>
    <div class="cell"><p class="cell__label">${st.default} · ${st.disabled}</p><div class="stack">
      <div class="field-stack"><span class="field-lbl">${c.autocomplete.label}</span><div class="ch-combo"><span class="ch-combo__text ch-trigger__ph">${c.autocomplete.placeholder}</span></div></div>
      <div class="ch-combo is-disabled"><span class="ch-combo__text">${c.autocomplete.opts[0].name}</span></div>
    </div></div>
  </div>
  ${motionNote(l, copy.en.autocomplete.motion, copy.ar.autocomplete.motion)}
</section>

<section class="section">
  <div class="section__head"><h2 class="section__title">${c.slider.title}</h2><p class="section__meta">${c.slider.meta}</p></div>
  <div class="spec-grid">
    <div class="cell"><p class="cell__label">${st.default} · ${st.focus}</p><div class="ch-slider">
      <div class="ch-slider-head"><span class="field-lbl">${c.slider.singleLabel}</span><span class="ch-slider-val">${fmt.sar(500, l)}</span></div>
      <div class="ch-track"><div class="ch-fill" style="--start:0%;--size:50%"></div><div class="ch-thumb is-focus-ring" style="--pos:50%"></div></div>
      <div class="ch-slider-scale"><span>${fmt.sar(0, l)}</span><span>${fmt.sar(1000, l)}</span></div>
    </div></div>
    <div class="cell"><p class="cell__label">${l === "ar" ? "نطاق بمقبضين" : "Two-thumb range"}</p><div class="ch-slider">
      <div class="ch-slider-head"><span class="field-lbl">${c.slider.rangeLabel}</span><span class="ch-slider-val">${fmt.sar(150, l)} – ${fmt.sar(850, l)}</span></div>
      <div class="ch-track"><div class="ch-fill" style="--start:15%;--size:70%"></div><div class="ch-thumb" style="--pos:15%"></div><div class="ch-thumb" style="--pos:85%"></div></div>
      <div class="ch-slider-scale"><span>${fmt.sar(0, l)}</span><span>${fmt.sar(1000, l)}</span></div>
    </div></div>
    <div class="cell"><p class="cell__label">${st.disabled}</p><div class="ch-slider is-disabled">
      <div class="ch-slider-head"><span class="field-lbl">${c.slider.disabledLabel}</span><span class="ch-slider-val">${fmt.sar(750, l)}</span></div>
      <div class="ch-track"><div class="ch-fill" style="--start:0%;--size:75%"></div><div class="ch-thumb" style="--pos:75%"></div></div>
      <div class="ch-slider-scale"><span>${fmt.sar(0, l)}</span><span>${fmt.sar(1000, l)}</span></div>
    </div></div>
  </div>
  ${motionNote(l, copy.en.slider.motion, copy.ar.slider.motion)}
</section>

<section class="section">
  <div class="section__head"><h2 class="section__title">${c.rating.title}</h2><p class="section__meta">${c.rating.meta}</p></div>
  <div class="spec-grid">
    <div class="cell"><p class="cell__label">${st.checked}</p><div class="field-stack"><span class="field-lbl">${c.rating.label}</span><div class="row">${stars(4)}<span class="ch-rating-val">${c.rating.outOf(4)}</span></div></div></div>
    <div class="cell"><p class="cell__label">${st.focus}</p><div class="field-stack"><span class="field-lbl">${c.rating.focusedLabel}</span><div class="row">${stars(4, { focusAt: 4 })}<span class="ch-rating-val">${c.rating.outOf(4)}</span></div></div></div>
    <div class="cell"><p class="cell__label">${st.disabled}</p><div class="field-stack"><span class="field-lbl">${c.rating.disabledLabel}</span><div class="row">${stars(3, { disabled: true })}<span class="ch-rating-val">${c.rating.outOf(3)}</span></div></div></div>
  </div>
  ${motionNote(l, copy.en.rating.motion, copy.ar.rating.motion)}
</section>

<section class="section">
  <div class="section__head"><h2 class="section__title">${c.demo.title}</h2><p class="section__meta">${c.demo.meta}</p></div>
  <div class="demo-shell">
    <div class="demo-head"><div><h3>${c.demo.heading}</h3><p>${c.demo.sub}</p></div><span data-slot="badge" class="ts-badge ts-badge--default">${mateName("pisa", l)}</span></div>
    <div class="demo-grid">
      <div class="stack">
        <div class="field-stack"><span class="field-lbl">${c.demo.statusLabel}</span><div class="stack">${checkbox(c.demo.statuses[0], { checked: true })}${checkbox(c.demo.statuses[1], { checked: true })}${checkbox(c.demo.statuses[2])}${checkbox(c.demo.statuses[3])}</div></div>
        <div class="field-stack"><span class="field-lbl">${c.demo.fulfillmentLabel}</span><div class="stack">${radio(c.demo.fulfillmentOpts[0], { checked: true })}${radio(c.demo.fulfillmentOpts[1])}${radio(c.demo.fulfillmentOpts[2])}</div></div>
      </div>
      <div class="stack">
        <div class="field-stack"><span class="field-lbl">${c.demo.squadLabel}</span><div class="ch-trigger"><span class="ch-trigger__val">${c.select.selected}</span><span class="ch-trigger__icon">${icons.chevron}</span></div></div>
        <div class="field-stack"><span class="field-lbl">${c.demo.cityLabel}</span><div class="ch-combo"><span class="ch-trigger__icon">${icons.search}</span><span class="ch-combo__text">${c.demo.cityVal}</span><span class="ch-trigger__icon">${icons.chevron}</span></div></div>
        <div class="field-stack"><span class="field-lbl">${c.demo.skuLabel}</span><div class="ch-combo"><span class="ch-combo__text">${c.demo.skuVal}</span><span class="ch-trigger__icon">${icons.close}</span></div></div>
        <div class="ch-slider"><div class="ch-slider-head"><span class="field-lbl">${c.demo.totalLabel}</span><span class="ch-slider-val">${fmt.sar(150, l)} – ${fmt.sar(850, l)}</span></div><div class="ch-track"><div class="ch-fill" style="--start:15%;--size:70%"></div><div class="ch-thumb" style="--pos:15%"></div><div class="ch-thumb" style="--pos:85%"></div></div></div>
        <div class="field-stack"><span class="field-lbl">${c.demo.ratingLabel}</span><div class="row">${stars(4)}<span class="ch-rating-val">${c.rating.outOf(4)}</span></div></div>
      </div>
    </div>
    <div class="demo-foot"><button class="ts-button ts-button--soft ts-button--md" data-slot="button" type="button">${c.demo.reset}</button><button class="ts-button ts-button--solid ts-button--md" data-slot="button" type="button">${c.demo.apply}</button></div>
  </div>
</section>
</main>`;
}

writeBatch(import.meta.url, "choice", "Choice controls comp", css, body);
