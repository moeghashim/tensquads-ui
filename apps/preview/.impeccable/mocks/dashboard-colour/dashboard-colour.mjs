// Dashboard chart colour comps (Option A single accent vs Option B categorical).
// Run: node apps/preview/.impeccable/mocks/dashboard-colour/dashboard-colour.mjs
// Writes dashboard-colour-{en-light,en-dark,ar-light}.html.
//
// Option A — Single accent (purple / discovery hue):
//   Chosen hue: --ts-purple-* (discovery).
//   Why purple instead of blue: blue (--ts-blue-*) already signals "info", links (--ts-link),
//   the focus ring (--ts-ring), and "running" agent status. Green (--ts-green-*) and red
//   (--ts-red-*) are reserved for state (positive/negative deltas, online/error). Orange and
//   yellow signal warning and caution. Purple is calm, legible, and free of state collision.
//
//   Non-text contrast ratios (WCAG 2.1 >= 3:1 against --ts-panel: #fcfcfc light, #1c1c1c dark):
//   - Primary series (This week, Work by squad, sparkline stroke):
//       Light: --ts-purple-500 (#8046d9) -> 5.39:1 vs #fcfcfc
//       Dark:  --ts-purple-300 (#ad7bf9) -> 5.66:1 vs #1c1c1c
//   - Comparison series (Previous week):
//       Light: --ts-purple-100 (#ceb0fb) fill with 1px inset --ts-purple-400 (#924ff7, 4.37:1 vs #fcfcfc)
//       Dark:  --ts-purple-a100 (#924ff773) fill with 1px inset --ts-purple-400 (#924ff7, 3.80:1 vs #1c1c1c)
//   - Sparkline area wash (decorative under 1.5px stroke):
//       Light: --ts-purple-a25 (#924ff70f)
//       Dark:  --ts-purple-a50 (#924ff726)
//
// Option B — Categorical palette for Work by squad (plus Option A purple accent for Revenue & sparklines):
//   Ordered 5-hue palette built solely from design/tokens.json (no red, so nothing reads as error).
//   Every bar colour passes >= 3:1 non-text contrast against --ts-panel in both themes:
//   1. Orders    — Light: --ts-blue-500   (#0169cc, 5.26:1) | Dark: --ts-blue-400   (#0285ff, 4.71:1)
//   2. Support   — Light: --ts-purple-500 (#8046d9, 5.39:1) | Dark: --ts-purple-300 (#ad7bf9, 5.66:1)
//   3. Marketing — Light: --ts-pink-500   (#e04c91, 3.65:1) | Dark: --ts-pink-400   (#ff66ad, 6.29:1)
//   4. Finance   — Light: --ts-orange-500 (#e25507, 3.70:1) | Dark: --ts-orange-400 (#fb6a22, 5.83:1)
//   5. Inventory — Light: --ts-green-500  (#00a240, 3.28:1) | Dark: --ts-green-400  (#04b84c, 6.46:1)
//
// D36 motion intent:
//   Chart bars and sparklines reveal once in view (bars grow from their baseline with
//   --ts-duration-enter, --ts-ease-enter and --ts-stagger). Under prefers-reduced-motion: reduce
//   or [data-ts-motion-reduced], growth is replaced with a single fade (--ts-duration-basic).

import { writeFileSync } from "node:fs";
import { fmt, icons, page, sharedSiteCss, siteFooter, siteHeader } from "../site/parts.mjs";

const DIR = new URL(".", import.meta.url).pathname;

const REVENUES = [980, 1040, 1020, 1110, 1060, 1150, 1160, 1010, 1120, 1090, 1250, 1180, 1330, 1440];
const SQUAD_VALUES = [58, 47, 32, 26, 23];

