// Shared kit for agent-ops design comps (v0.7-agent-ops 001, PLAN.md D42).
// Reuses date-range/kit.mjs for fonts, tokens.css, library CSS and locale formatters.
import { readFileSync } from "node:fs";
import { fmt, page, R } from "../date-range/kit.mjs";

export { fmt, page, R };

const mascotCache = new Map();
export function mascotDataUri(slug) {
	if (!mascotCache.has(slug)) {
		const raw = readFileSync(`${R}/design/mascots/svg/${slug}.svg`, "utf8");
		mascotCache.set(slug, `data:image/svg+xml;base64,${Buffer.from(raw).toString("base64")}`);
	}
	return mascotCache.get(slug);
}

export const SQUAD = {
	petra: { en: "Petra", ar: "بترا", roleEn: "Lead", roleAr: "القائدة" },
	pisa: { en: "Pisa", ar: "بيزا", roleEn: "Orders", roleAr: "الطلبات" },
	kyoto: { en: "Kyoto", ar: "كيوتو", roleEn: "Support", roleAr: "الدعم" },
	rio: { en: "Rio", ar: "ريو", roleEn: "Marketing", roleAr: "التسويق" },
	zurich: { en: "Zurich", ar: "زيورخ", roleEn: "Finance", roleAr: "المالية" },
	giza: { en: "Giza", ar: "الجيزة", roleEn: "Inventory", roleAr: "المخزون" },
};

export function squadAvatar(slug, locale, size = 28) {
	const m = SQUAD[slug];
	const name = locale === "ar" ? m.ar : m.en;
	return `<span class="ao-avatar" style="inline-size:${size}px;block-size:${size}px"><img src="${mascotDataUri(slug)}" alt="${name}" width="${size}" height="${size}"></span>`;
}

// Format a duration like "0:14" or "1:28" with Arabic-Indic digits in ar.
export function fmtTimer(mins, secs, locale) {
	const m = fmt.num(mins, locale);
	const s = secs < 10 ? `${fmt.num(0, locale)}${fmt.num(secs, locale)}` : fmt.num(secs, locale);
	return `<bdi dir="ltr">${m}:${s}</bdi>`;
}

export function fmtPercent(n, locale) {
	return locale === "ar" ? `${fmt.num(n, "ar")}٪` : `${n}%`;
}

// Crisp 16px stroke icons, neutral stroke="currentColor", no copied third-party paths.
export const ico = {
	pulse: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12h4l2.5-6 4 12 2.5-6H21"/></svg>',
	check: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5 9.5 17 19 7.5"/></svg>',
	pause: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><path d="M9 6v12M15 6v12"/></svg>',
	play: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 6.5v11l9-5.5-9-5.5Z"/></svg>',
	close: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><path d="M7 7l10 10M17 7 7 17"/></svg>',
	retry: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12a8 8 0 1 1 2.3 5.6"/><path d="M4 7v5h5"/></svg>',
	grip: '<svg viewBox="0 0 16 16" width="14" height="14" fill="currentColor" aria-hidden="true"><circle cx="5.5" cy="4" r="1.2"/><circle cx="10.5" cy="4" r="1.2"/><circle cx="5.5" cy="8" r="1.2"/><circle cx="10.5" cy="8" r="1.2"/><circle cx="5.5" cy="12" r="1.2"/><circle cx="10.5" cy="12" r="1.2"/></svg>',
	alert: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4 3.5 19h17L12 4Z"/><path d="M12 10v4M12 17h.01"/></svg>',
	skip: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 6.5v11l7.5-5.5L6 6.5Z"/><path d="M17 6.5v11"/></svg>',
	arrow: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14m-5-5 5 5-5 5"/></svg>',
	image: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><circle cx="9" cy="10" r="1.5"/><path d="m20.5 16-4.5-4.5-5 5-2.5-2.5L3.5 19"/></svg>',
	video: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="5.5" width="13" height="13" rx="2"/><path d="m16.5 10 4-2.5v9l-4-2.5"/></svg>',
	audio: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 10v4M8 7v10M12 4v16M16 7v10M20 10v4"/></svg>',
	undo: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 7 4 11l4 4"/><path d="M4 11h11a5 5 0 1 1 0 10h-3"/></svg>',
	spark: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v4M12 17v4M3 12h4M17 12h4M6.3 6.3l2.8 2.8M14.9 14.9l2.8 2.8M17.7 6.3l-2.8 2.8M9.1 14.9l-2.8 2.8"/></svg>',
	clock: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
	branch: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="6" cy="6" r="2.2"/><circle cx="18" cy="8" r="2.2"/><circle cx="18" cy="18" r="2.2"/><path d="M8.2 6H12a2 2 0 0 1 2 2v8a2 2 0 0 0 2 2h0M14 8h1.8"/></svg>',
	tool: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.5 6.5a4 4 0 0 0 5 5l-8.8 8.8a2 2 0 0 1-2.8-2.8l8.8-8.8a4 4 0 0 0-2.2-2.2Z"/></svg>',
	chevron: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m7 10 5 5 5-5"/></svg>',
};

