// Home page redesign comp (v0.5-site 001, D40).
// Run: node apps/preview/.impeccable/mocks/site/home.mjs
// Writes home-{en-light,en-dark,ar-light}.html.
import { writeFileSync } from "node:fs";
import {
	approvalCardMarkup,
	CATALOG_GROUPS,
	componentPreviewCard,
	fmt,
	icons,
	INSTALL_CMD,
	mate,
	mateName,
	OPENUI_COUNT,
	page,
	PKG_VERSION,
	sharedSiteCss,
	siteFooter,
	siteHeader,
	TOTAL_COMPONENTS,
} from "./parts.mjs";

const copy = {
	en: {
		pillVersion: `v${PKG_VERSION} · ${TOTAL_COMPONENTS} components`,
		pillLink: "Explore all",
		pillNote: 'Spec note: version from <code dir="ltr">package.json</code>',
		title: "UI components for people and agents",
		lead: "Token-based React components and OpenUI streams for tensquads and <bdi>بنّاء</bdi>. Built in English and Arabic, light and dark.",
		ctaPrimary: "Browse components",
		ctaSecondary: "Explore foundations",
		copyBtn: "Copy",
		wall: {
			chatTitle: "Store workspace",
			chatBody: "Three orders are ready to ship. I flagged refund #1042 because it exceeds your $20 limit.",
			chatTime: "09:41",
			runHeader: "Pisa · Run 482",
			runTitle: "Dispatch morning orders",
			runStatus: "Running",
			runStep: "Step 2 of 3",
			steps: [
				{ label: "Verify payment for #1044", sub: "Yousef Nasser · 1.2s", state: "done" },
				{ label: "Check stock with Giza", sub: "3 SKUs · Store workspace", state: "running" },
				{ label: "Send tracking update", sub: "Waiting on dispatch", state: "pending" },
			],
			runStarted: "Started 09:42",
			runStop: "Stop",
			statLabel: "Weekly revenue",
			statVal: "SAR 24,615",
			statDelta: "+12.4%",
			statFoot: "vs last week",
			tableTitle: "Recent orders",
			tableCols: ["Order", "Total", "Status"],
			tableRows: [
				{ id: "#1044", total: fmt.sar(780, "en"), status: "Paid", tone: "success" },
				{ id: "#1046", total: fmt.sar(1290, "en"), status: "Processing", tone: "info" },
				{ id: "#1047", total: fmt.sar(420, "en"), status: "Pending", tone: "warning" },
			],
		},
		stats: [
			{ value: fmt.num(TOTAL_COMPONENTS, "en"), label: "React components" },
			{ value: fmt.num(2, "en"), label: "Languages (EN · AR)" },
			{ value: fmt.num(2, "en"), label: "Themes (Light · Dark)" },
			{ value: fmt.num(OPENUI_COUNT, "en"), label: "OpenUI-streamable" },
		],
		browseTitle: "Browse by what you're building",
		browseLead: `${TOTAL_COMPONENTS} components in 7 groups. Pick a group to inspect live previews from chat and approvals to charts and workflows.`,
		browseGroupCta: "All 6 Chat and agents components",
		browseAllCta: `Browse all ${TOTAL_COMPONENTS} components`,
		stream: {
			eyebrow: "Stream to screen",
			heading: "An agent streams it. The library renders it.",
			lead: "Petra sends seven lines of OpenUI. Each line becomes a real component, in English or Arabic, light or dark.",
			source: "OpenUI stream",
			live: "Live",
			rendered: "Rendered",
			fixture: "home-demo.fixture.en.txt",
			progress: "Line 7 of 7",
			replay: "Replay",
			petraTitle: "Petra is setting up your store",
			petraState: "Running skill",
			checking: "Checking",
			storeName: "Store name",
			storeValue: "Store workspace",
			email: "Email me when done",
			cadence: "Billing cadence",
			weekly: "Weekly",
			monthly: "Monthly",
			sendBack: "Send back",
			approve: "Approve plan",
			lines: [
				['Squadmate', '("petra", "running", 64, "en")'],
				['Badge', '("Checking", "info")'],
				['Field', '("Store name", "storeName", "", "Store workspace", "", "", false, false)'],
				['Switch', '("Email me when done", true, false)'],
				['SegmentedControl', '("Billing cadence", ["Weekly", "Monthly"], "Weekly")'],
				['Button', '("Send back", "soft", "md", true, false)'],
				['Button', '("Approve plan", "solid", "md", true, false)'],
			],
		},
	},
	ar: {
		pillVersion: `<bdi dir="ltr">v${PKG_VERSION}</bdi> · ${fmt.num(TOTAL_COMPONENTS, "ar")} مكوّنًا`,
		pillLink: "تصفّح الكل",
		pillNote: 'ملاحظة مواصفة: الإصدار من <code dir="ltr">package.json</code>',
		title: "مكوّنات واجهة للأشخاص والوكلاء",
		lead: "مكوّنات React مبنية على الرموز وبث OpenUI لمنصّتَي بنّاء وtensquads، بالعربية والإنجليزية وبالمظهر الفاتح والداكن.",
		ctaPrimary: "تصفّح المكوّنات",
		ctaSecondary: "استكشف الأسس",
		copyBtn: "نسخ",
		wall: {
			chatTitle: "مساحة المتجر",
			chatBody: "ثلاثة طلبات جاهزة للشحن. أوقفتُ الاسترداد #١٠٤٢ لأنه يتجاوز حد ٢٠ دولارًا.",
			chatTime: "٠٩:٤١",
			runHeader: "بيزا · تشغيل ٤٨٢",
			runTitle: "تجهيز طلبات الصباح",
			runStatus: "قيد التشغيل",
			runStep: "الخطوة ٢ من ٣",
			steps: [
				{ label: "التحقق من دفع الطلب #١٠٤٤", sub: "يوسف ناصر · ١٫٢ ث", state: "done" },
				{ label: "فحص المخزون مع الجيزة", sub: "٣ أصناف · مساحة المتجر", state: "running" },
				{ label: "إرسال رابط التتبع", sub: "بانتظار الشحن", state: "pending" },
			],
			runStarted: "بدأ ٠٩:٤٢",
			runStop: "إيقاف",
			statLabel: "إيرادات الأسبوع",
			statVal: "٢٤٬٦١٥ ر.س",
			statDelta: "+١٢٫٤٪",
			statFoot: "مقارنة بالأسبوع الماضي",
			tableTitle: "أحدث الطلبات",
			tableCols: ["الطلب", "الإجمالي", "الحالة"],
			tableRows: [
				{ id: "#1044", total: fmt.sar(780, "ar"), status: "مدفوع", tone: "success" },
				{ id: "#1046", total: fmt.sar(1290, "ar"), status: "قيد التجهيز", tone: "info" },
				{ id: "#1047", total: fmt.sar(420, "ar"), status: "معلّق", tone: "warning" },
			],
		},
		stats: [
			{ value: fmt.num(TOTAL_COMPONENTS, "ar"), label: "مكوّن React" },
			{ value: fmt.num(2, "ar"), label: "لغتان (العربية · الإنجليزية)" },
			{ value: fmt.num(2, "ar"), label: "مظهران (فاتح · داكن)" },
			{ value: fmt.num(OPENUI_COUNT, "ar"), label: "قابلة لبث OpenUI" },
		],
		browseTitle: "تصفّح حسب ما تبنيه",
		browseLead: `${fmt.num(TOTAL_COMPONENTS, "ar")} مكوّنًا في ٧ مجموعات. اختر مجموعة لمعاينة المكوّنات الحقيقية من المحادثة والموافقات إلى الرسوم وسير العمل.`,
		browseGroupCta: "كل مكوّنات المحادثة والوكلاء (٦)",
		browseAllCta: `تصفّح كل المكوّنات (${fmt.num(TOTAL_COMPONENTS, "ar")})`,
		stream: {
			eyebrow: "من البث إلى الشاشة",
			heading: "يبثّه الوكيل، وتعرضه المكتبة.",
			lead: "ترسل بترا سبعة أسطر من OpenUI، فيصبح كل سطر مكوّنًا حقيقيًا، بالعربية أو الإنجليزية، بالمظهر الفاتح أو الداكن.",
			source: "بث OpenUI",
			live: "مباشر",
			rendered: "النتيجة",
			fixture: "home-demo.fixture.ar.txt",
			progress: "السطر ٧ من ٧",
			replay: "إعادة العرض",
			petraTitle: "إعداد المتجر مع بترا",
			petraState: "قيد التشغيل",
			checking: "قيد التحقق",
			storeName: "اسم المتجر",
			storeValue: "مساحة المتجر",
			email: "أرسل إليّ إشعاراً عند الانتهاء",
			cadence: "وتيرة الفوترة",
			weekly: "أسبوعي",
			monthly: "شهري",
			sendBack: "إعادة للمراجعة",
			approve: "اعتماد الخطة",
			lines: [
				['Squadmate', '("petra", "running", 64, "ar")'],
				['Badge', '("قيد التحقق", "info")'],
				['Field', '("اسم المتجر", "storeName", "", "مساحة المتجر", "", "", false, false)'],
				['Switch', '("أرسل إليّ إشعاراً عند الانتهاء", true, false)'],
				['SegmentedControl', '("وتيرة الفوترة", ["أسبوعي", "شهري"], "أسبوعي")'],
				['Button', '("إعادة للمراجعة", "soft", "md", true, false)'],
				['Button', '("اعتماد الخطة", "solid", "md", true, false)'],
			],
		},
	},
};

