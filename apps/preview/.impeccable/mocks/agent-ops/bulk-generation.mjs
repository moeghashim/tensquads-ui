// BulkGeneration design comp (v0.7-agent-ops 001, PLAN.md D42).
// Run: node apps/preview/.impeccable/mocks/agent-ops/bulk-generation.mjs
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
.bg-card{min-inline-size:0;display:grid;gap:var(--ts-space-4);padding:var(--ts-space-5);border:1px solid var(--ts-border-subtle);border-radius:var(--ts-radius-2xl);background:var(--ts-surface)}
.bg-head{display:flex;flex-wrap:wrap;align-items:flex-start;justify-content:space-between;gap:var(--ts-space-3)}
.bg-head__left{display:flex;align-items:flex-start;gap:var(--ts-space-3);min-inline-size:0;flex:1}
.bg-head__icon{display:grid;place-items:center;inline-size:var(--ts-control-lg);block-size:var(--ts-control-lg);border-radius:var(--ts-radius-lg);background:var(--ts-discovery-surface);color:var(--ts-discovery-surface-text);flex:none}
.bg-head__copy{min-inline-size:0;display:grid;gap:var(--ts-space-0-5)}
.bg-head__copy h3{margin:0;color:var(--ts-text-emphasis);font-size:var(--ts-text-md-font-size);font-weight:600}
.bg-head__copy p{margin:0;color:var(--ts-text-secondary);font-size:var(--ts-text-xs-font-size)}
.bg-stats{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:var(--ts-space-3)}
.bg-big{display:flex;align-items:baseline;gap:var(--ts-space-1-5)}
.bg-big strong{color:var(--ts-text-emphasis);font-size:var(--ts-heading-lg-font-size);line-height:1;font-weight:600;font-variant-numeric:tabular-nums}
.bg-big span{color:var(--ts-text-secondary);font-size:var(--ts-text-xs-font-size)}
.bg-meta{display:flex;flex-wrap:wrap;align-items:center;gap:var(--ts-space-3);color:var(--ts-text-secondary);font-size:var(--ts-text-xs-font-size);font-variant-numeric:tabular-nums}
.bg-meta b{color:var(--ts-text-emphasis);font-weight:600}
.bg-map{display:grid;grid-template-columns:repeat(20,minmax(0,1fr));gap:var(--ts-space-1)}
.bg-cell{block-size:var(--ts-space-3);border-radius:var(--ts-radius-2xs);background:var(--ts-surface-tertiary)}
.bg-cell[data-s="done"]{background:var(--ts-primary-solid)}
.bg-cell[data-s="running"]{background:var(--ts-discovery-solid)}
.bg-cell[data-s="failed"]{background:var(--ts-danger-solid)}
.bg-cell[data-s="excluded"]{background:var(--ts-border)}
.bg-legend{display:flex;flex-wrap:wrap;gap:var(--ts-space-3);color:var(--ts-text-secondary);font-size:var(--ts-text-2xs-font-size)}
.bg-legend span{display:inline-flex;align-items:center;gap:var(--ts-space-1)}
.bg-legend i{display:inline-block;inline-size:var(--ts-space-2);block-size:var(--ts-space-2);border-radius:var(--ts-radius-2xs)}
.bg-legend i[data-s="done"]{background:var(--ts-primary-solid)}
.bg-legend i[data-s="running"]{background:var(--ts-discovery-solid)}
.bg-legend i[data-s="failed"]{background:var(--ts-danger-solid)}
.bg-legend i[data-s="queued"]{background:var(--ts-surface-tertiary);border:1px solid var(--ts-border)}
.bg-rows{display:grid;border:1px solid var(--ts-border-subtle);border-radius:var(--ts-radius-xl);overflow:hidden}
.bg-row{display:grid;gap:var(--ts-space-1-5);padding:var(--ts-space-3);border-block-end:1px solid var(--ts-border-subtle);background:var(--ts-surface)}
.bg-row:last-child{border-block-end:0}
.bg-row[data-excluded="true"]{background:var(--ts-surface-secondary);opacity:0.7}
.bg-row__top{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:var(--ts-space-2)}
.bg-row__id{display:flex;align-items:center;gap:var(--ts-space-2);color:var(--ts-text-emphasis);font-size:var(--ts-text-sm-font-size);font-weight:500}
.bg-check{inline-size:var(--ts-icon-sm);block-size:var(--ts-icon-sm);border-radius:var(--ts-radius-xs);border:1.5px solid var(--ts-border-strong);display:inline-grid;place-items:center;flex:none;background:var(--ts-surface)}
.bg-check[data-checked="true"]{border-color:var(--ts-primary-solid);background:var(--ts-primary-solid);color:var(--ts-text-inverse)}
.bg-check svg{inline-size:var(--ts-icon-xs);block-size:var(--ts-icon-xs)}
.bg-diff{display:grid;gap:var(--ts-space-1);font-size:var(--ts-text-xs-font-size);line-height:var(--ts-text-xs-line-height)}
.bg-old{color:var(--ts-text-tertiary);text-decoration:line-through}
.bg-new{color:var(--ts-text)}
.bg-stream{color:var(--ts-discovery-surface-text);font-size:var(--ts-text-xs-font-size)}
.bg-err{color:var(--ts-danger-surface-text);font-size:var(--ts-text-xs-font-size)}
.bg-foot{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:var(--ts-space-2-5);padding-block-start:var(--ts-space-3);border-block-start:1px solid var(--ts-border-subtle)}
.bg-foot__acts{display:flex;flex-wrap:wrap;align-items:center;gap:var(--ts-space-2)}
.bg-applied-banner{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:var(--ts-space-3);padding:var(--ts-space-3);border-radius:var(--ts-radius-xl);background:var(--ts-success-surface);color:var(--ts-success-surface-text);font-size:var(--ts-text-sm-font-size);font-weight:500}
.bg-applied-banner__copy{display:flex;align-items:center;gap:var(--ts-space-2)}
.ao-phone .bg-card{padding:var(--ts-space-4)}
.ao-phone .bg-map{grid-template-columns:repeat(10,minmax(0,1fr))}
`;

const T = {
	en: {
		eyebrow: "v0.7-agent-ops · Component 4",
		title: "BulkGeneration",
		lead: "Run one instruction across many rows at once, such as Arabic and English descriptions for 40 products. A compact cell map tracks queued, running, done and failed rows alongside SAR cost, review toggles, retry and undo.",
		secStates: "Lifecycle states",
		secContext: "In context · Store workspace",
		capRunning: "Running (live cell map + streaming rows)",
		capPaused: "Paused (in-flight finished, rest held)",
		capReview: "Review (include / exclude rows + retry failed)",
		capApplying: "Applying selected rows",
		capApplied: "Applied (with Undo)",
		jobTitle: "Product descriptions · AR + EN",
		instruction: "Two short sentences per product, warm and plain, only verified specs.",
		ofTotal: (n) => `of ${n} products`,
		costLabel: "Cost",
		failedCount: (n) => `${n} failed`,
		legend: { done: "Done", running: "Writing", failed: "Failed", queued: "Queued" },
		states: { running: "Running", paused: "Paused", review: "Review", applying: "Applying", applied: "Applied" },
		pause: "Pause",
		resume: "Resume",
		cancel: "Cancel",
		retryFailed: (n) => `Retry ${n} failed`,
		applyBtn: (n) => `Apply ${n} changes`,
		undo: "Undo",
		applyingNote: "Writing 36 approved descriptions to Store workspace…",
		appliedNote: "36 product descriptions updated by Rio · Approved by Moe",
		ctxTitle: "Catalog bulk edit",
		ctxSub: "Review Rio's generated descriptions before publishing to Store workspace.",
		rows: [
			{ sku: "SKU-1042", name: "Ceramic pour-over kettle", old: "White kettle for coffee.", next: "Matte stoneware kettle with a slow-pour gooseneck spout for balanced daily brews.", status: "done", included: true },
			{ sku: "SKU-1048", name: "Linen table runner", old: "Beige linen runner.", next: "Washed natural linen runner in warm sand, hemmed for everyday dining.", status: "done", included: false },
			{ sku: "SKU-1051", name: "Brass spice grinder", old: "Spice mill.", next: "Error: product dimensions missing from catalog spec.", status: "failed", included: false },
		],
		streamRow: { sku: "SKU-1064", name: "Stoneware espresso cup set", text: "Stackable kiln-fired cups sized for double espresso…" },
		motion: [
			{ name: "Row cell map", recipe: "State fill transition", tokens: ["--ts-duration-basic", "--ts-ease-basic"], reduced: "Cells switch colour immediately." },
			{ name: "Counts and SAR cost", recipe: "Rolling digits", tokens: ["--ts-stagger", "--ts-ease-move"], reduced: "Values fade to the new total." },
			{ name: "Streaming row text", recipe: "Content resolve", tokens: ["--ts-duration-enter", "--ts-ease-enter"], reduced: "Text fades in without blur." },
			{ name: "Apply complete", recipe: "Drawn marks", tokens: ["--ts-duration-enter", "--ts-ease-enter"], reduced: "Check mark fades in already drawn." },
		],
	},
	ar: {
		eyebrow: "v0.7-agent-ops · المكوّن ٤",
		title: "التوليد الجماعي (BulkGeneration)",
		lead: "تشغيل تعليمات واحدة على صفوف متعددة دفعة واحدة، مثل أوصاف ٤٠ منتجًا بالعربية والإنجليزية. تعرض خريطة الخلايا حالة كل صف مع التكلفة بالريال ومراجعة التعديلات وإعادة المحاولة والتراجع.",
		secStates: "حالات دورة العمل",
		secContext: "في السياق · مساحة عمل المتجر",
		capRunning: "قيد التشغيل (خريطة الخلايا وصفوف مباشرة)",
		capPaused: "متوقف مؤقتًا (اكتمال الجاري وتعليق الباقي)",
		capReview: "المراجعة (تضمين أو استبعاد الصفوف وإعادة الفاشلة)",
		capApplying: "جارٍ التطبيق على الصفوف المختارة",
		capApplied: "تم التطبيق (مع تراجع)",
		jobTitle: "أوصاف المنتجات · عربي وإنجليزي",
		instruction: "جملتان قصيرتان لكل منتج بأسلوب واضح ودافئ دون مواصفات غير مؤكدة.",
		ofTotal: (n) => `من ${fmt.num(n, "ar")} منتجًا`,
		costLabel: "التكلفة",
		failedCount: (n) => `${fmt.num(n, "ar")} فشل`,
		legend: { done: "تم", running: "يكتب الآن", failed: "فشل", queued: "في الانتظار" },
		states: { running: "قيد التشغيل", paused: "متوقف مؤقتًا", review: "مراجعة", applying: "جارٍ التطبيق", applied: "تم التطبيق" },
		pause: "إيقاف مؤقت",
		resume: "استئناف",
		cancel: "إلغاء",
		retryFailed: (n) => `إعادة ${fmt.num(n, "ar")} فاشلة`,
		applyBtn: (n) => `تطبيق ${fmt.num(n, "ar")} تعديلًا`,
		undo: "تراجع",
		applyingNote: "جارٍ حفظ ٣٦ وصفًا معتمدًا في مساحة عمل المتجر…",
		appliedNote: "تم تحديث ٣٦ وصف منتج بواسطة ريو · اعتماد مو",
		ctxTitle: "تعديل الكتالوج الجماعي",
		ctxSub: "راجع الأوصاف التي كتبها ريو قبل نشرها في مساحة عمل المتجر.",
		rows: [
			{ sku: "SKU-1042", name: "إبريق ترشيح خزفي", old: "إبريق أبيض للقهوة.", next: "إبريق خزفي مطفي بفوهة دقيقة لصبّ متوازن وتحضير يومي هادئ.", status: "done", included: true },
			{ sku: "SKU-1048", name: "مفرش طاولة كتان", old: "مفرش كتان بيج.", next: "مفرش من الكتان الطبيعي المغسول بلون رملي دافئ ومُخيط للاستخدام اليومي.", status: "done", included: false },
			{ sku: "SKU-1051", name: "مطحنة بهارات نحاسية", old: "مطحنة بهارات.", next: "تعذر التوليد: أبعاد المنتج غير موجودة في بطاقة الكتالوج.", status: "failed", included: false },
		],
		streamRow: { sku: "SKU-1064", name: "طقم أكواب إسبريسو حجرية", text: "أكواب خزفية قابلة للتكديس بمقاس مثالي للإسبريسو المزدوج…" },
		motion: [
			{ name: "خريطة خلايا الصفوف", recipe: "انتقال لون الحالة", tokens: ["--ts-duration-basic", "--ts-ease-basic"], reduced: "تتغير ألوان الخلايا مباشرة." },
			{ name: "العدادات والتكلفة بالريال", recipe: "الأرقام الدوّارة", tokens: ["--ts-stagger", "--ts-ease-move"], reduced: "تتلاشى القيم إلى الإجمالي الجديد." },
			{ name: "نص الصف المتدفق", recipe: "ظهور المحتوى", tokens: ["--ts-duration-enter", "--ts-ease-enter"], reduced: "يظهر النص بالتلاشي دون تمويه." },
			{ name: "اكتمال التطبيق", recipe: "العلامات المرسومة", tokens: ["--ts-duration-enter", "--ts-ease-enter"], reduced: "تظهر علامة الصح مرسومة بالتلاشي." },
		],
	},
};

function makeMap(cells) {
	return `<div class="bg-map" aria-hidden="true">${cells.map((s) => `<span class="bg-cell" data-s="${s}"></span>`).join("")}</div>`;
}

function cellsFor(mode) {
	const arr = [];
	for (let i = 0; i < 40; i++) {
		if (mode === "running") {
			if (i === 7) arr.push("failed");
			else if (i < 22) arr.push("done");
			else if (i < 26) arr.push("running");
			else arr.push("queued");
		} else if (mode === "paused") {
			if (i === 7) arr.push("failed");
			else if (i < 24) arr.push("done");
			else arr.push("queued");
		} else if (mode === "review") {
			if (i === 7 || i === 29) arr.push("failed");
			else if (i === 14 || i === 21) arr.push("excluded");
			else arr.push("done");
		} else {
			if (i === 7 || i === 29 || i === 14 || i === 21) arr.push("excluded");
			else arr.push("done");
		}
	}
	return arr;
}

function renderCard(locale, mode, { showRows = true } = {}) {
	const t = T[locale];
	const tone =
		mode === "running" ? "info" : mode === "paused" ? "default" : mode === "review" ? "warning" : mode === "applying" ? "info" : "success";
	const doneNum = mode === "running" ? 21 : mode === "paused" ? 23 : mode === "review" ? 38 : 36;
	const costNum = mode === "running" ? 4.85 : mode === "paused" ? 5.2 : 8.4;
	const failedNum = mode === "review" ? 2 : mode === "running" || mode === "paused" ? 1 : 0;

	let middle = "";
	if (showRows && (mode === "running" || mode === "paused")) {
		const r = t.streamRow;
		middle = `<div class="bg-rows">
			<div class="bg-row">
				<div class="bg-row__top"><span class="bg-row__id"><bdi dir="ltr" class="ao-mono">${r.sku}</bdi><span>${r.name}</span></span>${badge("info", t.legend.running)}</div>
				<div class="bg-stream">${r.text}</div>
			</div>
			<div class="bg-row">
				<div class="bg-row__top"><span class="bg-row__id"><bdi dir="ltr" class="ao-mono">${t.rows[0].sku}</bdi><span>${t.rows[0].name}</span></span>${badge("success", t.legend.done)}</div>
				<div class="bg-new">${t.rows[0].next}</div>
			</div>
		</div>`;
	} else if (showRows && mode === "review") {
		middle = `<div class="bg-rows">${t.rows
			.map((row) => {
				const isFail = row.status === "failed";
				return `<div class="bg-row" data-excluded="${!row.included && !isFail}">
					<div class="bg-row__top">
						<span class="bg-row__id">
							<span class="bg-check" data-checked="${row.included}">${row.included ? ico.check : ""}</span>
							<bdi dir="ltr" class="ao-mono">${row.sku}</bdi>
							<span>${row.name}</span>
						</span>
						${isFail ? badge("danger", t.legend.failed) : ""}
					</div>
					${
						isFail
							? `<div class="bg-err">${row.next}</div>`
							: `<div class="bg-diff"><span class="bg-old">${row.old}</span><span class="bg-new">${row.next}</span></div>`
					}
				</div>`;
			})
			.join("")}</div>`;
	} else if (mode === "applying") {
		middle = `<div style="display:grid;gap:var(--ts-space-2)">
			<div class="ao-bar"><span class="ao-bar__fill ao-bar__fill--info" style="inline-size:72%"></span></div>
			<span style="color:var(--ts-text-secondary);font-size:var(--ts-text-xs-font-size)">${t.applyingNote} (${fmtPercent(72, locale)})</span>
		</div>`;
	} else if (mode === "applied") {
		middle = `<div class="bg-applied-banner">
			<span class="bg-applied-banner__copy">${ico.check}<span>${t.appliedNote}</span></span>
			${btn("ts-button--outline ts-button--sm", `${ico.undo}<span>${t.undo}</span>`)}
		</div>`;
	}

	let footer = "";
	if (mode === "running") {
		footer = `<div class="bg-foot">
			<div class="bg-legend">
				<span><i data-s="done"></i>${t.legend.done}</span>
				<span><i data-s="running"></i>${t.legend.running}</span>
				<span><i data-s="failed"></i>${t.legend.failed}</span>
				<span><i data-s="queued"></i>${t.legend.queued}</span>
			</div>
			<div class="bg-foot__acts">
				${btn("ts-button--soft ts-button--sm", `${ico.pause}<span>${t.pause}</span>`)}
				${btn("ts-button--ghost ts-button--sm", t.cancel)}
			</div>
		</div>`;
	} else if (mode === "paused") {
		footer = `<div class="bg-foot">
			<span class="ao-num" style="color:var(--ts-text-secondary);font-size:var(--ts-text-xs-font-size)">${fmt.num(16, locale)} ${t.legend.queued}</span>
			<div class="bg-foot__acts">
				${btn("ts-button--solid ts-button--sm", `${ico.play}<span>${t.resume}</span>`)}
				${btn("ts-button--ghost ts-button--sm", t.cancel)}
			</div>
		</div>`;
	} else if (mode === "review") {
		footer = `<div class="bg-foot">
			${btn("ts-button--outline ts-button--sm", `${ico.retry}<span>${t.retryFailed(2)}</span>`)}
			<div class="bg-foot__acts">
				${btn("ts-button--solid ts-button--sm", t.applyBtn(36))}
			</div>
		</div>`;
	}

	return `<article class="bg-card">
		<div class="bg-head">
			<div class="bg-head__left">
				<span class="bg-head__icon">${ico.spark}</span>
				<div class="bg-head__copy">
					<h3>${t.jobTitle}</h3>
					<p>${t.instruction}</p>
				</div>
			</div>
			${badge(tone, t.states[mode])}
		</div>
		<div class="bg-stats">
			<div class="bg-big"><strong>${fmt.num(doneNum, locale)}</strong><span>${t.ofTotal(40)}</span></div>
			<div class="bg-meta">
				${failedNum > 0 ? `<span style="color:var(--ts-danger-surface-text)">${t.failedCount(failedNum)}</span>` : ""}
				<span>${t.costLabel}: <b>${fmt.sar(costNum, locale)}</b></span>
				${squadAvatar("rio", locale, 22)}
			</div>
		</div>
		${makeMap(cellsFor(mode))}
		${middle}
		${footer}
	</article>`;
}

function build(locale) {
	const t = T[locale];
	return `<main class="ao-board">
		${boardHeader(locale, t)}
		<section class="ao-section">
			<h2 class="ao-sec-title">${t.secStates}</h2>
			<div class="ao-grid-2">
				<div class="ao-panel"><p class="ao-panel__cap">${t.capRunning}</p>${renderCard(locale, "running")}</div>
				<div class="ao-panel"><p class="ao-panel__cap">${t.capPaused}</p>${renderCard(locale, "paused", { showRows: false })}</div>
				<div class="ao-panel"><p class="ao-panel__cap">${t.capReview}</p>${renderCard(locale, "review")}</div>
				<div style="display:grid;gap:var(--ts-space-5)">
					<div class="ao-panel"><p class="ao-panel__cap">${t.capApplying}</p>${renderCard(locale, "applying", { showRows: false })}</div>
					<div class="ao-panel"><p class="ao-panel__cap">${t.capApplied}</p>${renderCard(locale, "applied", { showRows: false })}</div>
				</div>
			</div>
		</section>
		<section class="ao-section">
			<h2 class="ao-sec-title">${t.secContext}</h2>
			${workspaceShell(locale, {
				active: 3,
				title: t.ctxTitle,
				subtitle: t.ctxSub,
				content: renderCard(locale, "review"),
			})}
		</section>
		${phoneSection(locale, null, renderCard(locale, "review"))}
		${motionBlock(locale, t.motion)}
	</main>`;
}

for (const [locale, theme] of [["en", "light"], ["en", "dark"], ["ar", "light"]]) {
	writeFileSync(
		`${out}bulk-generation-${locale}-${theme}.html`,
		page({ title: `BulkGeneration · tensquads (${locale}, ${theme})`, locale, theme, css, body: build(locale) }),
	);
}
console.log("wrote bulk-generation comps");
