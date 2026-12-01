// LiveRuns design comp (v0.7-agent-ops 001, PLAN.md D42).
// Run: node apps/preview/.impeccable/mocks/agent-ops/live-runs.mjs
import { writeFileSync } from "node:fs";
import {
	badge,
	boardHeader,
	btn,
	fmt,
	fmtTimer,
	ico,
	motionBlock,
	page,
	phoneSection,
	sharedCss,
	SQUAD,
	squadAvatar,
	workspaceShell,
} from "./parts.mjs";

const out = new URL(".", import.meta.url).pathname;

const css = `${sharedCss}
.lr-card{min-inline-size:0;border:1px solid var(--ts-border-subtle);border-radius:var(--ts-radius-2xl);background:var(--ts-surface);overflow:hidden}
.lr-head{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:var(--ts-space-3);padding:var(--ts-space-4) var(--ts-space-4) var(--ts-space-3);border-block-end:1px solid var(--ts-border-subtle)}
.lr-head__title{display:flex;align-items:center;gap:var(--ts-space-2-5);min-inline-size:0}
.lr-head__icon{display:grid;place-items:center;inline-size:var(--ts-control-lg);block-size:var(--ts-control-lg);border-radius:var(--ts-radius-lg);border:1px solid var(--ts-border-subtle);background:var(--ts-surface-secondary);color:var(--ts-text-emphasis);flex:none}
.lr-head__copy h3{margin:0;color:var(--ts-text-emphasis);font-size:var(--ts-text-sm-font-size);line-height:var(--ts-text-sm-line-height);font-weight:600}
.lr-head__copy p{margin:0;color:var(--ts-text-secondary);font-size:var(--ts-text-xs-font-size);line-height:var(--ts-text-xs-line-height)}
.lr-filters{padding:var(--ts-space-3) var(--ts-space-4);border-block-end:1px solid var(--ts-border-subtle);background:var(--ts-surface-secondary)}
.lr-list{margin:0;padding:0;list-style:none;display:grid}
.lr-row{display:flex;align-items:center;gap:var(--ts-space-3);padding:var(--ts-space-3) var(--ts-space-4);border-block-end:1px solid var(--ts-border-subtle);background:var(--ts-surface)}
.lr-row:last-child{border-block-end:0}
.lr-row__main{min-inline-size:0;flex:1;display:grid;gap:var(--ts-space-0-5)}
.lr-row__title{margin:0;color:var(--ts-text-emphasis);font-size:var(--ts-text-sm-font-size);line-height:var(--ts-text-sm-line-height);font-weight:500;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.lr-row__meta{display:flex;flex-wrap:wrap;align-items:center;gap:var(--ts-space-1-5);color:var(--ts-text-secondary);font-size:var(--ts-text-xs-font-size);line-height:var(--ts-text-xs-line-height)}
.lr-row__end{display:flex;align-items:center;gap:var(--ts-space-2);flex:none}
.lr-timer{color:var(--ts-text-secondary);font-size:var(--ts-text-xs-font-size);font-family:var(--ts-font-mono);font-variant-numeric:tabular-nums}
.lr-row[data-state="running"] .lr-timer{color:var(--ts-text-emphasis);font-weight:500}
.lr-row[data-state="done"] .lr-row__title{color:var(--ts-text)}
.lr-empty{display:grid;place-items:center;gap:var(--ts-space-2);padding:var(--ts-space-10) var(--ts-space-4);text-align:center;color:var(--ts-text-secondary);font-size:var(--ts-text-sm-font-size)}
.lr-empty strong{color:var(--ts-text-emphasis);font-weight:600}
.lr-split{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);gap:var(--ts-space-4);align-items:start}
.lr-approval{padding:var(--ts-space-4);border:1px solid var(--ts-border);border-radius:var(--ts-radius-2xl);background:var(--ts-surface);display:grid;gap:var(--ts-space-3)}
.lr-approval__head{display:flex;align-items:center;justify-content:space-between;gap:var(--ts-space-2)}
.lr-approval__who{display:flex;align-items:center;gap:var(--ts-space-2);font-size:var(--ts-text-xs-font-size);color:var(--ts-text-secondary)}
.lr-approval__who strong{color:var(--ts-text-emphasis);font-weight:600}
.lr-approval h4{margin:0;color:var(--ts-text-emphasis);font-size:var(--ts-text-md-font-size);font-weight:600}
.lr-approval p{margin:0;color:var(--ts-text-secondary);font-size:var(--ts-text-sm-font-size);line-height:var(--ts-text-sm-line-height)}
.lr-approval__amount{display:flex;align-items:center;justify-content:space-between;padding:var(--ts-space-2-5) var(--ts-space-3);border-radius:var(--ts-radius-lg);background:var(--ts-surface-secondary);font-size:var(--ts-text-sm-font-size)}
.lr-approval__amount strong{color:var(--ts-text-emphasis);font-variant-numeric:tabular-nums}
.lr-approval__actions{display:flex;flex-wrap:wrap;gap:var(--ts-space-2)}
.ao-phone .lr-row{flex-wrap:wrap;padding:var(--ts-space-3)}
.ao-phone .lr-row__title{white-space:normal}
.ao-phone .lr-filters{padding:var(--ts-space-2-5) var(--ts-space-3)}
@media (max-width: 56rem){.lr-split{grid-template-columns:minmax(0,1fr)}}
`;