function renderOpenUILine(component, args) {
	const highlighted = args.replace(/"([^"]*)"/g, '<span class="stream-code__string">"$1"</span>');
	return `<code><span class="stream-code__binding">root = </span><strong>${component}</strong>${highlighted}</code>`;
}

function componentWall(locale) {
	const w = copy[locale].wall;
	const ar = locale === "ar";
	const squad = [
		["petra", "done"],
		["pisa", "running"],
		["kyoto", "waiting"],
		["zurich", "idle"],
	];
	return `<section class="wall-wrap" aria-label="${ar ? "عرض حي لمكوّنات المكتبة" : "Live library components showcase"}">
	<div class="wall-grid">
		<div class="wall-col">
			<article class="ts-card wall-chat">
				<div class="wall-chat__head">
					${mate("petra", 30, "idle")}
					<div class="wall-chat__who">
						<strong>${mateName("petra", locale)}</strong>
						<span>${w.chatTitle}</span>
					</div>
					<time>${w.chatTime}</time>
				</div>
				<div class="ts-chat-reply wall-chat__body">
					<p>${w.chatBody}</p>
				</div>
				<div class="wall-squad-strip">
					${squad
						.map(
							([slug, st]) =>
								`<span class="wall-mate-pill">${mate(slug, 20, st)}<span>${mateName(slug, locale)}</span></span>`,
						)
						.join("")}
				</div>
			</article>
			<article class="ts-card wall-mini">
				<div class="wall-mini__row">
					<span class="wall-mini__label">${ar ? "الفترة المحددة" : "Selected range"}</span>
					<span data-slot="badge" class="ts-badge ts-badge--default">${ar ? "٢٦ يومًا" : "26 days"}</span>
				</div>
				<div class="spec-date-pill wall-mini__date">${icons.calendar}<span>${ar ? "١ نوفمبر ٢٠٢٦" : "Nov 1, 2026"}</span><span class="spec-muted">–</span><span>${ar ? "٢٦ نوفمبر ٢٠٢٦" : "Nov 26, 2026"}</span></div>
			</article>
			<article class="ts-card wall-mini wall-rule">
				<label class="ts-switch-field wall-rule__switch">
					<span>${ar ? "اعتماد تلقائي دون ٢٠ $" : "Auto-approve under $20"}</span>
					<span data-slot="switch" class="ts-switch" data-checked=""><span data-slot="switch-thumb" class="ts-switch__thumb" data-checked=""></span></span>
				</label>
				<div class="wall-rule__chips">
					<button type="button" data-slot="button" class="ts-chip"><span class="ts-chip__icon">${icons.code}</span><span class="ts-chip__name">${ar ? "سياسة الاسترداد" : "Refund policy"}</span></button>
				</div>
			</article>
		</div>

		<div class="wall-col wall-col--approval">
			<div class="wall-approval">
				${approvalCardMarkup({ locale })}
			</div>
			<article class="ts-card wall-mini">
				<div class="wall-mini__row">
					<span data-slot="badge" class="ts-badge ts-badge--success">${ar ? "مكتمل" : "Done"}</span>
					<span class="spec-muted" dir="ltr">task-1041</span>
				</div>
				<p class="wall-mini__text">${ar ? "أنهى زيورخ مطابقة دفعات الأسبوع في مساحة المتجر." : "Zurich reconciled this week's payouts for Store workspace."}</p>
			</article>
			<article class="ts-card wall-mini wall-dist">
				<div class="wall-mini__row">
					<span class="wall-mini__label">${ar ? "توزيع الطلبات" : "Order mix"}</span>
					<span class="spec-muted">${ar ? "هذا الأسبوع" : "This week"}</span>
				</div>
				<div class="spec-dist__bar"><i style="inline-size:52%" class="c1"></i><i style="inline-size:30%" class="c2"></i><i style="inline-size:18%" class="c3"></i></div>
				<div class="spec-dist__legend">
					<span>${ar ? `مدفوع ${fmt.num(52, "ar")}٪` : "Paid 52%"}</span>
					<span>${ar ? `قيد التجهيز ${fmt.num(30, "ar")}٪` : "Active 30%"}</span>
					<span>${ar ? `معلّق ${fmt.num(18, "ar")}٪` : "Pending 18%"}</span>
				</div>
			</article>
		</div>

		<div class="wall-col">
			<article class="ts-card wall-run">
				<header class="wall-run__head">
					<div class="wall-run__agent">
						${mate("pisa", 32, "running")}
						<div>
							<span class="wall-run__eyebrow">${w.runHeader}</span>
							<h3>${w.runTitle}</h3>
						</div>
					</div>
					<div class="wall-run__meta">
						<span data-slot="badge" class="ts-badge ts-badge--info">${w.runStatus}</span>
						<span>${w.runStep}</span>
					</div>
				</header>
				<ol class="wall-run__steps">
					${w.steps
						.map(
							(s) => `<li class="is-${s.state}">
						<span class="wall-run__dot" aria-hidden="true">${s.state === "done" ? icons.check : ""}</span>
						<div class="wall-run__step-copy">
							<strong>${s.label}</strong>
							<span>${s.sub}</span>
						</div>
					</li>`,
						)
						.join("")}
				</ol>
				<footer class="wall-run__foot">
					<span>${w.runStarted}</span>
					<button type="button" data-slot="button" class="ts-button ts-button--soft ts-button--sm ts-button--pill">
						<span class="ic">${icons.stop}</span>
						<span>${w.runStop}</span>
					</button>
				</footer>
			</article>
			<article class="ts-card wall-mini wall-wf">
				<div class="wall-mini__row">
					<span class="wall-wf__title">${ar ? "معالجة الاسترداد" : "Refund triage"}</span>
					<span data-slot="badge" class="ts-badge ts-badge--success">${ar ? "نشط" : "Active"}</span>
				</div>
				<div class="wall-mini__row">
					<span class="wall-mate-pill">${mate("kyoto", 18, "idle")}<span>${mateName("kyoto", locale)}</span></span>
					<span class="spec-muted">${fmt.num(3, locale)} ${ar ? "خطوات" : "steps"} · ${fmt.num(98, locale)}${ar ? "٪" : "%"}</span>
				</div>
			</article>
		</div>

		<div class="wall-col wall-col--stack">
			<article class="ts-stat-tile wall-stat">
				<div class="ts-stat-tile__label-row">
					<span>${w.statLabel}</span>
				</div>
				<div class="ts-stat-tile__main">
					<div class="ts-stat-tile__measure">
						<span class="ts-stat-tile__value">${w.statVal}</span>
					</div>
					<svg class="ts-stat-tile__sparkline" viewBox="0 0 112 32" aria-hidden="true">
						<polygon points="0,32 0,24 18,22 36,25 56,16 74,18 92,9 112,6 112,32" />
						<polyline points="0,24 18,22 36,25 56,16 74,18 92,9 112,6" />
						<circle cx="112" cy="6" r="2.5" />
					</svg>
				</div>
				<div class="ts-stat-tile__footer">
					<span class="ts-stat-tile__delta ts-stat-tile__delta--positive">${w.statDelta}</span>
					<span class="ts-stat-tile__foot">${w.statFoot}</span>
				</div>
			</article>

			<section data-slot="card" class="ts-card ts-card--flush wall-table-card">
				<header class="ts-card__header">
					<div class="ts-card__title-row">
						<h3 class="ts-card__title">${w.tableTitle}</h3>
						<span class="ts-card__count">${fmt.num(3, locale)}</span>
					</div>
				</header>
				<div class="ts-card__body">
					<table class="ts-data-table wall-table">
						<thead>
							<tr>${w.tableCols.map((col) => `<th scope="col">${col}</th>`).join("")}</tr>
						</thead>
						<tbody>
							${w.tableRows
								.map(
									(r) => `<tr>
								<td class="ts-data-table__mono"><bdi dir="ltr">${r.id}</bdi></td>
								<td class="wall-table__num">${r.total}</td>
								<td><span data-slot="badge" class="ts-badge ts-badge--${r.tone}">${r.status}</span></td>
							</tr>`,
								)
								.join("")}
						</tbody>
					</table>
				</div>
			</section>
		</div>
	</div>
</section>`;
}