const COPY = {
	en: {
		pageTitle: "Dashboard chart colour options",
		pageLead:
			"Two ways to bring calm, accessible colour to the store dashboard using only tokens from design/tokens.json. Both fix equal-height stat tiles, the clipped day 27 bar, missing legend, and hover tooltips.",
		replay: "Replay reveal",
		reducedMotion: "Reduced motion",
		motionNote:
			"D36 motion: bars grow from their baseline once in view using --ts-duration-enter, --ts-ease-enter and --ts-stagger; reduced motion replaces growth with a fade.",
		optionA: {
			badge: "Option A",
			title: "Single accent (purple / discovery)",
			summary:
				"One calm data hue across sparklines, revenue bars, and Work by squad. Purple avoids colliding with blue (links, focus ring, running), green (positive delta), and red (negative delta).",
			tokens: [
				{
					label: "Primary",
					light: "--ts-purple-500 (5.39:1)",
					dark: "--ts-purple-300 (5.66:1)",
					cls: "sw-a-primary",
				},
				{
					label: "Previous week",
					light: "--ts-purple-100 + purple-400 ring (4.37:1)",
					dark: "--ts-purple-a100 + purple-400 ring (3.80:1)",
					cls: "sw-a-prev",
				},
			],
		},
		optionB: {
			badge: "Option B",
			title: "Categorical palette (Work by squad)",
			summary:
				"Keeps the purple accent for Revenue and sparklines, and assigns an ordered 5-hue palette to Work by squad (no red). Every colour clears 3:1 non-text contrast in light and dark.",
			tokens: [
				{ label: "Orders", light: "blue-500 (5.26:1)", dark: "blue-400 (4.71:1)", cls: "sw-cat-1" },
				{ label: "Support", light: "purple-500 (5.39:1)", dark: "purple-300 (5.66:1)", cls: "sw-cat-2" },
				{ label: "Marketing", light: "pink-500 (3.65:1)", dark: "pink-400 (6.29:1)", cls: "sw-cat-3" },
				{ label: "Finance", light: "orange-500 (3.70:1)", dark: "orange-400 (5.83:1)", cls: "sw-cat-4" },
				{ label: "Inventory", light: "green-500 (3.28:1)", dark: "green-400 (6.46:1)", cls: "sw-cat-5" },
			],
		},
		dash: {
			title: "Store overview",
			subtitle: "Revenue, orders and work across your squad.",
			demo: "Demo data",
			online: "4 of 5 squads online",
			vsLastWeek: "vs last week",
			thisWeek: "This week",
			previousWeek: "Previous week",
			revenueTitle: "Revenue, last 14 days",
			revenueSub: "Daily revenue",
			workTitle: "Work by squad",
			workSub: "Tasks completed this week",
			squads: ["Orders", "Support", "Marketing", "Finance", "Inventory"],
			monthShort: "Oct",
			stats: [
				{
					label: "Revenue",
					value: "$8,420",
					delta: "+12%",
					deltaTone: "positive",
					foot: "vs last week",
					series: [980, 1040, 1020, 1110, 1180, 1330, 1440],
				},
				{
					label: "Orders",
					value: "186",
					delta: "+8%",
					deltaTone: "positive",
					foot: "vs last week",
					series: [20, 23, 22, 26, 29, 31, 35],
				},
				{
					label: "Average order",
					value: "$45.27",
					delta: "+4%",
					deltaTone: "positive",
					foot: "vs last week",
					series: [41, 43, 42, 44, 44.5, 45, 45.3],
				},
				{
					label: "Profit margin",
					value: "31%",
					delta: "-1 pt",
					deltaTone: "negative",
					foot: "vs last week",
					series: [33, 32.8, 32.5, 32, 31.8, 31.4, 31],
				},
				{
					label: "Tasks done by squads",
					value: "186",
					delta: null,
					deltaTone: null,
					foot: "Across your squads",
					series: [18, 22, 24, 27, 29, 32, 34],
				},
				{
					label: "Hours saved",
					value: "34",
					unit: "hr",
					delta: null,
					deltaTone: null,
					foot: "Estimated this week",
					series: [3.2, 4.1, 4.5, 5.0, 5.4, 5.8, 6.0],
				},
			],
		},
	},
	ar: {
		pageTitle: "خيارات ألوان رسوم لوحة المعلومات",
		pageLead:
			"خياران لإضافة لون هادئ ومتباين إلى لوحة معلومات المتجر باستخدام الرموز الموجودة في design/tokens.json فقط. يعالج الخياران تساوي ارتفاع بطاقات الإحصاء، واقتطاع العمود ٢٧، وغياب وسيلة الإيضاح، وتلميحات القيم عند التمرير.",
		replay: "إعادة العرض",
		reducedMotion: "تقليل الحركة",
		motionNote:
			"حركة D36: تنمو الأعمدة من خط الأساس مرة واحدة عند دخولها العرض باستخدام --ts-duration-enter و--ts-ease-enter و--ts-stagger، وتتحوّل إلى تلاشٍ عند تفعيل تقليل الحركة.",
		optionA: {
			badge: "الخيار أ",
			title: "لون تمييز واحد (البنفسجي / الاكتشاف)",
			summary:
				"لون بيانات هادئ واحد للخطوط المصغّرة وأعمدة الإيرادات وعمل الفريق. يتجنّب البنفسجي التداخل مع الأزرق (الروابط وإطار التركيز وقيد العمل) والأخضر (الارتفاع) والأحمر (الانخفاض).",
			tokens: [
				{
					label: "الأساسي",
					light: "--ts-purple-500 (5.39:1)",
					dark: "--ts-purple-300 (5.66:1)",
					cls: "sw-a-primary",
				},
				{
					label: "الأسبوع السابق",
					light: "--ts-purple-100 + إطار purple-400 (4.37:1)",
					dark: "--ts-purple-a100 + إطار purple-400 (3.80:1)",
					cls: "sw-a-prev",
				},
			],
		},
		optionB: {
			badge: "الخيار ب",
			title: "لوحة فئوية (عمل الفريق)",
			summary:
				"يبقي البنفسجي للإيرادات والخطوط المصغّرة، ويخصّص لوحة مرتّبة من ٥ ألوان لعمل الفريق (دون الأحمر). يحقّق كل لون تباينًا لا يقل عن ٣:١ في المظهرين الفاتح والداكن.",
			tokens: [
				{ label: "الطلبات", light: "blue-500 (5.26:1)", dark: "blue-400 (4.71:1)", cls: "sw-cat-1" },
				{ label: "الدعم", light: "purple-500 (5.39:1)", dark: "purple-300 (5.66:1)", cls: "sw-cat-2" },
				{ label: "التسويق", light: "pink-500 (3.65:1)", dark: "pink-400 (6.29:1)", cls: "sw-cat-3" },
				{ label: "المالية", light: "orange-500 (3.70:1)", dark: "orange-400 (5.83:1)", cls: "sw-cat-4" },
				{ label: "المخزون", light: "green-500 (3.28:1)", dark: "green-400 (6.46:1)", cls: "sw-cat-5" },
			],
		},
		dash: {
			title: "نظرة عامة على المتجر",
			subtitle: "الإيرادات والطلبات وأعمال فريقك.",
			demo: "بيانات تجريبية",
			online: "٤ من ٥ فرق متصلة",
			vsLastWeek: "مقارنة بالأسبوع الماضي",
			thisWeek: "هذا الأسبوع",
			previousWeek: "الأسبوع السابق",
			revenueTitle: "الإيرادات في آخر أسبوعين",
			revenueSub: "الإيرادات اليومية",
			workTitle: "عمل الفريق",
			workSub: "المهام المنجزة هذا الأسبوع",
			squads: ["الطلبات", "الدعم", "التسويق", "المالية", "المخزون"],
			monthShort: "أكتوبر",
			stats: [
				{
					label: "الإيرادات",
					value: "‏٨٬٤٢٠\u00a0US$",
					delta: "+١٢٪",
					deltaTone: "positive",
					foot: "مقارنة بالأسبوع الماضي",
					series: [980, 1040, 1020, 1110, 1180, 1330, 1440],
				},
				{
					label: "الطلبات",
					value: "١٨٦",
					delta: "+٨٪",
					deltaTone: "positive",
					foot: "مقارنة بالأسبوع الماضي",
					series: [20, 23, 22, 26, 29, 31, 35],
				},
				{
					label: "متوسط الطلب",
					value: "‏٤٥٫٢٧\u00a0US$",
					delta: "+٤٪",
					deltaTone: "positive",
					foot: "مقارنة بالأسبوع الماضي",
					series: [41, 43, 42, 44, 44.5, 45, 45.3],
				},
				{
					label: "هامش الربح",
					value: "٣١٪",
					delta: "-١ نقطة",
					deltaTone: "negative",
					foot: "مقارنة بالأسبوع الماضي",
					series: [33, 32.8, 32.5, 32, 31.8, 31.4, 31],
				},
				{
					label: "المهام المنجزة بواسطة الفرق",
					value: "١٨٦",
					delta: null,
					deltaTone: null,
					foot: "على مستوى الفرق",
					series: [18, 22, 24, 27, 29, 32, 34],
				},
				{
					label: "الساعات الموفرة",
					value: "٣٤",
					unit: "ساعة",
					delta: null,
					deltaTone: null,
					foot: "تقديري هذا الأسبوع",
					series: [3.2, 4.1, 4.5, 5.0, 5.4, 5.8, 6.0],
				},
			],
		},
	},
};

