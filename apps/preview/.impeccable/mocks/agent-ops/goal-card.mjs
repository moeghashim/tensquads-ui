// GoalCard design comp (v0.7-agent-ops 001, PLAN.md D42).
// Run: node apps/preview/.impeccable/mocks/agent-ops/goal-card.mjs
import { writeFileSync } from "node:fs";
import {
	badge,
	boardHeader,
	btn,
	fmt,
	fmtPercent,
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
.gc-card{min-inline-size:0;display:grid;gap:var(--ts-space-4);padding:var(--ts-space-5);border:1px solid var(--ts-border-subtle);border-radius:var(--ts-radius-2xl);background:var(--ts-surface)}
.gc-top{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:var(--ts-space-2)}
.gc-who{display:flex;align-items:center;gap:var(--ts-space-2);color:var(--ts-text-secondary);font-size:var(--ts-text-xs-font-size)}
.gc-who strong{color:var(--ts-text-emphasis);font-weight:600}
.gc-hero{display:flex;align-items:center;gap:var(--ts-space-4)}
.gc-ring{position:relative;inline-size:3.5rem;block-size:3.5rem;flex:none;display:grid;place-items:center}
.gc-ring svg{inline-size:100%;block-size:100%;transform:rotate(-90deg)}
.gc-ring__track{fill:none;stroke:var(--ts-border);stroke-width:4}
.gc-ring__fill{fill:none;stroke:var(--ts-primary-solid);stroke-width:4;stroke-linecap:round}
.gc-ring[data-complete="true"] .gc-ring__fill{stroke:var(--ts-success-solid)}
.gc-ring__val{position:absolute;color:var(--ts-text-emphasis);font-size:var(--ts-text-xs-font-size);font-weight:600;font-variant-numeric:tabular-nums}
.gc-hero__copy{min-inline-size:0;display:grid;gap:var(--ts-space-0-5)}
.gc-hero__copy h3{margin:0;color:var(--ts-text-emphasis);font-size:var(--ts-heading-xs-font-size);line-height:var(--ts-heading-xs-line-height);font-weight:600}
.gc-hero__copy p{margin:0;color:var(--ts-text-secondary);font-size:var(--ts-text-xs-font-size)}
.gc-subs{margin:0;padding:0;list-style:none;display:grid;gap:var(--ts-space-2-5)}
.gc-sub{display:grid;gap:var(--ts-space-1-5)}
.gc-sub__row{display:flex;align-items:center;gap:var(--ts-space-2-5);font-size:var(--ts-text-sm-font-size);color:var(--ts-text-emphasis)}
.gc-sub[data-state="done"] .gc-sub__label{color:var(--ts-text-secondary)}
.gc-sub__mark{inline-size:var(--ts-icon-lg);block-size:var(--ts-icon-lg);border-radius:var(--ts-radius-full);display:inline-grid;place-items:center;flex:none}
.gc-sub__mark--done{background:var(--ts-primary-solid);color:var(--ts-text-inverse)}
.gc-sub__mark--done svg{inline-size:var(--ts-icon-xs);block-size:var(--ts-icon-xs)}
.gc-sub__mark--active{border:2px solid var(--ts-info-solid);background:var(--ts-info-surface)}
.gc-sub__mark--todo{border:1.5px solid var(--ts-border-strong);background:transparent}
.gc-sub__pct{margin-inline-start:auto;color:var(--ts-text-secondary);font-size:var(--ts-text-xs-font-size);font-variant-numeric:tabular-nums}
.gc-sub__bar{padding-inline-start:calc(var(--ts-icon-lg) + var(--ts-space-2-5))}
.gc-next{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:var(--ts-space-3);padding:var(--ts-space-3) var(--ts-space-3);border:1px solid var(--ts-border-subtle);border-radius:var(--ts-radius-xl);background:var(--ts-surface-secondary)}
.gc-next__copy{min-inline-size:0;display:grid;gap:var(--ts-space-0-5)}
.gc-next__eyebrow{color:var(--ts-text-secondary);font-size:var(--ts-text-2xs-font-size);font-weight:600;text-transform:uppercase;letter-spacing:var(--ts-small-caps-md-letter-spacing)}
.gc-next__title{color:var(--ts-text-emphasis);font-size:var(--ts-text-sm-font-size);font-weight:500}
.gc-next__acts{display:flex;flex-wrap:wrap;align-items:center;gap:var(--ts-space-1-5)}
.gc-blocker{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:var(--ts-space-2-5);padding:var(--ts-space-3);border:1px solid var(--ts-border-subtle);border-radius:var(--ts-radius-xl);background:var(--ts-warning-surface);color:var(--ts-warning-surface-text);font-size:var(--ts-text-xs-font-size)}
.gc-blocker__copy{display:flex;align-items:flex-start;gap:var(--ts-space-2);min-inline-size:0;flex:1}
.gc-blocker__copy svg{flex:none;margin-block-start:2px}
.gc-blocker strong{display:block;font-weight:600}
.gc-done-foot{display:flex;align-items:center;gap:var(--ts-space-2);padding:var(--ts-space-2-5) var(--ts-space-3);border-radius:var(--ts-radius-xl);background:var(--ts-success-surface);color:var(--ts-success-surface-text);font-size:var(--ts-text-xs-font-size);font-weight:500}
.ao-phone .gc-card{padding:var(--ts-space-4)}
`;

const T = {
	en: {
		eyebrow: "v0.7-agent-ops · Component 3",
		title: "GoalCard",
		lead: "One goal a squadmate is working toward: a progress ring, sub-goals that tick off with drawn checks and easing bars, a next step with Run now and Skip, and blockers that fold away once resolved.",
		secStates: "States",
		secContext: "In context · Store workspace",
		capBlocked: "In progress with 1 blocker",
		capClear: "Blocker resolved (folded away)",
		capDone: "Completed goal",
		due: (d) => `Due ${d}`,
		subDone: (a, b) => `${a} of ${b} sub-goals done`,
		blockerBadge: (n) => `${n} blocker`,
		onTrackBadge: "On track",
		completeBadge: "Done",
		nextLabel: "Next step",
		runNow: "Run now",
		skip: "Skip",
		resolve: "Review",
		ctxTitle: "Active goals",
		ctxSub: "Track what each squadmate is closing this week in Store workspace.",
		goals: {
			blocked: {
				squad: "zurich",
				due: "Nov 30",
				pct: 61,
				title: "Close November Mada settlements",
				doneCount: 2,
				totalCount: 4,
				subs: [
					{ label: "Match 4 Mada payout batches", state: "done" },
					{ label: "Verify Aramex COD deposits", state: "done" },
					{ label: "Reconcile fee variance on batch MADA-1128", state: "active", pct: 45 },
					{ label: "Export VAT summary for Moe", state: "todo" },
				],
				next: "Post journal adjustment for SAR 1,420.00",
				blocker: { title: "Waiting on Moe to approve variance", detail: "Approval #APR-208 exceeds Zurich's auto-post limit." },
			},
			clear: {
				squad: "giza",
				due: "Dec 2",
				pct: 75,
				title: "Sync winter catalog stock",
				doneCount: 3,
				totalCount: 4,
				subs: [
					{ label: "Count Riyadh warehouse shelves", state: "done" },
					{ label: "Count Jeddah warehouse shelves", state: "done" },
					{ label: "Update Salla stock quantities", state: "done" },
					{ label: "Publish low-stock alerts", state: "active", pct: 30 },
				],
				next: "Send low-stock list for 9 SKUs",
				blocker: null,
			},
			done: {
				squad: "rio",
				due: "Nov 28",
				pct: 100,
				title: "Refresh bilingual product copy",
				doneCount: 3,
				totalCount: 3,
				subs: [
					{ label: "Audit 40 product pages", state: "done" },
					{ label: "Draft Arabic and English descriptions", state: "done" },
					{ label: "Publish approved copy to Store workspace", state: "done" },
				],
				next: null,
				blocker: null,
				doneText: "All 3 sub-goals completed · Reviewed by Moe",
			},
		},
		motion: [
			{ name: "Progress ring", recipe: "Stroke dashoffset ease", tokens: ["--ts-duration-enter", "--ts-ease-move"], reduced: "Ring snaps to new percentage with a brief fade." },
			{ name: "Sub-goal complete", recipe: "Drawn marks", tokens: ["--ts-duration-enter", "--ts-ease-enter"], reduced: "Check fades in already drawn." },
			{ name: "Sub-goal progress", recipe: "Easing bar", tokens: ["--ts-duration-enter", "--ts-ease-move"], reduced: "Updates width directly." },
			{ name: "Blocker resolved", recipe: "Enter and exit (fold)", tokens: ["--ts-duration-exit", "--ts-ease-exit"], reduced: "Fades out without height collapse." },
		],
	},
	ar: {
		eyebrow: "v0.7-agent-ops · المكوّن ٣",
		title: "بطاقة الهدف (GoalCard)",
		lead: "هدف واحد يعمل عليه عضو في الفريق: حلقة تقدم، وأهداف فرعية تُغلق بعلامات صح مرسومة وأشرطة سلسة، وخطوة تالية مع تشغيل الآن وتخطي، وعوائق تطوى فور حلها.",
		secStates: "الحالات",
		secContext: "في السياق · مساحة عمل المتجر",
		capBlocked: "قيد التقدم مع عائق واحد",
		capClear: "بعد حل العائق (طُوي العائق)",
		capDone: "هدف مكتمل",
		due: (d) => `الاستحقاق ${d}`,
		subDone: (a, b) => `اكتمل ${fmt.num(a, "ar")} من ${fmt.num(b, "ar")} أهداف فرعية`,
		blockerBadge: (n) => `عائق ${fmt.num(n, "ar")}`,
		onTrackBadge: "على المسار",
		completeBadge: "تم",
		nextLabel: "الخطوة التالية",
		runNow: "تشغيل الآن",
		skip: "تخطي",
		resolve: "مراجعة",
		ctxTitle: "الأهداف النشطة",
		ctxSub: "تابع الأهداف التي يغلقها الفريق هذا الأسبوع في مساحة عمل المتجر.",
		goals: {
			blocked: {
				squad: "zurich",
				due: "٣٠ نوفمبر",
				pct: 61,
				title: "إقفال تسويات مدى لشهر نوفمبر",
				doneCount: 2,
				totalCount: 4,
				subs: [
					{ label: "مطابقة ٤ دفعات تسوية مدى", state: "done" },
					{ label: "التحقق من إيداعات الدفع عند الاستلام", state: "done" },
					{ label: "معالجة فرق الرسوم في الدفعة MADA-1128", state: "active", pct: 45 },
					{ label: "تصدير ملخص ضريبة القيمة المضافة لمو", state: "todo" },
				],
				next: "ترحيل قيد التسوية بقيمة ١٬٤٢٠٫٠٠ ر.س.",
				blocker: { title: "بانتظار موافقة مو على فرق الرسوم", detail: "الطلب APR-208 يتجاوز حد الاعتماد التلقائي لزيورخ." },
			},
			clear: {
				squad: "giza",
				due: "٢ ديسمبر",
				pct: 75,
				title: "مزامنة مخزون كتالوج الشتاء",
				doneCount: 3,
				totalCount: 4,
				subs: [
					{ label: "جرد رفوف مستودع الرياض", state: "done" },
					{ label: "جرد رفوف مستودع جدة", state: "done" },
					{ label: "تحديث كميات المخزون في سلة", state: "done" },
					{ label: "نشر تنبيهات انخفاض المخزون", state: "active", pct: 30 },
				],
				next: "إرسال قائمة النواقص لـ ٩ أصناف",
				blocker: null,
			},
			done: {
				squad: "rio",
				due: "٢٨ نوفمبر",
				pct: 100,
				title: "تحديث نصوص المنتجات ثنائية اللغة",
				doneCount: 3,
				totalCount: 3,
				subs: [
					{ label: "مراجعة ٤٠ صفحة منتج", state: "done" },
					{ label: "صياغة الأوصاف بالعربية والإنجليزية", state: "done" },
					{ label: "نشر النصوص المعتمدة في مساحة عمل المتجر", state: "done" },
				],
				next: null,
				blocker: null,
				doneText: "اكتملت الأهداف الفرعية الثلاثة · راجعها مو",
			},
		},
		motion: [
			{ name: "حلقة التقدم", recipe: "انسياب محيط الحلقة", tokens: ["--ts-duration-enter", "--ts-ease-move"], reduced: "تتحدث النسبة مباشرة بتلاشٍ خفيف." },
			{ name: "إغلاق هدف فرعي", recipe: "العلامات المرسومة", tokens: ["--ts-duration-enter", "--ts-ease-enter"], reduced: "تظهر علامة الصح مرسومة بالتلاشي." },
			{ name: "تقدم الهدف الفرعي", recipe: "شريط سلس", tokens: ["--ts-duration-enter", "--ts-ease-move"], reduced: "يتحدث العرض مباشرة دون انتقال." },
			{ name: "زوال العائق", recipe: "الظهور والاختفاء (طيّ)", tokens: ["--ts-duration-exit", "--ts-ease-exit"], reduced: "يتلاشى العائق دون حركة طيّ." },
		],
	},
};

function renderRing(pct, locale) {
	const r = 22;
	const c = 2 * Math.PI * r;
	const dash = (c * (100 - pct)) / 100;
	return `<div class="gc-ring" data-complete="${pct === 100}">
		<svg viewBox="0 0 56 56" aria-hidden="true">
			<circle class="gc-ring__track" cx="28" cy="28" r="${r}"/>
			<circle class="gc-ring__fill" cx="28" cy="28" r="${r}" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${dash.toFixed(1)}"/>
		</svg>
		<span class="gc-ring__val">${fmtPercent(pct, locale)}</span>
	</div>`;
}

function renderGoal(g, locale) {
	const t = T[locale];
	const sq = SQUAD[g.squad];
	const statusBadge = g.blocker
		? badge("warning", t.blockerBadge(1))
		: g.pct === 100
			? badge("success", t.completeBadge)
			: badge("info", t.onTrackBadge);

	const subsHtml = g.subs
		.map((s) => {
			const mark =
				s.state === "done"
					? `<span class="gc-sub__mark gc-sub__mark--done" aria-hidden="true">${ico.check}</span>`
					: s.state === "active"
						? `<span class="gc-sub__mark gc-sub__mark--active" aria-hidden="true"></span>`
						: `<span class="gc-sub__mark gc-sub__mark--todo" aria-hidden="true"></span>`;
			return `<li class="gc-sub" data-state="${s.state}">
				<div class="gc-sub__row">${mark}<span class="gc-sub__label">${s.label}</span>${s.pct ? `<span class="gc-sub__pct">${fmtPercent(s.pct, locale)}</span>` : ""}</div>
				${s.pct ? `<div class="gc-sub__bar"><div class="ao-bar"><span class="ao-bar__fill ao-bar__fill--info" style="inline-size:${s.pct}%"></span></div></div>` : ""}
			</li>`;
		})
		.join("");

	const blockerHtml = g.blocker
		? `<div class="gc-blocker">
			<div class="gc-blocker__copy">${ico.alert}<div><strong>${g.blocker.title}</strong><span>${g.blocker.detail}</span></div></div>
			${btn("ts-button--outline ts-button--sm", t.resolve)}
		</div>`
		: "";

	const nextHtml = g.next
		? `<div class="gc-next">
			<div class="gc-next__copy"><span class="gc-next__eyebrow">${t.nextLabel}</span><span class="gc-next__title">${g.next}</span></div>
			<div class="gc-next__acts">
				${btn("ts-button--solid ts-button--sm", `${ico.play}<span>${t.runNow}</span>`)}
				${btn("ts-button--ghost ts-button--sm", `${ico.skip}<span>${t.skip}</span>`)}
			</div>
		</div>`
		: `<div class="gc-done-foot">${ico.check}<span>${g.doneText}</span></div>`;

	return `<article class="gc-card">
		<div class="gc-top">
			<div class="gc-who">${squadAvatar(g.squad, locale, 24)}<strong>${locale === "ar" ? sq.ar : sq.en}</strong><span>· ${t.due(g.due)}</span></div>
			${statusBadge}
		</div>
		<div class="gc-hero">
			${renderRing(g.pct, locale)}
			<div class="gc-hero__copy">
				<h3>${g.title}</h3>
				<p>${t.subDone(g.doneCount, g.totalCount)}</p>
			</div>
		</div>
		<ul class="gc-subs">${subsHtml}</ul>
		${blockerHtml}
		${nextHtml}
	</article>`;
}

function build(locale) {
	const t = T[locale];
	const cBlocked = renderGoal(t.goals.blocked, locale);
	const cClear = renderGoal(t.goals.clear, locale);
	const cDone = renderGoal(t.goals.done, locale);

	return `<main class="ao-board">
		${boardHeader(locale, t)}
		<section class="ao-section">
			<h2 class="ao-sec-title">${t.secStates}</h2>
			<div class="ao-grid-3">
				<div class="ao-panel"><p class="ao-panel__cap">${t.capBlocked}</p>${cBlocked}</div>
				<div class="ao-panel"><p class="ao-panel__cap">${t.capClear}</p>${cClear}</div>
				<div class="ao-panel"><p class="ao-panel__cap">${t.capDone}</p>${cDone}</div>
			</div>
		</section>
		<section class="ao-section">
			<h2 class="ao-sec-title">${t.secContext}</h2>
			${workspaceShell(locale, {
				active: 0,
				title: t.ctxTitle,
				subtitle: t.ctxSub,
				content: `<div class="ao-grid-2">${cBlocked}${cClear}</div>`,
			})}
		</section>
		${phoneSection(locale, null, cBlocked)}
		${motionBlock(locale, t.motion)}
	</main>`;
}

for (const [locale, theme] of [["en", "light"], ["en", "dark"], ["ar", "light"]]) {
	writeFileSync(
		`${out}goal-card-${locale}-${theme}.html`,
		page({ title: `GoalCard · tensquads (${locale}, ${theme})`, locale, theme, css, body: build(locale) }),
	);
}
console.log("wrote goal-card comps");
