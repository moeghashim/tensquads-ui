// Portrait squadmate comps generator (PLAN.md D56).
// Run from repo root: node apps/preview/.impeccable/mocks/portrait-avatars/portrait-avatars.mjs
// Writes portrait-crops.json and 6 static HTML comp pages into this folder.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const DIR = dirname(fileURLToPath(import.meta.url));
const R = resolve(DIR, "../../../../..");
mkdirSync(DIR, { recursive: true });

const read = (p) => readFileSync(`${R}/${p}`, "utf8");
const b64 = (p) => readFileSync(`${R}/${p}`).toString("base64");

// ---------------------------------------------------------------------------
// Data: mascots.json, Arabic names/roles/states (D18), icons from icons.ts
// ---------------------------------------------------------------------------

const MASCOTS = JSON.parse(read("design/mascots/mascots.json"));
const PORTRAIT_REL = "../../../../../design/mascots/portraits/web";

const iconSource = read("packages/ui/src/icons/icons.ts");
const ICON_PATHS = Object.fromEntries(
	[...iconSource.matchAll(/\t([a-z]+):\s*\n?\s*"([^"]+)"/g)].map(([, name, d]) => [name, d]),
);

function tsIcon(name, size = 14) {
	const d = ICON_PATHS[name];
	if (!d) throw new Error(`Unknown icon: ${name}`);
	return `<svg class="pa-ic" width="${size}" height="${size}" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
}

const AR_NAMES = {
	petra: "بترا",
	pisa: "بيزا",
	kyoto: "كيوتو",
	rio: "ريو",
	zurich: "زيورخ",
	giza: "الجيزة",
	machu: "ماتشو",
	angkor: "أنغكور",
	delphi: "دلفي",
	sydney: "سيدني",
	greenwich: "غرينتش",
	alexandria: "الإسكندرية",
	venice: "البندقية",
};

const AR_ROLES = {
	Master: "القيادة",
	Orders: "الطلبات",
	Support: "الدعم",
	Marketing: "التسويق",
	Finance: "المالية",
	Inventory: "المخزون",
	"Market researcher": "أبحاث السوق",
	"Website builder": "بناء المواقع",
	Analytics: "التحليلات",
	People: "الموارد البشرية",
	Places: "المواقع والخرائط",
	Catalog: "الكتالوج",
	Channels: "القنوات",
};

// States: idle + AGENT_LOOP_STATES (D18 labels)
const STATES = [
	{
		id: "idle",
		en: "Idle",
		ar: "في استراحة",
		kindEn: "Loop · calm",
		kindAr: "متكرر · هادئ",
		badge: "none",
		duration: "3.6 s",
		easing: "var(--ts-ease-move)",
		portraitKeyframes: "pa-idle: 0%/100% none → 50% translateY(-1.5%) scale(1.02, 0.985)",
		badgeKeyframes: "—",
		whyEn: "Gentle breath; present without pulling focus.",
		whyAr: "تنفّس هادئ؛ حاضر دون تشتيت الانتباه.",
	},
	{
		id: "waiting",
		en: "Waiting",
		ar: "بانتظارك",
		kindEn: "Loop · calm",
		kindAr: "متكرر · هادئ",
		badge: "none",
		duration: "3.2 s",
		easing: "var(--ts-ease-move)",
		portraitKeyframes: "pa-waiting: 0%/100% rotate(-2.2deg) → 50% rotate(2.2deg)",
		badgeKeyframes: "—",
		whyEn: "Slow side-to-side sway; ready for the next task.",
		whyAr: "تمايل بطيء؛ جاهز للمهمة التالية.",
	},
	{
		id: "planning",
		en: "Planning",
		ar: "تخطيط",
		kindEn: "Loop · medium",
		kindAr: "متكرر · متوسط",
		badge: "planning",
		duration: "2.4 s / badge 1.8 s",
		easing: "var(--ts-ease-move)",
		portraitKeyframes: "pa-planning: 0%/100% none → 50% translateY(-2.5%) rotate(-3.5deg)",
		badgeKeyframes: "pa-dot: two dots pop up sequentially (300 ms stagger) and fade",
		whyEn: "Thoughtful tilt with rising thought dots.",
		whyAr: "إمالة تأمّل مع نقاط تفكير متصاعدة.",
	},
	{
		id: "running",
		en: "Running",
		ar: "قيد العمل",
		kindEn: "Loop · busy",
		kindAr: "متكرر · نشط",
		badge: "none",
		duration: "0.6 s",
		easing: "var(--ts-ease-move)",
		portraitKeyframes: "pa-running: 0%/100% none → 50% translateY(-6%) scale(0.97, 1.03)",
		badgeKeyframes: "—",
		whyEn: "Brisk work bob; clearly active in a list.",
		whyAr: "حركة عمل نشطة وواضحة داخل القائمة.",
	},
	{
		id: "checking",
		en: "Checking",
		ar: "قيد التحقق",
		kindEn: "Loop · busy",
		kindAr: "متكرر · نشط",
		badge: "none",
		duration: "1.6 s",
		easing: "var(--ts-ease-move)",
		portraitKeyframes: "pa-checking: 0%/100% translateX(-2%) rotate(-2deg) → 50% translateX(2%) rotate(3deg) scale(1.02)",
		badgeKeyframes: "—",
		whyEn: "Leans in and scans side to side while inspecting.",
		whyAr: "يميل للأمام ويفحص يميناً ويساراً أثناء التحقق.",
	},
	{
		id: "done",
		en: "Done",
		ar: "تم",
		kindEn: "Once on entry",
		kindAr: "مرة واحدة عند الدخول",
		badge: "done",
		duration: "0.9 s / badge 0.7 s",
		easing: "var(--ts-ease-pop)",
		portraitKeyframes: "pa-done: 16% squash → 42% translateY(-16%) stretch → 68% land → 100% settle",
		badgeKeyframes: "pa-badge-pop (120 ms delay): scale(0) rotate(-45deg) → 70% scale(1.18) → 100% scale(1)",
		whyEn: "Celebratory hop and badge pop, then rests.",
		whyAr: "قفزة احتفالية وظهور الشارة، ثم سكون.",
	},
	{
		id: "sentback",
		en: "Sent back",
		ar: "إعادة للتعديل",
		kindEn: "Once + calm loop",
		kindAr: "مرة واحدة + تكرار هادئ",
		badge: "none",
		duration: "0.6 s + 4.0 s",
		easing: "var(--ts-ease-exit), var(--ts-ease-move)",
		portraitKeyframes: "pa-droop (0.6 s both): slight rise → droop 4% & tilt -3deg; pa-sigh (4 s loop): quiet sigh at 82%",
		badgeKeyframes: "—",
		whyEn: "Brief deflate followed by a quiet sigh; ready to retry.",
		whyAr: "انخفاض خفيف يتبعه تنهيدة هادئة؛ مستعد لإعادة المحاولة.",
	},
	{
		id: "blocked",
		en: "Blocked",
		ar: "معلّق",
		kindEn: "Loop · steady",
		kindAr: "متكرر · ثابت",
		badge: "blocked",
		duration: "2.4 s / badge 2.0 s",
		easing: "var(--ts-ease-move)",
		portraitKeyframes: "pa-blocked: rest 0–65% → double nudge at 72% (+1.5deg) and 88% (-1.5deg)",
		badgeKeyframes: "pa-badge-beat: double pulse scale(1.22) at 70%, scale(1.12) at 88%",
		whyEn: "Patient double-nudge waiting on a person.",
		whyAr: "تنبيه لطيف مزدوج بانتظار تدخّل بشري.",
	},
	{
		id: "escalated",
		en: "Escalated",
		ar: "بانتظار قرارك",
		kindEn: "Loop · loud",
		kindAr: "متكرر · عاجل",
		badge: "escalated",
		duration: "1.4 s",
		easing: "var(--ts-ease-move) / var(--ts-ease-exit)",
		portraitKeyframes: "pa-escalated: quick ±5% shake (10–40%) → urgent hop -9% (65%) → pause",
		badgeKeyframes: "pa-ring: danger halo expands scale(1) → scale(2.1), opacity 0.75 → 0",
		whyEn: "The only loud state; demands immediate attention.",
		whyAr: "الحالة العاجلة الوحيدة؛ تستدعي الانتباه فوراً.",
	},
	{
		id: "dropped",
		en: "Dropped",
		ar: "أُلغي",
		kindEn: "Loop · calm",
		kindAr: "متكرر · هادئ",
		badge: "dropped",
		duration: "4.2 s / badge 3.0 s",
		easing: "var(--ts-ease-move)",
		portraitKeyframes: "pa-dropped: deep sleep breath (50%) + gentle nod forward (78%)",
		badgeKeyframes: "pa-z: two 'z' glyphs drift up and fade (1.2 s stagger)",
		whyEn: "Slow breathing and drifting sleep marks.",
		whyAr: "تنفّس بطيء وعلامات نوم متصاعدة.",
	},
];

// ---------------------------------------------------------------------------
// Head crop boxes picked by eye on the 13 v2 portraits.
// Each head crop is a square in master pixels so the face fills the circle
// and the eyes sit slightly above vertical centre (~44% from top of crop).
// ---------------------------------------------------------------------------

const HEAD_CROP_SPEC = {
	petra: { cx: 0.485, eyeY: 0.38, w: 0.6 },
	pisa: { cx: 0.505, eyeY: 0.43, w: 0.58 },
	kyoto: { cx: 0.505, eyeY: 0.36, w: 0.64 },
	rio: { cx: 0.48, eyeY: 0.38, w: 0.6 },
	zurich: { cx: 0.435, eyeY: 0.37, w: 0.62 },
	giza: { cx: 0.48, eyeY: 0.43, w: 0.6 },
	machu: { cx: 0.48, eyeY: 0.38, w: 0.6 },
	angkor: { cx: 0.48, eyeY: 0.42, w: 0.58 },
	delphi: { cx: 0.485, eyeY: 0.34, w: 0.6 },
	sydney: { cx: 0.45, eyeY: 0.42, w: 0.6 },
	greenwich: { cx: 0.48, eyeY: 0.46, w: 0.6 },
	alexandria: { cx: 0.46, eyeY: 0.32, w: 0.6 },
	venice: { cx: 0.485, eyeY: 0.36, w: 0.6 },
};

// Bust crop boxes picked by eye on the 13 v2 portraits.
// Each bust crop is a square in master pixels that holds the whole top
// silhouette (finial, headset, tower top, pyramid peak, scrolls, sails) with a
// small margin above it, the face near centre, and the bottom edge at the chest.
const BUST_CROP_SPEC = {
	petra: { cx: 0.49, y: 0.0, w: 0.84 },
	pisa: { cx: 0.525, y: 0.0, w: 0.85 },
	kyoto: { cx: 0.505, y: 0.005, w: 0.84 },
	rio: { cx: 0.49, y: 0.01, w: 0.84 },
	zurich: { cx: 0.47, y: 0.055, w: 0.78 },
	giza: { cx: 0.48, y: 0.015, w: 0.84 },
	machu: { cx: 0.515, y: 0.0, w: 0.86 },
	angkor: { cx: 0.48, y: 0.0, w: 0.86 },
	delphi: { cx: 0.495, y: 0.0, w: 0.9 },
	sydney: { cx: 0.49, y: 0.025, w: 0.84 },
	greenwich: { cx: 0.48, y: 0.0, w: 0.86 },
	alexandria: { cx: 0.47, y: 0.005, w: 0.83 },
	venice: { cx: 0.48, y: 0.06, w: 0.8 },
};

const round4 = (n) => Math.round(n * 10000) / 10000;

const CROPS = {};
for (const m of MASCOTS) {
	const slug = m.name.toLowerCase();
	const { width: mw, height: mh } = m.files.portraitSize;

	const hSpec = HEAD_CROP_SPEC[slug];
	const hBoxPx = Math.round(hSpec.w * mw);
	const hwNorm = hBoxPx / mw;
	const hhNorm = hBoxPx / mh;
	const hxNorm = Math.max(0, Math.min(1 - hwNorm, hSpec.cx - hwNorm / 2));
	const hyNorm = Math.max(0, Math.min(1 - hhNorm, hSpec.eyeY - 0.44 * hhNorm));
	const hxPx = Math.round(hxNorm * mw);
	const hyPx = Math.round(hyNorm * mh);

	const bSpec = BUST_CROP_SPEC[slug];
	const bBoxPx = Math.round(bSpec.w * mw);
	const bwNorm = bBoxPx / mw;
	const bhNorm = bBoxPx / mh;
	const bxNorm = Math.max(0, Math.min(1 - bwNorm, bSpec.cx - bwNorm / 2));
	const byNorm = Math.max(0, Math.min(1 - bhNorm, bSpec.y));
	const bxPx = Math.round(bxNorm * mw);
	const byPx = Math.round(byNorm * mh);

	CROPS[slug] = {
		id: m.id,
		name: m.name,
		arabicName: AR_NAMES[slug],
		role: m.role,
		portraitWeb: m.files.portraitWeb,
		masterSize: { width: mw, height: mh },
		head: {
			normalized: {
				x: round4(hxPx / mw),
				y: round4(hyPx / mh),
				width: round4(hBoxPx / mw),
				height: round4(hBoxPx / mh),
			},
			pixels: { x: hxPx, y: hyPx, width: hBoxPx, height: hBoxPx },
		},
		bust: {
			normalized: {
				x: round4(bxPx / mw),
				y: round4(byPx / mh),
				width: round4(bBoxPx / mw),
				height: round4(bBoxPx / mh),
			},
			pixels: { x: bxPx, y: byPx, width: bBoxPx, height: bBoxPx },
		},
		full: {
			normalized: { x: 0, y: 0, width: 1, height: 1 },
			pixels: { x: 0, y: 0, width: mw, height: mh },
		},
	};
}

writeFileSync(
	`${DIR}/portrait-crops.json`,
	`${JSON.stringify(
		{
			version: 1,
			decision: "Moe chose Bust below 64 px and Option A at 64 px and up, and approved the motion, on 2026-12-08 (PLAN.md D56).",
			note: "Head crops (sizes < 64 px) are square in master pixels, centred on each mascot's face with eyes ~44% from top (Not chosen; kept as record). Bust crops (sizes < 64 px, Chosen) are square in master pixels holding the whole top silhouette with a small margin above, face near centre, and bottom edge at the chest, shown inside a round --ts-surface-secondary tile. Full frames (sizes >= 64 px, Option A chosen) show the whole portrait contained in a square box with no tile.",
			crops: CROPS,
		},
		null,
		2,
	)}\n`,
);

// ---------------------------------------------------------------------------
// Fonts & base CSS (tokens only, logical properties only, IBM Plex Sans)
// ---------------------------------------------------------------------------

const fontFace = (family, file, weight) =>
	`@font-face{font-family:"${family}";src:url(data:font/woff2;base64,${b64(file)}) format("woff2");font-weight:${weight};font-display:swap}`;

const BASE_CSS = [
	fontFace("IBM Plex Sans", "packages/ui/src/fonts/ibm-plex-sans/IBMPlexSans-Regular.woff2", 400),
	fontFace("IBM Plex Sans", "packages/ui/src/fonts/ibm-plex-sans/IBMPlexSans-Medium.woff2", 500),
	fontFace("IBM Plex Sans", "packages/ui/src/fonts/ibm-plex-sans/IBMPlexSans-SemiBold.woff2", 600),
	fontFace("IBM Plex Sans Arabic", "packages/ui/src/fonts/ibm-plex-sans-arabic/IBMPlexSansArabic-Regular.woff2", 400),
	fontFace("IBM Plex Sans Arabic", "packages/ui/src/fonts/ibm-plex-sans-arabic/IBMPlexSansArabic-Medium.woff2", 500),
	fontFace("IBM Plex Sans Arabic", "packages/ui/src/fonts/ibm-plex-sans-arabic/IBMPlexSansArabic-SemiBold.woff2", 600),
	fontFace("JetBrains Mono", "packages/ui/src/fonts/jetbrains-mono/JetBrainsMono-Regular.woff2", 400),
	read("packages/ui/src/tokens/tokens.css"),
].join("\n");

const COMP_CSS = `
*, *::before, *::after { box-sizing: border-box; }
html, body { margin: 0; padding: 0; }
body {
	background: var(--ts-canvas);
	color: var(--ts-text);
	font-family: var(--ts-font-sans);
	font-size: var(--ts-text-sm-font-size);
	line-height: var(--ts-text-sm-line-height);
	-webkit-font-smoothing: antialiased;
	overflow-x: hidden;
}

/* Locale visibility */
[lang="en"] .l-ar { display: none !important; }
[lang="ar"] .l-en { display: none !important; }

/* Shell & navigation */
.pa-header {
	position: sticky;
	inset-block-start: 0;
	z-index: 20;
	background: var(--ts-surface);
	border-block-end: 1px solid var(--ts-border-subtle);
	padding-inline: var(--ts-space-6);
	padding-block: var(--ts-space-3);
}
.pa-header__inner {
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	justify-content: space-between;
	gap: var(--ts-space-3);
	max-inline-size: 90rem;
	margin-inline: auto;
}
.pa-nav {
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	gap: var(--ts-space-1);
}
.pa-nav a {
	display: inline-flex;
	align-items: center;
	padding-inline: var(--ts-space-3);
	padding-block: var(--ts-space-1-5);
	border-radius: var(--ts-radius-full);
	color: var(--ts-text-secondary);
	text-decoration: none;
	font-size: var(--ts-text-sm-font-size);
	font-weight: 500;
	transition: background var(--ts-duration-basic) var(--ts-ease-basic), color var(--ts-duration-basic) var(--ts-ease-basic);
}
.pa-nav a:hover {
	background: var(--ts-ghost-hover);
	color: var(--ts-text-emphasis);
}
.pa-nav a[aria-current="page"] {
	background: var(--ts-primary-solid);
	color: var(--ts-text-inverse);
}
.pa-controls {
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	gap: var(--ts-space-2);
}
.pa-btn {
	display: inline-flex;
	align-items: center;
	gap: var(--ts-space-1-5);
	block-size: var(--ts-control-sm);
	padding-inline: var(--ts-space-3);
	border: 1px solid var(--ts-border);
	border-radius: var(--ts-radius-full);
	background: var(--ts-surface);
	color: var(--ts-text-emphasis);
	font-family: inherit;
	font-size: var(--ts-text-xs-font-size);
	font-weight: 500;
	cursor: pointer;
	transition: background var(--ts-duration-basic) var(--ts-ease-basic);
}
.pa-btn:hover { background: var(--ts-ghost-hover); }
.pa-btn[aria-pressed="true"] {
	background: var(--ts-primary-solid);
	color: var(--ts-text-inverse);
	border-color: transparent;
}
.pa-btn--primary {
	background: var(--ts-primary-solid);
	color: var(--ts-text-inverse);
	border-color: transparent;
}
.pa-btn--primary:hover { background: var(--ts-primary-solid-hover); }
.pa-btn--soft {
	background: var(--ts-primary-soft);
	color: var(--ts-text-emphasis);
	border-color: transparent;
}
.pa-btn--soft:hover { background: var(--ts-primary-soft-hover); }
.pa-btn:focus-visible, .pa-nav a:focus-visible {
	outline: 2px solid var(--ts-ring);
	outline-offset: 2px;
}

.pa-main {
	max-inline-size: 90rem;
	margin-inline: auto;
	padding-inline: var(--ts-space-6);
	padding-block: var(--ts-space-8) var(--ts-space-16);
}
@media (max-width: 48rem) {
	.pa-header { padding-inline: var(--ts-space-4); }
	.pa-main { padding-inline: var(--ts-space-4); padding-block: var(--ts-space-6) var(--ts-space-12); }
}

.pa-eyebrow {
	font-size: var(--ts-text-xs-font-size);
	font-weight: 600;
	color: var(--ts-text-secondary);
	margin-block-end: var(--ts-space-1);
}
.pa-h1 {
	font-family: var(--ts-heading-lg-font-family);
	font-size: var(--ts-heading-lg-font-size);
	line-height: var(--ts-heading-lg-line-height);
	font-weight: var(--ts-heading-lg-font-weight);
	letter-spacing: var(--ts-heading-lg-letter-spacing);
	color: var(--ts-text-emphasis);
	margin: 0 0 var(--ts-space-2);
}
.pa-lead {
	color: var(--ts-text-secondary);
	max-inline-size: 72ch;
	margin: 0 0 var(--ts-space-6);
}
.pa-h2 {
	font-size: var(--ts-heading-xs-font-size);
	line-height: var(--ts-heading-xs-line-height);
	font-weight: 600;
	color: var(--ts-text-emphasis);
	margin: var(--ts-space-8) 0 var(--ts-space-2);
}
.pa-sub {
	color: var(--ts-text-secondary);
	max-inline-size: 72ch;
	margin: 0 0 var(--ts-space-4);
}
.pa-card {
	background: var(--ts-surface);
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-2xl);
	box-shadow: var(--ts-shadow-100);
	padding: var(--ts-space-5);
	min-inline-size: 0;
}
.pa-card--flush { padding: 0; overflow: hidden; }
.pa-card--inset {
	background: var(--ts-surface-secondary);
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-xl);
	box-shadow: none;
	padding: var(--ts-space-4);
}
.pa-code {
	font-family: var(--ts-font-mono);
	font-size: var(--ts-text-xs-font-size);
	background: var(--ts-surface-secondary);
	padding-inline: var(--ts-space-1-5);
	padding-block: 1px;
	border-radius: var(--ts-radius-xs);
	unicode-bidi: isolate;
}
.pa-pill {
	display: inline-flex;
	align-items: center;
	gap: var(--ts-space-1);
	padding-inline: var(--ts-space-2);
	padding-block: 2px;
	border-radius: var(--ts-radius-full);
	font-size: var(--ts-text-xs-font-size);
	font-weight: 600;
	background: var(--ts-surface-secondary);
	color: var(--ts-text-secondary);
	white-space: nowrap;
}
.pa-pill--success { background: var(--ts-success-surface); color: var(--ts-success-surface-text); }
.pa-pill--danger { background: var(--ts-danger-surface); color: var(--ts-danger-surface-text); }
.pa-pill--warning { background: var(--ts-warning-surface); color: var(--ts-warning-surface-text); }
.pa-pill--info { background: var(--ts-info-surface); color: var(--ts-info-surface-text); }