function formatCurrency(value, locale) {
	return new Intl.NumberFormat(locale === "ar" ? "ar-EG-u-nu-arab" : "en-US", {
		style: "currency",
		currency: "USD",
		maximumFractionDigits: 0,
	}).format(value);
}

function sparklineSvg(series, label) {
	const width = 96;
	const height = 28;
	const min = Math.min(...series);
	const max = Math.max(...series);
	const range = max - min || 1;
	const points = series.map((value, index) => {
		const x = (index / (series.length - 1)) * width;
		const y = height - 3 - ((value - min) / range) * (height - 6);
		return [Number(x.toFixed(2)), Number(y.toFixed(2))];
	});
	const pointString = points.map(([x, y]) => `${x},${y}`).join(" ");
	const last = points.at(-1);
	return `<svg class="ts-stat-tile__sparkline dc-sparkline" viewBox="0 0 ${width} ${height}" role="img" aria-label="${label}">
	<g class="ts-motion-reveal ts-motion-reveal--inline ts-stat-tile__sparkline-plot">
		<polygon points="0,${height} ${pointString} ${width},${height}" />
		<polyline points="${pointString}" />
		<circle cx="${last[0]}" cy="${last[1]}" r="2.5" />
	</g>
</svg>`;
}

function statTileHtml(stat) {
	const deltaMarkup = stat.delta
		? `<span class="ts-stat-tile__delta ts-stat-tile__delta--${stat.deltaTone}">${stat.delta}</span>`
		: "";
	return `<article data-slot="stat-tile" class="ts-stat-tile dc-stat-tile">
	<div class="ts-stat-tile__label-row dc-stat-tile__label-row">
		<span class="ts-stat-tile__label">${stat.label}</span>
	</div>
	<div class="ts-stat-tile__main dc-stat-tile__main">
		<div class="ts-stat-tile__measure">
			<span class="ts-stat-tile__value">${stat.value}</span>
			${stat.unit ? `<span class="ts-stat-tile__unit">${stat.unit}</span>` : ""}
		</div>
		${sparklineSvg(stat.series, stat.label)}
	</div>
	<div class="ts-stat-tile__footer dc-stat-tile__footer">
		${deltaMarkup}<span class="ts-stat-tile__foot">${stat.foot}</span>
	</div>
</article>`;
}

