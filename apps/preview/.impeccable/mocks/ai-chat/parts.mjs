// Shared helpers for the v0.6-ai-chat design comps (task 001, D38).
// Reuses date-range/kit.mjs so every comp inlines real library CSS, fonts and tokens.
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { fmt, page as kitPage, R } from "../date-range/kit.mjs";

export { fmt, R };

const SRC = `${R}/packages/ui/src/squadmates`;
const tmp = mkdtempSync(`${tmpdir()}/ai-chat-`);
for (const f of ["mascots", "roster", "draw"]) {
	writeFileSync(`${tmp}/${f}.ts`, readFileSync(`${SRC}/${f}.ts`, "utf8").replaceAll('.js"', '.ts"'));
}
const { squadmateMarkup } = await import(`${tmp}/draw.ts`);
const { SQUADMATES } = await import(`${tmp}/roster.ts`);
const BY = Object.fromEntries(SQUADMATES.map((m) => [m.name.toLowerCase(), m]));

let uid = 0;
export function mate(slug, size, state = "idle") {
	const n = ++uid;
	return squadmateMarkup(BY[slug].id, state, size).replaceAll(`sm-${slug}-`, `sm-${slug}${n}-`);
}

export const AR_NAMES = {
	petra: "بترا",
	pisa: "بيزا",
	kyoto: "كيوتو",
	rio: "ريو",
	zurich: "زيورخ",
	giza: "الجيزة",
};

export const mateName = (slug, locale) => (locale === "ar" ? AR_NAMES[slug] : BY[slug].name);

const monoB64 = readFileSync(`${R}/packages/ui/src/fonts/jetbrains-mono/JetBrainsMono-Regular.woff2`).toString("base64");
const monoFontCss = `@font-face{font-family:"JetBrains Mono";src:url(data:font/woff2;base64,${monoB64}) format("woff2");font-weight:400}`;

export const icon = {
	send: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5m-6 6 6-6 6 6"/></svg>',
	thumbUp: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M7 11v9H4a1 1 0 0 1-1-1v-7a1 1 0 0 1 1-1h3Zm0 0 3.2-6.4A1.8 1.8 0 0 1 13.5 5.4V9h5.2a2 2 0 0 1 2 2.3l-1.1 7a2 2 0 0 1-2 1.7H7"/></svg>',
	thumbDown: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M17 13V4h3a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1h-3Zm0 0-3.2 6.4a1.8 1.8 0 0 1-3.3-.8V15H5.3a2 2 0 0 1-2-2.3l1.1-7a2 2 0 0 1 2-1.7H17"/></svg>',
	copy: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
	check: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
	x: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
	prev: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m14.5 6-6 6 6 6"/></svg>',
	next: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m9.5 6 6 6-6 6"/></svg>',
	chevronDown: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m7 10 5 5 5-5"/></svg>',
	external: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M14 5h5v5M10 14 19 5M19 13v5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h5"/></svg>',
	edit: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M16.5 4.5a2.1 2.1 0 0 1 3 3L8 19l-4 1 1-4 11.5-11.5Z"/></svg>',
	clock: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7.5V12l3 1.8"/></svg>',
	download: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11m-5-5 5 5 5-5M5 19h14"/></svg>',
	fileText: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Z"/><path d="M14 3v5h5M9 13h6M9 17h4"/></svg>',
	barChart: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 20v-6M12 20V8M19 20v-9M3 20h18"/></svg>',
	shield: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 5 6v6c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6l-7-3Z"/></svg>',
	inbox: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 13V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v7m-16 0h4.5l1.5 2.5h4l1.5-2.5H20m-16 0v5a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5"/></svg>',
	code: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="m8 8-4 4 4 4M16 8l4 4-4 4M14 4l-4 16"/></svg>',
	key: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="8.5" cy="12" r="4"/><path d="M12.5 12H21m-3 0v3m-3-3v2"/></svg>',
	refresh: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11a8 8 0 0 0-14.5-4.5M4 4v4.5h4.5M4 13a8 8 0 0 0 14.5 4.5M20 20v-4.5h-4.5"/></svg>',
};

