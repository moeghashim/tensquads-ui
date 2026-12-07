// RecordTable design comps generator (Option A: Sheet vs Option B: List).
// Run: node apps/preview/.impeccable/mocks/record-table/record-table.mjs
// Writes 39 static HTML files (38 screen comps + 1 spec sheet) into this folder.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { fmt, R } from "../date-range/kit.mjs";
import { icons as siteIcons, mate, mateName } from "../site/parts.mjs";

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
// RecordTable CSS — single block, tokens only, logical properties only.
// This is the visual spec for the component build.
// ---------------------------------------------------------------------------

export const RECORD_TABLE_CSS = `
/* ==========================================================================
   RecordTable component styles (Option A: Sheet & Option B: List)
   Tokens only (--ts-*), logical properties only, LTR & RTL, light & dark.
   ========================================================================== */

.ts-ic {
	display: inline-block;
	flex: none;
	vertical-align: middle;
}
[dir="rtl"] .ts-ic--mirror {
	transform: scaleX(-1);
}
.ts-ic--forward {
	transform: scaleX(-1);
}
[dir="rtl"] .ts-ic--forward {
	transform: none;
}

/* Card head toolbar for RecordTable */
.ts-rt-card {
	position: relative;
	overflow: visible;
}
.ts-rt-card > .ts-card__header {
	align-items: center;
	padding-block-end: var(--ts-space-4);
	border-block-end: 1px solid var(--ts-border-subtle);
}
.ts-rt-card > .ts-card__body {
	position: relative;
	border-end-start-radius: var(--ts-radius-2xl);
	border-end-end-radius: var(--ts-radius-2xl);
}
.ts-rt-toolbar {
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	justify-content: flex-end;
	gap: var(--ts-space-2);
	min-inline-size: 0;
}
.ts-rt-search {
	position: relative;
	display: inline-flex;
	align-items: center;
	inline-size: 13rem;
	min-inline-size: 0;
}
.ts-rt-search__icon {
	position: absolute;
	inset-inline-start: var(--ts-space-2-5);
	color: var(--ts-text-tertiary);
	pointer-events: none;
}
.ts-rt-search [data-slot="input"].ts-input {
	inline-size: 100%;
	block-size: var(--ts-control-sm);
	padding-inline-start: var(--ts-space-8);
	padding-inline-end: var(--ts-space-2-5);
	font-size: var(--ts-text-sm-font-size);
}
.ts-rt-toolbar__btn {
	position: relative;
	gap: var(--ts-space-1-5);
}
.ts-rt-toolbar__badge {
	display: inline-flex;
	align-items: center;
	justify-content: center;
	min-inline-size: 1.125rem;
	block-size: 1.125rem;
	padding-inline: var(--ts-space-1);
	border-radius: var(--ts-radius-full);
	background: var(--ts-primary-solid);
	color: var(--ts-text-inverse);
	font-size: var(--ts-text-xs-font-size);
	font-weight: 600;
	font-variant-numeric: tabular-nums;
}

/* Filter bar above table */
.ts-rt-filterbar {
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	gap: var(--ts-space-2);
	padding: var(--ts-space-2-5) var(--ts-space-5);
	border-block-end: 1px solid var(--ts-border-subtle);
	background: var(--ts-surface);
}
.ts-rt-filter-chip {
	display: inline-flex;
	align-items: center;
	gap: var(--ts-space-1);
	block-size: var(--ts-control-xs);
	padding-inline-start: var(--ts-space-2-5);
	padding-inline-end: var(--ts-space-1);
	border: 1px solid var(--ts-border);
	border-radius: var(--ts-radius-full);
	background: var(--ts-surface-secondary);
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-xs-font-size);
	line-height: 1;
	white-space: nowrap;
}
.ts-rt-filter-chip strong {
	color: var(--ts-text-emphasis);
	font-weight: 600;
}
.ts-rt-filter-chip__remove {
	display: inline-grid;
	place-items: center;
	inline-size: 1.25rem;
	block-size: 1.25rem;
	padding: 0;
	border: 0;
	border-radius: var(--ts-radius-full);
	background: transparent;
	color: var(--ts-text-tertiary);
	cursor: pointer;
}
.ts-rt-filter-chip__remove:hover {
	background: var(--ts-ghost-hover);
	color: var(--ts-text-emphasis);
}
.ts-rt-filterbar__clear {
	margin-inline-start: auto;
}

/* Selection action bar (D36 enter/exit, D31 agent-confirm on Delete) */
.ts-rt-selection-bar {
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	gap: var(--ts-space-2);
	padding: var(--ts-space-2-5) var(--ts-space-5);
	border-block-end: 1px solid var(--ts-border);
	background: var(--ts-surface-secondary);
	transition:
		opacity var(--ts-duration-enter) var(--ts-ease-enter),
		transform var(--ts-duration-enter) var(--ts-ease-enter);
}
.ts-rt-selection-bar__count {
	display: inline-flex;
	align-items: center;
	gap: var(--ts-space-2);
	color: var(--ts-text-emphasis);
	font-size: var(--ts-text-sm-font-size);
	font-weight: 600;
	font-variant-numeric: tabular-nums;
	margin-inline-end: var(--ts-space-2);
}
.ts-rt-selection-bar__actions {
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	gap: var(--ts-space-2);
	flex: 1;
}
.ts-rt-selection-bar__danger {
	margin-inline-start: auto;
}
.ts-rt-selection-bar__mate {
	display: inline-flex;
	align-items: center;
	inline-size: 18px;
	block-size: 18px;
	border-radius: var(--ts-radius-full);
	overflow: hidden;
	flex: none;
}

/* Scroll container */
.ts-rt-root {
	position: relative;
	min-inline-size: 0;
}
.ts-rt-scroll {
	position: relative;
	inline-size: 100%;
	max-inline-size: 100%;
	overflow-x: auto;
	overscroll-behavior-inline: contain;
	border-end-start-radius: var(--ts-radius-2xl);
	border-end-end-radius: var(--ts-radius-2xl);
}
.ts-rt-table {
	inline-size: 100%;
	min-inline-size: 1096px;
	border-collapse: separate;
	border-spacing: 0;
	table-layout: fixed;
	color: var(--ts-text);
	font-size: var(--ts-text-sm-font-size);
	font-variant-numeric: tabular-nums;
	text-align: start;
}
.ts-rt-table caption {
	position: absolute;
	inline-size: 1px;
	block-size: 1px;
	overflow: hidden;
	clip-path: inset(50%);
	white-space: nowrap;
}

/* Shared cell base */
.ts-rt-th,
.ts-rt-td {
	position: relative;
	padding: 0;
	vertical-align: middle;
	background: var(--ts-surface);
	border-block-end: 1px solid var(--ts-border-subtle);
	white-space: nowrap;
}
.ts-rt-th {
	position: sticky;
	inset-block-start: 0;
	z-index: 3;
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-xs-font-size);
	font-weight: 500;
	border-block-end: 1px solid var(--ts-border);
	text-align: start;
}
.ts-rt-th--end,
.ts-rt-td--end {
	text-align: end;
}
.ts-rt-th--center,
.ts-rt-td--center {
	text-align: center;
}

/* Pinned columns (checkbox + Product) */
.ts-rt-pin-check {
	position: sticky;
	inset-inline-start: 0;
	z-index: 2;
	inline-size: 40px;
}
.ts-rt-pin-product {
	position: sticky;
	inset-inline-start: 40px;
	z-index: 2;
}
.ts-rt-th.ts-rt-pin-check,
.ts-rt-th.ts-rt-pin-product {
	z-index: 5;
}
/* Pinned edge line when scrolled inline */
.ts-rt-table[data-scrolled-inline] .ts-rt-pin-product {
	border-inline-end: 1px solid var(--ts-border-strong);
	box-shadow: 4px 0 8px -4px var(--ts-alpha-12);
}
[dir="rtl"] .ts-rt-table[data-scrolled-inline] .ts-rt-pin-product {
	box-shadow: -4px 0 8px -4px var(--ts-alpha-12);
}

/* Column header button */
.ts-rt-th__btn {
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
.ts-rt-th--end .ts-rt-th__btn {
	justify-content: flex-end;
}
.ts-rt-th--center .ts-rt-th__btn {
	justify-content: center;
}
.ts-rt-th__btn:hover,
.ts-rt-th__btn[data-open] {
	background: var(--ts-ghost-hover);
	color: var(--ts-text-emphasis);
}
.ts-rt-th__sort {
	color: var(--ts-text-emphasis);
}

/* Agent column header */
.ts-rt-th__agent {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: var(--ts-space-2);
	inline-size: 100%;
	block-size: 100%;
	padding-inline: var(--ts-space-3);
}
.ts-rt-th__agent-id {
	display: inline-flex;
	align-items: center;
	gap: var(--ts-space-1-5);
	min-inline-size: 0;
}
.ts-rt-th__agent-mate {
	display: inline-flex;
	align-items: center;
	inline-size: 20px;
	block-size: 20px;
	border-radius: var(--ts-radius-full);
	overflow: hidden;
	flex: none;
}
.ts-rt-th__agent-name {
	color: var(--ts-text-emphasis);
	font-weight: 600;
	overflow: hidden;
	text-overflow: ellipsis;
}
.ts-rt-th__agent-meta {
	display: inline-flex;
	align-items: center;
	gap: var(--ts-space-1-5);
	flex: none;
}
.ts-rt-th__coverage {
	color: var(--ts-text-tertiary);
	font-size: var(--ts-text-xs-font-size);
	font-variant-numeric: tabular-nums;
}
.ts-rt-th__run {
	display: inline-flex;
	align-items: center;
	gap: var(--ts-space-1);
	block-size: var(--ts-control-3xs);
	padding-inline: var(--ts-space-2);
	border: 1px solid var(--ts-border);
	border-radius: var(--ts-radius-full);
	background: var(--ts-surface);
	color: var(--ts-text-emphasis);
	font-family: var(--ts-font-sans);
	font-size: var(--ts-text-xs-font-size);
	font-weight: 500;
	cursor: pointer;
}
.ts-rt-th__run:hover {
	background: var(--ts-ghost-hover);
}
.ts-rt-th__run[data-running] {
	border-color: var(--ts-info-solid);
	background: var(--ts-info-surface);
	color: var(--ts-info-surface-text);
}

/* Cell inner layout */
.ts-rt-cell {
	display: flex;
	align-items: center;
	gap: var(--ts-space-2);
	inline-size: 100%;
	block-size: 100%;
	padding-inline: var(--ts-space-3);
	overflow: hidden;
}
.ts-rt-td--end .ts-rt-cell {
	justify-content: flex-end;
}
.ts-rt-td--center .ts-rt-cell {
	justify-content: center;
}
.ts-rt-check-cell {
	display: grid;
	place-items: center;
	inline-size: 100%;
	block-size: 100%;
}

/* Product cell: initials tile + title chip + SKU mono */
.ts-rt-product {
	display: flex;
	align-items: center;
	gap: var(--ts-space-2-5);
	min-inline-size: 0;
	inline-size: 100%;
}
.ts-rt-tile {
	display: grid;
	place-items: center;
	flex: none;
	inline-size: 28px;
	block-size: 28px;
	border-radius: var(--ts-radius-md);
	background: var(--ts-primary-soft);
	color: var(--ts-text-emphasis);
	font-size: var(--ts-text-xs-font-size);
	font-weight: 600;
	letter-spacing: 0.02em;
}
.ts-rt-product__copy {
	display: flex;
	flex-direction: column;
	min-inline-size: 0;
	gap: 1px;
}
.ts-rt-title-chip {
	display: inline-flex;
	align-items: center;
	max-inline-size: 100%;
	padding: 0;
	border: 0;
	background: transparent;
	color: var(--ts-text-emphasis);
	font-family: var(--ts-font-sans);
	font-size: var(--ts-text-sm-font-size);
	font-weight: 500;
	line-height: 1.2;
	text-align: start;
	cursor: pointer;
}
.ts-rt-title-chip:hover {
	color: var(--ts-link);
	text-decoration: underline;
	text-underline-offset: 2px;
}
.ts-rt-title-chip__text {
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
}
.ts-rt-sku {
	color: var(--ts-text-tertiary);
	font-family: var(--ts-font-mono);
	font-size: var(--ts-text-xs-font-size);
	line-height: 1.15;
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
}

/* Stock low warning (never colour alone: value + Low label) */
.ts-rt-stock-low {
	display: inline-flex;
	align-items: center;
	gap: var(--ts-space-1-5);
	color: var(--ts-warning-text);
	font-weight: 600;
}
[data-theme="dark"] .ts-rt-stock-low {
	color: var(--ts-orange-300);
}
.ts-rt-stock-low__pill {
	display: inline-flex;
	align-items: center;
	padding-block: 1px;
	padding-inline: var(--ts-space-1-5);
	border-radius: var(--ts-radius-full);
	background: var(--ts-warning-surface);
	color: var(--ts-warning-surface-text);
	font-size: var(--ts-text-xs-font-size);
	font-weight: 500;
	line-height: 1.25;
}
[data-theme="dark"] .ts-rt-stock-low__pill {
	color: var(--ts-orange-200);
}

/* Row states: hover & selected */
.ts-rt-tr:hover > .ts-rt-td {
	background: var(--ts-ghost-hover);
}
.ts-rt-tr[data-selected] > .ts-rt-td {
	background: var(--ts-primary-soft);
}
.ts-rt-tr[data-selected] .ts-rt-tile {
	background: var(--ts-surface);
	box-shadow: var(--ts-shadow-hairline);
}
.ts-rt-tr[data-selected] .ts-badge--default {
	background: var(--ts-surface);
	box-shadow: var(--ts-shadow-hairline);
}
[data-theme="dark"] .ts-rt-tr[data-selected] .ts-badge--success { color: var(--ts-green-300); }
[data-theme="dark"] .ts-rt-tr[data-selected] .ts-badge--warning { color: var(--ts-orange-200); }
[data-theme="dark"] .ts-rt-tr[data-selected] .ts-badge--danger { color: var(--ts-red-200); }

/* Active cell 2 px ring box */
.ts-rt-td[data-active]::after {
	content: "";
	position: absolute;
	inset: -1px;
	z-index: 4;
	border: 2px solid var(--ts-ring);
	border-radius: var(--ts-radius-xs);
	pointer-events: none;
}
.ts-rt-td[data-editing] {
	z-index: 6;
	overflow: visible;
}

/* Inline cell editor */
.ts-rt-editor {
	position: relative;
	display: flex;
	align-items: center;
	gap: var(--ts-space-1-5);
	inline-size: 100%;
	block-size: 100%;
	padding-inline: var(--ts-space-2-5);
	background: var(--ts-surface);
}
.ts-rt-editor__input {
	inline-size: 100%;
	min-inline-size: 0;
	block-size: 100%;
	border: 0;
	background: transparent;
	color: var(--ts-text-emphasis);
	font-family: var(--ts-font-sans);
	font-size: var(--ts-text-sm-font-size);
	font-weight: 500;
	font-variant-numeric: tabular-nums;
	text-align: end;
	outline: none;
}
.ts-rt-editor__hint {
	flex: none;
	padding-block: 1px;
	padding-inline: var(--ts-space-1);
	border: 1px solid var(--ts-border);
	border-radius: var(--ts-radius-xs);
	background: var(--ts-surface-secondary);
	color: var(--ts-text-tertiary);
	font-family: var(--ts-font-mono);
	font-size: var(--ts-text-xs-font-size);
	line-height: 1.2;
}

/* Saving dot & Saved drawn check */
.ts-rt-save-mark {
	display: inline-flex;
	align-items: center;
	gap: var(--ts-space-1);
	flex: none;
}
.ts-rt-saving-dot {
	inline-size: 7px;
	block-size: 7px;
	border-radius: var(--ts-radius-full);
	background: var(--ts-info-solid);
	animation: ts-skeleton-pulse 1.2s var(--ts-ease-basic) infinite;
}
.ts-rt-saved-check {
	display: inline-grid;
	place-items: center;
	color: var(--ts-success-text);
}
[data-theme="dark"] .ts-rt-saved-check {
	color: var(--ts-green-300);
}
.ts-rt-saved-check svg path {
	stroke-dasharray: 24;
	stroke-dashoffset: 0;
	animation: ts-motion-draw var(--ts-duration-enter) var(--ts-ease-enter) backwards;
}

/* Agent column cell states */
.ts-rt-agent-cell {
	display: flex;
	align-items: center;
	gap: var(--ts-space-2);
	inline-size: 100%;
	min-inline-size: 0;
}
.ts-rt-agent-text {
	color: var(--ts-text);
	font-size: var(--ts-text-xs-font-size);
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
}
.ts-rt-agent-running {
	display: flex;
	align-items: center;
	gap: var(--ts-space-2);
	inline-size: 100%;
	min-inline-size: 0;
}
.ts-rt-agent-running .ts-skeleton {
	flex: 1;
	min-inline-size: 4rem;
	block-size: var(--ts-space-2-5);
}
.ts-rt-agent-state {
	display: inline-flex;
	align-items: center;
	gap: var(--ts-space-1);
	flex: none;
	font-size: var(--ts-text-xs-font-size);
	font-weight: 500;
}
.ts-rt-agent-state--running {
	color: var(--ts-info-text);
}
[data-theme="dark"] .ts-rt-agent-state--running {
	color: var(--ts-info-surface-text);
}
.ts-rt-agent-state--queued {
	color: var(--ts-text-tertiary);
}
.ts-rt-agent-state--failed {
	color: var(--ts-danger-text);
}
[data-theme="dark"] .ts-rt-agent-state--failed {
	color: var(--ts-red-300);
}
.ts-rt-retry-btn {
	margin-inline-start: auto;
	block-size: var(--ts-control-3xs);
	padding-inline: var(--ts-space-2);
	border: 1px solid var(--ts-border);
	border-radius: var(--ts-radius-md);
	background: var(--ts-surface);
	color: var(--ts-text-emphasis);
	font-family: var(--ts-font-sans);
	font-size: var(--ts-text-xs-font-size);
	font-weight: 500;
	display: inline-flex;
	align-items: center;
	gap: var(--ts-space-1);
	cursor: pointer;
}
.ts-rt-retry-btn:hover {
	background: var(--ts-ghost-hover);
}

/* Totals row (pinned at bottom) & Add-product footer row */
.ts-rt-tfoot .ts-rt-td {
	position: sticky;
	inset-block-end: 0;
	z-index: 3;
	border-block-start: 1px solid var(--ts-border);
	border-block-end: 1px solid var(--ts-border-subtle);
	background: var(--ts-surface-secondary);
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-xs-font-size);
}
.ts-rt-tfoot .ts-rt-pin-check,
.ts-rt-tfoot .ts-rt-pin-product {
	z-index: 5;
}
.ts-rt-total {
	display: flex;
	align-items: center;
	gap: var(--ts-space-1-5);
	padding-inline: var(--ts-space-3);
	block-size: 100%;
	white-space: nowrap;
}
.ts-rt-td--end .ts-rt-total {
	justify-content: flex-end;
}
.ts-rt-total__label {
	color: var(--ts-text-tertiary);
}
.ts-rt-total__val {
	color: var(--ts-text-emphasis);
	font-weight: 600;
	font-variant-numeric: tabular-nums;
}
.ts-rt-addrow {
	display: flex;
	align-items: center;
	padding: var(--ts-space-2) var(--ts-space-4);
	background: var(--ts-surface);
	border-end-start-radius: var(--ts-radius-2xl);
	border-end-end-radius: var(--ts-radius-2xl);
}
.ts-rt-addrow__btn {
	display: inline-flex;
	align-items: center;
	gap: var(--ts-space-1-5);
	block-size: var(--ts-control-sm);
	padding-inline: var(--ts-space-2-5);
	border: 0;
	border-radius: var(--ts-radius-md);
	background: transparent;
	color: var(--ts-text-secondary);
	font-family: var(--ts-font-sans);
	font-size: var(--ts-text-sm-font-size);
	font-weight: 500;
	cursor: pointer;
}
.ts-rt-addrow__btn:hover {
	background: var(--ts-ghost-hover);
	color: var(--ts-text-emphasis);
}

/* ==========================================================================
   Option A: Sheet (spreadsheet grid, 36 px rows, vertical hairlines)
   ========================================================================== */
.ts-record-table--sheet .ts-rt-th {
	block-size: 36px;
	background: var(--ts-surface-secondary);
	border-inline-end: 1px solid var(--ts-border-subtle);
}
.ts-record-table--sheet .ts-rt-td {
	block-size: 36px;
	border-inline-end: 1px solid var(--ts-border-subtle);
}
.ts-record-table--sheet .ts-rt-th:last-child,
.ts-record-table--sheet .ts-rt-td:last-child {
	border-inline-end: 0;
}
.ts-record-table--sheet .ts-rt-tile {
	inline-size: 24px;
	block-size: 24px;
	border-radius: var(--ts-radius-sm);
	font-size: var(--ts-text-xs-font-size);
}
.ts-record-table--sheet .ts-rt-product {
	gap: var(--ts-space-2);
}
.ts-record-table--sheet .ts-rt-product__copy {
	gap: 0;
}
.ts-record-table--sheet .ts-rt-title-chip {
	line-height: 1.15;
}
.ts-record-table--sheet .ts-rt-sku {
	line-height: 1.1;
}
.ts-record-table--sheet .ts-rt-tfoot .ts-rt-td {
	block-size: 36px;
}

/* ==========================================================================
   Option B: List (DataTable look, 56 px rows, horizontal rules only)
   ========================================================================== */
.ts-record-table--list .ts-rt-th {
	block-size: 40px;
	background: var(--ts-surface);
	border-inline-end: 0;
}
.ts-record-table--list .ts-rt-td {
	block-size: 56px;
	border-inline-end: 0;
}
.ts-record-table--list .ts-rt-tile {
	inline-size: 32px;
	block-size: 32px;
	border-radius: var(--ts-radius-lg);
}
.ts-record-table--list .ts-rt-product__copy {
	gap: 2px;
}
.ts-record-table--list .ts-rt-tfoot .ts-rt-td {
	block-size: 42px;
}

/* ==========================================================================
   Floating popups positioned for static comps (Combobox, Menu, Popover)
   ========================================================================== */
.ts-rt-pop-anchor {
	position: absolute;
	z-index: 20;
}
.ts-rt-picker-pop {
	inline-size: 13.5rem;
}
.ts-rt-picker-pop .ts-combobox-control {
	margin-block-end: var(--ts-space-1-5);
}
.ts-rt-menu-wrap {
	display: flex;
	align-items: flex-start;
	gap: var(--ts-space-1);
}
.ts-rt-menu-sub {
	min-inline-size: 11rem;
}
.ts-rt-menu-chevron {
	margin-inline-start: auto;
	color: var(--ts-text-tertiary);
}

/* Columns popover */
.ts-rt-cols-pop {
	inline-size: 18rem;
	padding: var(--ts-space-3);
	gap: var(--ts-space-2);
}
.ts-rt-cols-list {
	display: grid;
	gap: var(--ts-space-1);
}
.ts-rt-cols-row {
	display: flex;
	align-items: center;
	gap: var(--ts-space-2);
	padding: var(--ts-space-1-5) var(--ts-space-2);
	border-radius: var(--ts-radius-md);
	color: var(--ts-text);
	font-size: var(--ts-text-sm-font-size);
}
.ts-rt-cols-row__grip {
	display: inline-grid;
	place-items: center;
	inline-size: 20px;
	block-size: 20px;
	color: var(--ts-text-tertiary);
	flex: none;
}
.ts-rt-cols-row__label {
	flex: 1;
	min-inline-size: 0;
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
}
.ts-rt-cols-row__pin {
	color: var(--ts-text-tertiary);
	font-size: var(--ts-text-xs-font-size);
	padding-inline: var(--ts-space-1-5);
	padding-block: 1px;
	border-radius: var(--ts-radius-full);
	background: var(--ts-surface-secondary);
}
.ts-rt-cols-row[data-moving] {
	background: var(--ts-surface);
	box-shadow: var(--ts-shadow-200);
	outline: 2px solid var(--ts-ring);
	outline-offset: -1px;
	color: var(--ts-text-emphasis);
	font-weight: 500;
}
.ts-rt-cols-row[data-moving] .ts-rt-cols-row__grip {
	color: var(--ts-ring);
}
.ts-rt-cols-kbd {
	display: inline-flex;
	align-items: center;
	gap: var(--ts-space-1);
	padding-block: 1px;
	padding-inline: var(--ts-space-1-5);
	border: 1px solid var(--ts-border);
	border-radius: var(--ts-radius-xs);
	background: var(--ts-surface-secondary);
	color: var(--ts-text-secondary);
	font-family: var(--ts-font-mono);
	font-size: var(--ts-text-xs-font-size);
	direction: ltr;
	unicode-bidi: isolate;
}
.ts-rt-live-caption {
	display: flex;
	align-items: center;
	gap: var(--ts-space-2-5);
	margin-block-start: var(--ts-space-3);
	padding: var(--ts-space-2-5) var(--ts-space-4);
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-xl);
	background: var(--ts-surface);
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-xs-font-size);
}
.ts-rt-live-caption strong {
	color: var(--ts-text-emphasis);
	font-weight: 600;
}

/* Empty state inside table body */
.ts-rt-empty-cell {
	padding: var(--ts-space-8) var(--ts-space-4);
	background: var(--ts-surface);
	border-block-end: 0;
	white-space: normal;
}

/* Responsive 390 px: two-row card head (search on its own row), inline table scroll */
@media (max-width: 40rem) {
	.ts-rt-card > .ts-card__header {
		flex-direction: column;
		align-items: stretch;
		gap: var(--ts-space-3);
		padding: var(--ts-space-4);
	}
	.ts-rt-card > .ts-card__header .ts-card__head-end {
		inline-size: 100%;
		justify-content: flex-start;
	}
	.ts-rt-toolbar {
		inline-size: 100%;
		justify-content: flex-start;
		gap: var(--ts-space-2);
	}
	.ts-rt-search {
		flex: 1 0 100%;
		inline-size: 100%;
		order: -1;
	}
	.ts-rt-toolbar__primary {
		margin-inline-start: auto;
	}
	.ts-rt-filterbar,
	.ts-rt-selection-bar {
		padding-inline: var(--ts-space-4);
	}
	.ts-rt-pin-product {
		max-inline-size: 168px;
	}
}

@media (prefers-reduced-motion: reduce) {
	.ts-rt-saving-dot,
	.ts-rt-saved-check svg path {
		animation: none;
	}
	.ts-rt-selection-bar {
		transition-property: opacity;
	}
}
`;