export const btn = (cls, label, attrs = "") =>
	`<button type="button" class="ts-button ${cls}" data-slot="button" ${attrs}>${label}</button>`;

export const badge = (tone, label) =>
	`<span class="ts-badge ts-badge--${tone}" data-slot="badge">${label}</span>`;

export function motionBlock(locale, items) {
	const heading = locale === "ar" ? "حركة D36" : "D36 motion";
	const rmLabel = locale === "ar" ? "الحركة المخففة" : "Reduced motion";
	return `<section class="ao-section">
	<h2 class="ao-sec-title">${heading}</h2>
	<div class="ao-motion-grid">${items
		.map(
			({ name, recipe, tokens, reduced }) =>
				`<article class="ao-motion-card">
					<div class="ao-motion-card__head"><strong>${name}</strong><span class="ao-motion-card__recipe">${recipe}</span></div>
					<div class="ao-motion-card__tokens">${tokens.map((tok) => `<code dir="ltr">${tok}</code>`).join("")}</div>
					<p class="ao-motion-card__rm"><span>${rmLabel}:</span> ${reduced}</p>
				</article>`,
		)
		.join("")}</div>
</section>`;
}

export function phoneSection(locale, title, inner) {
	const label = locale === "ar" ? "معاينة الهاتف · ٣٩٠ بكسل" : "Phone view · 390 px";
	return `<section class="ao-section">
	<h2 class="ao-sec-title">${title ?? label}</h2>
	<div class="ao-phone-wrap">
		<div class="ao-phone">
			<div class="ao-phone__bar"><span>${locale === "ar" ? "مساحة عمل المتجر" : "Store workspace"}</span><span class="ao-phone__pill"></span></div>
			<div class="ao-phone__body">${inner}</div>
		</div>
	</div>
</section>`;
}

export function boardHeader(locale, { eyebrow, title, lead }) {
	return `<header class="ao-head">
	<p class="ao-eyebrow">${eyebrow}</p>
	<h1>${title}</h1>
	<p class="ao-lead">${lead}</p>
</header>`;
}

