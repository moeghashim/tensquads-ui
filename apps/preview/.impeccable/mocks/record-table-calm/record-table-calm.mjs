// RecordTable "Calm" direction design comps generator.
// Run: node apps/preview/.impeccable/mocks/record-table-calm/record-table-calm.mjs
// Writes 10 static HTML files (9 comp pages + index.html) into this folder.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { fmt, R } from "../date-range/kit.mjs";
import { mateName } from "../site/parts.mjs";

const DIR = new URL(".", import.meta.url).pathname;
mkdirSync(DIR, { recursive: true });

const read = (p) => readFileSync(`${R}/${p}`, "utf8");
const b64 = (p) => readFileSync(`${R}/${p}`).toString("base64");

// ---------------------------------------------------------------------------
// Load real ICON_PATHS from packages/ui/src/icons/icons.ts (never invent paths)
// ---------------------------------------------------------------------------

const iconSource = read("packages/ui/src/icons/icons.ts");
const ICON_PATHS = Object.fromEntries(
	[...iconSource.matchAll(/\t([a-z]+):\s*\n?\s*"([^"]+)"/g)].map(([, name, d]) => [name, d]),
);

function tsIcon(name, { size = 14, mirror = false, cls = "" } = {}) {
	const d = ICON_PATHS[name];
	if (!d) throw new Error(`Unknown icon name not in packages/ui/src/icons/icons.ts: ${name}`);
	return `<svg class="ts-ic${mirror ? " ts-ic--mirror" : ""}${cls ? ` ${cls}` : ""}" width="${size}" height="${size}" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
}

// ---------------------------------------------------------------------------
// V2 Squadmate portraits (inlined WebP data URIs)
// ---------------------------------------------------------------------------

const PORTRAIT_CACHE = new Map();
function portraitUri(slug, sizePx = 320) {
	const key = `${slug}-${sizePx}`;
	if (!PORTRAIT_CACHE.has(key)) {
		PORTRAIT_CACHE.set(key, `data:image/webp;base64,${b64(`design/mascots/portraits/web/${slug}-${sizePx}.webp`)}`);
	}
	return PORTRAIT_CACHE.get(key);
}

function portraitAvatar(slug, px, { hiRes = false, alt = "" } = {}) {
	const src = portraitUri(slug, hiRes ? 640 : 320);
	return `<span class="ts-calm-portrait" style="inline-size:${px}px;block-size:${px}px"><img src="${src}" alt="${alt}" width="${px}" height="${px}" /></span>`;
}

// ---------------------------------------------------------------------------
// Fonts (D52: IBM Plex Sans + IBM Plex Sans Arabic + JetBrains Mono; NO Inter)
// ---------------------------------------------------------------------------

const fontFace = (family, file, weight) =>
	`@font-face{font-family:"${family}";src:url(data:font/woff2;base64,${b64(file)}) format("woff2");font-weight:${weight};font-display:swap}`;

function libraryCss() {
	const index = read("packages/ui/src/styles/styles.css");
	return [...index.matchAll(/@import "\.\/([^"]+)";/g)].map(([, f]) => read(`packages/ui/src/styles/${f}`)).join("\n");
}

const BASE_CSS = [
	fontFace("IBM Plex Sans", "packages/ui/src/fonts/ibm-plex-sans/IBMPlexSans-Regular.woff2", 400),
	fontFace("IBM Plex Sans", "packages/ui/src/fonts/ibm-plex-sans/IBMPlexSans-Medium.woff2", 500),
	fontFace("IBM Plex Sans", "packages/ui/src/fonts/ibm-plex-sans/IBMPlexSans-SemiBold.woff2", 600),
	fontFace("IBM Plex Sans Arabic", "packages/ui/src/fonts/ibm-plex-sans-arabic/IBMPlexSansArabic-Regular.woff2", 400),
	fontFace("IBM Plex Sans Arabic", "packages/ui/src/fonts/ibm-plex-sans-arabic/IBMPlexSansArabic-Medium.woff2", 500),
	fontFace("IBM Plex Sans Arabic", "packages/ui/src/fonts/ibm-plex-sans-arabic/IBMPlexSansArabic-SemiBold.woff2", 600),
	fontFace("JetBrains Mono", "packages/ui/src/fonts/jetbrains-mono/JetBrainsMono-Regular.woff2", 400),
	read("packages/ui/src/tokens/tokens.css"),
	libraryCss(),
	read("templates/app-shell/app-shell.css"),
	read("templates/list/list.css"),
	`*{box-sizing:border-box}html,body{margin:0}body{background:var(--ts-canvas);color:var(--ts-text);font-family:var(--ts-font-sans);font-size:var(--ts-text-sm-font-size);line-height:var(--ts-text-sm-line-height);-webkit-font-smoothing:antialiased}`,
].join("\n");

// ---------------------------------------------------------------------------
// Calm RecordTable CSS — tokens only (--ts-*), logical properties only.
// ---------------------------------------------------------------------------

const CALM_CSS = `
/* ==========================================================================
   Shared icons & v2 portrait crops
   ========================================================================== */
.ts-ic {
	display: inline-block;
	flex: none;
	vertical-align: middle;
}
[dir="rtl"] .ts-ic--mirror {
	transform: scaleX(-1);
}
.ts-calm-portrait {
	display: inline-flex;
	align-items: center;
	justify-content: center;
	flex: none;
	border-radius: var(--ts-radius-full);
	overflow: hidden;
	background: var(--ts-surface-secondary);
	border: 1px solid var(--ts-border-subtle);
}
.ts-calm-portrait img {
	inline-size: 100%;
	block-size: 100%;
	object-fit: cover;
	object-position: 50% 18%;
	display: block;
}

/* ==========================================================================
   App shell overrides (D51 raised surfaces on --ts-canvas)
   ========================================================================== */
.template-shell {
	min-block-size: 100vh;
}
.template-shell__panel {
	background: var(--ts-canvas);
	border-radius: 0;
	min-inline-size: 0;
}
.template-shell__sidebar {
	border-inline-end: 1px solid var(--ts-border-subtle);
}
@media (max-width: 959px) {
	.template-shell__sidebar {
		border-inline-end: 0;
		border-block-end: 1px solid var(--ts-border-subtle);
	}
}

/* Page header: title + Add product primary action on inline-end */
.calm-page-head {
	display: flex;
	align-items: flex-start;
	justify-content: space-between;
	gap: var(--ts-space-4);
	margin-block-end: var(--ts-space-6);
}
.calm-page-head__copy {
	min-inline-size: 0;
}
.calm-page-head__title {
	margin: 0;
	color: var(--ts-text-emphasis);
	font-size: var(--ts-heading-lg-font-size);
	line-height: var(--ts-heading-lg-line-height);
	font-weight: var(--ts-heading-lg-font-weight);
	letter-spacing: var(--ts-heading-lg-letter-spacing);
}
.calm-page-head__sub {
	margin: var(--ts-space-1) 0 0;
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-sm-font-size);
	line-height: var(--ts-text-sm-line-height);
	font-weight: 400;
}
.calm-page-head__meta {
	display: flex;
	align-items: center;
	flex-wrap: wrap;
	gap: var(--ts-space-2);
	margin-block-start: var(--ts-space-2-5);
}
.calm-page-head__actions {
	display: flex;
	align-items: center;
	gap: var(--ts-space-2);
	flex: none;
}

/* ==========================================================================
   Calm Card & Unified Search-and-Filter Bar
   Spacing rhythm:
   - Card padding inline: --ts-space-4 (16 px)
   - Card head padding: --ts-space-4 top/inline, --ts-space-3 (12 px) gap above table
   - Row height: --ts-space-14 (56 px) in Calm, --ts-control-lg (36 px) in Compact
   - Cell padding inline: --ts-space-4 (16 px) in Calm, --ts-space-3 (12 px) in Compact
   ========================================================================== */
.calm-card {
	position: relative;
	min-inline-size: 0;
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-2xl);
	background: var(--ts-surface);
	box-shadow: var(--ts-shadow-100);
	overflow: visible;
}
.calm-card__head {
	padding-block-start: var(--ts-space-4);
	padding-block-end: var(--ts-space-3);
	padding-inline: var(--ts-space-4);
}

/* Unified rounded search-and-filter field */
.calm-bar {
	display: flex;
	align-items: center;
	min-block-size: var(--ts-control-xl);
	border: 1px solid var(--ts-border);
	border-radius: var(--ts-radius-lg);
	background: var(--ts-surface);
	padding-inline: var(--ts-space-1-5);
	gap: var(--ts-space-1);
	min-inline-size: 0;
}
.calm-bar__view {
	display: inline-flex;
	align-items: center;
	gap: var(--ts-space-1-5);
	block-size: var(--ts-control-md);
	padding-inline: var(--ts-space-2-5);
	border: 0;
	border-radius: var(--ts-radius-md);
	background: transparent;
	color: var(--ts-text-emphasis);
	font-family: var(--ts-font-sans);
	font-size: var(--ts-text-sm-font-size);
	font-weight: 500;
	white-space: nowrap;
	cursor: pointer;
	flex: none;
}
.calm-bar__view:hover {
	background: var(--ts-ghost-hover);
}
.calm-bar__view-count {
	color: var(--ts-text-tertiary);
	font-size: var(--ts-text-xs-font-size);
	font-weight: 400;
	font-variant-numeric: tabular-nums;
}
.calm-bar__sep {
	inline-size: 1px;
	block-size: var(--ts-space-5);
	background: var(--ts-border-subtle);
	flex: none;
}
.calm-bar__search {
	display: flex;
	align-items: center;
	gap: var(--ts-space-2);
	flex: 1 1 auto;
	min-inline-size: 0;
	padding-inline: var(--ts-space-2);
}
.calm-bar__search-icon {
	color: var(--ts-text-tertiary);
	display: inline-flex;
	flex: none;
}
.calm-bar__input {
	inline-size: 100%;
	min-inline-size: 0;
	block-size: var(--ts-control-md);
	border: 0;
	background: transparent;
	color: var(--ts-text-emphasis);
	font-family: var(--ts-font-sans);
	font-size: var(--ts-text-sm-font-size);
	font-weight: 400;
	outline: none;
}
.calm-bar__input::placeholder {
	color: var(--ts-text-tertiary);
}
.calm-bar__actions {
	display: inline-flex;
	align-items: center;
	gap: var(--ts-space-1);
	flex: none;
}
.calm-bar__btn {
	display: inline-flex;
	align-items: center;
	justify-content: center;
	gap: var(--ts-space-1-5);
	block-size: var(--ts-control-md);
	padding-inline: var(--ts-space-2-5);
	border: 0;
	border-radius: var(--ts-radius-md);
	background: transparent;
	color: var(--ts-text-secondary);
	font-family: var(--ts-font-sans);
	font-size: var(--ts-text-sm-font-size);
	font-weight: 500;
	white-space: nowrap;
	cursor: pointer;
}
.calm-bar__btn:hover,
.calm-bar__btn[data-open] {
	background: var(--ts-ghost-hover);
	color: var(--ts-text-emphasis);
}
.calm-bar__btn--icon {
	inline-size: var(--ts-control-md);
	padding-inline: 0;
}