// ---------------------------------------------------------------------------
// Shell & comp framing CSS (D51 raised surfaces on --ts-canvas)
// ---------------------------------------------------------------------------

const SHELL_CSS = `
.template-shell {
	min-block-size: 100vh;
}
.template-shell__panel {
	background: var(--ts-canvas);
	border-radius: 0;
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
.rt-comp-badge {
	display: inline-flex;
	align-items: center;
	gap: var(--ts-space-1-5);
	padding-block: var(--ts-space-0-5);
	padding-inline: var(--ts-space-2-5);
	border-radius: var(--ts-radius-full);
	background: var(--ts-surface-secondary);
	border: 1px solid var(--ts-border-subtle);
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-xs-font-size);
	font-weight: 500;
}
.rt-comp-badge strong {
	color: var(--ts-text-emphasis);
	font-weight: 600;
}
`;

// ---------------------------------------------------------------------------
// Saudi store Products demo dataset (12 visible rows out of 40 products)
// ---------------------------------------------------------------------------

const PRODUCTS = [
	{
		id: "p1",
		initials: "RC",
		arInitials: "عك",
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
		initials: "TR",
		arInitials: "وط",
		sku: "OUD-0118",
		price: 640,
		stock: 4,
		en: "Taif Rose Attar 12ml",
		ar: "دهن ورد طائفي ١٢ مل",
		status: "live",
		category: "perfume",
		updated: new Date(Date.UTC(2026, 11, 3)),
		featured: true,
		descState: "done",
		desc: "قطفة أولى من ورد الطائف المقطّر تقليدياً بنفحات زهرية نقية.",
	},
	{
		id: "p3",
		initials: "SL",
		arInitials: "عح",
		sku: "ABY-0209",
		price: 520,
		stock: 19,
		en: "Silk Linen Abaya — Sand",
		ar: "عباية كتان حرير — رملي",
		status: "live",
		category: "clothing",
		updated: new Date(Date.UTC(2026, 11, 5)),
		featured: true,
		descState: "done",
		desc: "عباية يومية خفيفة من الكتان الممزوج بالحرير بقصّة انسيابية.",
	},
	{
		id: "p4",
		initials: "NB",
		arInitials: "عن",
		sku: "ABY-0214",
		price: 480,
		stock: 0,
		en: "Najdi Bisht Abaya",
		ar: "عباية بشت نجدي",
		status: "oos",
		category: "clothing",
		updated: new Date(Date.UTC(2026, 10, 29)),
		featured: false,
		descState: "running",
		desc: "",
	},
	{
		id: "p5",
		initials: "SR",
		arInitials: "تس",
		sku: "DAT-0301",
		price: 310,
		stock: 38,
		en: "Sukkari Rutab Gift Box 2kg",
		ar: "صندوق هدايا تمر سكري ٢ كجم",
		status: "live",
		category: "dates",
		updated: new Date(Date.UTC(2026, 11, 6)),
		featured: true,
		descState: "done",
		desc: "تمر سكري رطب فاخر من القصيم في علبة هدايا مبطّنة.",
	},
	{
		id: "p6",
		initials: "AM",
		arInitials: "عم",
		sku: "DAT-0308",
		price: 265,
		stock: 3,
		en: "Ajwa Madinah Reserve 1kg",
		ar: "تمر عجوة المدينة الفاخر ١ كجم",
		status: "live",
		category: "dates",
		updated: new Date(Date.UTC(2026, 11, 2)),
		featured: true,
		descState: "done",
		desc: "عجوة المدينة المختارة بعناية من مزارع العالية بقوام طري.",
	},
	{
		id: "p7",
		initials: "KA",
		arInitials: "قخ",
		sku: "COF-0402",
		price: 185,
		stock: 52,
		en: "Khawlani Arabica Whole Bean",
		ar: "قهوة خولانية حبوب كاملة",
		status: "live",
		category: "coffee",
		updated: new Date(Date.UTC(2026, 11, 5)),
		featured: false,
		descState: "failed",
		desc: "",
	},
	{
		id: "p8",
		initials: "SC",
		arInitials: "قس",
		sku: "COF-0411",
		price: 145,
		stock: 64,
		en: "Saudi Cardamom Qahwa Blend",
		ar: "خلطة قهوة سعودية بالهيل",
		status: "live",
		category: "coffee",
		updated: new Date(Date.UTC(2026, 11, 4)),
		featured: true,
		descState: "running",
		desc: "",
	},
	{
		id: "p9",
		initials: "AM",
		arInitials: "بع",
		sku: "OUD-0127",
		price: 135,
		stock: 27,
		en: "Amber & Musk Bukhoor 60g",
		ar: "بخور عنبر ومسك ٦٠ جم",
		status: "draft",
		category: "perfume",
		updated: new Date(Date.UTC(2026, 11, 1)),
		featured: false,
		descState: "queued",
		desc: "",
	},
	{
		id: "p10",
		initials: "SD",
		arInitials: "تص",
		sku: "DAT-0315",
		price: 120,
		stock: 2,
		en: "Segai Dates with Almonds",
		ar: "تمر صقعي محشي باللوز",
		status: "live",
		category: "dates",
		updated: new Date(Date.UTC(2026, 10, 30)),
		featured: false,
		descState: "done",
		desc: "حبات صقعي محمّصة باللوز الكامل وتغليف محكم للحفظ.",
	},
	{
		id: "p11",
		initials: "JE",
		arInitials: "إج",
		sku: "COF-0419",
		price: 95,
		stock: 0,
		en: "Single-Origin Jazan Espresso",
		ar: "إسبريسو جازان أحادي المصدر",
		status: "oos",
		category: "coffee",
		updated: new Date(Date.UTC(2026, 10, 28)),
		featured: false,
		descState: "done",
		desc: "تحميص متوسط لإيحاءات الشوكولاتة الداكنة والتين المجفف.",
	},
	{
		id: "p12",
		initials: "CU",
		arInitials: "فق",
		sku: "ABY-0222",
		price: 85,
		stock: 41,
		en: "Cotton Under-Abaya Dress",
		ar: "فستان قطني تحت العباية",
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
		optionA: "Option A · Sheet",
		optionB: "Option B · List",
		searchPh: "Search products",
		filter: "Filter",
		columns: "Columns",
		addProduct: "Add product",
		cols: {
			product: "Product",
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
			filteredProducts: (n, total) => `${fmt.num(n, "en")} of ${fmt.num(total, "en")}`,
			avg: "Avg",
			sum: "Sum",
			filled: (pct) => `${fmt.num(pct, "en")}% filled`,
		},
		coverage: (done, total) => `${fmt.num(done, "en")} of ${fmt.num(total, "en")}`,
		run: "Run",
		pause: "Pause",
		running: "Running",
		queued: "Queued",
		failed: "Failed",
		retry: "Retry",
		saving: "Saving",
		saved: "Saved",
		pickerSearch: "Search status",
		selectedCount: (n) => `${fmt.num(n, "en")} selected`,
		setStatus: "Set status",
		changePrice: "Change price",
		askAlexandria: "Ask Alexandria to write descriptions",
		delete: "Delete",
		deleteConfirm: "Delete 3 selected products from the catalog",
		rowMenu: {
			open: "Open",
			duplicate: "Duplicate",
			copySku: "Copy SKU",
			deleteMany: (n) => `Delete ${fmt.num(n, "en")} products`,
		},
		colMenu: {
			sortAsc: "Sort ascending",
			sortDesc: "Sort descending",
			filter: "Filter",
			hide: "Hide column",
			totals: "Totals",
			none: "None",
			count: "Count",
			sum: "Sum",
			avg: "Average",
			min: "Min",
			max: "Max",
		},
		filterBar: {
			f1Col: "Status",
			f1Op: "is",
			f1Val: "Live",
			f2Col: "Stock",
			f2Op: "less than",
			f2Val: fmt.num(10, "en"),
			e1Col: "Category",
			e1Op: "is",
			e1Val: "Coffee",
			e2Col: "Price",
			e2Op: "greater than",
			e2Val: fmt.sar(500, "en"),
			addFilter: "Add filter",
			clear: "Clear",
		},
		colsPop: {
			title: "Columns",
			desc: "Show, hide or reorder columns. Product stays pinned.",
			pinned: "Pinned",
			liveLabel: "Screen reader announcement:",
			liveText: "Status moved to position 3 of 7. Use Alt+Up or Alt+Down to move, Escape to finish.",
		},
		empty: {
			title: "No products match these filters",
			desc: "Clear or adjust a filter to see all 40 products.",
			action: "Clear filters",
		},
		selectAllLabel: "Select all products",
		selectRowLabel: (name) => `Select ${name}`,
		featuredLabel: (name) => `Featured: ${name}`,
		alexandriaName: "Alexandria",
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
		optionA: "الخيار أ · جدول بيانات",
		optionB: "الخيار ب · قائمة",
		searchPh: "ابحث في المنتجات",
		filter: "تصفية",
		columns: "الأعمدة",
		addProduct: "إضافة منتج",
		cols: {
			product: "المنتج",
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
			filteredProducts: (n, total) => `${fmt.num(n, "ar")} من ${fmt.num(total, "ar")}`,
			avg: "المتوسط",
			sum: "المجموع",
			filled: (pct) => `${fmt.num(pct, "ar")}٪ مكتمل`,
		},
		coverage: (done, total) => `${fmt.num(done, "ar")} من ${fmt.num(total, "ar")}`,
		run: "تشغيل",
		pause: "إيقاف",
		running: "قيد العمل",
		queued: "في الانتظار",
		failed: "فشل",
		retry: "إعادة",
		saving: "جارٍ الحفظ",
		saved: "تم الحفظ",
		pickerSearch: "ابحث في الحالات",
		selectedCount: (n) => `${fmt.num(n, "ar")} محدّدة`,
		setStatus: "تعيين الحالة",
		changePrice: "تغيير السعر",
		askAlexandria: "اطلب من الإسكندرية كتابة الأوصاف",
		delete: "حذف",
		deleteConfirm: "حذف ٣ منتجات محدّدة من الكتالوج",
		rowMenu: {
			open: "فتح",
			duplicate: "تكرار",
			copySku: "نسخ الرمز",
			deleteMany: (n) => `حذف ${fmt.num(n, "ar")} منتجات`,
		},
		colMenu: {
			sortAsc: "ترتيب تصاعدي",
			sortDesc: "ترتيب تنازلي",
			filter: "تصفية",
			hide: "إخفاء العمود",
			totals: "الإجماليات",
			none: "بلا",
			count: "العدد",
			sum: "المجموع",
			avg: "المتوسط",
			min: "الأدنى",
			max: "الأعلى",
		},
		filterBar: {
			f1Col: "الحالة",
			f1Op: "هي",
			f1Val: "نشط",
			f2Col: "المخزون",
			f2Op: "أقل من",
			f2Val: fmt.num(10, "ar"),
			e1Col: "الفئة",
			e1Op: "هي",
			e1Val: "قهوة",
			e2Col: "السعر",
			e2Op: "أكبر من",
			e2Val: fmt.sar(500, "ar"),
			addFilter: "إضافة تصفية",
			clear: "مسح",
		},
		colsPop: {
			title: "الأعمدة",
			desc: "أظهر الأعمدة أو أخفها أو أعد ترتيبها. يبقى عمود المنتج مثبّتًا.",
			pinned: "مثبّت",
			liveLabel: "إعلان قارئ الشاشة:",
			liveText: "نُقل عمود الحالة إلى الموضع ٣ من ٧. استخدم Alt+أعلى أو Alt+أسفل للتحريك، وEscape للإنهاء.",
		},
		empty: {
			title: "لا توجد منتجات تطابق هذه التصفيات",
			desc: "امسح تصفية أو عدّلها لعرض جميع المنتجات الأربعين.",
			action: "مسح التصفيات",
		},
		selectAllLabel: "تحديد جميع المنتجات",
		selectRowLabel: (name) => `تحديد ${name}`,
		featuredLabel: (name) => `مميز: ${name}`,
		alexandriaName: "الإسكندرية",
	},
};

