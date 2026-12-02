// GenerationQueue design comp (v0.7-agent-ops 001, PLAN.md D42).
// Run: node apps/preview/.impeccable/mocks/agent-ops/generation-queue.mjs
import { writeFileSync } from "node:fs";
import {
	badge,
	boardHeader,
	btn,
	fmt,
	fmtPercent,
	fmtTimer,
	ico,
	motionBlock,
	page,
	phoneSection,
	sharedCss,
	squadAvatar,
	workspaceShell,
} from "./parts.mjs";

const out = new URL(".", import.meta.url).pathname;

const css = `${sharedCss}
.gq-card{min-inline-size:0;display:grid;gap:var(--ts-space-4);padding:var(--ts-space-5);border:1px solid var(--ts-border-subtle);border-radius:var(--ts-radius-2xl);background:var(--ts-surface)}
.gq-head{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:var(--ts-space-3)}
.gq-head__copy h3{margin:0;color:var(--ts-text-emphasis);font-size:var(--ts-text-md-font-size);font-weight:600}
.gq-head__copy p{margin:var(--ts-space-0-5) 0 0;color:var(--ts-text-secondary);font-size:var(--ts-text-xs-font-size)}
.gq-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:var(--ts-space-3)}
.ao-grid-2 .gq-grid{grid-template-columns:repeat(2,minmax(0,1fr))}
.gq-tile{min-inline-size:0;display:grid;grid-template-rows:auto 1fr;border:1px solid var(--ts-border-subtle);border-radius:var(--ts-radius-xl);background:var(--ts-surface);overflow:hidden}
.gq-media{position:relative;aspect-ratio:4 / 3;background:var(--ts-surface-secondary);display:grid;place-items:center;overflow:hidden;border-block-end:1px solid var(--ts-border-subtle)}
.gq-media[data-state="done"]{background:var(--ts-surface-tertiary)}
.gq-media[data-state="failed"]{background:var(--ts-danger-surface)}
.gq-media__tag{position:absolute;inset-block-start:var(--ts-space-2);inset-inline-start:var(--ts-space-2);display:inline-flex;align-items:center;gap:var(--ts-space-1);padding:var(--ts-space-0-5) var(--ts-space-2);border-radius:var(--ts-radius-full);background:var(--ts-surface);border:1px solid var(--ts-border-subtle);color:var(--ts-text-emphasis);font-size:var(--ts-text-2xs-font-size);font-weight:600}
.gq-media__tag svg{inline-size:12px;block-size:12px;color:var(--ts-text-secondary)}
.gq-art{inline-size:100%;block-size:100%;display:grid;place-items:center;padding:var(--ts-space-4)}
.gq-art--photo{background:linear-gradient(150deg,var(--ts-surface-secondary) 0%,var(--ts-surface-tertiary) 60%,var(--ts-border-subtle) 100%)}
.gq-art--photo-blur{background:linear-gradient(135deg,var(--ts-info-surface) 0%,var(--ts-surface-secondary) 70%)}
.gq-art__shape{inline-size:4.5rem;block-size:4.5rem;border-radius:var(--ts-radius-xl);background:var(--ts-surface);border:1px solid var(--ts-border);box-shadow:var(--ts-shadow-200);display:grid;place-items:center;color:var(--ts-text-secondary)}
.gq-filmstrip{display:grid;grid-template-columns:repeat(4,1fr);gap:var(--ts-space-1);inline-size:100%;padding-inline:var(--ts-space-3)}
.gq-filmstrip span{block-size:2.75rem;border-radius:var(--ts-radius-xs);background:var(--ts-surface);border:1px solid var(--ts-border)}
.gq-filmstrip span[data-filled="true"]{background:var(--ts-info-surface);border-color:var(--ts-info-solid)}
.gq-wave{display:flex;align-items:center;justify-content:center;gap:var(--ts-space-1);block-size:3.25rem;inline-size:100%;padding-inline:var(--ts-space-4)}
.gq-wave i{display:block;inline-size:3px;border-radius:var(--ts-radius-full);background:var(--ts-border-strong)}
.gq-wave i[data-on="true"]{background:var(--ts-info-solid)}
.gq-wave--done i[data-on="true"]{background:var(--ts-primary-solid)}
.gq-playhead{position:absolute;inset-block-end:var(--ts-space-2);inset-inline:var(--ts-space-2-5);display:flex;align-items:center;gap:var(--ts-space-2);padding:var(--ts-space-1) var(--ts-space-2);border-radius:var(--ts-radius-full);background:var(--ts-surface);border:1px solid var(--ts-border-subtle);font-size:var(--ts-text-2xs-font-size);color:var(--ts-text-emphasis);font-variant-numeric:tabular-nums}
.gq-playhead__track{flex:1;block-size:3px;border-radius:var(--ts-radius-full);background:var(--ts-border);overflow:hidden}
.gq-playhead__fill{display:block;block-size:100%;background:var(--ts-primary-solid)}
.gq-queue-pill{display:inline-flex;align-items:center;gap:var(--ts-space-1-5);padding:var(--ts-space-1-5) var(--ts-space-3);border-radius:var(--ts-radius-full);background:var(--ts-surface);border:1px solid var(--ts-border);color:var(--ts-text-secondary);font-size:var(--ts-text-xs-font-size);font-weight:500}
.gq-fail-center{display:grid;place-items:center;gap:var(--ts-space-2);text-align:center;padding:var(--ts-space-3);color:var(--ts-danger-surface-text);font-size:var(--ts-text-xs-font-size)}
.gq-body{padding:var(--ts-space-3);display:grid;gap:var(--ts-space-1-5);align-content:space-between}
.gq-title{margin:0;color:var(--ts-text-emphasis);font-size:var(--ts-text-sm-font-size);font-weight:500;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.gq-sub{display:flex;align-items:center;justify-content:space-between;gap:var(--ts-space-2);color:var(--ts-text-secondary);font-size:var(--ts-text-xs-font-size);font-variant-numeric:tabular-nums}
.gq-prog{display:grid;gap:var(--ts-space-1)}
.gq-empty{display:grid;place-items:center;gap:var(--ts-space-1-5);padding:var(--ts-space-10) var(--ts-space-4);text-align:center;color:var(--ts-text-secondary);font-size:var(--ts-text-sm-font-size)}
.gq-empty strong{color:var(--ts-text-emphasis);font-weight:600}
.ao-phone .gq-card{padding:var(--ts-space-4)}
.ao-phone .gq-grid{grid-template-columns:minmax(0,1fr)}
@media (max-width: 56rem){.gq-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-width: 34rem){.gq-grid{grid-template-columns:minmax(0,1fr)}}
`;