/* ==========================================================================
   Core Portrait Squadmate Avatar Primitive (v2 Spec)
   ========================================================================== */

.pa-av {
	--pa-size: 64px;
	--pa-cutout: var(--ts-surface);
	position: relative;
	display: inline-flex;
	align-items: center;
	justify-content: center;
	inline-size: var(--pa-size);
	block-size: var(--pa-size);
	flex: none;
	vertical-align: middle;
	overflow: visible;
}

/* Portrait motion wrapper: moves the whole portrait (D56) */
.pa-av__motion {
	position: relative;
	inline-size: 100%;
	block-size: 100%;
	transform-origin: 50% 86%;
}
.pa-av[data-crop="head"] .pa-av__motion,
.pa-av[data-crop="bust"] .pa-av__motion {
	transform-origin: 50% 65%;
}

/* Clipping frame: below 64 px crops are always clipped to a circle;
   bust always sits inside the --ts-surface-secondary round tile so the
   transparent area around the silhouette reads cleanly.
   At 64 px and up, Option A is transparent cut-out and Option B is the round tile. */
.pa-av__frame {
	position: relative;
	inline-size: 100%;
	block-size: 100%;
	overflow: hidden;
	display: flex;
	align-items: center;
	justify-content: center;
}
.pa-av[data-crop="head"] .pa-av__frame,
.pa-av[data-crop="bust"] .pa-av__frame {
	border-radius: var(--ts-radius-full);
}
.pa-av[data-option="a"] .pa-av__frame {
	background: transparent;
}
.pa-av[data-option="b"] .pa-av__frame {
	background: var(--ts-surface-secondary);
	border-radius: var(--ts-radius-full);
	box-shadow: inset 0 0 0 1px var(--ts-border-subtle);
}
.pa-av[data-crop="bust"] .pa-av__frame {
	background: var(--ts-surface-secondary);
	border-radius: var(--ts-radius-full);
	box-shadow: inset 0 0 0 1px var(--ts-border-subtle);
}

/* Head & bust crop image positioning: direction-invariant physical crop inside dir="ltr" span */
.pa-av__crop {
	position: absolute;
	inset: 0;
	display: block;
}
.pa-av[data-crop="head"] .pa-av__img,
.pa-av[data-crop="bust"] .pa-av__img {
	position: absolute;
	inset-block-start: 0;
	inset-inline-start: 0;
	inline-size: calc(100% / var(--crop-w));
	block-size: auto;
	max-inline-size: none;
	display: block;
	transform: translate(calc(-100% * var(--crop-x)), calc(-100% * var(--crop-y)));
	pointer-events: none;
	user-select: none;
}

/* Full mascot framing (64 px and up) */
.pa-av[data-crop="full"] .pa-av__img {
	inline-size: 100%;
	block-size: 100%;
	object-fit: contain;
	display: block;
	pointer-events: none;
	user-select: none;
}
.pa-av[data-crop="full"][data-option="b"] .pa-av__img {
	padding: 8%;
}

/* ==========================================================================
   State Badges (shapes & colours from packages/ui/src/squadmates/draw.ts)
   Clamped badge scaling keeps 20 px and 24 px badges legible.
   ========================================================================== */

.pa-av__badge {
	position: absolute;
	z-index: 2;
	display: grid;
	place-items: center;
	pointer-events: none;
	line-height: 1;
}
/* Bottom inline-end circular status badges (done, blocked, escalated) */
.pa-av__badge--bottom {
	inset-block-end: -2px;
	inset-inline-end: -2px;
	inline-size: var(--pa-badge-size, 16px);
	block-size: var(--pa-badge-size, 16px);
}
.pa-av[data-size="64"] .pa-av__badge--bottom,
.pa-av[data-size="96"] .pa-av__badge--bottom,
.pa-av[data-size="160"] .pa-av__badge--bottom {
	inset-block-end: 0;
	inset-inline-end: 0;
}
.pa-av__badge--top {
	inset-block-start: -3px;
	inset-inline-end: -4px;
	inline-size: var(--pa-top-badge-size, 18px);
	block-size: var(--pa-top-badge-size, 18px);
}
.pa-av__badge svg {
	inline-size: 100%;
	block-size: 100%;
	overflow: visible;
	display: block;
}

