// Text entry controls comp (v0.6-sdk-wraps 001 / 003): Textarea, NumberInput, PasswordInput, OtpInput, TimeInput, TokenInput, FileInput.
// Run: node apps/preview/.impeccable/mocks/sdk-wraps/text-entry.mjs
import { bdi, fmt, icons, mateName, motionNote, writeBatch } from "./parts.mjs";

const copy = {
	en: {
		eyebrow: "v0.6-sdk-wraps · Batch 2 (task 003)",
		title: "Text entry controls",
		lead: "Textarea, NumberInput, PasswordInput, OtpInput, TimeInput, TokenInput and FileInput. Soft surface inputs on Agent-UI tokens, with OTP digits kept left to right in both locales.",
		states: {
			default: "Default",
			focus: "Focus",
			filled: "Filled / revealed",
			disabled: "Disabled",
			invalid: "Invalid",
		},
		textarea: {
			title: "Textarea",
			meta: "Radius --ts-radius-sm per DESIGN.md; soft fill, optional counter",
			label: "Packing note",
			ph: "Add handling instructions for Giza",
			val: "Wrap stoneware mugs individually and include the Arabic return card.",
			err: "Keep packing notes under 160 characters.",
			motion: "Border and focus ring transition with <code>--ts-duration-basic</code> <code>--ts-ease-basic</code>.",
		},
		number: {
			title: "NumberInput",
			meta: "Tabular numerals with inline-end decrement and increment steppers",
			label: "Daily auto-refund cap (SAR)",
			err: "Enter a value between 50 and 5,000.",
			motion: "Stepper buttons press to scale <code>0.97</code> (<code>--ts-duration-press</code>).",
		},
		password: {
			title: "PasswordInput",
			meta: "Masked by default with reveal toggle button inside the control",
			label: "Webhook signing secret",
			err: "Secret must be at least 16 characters.",
			motion: "Reveal icon swaps eye / eye-off with scale <code>0.5</code> to <code>1</code> and fade (D36 icon swap, keeping button width fixed).",
		},
		otp: {
			title: "OtpInput",
			meta: "6 discrete slots; always left to right even in Arabic RTL",
			label: "Verification code",
			help: "Sent to Moe via authenticator app.",
			err: "Code expired. Request a new 6-digit code.",
			motion: "Active slot ring enters with <code>--ts-duration-basic</code>; entered digit pops gently.",
		},
		time: {
			title: "TimeInput",
			meta: "Segmented hour, minute and period with clock icon",
			label: "Same-day dispatch cutoff",
			err: "Cutoff must be before 22:00.",
			motion: "Active segment highlight follows focus with <code>--ts-duration-basic</code> <code>--ts-ease-basic</code>.",
		},
		token: {
			title: "TokenInput",
			meta: "Removable tag pills inside a soft input container",
			label: "Allowed shipping zones",
			tags: ["Riyadh", "Jeddah", "Dammam"],
			typing: "Khob",
			ph: "Add a zone and press Enter",
			err: "Add at least one shipping zone.",
			motion: "Tokens enter with scale <code>0.92</code> to <code>1</code> (<code>--ts-duration-enter</code>) and exit with fade (<code>--ts-duration-exit</code>).",
		},
		file: {
			title: "FileInput",
			meta: "Dropzone with keyboard button and selected file list",
			label: "Invoice header logo",
			drop: "Drop PNG or SVG here, or browse",
			hint: "Max 2 MB · Transparent background recommended",
			dragOver: "Release to attach logo.svg",
			browse: "Choose file",
			files: [
				{ name: "northstar-mark.svg", size: "18 KB" },
				{ name: "vat-certificate-2026.pdf", size: "420 KB" },
			],
			err: "File exceeds the 2 MB limit.",
			motion: "Drag-over highlight and file row entry animate with <code>--ts-duration-basic</code> <code>--ts-ease-enter</code>.",
		},
		demo: {
			title: "In context: Store settings & security",
			meta: "Northstar Goods · Store workspace",
			heading: "Dispatch & webhook settings",
			sub: "Configure daily fulfillment limits, shipping zones and webhook verification for Pisa and Zurich.",
			descLabel: "Store invoice footer",
			descVal: "Northstar Goods · VAT #310482910400003 · Returns accepted within 14 days.",
			capLabel: "Daily order cap",
			cutoffLabel: "Same-day cutoff",
			secretLabel: "Webhook secret",
			otpLabel: "Owner confirmation code",
			zonesLabel: "Active delivery zones",
			logoLabel: "Packing slip logo",
			cancel: "Discard",
			save: "Save settings",
		},
	},
	ar: {
		eyebrow: "v0.6-sdk-wraps · الدفعة ٢ (المهمة ٠٠٣)",
		title: "عناصر الإدخال النصي",
		lead: "Textarea وNumberInput وPasswordInput وOtpInput وTimeInput وTokenInput وFileInput. حقول بتعبئة ناعمة على رموز Agent-UI، مع إبقاء أرقام رمز التحقق من اليسار إلى اليمين في اللغتين.",
		states: {
			default: "افتراضي",
			focus: "تركيز",
			filled: "ممتلئ / ظاهر",
			disabled: "معطّل",
			invalid: "غير صالح",
		},
		textarea: {
			title: "مساحة النص (Textarea)",
			meta: "انحناء --ts-radius-sm وفق DESIGN.md؛ تعبئة ناعمة وعدّاد اختياري",
			label: "ملاحظة التغليف",
			ph: "أضف تعليمات التجهيز للجيزة",
			val: "غلّف الأكواب الفخارية كل كوب على حدة وأرفق بطاقة الاسترجاع العربية.",
			err: "أبقِ ملاحظة التغليف أقل من ١٦٠ حرفًا.",
			motion: "تنتقل الحدود وحلقة التركيز بـ <code>--ts-duration-basic</code> و<code>--ts-ease-basic</code>.",
		},
		number: {
			title: "الإدخال الرقمي (NumberInput)",
			meta: "أرقام جدولية مع أزرار الزيادة والنقصان في نهاية السطر",
			label: "سقف الاسترداد التلقائي اليومي (ر.س.)",
			err: "أدخل قيمة بين ٥٠ و٥٬٠٠٠.",
			motion: "تتقلص أزرار الزيادة والنقصان عند الضغط إلى <code>0.97</code> ‏(<code>--ts-duration-press</code>).",
		},
		password: {
			title: "كلمة المرور (PasswordInput)",
			meta: "مخفية افتراضيًا مع زر إظهار داخل الحقل",
			label: "سر توقيع الويب هوك",
			err: "يجب أن يكون السر ١٦ حرفًا على الأقل.",
			motion: "تبديل أيقونة العين بتكبير <code>0.5</code> إلى <code>1</code> مع تلاشي (وصفة تبديل الأيقونة D36 دون تغيير عرض الزر).",
		},
		otp: {
			title: "رمز التحقق (OtpInput)",
			meta: "٦ خانات منفصلة؛ تبقى دائمًا من اليسار إلى اليمين حتى في العربية",
			label: "رمز التحقق",
			help: "أُرسل إلى Moe عبر تطبيق المصادقة.",
			err: "انتهت صلاحية الرمز. اطلب رمزًا جديدًا من ٦ أرقام.",
			motion: "تظهر حلقة الخانة النشطة بـ <code>--ts-duration-basic</code>؛ والرقم المدخل يستقر بسلاسة.",
		},
		time: {
			title: "إدخال الوقت (TimeInput)",
			meta: "أجزاء الساعة والدقيقة والفترة مع أيقونة الساعة",
			label: "آخر موعد لشحن اليوم نفسه",
			err: "يجب أن يكون الموعد قبل ٢٢:٠٠.",
			motion: "يتبع تمييز الجزء النشط التركيز بـ <code>--ts-duration-basic</code> <code>--ts-ease-basic</code>.",
		},
		token: {
			title: "إدخال الوسوم (TokenInput)",
			meta: "وسوم قابلة للإزالة داخل حاوية حقل ناعم",
			label: "مناطق الشحن المسموحة",
			tags: ["الرياض", "جدة", "الدمام"],
			typing: "الخب",
			ph: "أضف منطقة واضغط Enter",
			err: "أضف منطقة شحن واحدة على الأقل.",
			motion: "تدخل الوسوم بمقياس <code>0.92</code> إلى <code>1</code> ‏(<code>--ts-duration-enter</code>) وتخرج بتلاشي (<code>--ts-duration-exit</code>).",
		},
		file: {
			title: "إدخال الملفات (FileInput)",
			meta: "منطقة إفلات مع زر لوحة مفاتيح وقائمة الملفات المرفقة",
			label: "شعار رأس الفاتورة",
			drop: "أفلت ملف PNG أو SVG هنا، أو اختر ملفًا",
			hint: "الحد الأقصى ٢ م.ب · يُفضّل خلفية شفافة",
			dragOver: "أفلت لإرفاق logo.svg",
			browse: "اختيار ملف",
			files: [
				{ name: "northstar-mark.svg", size: "١٨ ك.ب" },
				{ name: "vat-certificate-2026.pdf", size: "٤٢٠ ك.ب" },
			],
			err: "يتجاوز الملف الحد الأقصى البالغ ٢ م.ب.",
			motion: "يتحرّك تمييز الإفلات وظهور صفوف الملفات بـ <code>--ts-duration-basic</code> <code>--ts-ease-enter</code>.",
		},
		demo: {
			title: "في سياق حقيقي: إعدادات المتجر والأمان",
			meta: "متجر النجم · مساحة المتجر",
			heading: "إعدادات الشحن والويب هوك",
			sub: "اضبط حدود التجهيز اليومية ومناطق الشحن وتوثيق الويب هوك لبيزا وزيورخ.",
			descLabel: "تذييل فاتورة المتجر",
			descVal: "متجر النجم · الرقم الضريبي 310482910400003 · يقبل الاسترجاع خلال ١٤ يومًا.",
			capLabel: "الحد اليومي للطلبات",
			cutoffLabel: "آخر موعد للشحن",
			secretLabel: "سر الويب هوك",
			otpLabel: "رمز تأكيد المالك",
			zonesLabel: "مناطق التوصيل النشطة",
			logoLabel: "شعار قسيمة التغليف",
			cancel: "تجاهل",
			save: "حفظ الإعدادات",
		},
	},
};

