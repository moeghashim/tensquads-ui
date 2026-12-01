// TaskQueue design comp (v0.7-agent-ops 001, PLAN.md D42).
// Run: node apps/preview/.impeccable/mocks/agent-ops/task-queue.mjs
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
	squadAvatar,
	workspaceShell,
} from "./parts.mjs";

const out = new URL(".", import.meta.url).pathname;

const css = `${sharedCss}
.tq-card{min-inline-size:0;border:1px solid var(--ts-border-subtle);border-radius:var(--ts-radius-2xl);background:var(--ts-surface);overflow:hidden}
.tq-head{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:var(--ts-space-2);padding:var(--ts-space-4);border-block-end:1px solid var(--ts-border-subtle)}
.tq-head h3{margin:0;color:var(--ts-text-emphasis);font-size:var(--ts-text-md-font-size);font-weight:600}
.tq-summary{color:var(--ts-text-secondary);font-size:var(--ts-text-xs-font-size);font-variant-numeric:tabular-nums}
.tq-group{padding:var(--ts-space-3) var(--ts-space-4);border-block-end:1px solid var(--ts-border-subtle);display:grid;gap:var(--ts-space-2-5)}
.tq-group:last-child{border-block-end:0}
.tq-group__head{display:flex;align-items:center;gap:var(--ts-space-2);color:var(--ts-text-secondary);font-size:var(--ts-text-xs-font-size);font-weight:600}
.tq-count{display:inline-flex;align-items:center;justify-content:center;min-inline-size:var(--ts-space-5);block-size:var(--ts-space-5);padding-inline:var(--ts-space-1-5);border-radius:var(--ts-radius-full);background:var(--ts-surface-secondary);color:var(--ts-text-secondary);font-size:var(--ts-text-2xs-font-size);font-variant-numeric:tabular-nums}
.tq-items{display:grid;gap:var(--ts-space-2)}
.tq-running{display:grid;gap:var(--ts-space-2-5);padding:var(--ts-space-3);border:1px solid var(--ts-border-subtle);border-radius:var(--ts-radius-xl);background:var(--ts-surface-secondary)}
.tq-running__top{display:flex;align-items:flex-start;gap:var(--ts-space-2-5)}
.tq-running__copy{min-inline-size:0;flex:1;display:grid;gap:var(--ts-space-0-5)}
.tq-running__title{margin:0;color:var(--ts-text-emphasis);font-size:var(--ts-text-sm-font-size);font-weight:600}
.tq-running__step{margin:0;color:var(--ts-text-secondary);font-size:var(--ts-text-xs-font-size)}
.tq-running__acts{display:flex;align-items:center;gap:var(--ts-space-1);flex:none}
.tq-running__foot{display:flex;align-items:center;gap:var(--ts-space-2-5)}
.tq-pct{color:var(--ts-text-secondary);font-size:var(--ts-text-xs-font-size);font-variant-numeric:tabular-nums;flex:none}
.tq-qrow{display:flex;align-items:center;gap:var(--ts-space-2-5);padding:var(--ts-space-2-5) var(--ts-space-3);border:1px solid var(--ts-border-subtle);border-radius:var(--ts-radius-lg);background:var(--ts-surface)}
.tq-qrow[data-focused="true"]{border-color:var(--ts-ring);outline:2px solid var(--ts-ring);outline-offset:1px}
.tq-grip{display:inline-grid;place-items:center;color:var(--ts-text-tertiary);inline-size:var(--ts-control-2xs);block-size:var(--ts-control-2xs);border-radius:var(--ts-radius-sm);cursor:grab;flex:none}
.tq-qrow__copy{min-inline-size:0;flex:1;display:grid;gap:var(--ts-space-0-5)}
.tq-qrow__title{margin:0;color:var(--ts-text-emphasis);font-size:var(--ts-text-sm-font-size);font-weight:500}
.tq-qrow__meta{color:var(--ts-text-secondary);font-size:var(--ts-text-xs-font-size)}
.tq-pos{color:var(--ts-text-tertiary);font-size:var(--ts-text-xs-font-size);font-variant-numeric:tabular-nums;flex:none}
.tq-hint{margin:0;color:var(--ts-text-tertiary);font-size:var(--ts-text-xs-font-size)}
.tq-done{display:flex;align-items:center;gap:var(--ts-space-2-5);padding:var(--ts-space-2) 0;border-block-end:1px solid var(--ts-border-subtle)}
.tq-done:last-of-type{border-block-end:0}
.tq-done__copy{min-inline-size:0;flex:1;display:grid;gap:var(--ts-space-0-5)}
.tq-done__title{margin:0;color:var(--ts-text);font-size:var(--ts-text-sm-font-size);font-weight:500}
.tq-done__meta{color:var(--ts-text-secondary);font-size:var(--ts-text-xs-font-size)}
.tq-more{padding-block-start:var(--ts-space-1)}
.tq-empty{display:grid;place-items:center;gap:var(--ts-space-1-5);padding:var(--ts-space-10) var(--ts-space-4);text-align:center;color:var(--ts-text-secondary);font-size:var(--ts-text-sm-font-size)}
.tq-empty strong{color:var(--ts-text-emphasis);font-weight:600}
.ao-phone .tq-group{padding:var(--ts-space-3)}
.ao-phone .tq-running__top{flex-wrap:wrap}
`;