/* Selection bar (calm, inside card above table) */
.calm-selbar {
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	gap: var(--ts-space-2);
	margin-inline: var(--ts-space-4);
	margin-block-end: var(--ts-space-3);
	padding: var(--ts-space-2) var(--ts-space-3);
	border-radius: var(--ts-radius-lg);
	background: var(--ts-surface-secondary);
	border: 1px solid var(--ts-border-subtle);
}
.calm-selbar__count {
	color: var(--ts-text-emphasis);
	font-size: var(--ts-text-sm-font-size);
	font-weight: 500;
	font-variant-numeric: tabular-nums;
	margin-inline-end: var(--ts-space-1);
}
.calm-selbar__actions {
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	gap: var(--ts-space-2);
	flex: 1 1 auto;
}
.calm-selbar__danger {
	margin-inline-start: auto;
}

/* ==========================================================================
   Calm Table Structure
   ========================================================================== */
.calm-wrap {
	position: relative;
	padding-inline: var(--ts-space-4);
	padding-block-end: var(--ts-space-2);
}
.calm-scroll {
	position: relative;
	inline-size: 100%;
	max-inline-size: 100%;
	overflow-x: auto;
	overscroll-behavior-inline: contain;
}
.calm-table {
	inline-size: 100%;
	min-inline-size: 1040px;
	border-collapse: separate;
	border-spacing: 0;
	table-layout: fixed;
	color: var(--ts-text);
	font-size: var(--ts-text-sm-font-size);
	line-height: var(--ts-text-sm-line-height);
	font-variant-numeric: tabular-nums;
	text-align: start;
}

/* Soft header band with rounded inline ends, 14 px muted labels (D52), no dividers */
.calm-th {
	position: sticky;
	inset-block-start: 0;
	z-index: 3;
	block-size: var(--ts-control-xl);
	padding: 0;
	background: var(--ts-surface-secondary);
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-sm-font-size);
	line-height: var(--ts-text-sm-line-height);
	font-weight: 500;
	text-align: start;
	white-space: nowrap;
	border: 0;
}
.calm-th:first-child {
	border-start-start-radius: var(--ts-radius-lg);
	border-end-start-radius: var(--ts-radius-lg);
}
.calm-th:last-child {
	border-start-end-radius: var(--ts-radius-lg);
	border-end-end-radius: var(--ts-radius-lg);
}
.calm-th--end {
	text-align: end;
}
.calm-th--center {
	text-align: center;
}
.calm-th__btn {
	display: flex;
	align-items: center;
	gap: var(--ts-space-1-5);
	inline-size: 100%;
	block-size: 100%;
	padding-inline: var(--ts-space-3);
	border: 0;
	background: transparent;
	color: inherit;
	font: inherit;
	text-align: start;
	cursor: pointer;
}
.calm-th--end .calm-th__btn {
	justify-content: flex-end;
}
.calm-th--center .calm-th__btn {
	justify-content: center;
}
.calm-th__btn:hover {
	color: var(--ts-text-emphasis);
}
.calm-th__unit {
	color: var(--ts-text-tertiary);
	font-weight: 400;
}
.calm-th__sort {
	display: inline-flex;
	color: var(--ts-text-emphasis);
	flex: none;
}

/* Agent header: portrait bust + column name + single compact Run/coverage control */
.calm-th__agent {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: var(--ts-space-2);
	inline-size: 100%;
	block-size: 100%;
	padding-inline: var(--ts-space-3);
}
.calm-th__agent-id {
	display: inline-flex;
	align-items: center;
	gap: var(--ts-space-2);
	min-inline-size: 0;
	flex: 1 1 auto;
}
.calm-th__agent-name {
	color: var(--ts-text-secondary);
	font-weight: 500;
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
}
.calm-th__agent-run {
	display: inline-flex;
	align-items: center;
	gap: var(--ts-space-1);
	flex: none;
	block-size: var(--ts-control-2xs);
	padding-inline: var(--ts-space-2);
	border: 1px solid var(--ts-border);
	border-radius: var(--ts-radius-full);
	background: var(--ts-surface);
	color: var(--ts-text-secondary);
	font-family: var(--ts-font-sans);
	font-size: var(--ts-text-xs-font-size);
	font-weight: 500;
	font-variant-numeric: tabular-nums;
	white-space: nowrap;
	cursor: pointer;
}
.calm-th__agent-run:hover {
	background: var(--ts-ghost-hover);
	color: var(--ts-text-emphasis);
}

/* Body cells: tall 56 px rows, row hairlines only, no column lines */
.calm-td {
	position: relative;
	padding: 0;
	vertical-align: middle;
	background: var(--ts-surface);
	border-block-end: 1px solid var(--ts-border-subtle);
	border-inline-end: 0;
	font-weight: 400;
}
.calm-tr:last-child > .calm-td {
	border-block-end: 0;
}
.calm-td--end {
	text-align: end;
}
.calm-td--center {
	text-align: center;
}
.calm-cell {
	display: flex;
	align-items: center;
	gap: var(--ts-space-2);
	min-block-size: var(--ts-space-14);
	padding-block: var(--ts-space-2);
	padding-inline: var(--ts-space-3);
	min-inline-size: 0;
}
.calm-td--end .calm-cell {
	justify-content: flex-end;
}
.calm-td--center .calm-cell {
	justify-content: center;
}
.calm-check-cell {
	display: grid;
	place-items: center;
	min-block-size: var(--ts-space-14);
	inline-size: 100%;
}

/* Pinned columns (checkbox + Product) */
.calm-pin-check {
	position: sticky;
	inset-inline-start: 0;
	z-index: 2;
	inline-size: 40px;
}
.calm-pin-first {
	position: sticky;
	inset-inline-start: 40px;
	z-index: 2;
}
.calm-th.calm-pin-check,
.calm-th.calm-pin-first {
	z-index: 5;
}
.calm-table[data-scrolled-inline] .calm-pin-first {
	border-inline-end: 1px solid var(--ts-border);
	box-shadow: 4px 0 8px -4px var(--ts-alpha-10);
}
[dir="rtl"] .calm-table[data-scrolled-inline] .calm-pin-first {
	box-shadow: -4px 0 8px -4px var(--ts-alpha-10);
}

/* Product cell: 40 px thumbnail slot + 2-line regular-weight name */
.calm-product {
	display: flex;
	align-items: center;
	gap: var(--ts-space-3);
	min-inline-size: 0;
	inline-size: 100%;
}
.calm-thumb {
	display: grid;
	place-items: center;
	flex: none;
	inline-size: var(--ts-space-10);
	block-size: var(--ts-space-10);
	border-radius: var(--ts-radius-md);
	background: var(--ts-surface-secondary);
	border: 1px solid var(--ts-border-subtle);
	color: var(--ts-text-tertiary);
	font-size: var(--ts-text-sm-font-size);
	font-weight: 500;
	user-select: none;
}
.calm-product__name {
	display: -webkit-box;
	-webkit-line-clamp: 2;
	-webkit-box-orient: vertical;
	overflow: hidden;
	color: var(--ts-text-emphasis);
	font-size: var(--ts-text-sm-font-size);
	line-height: var(--ts-text-sm-line-height);
	font-weight: 400;
	text-align: start;
	white-space: normal;
}

/* Muted text, plain category, plain stock with tone for low/zero */
.calm-muted {
	color: var(--ts-text-secondary);
	white-space: nowrap;
}
.calm-price {
	color: var(--ts-text-emphasis);
	font-weight: 400;
	font-variant-numeric: tabular-nums;
	white-space: nowrap;
}
.calm-stock {
	color: var(--ts-text);
	font-weight: 400;
	font-variant-numeric: tabular-nums;
	white-space: nowrap;
}
.calm-stock--low {
	color: var(--ts-warning-text);
	font-weight: 500;
}
.calm-stock--zero {
	color: var(--ts-danger-text);
	font-weight: 500;
}
[data-theme="dark"] .calm-stock--low {
	color: var(--ts-orange-300);
}
[data-theme="dark"] .calm-stock--zero {
	color: var(--ts-red-300);
}

/* Softened Status Badge (weight 500 instead of 600, only pill in the table) */
.calm-table [data-slot="badge"].ts-badge {
	font-weight: 500;
	letter-spacing: 0;
}

/* Featured quiet display: muted check for yes, empty for no; checkbox on hover/active */
.calm-feat-check {
	display: inline-flex;
	align-items: center;
	justify-content: center;
	color: var(--ts-text-tertiary);
}