/* ==========================================================================
   Whole-Portrait Motion Keyframes (PLAN.md D33 + D56)
   ========================================================================== */

@keyframes pa-idle {
	0%, 100% { transform: none; }
	50% { transform: translateY(-1.5%) scale(1.02, 0.985); }
}
@keyframes pa-waiting {
	0%, 100% { transform: rotate(-2.2deg); }
	50% { transform: rotate(2.2deg); }
}
@keyframes pa-planning {
	0%, 100% { transform: none; }
	50% { transform: translateY(-2.5%) rotate(-3.5deg); }
}
@keyframes pa-dot {
	0%, 10% { opacity: 0; transform: translateY(3px) scale(0.45); }
	30% { opacity: 1; transform: translateY(-0.5px) scale(1.15); }
	40%, 80% { opacity: 1; transform: none; }
	100% { opacity: 0; transform: translateY(-2px); }
}
@keyframes pa-running {
	0%, 100% { transform: none; }
	50% { transform: translateY(-6%) scale(0.97, 1.03); }
}
@keyframes pa-checking {
	0%, 100% { transform: translateX(-2%) rotate(-2deg); }
	50% { transform: translateX(2%) rotate(3deg) scale(1.02); }
}
@keyframes pa-done {
	0% { transform: none; }
	16% { transform: scale(1.07, 0.92); }
	42% { transform: translateY(-16%) scale(0.95, 1.06); }
	68% { transform: scale(1.04, 0.96); }
	84% { transform: scale(0.99, 1.01); }
	100% { transform: none; }
}
@keyframes pa-badge-pop {
	0% { opacity: 0; transform: scale(0) rotate(-45deg); }
	70% { opacity: 1; transform: scale(1.18) rotate(6deg); }
	100% { opacity: 1; transform: scale(1) rotate(0deg); }
}
@keyframes pa-droop {
	0% { transform: none; }
	30% { transform: translateY(-2%); }
	100% { transform: translateY(4%) rotate(-3deg) scale(1.03, 0.96); }
}
@keyframes pa-sigh {
	0%, 70%, 100% { transform: translateY(4%) rotate(-3deg) scale(1.03, 0.96); }
	82% { transform: translateY(1%) rotate(-1deg) scale(1.01, 0.99); }
}
@keyframes pa-blocked {
	0%, 65%, 100% { transform: none; }
	72% { transform: translateY(-2%) rotate(1.5deg); }
	80% { transform: none; }
	88% { transform: translateY(-2%) rotate(-1.5deg); }
}
@keyframes pa-badge-beat {
	0%, 60%, 100% { transform: scale(1); }
	70% { transform: scale(1.22); }
	80% { transform: scale(0.95); }
	88% { transform: scale(1.12); }
}
@keyframes pa-escalated {
	0%, 50%, 100% { transform: none; }
	10% { transform: translateX(-5%) rotate(-4deg); }
	20% { transform: translateX(5%) rotate(4deg); }
	30% { transform: translateX(-4%) rotate(-3deg); }
	40% { transform: translateX(3%) rotate(2deg); }
	65% { transform: translateY(-9%) scale(0.97, 1.04); }
}
@keyframes pa-ring {
	0% { opacity: 0.75; transform: scale(1); }
	100% { opacity: 0; transform: scale(2.1); }
}
@keyframes pa-dropped {
	0%, 100% { transform: none; }
	50% { transform: scale(1.03, 0.965) translateY(2%); }
	78% { transform: translateY(4%) rotate(2.5deg); }
	86% { transform: translateY(-1%); }
}
@keyframes pa-z {
	0% { opacity: 0; transform: translate(0, 3px) scale(0.65); }
	25% { opacity: 1; }
	100% { opacity: 0; transform: translate(4px, -8px) scale(1.18); }
}

/* Bind state animations only when [data-animated] is set */
.pa-av[data-animated][data-state="idle"] .pa-av__motion {
	animation: pa-idle 3.6s var(--ts-ease-move) infinite;
}
.pa-av[data-animated][data-state="waiting"] .pa-av__motion {
	animation: pa-waiting 3.2s var(--ts-ease-move) infinite;
}
.pa-av[data-animated][data-state="planning"] .pa-av__motion {
	animation: pa-planning 2.4s var(--ts-ease-move) infinite;
}
.pa-av[data-animated][data-state="planning"] .pa-dot-1 {
	transform-box: fill-box;
	transform-origin: center;
	animation: pa-dot 1.8s var(--ts-ease-move) infinite both;
}
.pa-av[data-animated][data-state="planning"] .pa-dot-2 {
	transform-box: fill-box;
	transform-origin: center;
	animation: pa-dot 1.8s var(--ts-ease-move) 0.3s infinite both;
}
.pa-av[data-animated][data-state="running"] .pa-av__motion {
	animation: pa-running 0.6s var(--ts-ease-move) infinite;
}
.pa-av[data-animated][data-state="checking"] .pa-av__motion {
	animation: pa-checking 1.6s var(--ts-ease-move) infinite;
}
.pa-av[data-animated][data-state="done"] .pa-av__motion {
	animation: pa-done 0.9s var(--ts-ease-pop) both;
}
.pa-av[data-animated][data-state="done"] .pa-av__badge {
	animation: pa-badge-pop 0.7s var(--ts-ease-pop) 120ms both;
}
.pa-av[data-animated][data-state="sentback"] .pa-av__motion {
	animation:
		pa-droop 0.6s var(--ts-ease-exit) both,
		pa-sigh 4s var(--ts-ease-move) 0.6s infinite;
}
.pa-av[data-animated][data-state="blocked"] .pa-av__motion {
	animation: pa-blocked 2.4s var(--ts-ease-move) infinite;
}
.pa-av[data-animated][data-state="blocked"] .pa-av__badge {
	animation: pa-badge-beat 2s var(--ts-ease-move) infinite;
}
.pa-av[data-animated][data-state="escalated"] .pa-av__motion {
	animation: pa-escalated 1.4s var(--ts-ease-move) infinite;
}
.pa-av[data-animated][data-state="escalated"] .pa-ring {
	transform-box: fill-box;
	transform-origin: center;
	animation: pa-ring 1.4s var(--ts-ease-exit) infinite both;
}
.pa-av[data-animated][data-state="dropped"] .pa-av__motion {
	animation: pa-dropped 4.2s var(--ts-ease-move) infinite;
}
.pa-av[data-animated][data-state="dropped"] .pa-z-1 {
	transform-box: fill-box;
	transform-origin: center;
	animation: pa-z 3s var(--ts-ease-move) infinite both;
}
.pa-av[data-animated][data-state="dropped"] .pa-z-2 {
	transform-box: fill-box;
	transform-origin: center;
	animation: pa-z 3s var(--ts-ease-move) 1.2s infinite both;
}

/* D56: At 24 px and below, only the badge moves; portrait stays still */
.pa-av[data-small] .pa-av__motion {
	animation: none !important;
}

/* Reduced motion: nothing moves */
@media (prefers-reduced-motion: reduce) {
	.pa-av *, .pa-av__motion, .pa-av__badge { animation: none !important; }
}
.pa-reduce .pa-av *, .pa-reduce .pa-av__motion, .pa-reduce .pa-av__badge {
	animation: none !important;
}
.pa-paused .pa-av *, .pa-paused .pa-av__motion, .pa-paused .pa-av__badge {
	animation-play-state: paused !important;
}

/* ==========================================================================
   Page-specific Layouts
   ========================================================================== */

.pa-index-grid {
	display: grid;
	grid-template-columns: repeat(auto-fill, minmax(17rem, 1fr));
	gap: var(--ts-space-4);
}
.pa-index-card {
	display: flex;
	flex-direction: column;
	gap: var(--ts-space-2);
	text-decoration: none;
	color: inherit;
	transition: box-shadow var(--ts-duration-basic) var(--ts-ease-basic), border-color var(--ts-duration-basic) var(--ts-ease-basic);
}
.pa-index-card:hover {
	border-color: var(--ts-border);
	box-shadow: var(--ts-shadow-300);
}
.pa-index-card h2 {
	margin: 0;
	font-size: var(--ts-text-md-font-size);
	color: var(--ts-text-emphasis);
}
.pa-index-card p {
	margin: 0;
	color: var(--ts-text-secondary);
}

/* Crops table */
.pa-table-wrap {
	overflow-x: auto;
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-2xl);
	background: var(--ts-surface);
	box-shadow: var(--ts-shadow-100);
}
.pa-table {
	width: 100%;
	border-collapse: collapse;
	font-size: var(--ts-text-sm-font-size);
}
.pa-table th, .pa-table td {
	padding-inline: var(--ts-space-3);
	padding-block: var(--ts-space-3);
	border-block-end: 1px solid var(--ts-border-subtle);
	text-align: start;
	vertical-align: middle;
}
.pa-table th {
	background: var(--ts-surface-secondary);
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-xs-font-size);
	font-weight: 600;
	white-space: nowrap;
}
.pa-table tr:last-child td { border-block-end: 0; }
.pa-mate-meta {
	display: flex;
	flex-direction: column;
	gap: 2px;
	min-inline-size: 7.5rem;
}
.pa-mate-meta strong { color: var(--ts-text-emphasis); font-weight: 600; }
.pa-mate-meta span { font-size: var(--ts-text-xs-font-size); color: var(--ts-text-secondary); }
.pa-size-cell { text-align: center !important; }
.pa-box-spec {
	font-family: var(--ts-font-mono);
	font-size: 11px;
	color: var(--ts-text-secondary);
	white-space: nowrap;
	unicode-bidi: isolate;
}

/* Small sizes comparison */
.pa-compare-grid {
	display: grid;
	grid-template-columns: repeat(2, minmax(0, 1fr));
	gap: var(--ts-space-4);
}
@media (max-width: 56rem) {
	.pa-compare-grid { grid-template-columns: 1fr; }
}
.pa-surface-box {
	border-radius: var(--ts-radius-2xl);
	border: 1px solid var(--ts-border-subtle);
	padding: var(--ts-space-5);
	background: var(--ts-surface);
	box-shadow: var(--ts-shadow-100);
}
.pa-surface-box--canvas {
	background: var(--ts-canvas);
	box-shadow: none;
}
.pa-surface-box--canvas .pa-av { --pa-cutout: var(--ts-canvas); }
.pa-surface-box__head {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: var(--ts-space-2);
	margin-block-end: var(--ts-space-4);
}
.pa-surface-box__head h3 {
	margin: 0;
	font-size: var(--ts-text-sm-font-size);
	font-weight: 600;
	color: var(--ts-text-emphasis);
}
.pa-size-strip {
	display: flex;
	flex-wrap: wrap;
	align-items: flex-end;
	gap: var(--ts-space-4);
}
.pa-size-item {
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: var(--ts-space-2);
}
.pa-size-item figcaption {
	font-size: var(--ts-text-xs-font-size);
	color: var(--ts-text-secondary);
	font-variant-numeric: tabular-nums;
}
.pa-roster-row {
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	gap: var(--ts-space-3);
	padding-block: var(--ts-space-3);
	border-block-start: 1px solid var(--ts-border-subtle);
}
.pa-roster-row:first-of-type { border-block-start: 0; padding-block-start: 0; }
.pa-roster-row__label {
	min-inline-size: 4rem;
	font-size: var(--ts-text-xs-font-size);
	font-weight: 600;
	color: var(--ts-text-secondary);
	font-variant-numeric: tabular-nums;
}

/* Badges & Motion grids */
.pa-state-grid {
	display: grid;
	grid-template-columns: repeat(auto-fill, minmax(14rem, 1fr));
	gap: var(--ts-space-4);
}
.pa-state-card {
	display: flex;
	flex-direction: column;
	gap: var(--ts-space-2);
}
.pa-stage {
	display: grid;
	place-items: center;
	block-size: 9.5rem;
	border-radius: var(--ts-radius-xl);
	background: var(--ts-surface-secondary);
}
.pa-stage .pa-av { --pa-cutout: var(--ts-surface-secondary); }
.pa-state-card h3 {
	margin: 0;
	font-size: var(--ts-text-sm-font-size);
	font-weight: 600;
	color: var(--ts-text-emphasis);
}
.pa-state-card p {
	margin: 0;
	font-size: var(--ts-text-xs-font-size);
	color: var(--ts-text-secondary);
}

/* In-context mockups */
.pa-ctx-pair {
	display: grid;
	grid-template-columns: repeat(2, minmax(0, 1fr));
	gap: var(--ts-space-4);
	margin-block-end: var(--ts-space-6);
}
@media (max-width: 56rem) {
	.pa-ctx-pair { grid-template-columns: 1fr; }
}
[data-show-option="a"] .pa-ctx-col--b { display: none; }
[data-show-option="b"] .pa-ctx-col--a { display: none; }
[data-show-option="a"] .pa-ctx-pair,
[data-show-option="b"] .pa-ctx-pair { grid-template-columns: 1fr; }

.pa-ctx-label {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: var(--ts-space-2);
	margin-block-end: var(--ts-space-2);
	font-size: var(--ts-text-xs-font-size);
	font-weight: 600;
	color: var(--ts-text-secondary);
}