const T = {
	en: {
		eyebrow: "v0.7-agent-ops · Component 2",
		title: "TaskQueue",
		lead: "Squadmate work split into three groups: running tasks with step progress and pause or cancel controls, a queue reordered by drag or arrow keys, and finished tasks where failed or canceled work can retry.",
		secStates: "States",
		secContext: "In context · Store workspace",
		capActive: "Running, queued (keyboard focus on row 2) and finished",
		capPaused: "Paused task with Resume, plus empty queue",
		cardTitle: "Store workspace · Agent tasks",
		summary: (r, q, d) => `${r} running · ${q} queued · ${d} done`,
		gRunning: "Running",
		gQueued: "Queued",
		gFinished: "Finished",
		pause: "Pause",
		resume: "Resume",
		cancel: "Cancel",
		retry: "Retry",
		pausedTag: "Paused",
		failedTag: "Failed",
		canceledTag: "Canceled",
		showMore: (n) => `Show ${n} more`,
		kbdHint: "Drag the grip or press Space then Up / Down arrows to reorder.",
		emptyTitle: "Queue is clear",
		emptyBody: "Assign a job to Petra or any squadmate to start the next queue.",
		ctxTitle: "Task queue",
		ctxSub: "Reorder upcoming squadmate jobs or retry failed runs.",
		ctxAction: "New task",
		running: [
			{ squad: "zurich", title: "Reconcile Mada settlements", step: "Matching 112 payouts against bank statement", pct: 68, paused: false },
			{ squad: "giza", title: "Sync stock across channels", step: "Updating Salla and storefront counts", pct: 41, paused: false },
		],
		runningPaused: [
			{ squad: "rio", title: "Write product descriptions", step: "Paused at 18 of 40 products", pct: 45, paused: true },
		],
		queued: [
			{ squad: "rio", title: "Generate studio product photos", meta: "Rio · 12 SKUs · waits for stock sync", focused: false },
			{ squad: "pisa", title: "Prepare Aramex manifest", meta: "Pisa · 26 orders · selected for keyboard reorder", focused: true },
			{ squad: "kyoto", title: "Draft return policy replies", meta: "Kyoto · 7 open threads", focused: false },
		],
		finished: [
			{ squad: "pisa", title: "Send order dispatch updates", meta: "Pisa · Done in 48 s", state: "done" },
			{ squad: "zurich", title: "Export ZATCA VAT summary", meta: "Zurich · Failed: gateway timed out", state: "failed" },
			{ squad: "giza", title: "Import supplier price sheet", meta: "Giza · Canceled by Moe", state: "canceled" },
		],
		motion: [
			{ name: "Queue reorder", recipe: "Reorder (FLIP / View Transitions)", tokens: ["--ts-duration-enter", "--ts-ease-move"], reduced: "Rows cross-fade in their new positions." },
			{ name: "Progress fill", recipe: "Easing bar", tokens: ["--ts-duration-enter", "--ts-ease-move"], reduced: "Width updates directly without interpolation." },
			{ name: "Pause / Resume toggle", recipe: "Icon swap + Press", tokens: ["--ts-duration-press", "--ts-ease-pop"], reduced: "Opacity cross-fade, no scale." },
			{ name: "Retry to queue", recipe: "Enter and exit", tokens: ["--ts-duration-enter", "--ts-duration-exit", "--ts-ease-enter"], reduced: "Fades out of Finished and fades into Queued." },
		],
	},
	ar: {
		eyebrow: "v0.7-agent-ops · المكوّن ٢",
		title: "قائمة المهام (TaskQueue)",
		lead: "مهام الفريق في ثلاث مجموعات: مهام قيد التنفيذ مع الخطوة وشريط التقدم وإيقاف مؤقت أو إلغاء، وطابور يُعاد ترتيبه بالسحب أو بالأسهم، ومهام منتهية تتيح إعادة المحاولة عند الفشل أو الإلغاء.",
		secStates: "الحالات",
		secContext: "في السياق · مساحة عمل المتجر",
		capActive: "قيد التنفيذ، في الانتظار (تركيز لوحة المفاتيح على الصف ٢)، ومنتهية",
		capPaused: "مهمة متوقفة مؤقتًا مع استئناف، والحالة الفارغة",
		cardTitle: "مساحة عمل المتجر · مهام الفريق",
		summary: (r, q, d) => `${fmt.num(r, "ar")} قيد العمل · ${fmt.num(q, "ar")} في الانتظار · ${fmt.num(d, "ar")} مكتملة`,
		gRunning: "قيد التنفيذ",
		gQueued: "في الانتظار",
		gFinished: "المنتهية",
		pause: "إيقاف مؤقت",
		resume: "استئناف",
		cancel: "إلغاء",
		retry: "إعادة المحاولة",
		pausedTag: "متوقف مؤقتًا",
		failedTag: "فشل",
		canceledTag: "أُلغي",
		showMore: (n) => `عرض ${fmt.num(n, "ar")} إضافية`,
		kbdHint: "اسحب المقبض أو اضغط Space ثم سهمي الأعلى والأسفل لإعادة الترتيب.",
		emptyTitle: "القائمة فارغة",
		emptyBody: "أرسل مهمة إلى بترا أو أي عضو في الفريق لبدء القائمة التالية.",
		ctxTitle: "قائمة المهام",
		ctxSub: "أعد ترتيب المهام القادمة أو أعد تشغيل المهام الفاشلة.",
		ctxAction: "مهمة جديدة",
		running: [
			{ squad: "zurich", title: "مطابقة تسويات مدى اليومية", step: "مطابقة ١١٢ دفعة مع كشف الحساب البنكي", pct: 68, paused: false },
			{ squad: "giza", title: "مزامنة المخزون عبر القنوات", step: "تحديث الكميات في سلة والمتجر", pct: 41, paused: false },
		],
		runningPaused: [
			{ squad: "rio", title: "كتابة أوصاف المنتجات", step: "متوقف عند ١٨ من ٤٠ منتجًا", pct: 45, paused: true },
		],
		queued: [
			{ squad: "rio", title: "توليد صور المنتجات للاستوديو", meta: "ريو · ١٢ صنفًا · بعد مزامنة المخزون", focused: false },
			{ squad: "pisa", title: "تجهيز كشف شحن أرامكس", meta: "بيزا · ٢٦ طلبًا · محدد لإعادة الترتيب بالأسهم", focused: true },
			{ squad: "kyoto", title: "صياغة ردود سياسة الاسترجاع", meta: "كيوتو · ٧ محادثات مفتوحة", focused: false },
		],
		finished: [
			{ squad: "pisa", title: "إرسال تحديثات شحن الطلبات", meta: "بيزا · اكتملت خلال ٤٨ ث", state: "done" },
			{ squad: "zurich", title: "تصدير ملخص ضريبة القيمة المضافة", meta: "زيورخ · فشل: انتهت مهلة البوابة", state: "failed" },
			{ squad: "giza", title: "استيراد قائمة أسعار المورّد", meta: "الجيزة · ألغاها مو", state: "canceled" },
		],
		motion: [
			{ name: "إعادة ترتيب الطابور", recipe: "إعادة الترتيب (FLIP / View Transitions)", tokens: ["--ts-duration-enter", "--ts-ease-move"], reduced: "تتلاشى الصفوف في مواقعها الجديدة." },
			{ name: "شريط التقدم", recipe: "تدرج سلس", tokens: ["--ts-duration-enter", "--ts-ease-move"], reduced: "يتحدث العرض مباشرة دون حركة انتقالية." },
			{ name: "إيقاف مؤقت / استئناف", recipe: "تبديل الأيقونة والضغط", tokens: ["--ts-duration-press", "--ts-ease-pop"], reduced: "تلاشٍ متبادل بلا تصغير." },
			{ name: "إعادة المحاولة للطابور", recipe: "الظهور والاختفاء", tokens: ["--ts-duration-enter", "--ts-duration-exit", "--ts-ease-enter"], reduced: "تتلاشى من المنتهية وتظهر في الانتظار." },
		],
	},
};