/* Agent cells (calmer type) */
.calm-agent-text {
	color: var(--ts-text);
	font-size: var(--ts-text-sm-font-size);
	line-height: var(--ts-text-sm-line-height);
	font-weight: 400;
	flex: 1 1 auto;
	min-inline-size: 0;
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
	text-align: start;
}
.calm-agent-state {
	display: inline-flex;
	align-items: center;
	gap: var(--ts-space-1-5);
	font-size: var(--ts-text-xs-font-size);
	font-weight: 400;
	white-space: nowrap;
}
.calm-agent-state--queued {
	color: var(--ts-text-tertiary);
}
.calm-agent-state--running {
	color: var(--ts-info-text);
	font-weight: 500;
}
.calm-agent-state--failed {
	color: var(--ts-danger-text);
	font-weight: 500;
}
[data-theme="dark"] .calm-agent-state--failed {
	color: var(--ts-red-300);
}
.calm-agent-running {
	display: flex;
	align-items: center;
	gap: var(--ts-space-2);
	inline-size: 100%;
	min-inline-size: 0;
}
.calm-agent-running .ts-skeleton {
	flex: 1 1 auto;
	min-inline-size: 3rem;
	block-size: var(--ts-space-2);
	border-radius: var(--ts-radius-full);
}
.calm-agent-failed {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: var(--ts-space-2);
	inline-size: 100%;
}
.calm-retry-btn {
	display: inline-flex;
	align-items: center;
	gap: var(--ts-space-1);
	block-size: var(--ts-control-2xs);
	padding-inline: var(--ts-space-2);
	border: 1px solid var(--ts-border);
	border-radius: var(--ts-radius-md);
	background: var(--ts-surface);
	color: var(--ts-text-emphasis);
	font-family: var(--ts-font-sans);
	font-size: var(--ts-text-xs-font-size);
	font-weight: 500;
	cursor: pointer;
	flex: none;
}
.calm-retry-btn:hover {
	background: var(--ts-ghost-hover);
}

/* ==========================================================================
   Interactive & Comped States (hover, editable cell fill, active ring, edit)
   ========================================================================== */
.calm-tr:hover > .calm-td,
.calm-tr[data-hovered] > .calm-td {
	background: var(--ts-surface-secondary);
}
.calm-tr[data-selected] > .calm-td {
	background: var(--ts-alpha-04);
}
.calm-tr[data-selected] .calm-thumb {
	background: var(--ts-surface);
}

/* Hovered editable cell gets soft fill + picker chevron */
.calm-td[data-cell-hover] {
	background: var(--ts-alpha-06) !important;
}
.calm-picker-cell {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: var(--ts-space-2);
	inline-size: 100%;
}
.calm-picker-chevron {
	color: var(--ts-text-secondary);
	display: inline-flex;
	flex: none;
}

/* Active cell ring: ONLY shown after click or keyboard entry (never at rest) */
.calm-td[data-active]::after,
.calm-td[data-editing]::after {
	content: "";
	position: absolute;
	inset: 2px;
	z-index: 4;
	border: 2px solid var(--ts-ring);
	border-radius: var(--ts-radius-md);
	pointer-events: none;
}
.calm-td[data-editing] {
	background: var(--ts-surface) !important;
	z-index: 6;
	box-shadow: var(--ts-shadow-200);
}
.calm-editor {
	display: flex;
	align-items: center;
	justify-content: flex-end;
	min-block-size: var(--ts-space-14);
	padding-inline: var(--ts-space-3);
}
.calm-editor__val {
	color: var(--ts-text-emphasis);
	background: var(--ts-info-surface);
	padding-inline: var(--ts-space-1);
	border-radius: var(--ts-radius-2xs);
	font-family: var(--ts-font-sans);
	font-size: var(--ts-text-sm-font-size);
	font-weight: 500;
	font-variant-numeric: tabular-nums;
	border-inline-end: 1.5px solid var(--ts-ring);
}

/* Quiet Totals Footer (no band, muted labels, weight 500 values) */
.calm-tfoot .calm-td {
	border-block-start: 1px solid var(--ts-border-subtle);
	border-block-end: 0;
	background: var(--ts-surface);
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-xs-font-size);
}
.calm-tfoot .calm-cell,
.calm-tfoot .calm-check-cell {
	min-block-size: var(--ts-control-xl);
	padding-block: var(--ts-space-2);
}
.calm-total {
	display: inline-flex;
	align-items: center;
	gap: var(--ts-space-1-5);
	white-space: nowrap;
}
.calm-total__label {
	color: var(--ts-text-tertiary);
	font-weight: 400;
}
.calm-total__val {
	color: var(--ts-text-secondary);
	font-weight: 500;
	font-variant-numeric: tabular-nums;
}

/* ==========================================================================
   Compact Density (36 px rows, 24 px thumbnail, 1-line names)
   ========================================================================== */
.calm-table--compact .calm-th {
	block-size: var(--ts-control-lg);
}
.calm-table--compact .calm-cell,
.calm-table--compact .calm-check-cell,
.calm-table--compact .calm-editor {
	min-block-size: var(--ts-control-lg);
	block-size: var(--ts-control-lg);
	padding-block: 0;
	padding-inline: var(--ts-space-3);
}
.calm-table--compact .calm-th__btn,
.calm-table--compact .calm-th__agent {
	padding-inline: var(--ts-space-3);
}
.calm-table--compact .calm-product {
	gap: var(--ts-space-2);
}
.calm-table--compact .calm-thumb {
	inline-size: var(--ts-space-6);
	block-size: var(--ts-space-6);
	border-radius: var(--ts-radius-sm);
	font-size: var(--ts-text-xs-font-size);
}
.calm-table--compact .calm-product__name {
	display: block;
	-webkit-line-clamp: unset;
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
}

/* ==========================================================================
   Columns & Density Popover (for calm-compact comp)
   ========================================================================== */
.calm-cols-anchor {
	position: absolute;
	inset-block-start: calc(var(--ts-space-4) + var(--ts-control-xl) + var(--ts-space-2));
	inset-inline-end: var(--ts-space-4);
	z-index: 20;
}
.calm-cols-pop {
	inline-size: 18rem;
	padding: var(--ts-space-3);
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-xl);
	background: var(--ts-surface-elevated);
	box-shadow: var(--ts-shadow-overlay), var(--ts-shadow-hairline);
	display: grid;
	gap: var(--ts-space-3);
}
.calm-cols-section {
	display: grid;
	gap: var(--ts-space-1-5);
}
.calm-cols-section__label {
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-xs-font-size);
	font-weight: 500;
	padding-inline: var(--ts-space-1);
}
.calm-density-seg {
	display: grid;
	grid-template-columns: 1fr 1fr;
	gap: var(--ts-space-1);
	padding: var(--ts-space-0-5);
	border-radius: var(--ts-radius-md);
	background: var(--ts-segmented-track);
}
.calm-density-seg__btn {
	block-size: var(--ts-control-sm);
	border: 0;
	border-radius: var(--ts-radius-sm);
	background: transparent;
	color: var(--ts-text-secondary);
	font-family: var(--ts-font-sans);
	font-size: var(--ts-text-xs-font-size);
	font-weight: 500;
	cursor: pointer;
}
.calm-density-seg__btn[aria-pressed="true"] {
	background: var(--ts-segmented-thumb);
	color: var(--ts-text-emphasis);
	box-shadow: var(--ts-shadow-100);
}
.calm-cols-divider {
	block-size: 1px;
	background: var(--ts-border-subtle);
}
.calm-cols-list {
	display: grid;
	gap: var(--ts-space-0-5);
}
.calm-cols-row {
	display: flex;
	align-items: center;
	gap: var(--ts-space-2);
	padding: var(--ts-space-1-5) var(--ts-space-1-5);
	border-radius: var(--ts-radius-md);
	color: var(--ts-text);
	font-size: var(--ts-text-sm-font-size);
	font-weight: 400;
}
.calm-cols-row__grip {
	color: var(--ts-text-tertiary);
	display: inline-flex;
	flex: none;
}
.calm-cols-row__name {
	flex: 1 1 auto;
	min-inline-size: 0;
}
.calm-cols-row__pin {
	color: var(--ts-text-tertiary);
	font-size: var(--ts-text-xs-font-size);
	padding-inline: var(--ts-space-1-5);
	border-radius: var(--ts-radius-full);
	background: var(--ts-surface-secondary);
}

/* ==========================================================================
   State Callout Strip (for calm-states & compare pages)
   ========================================================================== */
.calm-legend {
	display: flex;
	flex-wrap: wrap;
	gap: var(--ts-space-2);
	margin-block-end: var(--ts-space-4);
}
.calm-legend__item {
	display: inline-flex;
	align-items: center;
	gap: var(--ts-space-1-5);
	padding: var(--ts-space-1) var(--ts-space-2-5);
	border-radius: var(--ts-radius-full);
	background: var(--ts-surface);
	border: 1px solid var(--ts-border-subtle);
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-xs-font-size);
	font-weight: 400;
}
.calm-legend__item strong {
	color: var(--ts-text-emphasis);
	font-weight: 500;
}

/* ==========================================================================
   Compare page framing (stacked Today vs Calm at 1440 px)
   ========================================================================== */
.compare-page {
	padding: var(--ts-space-6) var(--ts-space-8);
	display: grid;
	gap: var(--ts-space-8);
}
.compare-section {
	display: grid;
	gap: var(--ts-space-3);
	min-inline-size: 0;
}
.compare-section__head {
	display: flex;
	align-items: baseline;
	justify-content: space-between;
	gap: var(--ts-space-4);
}
.compare-section__title {
	margin: 0;
	color: var(--ts-text-emphasis);
	font-size: var(--ts-heading-md-font-size);
	line-height: var(--ts-heading-md-line-height);
	font-weight: 600;
}
.compare-section__note {
	margin: 0;
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-sm-font-size);
}

