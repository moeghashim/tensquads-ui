#!/usr/bin/env node
/**
 * Generates typography & type-composition comparison assets:
 * - current.css, t1-k1.css, t2-k1.css, t3-k1.css (override build specs)
 * - type-spec.html (1440 px spec sheet comparing all four options)
 *
 * Run from repository root:
 *   node apps/preview/.impeccable/mocks/type/type.mjs
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "../../../../..");
const tokensPath = path.join(repoRoot, "packages/ui/src/tokens/tokens.css");
const tokensCss = fs.readFileSync(tokensPath, "utf8");

export const GOOGLE_FONTS_URL =
	"https://fonts.googleapis.com/css2?family=Geist+Mono:wght@400;500;600&family=Geist:wght@400;500;600;700&family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&family=IBM+Plex+Sans:wght@400;500;600;700&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&family=Readex+Pro:wght@400;500;600;700&display=swap";

// Extract every --ts-*-font-family token from tokens.css so none is missed.
const fontFamilyTokenMatches = [...tokensCss.matchAll(/(--ts-[a-z0-9-]+-font-family):/g)];
const ALL_FONT_FAMILY_TOKENS = [...new Set(fontFamilyTokenMatches.map((m) => m[1]))];
const SANS_FAMILY_TOKENS = ALL_FONT_FAMILY_TOKENS.filter((t) => t !== "--ts-code-font-family");
const MONO_FAMILY_TOKENS = ALL_FONT_FAMILY_TOKENS.filter((t) => t === "--ts-code-font-family");

const SANS_FALLBACK = "ui-sans-serif, system-ui, -apple-system, Helvetica, Arial, sans-serif";
const MONO_FALLBACK = "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";

export const OPTIONS = [
	{
		id: "current",
		label: "Current (K0)",
		badge: "Baseline",
		composition: "K0 Current",
		latinFont: "Inter",
		arabicFont: "IBM Plex Sans Arabic",
		monoFont: "JetBrains Mono",
		licence: "SIL OFL 1.1",
		summary:
			"Today's stack and scale: Inter for Latin, IBM Plex Sans Arabic for Arabic, JetBrains Mono for code. Page titles at 36 px (heading-2xl), body 16 px, card titles 14 px, meta 12 px, StatTile values up to 32 px.",
		fontSans: `"Inter", "IBM Plex Sans Arabic", ${SANS_FALLBACK}`,
		fontMono: `"JetBrains Mono", ${MONO_FALLBACK}`,
		compact: false,
	},
	{
		id: "t1-k1",
		label: "T1 + K1 — IBM Plex Sans",
		badge: "Option T1",
		composition: "K1 Compact",
		latinFont: "IBM Plex Sans",
		arabicFont: "IBM Plex Sans Arabic",
		monoFont: "JetBrains Mono",
		licence: "SIL OFL 1.1",
		summary:
			"One superfamily across Latin and Arabic. Calm, technical proportions with clear tabular figures. Arabic stays on IBM Plex Sans Arabic. Compact K1 scale keeps three text sizes (24, 14, 12) so StatTile numbers lead.",
		fontSans: `"IBM Plex Sans", "IBM Plex Sans Arabic", ${SANS_FALLBACK}`,
		fontMono: `"JetBrains Mono", ${MONO_FALLBACK}`,
		compact: true,
	},
	{
		id: "t2-k1",
		label: "T2 + K1 — Readex Pro",
		badge: "Option T2",
		composition: "K1 Compact",
		latinFont: "Readex Pro",
		arabicFont: "Readex Pro",
		monoFont: "JetBrains Mono",
		licence: "SIL OFL 1.1",
		summary:
			"Single bilingual family covering both Latin and Arabic with friendly, rounded geometry close to the clay squadmates. Wider horizontal advance — verify StatTile values and Sidebar labels fit cleanly.",
		fontSans: `"Readex Pro", ${SANS_FALLBACK}`,
		fontMono: `"JetBrains Mono", ${MONO_FALLBACK}`,
		compact: true,
	},
	{
		id: "t3-k1",
		label: "T3 + K1 — Geist + Geist Mono",
		badge: "Option T3",
		composition: "K1 Compact",
		latinFont: "Geist",
		arabicFont: "IBM Plex Sans Arabic",
		monoFont: "Geist Mono",
		licence: "SIL OFL 1.1",
		summary:
			"Crisp, modern neo-grotesque for Latin paired with IBM Plex Sans Arabic, and Geist Mono for code and identifiers. Compact K1 scale puts PageHeader at 24 px and lets StatTile figures stand out.",
		fontSans: `"Geist", "IBM Plex Sans Arabic", ${SANS_FALLBACK}`,
		fontMono: `"Geist Mono", ${MONO_FALLBACK}`,
		compact: true,
	},
];

function buildOverrideCss(option) {
	const tokenLines = [
		`  --ts-font-sans: ${option.fontSans};`,
		`  --ts-font-mono: ${option.fontMono};`,
		...SANS_FAMILY_TOKENS.map((t) => `  ${t}: var(--ts-font-sans);`),
		...MONO_FAMILY_TOKENS.map((t) => `  ${t}: var(--ts-font-mono);`),
	];

	const blocks = [
		`/* ${option.label} — ${option.latinFont} / ${option.arabicFont} / ${option.monoFont} (${option.licence}) */`,
		`:root,\n[data-theme="light"],\n[data-theme="dark"] {\n${tokenLines.join("\n")}\n}`,
	];

	if (option.compact) {
		blocks.push(
			[
				"/* Composition K1 — Compact (existing size tokens only) */",
				"body {",
				"  font-size: var(--ts-text-sm-font-size);",
				"  line-height: var(--ts-text-sm-line-height);",
				"  font-weight: var(--ts-text-sm-font-weight);",
				"  letter-spacing: var(--ts-text-sm-letter-spacing);",
				"}",
				"",
				".ts-page-header__title {",
				"  font-size: var(--ts-heading-lg-font-size);",
				"  line-height: var(--ts-heading-lg-line-height);",
				"  font-weight: var(--ts-heading-lg-font-weight);",
				"  letter-spacing: var(--ts-heading-lg-letter-spacing);",
				"}",
				"",
				".ts-page-header__subtitle {",
				"  color: var(--ts-text-secondary);",
				"  font-size: var(--ts-text-sm-font-size);",
				"  line-height: var(--ts-text-sm-line-height);",
				"  letter-spacing: var(--ts-text-sm-letter-spacing);",
				"}",
				"",
				".ts-page-header__meta,",
				".mission-pill {",
				"  font-size: var(--ts-text-xs-font-size);",
				"  line-height: var(--ts-text-xs-line-height);",
				"  letter-spacing: var(--ts-text-xs-letter-spacing);",
				"}",
				"",
				".ts-card__title {",
				"  font-size: var(--ts-text-sm-font-size);",
				"  line-height: var(--ts-text-sm-line-height);",
				"  font-weight: var(--ts-heading-lg-font-weight);",
				"}",
				"",
				".ts-stat-tile__value {",
				"  font-size: clamp(var(--ts-heading-lg-font-size), 20cqi, var(--ts-heading-xl-font-size));",
				"  line-height: var(--ts-heading-xl-line-height);",
				"}",
				"",
				".ts-sidebar-item {",
				"  font-size: var(--ts-text-sm-font-size);",
				"  line-height: var(--ts-text-sm-line-height);",
				"}",
			].join("\n"),
		);
	}

	return `${blocks.join("\n\n")}\n`;
}

function escapeHtml(str) {
	return str
		.replaceAll("&", "&amp;")
		.replaceAll("<", "&lt;")
		.replaceAll(">", "&gt;")
		.replaceAll('"', "&quot;");
}

function renderOptionCard(option, cssText) {
	const ladder = option.compact
		? [
				{
					role: "Page title (PageHeader)",
					token: "heading-lg · 24/28 · 600",
					style:
						"font-size: var(--ts-heading-lg-font-size); line-height: var(--ts-heading-lg-line-height); font-weight: var(--ts-heading-lg-font-weight); letter-spacing: var(--ts-heading-lg-letter-spacing); color: var(--ts-text-emphasis);",
					en: "Good morning, Moe",
					ar: "صباح الخير يا مو",
				},
				{
					role: "StatTile value",
					token: "heading-lg..xl · 24–32/38 · 600",
					style:
						"font-size: var(--ts-heading-xl-font-size); line-height: var(--ts-heading-xl-line-height); font-weight: 600; font-variant-numeric: tabular-nums; color: var(--ts-text-emphasis);",
					en: "$24,680",
					ar: "٢٤٬٦٨٠ ر.س.",
				},
				{
					role: "Card title",
					token: "text-sm · 14/20 · 600",
					style:
						"font-size: var(--ts-text-sm-font-size); line-height: var(--ts-text-sm-line-height); font-weight: 600; color: var(--ts-text-emphasis);",
					en: "Needs your approval",
					ar: "بانتظار موافقتك",
				},
				{
					role: "Body / subtitle / sidebar",
					token: "text-sm · 14/20 · 400",
					style:
						"font-size: var(--ts-text-sm-font-size); line-height: var(--ts-text-sm-line-height); font-weight: 400; color: var(--ts-text);",
					en: "Your squads processed 1,284 orders with 99.2% on-time fulfilment.",
					ar: "عالجت فرقك ١٬٢٨٤ طلباً بنسبة التزام في الموعد بلغت ٩٩٫٢٪.",
				},
				{
					role: "Meta / footnote",
					token: "text-xs · 12/18 · 400",
					style:
						"font-size: var(--ts-text-xs-font-size); line-height: var(--ts-text-xs-line-height); font-weight: 400; color: var(--ts-text-secondary);",
					en: "Last 14 days · 4 of 5 squads online · vs last week",
					ar: "آخر ١٤ يوماً · ٤ من ٥ فرق متصلة · مقارنة بالأسبوع الماضي",
				},
			]
		: [
				{
					role: "Page title (PageHeader)",
					token: "page-title · 36/40 · 590",
					style:
						"font-size: var(--ts-page-title-font-size); line-height: var(--ts-page-title-line-height); font-weight: var(--ts-page-title-font-weight); letter-spacing: var(--ts-page-title-letter-spacing); color: var(--ts-text-emphasis);",
					en: "Good morning, Moe",
					ar: "صباح الخير يا مو",
				},
				{
					role: "StatTile value",
					token: "20–32/38 · 600",
					style:
						"font-size: var(--ts-heading-xl-font-size); line-height: var(--ts-heading-xl-line-height); font-weight: 600; font-variant-numeric: tabular-nums; color: var(--ts-text-emphasis);",
					en: "$24,680",
					ar: "٢٤٬٦٨٠ ر.س.",
				},
				{
					role: "Card title",
					token: "text-sm · 14/20 · 600",
					style:
						"font-size: var(--ts-text-sm-font-size); line-height: var(--ts-text-sm-line-height); font-weight: 600; color: var(--ts-text-emphasis);",
					en: "Needs your approval",
					ar: "بانتظار موافقتك",
				},
				{
					role: "Body / page subtitle",
					token: "text-md · 16/24 · 400",
					style:
						"font-size: var(--ts-text-md-font-size); line-height: var(--ts-text-md-line-height); font-weight: 400; color: var(--ts-text);",
					en: "Your squads processed 1,284 orders with 99.2% on-time fulfilment.",
					ar: "عالجت فرقك ١٬٢٨٤ طلباً بنسبة التزام في الموعد بلغت ٩٩٫٢٪.",
				},
				{
					role: "Meta / footnote",
					token: "text-xs · 12/18 · 400",
					style:
						"font-size: var(--ts-text-xs-font-size); line-height: var(--ts-text-xs-line-height); font-weight: 400; color: var(--ts-text-secondary);",
					en: "Last 14 days · 4 of 5 squads online · vs last week",
					ar: "آخر ١٤ يوماً · ٤ من ٥ فرق متصلة · مقارنة بالأسبوع الماضي",
				},
			];

	const ladderRows = ladder
		.map(
			(row) => `
        <div class="ladder-row">
          <div class="ladder-meta">
            <span class="ladder-role">${escapeHtml(row.role)}</span>
            <span class="ladder-token">${escapeHtml(row.token)}</span>
          </div>
          <div class="ladder-samples">
            <div class="sample-en" style="${row.style}">${escapeHtml(row.en)}</div>
            <div class="sample-ar" dir="rtl" lang="ar" style="${row.style}">${escapeHtml(row.ar)}</div>
          </div>
        </div>`,
		)
		.join("");

	return `
    <article class="option-card" data-option="${option.id}" style="--opt-sans: ${escapeHtml(option.fontSans)}; --opt-mono: ${escapeHtml(option.fontMono)};">
      <header class="option-head">
        <div class="option-title-row">
          <span class="option-badge">${escapeHtml(option.badge)}</span>
          <h2>${escapeHtml(option.label)}</h2>
          <span class="option-comp">${escapeHtml(option.composition)}</span>
        </div>
        <p class="option-summary">${escapeHtml(option.summary)}</p>
        <dl class="font-facts">
          <div><dt>Latin</dt><dd>${escapeHtml(option.latinFont)}</dd></div>
          <div><dt>Arabic</dt><dd>${escapeHtml(option.arabicFont)}</dd></div>
          <div><dt>Mono</dt><dd>${escapeHtml(option.monoFont)}</dd></div>
          <div><dt>Licence</dt><dd>${escapeHtml(option.licence)}</dd></div>
        </dl>
      </header>

      <section class="ladder" style="font-family: var(--opt-sans);">
        ${ladderRows}
      </section>

      <section class="numbers-band" style="font-family: var(--opt-sans);">
        <div class="numbers-col">
          <div class="numbers-label">Tabular numerals (Latin)</div>
          <div class="numbers-row">$24,680 &nbsp; 1,284 &nbsp; 32.8%</div>
          <div class="tabular-stack">
            <span>111111</span>
            <span>000000</span>
          </div>
        </div>
        <div class="numbers-col" dir="rtl" lang="ar">
          <div class="numbers-label">الأرقام الجدولية (العربية)</div>
          <div class="numbers-row">٢٤٬٦٨٠ ر.س.</div>
          <div class="tabular-stack">
            <span>١١١١١١</span>
            <span>٠٠٠٠٠٠</span>
          </div>
        </div>
        <div class="numbers-col">
          <div class="numbers-label">Code (${escapeHtml(option.monoFont)})</div>
          <div class="code-sample" style="font-family: var(--opt-mono);">task-1042 · SAR 24,680.00 · 01lI</div>
        </div>
      </section>

      <details class="css-spec" open>
        <summary>Override CSS (${escapeHtml(option.id)}.css)</summary>
        <pre class="css-block" style="font-family: var(--opt-mono);">${escapeHtml(cssText.trim())}</pre>
      </details>
    </article>`;
}

function buildSpecHtml(cssByOption) {
	const cardsHtml = OPTIONS.map((opt) => renderOptionCard(opt, cssByOption.get(opt.id))).join("\n");
	return `<!doctype html>