function revenueChartHtml(locale) {
	const d = COPY[locale].dash;
	const max = 1600;
	const gridTicks = [max, max / 2, 0];
	const columns = REVENUES.map((value, index) => {
		const dayNum = 14 + index;
		const dayLabel = fmt.num(dayNum, locale);
		const isCurrent = index >= 7;
		const periodLabel = isCurrent ? d.thisWeek : d.previousWeek;
		const pct = ((value / max) * 100).toFixed(2);
		const formattedVal = formatCurrency(value, locale);
		const dateLabel = locale === "ar" ? `${dayLabel} ${d.monthShort}` : `${d.monthShort} ${dayLabel}`;
		const barClass = isCurrent ? "dc-bar--current" : "dc-bar--previous";
		const tooltipAlign = index <= 2 ? " is-tip-start" : index >= 11 ? " is-tip-end" : "";
		return `<button type="button" class="dc-col${tooltipAlign}" aria-label="${dateLabel}: ${formattedVal} (${periodLabel})">
			<span class="dc-bar ts-motion-reveal ${barClass}" style="block-size:${pct}%;--motion-order:${index}" aria-hidden="true"></span>
			<span class="dc-tooltip" role="tooltip">
				<strong>${dateLabel}</strong>
				<span>${formattedVal} · ${periodLabel}</span>
			</span>
		</button>`;
	}).join("");

	const xTicks = REVENUES.map((_, index) => {
		const dayLabel = fmt.num(14 + index, locale);
		return `<span class="dc-tick${index >= 7 ? " is-current" : ""}">${dayLabel}</span>`;
	}).join("");

	return `<div class="ts-bar-chart dc-chart" data-slot="bar-chart">
	<div class="dc-chart__plot-wrap">
		<div class="dc-chart__plot">
			${gridTicks
				.map(
					(tick, rowIndex) =>
						`<div class="dc-chart__gridline" style="grid-row:${rowIndex + 1}"><span>${formatCurrency(tick, locale)}</span></div>`,
				)
				.join("")}
			<div class="dc-chart__columns">
				${columns}
			</div>
		</div>
		<div class="dc-chart__ticks" aria-hidden="true">
			${xTicks}
		</div>
	</div>
	<ul class="ts-bar-chart__legend dc-chart__legend">
		<li><span class="ts-bar-chart__swatch dc-swatch--previous"></span><span>${d.previousWeek}</span></li>
		<li><span class="ts-bar-chart__swatch dc-swatch--current"></span><span>${d.thisWeek}</span></li>
	</ul>
</div>`;
}

function workBySquadHtml(locale, variant) {
	const d = COPY[locale].dash;
	const max = Math.max(...SQUAD_VALUES);
	const rows = SQUAD_VALUES.map((value, index) => {
		const name = d.squads[index];
		const display = fmt.num(value, locale);
		const pct = ((value / max) * 100).toFixed(2);
		const fillClass = variant === "categorical" ? `dc-fill--cat-${index + 1}` : "dc-fill--accent";
		const dotMarkup =
			variant === "categorical"
				? `<span class="dc-row-dot dc-fill--cat-${index + 1}" aria-hidden="true"></span>`
				: "";
		return `<li class="ts-bars__row dc-bars__row">
			<div class="ts-bars__labels">
				<span class="dc-bars__name">${dotMarkup}<span>${name}</span></span>
				<span class="dc-bars__val">${display}</span>
			</div>
			<div class="ts-bars__track dc-bars__track" title="${name}: ${display}">
				<span class="ts-bars__fill ts-motion-reveal ts-motion-reveal--inline ${fillClass}" style="inline-size:${pct}%;--motion-order:${index}"></span>
			</div>
		</li>`;
	}).join("");
	return `<div class="ts-bars ts-bars--ranked" data-slot="bars">
	<ol class="ts-bars__list">${rows}</ol>
</div>`;
}

function optionColumn(locale, theme, variant) {
	const c = COPY[locale];
	const meta = variant === "categorical" ? c.optionB : c.optionA;
	const d = c.dash;
	const swatches = meta.tokens
		.map(
			(t) => `<li class="dc-token-chip">
			<span class="dc-token-chip__dot ${t.cls}" aria-hidden="true"></span>
			<span class="dc-token-chip__name">${t.label}</span>
			<code dir="ltr">${theme === "dark" ? t.dark : t.light}</code>
		</li>`,
		)
		.join("");

	return `<section class="dc-option" aria-labelledby="opt-${variant}">
	<header class="dc-option__head">
		<div class="dc-option__title-row">
			<span data-slot="badge" class="ts-badge dc-badge--discovery">${meta.badge}</span>
			<h2 id="opt-${variant}">${meta.title}</h2>
		</div>
		<p>${meta.summary}</p>
		<ul class="dc-token-strip">${swatches}</ul>
	</header>

	<div class="dc-surface">
		<div class="dc-dash-head">
			<div>
				<h3>${d.title}</h3>
				<p>${d.subtitle}</p>
			</div>
			<div class="dc-dash-head__meta">
				<span data-slot="badge" class="ts-badge ts-badge--default">${d.demo}</span>
				<span data-slot="badge" class="ts-badge ts-badge--success">${d.online}</span>
			</div>
		</div>

		<div class="dc-stat-grid">
			${d.stats.map((s) => statTileHtml(s)).join("")}
		</div>

		<div class="dc-charts-grid">
			<section data-slot="card" class="ts-card dc-card">
				<header class="ts-card__header" data-slot="card-header">
					<div class="ts-card__heading">
						<div class="ts-card__title-row"><h4 class="ts-card__title">${d.revenueTitle}</h4></div>
						<p class="ts-card__subtitle">${d.revenueSub}</p>
					</div>
				</header>
				<div class="ts-card__body" data-slot="card-body">
					${revenueChartHtml(locale)}
				</div>
			</section>

			<section data-slot="card" class="ts-card dc-card">
				<header class="ts-card__header" data-slot="card-header">
					<div class="ts-card__heading">
						<div class="ts-card__title-row"><h4 class="ts-card__title">${d.workTitle}</h4></div>
						<p class="ts-card__subtitle">${d.workSub}</p>
					</div>
				</header>
				<div class="ts-card__body" data-slot="card-body">
					${workBySquadHtml(locale, variant)}
				</div>
			</section>
		</div>
	</div>
</section>`;
}

