// Code and copy comp: CodeBlock, CopyButton, CopyField, SplitButton, InlineEdit (v0.6-ai-chat 001, task 004, D38).
// Run: node apps/preview/.impeccable/mocks/ai-chat/code-and-copy.mjs
// Writes code-and-copy-{en-light,en-dark,ar-light}.html.
import { writeFileSync } from "node:fs";
import { apiCaption, fmt, icon, motionCaption, page } from "./parts.mjs";

const copy = {
	en: {
		eyebrow: "v0.6-ai-chat · Task 004",
		title: "CodeBlock, CopyButton, CopyField, SplitButton and InlineEdit",
		lead: "Developer and operator controls. Code and endpoints stay left to right in both locales, CopyButton holds its width across the D36 icon swap, and InlineEdit turns plain text into a field in place.",
		secSettings: "In context: developer settings with CopyField, CodeBlock and SplitButton",
		secSettingsSub: "Webhook configuration panel with LTR code and endpoints, integrated copy controls and an Export split button.",
		secOrder: "In context: InlineEdit on an order note and SplitButton menu",
		secOrderSub: "Order #1044 (Yousef Nasser) with an editable delivery note beside an open Export split menu.",
		secSpecs: "Component states and motion",
		secSpecsSub: "CopyButton, SplitButton and InlineEdit across idle, active, invalid and disabled states.",
		pageTitle: "Webhooks and API",
		pageSub: "Connect your store to external tools and verify signed payloads.",
		exportLabel: "Export",
		exportMore: "More export options",
		exportItems: ["Export CSV", "Export PDF", "Export JSON", "Schedule weekly export"],
		cardEndpoints: "Endpoints",
		cardEndpointsSub: "Copy these values into your server environment.",
		endpointLabel: "Webhook URL",
		secretLabel: "Signing secret",
		copyLabel: "Copy",
		copiedLabel: "Copied",
		cardCode: "Verify webhook signature",
		cardCodeSub: "Check the HMAC header before processing an order event.",
		codePlainLabel: "Plain code (default)",
		codeHostLabel: "Host-highlighted",
		apiCode: "<code>CodeBlock</code> takes plain <code>code</code> and optional host-supplied highlighting. No built-in syntax highlighter is bundled.",
		orderNoteTitle: "Order #1044 · Yousef Nasser",
		orderNoteSub: "Delivery and packing note",
		noteRestLabel: "Packing note (reading)",
		noteRestVal: "Wrap stoneware mugs individually and include gift receipt.",
		noteEditLabel: "Delivery note (editing)",
		noteEditVal: "Deliver after 17:00 to the north gate, call on arrival.",
		editHint: "Click or press Enter to edit",
		save: "Save",
		cancel: "Cancel",
		specCopy: "CopyButton · icon swap keeps width",
		specSplit: "SplitButton · solid, soft, disabled",
		specInline: "InlineEdit · rest, hover, invalid, disabled",
		invalidMsg: "Note cannot be empty.",
		disabledVal: "Locked after dispatch",
		motionCopy: "D36 icon swap scales the incoming check from 0.5 to 1 with fade over <code>--ts-duration-basic</code> (150 ms) while the button keeps a fixed inline size.",
		motionSplit: "Menu enters with <code>--ts-duration-enter</code> (240 ms) and <code>--ts-ease-enter</code>; both halves press to <code>scale(0.97)</code> independently.",
		motionInline: "Focus ring uses <code>--ts-ring</code> (2 px, 2 px offset). Enter commits, Escape restores the previous value without page jump.",
	},
	ar: {
		eyebrow: "v0.6-ai-chat · المهمة ٠٠٤",
		title: "مربع الشيفرة، زر النسخ، حقل النسخ، الزر المقسوم، والتعديل المباشر",
		lead: "عناصر المطورين والعمليات. تبقى الشيفرة والروابط من اليسار إلى اليمين في العربية، ويحافظ زر النسخ على عرضه أثناء تبديل الرمز وفق D36، ويتحول النص إلى حقل تعديل في مكانه.",
		secSettings: "في السياق: إعدادات المطور مع حقل النسخ ومربع الشيفرة والزر المقسوم",
		secSettingsSub: "لوحة إعداد الويبهوك مع روابط وشيفرة من اليسار لليمين، أزرار نسخ مدمجة، وزر تصدير مقسوم.",
		secOrder: "في السياق: التعديل المباشر لملاحظة طلب وقائمة الزر المقسوم",
		secOrderSub: "الطلب #١٠٤٤ (يوسف ناصر) بملاحظة توصيل قابلة للتعديل بجانب قائمة تصدير مفتوحة.",
		secSpecs: "حالات المكوّنات والحركة",
		secSpecsSub: "زر النسخ والزر المقسوم والتعديل المباشر في كل الحالات.",
		pageTitle: "الربط البرمجي وواجهات API",
		pageSub: "اربط متجرك بالأدوات الخارجية وتحقق من توقيع الطلبات.",
		exportLabel: "تصدير",
		exportMore: "خيارات تصدير إضافية",
		exportItems: ["تصدير CSV", "تصدير PDF", "تصدير JSON", "جدولة تصدير أسبوعي"],
		cardEndpoints: "نقاط الاتصال",
		cardEndpointsSub: "انسخ هذه القيم إلى بيئة الخادم.",
		endpointLabel: "رابط الويبهوك",
		secretLabel: "مفتاح التوقيع",
		copyLabel: "نسخ",
		copiedLabel: "تم النسخ",
		cardCode: "التحقق من توقيع الويبهوك",
		cardCodeSub: "تحقق من ترويسة HMAC قبل معالجة حدث الطلب.",
		codePlainLabel: "شيفرة عادية (افتراضي)",
		codeHostLabel: "تلوين من المضيف (host-highlighted)",
		apiCode: "يقبل <code>CodeBlock</code> نص <code>code</code> عاديًا مع تلوين اختياري يمرّره المضيف، دون ملوّن شيفرة مدمج.",
		orderNoteTitle: "الطلب #١٠٤٤ · يوسف ناصر",
		orderNoteSub: "ملاحظة التغليف والتوصيل",
		noteRestLabel: "ملاحظة التغليف (قراءة)",
		noteRestVal: "تغليف كل كوب فخاري على حدة وإرفاق إيصال هدية.",
		noteEditLabel: "ملاحظة التوصيل (تعديل)",
		noteEditVal: "التوصيل بعد الساعة ٥ مساءً إلى البوابة الشمالية مع اتصال عند الوصول.",
		editHint: "انقر أو اضغط Enter للتعديل",
		save: "حفظ",
		cancel: "إلغاء",
		specCopy: "زر النسخ · تبديل الرمز يحفظ العرض",
		specSplit: "الزر المقسوم · صلب، ناعم، معطّل",
		specInline: "التعديل المباشر · قراءة، تمرير، غير صالح، معطّل",
		invalidMsg: "لا يمكن ترك الملاحظة فارغة.",
		disabledVal: "مقفل بعد الشحن",
		motionCopy: "تبديل الرمز في D36 يرفع علامة الصح من مقياس 0.5 إلى 1 مع تلاشي خلال <code>--ts-duration-basic</code> (150ms) مع ثبات عرض الزر.",
		motionSplit: "تفتح القائمة خلال <code>--ts-duration-enter</code> (240ms) بـ <code>--ts-ease-enter</code>، ويستجيب كل نصف للضغط بشكل مستقل.",
		motionInline: "حلقة التركيز تستخدم <code>--ts-ring</code> بسمك 2px. مفتاح Enter يحفظ، وEscape يعيد القيمة السابقة دون اهتزاز.",
	},
};

