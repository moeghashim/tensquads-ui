// Shared kit for onboarding-demo static HTML comps.
// Inlines IBM Plex Sans, IBM Plex Sans Arabic, JetBrains Mono, generated tokens,
// real library CSS, ICON_PATHS from icons.ts, and v2 squadmate portraits (D56).

import { readFileSync } from "node:fs";

export const ROOT =
	process.env.TS_ROOT ??
	new URL("../../../../../", import.meta.url).pathname.replace(/\/$/, "");

export const read = (p) => readFileSync(`${ROOT}/${p}`, "utf8");
export const b64 = (p) => readFileSync(`${ROOT}/${p}`).toString("base64");

// Load real ICON_PATHS from packages/ui/src/icons/icons.ts
const iconSource = read("packages/ui/src/icons/icons.ts");
export const ICON_PATHS = Object.fromEntries(
	[...iconSource.matchAll(/\t([a-z]+):\s*\n?\s*"([^"]+)"/g)].map(
		([, name, d]) => [name, d],
	),
);

export function icon(name, { size = 14, mirror = false, cls = "" } = {}) {
	const d = ICON_PATHS[name];
	if (!d) {
		throw new Error(`Unknown icon not in icons.ts: ${name}`);
	}
	return `<svg class="ob-ic${mirror ? " ob-ic--mirror" : ""}${cls ? ` ${cls}` : ""}" width="${size}" height="${size}" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
}

// V2 squadmate portraits (D56) inlined as data URIs so comps are self-contained
const PORTRAIT_SLUGS = [
	"petra",
	"machu",
	"angkor",
	"alexandria",
	"pisa",
	"rio",
	"kyoto",
	"zurich",
];

export const PORTRAITS = Object.fromEntries(
	PORTRAIT_SLUGS.map((slug) => [
		slug,
		`data:image/webp;base64,${b64(`design/mascots/portraits/web/${slug}-320.webp`)}`,
	]),
);

export const SQUADMATE_META = {
	petra: { en: "Petra", ar: "بترا", roleEn: "Lead", roleAr: "القائدة" },
	machu: {
		en: "Machu",
		ar: "ماتشو",
		roleEn: "Market researcher",
		roleAr: "باحث السوق",
	},
	angkor: {
		en: "Angkor",
		ar: "أنغكور",
		roleEn: "Website builder",
		roleAr: "باني الموقع",
	},
	alexandria: {
		en: "Alexandria",
		ar: "الإسكندرية",
		roleEn: "Catalog",
		roleAr: "القائمة والمنتجات",
	},
	pisa: { en: "Pisa", ar: "بيزا", roleEn: "Orders", roleAr: "الطلبات" },
	rio: { en: "Rio", ar: "ريو", roleEn: "Marketing", roleAr: "التسويق" },
	kyoto: { en: "Kyoto", ar: "كيوتو", roleEn: "Support", roleAr: "الدعم" },
	zurich: { en: "Zurich", ar: "زيورخ", roleEn: "Finance", roleAr: "المالية" },
};

export const STATE_LABELS = {
	en: {
		waiting: "Waiting",
		planning: "Planning",
		running: "Running",
		checking: "Checking",
		done: "Done",
		idle: "Idle",
	},
	ar: {
		waiting: "بانتظارك",
		planning: "تخطيط",
		running: "قيد العمل",
		checking: "قيد التحقق",
		done: "تم",
		idle: "في استراحة",
	},
};

export function portrait(
	slug,
	{
		size = 40,
		crop = size < 64,
		state = null,
		animated = false,
		locale = "en",
		cls = "",
	} = {},
) {
	const meta = SQUADMATE_META[slug] ?? { en: slug, ar: slug };
	const name = locale === "ar" ? meta.ar : meta.en;
	const stateText = state ? STATE_LABELS[locale][state] : "";
	const alt = stateText
		? `${name}${locale === "ar" ? "،" : ","} ${stateText}`
		: name;
	const dot = state
		? `<span class="ob-portrait__state ob-portrait__state--${state}" aria-hidden="true"></span>`
		: "";
	return `<span class="ob-portrait${crop ? " ob-portrait--crop" : ""}${animated ? " ob-portrait--anim" : ""}${cls ? ` ${cls}` : ""}" style="--ob-psize:${size}px"><img src="${PORTRAITS[slug]}" width="${size}" height="${size}" alt="${esc(alt)}" loading="eager">${dot}</span>`;
}

export function esc(str) {
	return String(str)
		.replaceAll("&", "&amp;")
		.replaceAll("<", "&lt;")
		.replaceAll(">", "&gt;")
		.replaceAll('"', "&quot;");
}

// Locale-aware formatters (en-US; ar-EG-u-nu-arab for Arabic-Indic digits)
export const fmt = {
	num(n, locale = "en") {
		return new Intl.NumberFormat(
			locale === "ar" ? "ar-EG-u-nu-arab" : "en-US",
		).format(n);
	},
	dec(n, locale = "en", digits = 1) {
		return new Intl.NumberFormat(
			locale === "ar" ? "ar-EG-u-nu-arab" : "en-US",
			{
				minimumFractionDigits: digits,
				maximumFractionDigits: digits,
			},
		).format(n);
	},
	sar(n, locale = "en") {
		const isInt = Number.isInteger(n);
		return new Intl.NumberFormat(
			locale === "ar" ? "ar-EG-u-nu-arab" : "en-US",
			{
				style: "currency",
				currency: "SAR",
				minimumFractionDigits: isInt ? 0 : 2,
				maximumFractionDigits: isInt ? 0 : 2,
			},
		).format(n);
	},
	pct(n, locale = "en") {
		return new Intl.NumberFormat(
			locale === "ar" ? "ar-EG-u-nu-arab" : "en-US",
			{
				style: "percent",
				maximumFractionDigits: 0,
			},
		).format(n);
	},
};

// Inline fonts + tokens + real library CSS
const fontFace = (family, file, weight) =>
	`@font-face{font-family:"${family}";src:url(data:font/woff2;base64,${b64(file)}) format("woff2");font-weight:${weight};font-display:swap}`;

function libraryCss() {
	const index = read("packages/ui/src/styles/styles.css");
	return [...index.matchAll(/@import "\.\/([^"]+)";/g)]
		.map(([, f]) => read(`packages/ui/src/styles/${f}`))
		.join("\n");
}

let cachedBaseCss = null;
export function baseCss() {
	if (cachedBaseCss) return cachedBaseCss;
	cachedBaseCss = [
		"@layer ui-sdk, tensquads;",
		fontFace(
			"IBM Plex Sans",
			"packages/ui/src/fonts/ibm-plex-sans/IBMPlexSans-Regular.woff2",
			400,
		),
		fontFace(
			"IBM Plex Sans",
			"packages/ui/src/fonts/ibm-plex-sans/IBMPlexSans-Medium.woff2",
			500,
		),
		fontFace(
			"IBM Plex Sans",
			"packages/ui/src/fonts/ibm-plex-sans/IBMPlexSans-SemiBold.woff2",
			600,
		),
		fontFace(
			"IBM Plex Sans Arabic",
			"packages/ui/src/fonts/ibm-plex-sans-arabic/IBMPlexSansArabic-Regular.woff2",
			400,
		),
		fontFace(
			"IBM Plex Sans Arabic",
			"packages/ui/src/fonts/ibm-plex-sans-arabic/IBMPlexSansArabic-Medium.woff2",
			500,
		),
		fontFace(
			"IBM Plex Sans Arabic",
			"packages/ui/src/fonts/ibm-plex-sans-arabic/IBMPlexSansArabic-SemiBold.woff2",
			600,
		),
		fontFace(
			"JetBrains Mono",
			"packages/ui/src/fonts/jetbrains-mono/JetBrainsMono-Regular.woff2",
			400,
		),
		read("packages/ui/src/tokens/tokens.css"),
		libraryCss(),
		`*{box-sizing:border-box}html,body{margin:0;padding:0}body{background:var(--ts-canvas);color:var(--ts-text);font-family:var(--ts-font-sans);font-size:var(--ts-text-sm-font-size);line-height:var(--ts-text-sm-line-height);-webkit-font-smoothing:antialiased}`,
	].join("\n");
	return cachedBaseCss;
}

// Signal brand marks (from design/logo)
export const BRAND_MARK_LIGHT = read("design/logo/logo.svg");
export const BRAND_MARK_DARK = read("design/logo/logo-dark.svg");

export function htmlDoc({
	title,
	locale = "en",
	theme = "light",
	css = "",
	body = "",
	script = "",
	phone = false,
}) {
	const dir = locale === "ar" ? "rtl" : "ltr";
	return `<!doctype html>
<html lang="${locale}" dir="${dir}" data-theme="${theme}"${phone ? ' data-viewport="390"' : ""}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<style>
${baseCss()}
${css}
</style>
</head>
<body${phone ? ' class="ob-phone-body"' : ""}>
${body}
${script ? `<script>\n${script}\n</script>` : ""}
</body>
</html>`;
}