function streamSection(locale) {
	const s = copy[locale].stream;
	const ar = locale === "ar";
	return `<section class="stream-demo home-stream" aria-labelledby="stream-demo-heading">
	<header class="stream-demo__intro">
		<div>
			<p class="stream-demo__eyebrow">${s.eyebrow}</p>
			<h2 id="stream-demo-heading">${s.heading}</h2>
			<p>${s.lead}</p>
		</div>
		<div class="stream-demo__controls">
			<div data-slot="segmented-control" class="ts-segmented-control" role="radiogroup" aria-label="${ar ? "لغة العرض" : "Demo language"}">
				<button type="button" data-slot="segmented-control-item" class="ts-segmented-control__item${!ar ? " is-active" : ""}" ${!ar ? 'data-checked=""' : ""} lang="en">English</button>
				<button type="button" data-slot="segmented-control-item" class="ts-segmented-control__item${ar ? " is-active" : ""}" ${ar ? 'data-checked=""' : ""} lang="ar">العربية</button>
			</div>
			<button type="button" data-slot="button" class="ts-button ts-button--soft ts-button--sm">
				${icons.replay}
				<span>${s.replay}</span>
			</button>
		</div>
	</header>
	<div class="stream-demo__frame">
		<div class="stream-code">
			<div class="stream-demo__pane-heading">
				<strong>${s.source}</strong>
				<span class="stream-code__live"><span aria-hidden="true"></span>${s.live}</span>
			</div>
			<ol class="stream-code__lines" dir="ltr">
				${s.lines
					.map(
						([comp, args], i) => `<li class="stream-code__line" data-shown="true" data-current="${i === s.lines.length - 1}">
					<span class="stream-code__number" aria-hidden="true">${i + 1}</span>
					${renderOpenUILine(comp, args)}
				</li>`,
					)
					.join("")}
			</ol>
			<div class="stream-code__footer">
				<div class="stream-code__progress" aria-hidden="true">
					${s.lines.map(() => `<span data-complete="true"></span>`).join("")}
				</div>
				<span>${s.progress}</span>
			</div>
		</div>
		<div class="stream-screen">
			<div class="stream-demo__pane-heading">
				<strong>${s.rendered}</strong>
				<code dir="ltr">${s.fixture}</code>
			</div>
			<div class="stream-screen__stage">
				<div class="stream-screen__agent">
					<div class="stream-screen__avatar">${mate("petra", 56, "running")}</div>
					<div class="stream-screen__agent-copy">
						<strong>${s.petraTitle}</strong>
						<span>${s.petraState}</span>
					</div>
					<span data-slot="badge" class="ts-badge ts-badge--info">${s.checking}</span>
				</div>
				<div class="stream-screen__grid">
					<div class="stream-screen__row">
						<div data-slot="field" class="ts-field">
							<label data-slot="field-label" class="ts-field__label">${s.storeName}</label>
							<input data-slot="field-control" class="ts-field__control" value="${s.storeValue}" readonly />
						</div>
					</div>
					<div class="stream-screen__row">
						<label class="ts-switch-field">
							<span>${s.email}</span>
							<span data-slot="switch" class="ts-switch" data-checked=""><span data-slot="switch-thumb" class="ts-switch__thumb" data-checked=""></span></span>
						</label>
					</div>
					<div class="stream-screen__row stream-screen__cadence">
						<span>${s.cadence}</span>
						<div data-slot="segmented-control" class="ts-segmented-control">
							<button type="button" data-slot="segmented-control-item" class="ts-segmented-control__item is-active" data-checked="">${s.weekly}</button>
							<button type="button" data-slot="segmented-control-item" class="ts-segmented-control__item">${s.monthly}</button>
						</div>
					</div>
				</div>
				<div class="stream-screen__actions">
					<button type="button" data-slot="button" class="ts-button ts-button--soft ts-button--md ts-button--pill">${s.sendBack}</button>
					<span class="stream-reveal" data-current="true">
						<button type="button" data-slot="button" class="ts-button ts-button--solid ts-button--md ts-button--pill">${s.approve}</button>
					</span>
				</div>
			</div>
		</div>
	</div>
</section>`;
}