function copyButton(l, { copied = false, labeled = true, size = "sm" } = {}) {
	const c = copy[l];
	const label = copied ? c.copiedLabel : c.copyLabel;
	if (!labeled) {
		return `<button type="button" class="ts-button ts-button--ghost ts-button--${size} ts-button--icon-only ts-copy-btn${copied ? " is-copied" : ""}" data-slot="button" data-copy-button="" aria-label="${label}">${copied ? icon.check : icon.copy}</button>`;
	}
	return `<button type="button" class="ts-button ts-button--ghost ts-button--${size} ts-copy-btn${copied ? " is-copied" : ""}" data-slot="button" data-copy-button="">${copied ? icon.check : icon.copy}<span>${label}</span></button>`;
}

function splitButton(l, { variant = "solid", open = false, disabled = false } = {}) {
	const c = copy[l];
	return `<div class="ts-split-btn ts-split-btn--${variant}${disabled ? " is-disabled" : ""}" data-slot="split-button" role="group">
	<button type="button" class="ts-button ts-button--${variant} ts-button--md ts-split-btn__primary" data-slot="button" ${disabled ? "disabled data-disabled" : ""}>${icon.download}<span>${c.exportLabel}</span></button>
	<button type="button" class="ts-button ts-button--${variant} ts-button--md ts-menu-trigger ts-split-btn__trigger" data-slot="menu-trigger" aria-haspopup="menu" aria-expanded="${open}" aria-label="${c.exportMore}" ${disabled ? "disabled data-disabled" : ""}>${icon.chevronDown}</button>
</div>`;
}