export const boardCss = `
${monoFontCss}
.board{max-inline-size:84rem;margin-inline:auto;padding:var(--ts-space-10) var(--ts-space-6) var(--ts-space-16)}
.eyebrow{margin:0 0 var(--ts-space-2);color:var(--ts-text-secondary);font-size:var(--ts-text-xs-font-size);line-height:var(--ts-text-xs-line-height);font-weight:600;letter-spacing:.06em;text-transform:uppercase}
.board > h1{margin:0;color:var(--ts-text-emphasis);font-size:var(--ts-heading-2xl-font-size);line-height:var(--ts-heading-2xl-line-height);font-weight:600;letter-spacing:var(--ts-heading-2xl-letter-spacing)}
.lead{max-inline-size:66ch;margin:var(--ts-space-3) 0 var(--ts-space-8);color:var(--ts-text-secondary);font-size:var(--ts-text-md-font-size);line-height:var(--ts-text-md-line-height)}
.section-head{margin:var(--ts-space-10) 0 var(--ts-space-4);display:flex;align-items:baseline;justify-content:space-between;gap:var(--ts-space-3);flex-wrap:wrap}
.section-head h2{margin:0;color:var(--ts-text-emphasis);font-size:var(--ts-heading-sm-font-size);line-height:var(--ts-heading-sm-line-height);font-weight:600;letter-spacing:var(--ts-heading-sm-letter-spacing)}
.section-head p{margin:0;color:var(--ts-text-secondary);font-size:var(--ts-text-sm-font-size);line-height:var(--ts-text-sm-line-height)}
.spec-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:var(--ts-space-4)}
.spec-grid--2{grid-template-columns:repeat(2,minmax(0,1fr))}
.spec-cell{min-inline-size:0;padding:var(--ts-space-5);border:1px solid var(--ts-border-subtle);border-radius:var(--ts-radius-xl);background:var(--ts-panel);display:grid;align-content:start;gap:var(--ts-space-4)}
.spec-cell > h3{margin:0;color:var(--ts-text-secondary);font-size:var(--ts-text-xs-font-size);line-height:var(--ts-text-xs-line-height);font-weight:600;letter-spacing:.04em;text-transform:uppercase}
.spec-caption{margin:0;padding:var(--ts-space-2-5) var(--ts-space-3);border-radius:var(--ts-radius-md);background:var(--ts-surface-secondary);color:var(--ts-text-secondary);font-size:var(--ts-text-xs-font-size);line-height:var(--ts-text-xs-line-height)}
.spec-caption strong{color:var(--ts-text-emphasis);font-weight:600}
.spec-caption code{display:inline-block;max-inline-size:100%;font-family:var(--ts-font-mono);font-size:var(--ts-text-xs-font-size);color:var(--ts-text-emphasis);direction:ltr;unicode-bidi:isolate;overflow-wrap:anywhere}
.spec-notes{margin:var(--ts-space-4) 0 0;padding-inline-start:var(--ts-space-5);color:var(--ts-text-secondary);font-size:var(--ts-text-sm-font-size);line-height:var(--ts-text-sm-line-height)}
.spec-notes li+li{margin-block-start:var(--ts-space-2)}
.spec-notes code{font-family:var(--ts-font-mono);font-size:var(--ts-text-xs-font-size);color:var(--ts-text-emphasis);background:var(--ts-surface-secondary);padding:var(--ts-space-0-5) var(--ts-space-1);border-radius:var(--ts-radius-xs);direction:ltr;unicode-bidi:isolate}
.row-wrap{display:flex;flex-wrap:wrap;align-items:center;gap:var(--ts-space-2)}
.stack{display:grid;gap:var(--ts-space-3);min-inline-size:0}
.flip-rtl svg{display:block}
[dir="rtl"] .flip-rtl svg{transform:scaleX(-1)}
@media (max-width:64rem){
	.spec-grid{grid-template-columns:repeat(2,minmax(0,1fr))}
}
@media (max-width:44rem){
	.board{padding:var(--ts-space-6) var(--ts-space-4) var(--ts-space-12)}
	.board > h1{font-size:var(--ts-heading-xl-font-size);line-height:var(--ts-heading-xl-line-height)}
	.spec-grid,.spec-grid--2{grid-template-columns:minmax(0,1fr)}
}
`;

export const motionCaption = (recipe, detail) =>
	`<p class="spec-caption"><strong>D36 · ${recipe}:</strong> ${detail}</p>`;

export const apiCaption = (locale, detail) =>
	`<p class="spec-caption"><strong>${locale === "ar" ? "الواجهة البرمجية" : "API"}:</strong> ${detail}</p>`;

export const page = ({ title, locale, theme, css, body }) =>
	kitPage({ title, locale, theme, css: `${boardCss}\n${css}`, body });