const T = {
	en: {
		eyebrow: "v0.7-agent-ops · Component 5",
		title: "GenerationQueue",
		lead: "A gallery of image, video and audio generation jobs, each tile in its live state: place in line, progress with time left, completed preview, or failed with Retry, narrowed by a type filter with counts.",
		secStates: "Gallery states and filters",
		secContext: "In context · Store workspace",
		capAll: "All media types (done, running, queued and failed tiles)",
		capFiltered: "Filtered to Images (3) + Empty state",
		cardTitle: "Catalog studio queue",
		subActive: (n) => `${n} generating`,
		subIdle: "0 generating",
		tabs: { all: "All", image: "Images", video: "Video", audio: "Audio" },
		types: { image: "Image", video: "Video", audio: "Audio" },
		inLine: (n) => `#${n} in queue`,
		timeLeft: (s) => `${s}s left`,
		ready: "Ready",
		retry: "Retry",
		failedMsg: "Model timed out",
		failedBadge: "Failed",
		emptyTitle: "No audio jobs yet",
		emptyBody: "Ask Rio to generate a product voiceover to see it here.",
		ctxTitle: "Product media",
		ctxSub: "Generate studio product photos, short reels and voiceovers with Rio.",
		ctxAction: "New generation",
		jobs: [
			{ id: "g1", type: "image", title: "Ceramic kettle · studio angle", sku: "SKU-1042", state: "done", squad: "rio" },
			{ id: "g2", type: "video", title: "Pour-over steam reel", sku: "SKU-1042", state: "done", dur: [0, 8], squad: "rio" },
			{ id: "g3", type: "image", title: "Linen runner · daylight flatlay", sku: "SKU-1048", state: "running", pct: 64, left: 12, squad: "rio" },
			{ id: "g4", type: "audio", title: "Arabic product intro voiceover", sku: "SKU-1042", state: "running", pct: 48, left: 9, squad: "rio" },
			{ id: "g5", type: "video", title: "Espresso cup 360 turntable", sku: "SKU-1064", state: "queued", pos: 2, squad: "rio" },
			{ id: "g6", type: "image", title: "Brass grinder · macro detail", sku: "SKU-1051", state: "failed", squad: "rio" },
		],
		motion: [
			{ name: "New job tile", recipe: "Enter + Reorder grid", tokens: ["--ts-duration-enter", "--ts-ease-enter", "--ts-ease-move"], reduced: "New tile fades in; grid updates without gliding." },
			{ name: "Image / video resolve", recipe: "Content resolve", tokens: ["--ts-duration-enter", "--ts-ease-enter"], reduced: "Preview fades in without blur." },
			{ name: "Type filter", recipe: "Sliding indicator", tokens: ["--ts-duration-enter", "--ts-ease-move"], reduced: "Active filter cross-fades in place." },
			{ name: "Retry failed tile", recipe: "Icon swap + Press", tokens: ["--ts-duration-press", "--ts-ease-pop"], reduced: "Tile cross-fades back to queued." },
		],
	},
	ar: {
		eyebrow: "v0.7-agent-ops · المكوّن ٥",
		title: "طابور التوليد (GenerationQueue)",
		lead: "معرض لعمليات توليد الصور والفيديو والصوت، تعرض كل بطاقة حالتها الحية: الترتيب في الطابور، التقدم مع الوقت المتبقي، المعاينة الجاهزة، أو الفشل مع إعادة المحاولة، مع تصفية حسب النوع.",
		secStates: "حالات المعرض والفلاتر",
		secContext: "في السياق · مساحة عمل المتجر",
		capAll: "جميع الأنواع (جاهز، قيد التوليد، في الانتظار، وفشل)",
		capFiltered: "تصفية: الصور (٣) + الحالة الفارغة",
		cardTitle: "طابور استوديو الكتالوج",
		subActive: (n) => `${fmt.num(n, "ar")} قيد التوليد`,
		subIdle: "٠ قيد التوليد",
		tabs: { all: "الكل", image: "صور", video: "فيديو", audio: "صوت" },
		types: { image: "صورة", video: "فيديو", audio: "صوت" },
		inLine: (n) => `في الانتظار #${fmt.num(n, "ar")}`,
		timeLeft: (s) => `متبقي ${fmt.num(s, "ar")} ث`,
		ready: "جاهز",
		retry: "إعادة المحاولة",
		failedMsg: "انتهت مهلة التوليد",
		failedBadge: "فشل",
		emptyTitle: "لا توجد ملفات صوتية بعد",
		emptyBody: "اطلب من ريو توليد تعليق صوتي لمنتج ليظهر هنا.",
		ctxTitle: "وسائط المنتجات",
		ctxSub: "توليد صور الاستوديو ومقاطع الفيديو والتعليق الصوتي مع ريو.",
		ctxAction: "توليد جديد",
		jobs: [
			{ id: "g1", type: "image", title: "إبريق خزفي · لقطة استوديو", sku: "SKU-1042", state: "done", squad: "rio" },
			{ id: "g2", type: "video", title: "مقطع قصير لصبّ القهوة", sku: "SKU-1042", state: "done", dur: [0, 8], squad: "rio" },
			{ id: "g3", type: "image", title: "مفرش كتان · إضاءة نهارية", sku: "SKU-1048", state: "running", pct: 64, left: 12, squad: "rio" },
			{ id: "g4", type: "audio", title: "تعليق صوتي عربي للمنتج", sku: "SKU-1042", state: "running", pct: 48, left: 9, squad: "rio" },
			{ id: "g5", type: "video", title: "دوران أكواب الإسبريسو ٣٦٠", sku: "SKU-1064", state: "queued", pos: 2, squad: "rio" },
			{ id: "g6", type: "image", title: "مطحنة نحاسية · لقطة مقربة", sku: "SKU-1051", state: "failed", squad: "rio" },
		],
		motion: [
			{ name: "بطاقة توليد جديدة", recipe: "الظهور وإعادة ترتيب الشبكة", tokens: ["--ts-duration-enter", "--ts-ease-enter", "--ts-ease-move"], reduced: "تظهر البطاقة بالتلاشي دون انزلاق الشبكة." },
			{ name: "اكتمال الصورة أو الفيديو", recipe: "ظهور المحتوى", tokens: ["--ts-duration-enter", "--ts-ease-enter"], reduced: "تظهر المعاينة بالتلاشي دون تمويه." },
			{ name: "تصفية النوع", recipe: "المؤشر المنزلق", tokens: ["--ts-duration-enter", "--ts-ease-move"], reduced: "يتلاشى المؤشر إلى النوع المختار." },
			{ name: "إعادة المحاولة", recipe: "تبديل الأيقونة والضغط", tokens: ["--ts-duration-press", "--ts-ease-pop"], reduced: "تتلاشى البطاقة عائدة إلى الانتظار." },
		],
	},
};