const codeLines = [
	'<span class="tk-kw">import</span> { createHmac, timingSafeEqual } <span class="tk-kw">from</span> <span class="tk-str">"node:crypto"</span>;',
	"",
	'<span class="tk-cmt">// Verify the X-Tensquads-Signature header on incoming order events.</span>',
	'<span class="tk-kw">export function</span> <span class="tk-fn">verifyWebhook</span>(body: <span class="tk-ty">string</span>, header: <span class="tk-ty">string</span>, secret: <span class="tk-ty">string</span>): <span class="tk-ty">boolean</span> {',
	'  <span class="tk-kw">const</span> expected = createHmac(<span class="tk-str">"sha256"</span>, secret).update(body).digest(<span class="tk-str">"hex"</span>);',
	'  <span class="tk-kw">return</span> timingSafeEqual(Buffer.from(header), Buffer.from(expected));',
	"}",
];

const plainCodeLines = codeLines.map((line) => line.replace(/<[^>]+>/g, ""));

function codeBlock(l, { highlighted = false } = {}) {
	const lines = highlighted ? codeLines : plainCodeLines;
	const rows = lines
		.map(
			(line, i) =>
				`<span class="ts-code-block__line"><span class="ts-code-block__ln" aria-hidden="true">${i + 1}</span><span class="ts-code-block__code">${line || " "}</span></span>`,
		)
		.join("");
	return `<div class="ts-code-block" data-slot="code-block" dir="ltr">
	<div class="ts-code-block__head">
		<div class="ts-code-block__meta">
			<span class="ts-code-block__file">verify-webhook.ts</span>
			<span class="ts-code-block__lang">TypeScript</span>
			${highlighted ? '<span class="ts-code-block__tag">host-highlighted</span>' : ""}
		</div>
		${copyButton(l, { copied: false, labeled: true, size: "sm" })}
	</div>
	<pre class="ts-code-block__pre"><code>${rows}</code></pre>
</div>`;
}

function copyField(l, { label, value, copied = false }) {
	return `<div class="ts-field" data-slot="field">
	<label class="ts-field__label" data-slot="field-label">${label}</label>
	<div class="ts-copy-field" data-slot="copy-field">
		<input type="text" readonly class="ts-copy-field__input" dir="ltr" value="${value}" aria-label="${label}"/>
		${copyButton(l, { copied, labeled: true, size: "sm" })}
	</div>
</div>`;
}