const css = `
/* Textarea */
.te-ta{box-sizing:border-box;inline-size:100%;min-inline-size:0;min-block-size:5.25rem;padding:var(--ts-space-2) var(--ts-space-2-5);border:1px solid transparent;border-radius:var(--ts-radius-sm);background:var(--ts-input-bg);color:var(--ts-text);font-family:var(--ts-input-text-font-family);font-size:var(--ts-input-text-font-size);line-height:var(--ts-input-text-line-height);resize:vertical}
.te-ta.is-focus{border-color:var(--ts-input-border-focus)}
.te-ta.is-invalid{border-color:var(--ts-input-border-invalid)}
.te-ta.is-disabled{color:var(--ts-text-disabled);background:var(--ts-alpha-05);cursor:not-allowed}
.te-ta__ph{color:var(--ts-text-tertiary)}
.te-ta-foot{display:flex;justify-content:space-between;gap:var(--ts-space-2);font-size:var(--ts-text-xs-font-size);color:var(--ts-text-tertiary);font-variant-numeric:tabular-nums}

/* Composite input shell (NumberInput, PasswordInput, TimeInput) */
.te-box{box-sizing:border-box;display:flex;align-items:center;gap:var(--ts-space-1-5);inline-size:100%;min-inline-size:0;block-size:var(--ts-control-sm);padding-inline:var(--ts-space-2-5) var(--ts-space-1);border:1px solid transparent;border-radius:var(--ts-radius-md);background:var(--ts-input-bg);color:var(--ts-text);font-family:var(--ts-input-text-font-family);font-size:var(--ts-input-text-font-size);line-height:var(--ts-input-text-line-height)}
.te-box.is-focus{border-color:var(--ts-input-border-focus)}
.te-box.is-invalid{border-color:var(--ts-input-border-invalid)}
.te-box.is-disabled{color:var(--ts-text-disabled);background:var(--ts-alpha-05)}
.te-box__val{flex:1;min-inline-size:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.te-box__mono{font-family:var(--ts-font-mono);font-size:var(--ts-text-xs-font-size)}
.te-stepper{display:inline-flex;align-items:center;gap:var(--ts-space-0-5);flex:none}
.te-icon-btn{display:inline-grid;place-items:center;inline-size:var(--ts-control-3xs);block-size:var(--ts-control-3xs);border:0;border-radius:var(--ts-radius-xs);background:transparent;color:var(--ts-text-secondary);cursor:pointer;padding:0}
.te-icon-btn:hover{background:var(--ts-ghost-hover);color:var(--ts-text-emphasis)}
.te-icon-btn svg{inline-size:var(--ts-icon-xs);block-size:var(--ts-icon-xs)}
.te-box.is-disabled .te-icon-btn{color:var(--ts-text-disabled);cursor:not-allowed}

/* OtpInput — always LTR */
.te-otp{display:flex;align-items:center;gap:var(--ts-space-1-5);direction:ltr;justify-content:flex-start;flex-wrap:wrap}
[dir="rtl"] .te-otp{justify-content:flex-end}
.te-otp__slot{display:grid;place-items:center;inline-size:var(--ts-control-xl);block-size:var(--ts-control-xl);border:1px solid transparent;border-radius:var(--ts-radius-md);background:var(--ts-input-bg);color:var(--ts-text-emphasis);font-family:var(--ts-font-mono);font-size:var(--ts-heading-xs-font-size);font-weight:600;font-variant-numeric:tabular-nums}
.te-otp__slot.is-active{border-color:var(--ts-input-border-focus)}
.te-otp__slot.is-invalid{border-color:var(--ts-input-border-invalid)}
.te-otp__slot.is-disabled{color:var(--ts-text-disabled);background:var(--ts-alpha-05)}
.te-otp__sep{color:var(--ts-text-tertiary);font-weight:600}

/* TimeInput segments */
.te-time-segs{display:inline-flex;align-items:center;gap:var(--ts-space-0-5);flex:1;min-inline-size:0;font-variant-numeric:tabular-nums;direction:ltr;justify-content:flex-start}
[dir="rtl"] .te-time-segs{justify-content:flex-end}
.te-seg{padding:var(--ts-space-0-5) var(--ts-space-1);border-radius:var(--ts-radius-xs);color:var(--ts-text-emphasis)}
.te-seg.is-active{background:var(--ts-primary-solid);color:var(--ts-text-inverse)}
.te-seg-sep{color:var(--ts-text-tertiary)}
.te-time-ico{display:inline-grid;place-items:center;inline-size:var(--ts-icon-sm);block-size:var(--ts-icon-sm);color:var(--ts-text-secondary);flex:none}
.te-time-ico svg{inline-size:100%;block-size:100%}

/* TokenInput */
.te-tokens{box-sizing:border-box;display:flex;flex-wrap:wrap;align-items:center;gap:var(--ts-space-1);inline-size:100%;min-inline-size:0;min-block-size:var(--ts-control-md);padding:var(--ts-space-1) var(--ts-space-2);border:1px solid transparent;border-radius:var(--ts-radius-md);background:var(--ts-input-bg);color:var(--ts-text);font-size:var(--ts-text-sm-font-size)}
.te-tokens.is-focus{border-color:var(--ts-input-border-focus)}
.te-tokens.is-invalid{border-color:var(--ts-input-border-invalid)}
.te-tokens.is-disabled{color:var(--ts-text-disabled);background:var(--ts-alpha-05)}
.te-pill{display:inline-flex;align-items:center;gap:var(--ts-space-1);block-size:var(--ts-control-3xs);padding-inline:var(--ts-space-2) var(--ts-space-1);border-radius:var(--ts-radius-full);background:var(--ts-surface);border:1px solid var(--ts-border-subtle);color:var(--ts-text-emphasis);font-size:var(--ts-text-xs-font-size);font-weight:500}
.te-pill__x{display:inline-grid;place-items:center;inline-size:var(--ts-icon-xs);block-size:var(--ts-icon-xs);color:var(--ts-text-tertiary)}
.te-pill__x svg{inline-size:100%;block-size:100%}
.te-tokens.is-disabled .te-pill{background:var(--ts-surface-secondary);color:var(--ts-text-disabled)}
.te-typing{color:var(--ts-text-emphasis);font-size:var(--ts-text-sm-font-size)}
.te-caret{display:inline-block;inline-size:1.5px;block-size:0.95em;background:var(--ts-text-emphasis);vertical-align:text-bottom;margin-inline-start:1px}

/* FileInput */
.te-drop{display:grid;justify-items:center;gap:var(--ts-space-2);padding:var(--ts-space-5) var(--ts-space-4);border:1.5px dashed var(--ts-border-strong);border-radius:var(--ts-radius-lg);background:var(--ts-surface-secondary);text-align:center}
.te-drop.is-over{border-color:var(--ts-primary-solid);background:var(--ts-primary-soft)}
.te-drop.is-invalid{border-color:var(--ts-input-border-invalid)}
.te-drop.is-disabled{opacity:0.5}
.te-drop__ico{inline-size:var(--ts-icon-lg);block-size:var(--ts-icon-lg);color:var(--ts-text-secondary)}
.te-drop__ico svg{inline-size:100%;block-size:100%}
.te-drop__title{margin:0;color:var(--ts-text-emphasis);font-size:var(--ts-text-sm-font-size);font-weight:500}
.te-drop__hint{margin:0;color:var(--ts-text-tertiary);font-size:var(--ts-text-xs-font-size)}
.te-files{display:grid;gap:var(--ts-space-1-5);margin:0;padding:0;list-style:none}
.te-file-row{display:flex;align-items:center;gap:var(--ts-space-2);padding:var(--ts-space-2) var(--ts-space-2-5);border:1px solid var(--ts-border-subtle);border-radius:var(--ts-radius-md);background:var(--ts-surface);font-size:var(--ts-text-xs-font-size)}
.te-file-row__ico{inline-size:var(--ts-icon-sm);block-size:var(--ts-icon-sm);color:var(--ts-text-secondary);flex:none}
.te-file-row__ico svg{inline-size:100%;block-size:100%}
.te-file-row__name{flex:1;min-inline-size:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--ts-text-emphasis);font-weight:500}
.te-file-row__size{color:var(--ts-text-tertiary);font-variant-numeric:tabular-nums;flex:none}
`;