const waveHeights = [26, 52, 78, 44, 92, 66, 38, 84, 58, 42, 74, 34];

function renderTile(job, locale) {
	const t = T[locale];
	const typeIcon = job.type === "image" ? ico.image : job.type === "video" ? ico.video : ico.audio;
	const tagLabel = job.dur ? fmtTimer(job.dur[0], job.dur[1], locale) : t.types[job.type];

	let mediaInner = "";
	if (job.state === "done") {
		if (job.type === "image") {
			mediaInner = `<div class="gq-art gq-art--photo"><div class="gq-art__shape">${ico.image}</div></div>`;
		} else if (job.type === "video") {
			mediaInner = `<div class="gq-art gq-art--photo"><div class="gq-art__shape">${ico.play}</div></div>
				<div class="gq-playhead">${ico.play}<span class="gq-playhead__track"><span class="gq-playhead__fill" style="inline-size:42%"></span></span><span>${fmtTimer(0, 8, locale)}</span></div>`;
		} else {
			mediaInner = `<div class="gq-wave gq-wave--done">${waveHeights.map((h, i) => `<i data-on="${i < 7}" style="block-size:${h}%"></i>`).join("")}</div>`;
		}
	} else if (job.state === "running") {
		if (job.type === "image") {
			mediaInner = `<div class="gq-art gq-art--photo-blur"><span class="ao-spin" aria-hidden="true"></span></div>`;
		} else if (job.type === "video") {
			mediaInner = `<div class="gq-filmstrip"><span data-filled="true"></span><span data-filled="true"></span><span></span><span></span></div>`;
		} else {
			mediaInner = `<div class="gq-wave">${waveHeights.map((h, i) => `<i data-on="${i < 6}" style="block-size:${h}%"></i>`).join("")}</div>`;
		}
	} else if (job.state === "queued") {
		mediaInner = `<span class="gq-queue-pill">${ico.clock}<span>${t.inLine(job.pos)}</span></span>`;
	} else {
		mediaInner = `<div class="gq-fail-center"><span>${t.failedMsg}</span>${btn("ts-button--outline ts-button--sm", `${ico.retry}<span>${t.retry}</span>`)}</div>`;
	}

	let foot = "";
	if (job.state === "running") {
		foot = `<div class="gq-prog">
			<div class="ao-bar"><span class="ao-bar__fill ao-bar__fill--info" style="inline-size:${job.pct}%"></span></div>
			<div class="gq-sub"><span>${fmtPercent(job.pct, locale)}</span><span>${t.timeLeft(job.left)}</span></div>
		</div>`;
	} else if (job.state === "done") {
		foot = `<div class="gq-sub"><bdi dir="ltr" class="ao-mono">${job.sku}</bdi>${badge("success", t.ready)}</div>`;
	} else if (job.state === "queued") {
		foot = `<div class="gq-sub"><bdi dir="ltr" class="ao-mono">${job.sku}</bdi><span>${t.inLine(job.pos)}</span></div>`;
	} else {
		foot = `<div class="gq-sub"><bdi dir="ltr" class="ao-mono">${job.sku}</bdi>${badge("danger", t.failedBadge)}</div>`;
	}

	return `<article class="gq-tile">
		<div class="gq-media" data-state="${job.state}">
			<span class="gq-media__tag">${typeIcon}<span>${tagLabel}</span></span>
			${mediaInner}
		</div>
		<div class="gq-body">
			<p class="gq-title">${job.title}</p>
			${foot}
		</div>
	</article>`;
}