/* Today's Sheet look (rebuilt faithfully for compare-en-light.html) */
.today-card {
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-2xl);
	background: var(--ts-surface);
	box-shadow: var(--ts-shadow-100);
	overflow: hidden;
}
.today-card__head {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: var(--ts-space-4);
	padding: var(--ts-space-4) var(--ts-space-5) var(--ts-space-1);
}
.today-card__title-row {
	display: flex;
	align-items: center;
	gap: var(--ts-space-2);
}
.today-card__title {
	margin: 0;
	color: var(--ts-text-emphasis);
	font-size: var(--ts-text-sm-font-size);
	font-weight: 600;
}
.today-card__tools {
	display: flex;
	align-items: center;
	gap: var(--ts-space-2);
}
.today-card__search {
	inline-size: 13rem;
}
.today-table {
	inline-size: 100%;
	border-collapse: separate;
	border-spacing: 0;
	table-layout: fixed;
	font-size: var(--ts-text-sm-font-size);
	font-variant-numeric: tabular-nums;
	text-align: start;
}
.today-th,
.today-td {
	position: relative;
	padding: 0;
	vertical-align: middle;
	background: var(--ts-surface);
	border-block-end: 1px solid var(--ts-border-subtle);
	border-inline-end: 1px solid var(--ts-border-subtle);
	white-space: nowrap;
}
.today-th:last-child,
.today-td:last-child {
	border-inline-end: 0;
}
.today-th {
	block-size: 36px;
	background: var(--ts-surface-secondary);
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-xs-font-size);
	font-weight: 500;
	border-block-end: 1px solid var(--ts-border);
	padding-inline: var(--ts-space-3);
	text-align: start;
}
.today-th--end,
.today-td--end {
	text-align: end;
}
.today-th--center,
.today-td--center {
	text-align: center;
}
.today-td {
	block-size: 36px;
}
.today-cell {
	display: flex;
	align-items: center;
	gap: var(--ts-space-2);
	inline-size: 100%;
	block-size: 100%;
	padding-inline: var(--ts-space-3);
	overflow: hidden;
}
.today-td--end .today-cell {
	justify-content: flex-end;
}
.today-td--center .today-cell {
	justify-content: center;
}
.today-td[data-active]::after {
	content: "";
	position: absolute;
	inset: -1px;
	z-index: 4;
	border: 2px solid var(--ts-ring);
	border-radius: var(--ts-radius-xs);
	pointer-events: none;
}
.today-tile {
	display: grid;
	place-items: center;
	flex: none;
	inline-size: 24px;
	block-size: 24px;
	border-radius: var(--ts-radius-sm);
	background: var(--ts-primary-soft);
	color: var(--ts-text-emphasis);
	font-size: var(--ts-text-xs-font-size);
	font-weight: 600;
}
.today-prod-copy {
	display: flex;
	flex-direction: column;
	min-inline-size: 0;
}
.today-prod-name {
	color: var(--ts-text-emphasis);
	font-weight: 600;
	line-height: 1.15;
	overflow: hidden;
	text-overflow: ellipsis;
}
.today-prod-sku {
	color: var(--ts-text-secondary);
	font-family: var(--ts-font-mono);
	font-size: var(--ts-text-xs-font-size);
	line-height: 1.1;
}
.today-stock-low {
	display: inline-flex;
	align-items: center;
	gap: var(--ts-space-1-5);
	color: var(--ts-warning-text);
	font-weight: 600;
}
.today-stock-pill {
	padding: 1px var(--ts-space-1-5);
	border-radius: var(--ts-radius-full);
	background: var(--ts-warning-surface);
	color: var(--ts-warning-surface-text);
	font-size: var(--ts-text-xs-font-size);
	font-weight: 500;
}
.today-tfoot .today-td {
	block-size: 36px;
	background: var(--ts-surface-secondary);
	border-block-start: 1px solid var(--ts-border);
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-xs-font-size);
}
.today-tfoot strong {
	color: var(--ts-text-emphasis);
	font-weight: 600;
}
.today-addrow {
	padding: var(--ts-space-2) var(--ts-space-4);
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-xs-font-size);
	font-weight: 500;
}

/* ==========================================================================
   Responsive 390 px (pinned first column, inline body scroll, zero page overflow)
   ========================================================================== */