function otpGroup(digits, { active = -1, invalid = false, disabled = false } = {}) {
	const slots = [];
	for (let i = 0; i < 6; i++) {
		if (i === 3) slots.push('<span class="te-otp__sep" aria-hidden="true">–</span>');
		const cls = [
			"te-otp__slot",
			i === active && "is-active is-focus-ring",
			invalid && "is-invalid",
			disabled && "is-disabled",
		]
			.filter(Boolean)
			.join(" ");
		slots.push(`<span class="${cls}">${digits[i] ?? ""}</span>`);
	}
	return `<div class="te-otp" dir="ltr">${slots.join("")}</div>`;
}

function body(l) {
	const c = copy[l];
	const st = c.states;
	const n = (x) => fmt.num(x, l);

	return `<main class="board">
<p class="board__eyebrow">${c.eyebrow}</p>
<h1 class="board__title">${c.title}</h1>
<p class="board__lead">${c.lead}</p>

<section class="section">
  <div class="section__head"><h2 class="section__title">${c.textarea.title}</h2><p class="section__meta">${c.textarea.meta}</p></div>
  <div class="spec-grid">
    <div class="cell"><p class="cell__label">${st.default}</p><div class="field-stack"><span class="field-lbl">${c.textarea.label}</span><div class="te-ta"><span class="te-ta__ph">${c.textarea.ph}</span></div><div class="te-ta-foot"><span></span><span>${n(0)} / ${n(160)}</span></div></div></div>
    <div class="cell"><p class="cell__label">${st.focus} · ${st.filled}</p><div class="field-stack"><span class="field-lbl">${c.textarea.label}</span><div class="te-ta is-focus is-focus-ring">${c.textarea.val}</div><div class="te-ta-foot"><span></span><span>${n(68)} / ${n(160)}</span></div></div></div>
    <div class="cell"><p class="cell__label">${st.invalid} · ${st.disabled}</p><div class="stack">
      <div class="field-stack"><div class="te-ta is-invalid">${c.textarea.val}</div><p class="err-msg">${c.textarea.err}</p></div>
      <div class="te-ta is-disabled">${c.textarea.val}</div>
    </div></div>
  </div>
  ${motionNote(l, copy.en.textarea.motion, copy.ar.textarea.motion)}
</section>

<section class="section">
  <div class="section__head"><h2 class="section__title">${c.number.title}</h2><p class="section__meta">${c.number.meta}</p></div>
  <div class="spec-grid">
    <div class="cell"><p class="cell__label">${st.default}</p><div class="field-stack"><span class="field-lbl">${c.number.label}</span><div class="te-box"><span class="te-box__val tabular">${n(500)}</span><span class="te-stepper"><span class="te-icon-btn">${icons.minus}</span><span class="te-icon-btn">${icons.plus}</span></span></div></div></div>
    <div class="cell"><p class="cell__label">${st.focus}</p><div class="field-stack"><span class="field-lbl">${c.number.label}</span><div class="te-box is-focus is-focus-ring"><span class="te-box__val tabular">${n(1250)}</span><span class="te-stepper"><span class="te-icon-btn">${icons.minus}</span><span class="te-icon-btn">${icons.plus}</span></span></div></div></div>
    <div class="cell"><p class="cell__label">${st.invalid} · ${st.disabled}</p><div class="stack">
      <div class="field-stack"><div class="te-box is-invalid"><span class="te-box__val tabular">${n(15000)}</span><span class="te-stepper"><span class="te-icon-btn">${icons.minus}</span><span class="te-icon-btn">${icons.plus}</span></span></div><p class="err-msg">${c.number.err}</p></div>
      <div class="te-box is-disabled"><span class="te-box__val tabular">${n(500)}</span><span class="te-stepper"><span class="te-icon-btn">${icons.minus}</span><span class="te-icon-btn">${icons.plus}</span></span></div>
    </div></div>
  </div>
  ${motionNote(l, copy.en.number.motion, copy.ar.number.motion)}
</section>

<section class="section">
  <div class="section__head"><h2 class="section__title">${c.password.title}</h2><p class="section__meta">${c.password.meta}</p></div>
  <div class="spec-grid">
    <div class="cell"><p class="cell__label">${st.default}</p><div class="field-stack"><span class="field-lbl">${c.password.label}</span><div class="te-box"><span class="te-box__val">••••••••••••••••</span><span class="te-icon-btn">${icons.eye}</span></div></div></div>
    <div class="cell"><p class="cell__label">${st.focus} · ${st.filled}</p><div class="field-stack"><span class="field-lbl">${c.password.label}</span><div class="te-box is-focus is-focus-ring"><span class="te-box__val te-box__mono">${bdi("whsec_9a82f4e1c7b0")}</span><span class="te-icon-btn">${icons.eyeOff}</span></div></div></div>
    <div class="cell"><p class="cell__label">${st.invalid} · ${st.disabled}</p><div class="stack">
      <div class="field-stack"><div class="te-box is-invalid"><span class="te-box__val">••••••</span><span class="te-icon-btn">${icons.eye}</span></div><p class="err-msg">${c.password.err}</p></div>
      <div class="te-box is-disabled"><span class="te-box__val">••••••••••••••••</span><span class="te-icon-btn">${icons.eye}</span></div>
    </div></div>
  </div>
  ${motionNote(l, copy.en.password.motion, copy.ar.password.motion)}
</section>

<section class="section">
  <div class="section__head"><h2 class="section__title">${c.otp.title}</h2><p class="section__meta">${c.otp.meta}</p></div>
  <div class="spec-grid">
    <div class="cell"><p class="cell__label">${st.focus}</p><div class="field-stack"><span class="field-lbl">${c.otp.label}</span>${otpGroup(["4", "8", "2", "", "", ""], { active: 3 })}<p class="help-msg">${c.otp.help}</p></div></div>
    <div class="cell"><p class="cell__label">${st.filled}</p><div class="field-stack"><span class="field-lbl">${c.otp.label}</span>${otpGroup(["4", "8", "2", "9", "1", "0"])}</div></div>
    <div class="cell"><p class="cell__label">${st.invalid} · ${st.disabled}</p><div class="stack">
      <div>${otpGroup(["4", "8", "2", "9", "1", "7"], { invalid: true })}<p class="err-msg">${c.otp.err}</p></div>
      ${otpGroup(["4", "8", "2", "9", "1", "0"], { disabled: true })}
    </div></div>
  </div>
  ${motionNote(l, copy.en.otp.motion, copy.ar.otp.motion)}
</section>

<section class="section">
  <div class="section__head"><h2 class="section__title">${c.time.title}</h2><p class="section__meta">${c.time.meta}</p></div>
  <div class="spec-grid">
    <div class="cell"><p class="cell__label">${st.default}</p><div class="field-stack"><span class="field-lbl">${c.time.label}</span><div class="te-box"><span class="te-time-ico">${icons.clock}</span><span class="te-time-segs"><span class="te-seg">${l === "ar" ? "٠٥" : "05"}</span><span class="te-seg-sep">:</span><span class="te-seg">${l === "ar" ? "٣٠" : "30"}</span><span class="te-seg">${l === "ar" ? "م" : "PM"}</span></span></div></div></div>
    <div class="cell"><p class="cell__label">${st.focus}</p><div class="field-stack"><span class="field-lbl">${c.time.label}</span><div class="te-box is-focus is-focus-ring"><span class="te-time-ico">${icons.clock}</span><span class="te-time-segs"><span class="te-seg is-active">${l === "ar" ? "٠٥" : "05"}</span><span class="te-seg-sep">:</span><span class="te-seg">${l === "ar" ? "٣٠" : "30"}</span><span class="te-seg">${l === "ar" ? "م" : "PM"}</span></span></div></div></div>
    <div class="cell"><p class="cell__label">${st.invalid} · ${st.disabled}</p><div class="stack">
      <div class="field-stack"><div class="te-box is-invalid"><span class="te-time-ico">${icons.clock}</span><span class="te-time-segs"><span class="te-seg">${l === "ar" ? "٢٣" : "23"}</span><span class="te-seg-sep">:</span><span class="te-seg">${l === "ar" ? "٤٥" : "45"}</span></span></div><p class="err-msg">${c.time.err}</p></div>
      <div class="te-box is-disabled"><span class="te-time-ico">${icons.clock}</span><span class="te-time-segs"><span class="te-seg">${l === "ar" ? "١٧" : "17"}</span><span class="te-seg-sep">:</span><span class="te-seg">${l === "ar" ? "٠٠" : "00"}</span></span></div>
    </div></div>
  </div>
  ${motionNote(l, copy.en.time.motion, copy.ar.time.motion)}
</section>

<section class="section">
  <div class="section__head"><h2 class="section__title">${c.token.title}</h2><p class="section__meta">${c.token.meta}</p></div>
  <div class="spec-grid">
    <div class="cell"><p class="cell__label">${st.default}</p><div class="field-stack"><span class="field-lbl">${c.token.label}</span><div class="te-tokens">${c.token.tags.slice(0, 2).map((t) => `<span class="te-pill">${t}<span class="te-pill__x">${icons.close}</span></span>`).join("")}<span class="te-ta__ph">${c.token.ph}</span></div></div></div>
    <div class="cell"><p class="cell__label">${st.focus}</p><div class="field-stack"><span class="field-lbl">${c.token.label}</span><div class="te-tokens is-focus is-focus-ring">${c.token.tags.map((t) => `<span class="te-pill">${t}<span class="te-pill__x">${icons.close}</span></span>`).join("")}<span class="te-typing">${c.token.typing}<span class="te-caret"></span></span></div></div></div>
    <div class="cell"><p class="cell__label">${st.invalid} · ${st.disabled}</p><div class="stack">
      <div class="field-stack"><div class="te-tokens is-invalid"><span class="te-ta__ph">${c.token.ph}</span></div><p class="err-msg">${c.token.err}</p></div>
      <div class="te-tokens is-disabled">${c.token.tags.slice(0, 2).map((t) => `<span class="te-pill">${t}</span>`).join("")}</div>
    </div></div>
  </div>
  ${motionNote(l, copy.en.token.motion, copy.ar.token.motion)}
</section>

<section class="section">
  <div class="section__head"><h2 class="section__title">${c.file.title}</h2><p class="section__meta">${c.file.meta}</p></div>
  <div class="spec-grid">
    <div class="cell"><p class="cell__label">${st.default}</p><div class="field-stack"><span class="field-lbl">${c.file.label}</span><div class="te-drop"><span class="te-drop__ico">${icons.upload}</span><p class="te-drop__title">${c.file.drop}</p><p class="te-drop__hint">${c.file.hint}</p><button class="ts-button ts-button--soft ts-button--sm" data-slot="button" type="button">${c.file.browse}</button></div></div></div>
    <div class="cell"><p class="cell__label">${st.focus} · ${st.filled}</p><div class="stack">
      <div class="te-drop is-over is-focus-ring"><span class="te-drop__ico">${icons.upload}</span><p class="te-drop__title">${c.file.dragOver}</p></div>
      <ul class="te-files">${c.file.files.map((f) => `<li class="te-file-row"><span class="te-file-row__ico">${icons.file}</span><span class="te-file-row__name">${bdi(f.name)}</span><span class="te-file-row__size">${f.size}</span><span class="te-icon-btn">${icons.close}</span></li>`).join("")}</ul>
    </div></div>
    <div class="cell"><p class="cell__label">${st.invalid} · ${st.disabled}</p><div class="stack">
      <div><div class="te-drop is-invalid"><span class="te-drop__ico">${icons.upload}</span><p class="te-drop__title">${c.file.drop}</p></div><p class="err-msg">${c.file.err}</p></div>
      <div class="te-drop is-disabled"><span class="te-drop__ico">${icons.upload}</span><p class="te-drop__title">${c.file.drop}</p></div>
    </div></div>
  </div>
  ${motionNote(l, copy.en.file.motion, copy.ar.file.motion)}
</section>

<section class="section">
  <div class="section__head"><h2 class="section__title">${c.demo.title}</h2><p class="section__meta">${c.demo.meta}</p></div>
  <div class="demo-shell">
    <div class="demo-head"><div><h3>${c.demo.heading}</h3><p>${c.demo.sub}</p></div><span data-slot="badge" class="ts-badge ts-badge--default">${mateName("zurich", l)}</span></div>
    <div class="demo-grid">
      <div class="stack">
        <div class="field-stack"><span class="field-lbl">${c.demo.descLabel}</span><div class="te-ta">${c.demo.descVal}</div></div>
        <div class="field-stack"><span class="field-lbl">${c.demo.capLabel}</span><div class="te-box"><span class="te-box__val tabular">${n(250)}</span><span class="te-stepper"><span class="te-icon-btn">${icons.minus}</span><span class="te-icon-btn">${icons.plus}</span></span></div></div>
        <div class="field-stack"><span class="field-lbl">${c.demo.cutoffLabel}</span><div class="te-box"><span class="te-time-ico">${icons.clock}</span><span class="te-time-segs"><span class="te-seg">${l === "ar" ? "١٧" : "17"}</span><span class="te-seg-sep">:</span><span class="te-seg">${l === "ar" ? "٠٠" : "00"}</span></span></div></div>
        <div class="field-stack"><span class="field-lbl">${c.demo.zonesLabel}</span><div class="te-tokens">${c.token.tags.map((t) => `<span class="te-pill">${t}<span class="te-pill__x">${icons.close}</span></span>`).join("")}</div></div>
      </div>
      <div class="stack">
        <div class="field-stack"><span class="field-lbl">${c.demo.secretLabel}</span><div class="te-box"><span class="te-box__val">••••••••••••••••</span><span class="te-icon-btn">${icons.eye}</span></div></div>
        <div class="field-stack"><span class="field-lbl">${c.demo.otpLabel}</span>${otpGroup(["4", "8", "2", "9", "1", "0"])}</div>
        <div class="field-stack"><span class="field-lbl">${c.demo.logoLabel}</span><ul class="te-files"><li class="te-file-row"><span class="te-file-row__ico">${icons.file}</span><span class="te-file-row__name">${bdi(c.file.files[0].name)}</span><span class="te-file-row__size">${c.file.files[0].size}</span><span class="te-icon-btn">${icons.close}</span></li></ul></div>
      </div>
    </div>
    <div class="demo-foot"><button class="ts-button ts-button--soft ts-button--md" data-slot="button" type="button">${c.demo.cancel}</button><button class="ts-button ts-button--solid ts-button--md" data-slot="button" type="button">${c.demo.save}</button></div>
  </div>
</section>
</main>`;
}

writeBatch(import.meta.url, "text-entry", "Text entry controls comp", css, body);