function fmtPrice(n, locale) {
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
// Sidebar (reuses store app shell, with Products active & Alexandria in squad)
// ---------------------------------------------------------------------------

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
		{ slug: "petra", role: c.roles.petra, status: "online", featured: true, state: "idle" },
		{ slug: "alexandria", role: c.roles.alexandria, status: "online", state: "running" },
		{ slug: "pisa", role: c.roles.pisa, status: "online", state: "idle" },
		{ slug: "giza", role: c.roles.giza, status: "online", state: "idle" },
		{ slug: "kyoto", role: c.roles.kyoto, status: "idle", state: "idle" },
	];
	const agentDisplayName = (slug) => (slug === "alexandria" ? c.alexandriaName : mateName(slug, locale));
	return `<aside class="template-shell__sidebar" aria-label="${c.storeSub}">
	<div class="ts-sidebar-shell">
		<div class="ts-sidebar-mobile-bar">
			<button type="button" class="ts-sidebar-menu" aria-label="${locale === "ar" ? "فتح القائمة" : "Open navigation"}">${siteIcons.menu}</button>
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
						${mate(a.slug, a.featured ? 40 : 28, a.state)}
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
				<span class="ts-sidebar-avatar">${locale === "ar" ? "م" : "MG"}</span>
				<div class="ts-sidebar-user-copy">
					<strong>${locale === "ar" ? "مهند غشيم" : "Moe Ghashim"}</strong>
					<span>${locale === "ar" ? "المالك" : "Owner"}</span>
				</div>
			</div>
		</nav>
	</div>
</aside>`;
}