@media (max-width: 40rem) {
	.template-shell__panel {
		padding: var(--ts-space-4);
	}
	.calm-page-head {
		flex-direction: column;
		align-items: stretch;
		gap: var(--ts-space-3);
		margin-block-end: var(--ts-space-4);
	}
	.calm-page-head__actions {
		justify-content: flex-start;
	}
	.calm-card__head {
		padding: var(--ts-space-3) var(--ts-space-3) var(--ts-space-3);
	}
	.calm-bar {
		flex-wrap: wrap;
		padding: var(--ts-space-1-5);
		gap: var(--ts-space-1);
	}
	.calm-bar__search {
		flex: 1 0 100%;
		order: -1;
		padding-inline: var(--ts-space-1-5);
		border-block-end: 1px solid var(--ts-border-subtle);
		padding-block-end: var(--ts-space-1);
		margin-block-end: var(--ts-space-0-5);
	}
	.calm-bar__sep {
		display: none;
	}
	.calm-bar__actions {
		margin-inline-start: auto;
	}
	.calm-wrap {
		padding-inline: 0;
		padding-block-end: var(--ts-space-1);
	}
	.calm-th:first-child,
	.calm-th:last-child {
		border-radius: 0;
	}
	.calm-table {
		min-inline-size: 920px;
	}
	.calm-pin-first {
		inline-size: 184px;
	}
	.calm-cell {
		padding-inline: var(--ts-space-3);
	}
	.calm-th__btn,
	.calm-th__agent {
		padding-inline: var(--ts-space-3);
	}
}
`;

// ---------------------------------------------------------------------------
// Demo Dataset (12 visible rows out of 40 products — reused from record-table)
// ---------------------------------------------------------------------------

const PRODUCTS = [
	{
		id: "p1",
		letter: "R",
		arLetter: "ع",
		initials: "RC",
		sku: "OUD-0104",
		en: "Royal Cambodian Oud 100ml",
		ar: "عود كمبودي ملكي ١٠٠ مل",
		price: 890,
		stock: 14,
		status: "live",
		category: "perfume",
		updated: new Date(Date.UTC(2026, 11, 4)),
		featured: true,
		descState: "done",
		desc: "عود كمبودي فاخر بعبق خشبي دافئ يدوم طويلاً للمناسبات الرسمية.",
	},
	{
		id: "p2",
		letter: "T",
		arLetter: "د",
		initials: "TR",
		sku: "OUD-0118",
		en: "Taif Rose Attar 12ml",
		ar: "دهن ورد طائفي ١٢ مل",
		price: 640,
		stock: 4,
		status: "live",
		category: "perfume",
		updated: new Date(Date.UTC(2026, 11, 3)),
		featured: true,
		descState: "done",
		desc: "قطفة أولى من ورد الطائف المقطّر تقليدياً بنفحات زهرية نقية.",
	},
	{
		id: "p3",
		letter: "S",
		arLetter: "ع",
		initials: "SL",
		sku: "ABY-0209",
		en: "Silk Linen Abaya — Sand Collection",
		ar: "عباية كتان حرير — مجموعة رملي",
		price: 520,
		stock: 19,
		status: "live",
		category: "clothing",
		updated: new Date(Date.UTC(2026, 11, 5)),
		featured: true,
		descState: "done",
		desc: "عباية يومية خفيفة من الكتان الممزوج بالحرير بقصّة انسيابية.",
	},
	{
		id: "p4",
		letter: "N",
		arLetter: "ع",
		initials: "NB",
		sku: "ABY-0214",
		en: "Najdi Bisht Abaya",
		ar: "عباية بشت نجدي",
		price: 480,
		stock: 0,
		status: "oos",
		category: "clothing",
		updated: new Date(Date.UTC(2026, 10, 29)),
		featured: false,
		descState: "running",
		desc: "",
	},
	{
		id: "p5",
		letter: "S",
		arLetter: "ص",
		initials: "SR",
		sku: "DAT-0301",
		en: "Sukkari Rutab Gift Box 2kg",
		ar: "صندوق هدايا تمر سكري ٢ كجم",
		price: 310,
		stock: 38,
		status: "live",
		category: "dates",
		updated: new Date(Date.UTC(2026, 11, 6)),
		featured: true,
		descState: "done",
		desc: "تمر سكري رطب فاخر من القصيم في علبة هدايا مبطّنة.",
	},
	{
		id: "p6",
		letter: "A",
		arLetter: "ت",
		initials: "AM",
		sku: "DAT-0308",
		en: "Ajwa Madinah Reserve 1kg",
		ar: "تمر عجوة المدينة الفاخر ١ كجم",
		price: 265,
		stock: 3,
		status: "live",
		category: "dates",
		updated: new Date(Date.UTC(2026, 11, 2)),
		featured: true,
		descState: "done",
		desc: "عجوة المدينة المختارة بعناية من مزارع العالية بقوام طري.",
	},
	{
		id: "p7",
		letter: "K",
		arLetter: "ق",
		initials: "KA",
		sku: "COF-0402",
		en: "Khawlani Arabica Whole Bean 500g",
		ar: "قهوة خولانية حبوب كاملة ٥٠٠ جم",
		price: 185,
		stock: 52,
		status: "live",
		category: "coffee",
		updated: new Date(Date.UTC(2026, 11, 5)),
		featured: false,
		descState: "failed",
		desc: "",
	},
	{
		id: "p8",
		letter: "S",
		arLetter: "خ",
		initials: "SC",
		sku: "COF-0411",
		en: "Saudi Cardamom Qahwa Blend",
		ar: "خلطة قهوة سعودية بالهيل",
		price: 145,
		stock: 64,
		status: "live",
		category: "coffee",
		updated: new Date(Date.UTC(2026, 11, 4)),
		featured: true,
		descState: "done",
		desc: "قهوة عربية شقراء محمّصة بدرجة خفيفة مع هيل أخضر فاخر.",
	},
	{
		id: "p9",
		letter: "A",
		arLetter: "ب",
		initials: "AM",
		sku: "OUD-0127",
		en: "Amber & Musk Bukhoor 60g",
		ar: "بخور عنبر ومسك ٦٠ جم",
		price: 135,
		stock: 27,
		status: "draft",
		category: "perfume",
		updated: new Date(Date.UTC(2026, 11, 1)),
		featured: false,
		descState: "queued",
		desc: "",
	},
	{
		id: "p10",
		letter: "S",
		arLetter: "ت",
		initials: "SD",
		sku: "DAT-0315",
		en: "Segai Dates with Roasted Almonds",
		ar: "تمر صقعي محشي باللوز المحمّص",
		price: 120,
		stock: 2,
		status: "live",
		category: "dates",
		updated: new Date(Date.UTC(2026, 10, 30)),
		featured: false,
		descState: "done",
		desc: "حبات صقعي محمّصة باللوز الكامل وتغليف محكم للحفظ.",
	},
	{
		id: "p11",
		letter: "S",
		arLetter: "إ",
		initials: "JE",
		sku: "COF-0419",
		en: "Single-Origin Jazan Espresso",
		ar: "إسبريسو جازان أحادي المصدر",
		price: 95,
		stock: 0,
		status: "oos",
		category: "coffee",
		updated: new Date(Date.UTC(2026, 10, 28)),
		featured: false,
		descState: "done",
		desc: "تحميص متوسط لإيحاءات الشوكولاتة الداكنة والتين المجفف.",
	},
	{
		id: "p12",
		letter: "C",
		arLetter: "ف",
		initials: "CU",
		sku: "ABY-0222",
		en: "Cotton Under-Abaya Dress",
		ar: "فستان قطني تحت العباية",
		price: 85,
		stock: 41,
		status: "draft",
		category: "clothing",
		updated: new Date(Date.UTC(2026, 10, 25)),
		featured: false,
		descState: "queued",
		desc: "",
	},
];

// ---------------------------------------------------------------------------
// Copy dictionary (English & Arabic)
// ---------------------------------------------------------------------------

const COPY = {
	en: {
		storeName: "Moe's store",
		storeSub: "Store workspace",
		navWorkspace: "Workspace",
		navSquad: "Your squad",
		nav: {
			overview: "Overview",
			products: "Products",
			orders: "Orders",
			customers: "Customers",
			rules: "Rules",
			chat: "Chat",
		},
		roles: {
			petra: "Runs 5 squads",
			alexandria: "Catalog",
			pisa: "Orders",
			giza: "Inventory",
			kyoto: "Support",
		},
		pageTitle: "Products",
		pageSub: "Edit prices, stock and agent descriptions in one grid.",
		demoBadge: "Demo data",
		viewAll: "All",
		searchPh: "Search products",
		filter: "Filter",
		columns: "Columns",
		addProduct: "Add product",
		currencyCode: "SAR",
		cols: {
			product: "Product",
			sku: "SKU",
			price: "Price",
			stock: "Stock",
			status: "Status",
			category: "Category",
			updated: "Updated",
			featured: "Featured",
			arabicDesc: "Arabic description",
		},
		status: {
			live: { label: "Live", tone: "success" },
			draft: { label: "Draft", tone: "default" },
			oos: { label: "Out of stock", tone: "danger" },
		},
		category: {
			perfume: "Perfume",
			coffee: "Coffee",
			dates: "Dates",
			clothing: "Clothing",
		},
		lowStock: "Low",
		totals: {
			products: (n) => `${fmt.num(n, "en")} products`,
			avg: "Avg",
			sum: "Sum",
			filled: (pct) => `${fmt.num(pct, "en")}% filled`,
		},
		coverageCompact: (done, total) => `${fmt.num(done, "en")}/${fmt.num(total, "en")}`,
		coverageFull: (done, total) => `${fmt.num(done, "en")} of ${fmt.num(total, "en")}`,
		run: "Run",
		running: "Running",
		queued: "Queued",
		failed: "Failed",
		retry: "Retry",
		selectedCount: (n) => `${fmt.num(n, "en")} selected`,
		clear: "Clear",
		setStatus: "Set status",
		changePrice: "Change price",
		askAlexandria: "Ask Alexandria",
		delete: "Delete",
		deleteConfirm: "Delete 2 selected products from the catalog",
		density: "Row density",
		densityCalm: "Calm",
		densityCompact: "Compact",
		columnsLabel: "Columns",
		pinned: "Pinned",
		alexandriaName: "Alexandria",
		ownerName: "Moe Ghashim",
		ownerRole: "Owner",
		ownerInitials: "MG",
		openNav: "Open navigation",
	},
	ar: {
		storeName: "متجر مهند",
		storeSub: "مساحة المتجر",
		navWorkspace: "مساحة العمل",
		navSquad: "فريقك",
		nav: {
			overview: "نظرة عامة",
			products: "المنتجات",
			orders: "الطلبات",
			customers: "العملاء",
			rules: "القواعد",
			chat: "المحادثة",
		},
		roles: {
			petra: "تدير ٥ فرق",
			alexandria: "الكتالوج",
			pisa: "الطلبات",
			giza: "المخزون",
			kyoto: "الدعم",
		},
		pageTitle: "المنتجات",
		pageSub: "عدّل الأسعار والمخزون وأوصاف الوكيل في جدول واحد.",
		demoBadge: "بيانات تجريبية",
		viewAll: "الكل",
		searchPh: "ابحث في المنتجات",
		filter: "تصفية",
		columns: "الأعمدة",
		addProduct: "إضافة منتج",
		currencyCode: "ر.س.",
		cols: {
			product: "المنتج",
			sku: "الرمز",
			price: "السعر",
			stock: "المخزون",
			status: "الحالة",
			category: "الفئة",
			updated: "آخر تحديث",
			featured: "مميز",
			arabicDesc: "الوصف العربي",
		},
		status: {
			live: { label: "نشط", tone: "success" },
			draft: { label: "مسودة", tone: "default" },
			oos: { label: "نفد المخزون", tone: "danger" },
		},
		category: {
			perfume: "عطور",
			coffee: "قهوة",
			dates: "تمور",
			clothing: "ملابس",
		},
		lowStock: "منخفض",
		totals: {
			products: (n) => `${fmt.num(n, "ar")} منتجًا`,
			avg: "المتوسط",
			sum: "المجموع",
			filled: (pct) => `${fmt.num(pct, "ar")}٪ مكتمل`,
		},
		coverageCompact: (done, total) => `${fmt.num(done, "ar")}/${fmt.num(total, "ar")}`,
		coverageFull: (done, total) => `${fmt.num(done, "ar")} من ${fmt.num(total, "ar")}`,
		run: "تشغيل",
		running: "قيد العمل",
		queued: "في الانتظار",
		failed: "فشل",
		retry: "إعادة",
		selectedCount: (n) => `${fmt.num(n, "ar")} محدّدة`,
		clear: "مسح",
		setStatus: "تعيين الحالة",
		changePrice: "تغيير السعر",
		askAlexandria: "اطلب من الإسكندرية",
		delete: "حذف",
		deleteConfirm: "حذف منتجين محدّدين من الكتالوج",
		density: "كثافة الصفوف",
		densityCalm: "هادئ",
		densityCompact: "مضغوط",
		columnsLabel: "الأعمدة",
		pinned: "مثبّت",
		alexandriaName: "الإسكندرية",
		ownerName: "مهند غشيم",
		ownerRole: "المالك",
		ownerInitials: "م",
		openNav: "فتح القائمة",
	},
};

function fmtPriceNumber(n, locale) {
	return new Intl.NumberFormat(locale === "ar" ? "ar-EG-u-nu-arab" : "en-US", {
		minimumFractionDigits: 2,
		maximumFractionDigits: 2,
	}).format(n);
}

function fmtPriceWithCurrency(n, locale) {
	return new Intl.NumberFormat(locale === "ar" ? "ar-EG-u-nu-arab" : "en-US", {
		style: "currency",
		currency: "SAR",
		minimumFractionDigits: 2,
		maximumFractionDigits: 2,
	}).format(n);
}

function fmtDate(d, locale) {
	return new Intl.DateTimeFormat(locale === "ar" ? "ar-SA-u-ca-gregory-nu-arab" : "en-US", {
		day: "numeric",
		month: "short",
		year: "numeric",
		timeZone: "UTC",
	}).format(d);
}

// ---------------------------------------------------------------------------
// Shared Controls (Checkbox, Switch, Sidebar)
// ---------------------------------------------------------------------------

function checkboxHtml({ checked = false, indeterminate = false, label }) {
	const attrs = [
		'type="button"',
		'role="checkbox"',
		'data-slot="checkbox"',
		'class="ts-checkbox"',
		`aria-label="${label}"`,
		`aria-checked="${indeterminate ? "mixed" : checked ? "true" : "false"}"`,
		checked ? 'data-checked=""' : "",
		indeterminate ? 'data-indeterminate=""' : "",
	]
		.filter(Boolean)
		.join(" ");
	const indicator = indeterminate
		? `<span data-slot="checkbox-indicator" class="ts-checkbox__indicator"><svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M2.5 6h7"/></svg></span>`
		: checked
			? `<span data-slot="checkbox-indicator" class="ts-checkbox__indicator"><svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 6.3 5 8.8 9.5 3.5"/></svg></span>`
			: "";
	return `<button ${attrs}>${indicator}</button>`;
}

function switchHtml({ checked = true, disabled = false, label }) {
	return `<button type="button" role="switch" data-slot="switch" class="ts-switch" aria-checked="${checked ? "true" : "false"}" aria-label="${label}"${checked ? ' data-checked=""' : ""}${disabled ? ' disabled="" data-disabled=""' : ""}><span data-slot="switch-thumb" class="ts-switch__thumb"></span></button>`;
}