/* 1. Sidebar rows mockup */
.pa-mock-sidebar {
	background: var(--ts-canvas);
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-2xl);
	padding: var(--ts-space-3);
	max-inline-size: 16.5rem;
	display: flex;
	flex-direction: column;
	gap: var(--ts-space-1);
}
.pa-mock-sidebar .pa-av { --pa-cutout: var(--ts-canvas); }
.pa-mock-sidebar__section {
	font-size: var(--ts-text-xs-font-size);
	font-weight: 500;
	color: var(--ts-text-secondary);
	padding-inline: var(--ts-space-3);
	padding-block: var(--ts-space-2) var(--ts-space-1);
}
.pa-mock-agent-row {
	display: flex;
	align-items: center;
	gap: var(--ts-space-3);
	padding-inline: var(--ts-space-3);
	padding-block: var(--ts-space-2);
	border-radius: var(--ts-radius-lg);
}
.pa-mock-agent-row--active {
	background: var(--ts-alpha-08);
}
.pa-mock-agent-row__info {
	display: flex;
	flex-direction: column;
	min-inline-size: 0;
	flex: 1;
}
.pa-mock-agent-row__name {
	font-size: var(--ts-text-sm-font-size);
	font-weight: 600;
	color: var(--ts-text-emphasis);
}
.pa-mock-agent-row__role {
	font-size: var(--ts-text-xs-font-size);
	color: var(--ts-text-secondary);
}
.pa-dot-online, .pa-dot-offline {
	inline-size: 8px;
	block-size: 8px;
	border-radius: var(--ts-radius-full);
	flex: none;
}
.pa-dot-online { background: var(--ts-success-solid); }
.pa-dot-offline { background: var(--ts-border-strong); }

/* 2. AvatarStack mockup */
.pa-mock-stack-bar {
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	justify-content: space-between;
	gap: var(--ts-space-3);
}
.pa-mock-stack {
	display: inline-flex;
	align-items: center;
}
.pa-mock-stack__item {
	position: relative;
	display: inline-flex;
	border-radius: var(--ts-radius-full);
	box-shadow: 0 0 0 2px var(--ts-surface);
}
.pa-mock-stack__item + .pa-mock-stack__item {
	margin-inline-start: -8px;
}
.pa-mock-stack__more {
	display: inline-grid;
	place-items: center;
	inline-size: 32px;
	block-size: 32px;
	margin-inline-start: -6px;
	border-radius: var(--ts-radius-full);
	background: var(--ts-surface-secondary);
	border: 1px solid var(--ts-border-subtle);
	box-shadow: 0 0 0 2px var(--ts-surface);
	font-size: var(--ts-text-xs-font-size);
	font-weight: 600;
	color: var(--ts-text-secondary);
	font-variant-numeric: tabular-nums;
}

/* 3. RecordTable agent header mockup */
.pa-mock-rt {
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-2xl);
	background: var(--ts-surface);
	box-shadow: var(--ts-shadow-100);
	overflow: hidden;
}
.pa-mock-rt__head {
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	justify-content: space-between;
	gap: var(--ts-space-2);
	padding-inline: var(--ts-space-4);
	padding-block: var(--ts-space-3);
	border-block-end: 1px solid var(--ts-border-subtle);
}
.pa-mock-rt__table {
	width: 100%;
	border-collapse: collapse;
}
.pa-mock-rt__table th, .pa-mock-rt__table td {
	padding-inline: var(--ts-space-3);
	padding-block: var(--ts-space-2);
	border-block-end: 1px solid var(--ts-border-subtle);
	border-inline-end: 1px solid var(--ts-border-subtle);
	text-align: start;
	font-size: var(--ts-text-sm-font-size);
}
.pa-mock-rt__table th:last-child, .pa-mock-rt__table td:last-child { border-inline-end: 0; }
.pa-mock-rt__table tr:last-child td { border-block-end: 0; }
.pa-mock-rt__table th {
	background: var(--ts-surface-secondary);
	font-size: var(--ts-text-xs-font-size);
	font-weight: 600;
	color: var(--ts-text-secondary);
}
.pa-mock-rt__agent-th {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: var(--ts-space-2);
}
.pa-mock-rt__agent-th .pa-av { --pa-cutout: var(--ts-surface-secondary); }
.pa-mock-rt__agent-id {
	display: inline-flex;
	align-items: center;
	gap: var(--ts-space-2);
	color: var(--ts-text-emphasis);
}

/* 4. RunWaterfall step list mockup */
.pa-mock-wf {
	display: flex;
	flex-direction: column;
	gap: var(--ts-space-3);
}
.pa-mock-wf__row {
	display: grid;
	grid-template-columns: minmax(9.5rem, 11rem) minmax(0, 1fr);
	align-items: center;
	gap: var(--ts-space-3);
}
@media (max-width: 30rem) {
	.pa-mock-wf__row { grid-template-columns: 1fr; gap: var(--ts-space-1-5); }
}
.pa-mock-wf__lane {
	display: flex;
	align-items: center;
	gap: var(--ts-space-2);
	min-inline-size: 0;
}
.pa-mock-wf__track {
	position: relative;
	block-size: 24px;
	border-radius: var(--ts-radius-md);
	background: var(--ts-surface-secondary);
	overflow: hidden;
}
.pa-mock-wf__bar {
	position: absolute;
	inset-block: 3px;
	border-radius: var(--ts-radius-sm);
	display: flex;
	align-items: center;
	padding-inline: var(--ts-space-2);
	font-size: 11px;
	font-weight: 600;
	white-space: nowrap;
}
.pa-mock-wf__bar--done {
	inset-inline-start: 4%;
	inline-size: 42%;
	background: var(--ts-success-surface);
	color: var(--ts-success-surface-text);
}
.pa-mock-wf__bar--run {
	inset-inline-start: 46%;
	inline-size: 36%;
	background: var(--ts-info-surface);
	color: var(--ts-info-surface-text);
	border: 1px dashed var(--ts-info-solid);
}
.pa-mock-wf__bar--wait {
	inset-inline-start: 84%;
	inline-size: 14%;
	background: var(--ts-surface);
	color: var(--ts-text-tertiary);
	border: 1px solid var(--ts-border-subtle);
}

/* 5. ApprovalCard mockup */
.pa-mock-approval {
	display: flex;
	flex-direction: column;
	gap: var(--ts-space-3);
}
.pa-mock-approval .pa-av { --pa-cutout: var(--ts-surface-secondary); }
.pa-mock-approval__head {
	display: flex;
	align-items: center;
	gap: var(--ts-space-3);
}
.pa-mock-approval__title {
	font-size: var(--ts-text-sm-font-size);
	font-weight: 600;
	color: var(--ts-text-emphasis);
}
.pa-mock-approval__meta {
	font-size: var(--ts-text-xs-font-size);
	color: var(--ts-text-secondary);
}
.pa-mock-approval__actions {
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	gap: var(--ts-space-2);
}

/* 6. Chat thinking row mockup */
.pa-mock-chat {
	display: flex;
	flex-direction: column;
	gap: var(--ts-space-3);
}
.pa-mock-chat__user {
	align-self: flex-end;
	max-inline-size: 85%;
	padding-inline: var(--ts-space-4);
	padding-block: var(--ts-space-2-5);
	border-radius: var(--ts-radius-2xl);
	background: var(--ts-primary-solid);
	color: var(--ts-text-inverse);
	font-size: var(--ts-text-sm-font-size);
}
.pa-mock-chat__turn {
	display: flex;
	align-items: flex-start;
	gap: var(--ts-space-3);
}
.pa-mock-chat__thinking {
	display: inline-flex;
	align-items: center;
	gap: var(--ts-space-2-5);
	padding-inline: var(--ts-space-3);
	padding-block: var(--ts-space-2);
	border-radius: var(--ts-radius-full);
	background: var(--ts-surface-secondary);
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-xs-font-size);
	align-self: flex-start;
}
.pa-mock-chat__thinking .pa-av { --pa-cutout: var(--ts-surface-secondary); }

.pa-controls-sep {
	inline-size: 1px;
	block-size: 1.25rem;
	background: var(--ts-border-subtle);
	margin-inline: var(--ts-space-1);
}
.pa-note {
	display: flex;
	align-items: center;
	gap: var(--ts-space-2);
	padding-inline: var(--ts-space-4);
	padding-block: var(--ts-space-3);
	border-radius: var(--ts-radius-xl);
	background: var(--ts-surface-secondary);
	border: 1px solid var(--ts-border-subtle);
	color: var(--ts-text-emphasis);
	font-size: var(--ts-text-sm-font-size);
	margin-block-end: var(--ts-space-4);
}
.pa-table tr.pa-crop-head-row td {
	border-block-end-style: dashed;
}
.pa-table tr.pa-crop-bust-row td {
	border-block-end: 2px solid var(--ts-border);
}
.pa-table tr.pa-crop-bust-row:last-child td {
	border-block-end: 0;
}
.pa-crop-tag {
	display: inline-flex;
	align-items: center;
	padding-inline: var(--ts-space-2);
	padding-block: 1px;
	border-radius: var(--ts-radius-full);
	font-size: 11px;
	font-weight: 600;
	background: var(--ts-surface-secondary);
	color: var(--ts-text-secondary);
}
.pa-crop-tag--bust {
	background: var(--ts-info-surface);
	color: var(--ts-info-surface-text);
}

/* Look-alike strip: all 13 mascots in one row at 24 px and 32 px */
.pa-look-alike {
	background: var(--ts-surface);
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-2xl);
	box-shadow: var(--ts-shadow-100);
	padding: var(--ts-space-5);
	overflow-x: auto;
}
.pa-look-alike__head {
	display: flex;
	flex-wrap: wrap;
	align-items: baseline;
	justify-content: space-between;
	gap: var(--ts-space-2);
	margin-block-end: var(--ts-space-4);
}
.pa-look-alike__head h3 {
	margin: 0;
	font-size: var(--ts-text-sm-font-size);
	font-weight: 600;
	color: var(--ts-text-emphasis);
}
.pa-look-alike__head p {
	margin: 0;
	font-size: var(--ts-text-xs-font-size);
	color: var(--ts-text-secondary);
}
.pa-look-alike__grid {
	display: grid;
	grid-template-columns: 10.5rem repeat(13, minmax(3.25rem, 1fr));
	align-items: center;
	row-gap: var(--ts-space-3);
	column-gap: var(--ts-space-2);
}
.pa-look-alike__col-head {
	text-align: center;
	font-size: 11px;
	font-weight: 600;
	color: var(--ts-text-secondary);
	white-space: nowrap;
}
.pa-look-alike__row-label {
	display: flex;
	align-items: center;
	gap: var(--ts-space-1-5);
	font-size: var(--ts-text-xs-font-size);
	font-weight: 600;
	color: var(--ts-text-emphasis);
	white-space: nowrap;
	font-variant-numeric: tabular-nums;
}
.pa-look-alike__cell {
	display: flex;
	justify-content: center;
	align-items: center;
}
.pa-look-alike__divider {
	grid-column: 1 / -1;
	block-size: 1px;
	background: var(--ts-border-subtle);
}

