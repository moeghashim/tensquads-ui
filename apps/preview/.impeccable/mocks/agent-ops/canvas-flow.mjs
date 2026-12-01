// Canvas flow motion design comp (v0.7-agent-ops 001, PLAN.md D42).
// Uses real .ts-canvas and .ts-node classes from packages/ui/src/styles/{canvas,node}.css.
// Run: node apps/preview/.impeccable/mocks/agent-ops/canvas-flow.mjs
import { writeFileSync } from "node:fs";
import {
	badge,
	boardHeader,
	btn,
	fmt,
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
.cf-shell{min-inline-size:0;border:1px solid var(--ts-border-subtle);border-radius:var(--ts-radius-2xl);background:var(--ts-surface);overflow:hidden}
.cf-bar{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:var(--ts-space-3);padding:var(--ts-space-3) var(--ts-space-4);border-block-end:1px solid var(--ts-border-subtle);background:var(--ts-surface)}
.cf-bar__left{display:flex;align-items:center;gap:var(--ts-space-2-5);min-inline-size:0}
.cf-bar__left strong{color:var(--ts-text-emphasis);font-size:var(--ts-text-sm-font-size);font-weight:600}
.cf-bar__left span{color:var(--ts-text-secondary);font-size:var(--ts-text-xs-font-size)}
.cf-bar__right{display:flex;flex-wrap:wrap;align-items:center;gap:var(--ts-space-2)}
.cf-stage-wrap{position:relative;overflow-x:auto;background:var(--ts-canvas)}
.cf-stage{position:relative;inline-size:860px;block-size:330px;margin-inline:auto;background-image:radial-gradient(circle,var(--ts-dot-grid) 1px,transparent 1px);background-size:20px 20px}
.cf-stage[data-paused="true"]{opacity:0.92}
.cf-edges{position:absolute;inset:0;inline-size:100%;block-size:100%;pointer-events:none;overflow:visible}
.cf-edge{fill:none;stroke:var(--ts-edge);stroke-width:1.6}
.cf-edge[data-dim="true"]{opacity:0.4}
.cf-edge[data-path="true"]{stroke:var(--ts-info-solid);stroke-width:2.2}
.cf-edge[data-paused="true"]{stroke:var(--ts-gray-400);stroke-width:1.8;stroke-dasharray:5 5}
.cf-dot{fill:var(--ts-info-solid)}
.cf-dot--ring{fill:var(--ts-info-surface);stroke:var(--ts-info-solid);stroke-width:1.2}
.cf-node-wrap{position:absolute}
.cf-node-wrap[data-dim="true"]{opacity:0.48}
.cf-node-wrap .ts-node[data-path="true"]{box-shadow:0 0 0 2px var(--ts-info-solid)}
.cf-node-wrap .ts-node[data-needs="true"]{box-shadow:0 0 0 2px var(--ts-warning-solid)}
.cf-node-wrap .ts-node[data-paused="true"]{box-shadow:0 0 0 1.5px var(--ts-border-strong)}
.cf-needs-pill{position:absolute;inset-block-start:calc(-1 * var(--ts-space-3));inset-inline-end:var(--ts-space-2-5);z-index:2;display:inline-flex;border-radius:var(--ts-radius-full);background:var(--ts-surface);box-shadow:var(--ts-shadow-hairline)}
.cf-foot{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:var(--ts-space-3);padding:var(--ts-space-3) var(--ts-space-4);border-block-start:1px solid var(--ts-border-subtle);background:var(--ts-surface-secondary);font-size:var(--ts-text-xs-font-size);color:var(--ts-text-secondary)}
.cf-legend{display:flex;flex-wrap:wrap;align-items:center;gap:var(--ts-space-3)}
.cf-legend span{display:inline-flex;align-items:center;gap:var(--ts-space-1-5)}
.cf-inspector{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:var(--ts-space-3);padding:var(--ts-space-3) var(--ts-space-4);border-block-start:1px solid var(--ts-border-subtle);background:var(--ts-surface)}
.cf-inspector__who{display:flex;align-items:center;gap:var(--ts-space-2-5);min-inline-size:0}
.cf-inspector__who strong{display:block;color:var(--ts-text-emphasis);font-size:var(--ts-text-sm-font-size);font-weight:600}
.cf-inspector__who span{display:block;color:var(--ts-text-secondary);font-size:var(--ts-text-xs-font-size)}
.cf-mobile-flow{display:grid;gap:var(--ts-space-2)}
.cf-mstep{display:flex;align-items:center;justify-content:space-between;gap:var(--ts-space-2-5);padding:var(--ts-space-2-5) var(--ts-space-3);border:1px solid var(--ts-border-subtle);border-radius:var(--ts-radius-xl);background:var(--ts-surface)}
.cf-mstep[data-path="true"]{border-color:var(--ts-info-solid)}
.cf-mstep[data-needs="true"]{border-color:var(--ts-warning-solid)}
.cf-mstep__left{display:flex;align-items:center;gap:var(--ts-space-2-5);min-inline-size:0}
.cf-mstep__copy{min-inline-size:0}
.cf-mstep__copy strong{display:block;color:var(--ts-text-emphasis);font-size:var(--ts-text-sm-font-size);font-weight:500}
.cf-mstep__copy span{display:block;color:var(--ts-text-secondary);font-size:var(--ts-text-xs-font-size)}
.cf-mconn{display:flex;justify-content:center;block-size:var(--ts-space-3);position:relative}
.cf-mconn::before{content:"";inline-size:2px;block-size:100%;background:var(--ts-info-solid);border-radius:var(--ts-radius-full)}
`;

const T = {
	en: {
		eyebrow: "v0.7-agent-ops · Component 6",
		title: "Canvas flow motion",
		lead: "Live execution overlay on our existing Nodes workflow builder: selecting a node highlights its whole path, dots travel along busy edges, nodes waiting on a person show Needs you, and pausing freezes motion cleanly.",
		secStates: "Active path and paused states",
		secContext: "In context · Store workspace",
		capActive: "Running · Zurich selected (full path highlighted, dots moving on busy edges, Ask Moe needs you)",
		capPaused: "Paused · Flow dots stopped, dashed paused edges, Resume ready",
		wfName: "Order & settlement triage",
		wfMeta: "4 squadmates · 6 steps",
		liveTag: "Running",
		pausedTag: "Paused",
		needsYou: "Needs you",
		pause: "Pause",
		resume: "Resume",
		openApproval: "Open approval",
		selectedTitle: "Selected path: Petra → Classify → Zurich → End",
		selectedMeta: "Zurich is reconciling Mada batch MADA-2026-1128 (68%).",
		legendPath: "Selected path",
		legendBusy: "Travelling flow dot",
		legendNeeds: "Waiting on person",
		legendPaused: "Paused edge",
		ctxTitle: "Workflows",
		ctxSub: "Inspect live runs directly on the Nodes canvas in Store workspace.",
		nodes: {
			start: { title: "Petra · Lead", meta: "Start · trigger" },
			classify: { title: "Classify event", meta: "Logic · classify", branches: ["Settlement", "Stock", "Approval"] },
			zurich: { title: "Reconcile Mada", meta: "Agent · Zurich" },
			giza: { title: "Sync stock", meta: "Agent · Giza" },
			approval: { title: "Ask Moe", meta: "Logic · user approval" },
			end: { title: "End", meta: "Complete" },
		},
		motion: [
			{ name: "Path highlight", recipe: "Stroke + opacity settle", tokens: ["--ts-duration-enter", "--ts-ease-move"], reduced: "Path highlight switches immediately without fade lag." },
			{ name: "Busy edge dots", recipe: "Continuous path travel", tokens: ["--ts-duration-enter", "--ts-ease-basic"], reduced: "Static indicator dot at edge midpoint; no travel." },
			{ name: "Needs you badge", recipe: "Enter + subtle ring", tokens: ["--ts-duration-enter", "--ts-ease-pop"], reduced: "Badge fades in in place." },
			{ name: "Pause workflow", recipe: "Stop loop + dashed edge", tokens: ["--ts-duration-basic", "--ts-ease-basic"], reduced: "Edges switch immediately to dashed paused state." },
		],
	},
	ar: {
		eyebrow: "v0.7-agent-ops · المكوّن ٦",
		title: "حركة تدفق لوحة العقد (Canvas flow)",
		lead: "طبقة تنفيذ حية على محرر سير العمل الحالي (Nodes): تحديد عقدة يبرز مسارها بالكامل، وتتحرك نقاط على الروابط النشطة، وتعرض العقدة التي تنتظر قرارًا شارة بانتظارك، ويتجمد التدفق بسلاسة عند الإيقاف المؤقت.",
		secStates: "المسار النشط وحالة الإيقاف المؤقت",
		secContext: "في السياق · مساحة عمل المتجر",
		capActive: "قيد التشغيل · زيورخ محدد (المسار كاملًا بارز، نقاط تتحرك على الروابط، وقرار مو بانتظارك)",
		capPaused: "متوقف مؤقتًا · النقاط متوقفة، روابط متقطعة، وزر الاستئناف جاهز",
		wfName: "فرز الطلبات والتسويات",
		wfMeta: "٤ من الفريق · ٦ خطوات",
		liveTag: "قيد التشغيل",
		pausedTag: "متوقف مؤقتًا",
		needsYou: "بانتظارك",
		pause: "إيقاف مؤقت",
		resume: "استئناف",
		openApproval: "فتح الموافقة",
		selectedTitle: "المسار المحدد: بترا ← تصنيف ← زيورخ ← النهاية",
		selectedMeta: "زيورخ يطابق دفعة مدى MADA-2026-1128 بنسبة ٦٨٪.",
		legendPath: "المسار المحدد",
		legendBusy: "نقطة تدفق نشطة",
		legendNeeds: "بانتظار قرار بشري",
		legendPaused: "رابط متوقف مؤقتًا",
		ctxTitle: "سير العمل",
		ctxSub: "راقب التشغيل الحي مباشرة على لوحة العقد في مساحة عمل المتجر.",
		nodes: {
			start: { title: "بترا · القائدة", meta: "البداية · مُشغِّل" },
			classify: { title: "تصنيف الحدث", meta: "منطق · تصنيف", branches: ["تسوية", "مخزون", "موافقة"] },
			zurich: { title: "مطابقة مدى", meta: "وكيل · زيورخ" },
			giza: { title: "مزامنة المخزون", meta: "وكيل · الجيزة" },
			approval: { title: "قرار مو", meta: "منطق · موافقة بشرية" },
			end: { title: "النهاية", meta: "مكتمل" },
		},
		motion: [
			{ name: "إبراز المسار", recipe: "انتقال خط وشفافية", tokens: ["--ts-duration-enter", "--ts-ease-move"], reduced: "يبرز المسار مباشرة دون انتقال تدريجي." },
			{ name: "نقاط الروابط النشطة", recipe: "حركة مستمرة على المسار", tokens: ["--ts-duration-enter", "--ts-ease-basic"], reduced: "نقطة ثابتة في منتصف الرابط دون حركة." },
			{ name: "شارة بانتظارك", recipe: "ظهور مع حلقة هادئة", tokens: ["--ts-duration-enter", "--ts-ease-pop"], reduced: "تظهر الشارة بالتلاشي في مكانها." },
			{ name: "إيقاف سير العمل مؤقتًا", recipe: "إيقاف الحركة وخط متقطع", tokens: ["--ts-duration-basic", "--ts-ease-basic"], reduced: "تتحول الروابط مباشرة إلى الخط المتقطع." },
		],
	},
};

const STAGE_W = 860;

// Logical LTR positions; mirror automatically in RTL so flow runs right-to-left (D30).
const LAYOUT = [
	{ id: "start", x: 24, y: 128, w: 146, h: 54, family: "end", icon: ico.play, onPath: true },
	{ id: "classify", x: 218, y: 74, w: 186, h: 162, family: "logic", icon: ico.branch, onPath: true, hasBranches: true },
	{ id: "zurich", x: 470, y: 34, w: 174, h: 54, family: "agent", icon: ico.spark, onPath: true, selected: true },
	{ id: "giza", x: 470, y: 128, w: 174, h: 54, family: "agent", icon: ico.tool, onPath: false },
	{ id: "approval", x: 470, y: 222, w: 174, h: 54, family: "logic", icon: ico.alert, onPath: false, needs: true },
	{ id: "end", x: 706, y: 128, w: 126, h: 54, family: "end", icon: ico.check, onPath: true },
];

const EDGES = [
	{ from: "start", to: "classify", path: true, busy: true },
	{ from: "classify", branch: 0, to: "zurich", path: true, busy: true },
	{ from: "classify", branch: 1, to: "giza", path: false, busy: false },
	{ from: "classify", branch: 2, to: "approval", path: false, busy: true },
	{ from: "zurich", to: "end", path: true, busy: true },
	{ from: "giza", to: "end", path: false, busy: false },
	{ from: "approval", to: "end", path: false, busy: false },
];

function cubicPoint(x1, y1, cx1, cy1, cx2, cy2, x2, y2, t) {
	const u = 1 - t;
	const x = u * u * u * x1 + 3 * u * u * t * cx1 + 3 * u * t * t * cx2 + t * t * t * x2;
	const y = u * u * u * y1 + 3 * u * u * t * cy1 + 3 * u * t * t * cy2 + t * t * t * y2;
	return [x, y];
}

function renderCanvas(locale, { paused = false } = {}) {
	const t = T[locale];
	const rtl = locale === "ar";
	const byId = Object.fromEntries(LAYOUT.map((n) => [n.id, n]));

	const boxX = (n) => (rtl ? STAGE_W - n.x - n.w : n.x);
	const outPt = (n, branchIdx) => {
		const x = rtl ? boxX(n) : boxX(n) + n.w;
		const y = branchIdx !== undefined ? n.y + 68 + branchIdx * 32 : n.y + 27;
		return [x, y];
	};
	const inPt = (n) => [rtl ? boxX(n) + n.w : boxX(n), n.y + 27];

	const edgesSvg = EDGES.map((e) => {
		const [x1, y1] = outPt(byId[e.from], e.branch);
		const [x2, y2] = inPt(byId[e.to]);
		const dx = (x2 - x1) * 0.45;
		const cx1 = x1 + dx;
		const cy1 = y1;
		const cx2 = x2 - dx;
		const cy2 = y2;
		const d = `M${x1} ${y1} C${cx1} ${cy1} ${cx2} ${cy2} ${x2} ${y2}`;
		const clsAttr = paused
			? ' data-paused="true"'
			: e.path
				? ' data-path="true"'
				: ' data-dim="true"';
		let dots = "";
		if (!paused && e.busy) {
			const ts = e.path ? [0.28, 0.72] : [0.52];
			dots = ts
				.map((pos) => {
					const [px, py] = cubicPoint(x1, y1, cx1, cy1, cx2, cy2, x2, y2, pos);
					return `<circle class="cf-dot--ring" cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="6"/><circle class="cf-dot" cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="3"/>`;
				})
				.join("");
		}
		return `<path class="cf-edge" d="${d}"${clsAttr}/>${dots}`;
	}).join("");

	const nodesHtml = LAYOUT.map((n) => {
		const copy = t.nodes[n.id];
		const left = boxX(n);
		const dim = !paused && !n.onPath && !n.needs;
		const nodeAttrs = paused
			? ' data-paused="true"'
			: n.needs
				? ' data-needs="true"'
				: n.onPath
					? ' data-path="true"'
					: "";
		const branchesHtml = n.hasBranches
			? `<div class="ts-node__branches">${copy.branches
					.map((label) => `<div class="ts-node__branch"><span class="ts-node__branch-label">${label}</span><span class="ts-node__port ts-node__port--out"></span></div>`)
					.join("")}</div>`
			: "";
		return `<div class="cf-node-wrap" style="left:${left}px;top:${n.y}px;inline-size:${n.w}px"${dim ? ' data-dim="true"' : ""}>
			${n.needs ? `<span class="cf-needs-pill">${badge("warning", t.needsYou)}</span>` : ""}
			<div class="ts-node" data-family="${n.family}"${n.selected ? ' data-selected="true"' : ""}${nodeAttrs} style="inline-size:100%">
				${n.id !== "start" ? '<span class="ts-node__port ts-node__port--in"></span>' : ""}
				<div class="ts-node__head">
					<span class="ts-node__icon">${n.icon}</span>
					<div class="ts-node__copy">
						<span class="ts-node__title">${copy.title}</span>
						<span class="ts-node__meta">${copy.meta}</span>
					</div>
				</div>
				${branchesHtml}
				${!n.hasBranches && n.id !== "end" ? '<span class="ts-node__port ts-node__port--out"></span>' : ""}
			</div>
		</div>`;
	}).join("");

	return `<div class="cf-shell">
		<div class="cf-bar">
			<div class="cf-bar__left">
				<strong>${t.wfName}</strong>
				${badge(paused ? "default" : "info", paused ? t.pausedTag : t.liveTag)}
				<span>${t.wfMeta}</span>
			</div>
			<div class="cf-bar__right">
				${paused ? btn("ts-button--solid ts-button--sm", `${ico.play}<span>${t.resume}</span>`) : btn("ts-button--soft ts-button--sm", `${ico.pause}<span>${t.pause}</span>`)}
			</div>
		</div>
		<div class="cf-stage-wrap">
			<div class="cf-stage" data-paused="${paused}">
				<svg class="cf-edges" viewBox="0 0 ${STAGE_W} 330" aria-hidden="true">${edgesSvg}</svg>
				${nodesHtml}
			</div>
		</div>
		${
			!paused
				? `<div class="cf-inspector">
					<div class="cf-inspector__who">
						${squadAvatar("zurich", locale, 28)}
						<div><strong>${t.selectedTitle}</strong><span>${t.selectedMeta}</span></div>
					</div>
					${btn("ts-button--outline ts-button--sm", t.openApproval)}
				</div>`
				: ""
		}
		<div class="cf-foot">
			<div class="cf-legend">
				<span><i class="ao-dot ao-dot--running"></i>${t.legendPath}</span>
				<span><i class="ao-dot ao-dot--running"></i>${t.legendBusy}</span>
				<span><i class="ao-dot ao-dot--needs"></i>${t.legendNeeds}</span>
				${paused ? `<span><i class="ao-dot ao-dot--paused"></i>${t.legendPaused}</span>` : ""}
			</div>
			<span class="ao-num">${fmt.num(6, locale)} ${locale === "ar" ? "عقد" : "nodes"}</span>
		</div>
	</div>`;
}

function phoneFlow(locale) {
	const t = T[locale];
	const steps = [
		{ id: "start", squad: "petra", path: true },
		{ id: "classify", squad: null, path: true },
		{ id: "zurich", squad: "zurich", path: true },
		{ id: "approval", squad: null, needs: true },
	];
	return `<div class="cf-mobile-flow">
		<div style="display:flex;align-items:center;justify-content:space-between;gap:var(--ts-space-2)">
			<strong style="color:var(--ts-text-emphasis);font-size:var(--ts-text-sm-font-size)">${t.wfName}</strong>
			${badge("info", t.liveTag)}
		</div>
		${steps
			.map((s, i) => {
				const copy = t.nodes[s.id];
				return `${i > 0 ? '<div class="cf-mconn" aria-hidden="true"></div>' : ""}
				<div class="cf-mstep"${s.path ? ' data-path="true"' : ""}${s.needs ? ' data-needs="true"' : ""}>
					<div class="cf-mstep__left">
						${s.squad ? squadAvatar(s.squad, locale, 26) : `<span class="ts-node__icon" style="inline-size:26px;block-size:26px;background:var(--ts-tint-logic)">${s.needs ? ico.alert : ico.branch}</span>`}
						<div class="cf-mstep__copy"><strong>${copy.title}</strong><span>${copy.meta}</span></div>
					</div>
					${s.needs ? badge("warning", t.needsYou) : ""}
				</div>`;
			})
			.join("")}
	</div>`;
}

function build(locale) {
	const t = T[locale];
	const activeCanvas = renderCanvas(locale, { paused: false });
	const pausedCanvas = renderCanvas(locale, { paused: true });

	return `<main class="ao-board">
		${boardHeader(locale, t)}
		<section class="ao-section">
			<h2 class="ao-sec-title">${t.secStates}</h2>
			<div style="display:grid;gap:var(--ts-space-5)">
				<div class="ao-panel"><p class="ao-panel__cap">${t.capActive}</p>${activeCanvas}</div>
				<div class="ao-panel"><p class="ao-panel__cap">${t.capPaused}</p>${pausedCanvas}</div>
			</div>
		</section>
		<section class="ao-section">
			<h2 class="ao-sec-title">${t.secContext}</h2>
			${workspaceShell(locale, {
				active: 4,
				title: t.ctxTitle,
				subtitle: t.ctxSub,
				content: activeCanvas,
			})}
		</section>
		${phoneSection(locale, null, phoneFlow(locale))}
		${motionBlock(locale, t.motion)}
	</main>`;
}

for (const [locale, theme] of [["en", "light"], ["en", "dark"], ["ar", "light"]]) {
	writeFileSync(
		`${out}canvas-flow-${locale}-${theme}.html`,
		page({ title: `Canvas flow motion · tensquads (${locale}, ${theme})`, locale, theme, css, body: build(locale) }),
	);
}
console.log("wrote canvas-flow comps");