function body(locale, theme) {
	const c = copy[locale];
	const ar = locale === "ar";
	const activeGroup = CATALOG_GROUPS.find((g) => g.id === "chat");
	return `${siteHeader({ locale, theme, active: "" })}
<main class="home-page">
	<section class="site-wrap home-hero">
		<div class="home-pill-group">
			<a class="home-pill" href="#">
				<span class="home-pill__ver">${c.pillVersion}</span>
				<span class="home-pill__sep" aria-hidden="true"></span>
				<span class="home-pill__go">${c.pillLink}<span class="ic flip-rtl">${icons.arrowEnd}</span></span>
			</a>
			<span class="home-pill-note">${c.pillNote}</span>
		</div>
		<h1>${c.title}</h1>
		<p class="home-hero__lead">${c.lead}</p>
		<div class="home-hero__ctas">
			<a href="#" data-slot="button" class="ts-button ts-button--solid ts-button--lg ts-button--pill">${c.ctaPrimary}</a>
			<a href="#" data-slot="button" class="ts-button ts-button--outline ts-button--lg ts-button--pill">${c.ctaSecondary}</a>
		</div>
		<div class="cmd-bar home-hero__cmd" dir="ltr">
			<span class="cmd-bar__prompt">$</span>
			<code>${INSTALL_CMD}</code>
			<button type="button" class="cmd-bar__copy" aria-label="${c.copyBtn}">${icons.copy}</button>
		</div>
	</section>

	<div class="site-wrap">
		${componentWall(locale)}
	</div>

	<section class="site-wrap home-stats" aria-label="${ar ? "أرقام المكتبة" : "Library stats"}">
		${c.stats
			.map(
				(st) => `<div class="home-stat">
			<strong>${st.value}</strong>
			<span>${st.label}</span>
		</div>`,
			)
			.join("")}
	</section>

	<section class="site-wrap home-browse" aria-labelledby="browse-heading">
		<header class="home-browse__head">
			<h2 id="browse-heading">${c.browseTitle}</h2>
			<p>${c.browseLead}</p>
		</header>
		<div class="home-browse__tabs" role="tablist" aria-label="${ar ? "مجموعات المكوّنات" : "Component groups"}">
			${CATALOG_GROUPS.map(
				(g) => `<button type="button" role="tab" aria-selected="${g.id === "chat"}" class="home-browse__tab${g.id === "chat" ? " is-active" : ""}">
				<span>${ar ? g.ar : g.en}</span>
				<span class="home-browse__count">${fmt.num(g.items.length, locale)}</span>
			</button>`,
			).join("")}
		</div>
		<div class="home-browse__grid">
			${activeGroup.items.map((name) => componentPreviewCard(name, locale)).join("")}
		</div>
		<div class="home-browse__ctas">
			<a href="#" data-slot="button" class="ts-button ts-button--outline ts-button--md ts-button--pill">${c.browseGroupCta}</a>
			<a href="#" data-slot="button" class="ts-button ts-button--soft ts-button--md ts-button--pill">${c.browseAllCta}</a>
		</div>
	</section>

	<div class="site-wrap">
		${streamSection(locale)}
	</div>
</main>
${siteFooter({ locale })}`;
}