function renderRunning(item, locale) {
	const t = T[locale];
	return `<div class="tq-running">
		<div class="tq-running__top">
			${squadAvatar(item.squad, locale, 30)}
			<div class="tq-running__copy">
				<p class="tq-running__title">${item.title}</p>
				<p class="tq-running__step">${item.step}</p>
			</div>
			<div class="tq-running__acts">
				${item.paused ? badge("default", t.pausedTag) : ""}
				${btn("ts-button--ghost ts-button--sm ts-button--icon-only", item.paused ? ico.play : ico.pause, `aria-label="${item.paused ? t.resume : t.pause}"`)}
				${btn("ts-button--ghost ts-button--sm ts-button--icon-only", ico.close, `aria-label="${t.cancel}"`)}
			</div>
		</div>
		<div class="tq-running__foot">
			<div class="ao-bar"><span class="ao-bar__fill ${item.paused ? "ao-bar__fill--paused" : "ao-bar__fill--info"}" style="inline-size:${item.pct}%"></span></div>
			<span class="tq-pct">${fmtPercent(item.pct, locale)}</span>
		</div>
	</div>`;
}

function renderQueued(item, idx, locale) {
	return `<div class="tq-qrow"${item.focused ? ' data-focused="true"' : ""}>
		<span class="tq-grip" aria-hidden="true">${ico.grip}</span>
		${squadAvatar(item.squad, locale, 26)}
		<div class="tq-qrow__copy">
			<p class="tq-qrow__title">${item.title}</p>
			<span class="tq-qrow__meta">${item.meta}</span>
		</div>
		<span class="tq-pos">#${fmt.num(idx + 1, locale)}</span>
	</div>`;
}