const T = {
	en: {
		eyebrow: "v0.7-agent-ops · Component 1",
		title: "LiveRuns",
		lead: "A live ticker of squadmate runs happening now, newest first. New runs slide in with a rolling timer, runs waiting on a person show an Open button for approval, and finished runs settle with a drawn check.",
		secStates: "States and filters",
		secContext: "In context · Store workspace",
		capAll: "All runs (active, needs you, done, failed)",
		capMine: "Filtered to Mine (started by Moe)",
		capNeeds: "Filtered to Needs you",
		capEmpty: "Empty state",
		cardTitle: "Live runs",
		runningCount: (n) => `${n} running`,
		noneRunning: "Quiet right now",
		tabs: { all: "All", mine: "Mine", needs: "Needs you" },
		open: "Open",
		needsYou: "Needs you",
		failed: "Failed",
		emptyTitle: "No runs right now",
		emptyBody: "When Petra or a squadmate starts a job, it appears here with a live timer.",
		ctxTitle: "Operations",
		ctxSub: "Live squadmate runs and pending approvals in Store workspace.",
		apprTag: "Approval needed",
		apprTitle: "Post Mada settlement adjustment",
		apprBody: "Zurich found a SAR 1,420.00 fee variance on batch MADA-2026-1128 and prepared the journal entry for Moe.",
		apprAmtLabel: "Adjustment amount",
		apprApprove: "Approve",
		apprDecline: "Decline",
		runs: [
			{ id: "r1", squad: "zurich", title: "Reconcile Mada settlements", meta: "Zurich · Batch ", ref: "MADA-2026-1128", state: "needs", mins: 1, secs: 18, mine: true },
			{ id: "r2", squad: "giza", title: "Sync stock across 3 warehouses", meta: "Giza · 148 SKUs checked", state: "running", mins: 0, secs: 42, mine: true },
			{ id: "r3", squad: "rio", title: "Write Arabic and English descriptions", meta: "Rio · 24 of 40 products", state: "running", mins: 0, secs: 19, mine: false },
			{ id: "r4", squad: "pisa", title: "Confirm Aramex pickup labels", meta: "Pisa · 18 parcels", state: "done", mins: 0, secs: 34, mine: true },
			{ id: "r5", squad: "kyoto", title: "Reply to late delivery tickets", meta: "Kyoto · Rate limit on carrier API", state: "failed", mins: 0, secs: 51, mine: false },
		],
		motion: [
			{ name: "New run arrives", recipe: "Enter + reorder", tokens: ["--ts-duration-enter", "--ts-ease-enter", "--ts-ease-move"], reduced: "Fades in at the top; existing rows cross-fade in place." },
			{ name: "Live timer", recipe: "Rolling digits", tokens: ["--ts-stagger", "--ts-ease-move"], reduced: "Updates the time value in place with a brief opacity fade." },
			{ name: "Run settles", recipe: "Drawn marks", tokens: ["--ts-duration-enter", "--ts-ease-enter"], reduced: "Check mark fades in already drawn." },
			{ name: "Filter switch", recipe: "Sliding indicator", tokens: ["--ts-duration-enter", "--ts-ease-move"], reduced: "Active pill cross-fades to the selected filter." },
		],
	},
	ar: {
		eyebrow: "v0.7-agent-ops · المكوّن ١",
		title: "العمليات الحية (LiveRuns)",
		lead: "شريط مباشر لعمليات الفريق الجارية الآن، الأحدث أولًا. تنزلق العمليات الجديدة بمؤقت دوّار، وتعرض العمليات التي تحتاج قرارك زر فتح للموافقة، وتستقر المنتهية بعلامة صح مرسومة.",
		secStates: "الحالات والفلاتر",
		secContext: "في السياق · مساحة عمل المتجر",
		capAll: "جميع العمليات (جارٍ، بانتظارك، تم، فشل)",
		capMine: "تصفية: عملياتي (بدأها مو)",
		capNeeds: "تصفية: بانتظارك",
		capEmpty: "الحالة الفارغة",
		cardTitle: "العمليات الحية",
		runningCount: (n) => `${fmt.num(n, "ar")} قيد العمل`,
		noneRunning: "لا عمليات نشطة الآن",
		tabs: { all: "الكل", mine: "عملياتي", needs: "بانتظارك" },
		open: "فتح",
		needsYou: "بانتظارك",
		failed: "فشل",
		emptyTitle: "لا توجد عمليات الآن",
		emptyBody: "عندما تبدأ بترا أو أحد أعضاء الفريق مهمة، ستظهر هنا بمؤقت مباشر.",
		ctxTitle: "العمليات",
		ctxSub: "عمليات الفريق المباشرة والموافقات المعلّقة في مساحة عمل المتجر.",
		apprTag: "موافقة مطلوبة",
		apprTitle: "اعتماد تسوية مدفوعات مدى",
		apprBody: "اكتشف زيورخ فرق رسوم بقيمة ١٬٤٢٠٫٠٠ ر.س. في الدفعة MADA-2026-1128 وجهّز القيد لمراجعتك يا مو.",
		apprAmtLabel: "قيمة التسوية",
		apprApprove: "موافقة",
		apprDecline: "رفض",
		runs: [
			{ id: "r1", squad: "zurich", title: "مطابقة تسويات مدى اليومية", meta: "زيورخ · الدفعة ", ref: "MADA-2026-1128", state: "needs", mins: 1, secs: 18, mine: true },
			{ id: "r2", squad: "giza", title: "مزامنة المخزون عبر ٣ مستودعات", meta: "الجيزة · فحص ١٤٨ صنفًا", state: "running", mins: 0, secs: 42, mine: true },
			{ id: "r3", squad: "rio", title: "كتابة أوصاف المنتجات بالعربية والإنجليزية", meta: "ريو · ٢٤ من ٤٠ منتجًا", state: "running", mins: 0, secs: 19, mine: false },
			{ id: "r4", squad: "pisa", title: "تأكيد بوالص شحن أرامكس", meta: "بيزا · ١٨ طردًا", state: "done", mins: 0, secs: 34, mine: true },
			{ id: "r5", squad: "kyoto", title: "الرد على تذاكر تأخر التوصيل", meta: "كيوتو · تعذر الاتصال بواجهة الشحن", state: "failed", mins: 0, secs: 51, mine: false },
		],
		motion: [
			{ name: "دخول عملية جديدة", recipe: "الظهور وإعادة الترتيب", tokens: ["--ts-duration-enter", "--ts-ease-enter", "--ts-ease-move"], reduced: "تظهر بالتلاشي في الأعلى وتستقر الصفوف في مكانها." },
			{ name: "المؤقت المباشر", recipe: "الأرقام الدوّارة", tokens: ["--ts-stagger", "--ts-ease-move"], reduced: "يتحدث الوقت في مكانه بتلاشٍ خفيف." },
			{ name: "انتهاء العملية", recipe: "العلامات المرسومة", tokens: ["--ts-duration-enter", "--ts-ease-enter"], reduced: "تظهر علامة الصح مرسومة بالتلاشي." },
			{ name: "تبديل الفلتر", recipe: "المؤشر المنزلق", tokens: ["--ts-duration-enter", "--ts-ease-move"], reduced: "يتلاشى المؤشر إلى الفلتر المختار." },
		],
	},
};