.pa-ic { display: inline-block; flex: none; vertical-align: middle; }
`;

// ---------------------------------------------------------------------------
// Component helpers: portrait avatar + state badge
// ---------------------------------------------------------------------------

function badgeSizeFor(size) {
	// Clamped scaling so badges remain legible at 20 px and 24 px.
	const map = { 20: 10, 24: 11, 28: 12, 32: 13, 40: 14, 48: 16, 64: 18, 96: 24, 160: 36 };
	return map[size] ?? Math.max(10, Math.min(36, Math.round(size * 0.28)));
}

function topBadgeSizeFor(size) {
	const map = { 20: 12, 24: 13, 28: 14, 32: 15, 40: 17, 48: 19, 64: 22, 96: 30, 160: 44 };
	return map[size] ?? Math.max(12, Math.min(44, Math.round(size * 0.34)));
}

// Badge SVG markup preserving shapes & colours from packages/ui/src/squadmates/draw.ts
// and using IBM Plex Sans for the sleep 'z' marks (PLAN.md D56).
function renderBadge(state, size, animated) {
	if (state === "escalated") {
		const bs = badgeSizeFor(size);
		return `<span class="pa-av__badge pa-av__badge--bottom" style="--pa-badge-size:${bs}px" aria-hidden="true">
			<svg viewBox="0 0 24 24">
				${animated ? '<circle class="pa-ring" cx="12" cy="12" r="9.5" fill="none" stroke="#e5484d" stroke-width="2.2"/>' : ""}
				<circle cx="12" cy="12" r="9.5" fill="#e5484d" stroke="var(--pa-cutout, var(--ts-surface))" stroke-width="3"/>
				<rect x="10.75" y="6.3" width="2.5" height="7.2" rx="1.25" fill="#fff"/>
				<circle cx="12" cy="16.8" r="1.4" fill="#fff"/>
			</svg>
		</span>`;
	}
	if (state === "blocked") {
		const bs = badgeSizeFor(size);
		return `<span class="pa-av__badge pa-av__badge--bottom" style="--pa-badge-size:${bs}px" aria-hidden="true">
			<svg viewBox="0 0 24 24">
				<circle cx="12" cy="12" r="9.5" fill="#e39b00" stroke="var(--pa-cutout, var(--ts-surface))" stroke-width="3"/>
				<rect x="8.2" y="7.8" width="2.7" height="8.4" rx="1.2" fill="#fff"/>
				<rect x="13.1" y="7.8" width="2.7" height="8.4" rx="1.2" fill="#fff"/>
			</svg>
		</span>`;
	}
	if (state === "done") {
		const bs = badgeSizeFor(size);
		return `<span class="pa-av__badge pa-av__badge--bottom" style="--pa-badge-size:${bs}px" aria-hidden="true">
			<svg viewBox="0 0 24 24">
				<circle cx="12" cy="12" r="9.5" fill="#00a240" stroke="var(--pa-cutout, var(--ts-surface))" stroke-width="3"/>
				<path d="M7.6 12.2 l3 3 l5.8 -6" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
			</svg>
		</span>`;
	}
	if (state === "planning") {
		const ts = topBadgeSizeFor(size);
		return `<span class="pa-av__badge pa-av__badge--top" style="--pa-top-badge-size:${ts}px" aria-hidden="true">
			<svg viewBox="0 0 24 24">
				<circle class="pa-dot-1" cx="9" cy="15.5" r="3" fill="#a8a8a8" stroke="var(--pa-cutout, var(--ts-surface))" stroke-width="1.6"/>
				<circle class="pa-dot-2" cx="16.5" cy="8.5" r="4.2" fill="#a8a8a8" stroke="var(--pa-cutout, var(--ts-surface))" stroke-width="1.6"/>
			</svg>
		</span>`;
	}
	if (state === "dropped") {
		const ts = topBadgeSizeFor(size);
		return `<span class="pa-av__badge pa-av__badge--top" style="--pa-top-badge-size:${ts}px" aria-hidden="true">
			<svg viewBox="0 0 24 24">
				<text class="pa-z-1" x="5" y="18" font-family="IBM Plex Sans,system-ui,sans-serif" font-size="13" font-weight="700" fill="#8f8f8f" stroke="var(--pa-cutout, var(--ts-surface))" stroke-width="2.2" paint-order="stroke">z</text>
				<text class="pa-z-2" x="14" y="10" font-family="IBM Plex Sans,system-ui,sans-serif" font-size="9.5" font-weight="700" fill="#b4b4b4" stroke="var(--pa-cutout, var(--ts-surface))" stroke-width="2" paint-order="stroke">z</text>
			</svg>
		</span>`;
	}
	return "";
}

function renderPortrait({ slug, size = 64, option = "a", crop = "head", state = "idle", animated = false }) {
	const cropInfo = CROPS[slug];
	if (!cropInfo) throw new Error(`Unknown mascot slug: ${slug}`);
	const isSmallCrop = size < 64;
	const effectiveCrop = isSmallCrop ? (crop === "bust" ? "bust" : "head") : "full";
	const isSmall = size <= 24;
	const src = isSmallCrop ? `${PORTRAIT_REL}/${slug}-640.webp` : `${PORTRAIT_REL}/${slug}-320.webp`;
	const n = isSmallCrop ? cropInfo[effectiveCrop].normalized : null;
	const imgStyle = n
		? `style="--crop-x:${n.x};--crop-y:${n.y};--crop-w:${n.width};--crop-h:${n.height}"`
		: "";
	const attrs = [
		`class="pa-av"`,
		`style="--pa-size:${size}px"`,
		`data-slug="${slug}"`,
		`data-size="${size}"`,
		`data-crop="${effectiveCrop}"`,
		`data-option="${option}"`,
		`data-state="${state}"`,
		isSmall ? `data-small=""` : "",
		animated ? `data-animated=""` : "",
		`role="img"`,
		`aria-label="${cropInfo.name}, ${state}"`,
	]
		.filter(Boolean)
		.join(" ");

	return `<span ${attrs}>
		<span class="pa-av__motion">
			<span class="pa-av__frame">
				<span class="pa-av__crop" dir="ltr">
					<img class="pa-av__img" src="${src}" alt="" ${imgStyle} loading="eager" decoding="sync">
				</span>
			</span>
		</span>
		${renderBadge(state, size, animated)}
	</span>`;
}

// Bilingual helper
const bi = (en, ar) => `<span class="l-en">${en}</span><span class="l-ar">${ar}</span>`;

// ---------------------------------------------------------------------------
// Shared HTML shell with live Theme + Locale switches & URL param support
// ---------------------------------------------------------------------------

const NAV_LINKS = [
	{ file: "index.html", en: "Overview", ar: "نظرة عامة" },
	{ file: "crops.html", en: "1. Crops", ar: "١. القصّ" },
	{ file: "small-sizes.html", en: "2. Small sizes", ar: "٢. الأحجام الصغيرة" },
	{ file: "badges.html", en: "3. Badges", ar: "٣. الشارات" },
	{ file: "motion.html", en: "4. Motion", ar: "٤. الحركة" },
	{ file: "in-context.html", en: "5. In context", ar: "٥. في السياق" },
];

function pageShell({ file, titleEn, titleAr, eyebrowEn, eyebrowAr, leadEn, leadAr, extraControls = "", body, script = "" }) {
	const navHtml = NAV_LINKS.map(
		(l) => `<a href="${l.file}"${l.file === file ? ' aria-current="page"' : ""}>${bi(l.en, l.ar)}</a>`,
	).join("");

	return `<!doctype html>
<html lang="en" dir="ltr" data-theme="light">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${titleEn} — Portrait squadmate comps (D56)</title>
<style>${BASE_CSS}\n${COMP_CSS}</style>
</head>
<body>
<header class="pa-header">
	<div class="pa-header__inner">
		<nav class="pa-nav" aria-label="Comp pages">${navHtml}</nav>
		<div class="pa-controls">
			${extraControls}
			<button type="button" class="pa-btn" id="pa-locale" aria-pressed="false">${bi("العربية", "English")}</button>
			<button type="button" class="pa-btn" id="pa-theme" aria-pressed="false">${tsIcon("moon", 14)} ${bi("Dark", "داكن")}</button>
		</div>
	</div>
</header>
<main class="pa-main">
	<div class="pa-eyebrow">${bi(eyebrowEn, eyebrowAr)}</div>
	<h1 class="pa-h1">${bi(titleEn, titleAr)}</h1>
	<p class="pa-lead">${bi(leadEn, leadAr)}</p>
	${body}