const css = `
.cc-panel{padding:var(--ts-space-6);border:1px solid var(--ts-border-subtle);border-radius:var(--ts-radius-2xl);background:var(--ts-panel);display:grid;gap:var(--ts-space-5)}
.cc-grid-2{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:var(--ts-space-4);align-items:start}

/* CopyButton */
.ts-copy-btn{gap:var(--ts-space-1-5);min-inline-size:5.25rem}
.ts-copy-btn.ts-button--icon-only{min-inline-size:0}
.ts-copy-btn svg{inline-size:var(--ts-icon-xs);block-size:var(--ts-icon-xs);flex:none}
.ts-copy-btn.is-copied{color:var(--ts-success-text)}
[data-theme="dark"] .ts-copy-btn.is-copied{color:var(--ts-success-surface-text)}

/* CopyField */
.ts-copy-field{display:flex;align-items:center;gap:var(--ts-space-1);min-inline-size:0;padding-inline:var(--ts-space-2-5) var(--ts-space-1);block-size:var(--ts-control-lg);border:1px solid var(--ts-border-subtle);border-radius:var(--ts-radius-md);background:var(--ts-surface-secondary)}
.ts-copy-field__input{flex:1 1 auto;min-inline-size:0;border:0;background:transparent;color:var(--ts-text-emphasis);font-family:var(--ts-font-mono);font-size:var(--ts-code-font-size);line-height:var(--ts-code-line-height);outline:none;text-align:start}
.ts-copy-field:focus-within{border-color:var(--ts-input-border-focus);outline:2px solid var(--ts-ring);outline-offset:2px}

/* CodeBlock */
.ts-code-block{min-inline-size:0;border:1px solid var(--ts-border-subtle);border-radius:var(--ts-radius-xl);background:var(--ts-surface-secondary);overflow:hidden}
.ts-code-block__head{display:flex;align-items:center;justify-content:space-between;gap:var(--ts-space-3);padding:var(--ts-space-2) var(--ts-space-3) var(--ts-space-2) var(--ts-space-4);border-block-end:1px solid var(--ts-border-subtle);background:var(--ts-surface)}
.ts-code-block__meta{display:flex;align-items:center;flex-wrap:wrap;gap:var(--ts-space-2);min-inline-size:0}
.ts-code-block__file{color:var(--ts-text-emphasis);font-family:var(--ts-font-mono);font-size:var(--ts-text-xs-font-size);font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ts-code-block__lang{padding:var(--ts-space-0-5) var(--ts-space-2);border-radius:var(--ts-radius-full);background:var(--ts-surface-secondary);color:var(--ts-text-secondary);font-size:var(--ts-text-2xs-font-size);font-weight:600}
.ts-code-block__tag{padding:var(--ts-space-0-5) var(--ts-space-2);border-radius:var(--ts-radius-full);background:var(--ts-primary-soft);color:var(--ts-text-emphasis);font-size:var(--ts-text-2xs-font-size);font-weight:600;white-space:nowrap}
.cc-code-label{margin:0;color:var(--ts-text-secondary);font-size:var(--ts-text-xs-font-size);font-weight:600}
.ts-code-block__pre{margin:0;padding:var(--ts-space-4);overflow-x:auto;font-family:var(--ts-font-mono);font-size:var(--ts-code-font-size);line-height:var(--ts-code-line-height);color:var(--ts-text-emphasis);direction:ltr;text-align:start}
.ts-code-block__pre code{display:grid;gap:var(--ts-space-0-5);font-family:inherit}
.ts-code-block__line{display:grid;grid-template-columns:1.5rem minmax(0,1fr);gap:var(--ts-space-3)}
.ts-code-block__ln{color:var(--ts-text-tertiary);text-align:end;user-select:none;font-variant-numeric:tabular-nums}
.tk-cmt{color:var(--ts-text-tertiary)}
.tk-kw{color:var(--ts-discovery-surface-text)}
.tk-str{color:var(--ts-success-surface-text)}
.tk-fn,.tk-ty{color:var(--ts-info-surface-text)}

/* SplitButton */
.ts-split-btn{display:inline-flex;align-items:stretch;border-radius:var(--ts-radius-lg)}
.ts-split-btn__primary{border-start-end-radius:0 !important;border-end-end-radius:0 !important;gap:var(--ts-space-1-5)}
.ts-split-btn__primary svg{inline-size:var(--ts-icon-sm);block-size:var(--ts-icon-sm)}
.ts-split-btn__trigger{padding-inline:var(--ts-space-2) !important;border-start-start-radius:0 !important;border-end-start-radius:0 !important;border-inline-start:1px solid var(--ts-alpha-20) !important}
.ts-split-btn--solid .ts-split-btn__trigger{border-inline-start-color:var(--ts-alpha-25) !important}
.ts-split-btn__trigger svg{inline-size:var(--ts-icon-sm);block-size:var(--ts-icon-sm)}
.cc-menu-demo{display:grid;justify-items:start;gap:var(--ts-space-1-5)}
.cc-menu-demo [data-slot="menu-content"]{position:static;min-inline-size:13.5rem}

/* InlineEdit */
.ts-inline-edit{display:grid;gap:var(--ts-space-1);min-inline-size:0}
.ts-inline-edit__label{color:var(--ts-text-secondary);font-size:var(--ts-text-xs-font-size);font-weight:500}
.ts-inline-edit__view{display:flex;align-items:center;justify-content:space-between;gap:var(--ts-space-2);padding:var(--ts-space-1-5) var(--ts-space-2-5);margin-inline:calc(-1 * var(--ts-space-2-5));border:1px solid transparent;border-radius:var(--ts-radius-md);background:transparent;color:var(--ts-text-emphasis);font-size:var(--ts-text-sm-font-size);line-height:var(--ts-text-sm-line-height);text-align:start;cursor:pointer;transition:background-color var(--ts-duration-basic) var(--ts-ease-basic)}
.ts-inline-edit__view:hover,.ts-inline-edit__view.is-hover{background:var(--ts-ghost-hover)}
.ts-inline-edit__view.is-disabled{color:var(--ts-text-disabled);cursor:not-allowed}
.ts-inline-edit__view svg{inline-size:var(--ts-icon-xs);block-size:var(--ts-icon-xs);color:var(--ts-text-tertiary);flex:none}
.ts-inline-edit__view:hover svg,.ts-inline-edit__view.is-hover svg{color:var(--ts-text-emphasis)}
.ts-inline-edit__editor{display:flex;align-items:center;gap:var(--ts-space-1-5);min-inline-size:0}
.ts-inline-edit__editor .ts-input{flex:1 1 auto;block-size:var(--ts-control-md)}
.ts-inline-edit__editor .ts-button svg{inline-size:var(--ts-icon-xs);block-size:var(--ts-icon-xs)}
.ts-inline-edit__err{margin:0;color:var(--ts-danger-text);font-size:var(--ts-text-xs-font-size)}
[data-theme="dark"] .ts-inline-edit__err{color:var(--ts-red-300)}

.cc-fields{display:grid;gap:var(--ts-space-3)}
.cc-fields .ts-field{grid-template-columns:minmax(7.5rem,max-content) minmax(0,1fr)}
@media (max-width:52rem){
	.cc-grid-2{grid-template-columns:minmax(0,1fr)}
	.cc-fields .ts-field{grid-template-columns:minmax(0,1fr)}
	.cc-panel{padding:var(--ts-space-4)}
}
`;