function body(locale, theme) {
	const c = COPY[locale];
	return `${siteHeader({ locale, theme, active: "templates" })}
<main class="site-wrap dc-page">
	<header class="dc-hero">
		<div class="dc-hero__copy">
			<h1>${c.pageTitle}</h1>
			<p>${c.pageLead}</p>
		</div>
		<div class="dc-hero__actions">
			<button type="button" data-slot="button" class="ts-button ts-button--soft ts-button--sm ts-motion-press" id="dc-replay">
				<span class="ic">${icons.replay}</span>
				<span>${c.replay}</span>
			</button>
			<label class="ts-switch-field dc-motion-toggle">
				<input type="checkbox" class="ts-visually-hidden" id="dc-reduced" />
				<span data-slot="switch" class="ts-switch" id="dc-reduced-track"><span data-slot="switch-thumb" class="ts-switch__thumb"></span></span>
				<span>${c.reducedMotion}</span>
			</label>
		</div>
	</header>

	<div class="dc-compare">
		${optionColumn(locale, theme, "accent")}
		${optionColumn(locale, theme, "categorical")}
	</div>

	<p class="dc-motion-note">${c.motionNote}</p>
</main>
${siteFooter({ locale })}
<script>
(() => {
	const replayBtn = document.getElementById("dc-replay");
	const reducedInput = document.getElementById("dc-reduced");
	const reducedTrack = document.getElementById("dc-reduced-track");
	const thumb = reducedTrack?.querySelector(".ts-switch__thumb");
	const charts = document.querySelectorAll('.dc-sparkline, .dc-chart, [data-slot="bars"]');
	const observer = new IntersectionObserver((entries) => {
		for (const entry of entries) {
			if (!entry.isIntersecting) continue;
			for (const el of entry.target.querySelectorAll(".ts-motion-reveal")) {
				el.removeAttribute("data-ts-pending");
				el.setAttribute("data-ts-play", "");
			}
			observer.unobserve(entry.target);
		}
	});
	function replay() {
		observer.disconnect();
		for (const chart of charts) {
			for (const el of chart.querySelectorAll(".ts-motion-reveal")) {
				el.removeAttribute("data-ts-play");
				el.setAttribute("data-ts-pending", "");
			}
		}
		void document.body.offsetWidth;
		for (const chart of charts) observer.observe(chart);
	}
	replay();
	replayBtn?.addEventListener("click", replay);
	reducedInput?.addEventListener("change", () => {
		const on = reducedInput.checked;
		document.documentElement.toggleAttribute("data-ts-motion-reduced", on);
		reducedTrack?.toggleAttribute("data-checked", on);
		thumb?.toggleAttribute("data-checked", on);
		replay();
	});
})();
</script>`;
}