// ---------------------------------------------------------------------------
// Checkbox helper (real ts-checkbox classes)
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
			? `<span data-slot="checkbox-indicator" class="ts-checkbox__indicator"><svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path data-ts-stroke="" pathLength="1" d="M2.5 6.3 5 8.8 9.5 3.5"/></svg></span>`
			: "";
	return `<button ${attrs}>${indicator}</button>`;
}

// ---------------------------------------------------------------------------
// Popups (Status Combobox picker, Row context menu, Stock column menu, Columns popover)
// ---------------------------------------------------------------------------

function statusPickerHtml(locale, selectedKey = "oos") {
	const c = COPY[locale];
	const opts = ["live", "draft", "oos"];
	return `<div data-slot="combobox-content" class="ts-rt-picker-pop" role="listbox" aria-label="${c.cols.status}">
	<div class="ts-combobox-control">
		${tsIcon("search", { size: 14 })}
		<input data-slot="combobox-input" type="text" value="" placeholder="${c.pickerSearch}" aria-label="${c.pickerSearch}" readonly />
	</div>
	<div data-slot="combobox-list">
		${opts
			.map((k) => {
				const st = c.status[k];
				const sel = k === selectedKey;
				return `<div data-slot="combobox-item" role="option" aria-selected="${sel ? "true" : "false"}"${sel ? ' data-selected="" data-highlighted=""' : ""}>
				<span data-slot="badge" class="ts-badge ts-badge--${st.tone}">${st.label}</span>
				${sel ? `<span data-slot="combobox-item-indicator">${tsIcon("check", { size: 14 })}</span>` : ""}
			</div>`;
			})
			.join("")}
	</div>
</div>`;
}

function rowMenuHtml(locale) {
	const c = COPY[locale];
	return `<div data-slot="menu-content" data-has-icons="" role="menu" aria-label="${locale === "ar" ? "إجراءات الصف" : "Row actions"}">
	<div data-slot="menu-item" data-has-icon="" data-highlighted="" role="menuitem">
		<span data-slot="menu-item-icon">${tsIcon("external", { size: 14, mirror: true })}</span>
		<span>${c.rowMenu.open}</span>
	</div>
	<div data-slot="menu-item" data-has-icon="" role="menuitem">
		<span data-slot="menu-item-icon">${tsIcon("copy", { size: 14 })}</span>
		<span>${c.rowMenu.duplicate}</span>
	</div>
	<div data-slot="menu-item" data-has-icon="" role="menuitem">
		<span data-slot="menu-item-icon">${tsIcon("code", { size: 14 })}</span>
		<span>${c.rowMenu.copySku}</span>
	</div>
	<div data-slot="menu-separator" role="separator"></div>
	<div data-slot="menu-item" data-has-icon="" data-destructive="" data-agent-confirm="${c.deleteConfirm}" role="menuitem">
		<span data-slot="menu-item-icon">${tsIcon("trash", { size: 14 })}</span>
		<span>${c.rowMenu.deleteMany(3)}</span>
	</div>
</div>`;
}

