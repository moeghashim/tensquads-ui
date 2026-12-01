// Shared helpers, icons, squadmate loader and board layout CSS for v0.6-sdk-wraps comps.
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { fmt, icon as kitIcon, page, R, utc } from "../date-range/kit.mjs";

export { fmt, page, R, utc };

// Load real squadmate SVG drawings from packages/ui/src/squadmates.
const SRC = `${R}/packages/ui/src/squadmates`;
const tmp = mkdtempSync(`${tmpdir()}/sdk-wraps-`);
for (const f of ["mascots", "roster", "draw"]) {
	writeFileSync(`${tmp}/${f}.ts`, readFileSync(`${SRC}/${f}.ts`, "utf8").replaceAll('.js"', '.ts"'));
}
const { squadmateMarkup } = await import(`${tmp}/draw.ts`);
const { SQUADMATES } = await import(`${tmp}/roster.ts`);
const BY = Object.fromEntries(SQUADMATES.map((m) => [m.name.toLowerCase(), m]));

let uid = 0;
export function mate(slug, size = 32, state = "idle") {
	const n = ++uid;
	return squadmateMarkup(BY[slug].id, state, size).replaceAll(`sm-${slug}-`, `sm-${slug}${n}-`);
}

export const AR_MATES = {
	petra: "بترا",
	pisa: "بيزا",
	kyoto: "كيوتو",
	rio: "ريو",
	zurich: "زيورخ",
	giza: "الجيزة",
};

export const mateName = (slug, l) => (l === "ar" ? AR_MATES[slug] : BY[slug].name);

export const bdi = (text) => `<bdi dir="ltr">${text}</bdi>`;

export const icons = {
	...kitIcon,
	check:
		'<svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 8.5 6.5 11.5 12.5 4.5"/></svg>',
	minus:
		'<svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3.5 8h9"/></svg>',
	plus:
		'<svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M8 3.5v9M3.5 8h9"/></svg>',
	starFilled:
		'<svg aria-hidden="true" viewBox="0 0 20 20" fill="currentColor"><path d="M10 2.2l2.35 4.76 5.25.76-3.8 3.7.9 5.23L10 14.18l-4.7 2.47.9-5.23-3.8-3.7 5.25-.76L10 2.2z"/></svg>',
	starOutline:
		'<svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><path d="M10 2.5l2.25 4.56 5.03.73-3.64 3.55.86 5.01L10 13.98l-4.5 2.37.86-5.01-3.64-3.55 5.03-.73L10 2.5z"/></svg>',
	eye:
		'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 12s3.5-6.5 9.5-6.5S21.5 12 21.5 12s-3.5 6.5-9.5 6.5S2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/></svg>',
	eyeOff:
		'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3l18 18M10.6 10.6a2.8 2.8 0 0 0 3.8 3.8M6.2 6.6C4 8.2 2.5 12 2.5 12s3.5 6.5 9.5 6.5c1.8 0 3.4-.5 4.8-1.3M9.9 5.7c.7-.1 1.4-.2 2.1-.2 6 0 9.5 6.5 9.5 6.5a17 17 0 0 1-2.5 3.4"/></svg>',
	clock:
		'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
	upload:
		'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V4m-4.5 4.5L12 4l4.5 4.5M4.5 16.5v2a1.5 1.5 0 0 0 1.5 1.5h12a1.5 1.5 0 0 0 1.5-1.5v-2"/></svg>',
	file:
		'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3.5H7a1.5 1.5 0 0 0-1.5 1.5v14A1.5 1.5 0 0 0 7 20.5h10a1.5 1.5 0 0 0 1.5-1.5V8l-4.5-4.5z"/><path d="M14 3.5V8h4.5"/></svg>',
	folder:
		'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 7A1.5 1.5 0 0 1 5 5.5h4.2l2 2H19A1.5 1.5 0 0 1 20.5 9v8.5A1.5 1.5 0 0 1 19 19H5a1.5 1.5 0 0 1-1.5-1.5V7z"/></svg>',
	folderOpen:
		'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 7A1.5 1.5 0 0 1 5 5.5h4.2l2 2H19A1.5 1.5 0 0 1 20.5 9v1.5H5.2L3.5 17.5V7z"/><path d="M5.2 10.5h15.3l-1.7 7a1.5 1.5 0 0 1-1.5 1.5H5a1.5 1.5 0 0 1-1.5-1.5l1.7-7z"/></svg>',
	info:
		'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg>',
	checkCircle:
		'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="m8.5 12.2 2.3 2.3 4.7-5"/></svg>',
	warning:
		'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M10.7 4.4 2.8 18a1.5 1.5 0 0 0 1.3 2.2h15.8a1.5 1.5 0 0 0 1.3-2.2L13.3 4.4a1.5 1.5 0 0 0-2.6 0z"/><path d="M12 9.5v4.5M12 17h.01"/></svg>',
	danger:
		'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="m14.8 9.2-5.6 5.6M9.2 9.2l5.6 5.6"/></svg>',
	filter:
		'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6h16M7 12h10M10 18h4"/></svg>',
	more:
		'<svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><circle cx="6" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="18" cy="12" r="1.5"/></svg>',
};