const css = `${sharedSiteCss()}
:root {
	--site-max-wide: 94rem;
	/* Option A: single accent (purple / discovery) */
	--dc-accent: var(--ts-purple-500);
	--dc-accent-hover: var(--ts-purple-600);
	--dc-accent-prev-fill: var(--ts-purple-100);
	--dc-accent-prev-ring: var(--ts-purple-400);
	--dc-spark-fill: var(--ts-purple-a25);
	/* Option B: ordered 5-hue categorical palette (>= 3:1 vs --ts-panel in light) */
	--dc-cat-1: var(--ts-blue-500);
	--dc-cat-2: var(--ts-purple-500);
	--dc-cat-3: var(--ts-pink-500);
	--dc-cat-4: var(--ts-orange-500);
	--dc-cat-5: var(--ts-green-500);
}

[data-theme="dark"] {
	/* Dark theme tokens (>= 3:1 vs --ts-panel #1c1c1c) */
	--dc-accent: var(--ts-purple-300);
	--dc-accent-hover: var(--ts-purple-200);
	--dc-accent-prev-fill: var(--ts-purple-a100);
	--dc-accent-prev-ring: var(--ts-purple-400);
	--dc-spark-fill: var(--ts-purple-a50);
	--dc-cat-1: var(--ts-blue-400);
	--dc-cat-2: var(--ts-purple-300);
	--dc-cat-3: var(--ts-pink-400);
	--dc-cat-4: var(--ts-orange-400);
	--dc-cat-5: var(--ts-green-400);
}

.dc-page {
	padding-block: var(--ts-space-8) var(--ts-space-12);
	display: grid;
	gap: var(--ts-space-6);
}

.dc-hero {
	display: flex;
	flex-wrap: wrap;
	align-items: flex-end;
	justify-content: space-between;
	gap: var(--ts-space-4) var(--ts-space-6);
}
.dc-hero__copy {
	display: grid;
	gap: var(--ts-space-2);
}
.dc-hero h1 {
	margin: 0;
	color: var(--ts-text-emphasis);
	font-size: var(--ts-heading-2xl-font-size);
	line-height: var(--ts-heading-2xl-line-height);
	font-weight: var(--ts-heading-2xl-font-weight);
	letter-spacing: var(--ts-heading-2xl-letter-spacing);
}
.dc-hero p {
	margin: 0;
	max-inline-size: 68ch;
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-sm-font-size);
	line-height: var(--ts-text-sm-line-height);
}
.dc-hero__actions {
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	gap: var(--ts-space-3);
}
.dc-motion-toggle {
	display: inline-flex;
	align-items: center;
	gap: var(--ts-space-2);
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-xs-font-size);
	cursor: pointer;
	user-select: none;
}

/* Side-by-side comparison grid */
.dc-compare {
	display: grid;
	grid-template-columns: repeat(2, minmax(0, 1fr));
	gap: var(--ts-space-6);
	align-items: start;
}

.dc-option {
	min-inline-size: 0;
	display: grid;
	gap: var(--ts-space-3);
}
.dc-option__head {
	display: grid;
	gap: var(--ts-space-2);
}
.dc-option__title-row {
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	gap: var(--ts-space-2);
}
.dc-option__head h2 {
	margin: 0;
	color: var(--ts-text-emphasis);
	font-size: var(--ts-heading-xs-font-size);
	line-height: var(--ts-heading-xs-line-height);
	font-weight: 600;
}
.dc-option__head p {
	margin: 0;
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-xs-font-size);
	line-height: var(--ts-text-xs-line-height);
}

.dc-token-strip {
	display: flex;
	flex-wrap: wrap;
	gap: var(--ts-space-1-5);
	margin: 0;
	padding: 0;
	list-style: none;
}
.dc-token-chip {
	display: inline-flex;
	align-items: center;
	gap: var(--ts-space-1-5);
	padding-block: var(--ts-space-0-5);
	padding-inline: var(--ts-space-2);
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-full);
	background: var(--ts-surface);
	font-size: var(--ts-text-2xs-font-size);
	color: var(--ts-text-secondary);
}
.dc-token-chip__dot {
	inline-size: var(--ts-space-2);
	block-size: var(--ts-space-2);
	border-radius: var(--ts-radius-full);
	flex: none;
}
.dc-token-chip__name {
	color: var(--ts-text-emphasis);
	font-weight: 500;
}
.dc-token-chip code {
	font-family: var(--ts-font-mono);
	font-size: var(--ts-text-2xs-font-size);
	color: var(--ts-text-secondary);
}

.dc-badge--discovery {
	background: var(--ts-discovery-surface);
	color: var(--ts-discovery-surface-text);
}

.sw-a-primary { background: var(--dc-accent); }
.sw-a-prev { background: var(--dc-accent-prev-fill); box-shadow: inset 0 0 0 1px var(--dc-accent-prev-ring); }
.sw-cat-1 { background: var(--dc-cat-1); }
.sw-cat-2 { background: var(--dc-cat-2); }
.sw-cat-3 { background: var(--dc-cat-3); }
.sw-cat-4 { background: var(--dc-cat-4); }
.sw-cat-5 { background: var(--dc-cat-5); }

/* Dashboard top section panel */
.dc-surface {
	min-inline-size: 0;
	display: grid;
	gap: var(--ts-space-4);
	padding: var(--ts-space-5);
	border: 1px solid var(--ts-panel-border);
	border-radius: var(--ts-radius-2xl);
	background: var(--ts-panel);
}

.dc-dash-head {
	display: flex;
	flex-wrap: wrap;
	align-items: flex-start;
	justify-content: space-between;
	gap: var(--ts-space-2) var(--ts-space-3);
}
.dc-dash-head h3 {
	margin: 0;
	color: var(--ts-text-emphasis);
	font-size: var(--ts-heading-md-font-size);
	line-height: var(--ts-heading-md-line-height);
	font-weight: 600;
}
.dc-dash-head p {
	margin: var(--ts-space-0-5) 0 0;
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-xs-font-size);
}
.dc-dash-head__meta {
	display: flex;
	flex-wrap: wrap;
	gap: var(--ts-space-1-5);
}

/* Equal-height stat tiles (3x2 inside each side-by-side column) */
.dc-stat-grid {
	display: grid;
	grid-template-columns: repeat(3, minmax(0, 1fr));
	gap: var(--ts-space-3);
	align-items: stretch;
}
.dc-stat-tile {
	display: grid;
	grid-template-rows: minmax(calc(2 * var(--ts-text-xs-line-height)), auto) 1fr auto;
	align-content: stretch;
	gap: var(--ts-space-2);
	padding: var(--ts-space-3);
	background: var(--ts-surface);
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-xl);
}
.dc-stat-tile__label-row {
	align-items: flex-start;
	font-size: var(--ts-text-xs-font-size);
	line-height: var(--ts-text-xs-line-height);
}
.dc-stat-tile__label-row .ts-stat-tile__label {
	display: -webkit-box;
	-webkit-box-orient: vertical;
	-webkit-line-clamp: 2;
	overflow: hidden;
}
.dc-stat-tile__main {
	display: flex;
	flex-wrap: nowrap;
	align-items: flex-end;
	justify-content: space-between;
	gap: var(--ts-space-2);
}
.dc-stat-tile .ts-stat-tile__value {
	font-size: clamp(1.125rem, 15cqi, var(--ts-heading-lg-font-size));
	line-height: 1.15;
}
.dc-stat-tile .ts-stat-tile__unit {
	font-size: var(--ts-text-xs-font-size);
}
.dc-sparkline {
	flex: 0 1 4.25rem;
	inline-size: 4.25rem;
	block-size: 1.5rem;
	color: var(--dc-accent);
}
.dc-sparkline polygon {
	fill: var(--dc-spark-fill);
}
.dc-stat-tile__footer {
	display: flex;
	flex-wrap: nowrap;
	align-items: baseline;
	gap: var(--ts-space-1-5);
	font-size: var(--ts-text-xs-font-size);
	line-height: var(--ts-text-xs-line-height);
	min-inline-size: 0;
}
.dc-stat-tile__footer .ts-stat-tile__delta {
	flex: none;
	white-space: nowrap;
}
.dc-stat-tile__footer .ts-stat-tile__foot {
	min-inline-size: 0;
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
}

/* 3:2 chart row */
.dc-charts-grid {
	display: grid;
	grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);
	gap: var(--ts-space-3);
	align-items: stretch;
}
.dc-card {
	display: flex;
	flex-direction: column;
	background: var(--ts-surface);
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-xl);
}
.dc-card .ts-card__header {
	padding: var(--ts-space-4) var(--ts-space-4) 0;
}
.dc-card .ts-card__body {
	flex: 1;
	display: flex;
	flex-direction: column;
	justify-content: space-between;
	padding: var(--ts-space-3) var(--ts-space-4) var(--ts-space-4);
}

/* Fixed 14-day Revenue BarChart: zero clipping, all 14 day labels aligned, hover/focus tooltips */
.dc-chart {
	display: grid;
	gap: var(--ts-space-3);
}
.dc-chart__plot-wrap {
	display: grid;
	grid-template-columns: max-content minmax(0, 1fr);
	row-gap: var(--ts-space-1-5);
}
.dc-chart__plot {
	display: grid;
	grid-column: 1 / -1;
	grid-template-columns: subgrid;
	grid-template-rows: 1fr 1fr 0;
	block-size: 11.5rem;
	padding-block-start: var(--ts-space-3);
}
.dc-chart__gridline {
	display: grid;
	grid-column: 1 / 3;
	grid-template-columns: subgrid;
	block-size: 0;
}
.dc-chart__gridline::after {
	content: "";
	grid-column: 2;
	grid-row: 1;
	border-block-start: 1px solid var(--ts-border-subtle);
}
.dc-chart__gridline > span {
	grid-column: 1;
	grid-row: 1;
	justify-self: end;
	margin-inline-end: var(--ts-space-2);
	transform: translateY(-50%);
	color: var(--ts-text-tertiary);
	font-size: var(--ts-text-2xs-font-size);
	font-variant-numeric: tabular-nums;
	white-space: nowrap;
}
.dc-chart__columns {
	grid-column: 2;
	grid-row: 1 / 4;
	min-inline-size: 0;
	display: grid;
	grid-template-columns: repeat(14, minmax(0, 1fr));
	gap: var(--ts-space-1);
	align-items: stretch;
	padding-inline: var(--ts-space-0-5);
	border-block-end: 1px solid var(--ts-border-strong);
}
.dc-col {
	position: relative;
	display: flex;
	align-items: flex-end;
	justify-content: center;
	min-inline-size: 0;
	padding: 0;
	border: 0;
	background: transparent;
	cursor: pointer;
}
.dc-col:focus-visible {
	outline: 2px solid var(--ts-ring);
	outline-offset: 2px;
	border-radius: var(--ts-radius-xs);
}
.dc-bar {
	display: block;
	inline-size: 100%;
	max-inline-size: 1.25rem;
	border-radius: var(--ts-radius-sm) var(--ts-radius-sm) 0 0;
	transition: background-color var(--ts-duration-basic) var(--ts-ease-basic), opacity var(--ts-duration-basic) var(--ts-ease-basic);
}
.dc-bar--previous {
	background: var(--dc-accent-prev-fill);
	box-shadow: inset 0 0 0 1px var(--dc-accent-prev-ring);
}
.dc-bar--current {
	background: var(--dc-accent);
}
.dc-col:hover .dc-bar--current,
.dc-col:focus-visible .dc-bar--current {
	background: var(--dc-accent-hover);
}
.dc-col:hover .dc-bar--previous,
.dc-col:focus-visible .dc-bar--previous {
	background: var(--dc-accent-prev-ring);
}

/* Hover / focus tooltip */
.dc-tooltip {
	position: absolute;
	inset-block-end: calc(100% + var(--ts-space-1-5));
	inset-inline-start: 50%;
	transform: translateX(-50%);
	z-index: 10;
	display: grid;
	gap: var(--ts-space-0-5);
	padding: var(--ts-space-1-5) var(--ts-space-2-5);
	border-radius: var(--ts-radius-md);
	background: var(--ts-tooltip-compact-bg);
	color: var(--ts-gray-0);
	font-size: var(--ts-text-2xs-font-size);
	line-height: 1.3;
	white-space: nowrap;
	pointer-events: none;
	opacity: 0;
	transition: opacity var(--ts-duration-basic) var(--ts-ease-basic);
	box-shadow: var(--ts-shadow-overlay);
}
[dir="rtl"] .dc-tooltip {
	transform: translateX(50%);
}
.dc-col.is-tip-start .dc-tooltip {
	inset-inline-start: 0;
	transform: none;
}
.dc-col.is-tip-end .dc-tooltip {
	inset-inline-start: auto;
	inset-inline-end: 0;
	transform: none;
}
[data-theme="dark"] .dc-tooltip {
	color: var(--ts-gray-1000);
}
.dc-tooltip strong {
	font-weight: 600;
}
.dc-col:hover .dc-tooltip,
.dc-col:focus-visible .dc-tooltip {
	opacity: 1;
}

.dc-chart__ticks {
	grid-column: 2;
	min-inline-size: 0;
	display: grid;
	grid-template-columns: repeat(14, minmax(0, 1fr));
	gap: var(--ts-space-1);
	padding-inline: var(--ts-space-0-5);
}
.dc-tick {
	text-align: center;
	color: var(--ts-text-tertiary);
	font-size: var(--ts-text-2xs-font-size);
	font-variant-numeric: tabular-nums;
	white-space: nowrap;
}
.dc-tick.is-current {
	color: var(--ts-text-secondary);
	font-weight: 500;
}

.dc-chart__legend {
	margin: 0;
	font-size: var(--ts-text-xs-font-size);
	color: var(--ts-text-secondary);
}
.dc-swatch--previous {
	background: var(--dc-accent-prev-fill);
	box-shadow: inset 0 0 0 1px var(--dc-accent-prev-ring);
}
.dc-swatch--current {
	background: var(--dc-accent);
}

/* Work by squad horizontal bars */
.dc-bars__row {
	gap: var(--ts-space-1-5);
}
.dc-bars__name {
	display: inline-flex;
	align-items: center;
	gap: var(--ts-space-1-5);
	color: var(--ts-text);
	font-size: var(--ts-text-xs-font-size);
}
.dc-bars__val {
	font-size: var(--ts-text-xs-font-size);
	font-weight: 500;
	color: var(--ts-text-emphasis);
	font-variant-numeric: tabular-nums;
}
.dc-row-dot {
	inline-size: var(--ts-space-2);
	block-size: var(--ts-space-2);
	border-radius: var(--ts-radius-full);
	flex: none;
}
.dc-bars__track {
	block-size: var(--ts-space-2);
	background: var(--ts-alpha-08);
}
.dc-fill--accent { background: var(--dc-accent); }
.dc-fill--cat-1 { background: var(--dc-cat-1); }
.dc-fill--cat-2 { background: var(--dc-cat-2); }
.dc-fill--cat-3 { background: var(--dc-cat-3); }
.dc-fill--cat-4 { background: var(--dc-cat-4); }
.dc-fill--cat-5 { background: var(--dc-cat-5); }

.dc-motion-note {
	margin: 0;
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-xs-font-size);
	line-height: var(--ts-text-xs-line-height);
}

@media (max-width: 78rem) {
	.dc-compare {
		grid-template-columns: minmax(0, 1fr);
	}
}
@media (max-width: 48rem) {
	.dc-stat-grid {
		grid-template-columns: repeat(2, minmax(0, 1fr));
	}
	.dc-charts-grid {
		grid-template-columns: minmax(0, 1fr);
	}
}
@media (max-width: 26rem) {
	.dc-stat-grid {
		grid-template-columns: minmax(0, 1fr);
	}
	.dc-surface {
		padding: var(--ts-space-4);
	}
}
`;

const OUTPUTS = [
	{
		file: "dashboard-colour-en-light.html",
		locale: "en",
		theme: "light",
		title: "Dashboard chart colour options (EN light)",
	},
	{
		file: "dashboard-colour-en-dark.html",
		locale: "en",
		theme: "dark",
		title: "Dashboard chart colour options (EN dark)",
	},
	{
		file: "dashboard-colour-ar-light.html",
		locale: "ar",
		theme: "light",
		title: "خيارات ألوان رسوم لوحة المعلومات (AR light)",
	},
];

for (const out of OUTPUTS) {
	writeFileSync(
		`${DIR}${out.file}`,
		page({ title: out.title, locale: out.locale, theme: out.theme, css, body: body(out.locale, out.theme) }),
	);
}
console.log(`Wrote ${OUTPUTS.length} dashboard-colour comps.`);