</main>
<script>
(function(){
	const html = document.documentElement;
	const params = new URLSearchParams(location.search);
	const locBtn = document.getElementById("pa-locale");
	const themeBtn = document.getElementById("pa-theme");

	function applyLocale(loc) {
		const isAr = loc === "ar";
		html.lang = isAr ? "ar" : "en";
		html.dir = isAr ? "rtl" : "ltr";
		locBtn.setAttribute("aria-pressed", String(isAr));
	}
	function applyTheme(t) {
		const isDark = t === "dark";
		html.dataset.theme = isDark ? "dark" : "light";
		themeBtn.setAttribute("aria-pressed", String(isDark));
	}
	if (params.get("locale") === "ar") applyLocale("ar");
	if (params.get("theme") === "dark") applyTheme("dark");

	locBtn.addEventListener("click", () => applyLocale(html.lang === "ar" ? "en" : "ar"));
	themeBtn.addEventListener("click", () => applyTheme(html.dataset.theme === "dark" ? "light" : "dark"));
})();
${script}
</script>
</body>
</html>`;
}

// ---------------------------------------------------------------------------
// Page 0: Overview (index.html)
// ---------------------------------------------------------------------------

const indexPage = pageShell({
	file: "index.html",
	eyebrowEn: "PLAN.md D56 · Design comps",
	eyebrowAr: "PLAN.md D56 · نماذج التصميم",
	titleEn: "Portrait squadmates everywhere",
	titleAr: "صور أعضاء الفريق في كل مكان",
	leadEn:
		"Static HTML comps for how the 13 v2 portraits work as avatars, state badges, and whole-image motion across tensquads and بنّاء. Every page supports English/Arabic and light/dark switches.",
	leadAr:
		"نماذج HTML ثابتة لكيفية عمل صور الفريق الـ ١٣ كأيقونات شخصية، وشارات حالة، وحركة للصورة كاملة عبر tensquads وبنّاء. تدعم كل صفحة التبديل بين العربية والإنجليزية والوضعين الفاتح والداكن.",
	body: `
		<div class="pa-note">
			<span class="pa-pill pa-pill--success">${bi("Approved · 2026-12-08", "معتمد · 2026-12-08")}</span>
			<span>${bi("Moe chose Bust below 64 px and Option A at 64 px and up, and approved the motion, on 2026-12-08 (PLAN.md D56).", "اختار Moe قصّ الصدر لأقل من ٦٤ بكسل والخيار أ عند ٦٤ بكسل فأعلى، واعتمد الحركة، في 2026-12-08 (PLAN.md D56).")}</span>
		</div>
		<div class="pa-index-grid">
			<a class="pa-card pa-index-card" href="crops.html">
				<span class="pa-pill">${bi("13 mascots · Bust (Chosen), Head (Not chosen) & Full", "١٣ شخصية · الصدر (مختار)، الرأس (غير مختار)، وكامل")}</span>
				<h2>${bi("1. Crops", "١. القصّ")}</h2>
				<p>${bi("Bust (chosen) and Head (not chosen) crops under 64 px side by side, plus whole-mascot frames at 64 px and up, with exact boxes in portrait-crops.json.", "قصّ الصدر (مختار) والرأس (غير مختار) لأقل من ٦٤ بكسل جنباً إلى جنب، وإطار الشخصية الكاملة من ٦٤ بكسل فأعلى، مع الإحداثيات في portrait-crops.json.")}</p>
			</a>
			<a class="pa-card pa-index-card" href="small-sizes.html">
				<span class="pa-pill pa-pill--success">${bi("Chosen: Bust (<64 px) & Option A (≥64 px)", "المختار: الصدر (<٦٤) والخيار أ (≥٦٤)")}</span>
				<h2>${bi("2. Small sizes & Option A vs B", "٢. الأحجام الصغيرة والخيار أ مقابل ب")}</h2>
				<p>${bi("Decision record: look-alike strip for all 13 mascots, Bust (chosen) vs Head (not chosen) at 20–48 px, and Option A (chosen) vs Option B (not chosen) at 64–160 px.", "سجل القرار: شريط مقارنة الشخصيات الـ ١٣، والصدر (مختار) مقابل الرأس (غير مختار) عند ٢٠–٤٨ بكسل، والخيار أ (مختار) مقابل الخيار ب (غير مختار) عند ٦٤–١٦٠ بكسل.")}</p>
			</a>
			<a class="pa-card pa-index-card" href="badges.html">
				<span class="pa-pill">${bi("10 states · clamped scale", "١٠ حالات · مقياس محدود")}</span>
				<h2>${bi("3. State badges", "٣. شارات الحالة")}</h2>
				<p>${bi("All 10 agent states with today's shapes and colours from draw.ts, kept legible down to 20 px and 24 px.", "جميع الحالات العشر بأشكالها وألوانها الحالية من draw.ts مع الحفاظ على وضوحها حتى ٢٠ و٢٤ بكسل.")}</p>
			</a>
			<a class="pa-card pa-index-card" href="motion.html">
				<span class="pa-pill">${bi("D33 + D56 spec", "مواصفات D33 + D56")}</span>
				<h2>${bi("4. Whole-portrait motion", "٤. حركة الصورة الكاملة")}</h2>
				<p>${bi("One CSS animation per state for portrait and badge, full timing table, 24 px badge-only rule, and reduced-motion toggle.", "حركة CSS لكل حالة للصورة والشارة، وجدول التوقيت الكامل، وقاعدة ٢٤ بكسل، ومفتاح تقليل الحركة.")}</p>
			</a>
			<a class="pa-card pa-index-card" href="in-context.html">
				<span class="pa-pill">${bi("6 surfaces · 1440 & 390 px", "٦ واجهات · ١٤٤٠ و٣٩٠ بكسل")}</span>
				<h2>${bi("5. In context", "٥. في السياق")}</h2>
				<p>${bi("Sidebar rows, AvatarStack, RecordTable agent header, RunWaterfall, ApprovalCard, and Chat thinking row in Option A and Option B.", "صفوف الشريط الجانبي، ومكدّس الصور، ورأس عمود الوكيل في RecordTable، وRunWaterfall، وبطاقة الموافقة، وصف التفكير في المحادثة.")}</p>
			</a>
		</div>
	`,
});

// ---------------------------------------------------------------------------
// Page 1: Crops (crops.html)
// ---------------------------------------------------------------------------

const SMALL_SIZES = [20, 24, 32, 40, 48];
const LARGE_SIZES = [64, 96, 160];
const ALL_SIZES = [...SMALL_SIZES, ...LARGE_SIZES];

const cropsRows = MASCOTS.map((m) => {
	const slug = m.name.toLowerCase();
	const c = CROPS[slug];
	const h = c.head.pixels;
	const hn = c.head.normalized;
	const b = c.bust.pixels;
	const bn = c.bust.normalized;

	const headCells = SMALL_SIZES.map(
		(s) => `<td class="pa-size-cell">${renderPortrait({ slug, size: s, option: "b", crop: "head" })}</td>`,
	).join("");
	const bustCells = SMALL_SIZES.map(
		(s) => `<td class="pa-size-cell">${renderPortrait({ slug, size: s, option: "b", crop: "bust" })}</td>`,
	).join("");
	const fullCells = LARGE_SIZES.map(
		(s) => `<td class="pa-size-cell" rowspan="2">${renderPortrait({ slug, size: s, option: "a" })}</td>`,
	).join("");

	return `<tr class="pa-crop-head-row">
		<td rowspan="2">
			<div class="pa-mate-meta">
				<strong>${bi(m.name, AR_NAMES[slug])}</strong>
				<span>${bi(m.role, AR_ROLES[m.role] ?? m.role)}</span>
			</div>
		</td>
		<td>
			<div class="pa-mate-meta">
				<span><span class="pa-crop-tag">${bi("Head · Not chosen", "رأس · غير مختار")}</span></span>
				<span class="pa-box-spec">${h.x}, ${h.y}, ${h.width}×${h.height}</span>
				<span class="pa-box-spec">(${hn.x}, ${hn.y}, ${hn.width}, ${hn.height})</span>
			</div>
		</td>
		${headCells}
		${fullCells}
	</tr>
	<tr class="pa-crop-bust-row">
		<td>
			<div class="pa-mate-meta">
				<span><span class="pa-crop-tag pa-crop-tag--bust">${bi("Bust · Chosen", "صدر · مختار")}</span></span>
				<span class="pa-box-spec">${b.x}, ${b.y}, ${b.width}×${b.height}</span>
				<span class="pa-box-spec">(${bn.x}, ${bn.y}, ${bn.width}, ${bn.height})</span>
			</div>
		</td>
		${bustCells}
	</tr>`;
}).join("");

const cropsPage = pageShell({
	file: "crops.html",
	eyebrowEn: "1 of 5 · Crops",
	eyebrowAr: "١ من ٥ · القصّ",
	titleEn: "Head crops, bust crops, and whole-mascot frames",
	titleAr: "قصّ الرأس وقصّ الصدر وإطارات الشخصية الكاملة",
	leadEn:
		"Below 64 px every crop is clipped to a circle. Each mascot has both a tight Head crop (face fills the circle) and a Bust crop (whole top silhouette with a small margin above, face near centre, chest at bottom, inside a round --ts-surface-secondary tile). At 64 px and up the full portrait renders from the 320 px WebP. Exact normalized and master-pixel boxes for head, bust, and full are written to portrait-crops.json.",
	leadAr:
		"أقل من ٦٤ بكسل يُقص كل إطار داخل دائرة. لكل شخصية قصّ رأس ضيّق (يملأ الوجه الدائرة) وقصّ صدر (يحفظ كامل الشكل العلوي بهامش صغير فوقه، والوجه قرب المنتصف، والحافة السفلية عند الصدر، داخل دائرة بلون --ts-surface-secondary). عند ٦٤ بكسل فأعلى تظهر الشخصية كاملة من ملف 320 WebP. الإحداثيات محفوظة في portrait-crops.json.",
	body: `
		<div class="pa-table-wrap">
			<table class="pa-table">
				<thead>
					<tr>
						<th>${bi("Squadmate", "العضو")}</th>
						<th>${bi("Crop & box (master px / norm)", "القصّ والإطار (بكسل الأصل / نسبي)")}</th>
						${SMALL_SIZES.map((s) => `<th class="pa-size-cell">${s} px<br><span style="font-weight:400">${bi("head / bust", "رأس / صدر")}</span></th>`).join("")}
						${LARGE_SIZES.map((s) => `<th class="pa-size-cell">${s} px<br><span style="font-weight:400">${bi("full", "كامل")}</span></th>`).join("")}
					</tr>
				</thead>
				<tbody>${cropsRows}</tbody>
			</table>
		</div>
	`,
});

// ---------------------------------------------------------------------------
// Page 2: Small sizes — Look-alike strip, Head vs Bust (20–48 px), A vs B (64–160 px)
// ---------------------------------------------------------------------------

const SAMPLE_SLUGS = ["petra", "pisa", "kyoto", "zurich", "giza", "delphi", "alexandria", "venice"];

function lookAlikeStrip() {
	const headers = MASCOTS.map((m) => {
		const slug = m.name.toLowerCase();
		return `<div class="pa-look-alike__col-head">${bi(m.name, AR_NAMES[slug])}</div>`;
	}).join("");

	const makeRow = (size, crop) => {
		const tag =
			crop === "bust"
				? `<span class="pa-crop-tag pa-crop-tag--bust">${bi("Bust · Chosen", "صدر · مختار")}</span>`
				: `<span class="pa-crop-tag">${bi("Head · Not chosen", "رأس · غير مختار")}</span>`;
		const cells = MASCOTS.map((m) => {
			const slug = m.name.toLowerCase();
			return `<div class="pa-look-alike__cell">${renderPortrait({ slug, size, option: "b", crop })}</div>`;
		}).join("");
		return `<div class="pa-look-alike__row-label"><span>${size} px</span>${tag}</div>${cells}`;
	};

	return `<section class="pa-look-alike" id="pa-look-alike">
		<div class="pa-look-alike__head">
			<h3>${bi("All 13 mascots side by side — Head vs Bust at 24 px and 32 px", "الشخصيات الـ ١٣ في صف واحد — الرأس مقابل الصدر عند ٢٤ و٣٢ بكسل")}</h3>
			<p>${bi("Watch Petra vs Kyoto (coral) and Giza vs Angkor (orange): Bust keeps the finial, headset, pyramid peak and temple spire legible.", "لاحظ بترا مقابل كيوتو (المرجاني) والجيزة مقابل أنغكور (البرتقالي): يحفظ قصّ الصدر القمة والسماعة والهرم والبرج واضحة.")}</p>
		</div>
		<div class="pa-look-alike__grid">
			<div></div>
			${headers}
			${makeRow(24, "head")}
			${makeRow(24, "bust")}
			<div class="pa-look-alike__divider"></div>
			${makeRow(32, "head")}
			${makeRow(32, "bust")}
		</div>
	</section>`;
}

function smallCropPanel(crop, surfaceMod) {
	const isBust = crop === "bust";
	const title = isBust
		? bi("Bust (Chosen) — Whole top silhouette in round tile (--ts-surface-secondary)", "الصدر (مختار) — الشكل العلوي كاملاً داخل دائرة (--ts-surface-secondary)")
		: bi("Head (Not chosen) — Tight face crop clipped to circle", "الرأس (غير مختار) — قصّ ضيّق للوجه داخل دائرة");
	const surfaceTag =
		surfaceMod === "canvas"
			? bi("On --ts-canvas (Sidebar / ground)", "على --ts-canvas (الشريط الجانبي / الخلفية)")
			: bi("On --ts-surface (Card)", "على --ts-surface (بطاقة)");

	const sizeRows = SMALL_SIZES.map((s) => {
		const mates = SAMPLE_SLUGS.map((slug) => renderPortrait({ slug, size: s, option: "b", crop })).join("");
		return `<div class="pa-roster-row"><span class="pa-roster-row__label">${s} px</span>${mates}</div>`;
	}).join("");

	return `<section class="pa-surface-box${surfaceMod === "canvas" ? " pa-surface-box--canvas" : ""}">
		<div class="pa-surface-box__head">
			<h3>${title}</h3>
			<span class="pa-pill">${surfaceTag}</span>
		</div>
		${sizeRows}
	</section>`;
}

function largeOptionPanel(option, surfaceMod) {
	const isA = option === "a";
	const title = isA
		? bi("Option A (Chosen) — Cut-out, no tile", "الخيار أ (مختار) — صورة مقصوصة بلا خلفية")
		: bi("Option B (Not chosen) — Round tile (--ts-surface-secondary)", "الخيار ب (غير مختار) — دائرة بلون --ts-surface-secondary");
	const surfaceTag =
		surfaceMod === "canvas"
			? bi("On --ts-canvas (Sidebar / ground)", "على --ts-canvas (الشريط الجانبي / الخلفية)")
			: bi("On --ts-surface (Card)", "على --ts-surface (بطاقة)");

	const sizeRows = LARGE_SIZES.map((s) => {
		const count = s >= 160 ? 3 : s >= 96 ? 4 : 6;
		const mates = SAMPLE_SLUGS.slice(0, count)
			.map((slug) => renderPortrait({ slug, size: s, option }))
			.join("");
		return `<div class="pa-roster-row"><span class="pa-roster-row__label">${s} px</span>${mates}</div>`;
	}).join("");

	return `<section class="pa-surface-box${surfaceMod === "canvas" ? " pa-surface-box--canvas" : ""}">
		<div class="pa-surface-box__head">
			<h3>${title}</h3>
			<span class="pa-pill">${surfaceTag}</span>
		</div>
		${sizeRows}
	</section>`;
}

const smallSizesPage = pageShell({
	file: "small-sizes.html",
	eyebrowEn: "2 of 5 · Decision record (Bust & Option A chosen)",
	eyebrowAr: "٢ من ٥ · سجل القرار (اختير الصدر والخيار أ)",
	titleEn: "Small sizes (Bust vs Head) and large tiles (Option A vs B)",
	titleAr: "الأحجام الصغيرة (الصدر مقابل الرأس) والكبيرة (الخيار أ مقابل ب)",
	leadEn:
		"Moe chose Bust below 64 px and Option A at 64 px and up, and approved the motion, on 2026-12-08 (PLAN.md D56). Head and Option B remain below labeled Not chosen as the record of the choice. Switch light and dark in the header to inspect contrast.",
	leadAr:
		"اختار Moe قصّ الصدر لأقل من ٦٤ بكسل والخيار أ عند ٦٤ بكسل فأعلى، واعتمد الحركة، في 2026-12-08 (PLAN.md D56). يبقى قصّ الرأس والخيار ب أدناه بوسم «غير مختار» كسجل للقرار. بدّل الفاتح والداكن في الأعلى لفحص التباين.",
	body: `
		<h2 class="pa-h2">${bi("Look-alike strip (all 13 mascots at 24 px and 32 px)", "شريط مقارنة الشخصيات المتشابهة (الـ ١٣ شخصية عند ٢٤ و٣٢ بكسل)")}</h2>
		${lookAlikeStrip()}

		<h2 class="pa-h2">${bi("Decision 1 · Small sizes (20–48 px): Head (Not chosen) vs Bust (Chosen) on Card (--ts-surface)", "القرار ١ · الأحجام الصغيرة (٢٠–٤٨ بكسل): الرأس (غير مختار) مقابل الصدر (مختار) على البطاقة (--ts-surface)")}</h2>
		<div class="pa-compare-grid">
			${smallCropPanel("head", "surface")}
			${smallCropPanel("bust", "surface")}
		</div>

		<h2 class="pa-h2">${bi("Small sizes (20–48 px): Head (Not chosen) vs Bust (Chosen) on ground and Sidebar (--ts-canvas)", "الأحجام الصغيرة (٢٠–٤٨ بكسل): الرأس (غير مختار) مقابل الصدر (مختار) على الخلفية والشريط الجانبي (--ts-canvas)")}</h2>
		<div class="pa-compare-grid">
			${smallCropPanel("head", "canvas")}
			${smallCropPanel("bust", "canvas")}
		</div>

		<h2 class="pa-h2">${bi("Decision 2 · Large sizes (64, 96, 160 px): Option A (Chosen) vs Option B (Not chosen)", "القرار ٢ · الأحجام الكبيرة (٦٤ و٩٦ و١٦٠ بكسل): الخيار أ (مختار) مقابل الخيار ب (غير مختار)")}</h2>
		<div class="pa-note">
			<span class="pa-pill pa-pill--info">${bi("64 px and up only", "٦٤ بكسل فأعلى فقط")}</span>
			<span>${bi("Options A and B differ only at 64 px and up. Below 64 px a crop is always clipped to a circle.", "يختلف الخياران أ وب فقط عند ٦٤ بكسل فأعلى. أقل من ٦٤ بكسل يُقص الإطار دائماً داخل دائرة.")}</span>
		</div>
		<div class="pa-compare-grid">
			${largeOptionPanel("a", "surface")}
			${largeOptionPanel("b", "surface")}
		</div>
		<div style="block-size:var(--ts-space-4)"></div>
		<div class="pa-compare-grid">
			${largeOptionPanel("a", "canvas")}
			${largeOptionPanel("b", "canvas")}
		</div>
	`,
});

// ---------------------------------------------------------------------------
// Page 3: Badges (badges.html)
// ---------------------------------------------------------------------------

const badgeRows = STATES.map((st, idx) => {
	const slug = MASCOTS[idx % MASCOTS.length].name.toLowerCase();
	const cells = ALL_SIZES.map(
		(s) => `<td class="pa-size-cell">${renderPortrait({ slug, size: s, option: "b", state: st.id })}</td>`,
	).join("");
	return `<tr>
		<td>
			<div class="pa-mate-meta">
				<strong>${bi(st.en, st.ar)}</strong>
				<span class="pa-code">${st.id}</span>
				<span>${st.badge === "none" ? bi("No badge (motion + label)", "بلا شارة (حركة + نص)") : bi("Badge from draw.ts", "شارة من draw.ts")}</span>
			</div>
		</td>
		${cells}
	</tr>`;
}).join("");

const badgesPage = pageShell({
	file: "badges.html",
	eyebrowEn: "3 of 5 · State badges",
	eyebrowAr: "٣ من ٥ · شارات الحالة",
	titleEn: "All ten states across every size",
	titleAr: "جميع الحالات العشر عبر كل الأحجام",
	leadEn:
		"Every state keeps the exact badge shapes and status colours from packages/ui/src/squadmates/draw.ts (and IBM Plex Sans for the sleep 'z' marks per D56). To keep badges legible at 20 px and 24 px, badge diameter uses a clamped scale (10 px at 20 px, 11 px at 24 px, 13 px at 32 px, 14 px at 40 px, 16 px at 48 px, 18 px at 64 px, 24 px at 96 px, 36 px at 160 px) with a 2 px surface cutout stroke overhanging the inline-end corner by 2 px so the face stays clear.",
	leadAr:
		"تحافظ كل حالة على أشكال الشارات وألوانها الحالية من draw.ts (مع خط IBM Plex Sans لعلامتي النوم z وفق D56). وللحفاظ على وضوح الشارة عند ٢٠ و٢٤ بكسل، يُضبط قطر الشارة بمقياس محدود (١٠ بكسل عند ٢٠، و١١ عند ٢٤، و١٣ عند ٣٢، و١٤ عند ٤٠، و١٦ عند ٤٨، و١٨ عند ٦٤، و٢٤ عند ٩٦، و٣٦ عند ١٦٠) مع إطار فصل بسمك ٢ بكسل.",
	body: `
		<div class="pa-table-wrap">
			<table class="pa-table">
				<thead>
					<tr>
						<th>${bi("State", "الحالة")}</th>
						${ALL_SIZES.map((s) => `<th class="pa-size-cell">${s} px<br><span style="font-weight:400">${badgeSizeFor(s)} px ${bi("badge", "شارة")}</span></th>`).join("")}
					</tr>
				</thead>
				<tbody>${badgeRows}</tbody>
			</table>
		</div>
		<h2 class="pa-h2">${bi("Badge legibility close-up (20 px and 24 px, Bust (Chosen) vs Head (Not chosen))", "تفحص وضوح الشارة (٢٠ و٢٤ بكسل، الصدر (مختار) مقابل الرأس (غير مختار))")}</h2>
		<p class="pa-sub">${bi("All five badged states shown at 20 px and 24 px in the Bust (Chosen) crop and the Head (Not chosen) crop.", "الحالات الخمس ذات الشارات بحجم ٢٠ و٢٤ بكسل بقصّ الصدر (مختار) وقصّ الرأس (غير مختار).")}</p>
		<div class="pa-compare-grid">
			${["bust", "head"]
				.map(
					(crop) => `<section class="pa-card">
				<div class="pa-surface-box__head">
					<h3>${crop === "bust" ? bi("Bust · Chosen — round tile", "صدر · مختار — دائرة خلفية") : bi("Head · Not chosen", "رأس · غير مختار")}</h3>
				</div>
				<div class="pa-size-strip">
					${["planning", "done", "blocked", "escalated", "dropped"]
						.map((st) =>
							[20, 24]
								.map(
									(s) =>
										`<figure class="pa-size-item" style="margin:0">${renderPortrait({ slug: "petra", size: s, crop, state: st })}<figcaption>${st} · ${s}</figcaption></figure>`,
								)
								.join(""),
						)
						.join("")}
				</div>
			</section>`,
				)
				.join("")}
		</div>
	`,
});

// ---------------------------------------------------------------------------
// Page 4: Motion (motion.html)
// ---------------------------------------------------------------------------

const motionCards = STATES.map((st, idx) => {
	const slug = MASCOTS[idx % MASCOTS.length].name.toLowerCase();
	return `<article class="pa-card pa-state-card">
		<div class="pa-stage">${renderPortrait({ slug, size: 96, option: "a", state: st.id, animated: true })}</div>
		<div style="display:flex;align-items:center;justify-content:space-between;gap:var(--ts-space-2)">
			<h3>${bi(st.en, st.ar)}</h3>
			<span class="pa-pill">${bi(st.kindEn, st.kindAr)}</span>
		</div>
		<p>${bi(st.whyEn, st.whyAr)}</p>
		<p><span class="pa-code">${st.duration}</span></p>
	</article>`;
}).join("");

const motionSpecRows = STATES.map(
	(st) => `<tr>
		<td><strong>${bi(st.en, st.ar)}</strong> <span class="pa-code">${st.id}</span></td>
		<td>${bi(st.kindEn, st.kindAr)}</td>
		<td><span class="pa-code">${st.duration}</span></td>
		<td><span class="pa-code">${st.easing}</span></td>
		<td>${st.portraitKeyframes}</td>
		<td>${st.badgeKeyframes}</td>
	</tr>`,
).join("");

const motionPage = pageShell({
	file: "motion.html",
	eyebrowEn: "4 of 5 · Motion spec (D33 + D56)",
	eyebrowAr: "٤ من ٥ · مواصفات الحركة (D33 + D56)",
	titleEn: "Whole-portrait motion per state",
	titleAr: "حركة الصورة الكاملة لكل حالة",
	leadEn:
		"One CSS animation per state moves the whole portrait and its badge. Calm states loop over 3–7 s; busy states every 0.5–1.6 s; only Escalated is loud; Done plays once on entry; one performer at a time in a list; at 24 px and below only the badge moves; under reduced motion nothing moves.",
	leadAr:
		"حركة CSS واحدة لكل حالة تحرّك الصورة كاملة مع شارتها. الحالات الهادئة تتكرر كل ٣–٧ ثوانٍ، والنشطة كل ٠٫٥–١٫٦ ثانية، وحالة بانتظار قرارك هي العاجلة الوحيدة، وحالة تم تعمل مرة واحدة عند الدخول، وعضو واحد فقط يتحرك في القائمة، وعند ٢٤ بكسل فأقل تتحرك الشارة فقط، ومع تقليل الحركة يتوقف كل شيء.",
	extraControls: `
		<button type="button" class="pa-btn" id="pa-replay">${bi("Replay one-shots", "إعادة الحركات الفردية")}</button>
		<button type="button" class="pa-btn" id="pa-reduce" aria-pressed="false">${bi("Reduced motion", "تقليل الحركة")}</button>
		<button type="button" class="pa-btn" id="pa-pause" aria-pressed="false">${bi("Pause", "إيقاف مؤقت")}</button>
	`,
	body: `
		<div class="pa-state-grid">${motionCards}</div>

		<h2 class="pa-h2">${bi("Size rule: 24 px and below moves only the badge", "قاعدة الحجم: ٢٤ بكسل فأقل تحرّك الشارة فقط")}</h2>
		<p class="pa-sub">${bi("Compare Running (no badge, still at 24 px) and Escalated / Planning (badge animates, portrait stays calm at 24 px and 20 px).", "قارن بين قيد العمل (ساكن عند ٢٤ بكسل) وبانتظار قرارك وتخطيط (تتحرك الشارة فقط عند ٢٤ و٢٠ بكسل).")}</p>
		<div class="pa-card">
			<div class="pa-size-strip">
				${[
					{ slug: "petra", state: "running", size: 64 },
					{ slug: "petra", state: "running", size: 32 },
					{ slug: "petra", state: "running", size: 24 },
					{ slug: "zurich", state: "escalated", size: 64 },
					{ slug: "zurich", state: "escalated", size: 24 },
					{ slug: "zurich", state: "escalated", size: 20 },
					{ slug: "kyoto", state: "planning", size: 64 },
					{ slug: "kyoto", state: "planning", size: 24 },
				]
					.map(
						(x) =>
							`<figure class="pa-size-item" style="margin:0">${renderPortrait({ slug: x.slug, size: x.size, option: "b", state: x.state, animated: true })}<figcaption>${x.state} · ${x.size} px</figcaption></figure>`,
					)
					.join("")}
			</div>
		</div>

		<h2 class="pa-h2">${bi("Motion specification table", "جدول مواصفات الحركة")}</h2>
		<p class="pa-sub">${bi("State transitions crossfade out over var(--ts-duration-exit) (120 ms) var(--ts-ease-exit) and in over var(--ts-duration-enter) (240 ms) var(--ts-ease-enter). Transform origin is 50% 86% for full portraits and 50% 65% for head crops.", "الانتقال بين الحالات يستخدم تلاشي خروج ١٢٠ مللي ثانية ودخول ٢٤٠ مللي ثانية. محور التحويل 50% 86% للصورة الكاملة و50% 65% لقصّ الرأس.")}</p>
		<div class="pa-table-wrap">
			<table class="pa-table">
				<thead>
					<tr>
						<th>${bi("State", "الحالة")}</th>
						<th>${bi("Type", "النوع")}</th>
						<th>${bi("Duration", "المدة")}</th>
						<th>${bi("Easing", "التسارع")}</th>
						<th>${bi("Portrait keyframes", "حركة الصورة")}</th>
						<th>${bi("Badge keyframes", "حركة الشارة")}</th>
					</tr>
				</thead>
				<tbody>${motionSpecRows}</tbody>
			</table>
		</div>
	`,
	script: `