function renderRow(r, locale) {
	const t = T[locale];
	const refHtml = r.ref ? `<bdi dir="ltr" class="ao-mono">${r.ref}</bdi>` : "";
	let end = "";
	if (r.state === "running") {
		end = `<span class="lr-timer">${fmtTimer(r.mins, r.secs, locale)}</span><span class="ao-spin" aria-hidden="true"></span>`;
	} else if (r.state === "needs") {
		end = `${badge("warning", t.needsYou)}${btn("ts-button--solid ts-button--sm", t.open)}`;
	} else if (r.state === "done") {
		end = `<span class="lr-timer">${fmtTimer(r.mins, r.secs, locale)}</span><span class="ao-check" aria-hidden="true">${ico.check}</span>`;
	} else {
		end = `${badge("danger", t.failed)}<span class="ao-fail-mark" aria-hidden="true">${ico.close}</span>`;
	}
	return `<li class="lr-row" data-state="${r.state}">
		${squadAvatar(r.squad, locale, 30)}
		<div class="lr-row__main">
			<p class="lr-row__title">${r.title}</p>
			<div class="lr-row__meta"><span>${r.meta}${refHtml}</span></div>
		</div>
		<div class="lr-row__end">${end}</div>
	</li>`;
}

function renderCard(locale, { filter = "all", runs, counts }) {
	const t = T[locale];
	const activeCount = runs.filter((r) => r.state === "running").length;
	const tabHtml = [
		["all", t.tabs.all, counts.all],
		["mine", t.tabs.mine, counts.mine],
		["needs", t.tabs.needs, counts.needs],
	]
		.map(
			([key, label, count]) =>
				`<button type="button" class="ao-tab" aria-pressed="${filter === key}"><span>${label}</span><span class="ao-tab__count">${fmt.num(count, locale)}</span></button>`,
		)
		.join("");

	const bodyHtml = runs.length
		? `<ul class="lr-list">${runs.map((r) => renderRow(r, locale)).join("")}</ul>`
		: `<div class="lr-empty"><strong>${t.emptyTitle}</strong><span>${t.emptyBody}</span></div>`;

	return `<div class="lr-card">
		<div class="lr-head">
			<div class="lr-head__title">
				<span class="lr-head__icon">${ico.pulse}</span>
				<div class="lr-head__copy">
					<h3>${t.cardTitle}</h3>
					<p>${activeCount > 0 ? t.runningCount(activeCount) : t.noneRunning}</p>
				</div>
			</div>
		</div>
		<div class="lr-filters"><div class="ao-tabs" role="group" aria-label="${t.cardTitle}">${tabHtml}</div></div>
		${bodyHtml}
	</div>`;
}