export const sharedCss = `
.ao-board{max-inline-size:76rem;margin-inline:auto;padding:var(--ts-space-10) var(--ts-space-6) var(--ts-space-16)}
.ao-head{margin-block-end:var(--ts-space-8)}
.ao-eyebrow{margin:0 0 var(--ts-space-2);color:var(--ts-text-secondary);font-size:var(--ts-text-xs-font-size);font-weight:600;letter-spacing:var(--ts-small-caps-md-letter-spacing);text-transform:uppercase}
.ao-head h1{margin:0;color:var(--ts-text-emphasis);font-size:var(--ts-heading-2xl-font-size);line-height:var(--ts-heading-2xl-line-height);font-weight:var(--ts-heading-2xl-font-weight);letter-spacing:var(--ts-heading-2xl-letter-spacing)}
.ao-lead{max-inline-size:64ch;margin:var(--ts-space-3) 0 0;color:var(--ts-text-secondary);font-size:var(--ts-text-md-font-size);line-height:var(--ts-text-md-line-height)}
.ao-section{margin-block-end:var(--ts-space-8)}
.ao-sec-title{margin:0 0 var(--ts-space-4);color:var(--ts-text-secondary);font-size:var(--ts-small-caps-md-font-size);font-weight:var(--ts-small-caps-md-font-weight);letter-spacing:var(--ts-small-caps-md-letter-spacing);text-transform:uppercase}
.ao-grid-2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--ts-space-5);align-items:start}
.ao-grid-3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:var(--ts-space-5);align-items:start}
.ao-panel{min-inline-size:0;padding:var(--ts-space-5);border:1px solid var(--ts-border-subtle);border-radius:var(--ts-radius-2xl);background:var(--ts-panel)}
.ao-panel__cap{margin:0 0 var(--ts-space-3);color:var(--ts-text-secondary);font-size:var(--ts-text-xs-font-size);font-weight:600}
.ao-avatar{display:inline-grid;place-items:center;flex:none;border-radius:var(--ts-radius-full);background:var(--ts-surface-secondary);border:1px solid var(--ts-border-subtle);overflow:hidden}
.ao-avatar img{display:block;inline-size:100%;block-size:100%;object-fit:contain}
.ao-tabs{display:inline-flex;flex-wrap:wrap;gap:var(--ts-space-1);max-inline-size:100%;padding:var(--ts-space-0-5);border-radius:var(--ts-radius-full);background:var(--ts-segmented-track)}
.ao-tab{display:inline-flex;align-items:center;gap:var(--ts-space-1-5);block-size:var(--ts-control-sm);padding-inline:var(--ts-space-3);border:0;border-radius:var(--ts-radius-full);background:transparent;color:var(--ts-text-secondary);font-family:var(--ts-font-sans);font-size:var(--ts-text-xs-font-size);font-weight:500;cursor:pointer;white-space:nowrap}
.ao-tab[aria-pressed="true"]{background:var(--ts-segmented-thumb);color:var(--ts-text-emphasis);box-shadow:var(--ts-shadow-100);font-weight:600}
.ao-tab__count{color:var(--ts-text-tertiary);font-variant-numeric:tabular-nums}
.ao-tab[aria-pressed="true"] .ao-tab__count{color:var(--ts-text-secondary)}
.ao-dot{display:inline-block;inline-size:var(--ts-space-2);block-size:var(--ts-space-2);border-radius:var(--ts-radius-full);flex:none}
.ao-dot--running{background:var(--ts-info-solid)}
.ao-dot--needs{background:var(--ts-warning-solid)}
.ao-dot--done{background:var(--ts-success-solid)}
.ao-dot--failed{background:var(--ts-danger-solid)}
.ao-dot--paused{background:var(--ts-gray-400)}
.ao-num{font-variant-numeric:tabular-nums}
.ao-mono{font-family:var(--ts-font-mono);font-size:var(--ts-text-xs-font-size)}
.ao-spin{display:inline-block;inline-size:var(--ts-icon-sm);block-size:var(--ts-icon-sm);border-radius:var(--ts-radius-full);border:2px solid var(--ts-border);border-inline-start-color:var(--ts-info-solid);flex:none}
.ao-check{display:inline-grid;place-items:center;inline-size:var(--ts-icon-lg);block-size:var(--ts-icon-lg);border-radius:var(--ts-radius-full);background:var(--ts-success-surface);color:var(--ts-success-surface-text);flex:none}
.ao-check svg{inline-size:var(--ts-icon-xs);block-size:var(--ts-icon-xs)}
.ao-fail-mark{display:inline-grid;place-items:center;inline-size:var(--ts-icon-lg);block-size:var(--ts-icon-lg);border-radius:var(--ts-radius-full);background:var(--ts-danger-surface);color:var(--ts-danger-surface-text);flex:none}
.ao-fail-mark svg{inline-size:var(--ts-icon-xs);block-size:var(--ts-icon-xs)}
.ao-bar{inline-size:100%;block-size:var(--ts-space-1-5);border-radius:var(--ts-radius-full);background:var(--ts-surface-tertiary);overflow:hidden}
.ao-bar__fill{display:block;block-size:100%;border-radius:var(--ts-radius-full);background:var(--ts-primary-solid)}
.ao-bar__fill--info{background:var(--ts-info-solid)}
.ao-bar__fill--success{background:var(--ts-success-solid)}
.ao-bar__fill--warning{background:var(--ts-warning-solid)}
.ao-bar__fill--danger{background:var(--ts-danger-solid)}
.ao-bar__fill--paused{background:var(--ts-gray-400)}
.ao-ctx{display:grid;grid-template-columns:13rem minmax(0,1fr);border:1px solid var(--ts-border-subtle);border-radius:var(--ts-radius-2xl);background:var(--ts-canvas);overflow:hidden}
.ao-ctx__nav{padding:var(--ts-space-4);border-inline-end:1px solid var(--ts-border-subtle);display:grid;align-content:start;gap:var(--ts-space-3)}
.ao-ctx__brand{display:flex;align-items:center;gap:var(--ts-space-2);font-size:var(--ts-text-sm-font-size);font-weight:600;color:var(--ts-text-emphasis)}
.ao-ctx__mark{display:grid;place-items:center;inline-size:var(--ts-control-sm);block-size:var(--ts-control-sm);border-radius:var(--ts-radius-md);background:var(--ts-primary-solid);color:var(--ts-text-inverse);font-size:var(--ts-text-xs-font-size);font-weight:600}
.ao-ctx__links{display:grid;gap:var(--ts-space-0-5);margin:0;padding:0;list-style:none}
.ao-ctx__links li{padding:var(--ts-space-1-5) var(--ts-space-2-5);border-radius:var(--ts-radius-md);color:var(--ts-text-secondary);font-size:var(--ts-text-sm-font-size)}
.ao-ctx__links li[aria-current="page"]{background:var(--ts-alpha-08);color:var(--ts-text-emphasis);font-weight:500}
.ao-ctx__squad{display:grid;gap:var(--ts-space-1-5);padding-block-start:var(--ts-space-3);border-block-start:1px solid var(--ts-border-subtle)}
.ao-ctx__squad-item{display:flex;align-items:center;gap:var(--ts-space-2);font-size:var(--ts-text-xs-font-size);color:var(--ts-text-secondary)}
.ao-ctx__squad-item strong{color:var(--ts-text-emphasis);font-weight:500}
.ao-ctx__main{min-inline-size:0;padding:var(--ts-space-6);background:var(--ts-panel)}
.ao-ctx__head{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:var(--ts-space-3);margin-block-end:var(--ts-space-5)}
.ao-ctx__head h3{margin:0;color:var(--ts-text-emphasis);font-size:var(--ts-heading-md-font-size);line-height:var(--ts-heading-md-line-height);font-weight:600}
.ao-ctx__head p{margin:var(--ts-space-1) 0 0;color:var(--ts-text-secondary);font-size:var(--ts-text-sm-font-size)}
.ao-phone-wrap{display:flex;justify-content:flex-start}
.ao-phone{inline-size:min(100%, 390px);border:1px solid var(--ts-border-strong);border-radius:var(--ts-radius-3xl);background:var(--ts-canvas);box-shadow:var(--ts-shadow-300);overflow:hidden}
.ao-phone__bar{display:flex;align-items:center;justify-content:space-between;padding:var(--ts-space-3) var(--ts-space-4);border-block-end:1px solid var(--ts-border-subtle);background:var(--ts-surface);color:var(--ts-text-emphasis);font-size:var(--ts-text-xs-font-size);font-weight:600}
.ao-phone__pill{inline-size:var(--ts-space-10);block-size:var(--ts-space-1);border-radius:var(--ts-radius-full);background:var(--ts-border-strong)}
.ao-phone__body{padding:var(--ts-space-3);display:grid;gap:var(--ts-space-3)}
.ao-motion-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,17rem),1fr));gap:var(--ts-space-3)}
.ao-motion-card{display:grid;gap:var(--ts-space-2);padding:var(--ts-space-4);border:1px solid var(--ts-border-subtle);border-radius:var(--ts-radius-xl);background:var(--ts-surface)}
.ao-motion-card__head{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:var(--ts-space-2)}
.ao-motion-card__head strong{color:var(--ts-text-emphasis);font-size:var(--ts-text-sm-font-size);font-weight:600}
.ao-motion-card__recipe{color:var(--ts-text-secondary);font-size:var(--ts-text-xs-font-size)}
.ao-motion-card__tokens{display:flex;flex-wrap:wrap;gap:var(--ts-space-1)}
.ao-motion-card__tokens code{padding:var(--ts-space-0-5) var(--ts-space-1-5);border-radius:var(--ts-radius-xs);background:var(--ts-surface-secondary);color:var(--ts-text);font-family:var(--ts-font-mono);font-size:var(--ts-text-2xs-font-size)}
.ao-motion-card__rm{margin:0;color:var(--ts-text-secondary);font-size:var(--ts-text-xs-font-size);line-height:var(--ts-text-xs-line-height)}
.ao-motion-card__rm span{color:var(--ts-text-emphasis);font-weight:500}
[dir="rtl"] .ao-flip-rtl svg{transform:scaleX(-1)}
@media (max-width: 56rem){
	.ao-board{padding:var(--ts-space-6) var(--ts-space-4) var(--ts-space-12)}
	.ao-grid-2,.ao-grid-3{grid-template-columns:minmax(0,1fr)}
	.ao-ctx{grid-template-columns:minmax(0,1fr)}
	.ao-ctx__nav{border-inline-end:0;border-block-end:1px solid var(--ts-border-subtle)}
	.ao-ctx__main{padding:var(--ts-space-4)}
}
@media (max-width: 30rem){
	.ao-board{padding:var(--ts-space-4) var(--ts-space-3) var(--ts-space-10)}
	.ao-panel{padding:var(--ts-space-3)}
	.ao-head h1{font-size:var(--ts-heading-xl-font-size);line-height:var(--ts-heading-xl-line-height)}
}
`;