(function(){
	const params = new URLSearchParams(location.search);
	const replay = document.getElementById("pa-replay");
	const reduce = document.getElementById("pa-reduce");
	const pause = document.getElementById("pa-pause");

	function setReduce(on) {
		document.body.classList.toggle("pa-reduce", on);
		reduce.setAttribute("aria-pressed", String(on));
	}
	function setPause(on) {
		document.body.classList.toggle("pa-paused", on);
		pause.setAttribute("aria-pressed", String(on));
	}
	if (params.get("reduced") === "1") setReduce(true);

	reduce.addEventListener("click", () => setReduce(!document.body.classList.contains("pa-reduce")));
	pause.addEventListener("click", () => setPause(!document.body.classList.contains("pa-paused")));
	replay.addEventListener("click", () => {
		document.querySelectorAll('.pa-av[data-state="done"], .pa-av[data-state="sentback"]').forEach((el) => {
			el.removeAttribute("data-animated");
			void el.offsetWidth;
			el.setAttribute("data-animated", "");
		});
	});
})();
`,
});

// ---------------------------------------------------------------------------
// Page 5: In context (in-context.html)
// ---------------------------------------------------------------------------

function renderContextColumn(opt) {
	const label =
		opt === "a"
			? bi("Option A (Chosen) — no tile at 64 px and up", "الخيار أ (مختار) — بلا خلفية من ٦٤ بكسل فأعلى")
			: bi("Option B (Not chosen) — round tile at 64 px and up", "الخيار ب (غير مختار) — دائرة خلفية من ٦٤ بكسل فأعلى");
	const colCls = opt === "a" ? "pa-ctx-col--a" : "pa-ctx-col--b";

	// 1. Sidebar rows (40 px featured Petra + 28 px squad rows)
	const sidebarHtml = `<div class="pa-mock-sidebar">
		<div class="pa-mock-sidebar__section">${bi("Squad", "الفريق")}</div>
		<div class="pa-mock-agent-row pa-mock-agent-row--active">
			${renderPortrait({ slug: "petra", size: 40, option: opt, crop: "bust", state: "idle" })}
			<div class="pa-mock-agent-row__info">
				<span class="pa-mock-agent-row__name">${bi("Petra", "بترا")}</span>
				<span class="pa-mock-agent-row__role">${bi("Lead", "القائدة")}</span>
			</div>
			<span class="pa-dot-online" aria-label="Online"></span>
		</div>
		${[
			{ slug: "pisa", en: "Pisa", ar: "بيزا", roleEn: "Orders", roleAr: "الطلبات", on: true },
			{ slug: "kyoto", en: "Kyoto", ar: "كيوتو", roleEn: "Support", roleAr: "الدعم", on: true },
			{ slug: "rio", en: "Rio", ar: "ريو", roleEn: "Marketing", roleAr: "التسويق", on: true },
			{ slug: "zurich", en: "Zurich", ar: "زيورخ", roleEn: "Finance", roleAr: "المالية", on: false },
		]
			.map(
				(r) => `<div class="pa-mock-agent-row">
			${renderPortrait({ slug: r.slug, size: 28, option: opt, crop: "bust", state: "idle" })}
			<div class="pa-mock-agent-row__info">
				<span class="pa-mock-agent-row__name">${bi(r.en, r.ar)}</span>
				<span class="pa-mock-agent-row__role">${bi(r.roleEn, r.roleAr)}</span>
			</div>
			<span class="${r.on ? "pa-dot-online" : "pa-dot-offline"}"></span>
		</div>`,
			)
			.join("")}
	</div>`;

	// 2. AvatarStack
	const stackHtml = `<div class="pa-card">
		<div class="pa-mock-stack-bar">
			<div>
				<div class="pa-mock-approval__title">${bi("Store launch squad", "فريق إطلاق المتجر")}</div>
				<div class="pa-mock-approval__meta">${bi("7 squadmates assigned · 5 online", "٧ أعضاء معيّنون · ٥ متصلون")}</div>
			</div>
			<div class="pa-mock-stack">
				${["petra", "pisa", "kyoto", "rio"]
					.map((slug) => `<span class="pa-mock-stack__item">${renderPortrait({ slug, size: 32, option: opt, crop: "bust", state: "idle" })}</span>`)
					.join("")}
				<span class="pa-mock-stack__more">${bi("+3", "+٣")}</span>
			</div>
		</div>
	</div>`;

	// 3. RecordTable agent header
	const rtHtml = `<div class="pa-mock-rt">
		<div class="pa-mock-rt__head">
			<strong style="color:var(--ts-text-emphasis)">${bi("Products", "المنتجات")}</strong>
			<span class="pa-pill">${bi("28 of 40 enriched", "٢٨ من ٤٠ مكتمل")}</span>
		</div>
		<table class="pa-mock-rt__table">
			<thead>
				<tr>
					<th>${bi("Product", "المنتج")}</th>
					<th>
						<div class="pa-mock-rt__agent-th">
							<span class="pa-mock-rt__agent-id">
								${renderPortrait({ slug: "alexandria", size: 24, option: opt, crop: "bust", state: "running", animated: true })}
								<span>${bi("Alexandria · SEO", "الإسكندرية · الوصف")}</span>
							</span>
							<span class="pa-pill pa-pill--info">${bi("Running", "قيد العمل")}</span>
						</div>
					</th>
				</tr>
			</thead>
			<tbody>
				<tr>
					<td>${bi("Linen overshirt", "قميص كتان")}</td>
					<td><span class="pa-pill pa-pill--success">${bi("Done", "تم")}</span></td>
				</tr>
				<tr>
					<td>${bi("Ceramic pour-over", "إبريق تقطير خزفي")}</td>
					<td><span class="pa-pill pa-pill--info">${bi("Running", "قيد العمل")}</span></td>
				</tr>
				<tr>
					<td>${bi("Woven tote bag", "حقيبة منسوجة")}</td>
					<td><span class="pa-pill pa-pill--danger">${bi("Failed · Retry", "فشل · إعادة")}</span></td>
				</tr>
			</tbody>
		</table>
	</div>`;

	// 4. RunWaterfall step list with ONE running step (one performer rule)
	const wfHtml = `<div class="pa-card pa-mock-wf">
		<div style="display:flex;align-items:center;justify-content:space-between;gap:var(--ts-space-2)">
			<strong style="color:var(--ts-text-emphasis)">${bi("Autumn catalog launch", "إطلاق كتالوج الخريف")}</strong>
			<span class="pa-pill pa-pill--info">${bi("1 running · 14m 20s", "١ قيد العمل · ١٤ د ٢٠ ث")}</span>
		</div>
		<div class="pa-mock-wf__row">
			<div class="pa-mock-wf__lane">
				${renderPortrait({ slug: "machu", size: 28, option: opt, crop: "bust", state: "done" })}
				<div>
					<div class="pa-mock-approval__title">${bi("Machu", "ماتشو")}</div>
					<div class="pa-mock-approval__meta">${bi("Price audit", "مراجعة الأسعار")}</div>
				</div>
			</div>
			<div class="pa-mock-wf__track"><span class="pa-mock-wf__bar pa-mock-wf__bar--done">${bi("6m 10s", "٦ د ١٠ ث")}</span></div>
		</div>
		<div class="pa-mock-wf__row">
			<div class="pa-mock-wf__lane">
				${renderPortrait({ slug: "petra", size: 28, option: opt, crop: "bust", state: "running", animated: true })}
				<div>
					<div class="pa-mock-approval__title">${bi("Petra", "بترا")}</div>
					<div class="pa-mock-approval__meta">${bi("Drafting copy", "كتابة النصوص")}</div>
				</div>
			</div>
			<div class="pa-mock-wf__track"><span class="pa-mock-wf__bar pa-mock-wf__bar--run">${bi("Running · 8m 10s", "قيد العمل · ٨ د ١٠ ث")}</span></div>
		</div>
		<div class="pa-mock-wf__row">
			<div class="pa-mock-wf__lane">
				${renderPortrait({ slug: "angkor", size: 28, option: opt, crop: "bust", state: "waiting" })}
				<div>
					<div class="pa-mock-approval__title">${bi("Angkor", "أنغكور")}</div>
					<div class="pa-mock-approval__meta">${bi("Publish page", "نشر الصفحة")}</div>
				</div>
			</div>
			<div class="pa-mock-wf__track"><span class="pa-mock-wf__bar pa-mock-wf__bar--wait">${bi("Queued", "في الانتظار")}</span></div>
		</div>
	</div>`;

	// 5. ApprovalCard
	const approvalHtml = `<div class="pa-card">
		<div class="pa-card--inset pa-mock-approval">
			<div class="pa-mock-approval__head">
				${renderPortrait({ slug: "zurich", size: 32, option: opt, crop: "bust", state: "escalated", animated: true })}
				<div style="flex:1;min-inline-size:0">
					<div class="pa-mock-approval__title">${bi("Issue refund for order #1048", "إصدار استرداد للطلب #1048")}</div>
					<div class="pa-mock-approval__meta">${bi("Zurich · $420.00 · Needs your approval", "زيورخ · ١٬٥٧٥٫٠٠ ر.س. · بانتظار موافقتك")}</div>
				</div>
			</div>
			<p style="margin:0;color:var(--ts-text-secondary)">${bi("Customer returned 2 damaged items. Photos verified by Kyoto.", "أعاد العميل قطعتين تالفتين. تحققت كيوتو من الصور.")}</p>
			<div class="pa-mock-approval__actions">
				<button type="button" class="pa-btn pa-btn--primary">${tsIcon("check", 14)} ${bi("Approve refund", "الموافقة على الاسترداد")}</button>
				<button type="button" class="pa-btn pa-btn--soft">${bi("Decline", "رفض")}</button>
			</div>
		</div>
	</div>`;

	// 6. Chat thinking row
	const chatHtml = `<div class="pa-card pa-mock-chat">
		<div class="pa-mock-chat__user">${bi("Check why Riyadh shipping took 4 days last week.", "تحقق من سبب استغراق شحن الرياض ٤ أيام الأسبوع الماضي.")}</div>
		<div class="pa-mock-chat__turn">
			${renderPortrait({ slug: "petra", size: 32, option: opt, crop: "bust", state: "idle" })}
			<div>
				<div class="pa-mock-approval__title">${bi("Petra", "بترا")}</div>
				<div style="color:var(--ts-text)">${bi("I asked Kyoto to pull the carrier tickets and Pisa to compare dispatch times.", "طلبت من كيوتو مراجعة تذاكر الشحن ومن بيزا مقارنة أوقات الإرسال.")}</div>
			</div>
		</div>
		<div class="pa-mock-chat__thinking">
			${renderPortrait({ slug: "kyoto", size: 24, option: opt, crop: "bust", state: "planning", animated: true })}
			<span>${bi("Kyoto is planning · checking 14 carrier tickets…", "كيوتو تخطط · فحص ١٤ تذكرة شحن…")}</span>
		</div>
	</div>`;

	return { colCls, label, sidebarHtml, stackHtml, rtHtml, wfHtml, approvalHtml, chatHtml };
}

const colA = renderContextColumn("a");
const colB = renderContextColumn("b");

function ctxSection(titleEn, titleAr, key) {
	return `
		<h2 class="pa-h2">${bi(titleEn, titleAr)}</h2>
		<div class="pa-ctx-pair">
			<div class="${colA.colCls}">
				<div class="pa-ctx-label"><span>${colA.label}</span></div>
				${colA[key]}
			</div>
			<div class="${colB.colCls}">
				<div class="pa-ctx-label"><span>${colB.label}</span></div>
				${colB[key]}
			</div>
		</div>
	`;
}

const CONTEXT_CROP_MAP = Object.fromEntries(
	Object.entries(CROPS).map(([slug, c]) => [
		slug,
		{ head: c.head.normalized, bust: c.bust.normalized },
	]),
);

const inContextPage = pageShell({
	file: "in-context.html",
	eyebrowEn: "5 of 5 · In context",
	eyebrowAr: "٥ من ٥ · في السياق",
	titleEn: "Portrait squadmates in product surfaces",
	titleAr: "صور أعضاء الفريق داخل واجهات المنتج",
	leadEn:
		"Six product contexts built with plain HTML and design tokens: Sidebar rows, AvatarStack, RecordTable agent header, RunWaterfall with one running performer, ApprovalCard, and the Chat thinking row. Defaults to Bust and Option A (chosen on 2026-12-08, PLAN.md D56). Use the header switches to inspect Head (Not chosen) or Option B (Not chosen).",
	leadAr:
		"ست واجهات من المنتج مبنية بـ HTML ورموز التصميم فقط: صفوف الشريط الجانبي، ومكدّس الصور، ورأس عمود الوكيل في RecordTable، وRunWaterfall مع عضو واحد متحرك، وبطاقة الموافقة، وصف التفكير في المحادثة. الإعداد الافتراضي هو الصدر والخيار أ (المعتمد في 2026-12-08، PLAN.md D56). استخدم أزرار التبديل في الأعلى لمعاينة الرأس (غير مختار) أو الخيار ب (غير مختار).",
	extraControls: `
		<button type="button" class="pa-btn" id="pa-crop-bust" aria-pressed="true">${bi("Bust", "صدر")}</button>
		<button type="button" class="pa-btn" id="pa-crop-head" aria-pressed="false">${bi("Head (Not chosen)", "رأس (غير مختار)")}</button>
		<span class="pa-controls-sep" aria-hidden="true"></span>
		<button type="button" class="pa-btn" id="pa-opt-a" aria-pressed="true">${bi("Option A", "الخيار أ")}</button>
		<button type="button" class="pa-btn" id="pa-opt-b" aria-pressed="false">${bi("Option B (Not chosen)", "الخيار ب (غير مختار)")}</button>
		<button type="button" class="pa-btn" id="pa-opt-both" aria-pressed="false">${bi("A & B", "أ و ب")}</button>
	`,
	body: [
		ctxSection("Sidebar rows (40 px featured, 28 px squad)", "صفوف الشريط الجانبي (٤٠ بكسل للقائدة، ٢٨ بكسل للفريق)", "sidebarHtml"),
		ctxSection("AvatarStack (32 px overlapping)", "مكدّس الصور (٣٢ بكسل متداخل)", "stackHtml"),
		ctxSection("RecordTable agent header (24 px)", "رأس عمود الوكيل في RecordTable (٢٤ بكسل)", "rtHtml"),
		ctxSection("RunWaterfall step list (28 px, one running performer)", "قائمة خطوات RunWaterfall (٢٨ بكسل، متحرك واحد)", "wfHtml"),
		ctxSection("ApprovalCard (32 px, escalated)", "بطاقة الموافقة (٣٢ بكسل، بانتظار قرارك)", "approvalHtml"),
		ctxSection("Chat thinking row (32 px reply, 24 px planning)", "صف التفكير في المحادثة (٣٢ بكسل للرد، ٢٤ بكسل للتخطيط)", "chatHtml"),
	].join(""),
	script: `