function renderDone(item, locale) {
	const t = T[locale];
	const mark = item.state === "done"
		? `<span class="ao-check" aria-hidden="true">${ico.check}</span>`
		: `<span class="ao-fail-mark" aria-hidden="true">${ico.close}</span>`;
	const action = item.state === "done"
		? ""
		: `${badge(item.state === "failed" ? "danger" : "default", item.state === "failed" ? t.failedTag : t.canceledTag)}${btn("ts-button--soft ts-button--sm", `${ico.retry}<span>${t.retry}</span>`)}`;
	return `<div class="tq-done">
		${mark}
		<div class="tq-done__copy">
			<p class="tq-done__title">${item.title}</p>
			<span class="tq-done__meta">${item.meta}</span>
		</div>
		${action}
	</div>`;
}

function renderQueue(locale, { running, queued, finished, moreCount = 4 }) {
	const t = T[locale];
	const empty = !running.length && !queued.length && !finished.length;
	return `<div class="tq-card">
		<div class="tq-head">
			<h3>${t.cardTitle}</h3>
			<span class="tq-summary">${t.summary(running.length, queued.length, finished.length + (finished.length ? moreCount : 0))}</span>
		</div>
		${
			empty
				? `<div class="tq-empty"><strong>${t.emptyTitle}</strong><span>${t.emptyBody}</span></div>`
				: `${
						running.length
							? `<div class="tq-group"><div class="tq-group__head"><span>${t.gRunning}</span><span class="tq-count">${fmt.num(running.length, locale)}</span></div><div class="tq-items">${running.map((r) => renderRunning(r, locale)).join("")}</div></div>`
							: ""
					}${
						queued.length
							? `<div class="tq-group"><div class="tq-group__head"><span>${t.gQueued}</span><span class="tq-count">${fmt.num(queued.length, locale)}</span></div><div class="tq-items">${queued.map((q, i) => renderQueued(q, i, locale)).join("")}</div><p class="tq-hint">${t.kbdHint}</p></div>`
							: ""
					}${
						finished.length
							? `<div class="tq-group"><div class="tq-group__head"><span>${t.gFinished}</span><span class="tq-count">${fmt.num(finished.length + moreCount, locale)}</span></div><div>${finished.map((f) => renderDone(f, locale)).join("")}</div>${moreCount > 0 ? `<div class="tq-more">${btn("ts-button--ghost ts-button--sm", t.showMore(moreCount))}</div>` : ""}</div>`
							: ""
					}`
		}
	</div>`;
}