function body(l) {
	const c = copy[l];
	return `<main class="board">
	<p class="eyebrow">${c.eyebrow}</p>
	<h1>${c.title}</h1>
	<p class="lead">${c.lead}</p>

	<div class="section-head"><h2>${c.secSettings}</h2><p>${c.secSettingsSub}</p></div>
	<section class="cc-panel" aria-label="${c.secSettings}">
		<header data-slot="page-header" class="ts-page-header">
			<div class="ts-page-header__main">
				<div class="ts-page-header__copy">
					<h2 class="ts-page-header__title" style="font-size:var(--ts-heading-lg-font-size);line-height:var(--ts-heading-lg-line-height)">${c.pageTitle}</h2>
					<p class="ts-page-header__subtitle">${c.pageSub}</p>
				</div>
				<div class="ts-page-header__actions">${splitButton(l, { variant: "solid" })}</div>
			</div>
		</header>
		<section data-slot="card" class="ts-card">
			<header class="ts-card__header"><div class="ts-card__heading"><h3 class="ts-card__title">${c.cardEndpoints}</h3><p class="ts-card__subtitle">${c.cardEndpointsSub}</p></div></header>
			<div class="ts-card__body cc-fields">
				${copyField(l, { label: c.endpointLabel, value: "https://api.tensquads.com/v1/webhooks/orders", copied: false })}
				${copyField(l, { label: c.secretLabel, value: "whsec_9f3c2e71a0b48d1e9a4b7c21a81d", copied: true })}
			</div>
		</section>
		<section data-slot="card" class="ts-card">
			<header class="ts-card__header"><div class="ts-card__heading"><h3 class="ts-card__title">${c.cardCode}</h3><p class="ts-card__subtitle">${c.cardCodeSub}</p></div></header>
			<div class="ts-card__body stack">
				<div class="stack" style="gap:var(--ts-space-1-5)">
					<p class="cc-code-label">${c.codePlainLabel}</p>
					${codeBlock(l, { highlighted: false })}
				</div>
				<div class="stack" style="gap:var(--ts-space-1-5)">
					<p class="cc-code-label">${c.codeHostLabel}</p>
					${codeBlock(l, { highlighted: true })}
				</div>
				${apiCaption(l, c.apiCode)}
			</div>
		</section>
	</section>

	<div class="section-head"><h2>${c.secOrder}</h2><p>${c.secOrderSub}</p></div>
	<div class="cc-grid-2">
		<section data-slot="card" class="ts-card">
			<header class="ts-card__header"><div class="ts-card__heading"><h3 class="ts-card__title">${c.orderNoteTitle}</h3><p class="ts-card__subtitle">${c.orderNoteSub}</p></div></header>
			<div class="ts-card__body stack">
				<div class="ts-inline-edit" data-slot="inline-edit">
					<span class="ts-inline-edit__label">${c.noteRestLabel}</span>
					<button type="button" class="ts-inline-edit__view" title="${c.editHint}"><span>${c.noteRestVal}</span>${icon.edit}</button>
				</div>
				<div class="ts-inline-edit" data-slot="inline-edit" data-editing>
					<span class="ts-inline-edit__label">${c.noteEditLabel}</span>
					<div class="ts-inline-edit__editor">
						<input type="text" class="ts-input" data-slot="input" value="${c.noteEditVal}" aria-label="${c.noteEditLabel}"/>
						<button type="button" class="ts-button ts-button--solid ts-button--sm ts-button--icon-only" data-slot="button" aria-label="${c.save}">${icon.check}</button>
						<button type="button" class="ts-button ts-button--ghost ts-button--sm ts-button--icon-only" data-slot="button" aria-label="${c.cancel}">${icon.x}</button>
					</div>
				</div>
			</div>
		</section>
		<section data-slot="card" class="ts-card">
			<header class="ts-card__header"><div class="ts-card__heading"><h3 class="ts-card__title">SplitButton · ${c.exportLabel}</h3></div></header>
			<div class="ts-card__body">
				<div class="cc-menu-demo">
					${splitButton(l, { variant: "soft", open: true })}
					<div data-slot="menu-content" role="menu">
						${c.exportItems
							.map(
								(item, i) =>
									`${i === 3 ? '<div data-slot="menu-separator" role="separator"></div>' : ""}<div data-slot="menu-item" role="menuitem"${i === 0 ? " data-highlighted" : ""}>${item}</div>`,
							)
							.join("")}
					</div>
				</div>
			</div>
		</section>
	</div>

	<div class="section-head"><h2>${c.secSpecs}</h2><p>${c.secSpecsSub}</p></div>
	<div class="spec-grid">
		<article class="spec-cell">
			<h3>${c.specCopy}</h3>
			<div class="row-wrap">
				${copyButton(l, { copied: false, labeled: true })}
				${copyButton(l, { copied: true, labeled: true })}
				${copyButton(l, { copied: false, labeled: false })}
				${copyButton(l, { copied: true, labeled: false })}
			</div>
			${motionCaption(l === "ar" ? "تبديل الرمز" : "Icon swap", c.motionCopy)}
		</article>
		<article class="spec-cell">
			<h3>${c.specSplit}</h3>
			<div class="stack" style="justify-items:start">
				${splitButton(l, { variant: "solid" })}
				${splitButton(l, { variant: "soft" })}
				${splitButton(l, { variant: "solid", disabled: true })}
			</div>
			${motionCaption(l === "ar" ? "قائمة وضغط" : "Menu + press", c.motionSplit)}
		</article>
		<article class="spec-cell">
			<h3>${c.specInline}</h3>
			<div class="stack">
				<button type="button" class="ts-inline-edit__view is-hover"><span>${c.noteRestVal}</span>${icon.edit}</button>
				<div class="ts-inline-edit">
					<div class="ts-inline-edit__editor">
						<input type="text" class="ts-input" data-slot="input" aria-invalid="true" value="" aria-label="${c.noteEditLabel}"/>
						<button type="button" class="ts-button ts-button--solid ts-button--sm ts-button--icon-only" data-slot="button" aria-label="${c.save}">${icon.check}</button>
					</div>
					<p class="ts-inline-edit__err">${c.invalidMsg}</p>
				</div>
				<span class="ts-inline-edit__view is-disabled"><span>${c.disabledVal}</span></span>
			</div>
			${motionCaption(l === "ar" ? "تعديل في المكان" : "In-place edit", c.motionInline)}
		</article>
	</div>
</main>`;
}

const out = (name) => new URL(name, import.meta.url);
for (const [l, theme] of [["en", "light"], ["en", "dark"], ["ar", "light"]]) {
	writeFileSync(
		out(`code-and-copy-${l}-${theme}.html`),
		page({ title: `Code and copy comp (${l}, ${theme})`, locale: l, theme, css, body: body(l) }),
	);
}