<html lang="en" dir="ltr" data-theme="light">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>tensquads-ui — Typography &amp; Composition Spec</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link rel="stylesheet" href="${GOOGLE_FONTS_URL}" />
  <style>
${tokensCss}
  </style>
  <style>
    * { box-sizing: border-box; }
    html, body {
      margin: 0;
      padding: 0;
      background: var(--ts-canvas);
      color: var(--ts-text);
      font-family: var(--ts-font-sans);
      font-size: var(--ts-text-sm-font-size);
      line-height: var(--ts-text-sm-line-height);
      -webkit-font-smoothing: antialiased;
    }
    .spec-shell {
      width: 1440px;
      margin: 0 auto;
      padding: var(--ts-space-8);
      display: grid;
      gap: var(--ts-space-6);
    }
    .spec-header {
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      gap: var(--ts-space-6);
      padding-bottom: var(--ts-space-5);
      border-bottom: 1px solid var(--ts-border-subtle);
    }
    .spec-header h1 {
      margin: 0;
      color: var(--ts-text-emphasis);
      font-size: var(--ts-heading-lg-font-size);
      line-height: var(--ts-heading-lg-line-height);
      font-weight: 600;
      letter-spacing: -0.01em;
    }
    .spec-header p {
      margin: var(--ts-space-1-5) 0 0;
      color: var(--ts-text-secondary);
      font-size: var(--ts-text-sm-font-size);
      max-width: 72ch;
    }
    .spec-meta {
      display: flex;
      gap: var(--ts-space-2);
      flex-wrap: wrap;
    }
    .pill {
      display: inline-flex;
      align-items: center;
      padding: 2px 10px;
      border-radius: var(--ts-radius-full);
      background: var(--ts-surface);
      border: 1px solid var(--ts-border-subtle);
      color: var(--ts-text-secondary);
      font-size: var(--ts-text-xs-font-size);
      font-weight: 500;
    }
    .options-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: var(--ts-space-5);
      align-items: start;
    }
    .option-card {
      background: var(--ts-surface);
      border: 1px solid var(--ts-border-subtle);
      border-radius: var(--ts-radius-2xl);
      box-shadow: var(--ts-shadow-100);
      padding: var(--ts-space-5);
      display: grid;
      gap: var(--ts-space-4);
      min-width: 0;
      overflow: hidden;
    }
    .option-card > * {
      min-width: 0;
    }
    .option-head {
      display: grid;
      gap: var(--ts-space-2);
      padding-bottom: var(--ts-space-3);
      border-bottom: 1px solid var(--ts-border-subtle);
    }
    .option-title-row {
      display: flex;
      align-items: center;
      gap: var(--ts-space-2);
      flex-wrap: wrap;
    }
    .option-title-row h2 {
      margin: 0;
      color: var(--ts-text-emphasis);
      font-size: var(--ts-heading-xs-font-size);
      line-height: var(--ts-heading-xs-line-height);
      font-weight: 600;
    }
    .option-badge {
      display: inline-flex;
      align-items: center;
      padding: 2px 8px;
      border-radius: var(--ts-radius-full);
      background: var(--ts-primary-solid);
      color: var(--ts-text-inverse);
      font-size: var(--ts-text-xs-font-size);
      font-weight: 600;
    }
    .option-comp {
      margin-inline-start: auto;
      padding: 2px 8px;
      border-radius: var(--ts-radius-full);
      background: var(--ts-surface-secondary);
      color: var(--ts-text-secondary);
      font-size: var(--ts-text-xs-font-size);
      font-weight: 500;
    }
    .option-summary {
      margin: 0;
      color: var(--ts-text-secondary);
      font-size: var(--ts-text-xs-font-size);
      line-height: var(--ts-text-xs-line-height);
    }
    .font-facts {
      margin: 0;
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: var(--ts-space-2);
      padding: var(--ts-space-2-5) var(--ts-space-3);
      background: var(--ts-surface-secondary);
      border-radius: var(--ts-radius-lg);
    }
    .font-facts dt {
      font-size: var(--ts-text-2xs-font-size);
      color: var(--ts-text-tertiary);
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }
    .font-facts dd {
      margin: 2px 0 0;
      font-size: var(--ts-text-xs-font-size);
      color: var(--ts-text-emphasis);
      font-weight: 500;
    }
    .ladder {
      display: grid;
      gap: var(--ts-space-3);
    }
    .ladder-row {
      display: grid;
      gap: var(--ts-space-1-5);
      padding-bottom: var(--ts-space-3);
      border-bottom: 1px solid var(--ts-border-subtle);
    }
    .ladder-row:last-child {
      padding-bottom: 0;
      border-bottom: 0;
    }
    .ladder-meta {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      gap: var(--ts-space-2);
      font-family: var(--ts-font-sans);
    }
    .ladder-role {
      font-size: var(--ts-text-xs-font-size);
      font-weight: 600;
      color: var(--ts-text-secondary);
    }
    .ladder-token {
      font-family: var(--ts-font-mono);
      font-size: var(--ts-text-2xs-font-size);
      color: var(--ts-text-tertiary);
    }
    .ladder-samples {
      display: grid;
      grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
      gap: var(--ts-space-4);
      align-items: baseline;
    }
    .sample-en, .sample-ar {
      min-width: 0;
    }
    .numbers-band {
      display: grid;
      grid-template-columns: minmax(0, 1.15fr) minmax(0, 0.8fr) minmax(0, 1.15fr);
      gap: var(--ts-space-3);
      padding: var(--ts-space-3);
      border-radius: var(--ts-radius-xl);
      background: var(--ts-surface-secondary);
    }
    .numbers-col {
      display: grid;
      gap: var(--ts-space-1);
      align-content: start;
      min-width: 0;
    }
    .numbers-label {
      font-family: var(--ts-font-sans);
      font-size: var(--ts-text-2xs-font-size);
      color: var(--ts-text-tertiary);
    }
    .numbers-row {
      font-size: var(--ts-heading-sm-font-size);
      line-height: var(--ts-heading-sm-line-height);
      font-weight: 600;
      font-variant-numeric: tabular-nums;
      color: var(--ts-text-emphasis);
      white-space: nowrap;
    }
    .tabular-stack {
      display: flex;
      flex-direction: column;
      font-size: var(--ts-text-sm-font-size);
      line-height: 1.3;
      font-weight: 500;
      font-variant-numeric: tabular-nums;
      color: var(--ts-text-secondary);
    }
    .code-sample {
      font-size: var(--ts-code-font-size);
      line-height: var(--ts-code-line-height);
      color: var(--ts-text-emphasis);
      font-variant-numeric: tabular-nums;
    }
    .css-spec {
      border-top: 1px solid var(--ts-border-subtle);
      padding-top: var(--ts-space-3);
    }
    .css-spec summary {
      cursor: pointer;
      font-size: var(--ts-text-xs-font-size);
      font-weight: 600;
      color: var(--ts-text-secondary);
      margin-bottom: var(--ts-space-2);
    }
    .css-block {
      margin: 0;
      padding: var(--ts-space-3);
      border-radius: var(--ts-radius-lg);
      background: var(--ts-surface-secondary);
      color: var(--ts-text);
      font-size: 11px;
      line-height: 1.45;
      overflow-x: auto;
      max-height: 220px;
      white-space: pre;
    }
  </style>