function columnMenuHtml(locale) {
	const c = COPY[locale];
	const totalsOpts = [
		{ id: "none", label: c.colMenu.none },
		{ id: "count", label: c.colMenu.count },
		{ id: "sum", label: c.colMenu.sum, checked: true },
		{ id: "avg", label: c.colMenu.avg },
		{ id: "min", label: c.colMenu.min },
		{ id: "max", label: c.colMenu.max },
	];
	return `<div class="ts-rt-menu-wrap">
	<div data-slot="menu-content" data-has-icons="" role="menu" aria-label="${c.cols.stock}">
		<div data-slot="menu-group-label">${c.cols.stock}</div>
		<div data-slot="menu-item" data-has-icon="" role="menuitem">
			<span data-slot="menu-item-icon">${tsIcon("arrowup", { size: 14 })}</span>
			<span>${c.colMenu.sortAsc}</span>
		</div>
		<div data-slot="menu-item" data-has-icon="" role="menuitem">
			<span data-slot="menu-item-icon">${tsIcon("arrowdown", { size: 14 })}</span>
			<span>${c.colMenu.sortDesc}</span>
		</div>
		<div data-slot="menu-item" data-has-icon="" role="menuitem">
			<span data-slot="menu-item-icon">${tsIcon("classify", { size: 14 })}</span>
			<span>${c.colMenu.filter}</span>
		</div>
		<div data-slot="menu-item" data-has-icon="" role="menuitem">
			<span data-slot="menu-item-icon">${tsIcon("close", { size: 14 })}</span>
			<span>${c.colMenu.hide}</span>
		</div>
		<div data-slot="menu-separator" role="separator"></div>
		<div data-slot="menu-sub-trigger" data-has-icon="" data-highlighted="" role="menuitem" aria-haspopup="menu" aria-expanded="true">
			<span data-slot="menu-item-icon">${tsIcon("chart", { size: 14 })}</span>
			<span>${c.colMenu.totals}</span>
			<span class="ts-rt-menu-chevron">${tsIcon("back", { size: 12, cls: "ts-ic--forward" })}</span>
		</div>
	</div>
	<div data-slot="menu-sub-content" class="ts-rt-menu-sub" role="menu" aria-label="${c.colMenu.totals}">
		${totalsOpts
			.map(
				(o) => `<div data-slot="menu-radio-item" role="menuitemradio" aria-checked="${o.checked ? "true" : "false"}"${o.checked ? ' data-checked="" data-highlighted=""' : ""}>
			<span data-slot="menu-item-indicator"${o.checked ? ' data-checked=""' : ' data-unchecked=""'}>${o.checked ? tsIcon("check", { size: 14 }) : ""}</span>
			<span>${o.label}</span>
		</div>`,
			)
			.join("")}
	</div>
</div>`;
}

function columnsPopoverHtml(locale) {
	const c = COPY[locale];
	const items = [
		{ id: "product", label: c.cols.product, pinned: true, visible: true },
		{ id: "price", label: c.cols.price, visible: true },
		{ id: "status", label: c.cols.status, visible: true, moving: true },
		{ id: "stock", label: c.cols.stock, visible: true },
		{ id: "category", label: c.cols.category, visible: false },
		{ id: "updated", label: c.cols.updated, visible: true },
		{ id: "featured", label: c.cols.featured, visible: true },
		{ id: "arabicDesc", label: c.cols.arabicDesc, visible: true },
	];
	return `<div data-slot="popover-content" class="ts-popover__content ts-rt-cols-pop" role="dialog" aria-label="${c.colsPop.title}">
	<div>
		<h3 data-slot="popover-title" class="ts-popover__title">${c.colsPop.title}</h3>
		<p data-slot="popover-description" class="ts-popover__description">${c.colsPop.desc}</p>
	</div>
	<div class="ts-rt-cols-list">
		${items
			.map((col) => {
				const sw = `<button type="button" role="switch" data-slot="switch" class="ts-switch" aria-label="${col.label}" aria-checked="${col.visible ? "true" : "false"}"${col.visible ? ' data-checked=""' : ""}${col.pinned ? ' data-disabled="" disabled' : ""}><span data-slot="switch-thumb" class="ts-switch__thumb"${col.visible ? ' data-checked=""' : ""}></span></button>`;
				return `<div class="ts-rt-cols-row"${col.moving ? ' data-moving=""' : ""}>
				<span class="ts-rt-cols-row__grip" aria-hidden="true">${col.pinned ? "" : tsIcon("updown", { size: 13 })}</span>
				<span class="ts-rt-cols-row__label">${col.label}</span>
				${col.pinned ? `<span class="ts-rt-cols-row__pin">${c.colsPop.pinned}</span>` : ""}
				${col.moving ? `<kbd class="ts-rt-cols-kbd">Alt+↑↓</kbd>` : ""}
				${sw}
			</div>`;
			})
			.join("")}
	</div>
</div>`;
}

// ---------------------------------------------------------------------------
// Main RecordTable renderer for all 7 states × 2 options × 2 locales × 2 widths
// ---------------------------------------------------------------------------