function build(locale) {
	const t = T[locale];
	const full = renderQueue(locale, { running: t.running, queued: t.queued, finished: t.finished, moreCount: 4 });
	const paused = renderQueue(locale, { running: t.runningPaused, queued: [], finished: [], moreCount: 0 });
	const empty = renderQueue(locale, { running: [], queued: [], finished: [], moreCount: 0 });
	const compactPhone = renderQueue(locale, { running: t.running.slice(0, 1), queued: t.queued.slice(0, 2), finished: t.finished.slice(1, 2), moreCount: 3 });

	return `<main class="ao-board">
		${boardHeader(locale, t)}
		<section class="ao-section">
			<h2 class="ao-sec-title">${t.secStates}</h2>
			<div class="ao-grid-2">
				<div class="ao-panel"><p class="ao-panel__cap">${t.capActive}</p>${full}</div>
				<div style="display:grid;gap:var(--ts-space-5)">
					<div class="ao-panel"><p class="ao-panel__cap">${t.capPaused}</p>${paused}</div>
					<div class="ao-panel">${empty}</div>
				</div>
			</div>
		</section>
		<section class="ao-section">
			<h2 class="ao-sec-title">${t.secContext}</h2>
			${workspaceShell(locale, {
				active: 1,
				title: t.ctxTitle,
				subtitle: t.ctxSub,
				action: btn("ts-button--solid ts-button--sm", t.ctxAction),
				content: full,
			})}
		</section>
		${phoneSection(locale, null, compactPhone)}
		${motionBlock(locale, t.motion)}
	</main>`;
}

for (const [locale, theme] of [["en", "light"], ["en", "dark"], ["ar", "light"]]) {
	writeFileSync(
		`${out}task-queue-${locale}-${theme}.html`,
		page({ title: `TaskQueue · tensquads (${locale}, ${theme})`, locale, theme, css, body: build(locale) }),
	);
}
console.log("wrote task-queue comps");