function approvalPanel(locale) {
	const t = T[locale];
	const z = SQUAD.zurich;
	return `<aside class="lr-approval">
		<div class="lr-approval__head">
			<div class="lr-approval__who">${squadAvatar("zurich", locale, 24)}<strong>${locale === "ar" ? z.ar : z.en}</strong><span>· ${locale === "ar" ? z.roleAr : z.roleEn}</span></div>
			${badge("warning", t.apprTag)}
		</div>
		<h4>${t.apprTitle}</h4>
		<p>${t.apprBody}</p>
		<div class="lr-approval__amount"><span>${t.apprAmtLabel}</span><strong>${fmt.sar(1420, locale)}</strong></div>
		<div class="lr-approval__actions">
			${btn("ts-button--solid ts-button--sm", t.apprApprove)}
			${btn("ts-button--outline ts-button--sm", t.apprDecline)}
		</div>
	</aside>`;
}

function build(locale) {
	const t = T[locale];
	const counts = { all: 5, mine: 3, needs: 1 };
	const mineRuns = t.runs.filter((r) => r.mine);
	const needsRuns = t.runs.filter((r) => r.state === "needs");

	return `<main class="ao-board">
		${boardHeader(locale, t)}
		<section class="ao-section">
			<h2 class="ao-sec-title">${t.secStates}</h2>
			<div class="ao-grid-2">
				<div class="ao-panel"><p class="ao-panel__cap">${t.capAll}</p>${renderCard(locale, { filter: "all", runs: t.runs, counts })}</div>
				<div class="ao-panel"><p class="ao-panel__cap">${t.capMine}</p>${renderCard(locale, { filter: "mine", runs: mineRuns, counts })}</div>
				<div class="ao-panel"><p class="ao-panel__cap">${t.capNeeds}</p>${renderCard(locale, { filter: "needs", runs: needsRuns, counts })}</div>
				<div class="ao-panel"><p class="ao-panel__cap">${t.capEmpty}</p>${renderCard(locale, { filter: "all", runs: [], counts: { all: 0, mine: 0, needs: 0 } })}</div>
			</div>
		</section>
		<section class="ao-section">
			<h2 class="ao-sec-title">${t.secContext}</h2>
			${workspaceShell(locale, {
				active: 1,
				title: t.ctxTitle,
				subtitle: t.ctxSub,
				content: `<div class="lr-split">${renderCard(locale, { filter: "all", runs: t.runs.slice(0, 4), counts })}${approvalPanel(locale)}</div>`,
			})}
		</section>
		${phoneSection(locale, null, renderCard(locale, { filter: "all", runs: t.runs.slice(0, 4), counts }))}
		${motionBlock(locale, t.motion)}
	</main>`;
}

for (const [locale, theme] of [["en", "light"], ["en", "dark"], ["ar", "light"]]) {
	writeFileSync(
		`${out}live-runs-${locale}-${theme}.html`,
		page({ title: `LiveRuns · tensquads (${locale}, ${theme})`, locale, theme, css, body: build(locale) }),
	);
}
console.log("wrote live-runs comps");