function sidebarHtml(locale) {
	const c = COPY[locale];
	const navItems = [
		{ id: "overview", icon: "chart", label: c.nav.overview },
		{ id: "products", icon: "layout", label: c.nav.products, active: true },
		{ id: "orders", icon: "file", label: c.nav.orders },
		{ id: "customers", icon: "classify", label: c.nav.customers },
		{ id: "rules", icon: "shield", label: c.nav.rules },
		{ id: "chat", icon: "note", label: c.nav.chat },
	];
	const agents = [
		{ slug: "petra", role: c.roles.petra, status: "online", featured: true },
		{ slug: "alexandria", role: c.roles.alexandria, status: "online" },
		{ slug: "pisa", role: c.roles.pisa, status: "online" },
		{ slug: "giza", role: c.roles.giza, status: "online" },
		{ slug: "kyoto", role: c.roles.kyoto, status: "idle" },
	];
	const agentDisplayName = (slug) => (slug === "alexandria" ? c.alexandriaName : mateName(slug, locale));
	return `<aside class="template-shell__sidebar" aria-label="${c.storeSub}">
	<div class="ts-sidebar-shell">
		<div class="ts-sidebar-mobile-bar">
			<button type="button" class="ts-sidebar-menu" aria-label="${c.openNav}">${tsIcon("classify", { size: 16 })}</button>
			<span>${c.storeName}</span>
		</div>
		<nav class="ts-sidebar template-shell__navigation" aria-label="${c.storeSub}">
			<div class="ts-sidebar-brand">
				<span class="ts-sidebar-brand-icon">${tsIcon("mcp", { size: 16 })}</span>
				<div class="ts-sidebar-brand-copy">
					<strong>${c.storeName}</strong>
					<span>${c.storeSub}</span>
				</div>
			</div>
			<div class="ts-sidebar-section">
				<h2>${c.navWorkspace}</h2>
				<div>
					${navItems
						.map(
							(item) =>
								`<a href="#" class="ts-sidebar-item"${item.active ? ' aria-current="page"' : ""}><span class="ts-sidebar-item-icon">${tsIcon(item.icon, { size: 16 })}</span><span class="ts-sidebar-item-label">${item.label}</span></a>`,
						)
						.join("")}
				</div>
			</div>
			<div class="ts-sidebar-section">
				<h2>${c.navSquad}</h2>
				<div>
					${agents
						.map(
							(a) => `<div class="ts-sidebar-agent${a.featured ? " ts-sidebar-agent--featured" : ""}">
						${portraitAvatar(a.slug, a.featured ? 36 : 28)}
						<div class="ts-sidebar-agent-copy">
							<strong>${agentDisplayName(a.slug)}</strong>
							<span>${a.role}</span>
						</div>
						<span class="ts-sidebar-status${a.status === "online" ? " ts-sidebar-status--online" : ""}" aria-hidden="true"></span>
					</div>`,
						)
						.join("")}
				</div>
			</div>
			<div class="ts-sidebar-user">
				<span class="ts-sidebar-avatar">${c.ownerInitials}</span>
				<div class="ts-sidebar-user-copy">
					<strong>${c.ownerName}</strong>
					<span>${c.ownerRole}</span>
				</div>
			</div>
		</nav>
	</div>
</aside>`;
}

// ---------------------------------------------------------------------------
// Columns & Density Popover (for calm-compact comp)
// ---------------------------------------------------------------------------

function columnsPopoverHtml(locale, { density = "compact" } = {}) {
	const c = COPY[locale];
	const colList = [
		{ id: "product", label: c.cols.product, pinned: true, visible: true },
		{ id: "sku", label: c.cols.sku, visible: false },
		{ id: "price", label: c.cols.price, visible: true },
		{ id: "stock", label: c.cols.stock, visible: true },
		{ id: "status", label: c.cols.status, visible: true },
		{ id: "category", label: c.cols.category, visible: true },
		{ id: "updated", label: c.cols.updated, visible: true },
		{ id: "featured", label: c.cols.featured, visible: true },
		{ id: "arabicDesc", label: c.cols.arabicDesc, visible: true },
	];
	return `<div class="calm-cols-anchor">
	<div class="calm-cols-pop" role="dialog" aria-label="${c.columnsLabel}">
		<div class="calm-cols-section">
			<span class="calm-cols-section__label">${c.density}</span>
			<div class="calm-density-seg" role="group" aria-label="${c.density}">
				<button type="button" class="calm-density-seg__btn" aria-pressed="${density === "calm" ? "true" : "false"}">${c.densityCalm}</button>
				<button type="button" class="calm-density-seg__btn" aria-pressed="${density === "compact" ? "true" : "false"}">${c.densityCompact}</button>
			</div>
		</div>
		<div class="calm-cols-divider"></div>
		<div class="calm-cols-section">
			<span class="calm-cols-section__label">${c.columnsLabel}</span>
			<div class="calm-cols-list">
				${colList
					.map(
						(col) => `<div class="calm-cols-row">
					<span class="calm-cols-row__grip">${col.pinned ? tsIcon("shield", { size: 13 }) : tsIcon("updown", { size: 13 })}</span>
					<span class="calm-cols-row__name">${col.label}</span>
					${col.pinned ? `<span class="calm-cols-row__pin">${c.pinned}</span>` : switchHtml({ checked: col.visible, label: col.label })}
				</div>`,
					)
					.join("")}
			</div>
		</div>
	</div>
</div>`;
}

// ---------------------------------------------------------------------------
// Calm RecordTable Card
// ---------------------------------------------------------------------------