function buildScreen({ state, option, locale, theme, mobile = false }) {
	const c = COPY[locale];
	const ar = locale === "ar";
	const optClass = option === "a" ? "ts-record-table--sheet" : "ts-record-table--list";
	const optLabel = option === "a" ? c.optionA : c.optionB;

	const hideCategory = state === "columns";
	const isFiltered = state === "column-menu";
	const isEmpty = state === "empty";
	const isSelection = state === "selection";
	const isEditing = state === "editing";
	const isAgentRunning = state === "agent-column";

	const visibleRows = isEmpty
		? []
		: isFiltered
			? PRODUCTS.filter((p) => p.status === "live" && p.stock < 10)
			: mobile
				? PRODUCTS.slice(0, 8)
				: PRODUCTS;

	const selectedIds = isSelection ? new Set(["p1", "p2", "p3"]) : new Set();

	const allCols = [
		{ id: "product", label: c.cols.product, width: mobile ? 164 : 244, pinned: true, align: "start" },
		{ id: "price", label: c.cols.price, width: 122, align: "end", sort: "desc" },
		{ id: "stock", label: c.cols.stock, width: 84, align: "end" },
		{ id: "status", label: c.cols.status, width: 114, align: "start" },
		{ id: "category", label: c.cols.category, width: 94, align: "start" },
		{ id: "updated", label: c.cols.updated, width: 112, align: "start" },
		{ id: "featured", label: c.cols.featured, width: 66, align: "center" },
		{ id: "arabicDesc", label: c.cols.arabicDesc, minWidth: 220, align: "start", agent: true },
	];

	// In "columns" state, Category is hidden and Status has been moved before Stock
	let cols = allCols.filter((col) => !(hideCategory && col.id === "category"));
	if (state === "columns") {
		cols = [
			cols.find((x) => x.id === "product"),
			cols.find((x) => x.id === "price"),
			cols.find((x) => x.id === "status"),
			cols.find((x) => x.id === "stock"),
			cols.find((x) => x.id === "updated"),
			cols.find((x) => x.id === "featured"),
			cols.find((x) => x.id === "arabicDesc"),
		];
	}

	const filterCount = isFiltered || isEmpty ? 2 : 0;

	// Filter bar HTML (shown in column-menu and empty)
	const filterBarHtml =
		isFiltered || isEmpty
			? `<div class="ts-rt-filterbar" role="region" aria-label="${c.filter}">
	<span class="ts-rt-filter-chip">
		<strong>${isEmpty ? c.filterBar.e1Col : c.filterBar.f1Col}</strong>
		<span>${isEmpty ? c.filterBar.e1Op : c.filterBar.f1Op}</span>
		<strong>${isEmpty ? c.filterBar.e1Val : c.filterBar.f1Val}</strong>
		<button type="button" class="ts-rt-filter-chip__remove" aria-label="${c.filterBar.clear}">${tsIcon("close", { size: 11 })}</button>
	</span>
	<span class="ts-rt-filter-chip">
		<strong>${isEmpty ? c.filterBar.e2Col : c.filterBar.f2Col}</strong>
		<span>${isEmpty ? c.filterBar.e2Op : c.filterBar.f2Op}</span>
		<strong>${isEmpty ? c.filterBar.e2Val : c.filterBar.f2Val}</strong>
		<button type="button" class="ts-rt-filter-chip__remove" aria-label="${c.filterBar.clear}">${tsIcon("close", { size: 11 })}</button>
	</span>
	<button type="button" data-slot="button" class="ts-button ts-button--ghost ts-button--sm">${tsIcon("plus", { size: 13 })}<span>${c.filterBar.addFilter}</span></button>
	<button type="button" data-slot="button" class="ts-button ts-button--ghost ts-button--sm ts-rt-filterbar__clear">${c.filterBar.clear}</button>
</div>`
			: "";

	// Selection bar HTML (shown in selection state)
	const selectionBarHtml = isSelection
		? `<div class="ts-rt-selection-bar" role="region" aria-label="${c.selectedCount(3)}">
	<span class="ts-rt-selection-bar__count">${c.selectedCount(3)}</span>
	<div class="ts-rt-selection-bar__actions">
		<button type="button" data-slot="button" class="ts-button ts-button--soft ts-button--sm">${c.setStatus}</button>
		<button type="button" data-slot="button" class="ts-button ts-button--soft ts-button--sm">${c.changePrice}</button>
		<button type="button" data-slot="button" class="ts-button ts-button--soft ts-button--sm">
			<span class="ts-rt-selection-bar__mate">${mate("alexandria", 18, "idle")}</span>
			<span>${c.askAlexandria}</span>
		</button>
		<button type="button" data-slot="button" class="ts-button ts-button--danger ts-button--sm ts-rt-selection-bar__danger" data-agent-confirm="${c.deleteConfirm}">
			${tsIcon("trash", { size: 14 })}
			<span>${c.delete}</span>
		</button>
	</div>
</div>`
		: "";

	// Table head
	const theadHtml = `<thead>
	<tr>
		<th class="ts-rt-th ts-rt-th--center ts-rt-pin-check" scope="col">
			<div class="ts-rt-check-cell">
				${checkboxHtml({ indeterminate: isSelection, label: c.selectAllLabel })}
			</div>
		</th>
		${cols
			.map((col) => {
				const cls = [
					"ts-rt-th",
					col.align === "end" && "ts-rt-th--end",
					col.align === "center" && "ts-rt-th--center",
					col.pinned && "ts-rt-pin-product",
				]
					.filter(Boolean)
					.join(" ");
				if (col.agent) {
					const agentStyle = col.width ? `inline-size:${col.width}px` : `min-inline-size:${col.minWidth}px`;
					return `<th class="${cls}" scope="col" style="${agentStyle}">
						<div class="ts-rt-th__agent">
							<span class="ts-rt-th__agent-id">
								<span class="ts-rt-th__agent-mate">${mate("alexandria", 20, isAgentRunning ? "running" : "idle")}</span>
								<span class="ts-rt-th__agent-name">${col.label}</span>
							</span>
							<span class="ts-rt-th__agent-meta">
								<span class="ts-rt-th__coverage">${c.coverage(28, 40)}</span>
								<button type="button" class="ts-rt-th__run"${isAgentRunning ? ' data-running=""' : ""}>
									${tsIcon(isAgentRunning ? "end" : "play", { size: 11 })}
									<span>${isAgentRunning ? c.pause : c.run}</span>
								</button>
							</span>
						</div>
					</th>`;
				}
				const isSorted = col.sort === "desc";
				const isMenuOpen = state === "column-menu" && col.id === "stock";
				return `<th class="${cls}" scope="col" style="inline-size:${col.width}px"${isSorted ? ' aria-sort="descending"' : ""}>
					<button type="button" class="ts-rt-th__btn"${isMenuOpen ? ' data-open="" aria-expanded="true"' : ""}>
						<span>${col.label}</span>
						${isSorted ? `<span class="ts-rt-th__sort">${tsIcon("arrowdown", { size: 12 })}</span>` : ""}
					</button>
				</th>`;
			})
			.join("")}
	</tr>
</thead>`;

	// Table body
	const tbodyHtml = isEmpty
		? `<tbody>
	<tr>
		<td colspan="${cols.length + 1}" class="ts-rt-empty-cell">
			<div class="ts-empty-state" data-slot="empty-state">
				<span class="ts-empty-state__glyph">${tsIcon("search", { size: 18 })}</span>
				<h3>${c.empty.title}</h3>
				<p>${c.empty.desc}</p>
				<button type="button" data-slot="button" class="ts-button ts-button--soft ts-button--md">${c.empty.action}</button>
			</div>
		</td>
	</tr>
</tbody>`
		: `<tbody>
	${visibleRows
		.map((row, idx) => {
			const isSel = selectedIds.has(row.id);
			const name = ar ? row.ar : row.en;
			const initials = ar ? row.arInitials : row.initials;
			return `<tr class="ts-rt-tr"${isSel ? ' data-selected="" aria-selected="true"' : ""}>
		<td class="ts-rt-td ts-rt-td--center ts-rt-pin-check">
			<div class="ts-rt-check-cell">
				${checkboxHtml({ checked: isSel, label: c.selectRowLabel(name) })}
			</div>
		</td>
		${cols
			.map((col) => {
				const isActiveDefault = state === "default" && option === "a" && idx === 0 && col.id === "price";
				const isPriceEdit = isEditing && row.id === "p2" && col.id === "price";
				const isStatusPick = isEditing && row.id === "p4" && col.id === "status";
				const isSavingStock = isEditing && row.id === "p1" && col.id === "stock";
				const isSavedPrice = isEditing && row.id === "p3" && col.id === "price";
				const isActive = isActiveDefault || isPriceEdit || isStatusPick;

				const tdCls = [
					"ts-rt-td",
					col.align === "end" && "ts-rt-td--end",
					col.align === "center" && "ts-rt-td--center",
					col.pinned && "ts-rt-pin-product",
				]
					.filter(Boolean)
					.join(" ");

				let inner = "";
				if (col.id === "product") {
					inner = `<div class="ts-rt-cell">
						<div class="ts-rt-product">
							<span class="ts-rt-tile" aria-hidden="true">${initials}</span>
							<div class="ts-rt-product__copy">
								<button type="button" class="ts-rt-title-chip"><span class="ts-rt-title-chip__text">${name}</span></button>
								<span class="ts-rt-sku" dir="ltr">${row.sku}</span>
							</div>
						</div>
					</div>`;
				} else if (col.id === "price") {
					if (isPriceEdit) {
						inner = `<div class="ts-rt-editor">
							<input type="text" inputmode="decimal" class="ts-rt-editor__input" value="${ar ? fmt.num(row.price, "ar") : row.price}" aria-label="${c.cols.price}: ${name}" readonly />
						</div>`;
					} else {
						inner = `<div class="ts-rt-cell">
							${isSavedPrice ? `<span class="ts-rt-save-mark" title="${c.saved}"><span class="ts-rt-saved-check">${tsIcon("check", { size: 13 })}</span></span>` : ""}
							<span>${fmtPrice(row.price, locale)}</span>
						</div>`;
					}
				} else if (col.id === "stock") {
					const low = row.stock > 0 && row.stock < 5;
					const stockVal = fmt.num(row.stock, locale);
					inner = `<div class="ts-rt-cell">
						${isSavingStock ? `<span class="ts-rt-save-mark" title="${c.saving}"><span class="ts-rt-saving-dot" aria-label="${c.saving}"></span></span>` : ""}
						${
							low
								? `<span class="ts-rt-stock-low"><span class="ts-rt-stock-low__pill">${c.lowStock}</span><span>${stockVal}</span></span>`
								: `<span>${stockVal}</span>`
						}
					</div>`;
				} else if (col.id === "status") {
					const st = c.status[row.status];
					inner = `<div class="ts-rt-cell">
						<span data-slot="badge" class="ts-badge ts-badge--${st.tone}">${st.label}</span>
					</div>`;
				} else if (col.id === "category") {
					inner = `<div class="ts-rt-cell">
						<span data-slot="badge" class="ts-badge ts-badge--default">${c.category[row.category]}</span>
					</div>`;
				} else if (col.id === "updated") {
					inner = `<div class="ts-rt-cell"><span>${fmtDate(row.updated, locale)}</span></div>`;
				} else if (col.id === "featured") {
					inner = `<div class="ts-rt-check-cell">${checkboxHtml({ checked: row.featured, label: c.featuredLabel(name) })}</div>`;
				} else if (col.id === "arabicDesc") {
					const dState = isAgentRunning ? row.descState : row.descState === "done" ? "done" : "queued";
					if (dState === "done") {
						inner = `<div class="ts-rt-cell"><div class="ts-rt-agent-cell"><span class="ts-rt-agent-text" dir="rtl" lang="ar">${row.desc}</span></div></div>`;
					} else if (dState === "running") {
						inner = `<div class="ts-rt-cell"><div class="ts-rt-agent-running"><span data-slot="skeleton" class="ts-skeleton" aria-hidden="true"></span><span class="ts-rt-agent-state ts-rt-agent-state--running">${c.running}</span></div></div>`;
					} else if (dState === "failed") {
						inner = `<div class="ts-rt-cell"><div class="ts-rt-agent-cell"><span class="ts-rt-agent-state ts-rt-agent-state--failed">${c.failed}</span><button type="button" class="ts-rt-retry-btn">${tsIcon("redo", { size: 12 })}<span>${c.retry}</span></button></div></div>`;
					} else {
						inner = `<div class="ts-rt-cell"><div class="ts-rt-agent-cell"><span class="ts-rt-agent-state ts-rt-agent-state--queued">${tsIcon("clock", { size: 12 })}<span>${c.queued}</span></span></div></div>`;
					}
				}

				return `<td class="${tdCls}"${isActive ? ' data-active=""' : ""}${isPriceEdit || isStatusPick ? ' data-editing=""' : ""}>${inner}</td>`;
			})
			.join("")}
	</tr>`;
		})
		.join("")}
</tbody>`;

	// Totals footer row (hidden when empty)
	const tfootHtml = isEmpty
		? ""
		: `<tfoot class="ts-rt-tfoot">
	<tr>
		<td class="ts-rt-td ts-rt-pin-check" aria-hidden="true"></td>
		${cols
			.map((col) => {
				const cls = [
					"ts-rt-td",
					col.align === "end" && "ts-rt-td--end",
					col.align === "center" && "ts-rt-td--center",
					col.pinned && "ts-rt-pin-product",
				]
					.filter(Boolean)
					.join(" ");
				if (col.id === "product") {
					const label = isFiltered ? c.totals.filteredProducts(visibleRows.length, 40) : c.totals.products(40);
					return `<td class="${cls}"><div class="ts-rt-total"><span class="ts-rt-total__val">${label}</span></div></td>`;
				}
				if (col.id === "price") {
					const avgVal = isFiltered ? 341.67 : 298.5;
					return `<td class="${cls}"><div class="ts-rt-total"><span class="ts-rt-total__label">${c.totals.avg}</span><span class="ts-rt-total__val">${fmtPrice(avgVal, locale)}</span></div></td>`;
				}
				if (col.id === "stock") {
					const sumVal = isFiltered ? 9 : 1248;
					return `<td class="${cls}"><div class="ts-rt-total"><span class="ts-rt-total__label">${c.totals.sum}</span><span class="ts-rt-total__val">${fmt.num(sumVal, locale)}</span></div></td>`;
				}
				if (col.id === "arabicDesc") {
					return `<td class="${cls}"><div class="ts-rt-total"><span class="ts-rt-total__val">${c.totals.filled(70)}</span></div></td>`;
				}
				return `<td class="${cls}" aria-hidden="true"></td>`;
			})
			.join("")}
	</tr>
</tfoot>`;

	// Add-product footer row
	const addRowHtml = isEmpty
		? ""
		: `<div class="ts-rt-addrow">
	<button type="button" class="ts-rt-addrow__btn">${tsIcon("plus", { size: 14 })}<span>${c.addProduct}</span></button>
</div>`;

	// Floating overlays positioned accurately inside the card body
	let overlayHtml = "";
	const rowH = option === "a" ? 36 : 56;
	const headH = option === "a" ? 36 : 40;

	if (isEditing) {
		const topPx = headH + rowH * 4 + 2;
		const inlineStart = mobile ? "116px" : "490px";
		overlayHtml = `<div class="ts-rt-pop-anchor" style="inset-block-start:${topPx}px;inset-inline-start:${inlineStart}">
			${statusPickerHtml(locale, "oos")}
		</div>`;
	} else if (isSelection) {
		const topPx = headH + rowH * 2 + 46;
		overlayHtml = `<div class="ts-rt-pop-anchor" style="inset-block-start:${topPx}px;inset-inline-start:160px">
			${rowMenuHtml(locale)}
		</div>`;
	} else if (state === "column-menu") {
		const topPx = headH + 46;
		overlayHtml = `<div class="ts-rt-pop-anchor" style="inset-block-start:${topPx}px;inset-inline-start:406px">
			${columnMenuHtml(locale)}
		</div>`;
	} else if (state === "columns") {
		overlayHtml = `<div class="ts-rt-pop-anchor" style="inset-block-start:8px;inset-inline-end:20px">
			${columnsPopoverHtml(locale)}
		</div>`;
	}

	// Live announcement caption below the card in "columns" state
	const liveCaptionHtml =
		state === "columns"
			? `<div class="ts-rt-live-caption" role="status" aria-live="polite">
	<strong>${c.colsPop.liveLabel}</strong>
	<span>${c.colsPop.liveText}</span>
</div>`
			: "";

	const scrolledAttr = mobile ? ' data-scrolled-inline=""' : "";

	return `<div class="template-shell">
	${sidebarHtml(locale)}
	<main class="template-shell__panel">
		<div class="template-shell__content">
			<header class="ts-page-header" data-slot="page-header">
				<div class="ts-page-header__main">
					<div class="ts-page-header__copy">
						<h1 class="ts-page-header__title">${c.pageTitle}</h1>
						<p class="ts-page-header__subtitle">${c.pageSub}</p>
					</div>
				</div>
				<div class="ts-page-header__meta">
					<span class="rt-comp-badge"><strong>${optLabel}</strong></span>
					<span data-slot="badge" class="ts-badge ts-badge--default">${c.demoBadge}</span>
				</div>
			</header>

			<section data-slot="card" class="ts-card ts-card--flush ts-rt-card">
				<header class="ts-card__header" data-slot="card-header">
					<div class="ts-card__heading">
						<div class="ts-card__title-row">
							<h2 class="ts-card__title">${c.pageTitle}</h2>
							<span class="ts-card__count">${fmt.num(40, locale)}</span>
						</div>
					</div>
					<div class="ts-card__head-end">
						<div class="ts-rt-toolbar">
							<div class="ts-rt-search">
								<span class="ts-rt-search__icon">${tsIcon("search", { size: 14 })}</span>
								<input type="search" data-slot="input" class="ts-input ts-input--soft" placeholder="${c.searchPh}" aria-label="${c.searchPh}" readonly />
							</div>
							<button type="button" data-slot="button" class="ts-button ts-button--soft ts-button--sm ts-rt-toolbar__btn">
								${tsIcon("classify", { size: 14 })}
								<span>${c.filter}</span>
								${filterCount ? `<span class="ts-rt-toolbar__badge">${fmt.num(filterCount, locale)}</span>` : ""}
							</button>
							<button type="button" data-slot="button" class="ts-button ts-button--soft ts-button--sm ts-rt-toolbar__btn"${state === "columns" ? ' aria-expanded="true"' : ""}>
								${tsIcon("layout", { size: 14 })}
								<span>${c.columns}</span>
							</button>
							<button type="button" data-slot="button" class="ts-button ts-button--solid ts-button--sm ts-rt-toolbar__primary">
								${tsIcon("plus", { size: 14 })}
								<span>${c.addProduct}</span>
							</button>
						</div>
					</div>
				</header>
				<div class="ts-card__body" data-slot="card-body">
					${filterBarHtml}
					${selectionBarHtml}
					<div class="ts-rt-root ${optClass}">
						<div class="ts-rt-scroll">
							<table class="ts-rt-table" role="grid" aria-label="${c.pageTitle}" aria-rowcount="40" aria-colcount="${cols.length + 1}"${scrolledAttr}>
								<caption>${c.pageTitle}</caption>
								<colgroup>
									<col style="inline-size:40px" />
									${cols.map((col) => `<col style="inline-size:${col.agent ? "auto" : `${col.width}px`}" />`).join("")}
								</colgroup>
								${theadHtml}
								${tbodyHtml}
								${tfootHtml}
							</table>
						</div>
						${addRowHtml}
					</div>
					${overlayHtml}
				</div>
			</section>
			${liveCaptionHtml}
		</div>
	</main>
</div>`;
}