</head>
<body>
  <main class="spec-shell">
    <header class="spec-header">
      <div>
        <h1>Typography &amp; Type Composition Options</h1>
        <p>Comparing four font stacks (all SIL OFL 1.1) and the K1 Compact composition (24 px PageHeader, 14 px body/cards/sidebar, 12 px meta, 24–32 px StatTile values). Logo stays Inter, untouched.</p>
      </div>
      <div class="spec-meta">
        <span class="pill">1440 px spec</span>
        <span class="pill">Existing size tokens only</span>
        <span class="pill">EN + AR · Tabular numerals</span>
      </div>
    </header>

    <section class="options-grid">
      ${cardsHtml}
    </section>
  </main>
</body>
</html>
`;
}

export function generate() {
	const cssByOption = new Map();
	for (const option of OPTIONS) {
		const css = buildOverrideCss(option);
		cssByOption.set(option.id, css);
		const outPath = path.join(__dirname, `${option.id}.css`);
		fs.writeFileSync(outPath, css, "utf8");
	}
	const htmlPath = path.join(__dirname, "type-spec.html");
	fs.writeFileSync(htmlPath, buildSpecHtml(cssByOption), "utf8");
	return {
		cssFiles: OPTIONS.map((o) => path.join(__dirname, `${o.id}.css`)),
		htmlPath,
		tokenCount: ALL_FONT_FAMILY_TOKENS.length,
	};
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
	const result = generate();
	console.log(`Generated ${result.cssFiles.length} CSS override files (${result.tokenCount} --ts-*-font-family tokens each) and ${path.basename(result.htmlPath)}.`);
}