function calmCardHtml({
	locale = "en",
	density = "calm",
	mobile = false,
	showStates = false,
	showColumnsMenu = false,
	rows = PRODUCTS,
} = {}) {
	const c = COPY[locale];
	const ar = locale === "ar";
	const isCompact = density === "compact";

	const cols = [
		{ id: "product", label: c.cols.product, width: mobile ? 184 : 212, pinned: true, align: "start" },
		{ id: "price", label: c.cols.price, unit: c.currencyCode, width: 106, align: "end", sort: "desc" },
		{ id: "stock", label: c.cols.stock, width: 84, align: "end" },
		{ id: "status", label: c.cols.status, width: 106, align: "start", picker: true },
		{ id: "category", label: c.cols.category, width: 82, align: "start", picker: true },
		{ id: "updated", label: c.cols.updated, width: 112, align: "start" },
		{ id: "featured", label: c.cols.featured, width: 70, align: "center" },
		{ id: "arabicDesc", label: c.cols.arabicDesc, minWidth: 236, align: "start", agent: true },
	];

	const selectedIds = showStates ? new Set(["p1", "p2"]) : new Set();

	const selBarHtml = showStates
		? `<div class="calm-selbar" role="region" aria-label="${c.selectedCount(2)}">
	<span class="calm-selbar__count">${c.selectedCount(2)}</span>
	<button type="button" data-slot="button" class="ts-button ts-button--ghost ts-button--sm">${c.clear}</button>
	<div class="calm-selbar__actions">
		<button type="button" data-slot="button" class="ts-button ts-button--soft ts-button--sm">${c.setStatus}</button>
		<button type="button" data-slot="button" class="ts-button ts-button--soft ts-button--sm">${c.changePrice}</button>
		<button type="button" data-slot="button" class="ts-button ts-button--soft ts-button--sm">
			${portraitAvatar("alexandria", 18)}
			<span>${c.askAlexandria}</span>
		</button>
		<button type="button" data-slot="button" class="ts-button ts-button--danger ts-button--sm calm-selbar__danger" data-agent-confirm="${c.deleteConfirm}">
			${tsIcon("trash", { size: 14 })}
			<span>${c.delete}</span>
		</button>
	</div>
</div>`
		: "";

	const theadHtml = `<thead>
	<tr>
		<th class="calm-th calm-th--center calm-pin-check" scope="col">
			<div class="calm-check-cell" style="min-block-size:100%">
				${checkboxHtml({ indeterminate: showStates, label: c.pageTitle })}
			</div>
		</th>
		${cols
			.map((col) => {
				const cls = [
					"calm-th",
					col.align === "end" && "calm-th--end",
					col.align === "center" && "calm-th--center",
					col.pinned && "calm-pin-first",
				]
					.filter(Boolean)
					.join(" ");
				if (col.agent) {
					return `<th class="${cls}" scope="col" style="min-inline-size:${col.minWidth}px">
						<div class="calm-th__agent">
							<span class="calm-th__agent-id">
								${portraitAvatar("alexandria", 20, { hiRes: true })}
								<span class="calm-th__agent-name">${col.label}</span>
							</span>
							<button type="button" class="calm-th__agent-run" aria-label="${c.run} ${col.label}">
								${tsIcon("play", { size: 10 })}
								<span>${c.coverageCompact(28, 40)}</span>
							</button>
						</div>
					</th>`;
				}
				const isSorted = col.sort === "desc";
				return `<th class="${cls}" scope="col" style="inline-size:${col.width}px"${isSorted ? ' aria-sort="descending"' : ""}>
					<button type="button" class="calm-th__btn">
						<span>${col.label}${col.unit ? ` <span class="calm-th__unit">· ${col.unit}</span>` : ""}</span>
						${isSorted ? `<span class="calm-th__sort">${tsIcon("arrowdown", { size: 12 })}</span>` : ""}
					</button>
				</th>`;
			})
			.join("")}
	</tr>
</thead>`;

	const tbodyHtml = `<tbody>
	${rows
		.map((row) => {
			const name = ar ? row.ar : row.en;
			const letter = ar ? row.arLetter : row.letter;
			const isSelected = selectedIds.has(row.id);
			// State page assignments:
			// p1, p2: selected (with selection bar)
			// p3: row hover + Status picker cell hovered (soft fill + chevron) + Featured yes on hover (real checkbox)
			// p4: active cell (2 px ring on Price after click) + Featured no on hover/active? Let's show p4 Featured no on hover on p5 or p4 active cell
			// p5: Price cell being edited inline
			// p6: Featured yes at rest (muted check)
			// p7: Agent cell failed with Retry + Featured no on row hover (unchecked real checkbox)
			const isHoveredRow = showStates && (row.id === "p3" || row.id === "p7");
			const isActivePrice = showStates && row.id === "p4";
			const isEditingPrice = showStates && row.id === "p5";
			const isHoverStatusCell = showStates && row.id === "p3";

			return `<tr class="calm-tr"${isSelected ? ' data-selected="" aria-selected="true"' : ""}${isHoveredRow ? ' data-hovered=""' : ""}>
		<td class="calm-td calm-td--center calm-pin-check">
			<div class="calm-check-cell">
				${checkboxHtml({ checked: isSelected, label: name })}
			</div>
		</td>
		${cols
			.map((col) => {
				const tdCls = [
					"calm-td",
					col.align === "end" && "calm-td--end",
					col.align === "center" && "calm-td--center",
					col.pinned && "calm-pin-first",
				]
					.filter(Boolean)
					.join(" ");

				const isActive = isActivePrice && col.id === "price";
				const isEditing = isEditingPrice && col.id === "price";
				const isCellHover = isHoverStatusCell && col.id === "status";

				let inner = "";
				if (col.id === "product") {
					inner = `<div class="calm-cell">
						<div class="calm-product">
							<span class="calm-thumb" aria-hidden="true">${letter}</span>
							<span class="calm-product__name">${name}</span>
						</div>
					</div>`;
				} else if (col.id === "price") {
					if (isEditing) {
						inner = `<div class="calm-editor">
							<span class="calm-editor__val" role="textbox" aria-label="${c.cols.price}: ${name}">${ar ? fmtPriceNumber(row.price, "ar") : row.price.toFixed(2)}</span>
						</div>`;
					} else {
						inner = `<div class="calm-cell"><span class="calm-price">${fmtPriceNumber(row.price, locale)}</span></div>`;
					}
				} else if (col.id === "stock") {
					const num = fmt.num(row.stock, locale);
					if (row.stock === 0) {
						inner = `<div class="calm-cell"><span class="calm-stock calm-stock--zero">${num}</span></div>`;
					} else if (row.stock < 5) {
						inner = `<div class="calm-cell"><span class="calm-stock calm-stock--low">${num} · ${c.lowStock}</span></div>`;
					} else {
						inner = `<div class="calm-cell"><span class="calm-stock">${num}</span></div>`;
					}
				} else if (col.id === "status") {
					const st = c.status[row.status];
					inner = `<div class="calm-cell">
						<div class="calm-picker-cell">
							<span data-slot="badge" class="ts-badge ts-badge--${st.tone}">${st.label}</span>
							${isCellHover ? `<span class="calm-picker-chevron">${tsIcon("chevron", { size: 13 })}</span>` : ""}
						</div>
					</div>`;
				} else if (col.id === "category") {
					inner = `<div class="calm-cell"><span class="calm-muted">${c.category[row.category]}</span></div>`;
				} else if (col.id === "updated") {
					inner = `<div class="calm-cell"><span class="calm-muted">${fmtDate(row.updated, locale)}</span></div>`;
				} else if (col.id === "featured") {
					// Quiet at rest: muted check for yes, empty for no. Real checkbox on row hover or active.
					if (isHoveredRow) {
						inner = `<div class="calm-check-cell">${checkboxHtml({ checked: row.featured, label: `${c.cols.featured}: ${name}` })}</div>`;
					} else if (row.featured) {
						inner = `<div class="calm-cell"><span class="calm-feat-check" aria-label="${c.cols.featured}">${tsIcon("check", { size: 14 })}</span></div>`;
					} else {
						inner = `<div class="calm-cell"></div>`;
					}
				} else if (col.id === "arabicDesc") {
					if (row.descState === "done") {
						inner = `<div class="calm-cell"><span class="calm-agent-text" dir="rtl" lang="ar">${row.desc}</span></div>`;
					} else if (row.descState === "running") {
						inner = `<div class="calm-cell"><div class="calm-agent-running"><span data-slot="skeleton" class="ts-skeleton" aria-hidden="true"></span><span class="calm-agent-state calm-agent-state--running">${c.running}</span></div></div>`;
					} else if (row.descState === "failed") {
						inner = `<div class="calm-cell"><div class="calm-agent-failed"><span class="calm-agent-state calm-agent-state--failed">${c.failed}</span><button type="button" class="calm-retry-btn">${tsIcon("redo", { size: 12 })}<span>${c.retry}</span></button></div></div>`;
					} else {
						inner = `<div class="calm-cell"><span class="calm-agent-state calm-agent-state--queued">${tsIcon("clock", { size: 12 })}<span>${c.queued}</span></span></div>`;
					}
				}

				return `<td class="${tdCls}"${isActive ? ' data-active=""' : ""}${isEditing ? ' data-editing=""' : ""}${isCellHover ? ' data-cell-hover=""' : ""}>${inner}</td>`;
			})
			.join("")}
	</tr>`;
		})
		.join("")}
</tbody>`;

	const tfootHtml = `<tfoot class="calm-tfoot">
	<tr>
		<td class="calm-td calm-pin-check" aria-hidden="true"></td>
		<td class="calm-td calm-pin-first"><div class="calm-cell"><span class="calm-total"><span class="calm-total__val">${c.totals.products(40)}</span></span></div></td>
		<td class="calm-td calm-td--end"><div class="calm-cell"><span class="calm-total"><span class="calm-total__label">${c.totals.avg}</span><span class="calm-total__val">${fmtPriceNumber(303, locale)}</span></span></div></td>
		<td class="calm-td calm-td--end"><div class="calm-cell"><span class="calm-total"><span class="calm-total__label">${c.totals.sum}</span><span class="calm-total__val">${fmt.num(1095, locale)}</span></span></div></td>
		<td class="calm-td" aria-hidden="true"></td>
		<td class="calm-td" aria-hidden="true"></td>
		<td class="calm-td" aria-hidden="true"></td>
		<td class="calm-td" aria-hidden="true"></td>
		<td class="calm-td"><div class="calm-cell"><span class="calm-total"><span class="calm-total__val">${c.totals.filled(70)}</span></span></div></td>
	</tr>
</tfoot>`;

	return `<section class="calm-card" aria-label="${c.pageTitle}">
	<div class="calm-card__head">
		<div class="calm-bar" role="search">
			<button type="button" class="calm-bar__view" aria-haspopup="menu">
				<span>${c.viewAll}</span>
				<span class="calm-bar__view-count">${fmt.num(40, locale)}</span>
				${tsIcon("updown", { size: 13 })}
			</button>
			<span class="calm-bar__sep calm-bar__sep--start" aria-hidden="true"></span>
			<div class="calm-bar__search">
				<span class="calm-bar__search-icon">${tsIcon("search", { size: 15 })}</span>
				<input type="search" class="calm-bar__input" placeholder="${c.searchPh}" aria-label="${c.searchPh}" readonly />
			</div>
			<span class="calm-bar__sep" aria-hidden="true"></span>
			<div class="calm-bar__actions">
				<button type="button" class="calm-bar__btn">${tsIcon("classify", { size: 14 })}<span>${c.filter}</span></button>
				<button type="button" class="calm-bar__btn calm-bar__btn--icon" aria-label="${c.columns}" title="${c.columns}"${showColumnsMenu ? ' data-open="" aria-expanded="true"' : ""}>${tsIcon("layout", { size: 15 })}</button>
			</div>
		</div>
	</div>
	${selBarHtml}
	<div class="calm-wrap">
		<div class="calm-scroll">
			<table class="calm-table${isCompact ? " calm-table--compact" : ""}" role="grid"${mobile ? ' data-scrolled-inline=""' : ""}>
				${theadHtml}
				${tbodyHtml}
				${tfootHtml}
			</table>
		</div>
	</div>
	${showColumnsMenu ? columnsPopoverHtml(locale, { density }) : ""}
</section>`;
}

// ---------------------------------------------------------------------------
// Today's "Sheet" Card (rebuilt for compare-en-light.html)
// ---------------------------------------------------------------------------

function todayCardHtml(rows = PRODUCTS.slice(0, 8)) {
	const c = COPY.en;
	return `<section class="today-card" aria-label="Today's RecordTable">
	<div class="today-card__head">
		<div class="today-card__title-row">
			<h3 class="today-card__title">Products</h3>
			<span class="ts-card__count">40</span>
		</div>
		<div class="today-card__tools">
			<input type="search" data-slot="input" class="ts-input today-card__search" placeholder="Search products" aria-label="Search products" readonly />
			<button type="button" data-slot="button" class="ts-button ts-button--soft ts-button--sm">${tsIcon("classify", { size: 13 })}<span>Filter</span></button>
			<button type="button" data-slot="button" class="ts-button ts-button--soft ts-button--sm">${tsIcon("layout", { size: 13 })}<span>Columns</span></button>
			<button type="button" data-slot="button" class="ts-button ts-button--solid ts-button--sm">Add product</button>
		</div>
	</div>
	<table class="today-table" role="grid">
		<thead>
			<tr>
				<th class="today-th today-th--center" style="inline-size:40px">${checkboxHtml({ label: "Select all" })}</th>
				<th class="today-th" style="inline-size:236px">Product</th>
				<th class="today-th today-th--end" style="inline-size:122px">Price ${tsIcon("arrowdown", { size: 11 })}</th>
				<th class="today-th today-th--end" style="inline-size:88px">Stock</th>
				<th class="today-th" style="inline-size:112px">Status</th>
				<th class="today-th" style="inline-size:96px">Category</th>
				<th class="today-th" style="inline-size:108px">Updated</th>
				<th class="today-th today-th--center" style="inline-size:70px">Featured</th>
				<th class="today-th" style="min-inline-size:240px">
					<div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
						<span style="display:inline-flex;align-items:center;gap:6px;color:var(--ts-text-emphasis);font-weight:600">${portraitAvatar("alexandria", 18)}<span>Arabic description</span></span>
						<span style="display:inline-flex;align-items:center;gap:6px"><span>28 of 40</span><button type="button" class="calm-th__agent-run">${tsIcon("play", { size: 10 })}<span>Run</span></button></span>
					</div>
				</th>
			</tr>
		</thead>
		<tbody>
			${rows
				.map((row, idx) => {
					const st = c.status[row.status];
					const low = row.stock > 0 && row.stock < 5;
					return `<tr>
				<td class="today-td today-td--center"><div class="today-cell">${checkboxHtml({ label: row.en })}</div></td>
				<td class="today-td"><div class="today-cell"><span class="today-tile">${row.initials}</span><div class="today-prod-copy"><span class="today-prod-name">${row.en}</span><span class="today-prod-sku">${row.sku}</span></div></div></td>
				<td class="today-td today-td--end"${idx === 0 ? ' data-active=""' : ""}><div class="today-cell"><span>${fmtPriceWithCurrency(row.price, "en")}</span></div></td>
				<td class="today-td today-td--end"><div class="today-cell">${low ? `<span class="today-stock-low"><span class="today-stock-pill">Low</span><span>${row.stock}</span></span>` : `<span>${row.stock}</span>`}</div></td>
				<td class="today-td"><div class="today-cell"><span data-slot="badge" class="ts-badge ts-badge--${st.tone}">${st.label}</span></div></td>
				<td class="today-td"><div class="today-cell"><span data-slot="badge" class="ts-badge ts-badge--default">${c.category[row.category]}</span></div></td>
				<td class="today-td"><div class="today-cell"><span>${fmtDate(row.updated, "en")}</span></div></td>
				<td class="today-td today-td--center"><div class="today-cell">${checkboxHtml({ checked: row.featured, label: `Featured: ${row.en}` })}</div></td>
				<td class="today-td"><div class="today-cell">${row.descState === "done" ? `<span class="calm-agent-text" style="font-size:12px" dir="rtl" lang="ar">${row.desc}</span>` : `<span class="calm-agent-state calm-agent-state--queued">${tsIcon("clock", { size: 12 })}<span>Queued</span></span>`}</div></td>
			</tr>`;
				})
				.join("")}
		</tbody>
		<tfoot class="today-tfoot">
			<tr>
				<td class="today-td"></td>
				<td class="today-td"><div class="today-cell">Count <strong>40</strong></div></td>
				<td class="today-td today-td--end"><div class="today-cell">Avg <strong>SAR 303.00</strong></div></td>
				<td class="today-td today-td--end"><div class="today-cell">Sum <strong>1,095</strong></div></td>
				<td class="today-td"></td>
				<td class="today-td"></td>
				<td class="today-td"></td>
				<td class="today-td"></td>
				<td class="today-td"><div class="today-cell">Filled <strong>70%</strong></div></td>
			</tr>
		</tfoot>
	</table>
	<div class="today-addrow">+ Add product</div>
</section>`;
}