// ---------------------------------------------------------------------------
// Spec sheet (record-table-spec.html, 1440 px wide)
// ---------------------------------------------------------------------------

function buildSpecSheet() {
	const usedIcons = [
		["arrowdown", "Sort descending header indicator & menu item"],
		["arrowup", "Sort ascending menu item"],
		["search", "Card head search input, status picker search, EmptyState glyph"],
		["plus", "Add product button, Add filter button, Footer add-row action"],
		["check", "Checkbox checked, saved cell drawn check, checked menu/combobox item"],
		["close", "Remove filter chip, Hide column fallback"],
		["copy", "Row menu Duplicate action"],
		["code", "Row menu Copy SKU action"],
		["external", "Row menu Open action (mirrors in RTL)"],
		["trash", "Selection bar Delete & row menu Delete (D31 confirmation)"],
		["play", "Agent column Run button"],
		["end", "Agent column Pause fallback while running"],
		["redo", "Agent cell failed Retry button"],
		["clock", "Agent cell queued indicator"],
		["classify", "Filter button & column menu Filter fallback"],
		["layout", "Columns button fallback"],
		["chart", "Column menu Totals submenu fallback"],
		["updown", "Column reorder drag handle fallback in Columns popover"],
		["back", "Submenu chevron indicator (mirrors in RTL)"],
	];

	const missingIcons = [
		["filter", "Filter button in Card head and Filter item in column menu", "Used <code>classify</code> in comps"],
		["eye-off / hide", "Hide column item in column menu", "Used <code>close</code> in comps"],
		["grip / drag-handle", "Column reorder handle in Columns popover", "Used <code>updown</code> in comps"],
		["pause", "Pause button in agent column header while running", "Used <code>end</code> (square) + text in comps"],
		["columns", "Columns popover trigger in Card head", "Used <code>layout</code> in comps"],
		["pin", "Pinned Product column indicator in Columns popover", 'Used text pill "Pinned" in comps'],
		["sigma / totals", "Totals submenu item in column menu", "Used <code>chart</code> in comps"],
		["alert / warning", "Failed agent cell and low-stock warning indicator", "Used semantic badge/text in comps"],
	];

	const specCss = `
.spec-page {
	max-inline-size: 1360px;
	margin-inline: auto;
	padding: var(--ts-space-8);
	display: grid;
	gap: var(--ts-space-6);
}
.spec-grid-2 {
	display: grid;
	grid-template-columns: repeat(2, minmax(0, 1fr));
	gap: var(--ts-space-4);
}
.spec-table {
	inline-size: 100%;
	border-collapse: collapse;
	font-size: var(--ts-text-sm-font-size);
}
.spec-table th,
.spec-table td {
	padding: var(--ts-space-2-5) var(--ts-space-3);
	border-block-end: 1px solid var(--ts-border-subtle);
	text-align: start;
	vertical-align: top;
}
.spec-table th {
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-xs-font-size);
	font-weight: 600;
	background: var(--ts-surface-secondary);
}
.spec-table code {
	font-family: var(--ts-font-mono);
	font-size: var(--ts-text-xs-font-size);
	padding: 1px var(--ts-space-1-5);
	border-radius: var(--ts-radius-xs);
	background: var(--ts-surface-secondary);
	color: var(--ts-text-emphasis);
}
.spec-kbd {
	display: inline-block;
	padding: 1px var(--ts-space-1-5);
	border: 1px solid var(--ts-border);
	border-radius: var(--ts-radius-xs);
	background: var(--ts-surface-secondary);
	font-family: var(--ts-font-mono);
	font-size: var(--ts-text-xs-font-size);
	color: var(--ts-text-emphasis);
}
.spec-icon-grid {
	display: grid;
	grid-template-columns: repeat(3, minmax(0, 1fr));
	gap: var(--ts-space-2-5);
}
.spec-icon-item {
	display: flex;
	align-items: flex-start;
	gap: var(--ts-space-2-5);
	padding: var(--ts-space-2-5);
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-lg);
	background: var(--ts-surface-secondary);
}
.spec-icon-box {
	display: grid;
	place-items: center;
	inline-size: 28px;
	block-size: 28px;
	border-radius: var(--ts-radius-md);
	background: var(--ts-surface);
	border: 1px solid var(--ts-border-subtle);
	color: var(--ts-text-emphasis);
	flex: none;
}
.spec-icon-item strong {
	display: block;
	font-family: var(--ts-font-mono);
	font-size: var(--ts-text-xs-font-size);
	color: var(--ts-text-emphasis);
}
.spec-icon-item span {
	display: block;
	font-size: var(--ts-text-xs-font-size);
	color: var(--ts-text-secondary);
}
`;

	const body = `<main class="spec-page">
	<header class="ts-page-header" data-slot="page-header">
		<div class="ts-page-header__main">
			<div class="ts-page-header__copy">
				<h1 class="ts-page-header__title">RecordTable — Design specification</h1>
				<p class="ts-page-header__subtitle">Token map (Option A Sheet vs Option B List), keyboard contract, screen reader names, D36 motion recipes, and icon audit.</p>
			</div>
		</div>
		<div class="ts-page-header__meta">
			<span data-slot="badge" class="ts-badge ts-badge--info">IBM Plex Sans · D52</span>
			<span data-slot="badge" class="ts-badge ts-badge--default">Raised Card · D51</span>
		</div>
	</header>

	<section data-slot="card" class="ts-card ts-card--flush">
		<header class="ts-card__header" style="padding-block-end:var(--ts-space-4);border-block-end:1px solid var(--ts-border-subtle)">
			<div class="ts-card__heading">
				<h2 class="ts-card__title">1. Token map — Option A (Sheet) vs Option B (List)</h2>
				<p class="ts-card__subtitle">Every surface, border, state and typography rule uses Agent-UI tokens only and logical CSS properties.</p>
			</div>
		</header>
		<div class="ts-card__body">
			<table class="spec-table">
				<thead>
					<tr>
						<th style="inline-size:18%">Part</th>
						<th style="inline-size:41%">Option A · Sheet</th>
						<th style="inline-size:41%">Option B · List (DataTable look)</th>
					</tr>
				</thead>
				<tbody>
					<tr><td><strong>Card surface</strong></td><td><code>--ts-surface</code>, 1 px <code>--ts-border-subtle</code>, <code>--ts-shadow-100</code>, <code>--ts-radius-2xl</code> (D51)</td><td>Same (D51)</td></tr>
					<tr><td><strong>Row height</strong></td><td>36 px (compact spreadsheet grid; 24 px initials tile)</td><td>56 px (matches <code>DataTable</code>; 32 px initials tile)</td></tr>
					<tr><td><strong>Header row</strong></td><td>36 px, <code>--ts-surface-secondary</code>, <code>--ts-text-xs-*</code> / 500, <code>--ts-text-secondary</code>, bottom <code>--ts-border</code></td><td>40 px, <code>--ts-surface</code>, <code>--ts-text-xs-*</code> / 500, <code>--ts-text-secondary</code>, bottom <code>--ts-border</code></td></tr>
					<tr><td><strong>Grid lines</strong></td><td>Row and column hairlines: 1 px <code>--ts-border-subtle</code> (block-end + inline-end)</td><td>Row hairlines only: 1 px <code>--ts-border-subtle</code> (block-end); no vertical lines</td></tr>
					<tr><td><strong>Active cell</strong></td><td>2 px box in <code>--ts-ring</code> (<code>--ts-radius-xs</code>), always visible on the active cell</td><td>2 px box in <code>--ts-ring</code>, shown only when the table has keyboard focus or a cell is being edited</td></tr>
					<tr><td><strong>Row hover</strong></td><td><code>--ts-ghost-hover</code> across the row</td><td><code>--ts-ghost-hover</code> across the row</td></tr>
					<tr><td><strong>Selected row</strong></td><td><code>--ts-primary-soft</code> fill; tile &amp; neutral badge switch to <code>--ts-surface</code> + <code>--ts-shadow-hairline</code> (D35 contrast)</td><td>Same</td></tr>
					<tr><td><strong>Pinned edge</strong></td><td><code>position: sticky</code> at <code>inset-inline-start</code> (checkbox 44 px, Product right after); when scrolled inline: 1 px <code>--ts-border-strong</code> + subtle <code>--ts-alpha-12</code> edge shadow</td><td>Same</td></tr>
					<tr><td><strong>Totals row</strong></td><td>Pinned at bottom (<code>tfoot</code>), 36 px, <code>--ts-surface-secondary</code>, top <code>--ts-border</code>, label <code>--ts-text-tertiary</code>, value <code>--ts-text-emphasis</code> tabular</td><td>Pinned at bottom (<code>tfoot</code>), 42 px, <code>--ts-surface-secondary</code>, top <code>--ts-border</code></td></tr>
					<tr><td><strong>Tag tones</strong></td><td>Real <code>Badge</code>: Live <code>--ts-success-surface</code> / <code>--ts-success-text</code>, Draft <code>--ts-primary-soft</code> / <code>--ts-text-secondary</code>, Out of stock <code>--ts-danger-surface</code> / <code>--ts-danger-text</code></td><td>Same</td></tr>
					<tr><td><strong>Low stock (&lt; 5)</strong></td><td><code>--ts-warning-text</code> value + <code>--ts-warning-surface</code> / <code>--ts-warning-surface-text</code> "Low" pill (never colour alone)</td><td>Same</td></tr>
					<tr><td><strong>Saving / Saved</strong></td><td>Saving: 7 px <code>--ts-info-solid</code> pulsing dot. Saved: <code>check</code> icon in <code>--ts-success-text</code> drawn once (D36)</td><td>Same</td></tr>
					<tr><td><strong>Agent cells</strong></td><td>Done: truncated <code>--ts-text</code> (<code>--ts-text-xs-*</code>). Running: <code>ts-skeleton</code> + <code>--ts-info-text</code>. Queued: <code>clock</code> + <code>--ts-text-tertiary</code>. Failed: <code>--ts-danger-text</code> + Retry button</td><td>Same</td></tr>
				</tbody>
			</table>
		</div>
	</section>

	<div class="spec-grid-2">
		<section data-slot="card" class="ts-card ts-card--flush">
			<header class="ts-card__header" style="padding-block-end:var(--ts-space-4);border-block-end:1px solid var(--ts-border-subtle)">
				<div class="ts-card__heading">
					<h2 class="ts-card__title">2. Keyboard map</h2>
					<p class="ts-card__subtitle">All inline navigation mirrors automatically in RTL.</p>
				</div>
			</header>
			<div class="ts-card__body">
				<table class="spec-table">
					<thead><tr><th>Keys</th><th>Action</th></tr></thead>
					<tbody>
						<tr><td><kbd class="spec-kbd">↑</kbd> <kbd class="spec-kbd">↓</kbd> <kbd class="spec-kbd">←</kbd> <kbd class="spec-kbd">→</kbd></td><td>Move the active cell; inline arrows mirror in RTL</td></tr>
						<tr><td><kbd class="spec-kbd">Home</kbd> / <kbd class="spec-kbd">End</kbd></td><td>First / last cell in the current row</td></tr>
						<tr><td><kbd class="spec-kbd">Ctrl/⌘+Home</kbd> / <kbd class="spec-kbd">End</kbd></td><td>First cell of first row / last cell of last row</td></tr>
						<tr><td><kbd class="spec-kbd">Enter</kbd> or <kbd class="spec-kbd">F2</kbd></td><td>Start editing the active cell (or open row on Product title chip)</td></tr>
						<tr><td><em>Printable key</em></td><td>Start editing immediately with that character</td></tr>
						<tr><td><kbd class="spec-kbd">Enter</kbd> (editing)</td><td>Commit edit and move active cell down one row</td></tr>
						<tr><td><kbd class="spec-kbd">Tab</kbd> / <kbd class="spec-kbd">Shift+Tab</kbd></td><td>Commit edit and move to inline-end / inline-start cell</td></tr>
						<tr><td><kbd class="spec-kbd">Escape</kbd></td><td>Cancel edit and restore previous value; close open menu or popover</td></tr>
						<tr><td><kbd class="spec-kbd">Space</kbd></td><td>Toggle a checkbox cell (Featured) or toggle row selection on checkbox column</td></tr>
						<tr><td><kbd class="spec-kbd">Shift+Arrows</kbd></td><td>Extend row selection range</td></tr>
						<tr><td><kbd class="spec-kbd">Shift+F10</kbd></td><td>Open the row context menu for the active row (or selection)</td></tr>
						<tr><td><kbd class="spec-kbd">Alt+↑</kbd> / <kbd class="spec-kbd">Alt+↓</kbd></td><td>Move focused column up / down in the Columns popover (announces new position)</td></tr>
					</tbody>
				</table>
			</div>
		</section>

		<div style="display:grid;gap:var(--ts-space-4);align-content:start">
			<section data-slot="card" class="ts-card ts-card--flush">
				<header class="ts-card__header" style="padding-block-end:var(--ts-space-4);border-block-end:1px solid var(--ts-border-subtle)">
					<div class="ts-card__heading">
						<h2 class="ts-card__title">3. Screen reader names &amp; agent bridge (D31)</h2>
					</div>
				</header>
				<div class="ts-card__body">
					<table class="spec-table">
						<thead><tr><th>Part</th><th>ARIA &amp; announcement</th></tr></thead>
						<tbody>
							<tr><td><strong>Grid</strong></td><td><code>role="grid"</code>, <code>aria-label="Products"</code>, <code>aria-rowcount="40"</code>, <code>aria-colcount</code></td></tr>
							<tr><td><strong>Cell</strong></td><td><code>role="gridcell"</code>; reads column header, value, and editable or agent status (e.g. "Price, SAR 640.00, editable")</td></tr>
							<tr><td><strong>Sorted header</strong></td><td><code>aria-sort="descending"</code> or <code>"ascending"</code> on the sorted <code>th</code></td></tr>
							<tr><td><strong>Selection</strong></td><td><code>aria-selected="true"</code> on selected rows; header checkbox uses <code>aria-checked="mixed"</code>; polite live region announces "3 products selected"</td></tr>
							<tr><td><strong>Columns reorder</strong></td><td>Polite live region announces "Status moved to position 3 of 7" on <code>Alt+↑/↓</code></td></tr>
							<tr><td><strong>Destructive actions</strong></td><td>Selection bar Delete and row menu Delete carry <code>data-agent-confirm="Delete 3 selected products from the catalog"</code> (D31)</td></tr>
						</tbody>
					</table>
				</div>
			</section>

			<section data-slot="card" class="ts-card ts-card--flush">
				<header class="ts-card__header" style="padding-block-end:var(--ts-space-4);border-block-end:1px solid var(--ts-border-subtle)">
					<div class="ts-card__heading">
						<h2 class="ts-card__title">4. D36 motion recipes</h2>
					</div>
				</header>
				<div class="ts-card__body">
					<table class="spec-table">
						<thead><tr><th>Interaction</th><th>Recipe &amp; tokens</th></tr></thead>
						<tbody>
							<tr><td><strong>Saved check</strong></td><td><strong>Drawn marks</strong> — stroke draws once with <code>--ts-duration-enter</code> &amp; <code>--ts-ease-enter</code>, then fades out</td></tr>
							<tr><td><strong>Sort / column reorder</strong></td><td><strong>Reorder</strong> — internal layout helper with <code>--ts-duration-enter</code> &amp; <code>--ts-ease-move</code></td></tr>
							<tr><td><strong>Selection bar &amp; popups</strong></td><td><strong>Enter and exit</strong> — <code>--ts-duration-enter</code> / <code>--ts-ease-enter</code> on open, <code>--ts-duration-exit</code> / <code>--ts-ease-exit</code> on close</td></tr>
							<tr><td><strong>Agent cell result</strong></td><td><strong>Content resolve</strong> — skeleton resolves to Arabic text with <code>--ts-duration-enter</code>, <code>--ts-ease-enter</code>, <code>--ts-stagger</code></td></tr>
							<tr><td><strong>Reduced motion</strong></td><td>Replaces travel, scale and stroke drawing with opacity fades (<code>--ts-duration-basic</code>)</td></tr>
						</tbody>
					</table>
				</div>
			</section>
		</div>
	</div>

	<section data-slot="card" class="ts-card ts-card--flush">
		<header class="ts-card__header" style="padding-block-end:var(--ts-space-4);border-block-end:1px solid var(--ts-border-subtle)">
			<div class="ts-card__heading">
				<h2 class="ts-card__title">5. Icons used (from packages/ui/src/icons/icons.ts)</h2>
			</div>
		</header>
		<div class="ts-card__body" style="padding:var(--ts-space-5)">
			<div class="spec-icon-grid">
				${usedIcons
					.map(
						([name, use]) => `<div class="spec-icon-item">
					<span class="spec-icon-box">${tsIcon(name, { size: 15 })}</span>
					<div><strong>${name}</strong><span>${use}</span></div>
				</div>`,
					)
					.join("")}
			</div>
		</div>
	</section>

	<section data-slot="card" class="ts-card ts-card--flush">
		<header class="ts-card__header" style="padding-block-end:var(--ts-space-4);border-block-end:1px solid var(--ts-border-subtle)">
			<div class="ts-card__heading">
				<h2 class="ts-card__title">6. Icons we lack</h2>
				<p class="ts-card__subtitle">Not present in <code>packages/ui/src/icons/icons.ts</code>; add in design-system source before build or keep text fallbacks.</p>
			</div>
		</header>
		<div class="ts-card__body">
			<table class="spec-table">
				<thead><tr><th>Missing icon</th><th>Where needed</th><th>Fallback used in comps</th></tr></thead>
				<tbody>
					${missingIcons.map(([name, where, fb]) => `<tr><td><code>${name}</code></td><td>${where}</td><td>${fb}</td></tr>`).join("")}
				</tbody>
			</table>
		</div>
	</section>
</main>`;

	return renderPage({
		title: "RecordTable — Design specification",
		locale: "en",
		theme: "light",
		css: `${RECORD_TABLE_CSS}\n${specCss}`,
		body,
	});
}