(function(){
	const CROP_MAP = ${JSON.stringify(CONTEXT_CROP_MAP)};
	const params = new URLSearchParams(location.search);
	const optBtns = {
		both: document.getElementById("pa-opt-both"),
		a: document.getElementById("pa-opt-a"),
		b: document.getElementById("pa-opt-b"),
	};
	const cropBtns = {
		bust: document.getElementById("pa-crop-bust"),
		head: document.getElementById("pa-crop-head"),
	};
	function setOpt(mode) {
		document.body.dataset.showOption = mode;
		for (const [k, btn] of Object.entries(optBtns)) {
			btn.setAttribute("aria-pressed", String(k === mode));
		}
	}
	function setCrop(mode) {
		document.body.dataset.smallCrop = mode;
		for (const [k, btn] of Object.entries(cropBtns)) {
			btn.setAttribute("aria-pressed", String(k === mode));
		}
		document.querySelectorAll(".pa-av[data-slug]").forEach((el) => {
			if (Number(el.dataset.size) >= 64) return;
			const slug = el.dataset.slug;
			const n = CROP_MAP[slug] && CROP_MAP[slug][mode];
			if (!n) return;
			el.dataset.crop = mode;
			const img = el.querySelector(".pa-av__img");
			if (img) {
				img.style.setProperty("--crop-x", String(n.x));
				img.style.setProperty("--crop-y", String(n.y));
				img.style.setProperty("--crop-w", String(n.width));
				img.style.setProperty("--crop-h", String(n.height));
			}
		});
	}
	const qOpt = params.get("option");
	if (qOpt === "both" || qOpt === "b") setOpt(qOpt);
	else setOpt("a");
	const qCrop = params.get("crop");
	if (qCrop === "head") setCrop("head");
	else setCrop("bust");
	for (const [k, btn] of Object.entries(optBtns)) {
		btn.addEventListener("click", () => setOpt(k));
	}
	for (const [k, btn] of Object.entries(cropBtns)) {
		btn.addEventListener("click", () => setCrop(k));
	}
})();
`,
});

// Write all 6 HTML files
writeFileSync(`${DIR}/index.html`, indexPage);
writeFileSync(`${DIR}/crops.html`, cropsPage);
writeFileSync(`${DIR}/small-sizes.html`, smallSizesPage);
writeFileSync(`${DIR}/badges.html`, badgesPage);
writeFileSync(`${DIR}/motion.html`, motionPage);
writeFileSync(`${DIR}/in-context.html`, inContextPage);

console.log(
	"Generated portrait-avatars comps:",
	["portrait-crops.json", "index.html", "crops.html", "small-sizes.html", "badges.html", "motion.html", "in-context.html"].join(
		", ",
	),
);