function renderGallery(locale, { filter = "all", jobs, counts }) {
	const t = T[locale];
	const active = jobs.filter((j) => j.state === "running").length;
	const tabsHtml = [
		["all", t.tabs.all, counts.all],
		["image", t.tabs.image, counts.image],
		["video", t.tabs.video, counts.video],
		["audio", t.tabs.audio, counts.audio],
	]
		.map(
			([k, label, c]) =>
				`<button type="button" class="ao-tab" aria-pressed="${filter === k}"><span>${label}</span><span class="ao-tab__count">${fmt.num(c, locale)}</span></button>`,
		)
		.join("");

	return `<div class="gq-card">
		<div class="gq-head">
			<div class="gq-head__copy">
				<h3>${t.cardTitle}</h3>
				<p>${active > 0 ? t.subActive(active) : t.subIdle}</p>
			</div>
			<div class="ao-tabs" role="group" aria-label="${t.cardTitle}">${tabsHtml}</div>
		</div>
		${
			jobs.length
				? `<div class="gq-grid">${jobs.map((j) => renderTile(j, locale)).join("")}</div>`
				: `<div class="gq-empty"><strong>${t.emptyTitle}</strong><span>${t.emptyBody}</span></div>`
		}
	</div>`;
}

function build(locale) {
	const t = T[locale];
	const counts = { all: 6, image: 3, video: 2, audio: 1 };
	const allCard = renderGallery(locale, { filter: "all", jobs: t.jobs, counts });
	const imgCard = renderGallery(locale, { filter: "image", jobs: t.jobs.filter((j) => j.type === "image"), counts });
	const emptyCard = renderGallery(locale, { filter: "audio", jobs: [], counts: { all: 3, image: 2, video: 1, audio: 0 } });
	const phoneCard = renderGallery(locale, { filter: "all", jobs: [t.jobs[0], t.jobs[2], t.jobs[4], t.jobs[5]], counts });

	return `<main class="ao-board">
		${boardHeader(locale, t)}
		<section class="ao-section">
			<h2 class="ao-sec-title">${t.secStates}</h2>
			<div style="display:grid;gap:var(--ts-space-5)">
				<div class="ao-panel"><p class="ao-panel__cap">${t.capAll}</p>${allCard}</div>
				<div class="ao-grid-2">
					<div class="ao-panel"><p class="ao-panel__cap">${t.capFiltered}</p>${imgCard}</div>
					<div class="ao-panel">${emptyCard}</div>
				</div>
			</div>
		</section>
		<section class="ao-section">
			<h2 class="ao-sec-title">${t.secContext}</h2>
			${workspaceShell(locale, {
				active: 3,
				title: t.ctxTitle,
				subtitle: t.ctxSub,
				action: btn("ts-button--solid ts-button--sm", t.ctxAction),
				content: allCard,
			})}
		</section>
		${phoneSection(locale, null, phoneCard)}
		${motionBlock(locale, t.motion)}
	</main>`;
}

for (const [locale, theme] of [["en", "light"], ["en", "dark"], ["ar", "light"]]) {
	writeFileSync(
		`${out}generation-queue-${locale}-${theme}.html`,
		page({ title: `GenerationQueue · tensquads (${locale}, ${theme})`, locale, theme, css, body: build(locale) }),
	);
}
console.log("wrote generation-queue comps");