const css = `${sharedSiteCss()}
.home-page {
	display: grid;
	gap: var(--ts-space-14);
	padding-block: var(--ts-space-12) var(--ts-space-8);
}

/* Centered Hero */
.home-hero {
	display: grid;
	justify-items: center;
	text-align: center;
	gap: var(--ts-space-4);
	min-inline-size: 0;
}
.home-hero > * { min-inline-size: 0; }
.home-pill-group {
	display: grid;
	justify-items: center;
	gap: var(--ts-space-1-5);
}
.home-pill {
	display: inline-flex;
	align-items: center;
	gap: var(--ts-space-2-5);
	padding: var(--ts-space-1) var(--ts-space-3);
	border: 1px solid var(--ts-border);
	border-radius: var(--ts-radius-full);
	background: var(--ts-surface);
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-xs-font-size);
	text-decoration: none;
	box-shadow: var(--ts-shadow-100);
}
.home-pill-note {
	color: var(--ts-text-tertiary);
	font-size: var(--ts-text-2xs-font-size);
	line-height: var(--ts-text-2xs-line-height);
}
.home-pill-note code {
	font-family: var(--ts-font-mono);
	font-size: inherit;
	color: var(--ts-text-secondary);
}
.home-pill:hover { border-color: var(--ts-border-strong); }
.home-pill__ver { font-weight: 500; }
.home-pill__sep { inline-size: 1px; block-size: var(--ts-space-3); background: var(--ts-border); }
.home-pill__go { display: inline-flex; align-items: center; gap: var(--ts-space-1); color: var(--ts-text-emphasis); font-weight: 600; }
.home-hero h1 {
	margin: 0;
	max-inline-size: 18ch;
	color: var(--ts-text-emphasis);
	font-size: clamp(2.25rem, 4.8vw, 3.75rem);
	line-height: 1.06;
	font-weight: var(--ts-heading-4xl-font-weight);
	letter-spacing: var(--ts-heading-4xl-letter-spacing);
}
[dir="rtl"] .home-hero h1 { line-height: 1.18; }
.home-hero__lead {
	margin: 0;
	max-inline-size: 56ch;
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-lg-font-size);
	line-height: var(--ts-text-lg-line-height);
}
.home-hero__ctas {
	display: flex;
	flex-wrap: wrap;
	justify-content: center;
	gap: var(--ts-space-3);
	margin-block-start: var(--ts-space-2);
}
.home-hero__ctas a { text-decoration: none; }
.home-hero__cmd { margin-block-start: var(--ts-space-1); }

/* Wall of real components */
.wall-wrap {
	position: relative;
	padding: var(--ts-space-5);
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-3xl);
	background: var(--ts-surface-secondary);
}
.wall-grid {
	display: grid;
	grid-template-columns: repeat(4, minmax(0, 1fr));
	gap: var(--ts-space-4);
	align-items: stretch;
}
.wall-col {
	display: flex;
	flex-direction: column;
	gap: var(--ts-space-4);
	min-inline-size: 0;
}
.wall-col > :last-child {
	flex: 1;
}

/* Wall: Chat reply + squadmates */
.wall-chat {
	display: grid;
	gap: var(--ts-space-3);
	padding: var(--ts-space-4);
	background: var(--ts-surface);
	box-shadow: var(--ts-shadow-100);
}
.wall-chat__head {
	display: grid;
	grid-template-columns: auto minmax(0, 1fr) auto;
	align-items: center;
	gap: var(--ts-space-2-5);
}
.wall-chat__who { display: grid; }
.wall-chat__who strong { color: var(--ts-text-emphasis); font-size: var(--ts-text-sm-font-size); }
.wall-chat__who span { color: var(--ts-text-secondary); font-size: var(--ts-text-xs-font-size); }
.wall-chat__head time { color: var(--ts-text-tertiary); font-size: var(--ts-text-xs-font-size); font-variant-numeric: tabular-nums; }
.wall-chat__body p { margin: 0; font-size: var(--ts-text-sm-font-size); line-height: var(--ts-text-sm-line-height); color: var(--ts-text); }
.wall-squad-strip {
	display: flex;
	flex-wrap: wrap;
	gap: var(--ts-space-1-5);
	padding-block-start: var(--ts-space-2-5);
	border-block-start: 1px solid var(--ts-border-subtle);
}
.wall-mate-pill {
	display: inline-flex;
	align-items: center;
	gap: var(--ts-space-1-5);
	padding: var(--ts-space-0-5) var(--ts-space-2-5) var(--ts-space-0-5) var(--ts-space-1);
	border-radius: var(--ts-radius-full);
	background: var(--ts-surface-secondary);
	color: var(--ts-text-emphasis);
	font-size: var(--ts-text-xs-font-size);
	font-weight: 500;
}

/* Wall: ApprovalCard */
.wall-approval .ts-approval-card {
	background: var(--ts-surface);
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-2xl);
	box-shadow: var(--ts-shadow-200);
	padding: var(--ts-space-5);
}
.wall-mini {
	display: grid;
	align-content: center;
	gap: var(--ts-space-2);
	padding: var(--ts-space-4);
	background: var(--ts-surface);
	box-shadow: var(--ts-shadow-100);
}
.wall-rule__switch {
	justify-content: space-between;
	inline-size: 100%;
	font-size: var(--ts-text-xs-font-size);
}
.wall-rule__chips {
	display: flex;
	flex-wrap: wrap;
	gap: var(--ts-space-1-5);
}
.wall-wf__title {
	color: var(--ts-text-emphasis);
	font-size: var(--ts-text-sm-font-size);
	font-weight: 600;
}
.wall-mini__row {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: var(--ts-space-2);
}
.wall-mini__label {
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-xs-font-size);
	font-weight: 500;
}
.wall-mini__date { justify-content: center; }
.wall-mini__text {
	margin: 0;
	color: var(--ts-text);
	font-size: var(--ts-text-xs-font-size);
	line-height: var(--ts-text-xs-line-height);
}

/* Wall: AgentRun-like card */
.wall-run {
	display: grid;
	gap: var(--ts-space-3);
	padding: var(--ts-space-4);
	background: var(--ts-surface);
	box-shadow: var(--ts-shadow-100);
}
.wall-run__head { display: grid; gap: var(--ts-space-2-5); }
.wall-run__agent { display: flex; align-items: center; gap: var(--ts-space-2-5); }
.wall-run__eyebrow { display: block; color: var(--ts-text-secondary); font-size: var(--ts-text-xs-font-size); }
.wall-run__agent h3 { margin: 0; color: var(--ts-text-emphasis); font-size: var(--ts-text-sm-font-size); font-weight: 600; }
.wall-run__meta {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: var(--ts-space-2);
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-xs-font-size);
}
.wall-run__steps {
	display: grid;
	gap: var(--ts-space-2);
	margin: 0;
	padding: 0;
	list-style: none;
}
.wall-run__steps li {
	display: grid;
	grid-template-columns: auto minmax(0, 1fr);
	align-items: start;
	gap: var(--ts-space-2);
	padding: var(--ts-space-2);
	border-radius: var(--ts-radius-lg);
	background: var(--ts-surface-secondary);
}
.wall-run__dot {
	display: inline-grid;
	place-items: center;
	inline-size: 1.125rem;
	block-size: 1.125rem;
	margin-block-start: 1px;
	border-radius: var(--ts-radius-full);
	border: 1.5px solid var(--ts-border-strong);
	color: var(--ts-success-text);
}
.wall-run__dot svg { inline-size: 0.7rem; block-size: 0.7rem; }
.wall-run__steps li.is-done .wall-run__dot {
	border-color: var(--ts-success-solid);
	background: var(--ts-success-surface);
}
.wall-run__steps li.is-running .wall-run__dot {
	border-color: var(--ts-info-solid);
	background: var(--ts-info-surface);
}
.wall-run__step-copy { display: grid; gap: var(--ts-space-0-5); }
.wall-run__step-copy strong { color: var(--ts-text-emphasis); font-size: var(--ts-text-xs-font-size); font-weight: 600; }
.wall-run__step-copy span { color: var(--ts-text-secondary); font-size: var(--ts-text-2xs-font-size); }
.wall-run__foot {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: var(--ts-space-2);
	padding-block-start: var(--ts-space-2);
	border-block-start: 1px solid var(--ts-border-subtle);
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-xs-font-size);
}

/* Wall: StatTile + DataTable slice */
.wall-stat { background: var(--ts-surface); box-shadow: var(--ts-shadow-100); }
.wall-table-card { background: var(--ts-surface); box-shadow: var(--ts-shadow-100); }
.wall-table-card .ts-card__header { padding: var(--ts-space-3) var(--ts-space-4); }
.wall-table { font-size: var(--ts-text-xs-font-size); }
.wall-table th, .wall-table td { padding: var(--ts-space-2) var(--ts-space-3); }
.wall-table__num { font-variant-numeric: tabular-nums; white-space: nowrap; }

/* Stats strip */
.home-stats {
	display: grid;
	grid-template-columns: repeat(4, minmax(0, 1fr));
	border-block: 1px solid var(--ts-border-subtle);
	padding-block: var(--ts-space-8);
}
.home-stat {
	display: grid;
	justify-items: center;
	text-align: center;
	gap: var(--ts-space-1);
	padding-inline: var(--ts-space-4);
}
.home-stat + .home-stat { border-inline-start: 1px solid var(--ts-border-subtle); }
.home-stat strong {
	color: var(--ts-text-emphasis);
	font-size: var(--ts-heading-2xl-font-size);
	line-height: var(--ts-heading-2xl-line-height);
	font-weight: 600;
	font-variant-numeric: tabular-nums;
}
.home-stat span { color: var(--ts-text-secondary); font-size: var(--ts-text-sm-font-size); }

/* Browse by what you're building */
.home-browse { display: grid; gap: var(--ts-space-6); }
.home-browse__head { display: grid; justify-items: center; text-align: center; gap: var(--ts-space-2); }
.home-browse__head h2 {
	margin: 0;
	color: var(--ts-text-emphasis);
	font-size: var(--ts-heading-2xl-font-size);
	line-height: var(--ts-heading-2xl-line-height);
	font-weight: var(--ts-heading-2xl-font-weight);
	letter-spacing: var(--ts-heading-2xl-letter-spacing);
}
.home-browse__head p {
	margin: 0;
	max-inline-size: 54ch;
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-md-font-size);
}
.home-browse__tabs {
	display: flex;
	flex-wrap: wrap;
	justify-content: center;
	gap: var(--ts-space-2);
}
.home-browse__tab {
	all: unset;
	display: inline-flex;
	align-items: center;
	gap: var(--ts-space-1-5);
	padding: var(--ts-space-1-5) var(--ts-space-3);
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-full);
	background: var(--ts-surface);
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-xs-font-size);
	font-weight: 500;
	cursor: pointer;
	white-space: nowrap;
}
.home-browse__tab:hover { background: var(--ts-primary-soft); color: var(--ts-text-emphasis); }
.home-browse__tab.is-active {
	border-color: transparent;
	background: var(--ts-primary-solid);
	color: var(--ts-text-inverse);
}
.home-browse__count {
	font-size: var(--ts-text-2xs-font-size);
	opacity: 0.75;
	font-variant-numeric: tabular-nums;
}
.home-browse__grid {
	display: grid;
	grid-template-columns: repeat(3, minmax(0, 1fr));
	gap: var(--ts-space-4);
}
.home-browse__ctas {
	display: flex;
	flex-wrap: wrap;
	justify-content: center;
	gap: var(--ts-space-3);
}
.home-browse__ctas a { text-decoration: none; }

/* Keep Stream-to-screen flush with home spacing */
.home-stream { margin-block-start: 0; }
.home-stream .stream-code__lines code {
	font-family: var(--ts-font-mono);
	font-size: var(--ts-text-xs-font-size);
	overflow-wrap: anywhere;
}

@media (max-width: 72rem) {
	.wall-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 56rem) {
	.home-browse__grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 40rem) {
	.home-page { gap: var(--ts-space-10); padding-block: var(--ts-space-8) var(--ts-space-6); }
	.home-hero__lead { font-size: var(--ts-text-md-font-size); line-height: var(--ts-text-md-line-height); }
	.home-hero__cmd { inline-size: 100%; justify-content: space-between; }
	.wall-wrap { padding: var(--ts-space-3); border-radius: var(--ts-radius-2xl); }
	.wall-grid { grid-template-columns: minmax(0, 1fr); }
	.home-stats { grid-template-columns: repeat(2, minmax(0, 1fr)); row-gap: var(--ts-space-6); padding-block: var(--ts-space-6); }
	.home-stat + .home-stat { border-inline-start: 0; }
	.home-stat:nth-child(2n) { border-inline-start: 1px solid var(--ts-border-subtle); }
	.home-browse__tabs { flex-wrap: nowrap; justify-content: flex-start; overflow-x: auto; scrollbar-width: none; }
	.home-browse__grid { grid-template-columns: minmax(0, 1fr); }
}
`;

const out = (name) => new URL(name, import.meta.url);
for (const [locale, theme] of [
	["en", "light"],
	["en", "dark"],
	["ar", "light"],
]) {
	writeFileSync(
		out(`home-${locale}-${theme}.html`),
		page({
			title: `tensquads Design system — Home comp (${locale}, ${theme})`,
			locale,
			theme,
			css,
			body: body(locale, theme),
		}),
	);
}