// Shared comp-board stylesheet. Tokens only, logical CSS properties, mobile-safe at 390px.
export const boardCss = `
.board{max-inline-size:76rem;margin-inline:auto;padding:var(--ts-space-12) var(--ts-space-6) var(--ts-space-16)}
.board__eyebrow{margin:0 0 var(--ts-space-2);color:var(--ts-text-secondary);font-size:var(--ts-text-xs-font-size);line-height:var(--ts-text-xs-line-height);font-weight:600;letter-spacing:0.06em;text-transform:uppercase}
.board__title{margin:0;color:var(--ts-text-emphasis);font-family:var(--ts-heading-2xl-font-family);font-size:var(--ts-heading-2xl-font-size);line-height:var(--ts-heading-2xl-line-height);font-weight:var(--ts-heading-2xl-font-weight);letter-spacing:var(--ts-heading-2xl-letter-spacing)}
.board__lead{max-inline-size:64ch;margin:var(--ts-space-3) 0 var(--ts-space-8);color:var(--ts-text-secondary);font-size:var(--ts-text-md-font-size);line-height:var(--ts-text-md-line-height)}
.section{margin-block-end:var(--ts-space-8)}
.section__head{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:var(--ts-space-2);margin-block-end:var(--ts-space-3)}
.section__title{margin:0;color:var(--ts-text-emphasis);font-family:var(--ts-heading-xs-font-family);font-size:var(--ts-heading-xs-font-size);line-height:var(--ts-heading-xs-line-height);font-weight:var(--ts-heading-xs-font-weight)}
.section__meta{margin:0;color:var(--ts-text-secondary);font-size:var(--ts-text-xs-font-size);line-height:var(--ts-text-xs-line-height)}
.spec-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:var(--ts-space-4)}
.spec-grid--2{grid-template-columns:repeat(2,minmax(0,1fr))}
.spec-grid--4{grid-template-columns:repeat(4,minmax(0,1fr))}
.cell{min-inline-size:0;padding:var(--ts-space-5);border:1px solid var(--ts-border-subtle);border-radius:var(--ts-radius-2xl);background:var(--ts-panel);display:grid;align-content:start;gap:var(--ts-space-3)}
.cell__label{margin:0;color:var(--ts-text-secondary);font-size:var(--ts-text-xs-font-size);line-height:var(--ts-text-xs-line-height);font-weight:600;letter-spacing:0.04em;text-transform:uppercase}
.wide{min-inline-size:0;padding:var(--ts-space-6);border:1px solid var(--ts-border-subtle);border-radius:var(--ts-radius-2xl);background:var(--ts-panel);display:grid;gap:var(--ts-space-4)}
.stack{display:grid;gap:var(--ts-space-3);min-inline-size:0}
.row{display:flex;flex-wrap:wrap;align-items:center;gap:var(--ts-space-2);min-inline-size:0}
.motion-note{margin:var(--ts-space-2-5) 0 0;padding:var(--ts-space-2) var(--ts-space-3);border-radius:var(--ts-radius-md);background:var(--ts-surface-secondary);color:var(--ts-text-secondary);font-size:var(--ts-text-xs-font-size);line-height:var(--ts-text-xs-line-height)}
.motion-note strong{color:var(--ts-text-emphasis);font-weight:600}
.motion-note code{font-family:var(--ts-font-mono);font-size:var(--ts-text-xs-font-size);color:var(--ts-text-emphasis)}
.spec-note{margin:var(--ts-space-2-5) 0 0;color:var(--ts-text-secondary);font-size:var(--ts-text-xs-font-size);line-height:var(--ts-text-xs-line-height)}
.spec-note strong{color:var(--ts-text-emphasis);font-weight:600}
.spec-note code{font-family:var(--ts-font-mono);font-size:var(--ts-text-xs-font-size);color:var(--ts-text-emphasis)}
.err-msg{margin:var(--ts-space-1) 0 0;color:var(--ts-danger-text);font-size:var(--ts-text-xs-font-size);line-height:var(--ts-text-xs-line-height)}
[data-theme="dark"] .err-msg{color:var(--ts-red-200)}
.help-msg{margin:var(--ts-space-1) 0 0;color:var(--ts-text-secondary);font-size:var(--ts-text-xs-font-size);line-height:var(--ts-text-xs-line-height)}
.field-stack{display:grid;gap:var(--ts-space-1-5);min-inline-size:0}
.field-lbl{color:var(--ts-text-emphasis);font-family:var(--ts-field-label-font-family);font-size:var(--ts-field-label-font-size);line-height:var(--ts-field-label-line-height);font-weight:500}
.is-focus-ring{outline:2px solid var(--ts-ring);outline-offset:2px}
.tabular{font-variant-numeric:tabular-nums}
.flip-rtl{}
[dir="rtl"] .flip-rtl{transform:scaleX(-1)}
.demo-shell{border:1px solid var(--ts-panel-border);border-radius:var(--ts-radius-2xl);background:var(--ts-surface);padding:var(--ts-space-6);display:grid;gap:var(--ts-space-5);min-inline-size:0}
.demo-head{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:var(--ts-space-3);padding-block-end:var(--ts-space-4);border-block-end:1px solid var(--ts-border-subtle)}
.demo-head h3{margin:0;color:var(--ts-text-emphasis);font-size:var(--ts-heading-sm-font-size);line-height:var(--ts-heading-sm-line-height);font-weight:600}
.demo-head p{margin:var(--ts-space-1) 0 0;color:var(--ts-text-secondary);font-size:var(--ts-text-sm-font-size);line-height:var(--ts-text-sm-line-height)}
.demo-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--ts-space-5);min-inline-size:0}
.demo-foot{display:flex;flex-wrap:wrap;align-items:center;justify-content:flex-end;gap:var(--ts-space-2);padding-block-start:var(--ts-space-4);border-block-start:1px solid var(--ts-border-subtle)}
@media (max-width: 56rem){
  .spec-grid,.spec-grid--2,.spec-grid--4,.demo-grid{grid-template-columns:minmax(0,1fr)}
}
@media (max-width: 32rem){
  .board{padding:var(--ts-space-6) var(--ts-space-4) var(--ts-space-12)}
  .cell,.wide,.demo-shell{padding:var(--ts-space-4)}
}
`;

export function motionNote(l, textEn, textAr) {
	const label = l === "ar" ? "حركة D36:" : "D36 motion:";
	return `<p class="motion-note"><strong>${label}</strong> ${l === "ar" ? textAr : textEn}</p>`;
}

export function specNote(l, textEn, textAr) {
	return `<p class="spec-note">${l === "ar" ? textAr : textEn}</p>`;
}

export function writeBatch(metaUrl, slug, titlePrefix, css, bodyFn) {
	const out = (name) => new URL(name, metaUrl);
	for (const [l, theme] of [
		["en", "light"],
		["en", "dark"],
		["ar", "light"],
	]) {
		writeFileSync(
			out(`${slug}-${l}-${theme}.html`),
			page({
				title: `${titlePrefix} (${l}, ${theme})`,
				locale: l,
				theme,
				css: `${boardCss}\n${css}`,
				body: bodyFn(l),
			}),
		);
	}
}