// ---------------------------------------------------------------------------
// Page wrapper (IBM Plex Sans + IBM Plex Sans Arabic + JetBrains Mono; no Inter)
// ---------------------------------------------------------------------------

function renderPage({ title, locale, theme, css, body }) {
	return `<!doctype html>
<html lang="${locale}" dir="${locale === "ar" ? "rtl" : "ltr"}" data-theme="${theme}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
<style>${BASE_CSS}\n${css}</style>
</head>
<body>${body}</body>
</html>`;
}

// ---------------------------------------------------------------------------
// Emit all 39 HTML files
// ---------------------------------------------------------------------------

const STATES = ["default", "editing", "selection", "column-menu", "agent-column", "columns", "empty"];
const OPTIONS = ["a", "b"];
const written = [];

function emit(name, html) {
	writeFileSync(`${DIR}${name}`, html, "utf8");
	written.push(name);
}

for (const state of STATES) {
	for (const option of OPTIONS) {
		for (const locale of ["en", "ar"]) {
			emit(
				`${state}-${option}-${locale}-light.html`,
				renderPage({
					title: `RecordTable — ${state} (${option.toUpperCase()}, ${locale}, light)`,
					locale,
					theme: "light",
					css: `${SHELL_CSS}\n${RECORD_TABLE_CSS}`,
					body: buildScreen({ state, option, locale, theme: "light", mobile: false }),
				}),
			);
		}
	}
}

// default in English dark
for (const option of OPTIONS) {
	emit(
		`default-${option}-en-dark.html`,
		renderPage({
			title: `RecordTable — default (${option.toUpperCase()}, en, dark)`,
			locale: "en",
			theme: "dark",
			css: `${SHELL_CSS}\n${RECORD_TABLE_CSS}`,
			body: buildScreen({ state: "default", option, locale: "en", theme: "dark", mobile: false }),
		}),
	);
}

// default and editing at 390 px in English light and Arabic light
for (const state of ["default", "editing"]) {
	for (const option of OPTIONS) {
		for (const locale of ["en", "ar"]) {
			emit(
				`${state}-${option}-${locale}-light-390.html`,
				renderPage({
					title: `RecordTable — ${state} (${option.toUpperCase()}, ${locale}, light, 390px)`,
					locale,
					theme: "light",
					css: `${SHELL_CSS}\n${RECORD_TABLE_CSS}`,
					body: buildScreen({ state, option, locale, theme: "light", mobile: true }),
				}),
			);
		}
	}
}

// Spec sheet
emit("record-table-spec.html", buildSpecSheet());

console.log(`Generated ${written.length} HTML comps in ${DIR}`);