export function workspaceShell(locale, { active, title, subtitle, action = "", content }) {
	const ar = locale === "ar";
	const nav = ar
		? ["الرئيسية", "العمليات الحية", "الطلبات", "المنتجات", "سير العمل"]
		: ["Home", "Operations", "Orders", "Products", "Workflows"];
	const squad = ["petra", "pisa", "zurich", "giza"];
	return `<div class="ao-ctx">
	<aside class="ao-ctx__nav">
		<div class="ao-ctx__brand"><span class="ao-ctx__mark">ts</span><span>${ar ? "مساحة عمل المتجر" : "Store workspace"}</span></div>
		<ul class="ao-ctx__links">${nav.map((label, i) => `<li${i === active ? ' aria-current="page"' : ""}>${label}</li>`).join("")}</ul>
		<div class="ao-ctx__squad">${squad
			.map((s) => `<div class="ao-ctx__squad-item">${squadAvatar(s, locale, 22)}<strong>${ar ? SQUAD[s].ar : SQUAD[s].en}</strong><span>${ar ? SQUAD[s].roleAr : SQUAD[s].roleEn}</span></div>`)
			.join("")}</div>
	</aside>
	<div class="ao-ctx__main">
		<div class="ao-ctx__head"><div><h3>${title}</h3><p>${subtitle}</p></div>${action}</div>
		${content}
	</div>
</div>`;
}