// ---------------------------------------------------------------------------
// Full Products Page in Store App Shell
// ---------------------------------------------------------------------------

function fullPageHtml({ locale = "en", theme = "light", density = "calm", mobile = false, showStates = false, showColumnsMenu = false } = {}) {
	const c = COPY[locale];
	const rows = mobile ? PRODUCTS.slice(0, 8) : PRODUCTS;
	const stateLegend = showStates
		? `<div class="calm-legend" aria-label="States shown">
	<span class="calm-legend__item"><strong>Rows 1–2:</strong> selected + selection bar</span>
	<span class="calm-legend__item"><strong>Row 3:</strong> row hover, Status picker hover (+ chevron), Featured yes checkbox</span>
	<span class="calm-legend__item"><strong>Row 4:</strong> active cell ring (Price) after click</span>
	<span class="calm-legend__item"><strong>Row 5:</strong> inline cell edit (Price)</span>
	<span class="calm-legend__item"><strong>Row 6:</strong> Featured yes at rest (muted check)</span>
	<span class="calm-legend__item"><strong>Row 7:</strong> row hover Featured no checkbox + Agent failed with Retry</span>
</div>`
		: "";

	const body = `<div class="template-shell">
	${sidebarHtml(locale)}
	<main class="template-shell__panel">
		<header class="calm-page-head">
			<div class="calm-page-head__copy">
				<h1 class="calm-page-head__title">${c.pageTitle}</h1>
				<p class="calm-page-head__sub">${c.pageSub}</p>
				<div class="calm-page-head__meta">
					<span data-slot="badge" class="ts-badge ts-badge--default" style="font-weight:500">${c.demoBadge}</span>
				</div>
			</div>
			<div class="calm-page-head__actions">
				<button type="button" data-slot="button" class="ts-button ts-button--solid ts-button--md">
					${tsIcon("plus", { size: 15 })}
					<span>${c.addProduct}</span>
				</button>
			</div>
		</header>
		${stateLegend}
		${calmCardHtml({ locale, density, mobile, showStates, showColumnsMenu, rows })}
	</main>
</div>`;

	return docHtml({
		title: `RecordTable Calm — ${locale.toUpperCase()} ${theme}${density === "compact" ? " Compact" : ""}${showStates ? " States" : ""}${mobile ? " 390px" : ""}`,
		locale,
		theme,
		body,
	});
}

function docHtml({ title, locale, theme, body }) {
	return `<!doctype html>
<html lang="${locale}" dir="${locale === "ar" ? "rtl" : "ltr"}" data-theme="${theme}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
<style>${BASE_CSS}\n${CALM_CSS}</style>
</head>
<body>${body}</body>
</html>`;
}

// ---------------------------------------------------------------------------
// Compare Page (Today vs Calm stacked at 1440 px)
// ---------------------------------------------------------------------------

function comparePageHtml() {
	const body = `<main class="compare-page">
	<section class="compare-section">
		<div class="compare-section__head">
			<h2 class="compare-section__title">Today · Option A "Sheet" (D54)</h2>
			<p class="compare-section__note">36 px rows, column dividers, bold everywhere, pills on Status/Category/Low, flush toolbar controls, active ring at rest.</p>
		</div>
		${todayCardHtml(PRODUCTS.slice(0, 8))}
	</section>
	<section class="compare-section">
		<div class="compare-section__head">
			<h2 class="compare-section__title">Proposed · "Calm"</h2>
			<p class="compare-section__note">56 px rows, row hairlines only, 40 px thumbnail + 2-line regular name, Status-only pill, currency in header, quiet Featured & totals, unified search bar with 12 px gap.</p>
		</div>
		${calmCardHtml({ locale: "en", density: "calm", rows: PRODUCTS.slice(0, 8) })}
	</section>
</main>`;
	return docHtml({ title: "RecordTable Compare — Today vs Calm (EN Light)", locale: "en", theme: "light", body });
}

// ---------------------------------------------------------------------------
// Index Page
// ---------------------------------------------------------------------------

function indexPageHtml() {
	const pages = [
		{ file: "compare-en-light.html", desc: "Today's Sheet look and the proposed Calm look stacked at 1440 px for direct comparison." },
		{ file: "calm-en-light.html", desc: "Full Products page in the store app shell (1440 px, English, light, 12 rows)." },
		{ file: "calm-en-dark.html", desc: "Full Products page in dark theme (1440 px, English, dark, 12 rows)." },
		{ file: "calm-ar-light.html", desc: "Full Products page in Arabic RTL light theme (Arabic-Indic digits, currency in header)." },
		{ file: "calm-ar-dark.html", desc: "Full Products page in Arabic RTL dark theme." },
		{ file: "calm-states-en-light.html", desc: "Row hover + picker cell hover with chevron, active cell ring after click, inline edit, Featured rest vs hover, failed agent with Retry, and 2-row selection bar." },
		{ file: "calm-compact-en-light.html", desc: "Compact density (36 px rows, 24 px thumbnail, 1-line names) with the Columns & Density popover showing SKU hidden by default." },
		{ file: "calm-390-en-light.html", desc: "390 px mobile view in English LTR with pinned first column edge line, inline body scroll, and zero page overflow." },
		{ file: "calm-390-ar-light.html", desc: "390 px mobile view in Arabic RTL with pinned first column on the inline-start edge and zero page overflow." },
	];
	const body = `<main style="max-inline-size:52rem;margin:0 auto;padding:var(--ts-space-8) var(--ts-space-6)">
	<h1 style="margin:0 0 var(--ts-space-2);font-size:var(--ts-heading-lg-font-size);line-height:var(--ts-heading-lg-line-height);font-weight:600;color:var(--ts-text-emphasis)">RecordTable · Calm direction comps</h1>
	<p style="margin:0 0 var(--ts-space-6);color:var(--ts-text-secondary)">Static HTML comps for amending the Look section of PLAN.md D54. Tokens only, logical properties, IBM Plex Sans / IBM Plex Sans Arabic, icons from icons.ts.</p>
	<ul style="list-style:none;margin:0;padding:0;display:grid;gap:var(--ts-space-3)">
		${pages
			.map(
				(p) => `<li style="padding:var(--ts-space-4);border:1px solid var(--ts-border-subtle);border-radius:var(--ts-radius-xl);background:var(--ts-surface);box-shadow:var(--ts-shadow-100)">
			<a href="${p.file}" style="color:var(--ts-link);font-weight:500;text-decoration:none;font-size:var(--ts-text-sm-font-size)">${p.file}</a>
			<p style="margin:var(--ts-space-1) 0 0;color:var(--ts-text-secondary);font-size:var(--ts-text-xs-font-size)">${p.desc}</p>
		</li>`,
			)
			.join("")}
	</ul>
</main>`;
	return docHtml({ title: "RecordTable Calm Comps — Index", locale: "en", theme: "light", body });
}

// ---------------------------------------------------------------------------
// Write all 10 HTML files
// ---------------------------------------------------------------------------

const outputs = [
	["index.html", indexPageHtml()],
	["compare-en-light.html", comparePageHtml()],
	["calm-en-light.html", fullPageHtml({ locale: "en", theme: "light" })],
	["calm-en-dark.html", fullPageHtml({ locale: "en", theme: "dark" })],
	["calm-ar-light.html", fullPageHtml({ locale: "ar", theme: "light" })],
	["calm-ar-dark.html", fullPageHtml({ locale: "ar", theme: "dark" })],
	["calm-states-en-light.html", fullPageHtml({ locale: "en", theme: "light", showStates: true })],
	["calm-compact-en-light.html", fullPageHtml({ locale: "en", theme: "light", density: "compact", showColumnsMenu: true })],
	["calm-390-en-light.html", fullPageHtml({ locale: "en", theme: "light", mobile: true })],
	["calm-390-ar-light.html", fullPageHtml({ locale: "ar", theme: "light", mobile: true })],
];

for (const [name, html] of outputs) {
	writeFileSync(`${DIR}/${name}`, html, "utf8");
}

console.log(`Generated ${outputs.length} HTML files in ${DIR}`);
