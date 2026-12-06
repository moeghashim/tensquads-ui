// Surface hierarchy design comps (Current vs Options A, B, C).
// Run: node apps/preview/.impeccable/mocks/surfaces/surfaces.mjs
// Writes 16 static HTML files to apps/preview/.impeccable/mocks/surfaces/.

import { readFileSync, writeFileSync } from "node:fs";
import { fmt, icons, mate, mateName, page, R } from "../site/parts.mjs";

const DIR = new URL(".", import.meta.url).pathname;
const read = (p) => readFileSync(`${R}/${p}`, "utf8");

// ---------------------------------------------------------------------------
// Exact CSS override blocks (printed on the spec sheet and applied to comps)
// ---------------------------------------------------------------------------

const OPTION_CSS = {
	current: `/* Current rules (reference, no override) */
/* Panel: --ts-panel (#fcfcfc / #1c1c1c) */
/* Card & StatTile: --ts-panel with 0.5px --ts-panel-border */
/* Chat surface: --ts-surface with 1px --ts-border-subtle and --ts-shadow-100 */`,

	a: `/* Option A: white cards on a grey ground */
.template-shell__panel {
	background: var(--ts-canvas);
	border-radius: 0;
}
.template-shell__sidebar {
	border-inline-end: 1px solid var(--ts-border-subtle);
}
@media (max-width: 959px) {
	.template-shell__sidebar {
		border-inline-end: 0;
		border-block-end: 1px solid var(--ts-border-subtle);
	}
}
.ts-card,
.ts-stat-tile,
.template-chat__surface.ts-chat {
	background: var(--ts-surface);
	border: 1px solid var(--ts-border-subtle);
	box-shadow: var(--ts-shadow-100);
}
.ts-card[data-variant="inset"] {
	background: var(--ts-surface-secondary);
	border: 0;
	box-shadow: none;
}
.ts-sidebar [data-slot="segmented-control"].ts-segmented-control {
	background: var(--ts-segmented-track);
	border: 1px solid var(--ts-border-subtle);
}`,

	b: `/* Option B: keep the panel, raise the cards */
.template-shell__panel {
	background: var(--ts-panel);
}
.ts-card,
.ts-stat-tile,
.template-chat__surface.ts-chat {
	background: var(--ts-surface);
	border: 1px solid var(--ts-border);
	box-shadow: var(--ts-shadow-100);
}
.ts-card[data-variant="inset"] {
	background: var(--ts-surface-secondary);
	border: 0;
	box-shadow: none;
}`,

	c: `/* Option C: keep the panel, sink the cards */
.template-shell__panel {
	background: var(--ts-surface);
	border: 1px solid var(--ts-border-subtle);
}
.ts-card,
.ts-stat-tile,
.template-chat__surface.ts-chat {
	background: var(--ts-canvas);
	border: 0;
	border-radius: var(--ts-radius-2xl);
	box-shadow: none;
}
.ts-card[data-variant="inset"],
.ts-card__count {
	background: var(--ts-surface);
	border: 1px solid var(--ts-border-subtle);
	box-shadow: none;
}`,
};

// ---------------------------------------------------------------------------
// SVG icons for sidebars & controls
// ---------------------------------------------------------------------------

const navIcons = {
	overview:
		'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z"/></svg>',
	board:
		'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6h16M4 12h10M4 18h13M17 11l3 3-3 3"/></svg>',
	orders:
		'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 7h14l-1.5 11h-11zM9 7a3 3 0 0 1 6 0"/></svg>',
	accounts:
		'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20V5l8-2v17M4 8h8m-5 3h1m-1 3h1m-1 3h1m5-7v10h5V10z"/></svg>',
	rules:
		'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 6h14M5 12h14M5 18h14M8 4v4m8 2v4m-5 2v4"/></svg>',
	chat: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5h16v11H9l-5 4z"/></svg>',
	panel:
		'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6h16M4 12h16M4 18h16M9 4v4m6 2v4m-4 2v4"/></svg>',
	store:
		'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10h16v9a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1zm-1-3 2-3h14l2 3v3H3z"/></svg>',
	send: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5m-6 6 6-6 6 6"/></svg>',
};

function escHtml(str) {
	return str.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

// ---------------------------------------------------------------------------
// Shared component HTML helpers (real library classes)
// ---------------------------------------------------------------------------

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
	return `<svg class="ts-stat-tile__sparkline" viewBox="0 0 ${width} ${height}" role="img" aria-label="${label}">
	<g class="ts-stat-tile__sparkline-plot">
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
	return `<article data-slot="stat-tile" class="ts-stat-tile">
	<div class="ts-stat-tile__label-row">
		<span class="ts-stat-tile__label">${stat.label}</span>
	</div>
	<div class="ts-stat-tile__main">
		<div class="ts-stat-tile__measure">
			<span class="ts-stat-tile__value">${stat.value}</span>
			${stat.unit ? `<span class="ts-stat-tile__unit">${stat.unit}</span>` : ""}
		</div>
		${stat.series ? sparklineSvg(stat.series, stat.label) : ""}
	</div>
	<div class="ts-stat-tile__footer">
		${deltaMarkup}<span class="ts-stat-tile__foot">${stat.foot}</span>
	</div>
</article>`;
}

function barChartHtml() {
	const revenues = [980, 1040, 1020, 1110, 1060, 1150, 1160, 1010, 1120, 1090, 1250, 1180, 1330, 1440];
	const max = 1600;
	const gridTicks = ["$1,600", "$800", "$0"];
	const cols = revenues
		.map((val, idx) => {
			const pct = ((val / max) * 100).toFixed(2);
			const tone = idx >= 7 ? "strong" : "subtle";
			return `<button type="button" class="ts-bar-chart__column" aria-label="Oct ${14 + idx}: $${val}">
			<span class="ts-bar-chart__stack" style="block-size:${pct}%">
				<span class="ts-bar-chart__segment ts-bar-chart__segment--${tone}" style="block-size:100%"></span>
			</span>
		</button>`;
		})
		.join("");
	const ticks = revenues.map((_, idx) => `<span class="ts-bar-chart__tick"><span>${14 + idx}</span></span>`).join("");

	return `<div class="ts-bar-chart" data-slot="bar-chart" style="--ts-bar-chart-count:${revenues.length}">
	<div class="ts-bar-chart__viewport">
		<div class="ts-bar-chart__axis" aria-hidden="true">
			${gridTicks.map((t) => `<div class="ts-bar-chart__gridline"><span>${t}</span></div>`).join("")}
		</div>
		<div class="ts-bar-chart__scroll">
			<div class="ts-bar-chart__canvas">
				<div class="ts-bar-chart__plot">
					<div class="ts-bar-chart__rule" style="grid-row:1"></div>
					<div class="ts-bar-chart__rule" style="grid-row:2"></div>
					<div class="ts-bar-chart__rule" style="grid-row:3"></div>
					<div class="ts-bar-chart__columns">${cols}</div>
				</div>
				<div class="ts-bar-chart__ticks" aria-hidden="true">${ticks}</div>
			</div>
		</div>
		<div class="ts-bar-chart__month" aria-hidden="true">Oct</div>
	</div>
	<ul class="ts-bar-chart__legend">
		<li><span class="ts-bar-chart__swatch ts-bar-chart__segment--subtle"></span><span>Previous week</span></li>
		<li><span class="ts-bar-chart__swatch ts-bar-chart__segment--strong"></span><span>This week</span></li>
	</ul>
</div>`;
}

function approvalCard({ title, agent, taskId, content, amount, limit, locale = "en" }) {
	const ar = locale === "ar";
	const approve = ar ? "موافقة" : "Approve";
	const decline = ar ? "رفض" : "Decline";
	const taskLabel = ar ? "المهمة" : "Task";
	const amountLabel = ar ? "المبلغ" : "Amount";
	return `<section data-slot="card" data-variant="inset" class="ts-card ts-approval-card">
	<header class="ts-card__header" data-slot="card-header">
		<div class="ts-card__heading">
			<div class="ts-card__title-row">
				<h3 class="ts-card__title">${title}</h3>
			</div>
		</div>
	</header>
	<div class="ts-card__body" data-slot="card-body">
		<div class="ts-approval-card__meta">
			<span class="ts-approval-card__agent">${mate(agent, 20, "waiting")}<span>${mateName(agent, locale)}</span></span>
			<span class="ts-approval-card__task">${taskLabel}: <bdi dir="ltr">${taskId}</bdi></span>
		</div>
		<p class="ts-approval-card__content">${content}</p>
		${
			amount || limit
				? `<p class="ts-approval-card__limit">
			${amount ? `<span><span>${amountLabel} </span><strong class="ts-approval-card__amount">${amount}</strong></span>` : ""}
			${limit ? `<span>${limit}</span>` : ""}
		</p>`
				: ""
		}
		<div class="ts-approval-card__footer">
			<button type="button" data-slot="button" class="ts-button ts-button--solid ts-button--md ts-button--pill">${approve}</button>
			<button type="button" data-slot="button" class="ts-button ts-button--soft ts-button--md ts-button--pill">${decline}</button>
		</div>
	</div>
</section>`;
}

// ---------------------------------------------------------------------------
// Screen 1: Store dashboard
// ---------------------------------------------------------------------------

function storeSidebarHtml() {
	const navItems = [
		{ id: "overview", label: "Overview", active: true },
		{ id: "board", label: "Team board" },
		{ id: "orders", label: "Orders" },
		{ id: "accounts", label: "Accounts" },
		{ id: "rules", label: "Rules" },
		{ id: "chat", label: "Chat" },
	];
	const agents = [
		{ slug: "petra", role: "Team lead", meta: "Runs 5 squads", status: "online", featured: true, state: "running" },
		{ slug: "pisa", role: "Orders", status: "online", state: "running" },
		{ slug: "kyoto", role: "Marketing", status: "online", state: "idle" },
		{ slug: "rio", role: "Inventory", status: "online", state: "running" },
		{ slug: "zurich", role: "Support", status: "idle", state: "idle" },
		{ slug: "giza", role: "Analytics", status: "online", state: "running" },
	];
	return `<aside class="template-shell__sidebar" aria-label="Store workspace">
	<div class="ts-sidebar-shell">
		<div class="ts-sidebar-mobile-bar">
			<button type="button" class="ts-sidebar-menu" aria-label="Open workspace navigation">${icons.menu}</button>
			<span>Moe's store</span>
		</div>
		<nav class="ts-sidebar template-shell__navigation" aria-label="Store navigation">
			<div class="ts-sidebar-brand">
				<span class="ts-sidebar-brand-icon">${navIcons.store}</span>
				<div class="ts-sidebar-brand-copy">
					<strong>Moe's store</strong>
					<span>Store workspace</span>
				</div>
			</div>
			<div class="ts-sidebar-section">
				<h2>Workspace</h2>
				<div>
					${navItems
						.map(
							(item) =>
								`<a href="#" class="ts-sidebar-item"${item.active ? ' aria-current="page"' : ""}><span class="ts-sidebar-item-icon">${navIcons[item.id]}</span><span class="ts-sidebar-item-label">${item.label}</span></a>`,
						)
						.join("")}
				</div>
			</div>
			<div class="ts-sidebar-section">
				<h2>Your squad</h2>
				<div>
					${agents
						.map(
							(a) => `<div class="ts-sidebar-agent${a.featured ? " ts-sidebar-agent--featured" : ""}">
						${mate(a.slug, a.featured ? 40 : 28, a.state)}
						<div class="ts-sidebar-agent-copy">
							<strong>${mateName(a.slug, "en")}</strong>
							<span>${a.meta ?? a.role}</span>
						</div>
						<span class="ts-sidebar-status${a.status === "online" ? " ts-sidebar-status--online" : ""}" aria-hidden="true"></span>
					</div>`,
						)
						.join("")}
				</div>
			</div>
			<div class="ts-sidebar-user">
				<span class="ts-sidebar-avatar" aria-hidden="true">MG</span>
				<div class="ts-sidebar-user-copy">
					<strong>Moe Ghashim</strong>
					<span>Store owner</span>
				</div>
			</div>
		</nav>
	</div>
</aside>`;
}

function storeDashboardBody() {
	const stats = [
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
			foot: "Across your squads",
			series: [18, 22, 24, 27, 29, 32, 34],
		},
		{
			label: "Hours saved",
			value: "34",
			unit: "hr",
			delta: null,
			foot: "Estimated this week",
			series: [3.2, 4.1, 4.5, 5.0, 5.4, 5.8, 6.0],
		},
	];

	return `<div class="template-shell">
	${storeSidebarHtml()}
	<main id="main" class="template-shell__panel">
		<section class="template-dashboard">
			<header class="ts-page-header">
				<div class="ts-page-header__main">
					<div class="ts-page-header__copy">
						<h1 class="ts-page-header__title">Store overview</h1>
						<p class="ts-page-header__subtitle">Revenue, orders and work across your squad.</p>
					</div>
				</div>
				<div class="ts-page-header__meta">
					<span class="surf-mission-pill">
						<span data-slot="badge" class="ts-badge ts-badge--success">Mission</span>
						<span>Make skincare feel simple</span>
					</span>
					<span data-slot="badge" class="ts-badge ts-badge--default">Demo data</span>
					<span data-slot="badge" class="ts-badge ts-badge--success">4 of 5 squads online</span>
				</div>
			</header>

			<div class="ts-stat-grid">
				${stats.map(statTileHtml).join("")}
			</div>

			<div class="template-dashboard__grid">
				<section data-slot="card" class="ts-card">
					<header class="ts-card__header" data-slot="card-header">
						<div class="ts-card__heading">
							<div class="ts-card__title-row">
								<h2 class="ts-card__title">Revenue, last 14 days</h2>
							</div>
							<p class="ts-card__subtitle">Daily revenue</p>
						</div>
					</header>
					<div class="ts-card__body" data-slot="card-body">
						${barChartHtml()}
					</div>
				</section>

				<section data-slot="card" class="ts-card">
					<header class="ts-card__header" data-slot="card-header">
						<div class="ts-card__heading">
							<div class="ts-card__title-row">
								<h2 class="ts-card__title">Needs your approval</h2>
								<span class="ts-card__count">2</span>
							</div>
							<p class="ts-card__subtitle">Requests waiting on your decision</p>
						</div>
					</header>
					<div class="ts-card__body" data-slot="card-body">
						<div class="surf-approval-list">
							${approvalCard({
								title: "Refund",
								agent: "kyoto",
								taskId: "task-1042",
								content: "Refund order 1042 for a damaged item",
								amount: "$12.50",
								limit: "Refund limit $42.00",
							})}
							${approvalCard({
								title: "Discount",
								agent: "giza",
								taskId: "task-1044",
								content: "Offer a 15% discount on the next order",
								amount: "$15.00",
								limit: "Discount limit $20.00",
							})}
						</div>
					</div>
				</section>
			</div>
		</section>
	</main>
</div>`;
}

// ---------------------------------------------------------------------------
// Owner app shared Sidebar (Chat & Control panel)
// ---------------------------------------------------------------------------

function ownerSidebarHtml({ current, locale = "en" }) {
	const ar = locale === "ar";
	const brand = ar ? "بنّاء" : "tensquads";
	const workspace = ar ? "مساحة المالك" : "Owner workspace";
	const chatLabel = ar ? "المحادثة" : "Chat";
	const panelLabel = ar ? "لوحة التحكّم" : "Control panel";
	const navLabel = ar ? "تنقّل مساحة العمل" : "Workspace navigation";
	const openLabel = ar ? "فتح قائمة مساحة العمل" : "Open workspace navigation";
	const ownerName = ar ? "مهند غشيم" : "Moe Ghashim";
	const ownerInitials = ar ? "مغ" : "MG";
	const ownerRole = ar ? "مالك العمل" : "Business owner";
	const langLabel = ar ? "اللغة" : "Language";

	return `<aside class="template-shell__sidebar" aria-label="${workspace}">
	<div class="ts-sidebar-shell">
		<div class="ts-sidebar-mobile-bar">
			<button type="button" class="ts-sidebar-menu" aria-label="${openLabel}">${icons.menu}</button>
			<span>${brand}</span>
		</div>
		<nav class="ts-sidebar template-shell__navigation" aria-label="${navLabel}">
			<div class="ts-sidebar-brand">
				<span class="ts-sidebar-brand-icon surf-brand-mate">${mate("petra", 26, "idle")}</span>
				<div class="ts-sidebar-brand-copy">
					<strong>${brand}</strong>
					<span>${workspace}</span>
				</div>
			</div>
			<div class="ts-sidebar-section">
				<h2>${workspace}</h2>
				<div>
					<a href="#" class="ts-sidebar-item"${current === "chat" ? ' aria-current="page"' : ""}>
						<span class="ts-sidebar-item-icon">${navIcons.chat}</span>
						<span class="ts-sidebar-item-label">${chatLabel}</span>
					</a>
					<a href="#" class="ts-sidebar-item"${current === "panel" ? ' aria-current="page"' : ""}>
						<span class="ts-sidebar-item-icon">${navIcons.panel}</span>
						<span class="ts-sidebar-item-label">${panelLabel}</span>
					</a>
				</div>
			</div>

			<div class="surf-sidebar-bottom">
				<div class="surf-sidebar-lang">
					<div data-slot="segmented-control" class="ts-segmented-control surf-lang-switch" role="radiogroup" aria-label="${langLabel}">
						<button type="button" data-slot="segmented-control-item" class="ts-segmented-control__item${!ar ? " is-active" : ""}" ${!ar ? 'data-checked="" aria-checked="true"' : 'aria-checked="false"'} role="radio" lang="en">English</button>
						<button type="button" data-slot="segmented-control-item" class="ts-segmented-control__item${ar ? " is-active" : ""}" ${ar ? 'data-checked="" aria-checked="true"' : 'aria-checked="false"'} role="radio" lang="ar">العربية</button>
					</div>
				</div>
				<div class="ts-sidebar-user">
					<span class="ts-sidebar-avatar" aria-hidden="true">${ownerInitials}</span>
					<div class="ts-sidebar-user-copy">
						<strong>${ownerName}</strong>
						<span>${ownerRole}</span>
					</div>
				</div>
			</div>
		</nav>
	</div>
</aside>`;
}

// ---------------------------------------------------------------------------
// Screen 2: Owner chat
// ---------------------------------------------------------------------------

function ownerChatBody({ locale = "en" } = {}) {
	const ar = locale === "ar";
	const petra = mateName("petra", locale);
	const c = ar
		? {
				title: "تحدّث إلى بترا",
				subtitle: "أرسل طلبك بكلمات بسيطة. بترا وحدها تتحدّث إليك.",
				version: "الإصدار ١",
				promoBtn: "طلب موافقة على عرض ترويجي",
				role: "قائدة الفريق",
				newChat: "محادثة جديدة",
				emptyTitle: "اسأل بترا أي شيء عن عملك",
				emptyLead: "تقرأ بترا لوحة التحكّم، وتوزّع العمل على ماتشو، وتستأذنك قبل أي تعديل.",
				placeholder: "اطلب من بترا مراجعة أسعار الغداء أو اقتراح عرض ترويجي…",
				send: "إرسال",
				sideTitle: "بانتظار قرارك",
				count: fmt.num(2, "ar"),
				approvals: [
					{
						title: "تحديث لوحة التحكّم",
						agent: "petra",
						taskId: "apr-1",
						content: "يجذب المنافسون عملاء أيام الأسبوع بقائمة غداء بسعر ثابت.",
					},
					{
						title: "عرض غداء أيام الأسبوع",
						agent: "petra",
						taskId: "apr-2",
						content: "إطلاق قائمة غداء ثابتة بقيمة ١٢ دولارًا من ١٢:٠٠ إلى ١٤:٠٠.",
						amount: "٢٤٠٫٠٠ $",
						limit: "الميزانية الشهرية ٢٬٠٠٠ $",
					},
				],
			}
		: {
				title: "Talk to Petra",
				subtitle: "Send a request in plain words. Only Petra talks to you.",
				version: "Version 1",
				promoBtn: "Request promo approval",
				role: "Squad lead",
				newChat: "New chat",
				emptyTitle: "Ask Petra anything about your business",
				emptyLead: "Petra reads your control panel, assigns work to Machu, and asks before panel changes.",
				placeholder: "Ask Petra to check lunch prices or propose a promo...",
				send: "Send",
				sideTitle: "Waiting for your decision",
				count: "2",
				approvals: [
					{
						title: "Update the control panel",
						agent: "petra",
						taskId: "apr-1",
						content: "Competitors win weekday traffic with a fixed-price lunch menu.",
					},
					{
						title: "Weekday lunch promo",
						agent: "petra",
						taskId: "apr-2",
						content: "Promote a $12 weekday lunch set menu between 12:00 and 14:00.",
						amount: "$240.00",
						limit: "Monthly budget $2,000",
					},
				],
			};

	return `<div class="template-shell">
	${ownerSidebarHtml({ current: "chat", locale })}
	<main id="main" class="template-shell__panel">
		<header class="ts-page-header">
			<div class="ts-page-header__main">
				<div class="ts-page-header__copy">
					<h1 class="ts-page-header__title">${c.title}</h1>
					<p class="ts-page-header__subtitle">${c.subtitle}</p>
				</div>
				<div class="ts-page-header__actions">
					<button type="button" data-slot="button" class="ts-button ts-button--soft ts-button--md ts-button--pill">${c.promoBtn}</button>
				</div>
			</div>
			<div class="ts-page-header__meta">
				<span data-slot="badge" class="ts-badge ts-badge--default">${c.version}</span>
			</div>
		</header>

		<div class="template-chat surf-owner-chat">
			<section class="ts-chat template-chat__surface surf-chat-surface" aria-label="${c.title}">
				<header class="template-chat__header">
					${mate("petra", 36, "idle")}
					<div>
						<h2>${petra}</h2>
						<p>${c.role}</p>
					</div>
					<button type="button" data-slot="button" class="ts-button ts-button--soft ts-button--sm ts-button--pill">${c.newChat}</button>
				</header>

				<div class="ts-chat__log">
					<div class="ts-chat__empty surf-chat-empty">
						${mate("petra", 64, "idle")}
						<strong>${c.emptyTitle}</strong>
						<p>${c.emptyLead}</p>
					</div>
				</div>

				<div class="template-chat__composer">
					<div class="ts-chat__composer">
						<textarea class="ts-chat__textarea" rows="1" placeholder="${c.placeholder}" aria-label="${c.placeholder}"></textarea>
						<div class="ts-chat__composer-actions">
							<button type="button" data-slot="button" class="ts-button ts-button--solid ts-button--md ts-button--pill ts-chat__send" disabled aria-label="${c.send}">${navIcons.send}</button>
						</div>
					</div>
				</div>
			</section>

			<section data-slot="card" class="ts-card">
				<header class="ts-card__header" data-slot="card-header">
					<div class="ts-card__heading">
						<div class="ts-card__title-row">
							<h2 class="ts-card__title">${c.sideTitle}</h2>
							<span class="ts-card__count">${c.count}</span>
						</div>
					</div>
				</header>
				<div class="ts-card__body" data-slot="card-body">
					<div class="surf-approval-list">
						${c.approvals.map((a) => approvalCard({ ...a, locale })).join("")}
					</div>
				</div>
			</section>
		</div>
	</main>
</div>`;
}

// ---------------------------------------------------------------------------
// Screen 3: Owner control panel
// ---------------------------------------------------------------------------

function ownerPanelBody() {
	return `<div class="template-shell">
	${ownerSidebarHtml({ current: "panel", locale: "en" })}
	<main id="main" class="template-shell__panel">
		<header class="ts-page-header">
			<div class="ts-page-header__main">
				<div class="ts-page-header__copy">
					<h1 class="ts-page-header__title">Business control panel</h1>
					<p class="ts-page-header__subtitle">Edit your mission, goals, stage, limits, and performance numbers.</p>
				</div>
				<div class="ts-page-header__actions">
					<button type="button" data-slot="button" class="ts-button ts-button--solid ts-button--md ts-button--pill">Save changes</button>
				</div>
			</div>
			<div class="ts-page-header__meta">
				<span data-slot="badge" class="ts-badge ts-badge--default">Version 1</span>
			</div>
		</header>

		<div class="surf-panel-grid">
			<!-- 1. Mission -->
			<section data-slot="card" class="ts-card">
				<header class="ts-card__header" data-slot="card-header">
					<div class="ts-card__heading">
						<div class="ts-card__title-row"><h2 class="ts-card__title">Mission</h2></div>
					</div>
				</header>
				<div class="ts-card__body" data-slot="card-body">
					<div class="surf-field-stack">
						<label class="surf-field-label" for="f-mission">Business mission</label>
						<textarea id="f-mission" data-slot="textarea" class="ts-textarea" rows="4">Serve fresh lunch fast to local office workers.</textarea>
					</div>
				</div>
			</section>

			<!-- 2. Stage -->
			<section data-slot="card" class="ts-card">
				<header class="ts-card__header" data-slot="card-header">
					<div class="ts-card__heading">
						<div class="ts-card__title-row"><h2 class="ts-card__title">Stage</h2></div>
						<p class="ts-card__subtitle">Guides how aggressively your squad proposes growth actions.</p>
					</div>
				</header>
				<div class="ts-card__body" data-slot="card-body">
					<div class="surf-field-stack">
						<span class="surf-field-label">Current stage</span>
						<div data-slot="segmented-control" class="ts-segmented-control" role="radiogroup" aria-label="Business stage">
							<button type="button" data-slot="segmented-control-item" class="ts-segmented-control__item" role="radio" aria-checked="false">New</button>
							<button type="button" data-slot="segmented-control-item" class="ts-segmented-control__item is-active" data-checked="" role="radio" aria-checked="true">Growing</button>
							<button type="button" data-slot="segmented-control-item" class="ts-segmented-control__item" role="radio" aria-checked="false">Steady</button>
						</div>
					</div>
				</div>
			</section>

			<!-- 3. Goals -->
			<section data-slot="card" class="ts-card">
				<header class="ts-card__header" data-slot="card-header">
					<div class="ts-card__heading">
						<div class="ts-card__title-row"><h2 class="ts-card__title">Goals</h2></div>
						<p class="ts-card__subtitle">The first goal carries the highest weight.</p>
					</div>
				</header>
				<div class="ts-card__body" data-slot="card-body">
					<ol class="surf-goals-list">
						<li class="surf-goal-item">
							<input type="text" data-slot="input" class="ts-input" value="Grow weekday lunch orders" aria-label="Goal 1" />
							<div class="surf-goal-actions">
								<button type="button" data-slot="button" class="ts-button ts-button--soft ts-button--sm ts-button--pill" disabled>Move up</button>
								<button type="button" data-slot="button" class="ts-button ts-button--soft ts-button--sm ts-button--pill">Move down</button>
							</div>
						</li>
						<li class="surf-goal-item">
							<input type="text" data-slot="input" class="ts-input" value="Keep food cost under 30%" aria-label="Goal 2" />
							<div class="surf-goal-actions">
								<button type="button" data-slot="button" class="ts-button ts-button--soft ts-button--sm ts-button--pill">Move up</button>
								<button type="button" data-slot="button" class="ts-button ts-button--soft ts-button--sm ts-button--pill" disabled>Move down</button>
							</div>
						</li>
					</ol>
				</div>
			</section>

			<!-- 4. Limits -->
			<section data-slot="card" class="ts-card">
				<header class="ts-card__header" data-slot="card-header">
					<div class="ts-card__heading">
						<div class="ts-card__title-row"><h2 class="ts-card__title">Limits</h2></div>
						<p class="ts-card__subtitle">Guardrails Petra checks before assigning work.</p>
					</div>
				</header>
				<div class="ts-card__body" data-slot="card-body">
					<div class="surf-form-stack">
						<div class="surf-field-stack">
							<label class="surf-field-label" for="f-budget">Monthly budget (USD)</label>
							<input id="f-budget" type="number" data-slot="input" class="ts-input surf-num-input" value="2000" />
						</div>
						<div class="surf-field-stack">
							<label class="surf-field-label" for="f-approval">Actions needing approval (comma separated)</label>
							<input id="f-approval" type="text" data-slot="input" class="ts-input" value="update_panel, launch_promo" />
						</div>
						<div class="surf-field-stack">
							<label class="surf-field-label" for="f-never">Never allowed actions (comma separated)</label>
							<input id="f-never" type="text" data-slot="input" class="ts-input" value="delete_menu, auto_discount" />
						</div>
					</div>
				</div>
			</section>

			<!-- 5. Performance numbers -->
			<section data-slot="card" class="ts-card">
				<header class="ts-card__header" data-slot="card-header">
					<div class="ts-card__heading">
						<div class="ts-card__title-row"><h2 class="ts-card__title">Performance numbers</h2></div>
					</div>
				</header>
				<div class="ts-card__body" data-slot="card-body">
					<div class="surf-perf-list">
						<div class="surf-perf-row">
							<div class="surf-perf-head">
								<strong>Grow weekday lunch orders</strong>
								<span data-slot="badge" class="ts-badge ts-badge--warning">at risk</span>
							</div>
							<p class="surf-perf-meta">Target: 100 · Current: 82 (flat)</p>
							<div class="surf-field-stack">
								<label class="surf-field-label" for="f-perf-1">New number</label>
								<input id="f-perf-1" type="number" data-slot="input" class="ts-input surf-num-input" value="82" />
							</div>
						</div>
						<div class="surf-perf-row">
							<div class="surf-perf-head">
								<strong>Keep food cost under 30%</strong>
								<span data-slot="badge" class="ts-badge ts-badge--success">on track</span>
							</div>
							<p class="surf-perf-meta">Target: 30 · Current: 28 (flat)</p>
							<div class="surf-field-stack">
								<label class="surf-field-label" for="f-perf-2">New number</label>
								<input id="f-perf-2" type="number" data-slot="input" class="ts-input surf-num-input" value="28" />
							</div>
						</div>
					</div>
				</div>
			</section>

			<!-- 6. Market position -->
			<section data-slot="card" class="ts-card">
				<header class="ts-card__header" data-slot="card-header">
					<div class="ts-card__heading">
						<div class="ts-card__title-row"><h2 class="ts-card__title">Market position</h2></div>
						<p class="ts-card__subtitle">Facts Petra uses when comparing local offers.</p>
					</div>
				</header>
				<div class="ts-card__body" data-slot="card-body">
					<ul class="surf-position-list">
						<li>Fast weekday lunch near downtown offices.</li>
						<li>Nearby cafes promote a weekday lunch set menu at $12.</li>
						<li>Local customer reviews praise fast table turn between 12:00 and 14:00.</li>
					</ul>
				</div>
			</section>
		</div>
	</main>
</div>`;
}

// ---------------------------------------------------------------------------
// Shared screen CSS (template CSS + layout helpers, 100% tokens & logical props)
// ---------------------------------------------------------------------------

const screenBaseCss = () => `
${read("templates/dashboard/dashboard.css")}
${read("templates/chat/chat.css")}
${read("templates/settings/settings.css")}

.ts-segmented-control__item.is-active {
	background: var(--ts-segmented-thumb);
	color: var(--ts-text-emphasis);
	box-shadow: var(--ts-shadow-100);
}

.surf-mission-pill {
	display: inline-flex;
	align-items: center;
	gap: var(--ts-space-2);
	color: var(--ts-text);
	font-size: var(--ts-text-sm-font-size);
}

.surf-approval-list {
	display: grid;
	gap: var(--ts-space-3);
}

.surf-brand-mate {
	background: var(--ts-surface-secondary);
}

.surf-sidebar-bottom {
	margin-block-start: auto;
	display: grid;
	gap: var(--ts-space-3);
}
.surf-sidebar-bottom .ts-sidebar-user {
	margin-block-start: 0;
}

.surf-lang-switch {
	inline-size: 100%;
	display: grid;
	grid-template-columns: repeat(2, minmax(0, 1fr));
}
.surf-lang-switch .ts-segmented-control__item {
	min-block-size: var(--ts-control-sm);
	padding-inline: var(--ts-space-2);
	font-size: var(--ts-text-xs-font-size);
	font-weight: 500;
}

/* Owner chat adjustments */
.surf-owner-chat {
	align-items: start;
}
.surf-chat-surface.ts-chat {
	block-size: 40rem;
}
.template-chat__header h2 {
	margin: 0;
	color: var(--ts-text-emphasis);
	font:
		var(--ts-panel-title-font-weight) var(--ts-panel-title-font-size) / var(--ts-panel-title-line-height)
		var(--ts-panel-title-font-family);
	letter-spacing: var(--ts-panel-title-letter-spacing);
}
.surf-chat-empty {
	padding-block: var(--ts-space-8);
	padding-inline: var(--ts-space-4);
}
.surf-chat-empty strong {
	font-size: var(--ts-text-md-font-size);
	color: var(--ts-text-emphasis);
}
.surf-chat-empty p {
	max-inline-size: 46ch;
	font-size: var(--ts-text-sm-font-size);
}

/* Owner control panel grid */
.surf-panel-grid {
	display: grid;
	grid-template-columns: repeat(3, minmax(0, 1fr));
	gap: var(--ts-space-4);
	align-items: stretch;
}
.surf-field-stack {
	display: grid;
	gap: var(--ts-space-1-5);
	min-inline-size: 0;
}
.surf-field-label {
	color: var(--ts-text-secondary);
	font-size: var(--ts-field-label-font-size);
	line-height: var(--ts-field-label-line-height);
	font-weight: 500;
}
.surf-form-stack {
	display: grid;
	gap: var(--ts-space-4);
}
.surf-num-input {
	font-variant-numeric: tabular-nums;
}

.surf-goals-list {
	display: grid;
	gap: var(--ts-space-4);
	margin: 0;
	padding: 0;
	list-style: none;
}
.surf-goal-item {
	display: grid;
	gap: var(--ts-space-2);
}
.surf-goal-actions {
	display: flex;
	flex-wrap: wrap;
	gap: var(--ts-space-2);
}

.surf-perf-list {
	display: grid;
	gap: var(--ts-space-4);
}
.surf-perf-row {
	display: grid;
	gap: var(--ts-space-2);
}
.surf-perf-row + .surf-perf-row {
	padding-block-start: var(--ts-space-4);
	border-block-start: 1px solid var(--ts-border-subtle);
}
.surf-perf-head {
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	justify-content: space-between;
	gap: var(--ts-space-2);
}
.surf-perf-head strong {
	color: var(--ts-text-emphasis);
	font-size: var(--ts-text-sm-font-size);
	font-weight: 600;
}
.surf-perf-meta {
	margin: 0;
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-xs-font-size);
	font-variant-numeric: tabular-nums;
}

.surf-position-list {
	display: grid;
	gap: var(--ts-space-2-5);
	margin: 0;
	padding-inline-start: var(--ts-space-4);
	color: var(--ts-text);
	font-size: var(--ts-text-sm-font-size);
	line-height: var(--ts-text-sm-line-height);
}

@media (max-width: 72rem) {
	.surf-panel-grid {
		grid-template-columns: repeat(2, minmax(0, 1fr));
	}
}
@media (max-width: 48rem) {
	.surf-panel-grid {
		grid-template-columns: minmax(0, 1fr);
	}
	.surf-chat-surface.ts-chat {
		block-size: 28rem;
	}
	.template-chat__composer {
		padding-block: var(--ts-space-2) var(--ts-space-3);
		padding-inline: var(--ts-space-3);
	}
}
`;

// ---------------------------------------------------------------------------
// Spec sheet (surfaces-spec.html)
// ---------------------------------------------------------------------------

const SPEC_OPTIONS = [
	{
		id: "current",
		badge: "Reference",
		badgeTone: "default",
		title: "Current rules",
		summary:
			"Cards and StatTiles use the same --ts-panel fill as the content panel under them. Only a 0.5 px hairline separates them, so pages read flat.",
		cardContrastLight: "1.00:1",
		cardContrastDark: "1.00:1",
		layers: [
			{ layer: "Ground (page & Sidebar)", token: "--ts-canvas", lightHex: "#f3f3f3", darkHex: "#161616", crLight: "—", crDark: "—" },
			{ layer: "Content panel", token: "--ts-panel", lightHex: "#fcfcfc", darkHex: "#1c1c1c", crLight: "1.08:1", crDark: "1.06:1" },
			{ layer: "Card & StatTile", token: "--ts-panel + 0.5px --ts-panel-border", lightHex: "#fcfcfc", darkHex: "#1c1c1c", crLight: "1.00:1", crDark: "1.00:1", warn: true },
			{ layer: "Inset (ApprovalCard)", token: "--ts-surface-secondary", lightHex: "#f9f9f9", darkHex: "#181818", crLight: "1.03:1", crDark: "1.04:1" },
			{ layer: "Raised (Chat, menus)", token: "--ts-surface / --ts-surface-elevated", lightHex: "#ffffff", darkHex: "#212121 / #303030", crLight: "1.03:1", crDark: "1.06:1" },
		],
		notes: [
			"Fails visual separation: Card (#fcfcfc) sits on Panel (#fcfcfc) with 1.00:1 fill contrast in both themes.",
			"Chat surface (#ffffff) sits on Panel (#fcfcfc) at 1.03:1, while the side card beside it sits at 1.00:1.",
		],
	},
	{
		id: "a",
		badge: "Option A · Recommended",
		badgeTone: "success",
		title: "White cards on a grey ground",
		summary:
			"Drop the separate content panel fill. The work area beside the Sidebar is --ts-canvas. Cards, StatTiles, Chat and form cards use --ts-surface with a 1 px --ts-border-subtle hairline and --ts-shadow-100.",
		cardContrastLight: "1.11:1",
		cardContrastDark: "1.12:1",
		layers: [
			{ layer: "Ground & work area", token: "--ts-canvas", lightHex: "#f3f3f3", darkHex: "#161616", crLight: "—", crDark: "—" },
			{ layer: "Content panel", token: "None (same as --ts-canvas)", lightHex: "#f3f3f3", darkHex: "#161616", crLight: "—", crDark: "—" },
			{ layer: "Card, StatTile & Chat", token: "--ts-surface + 1px --ts-border-subtle + --ts-shadow-100", lightHex: "#ffffff", darkHex: "#212121", crLight: "1.11:1", crDark: "1.12:1" },
			{ layer: "Inset inside card", token: "--ts-surface-secondary", lightHex: "#f9f9f9", darkHex: "#181818", crLight: "1.05:1", crDark: "1.10:1" },
			{ layer: "Raised (menus, dialogs)", token: "--ts-surface-elevated + --ts-shadow-overlay", lightHex: "#ffffff", darkHex: "#303030", crLight: "1.00:1 (shadow)", crDark: "1.22:1" },
		],
		notes: [
			"Follows 'Layers by lightness, not by lines': crisp white cards on light grey ground (1.11:1) and lighter cards on dark ground (1.12:1).",
			"All text passes WCAG AA on --ts-canvas (--ts-text-secondary is 5.93:1 light, 8.25:1 dark) and on --ts-surface (6.58:1 light, 7.34:1 dark).",
			"All D43 purple chart tokens pass 3:1 non-text contrast on --ts-surface (5.53:1 light, 5.35:1 dark; comparison edge 4.48:1 light, 3.59:1 dark).",
			"Small fix needed for Sidebar SegmentedControl: segmented-control.css uses --ts-gray-100 (#181818 dark), which is 1.02:1 on --ts-canvas (#161616). Use --ts-segmented-track (#0d0d0d dark) with a --ts-border-subtle hairline.",
		],
	},
	{
		id: "b",
		badge: "Option B",
		badgeTone: "default",
		title: "Keep the panel, raise the cards",
		summary:
			"Keep the --ts-panel content panel. Cards and StatTiles move to --ts-surface with a 1 px --ts-border line and --ts-shadow-100.",
		cardContrastLight: "1.03:1",
		cardContrastDark: "1.06:1",
		layers: [
			{ layer: "Ground (page & Sidebar)", token: "--ts-canvas", lightHex: "#f3f3f3", darkHex: "#161616", crLight: "—", crDark: "—" },
			{ layer: "Content panel", token: "--ts-panel", lightHex: "#fcfcfc", darkHex: "#1c1c1c", crLight: "1.08:1", crDark: "1.06:1" },
			{ layer: "Card, StatTile & Chat", token: "--ts-surface + 1px --ts-border + --ts-shadow-100", lightHex: "#ffffff", darkHex: "#212121", crLight: "1.03:1", crDark: "1.06:1", warn: true },
			{ layer: "Inset inside card", token: "--ts-surface-secondary", lightHex: "#f9f9f9", darkHex: "#181818", crLight: "1.05:1", crDark: "1.10:1" },
			{ layer: "Raised (menus, dialogs)", token: "--ts-surface-elevated + --ts-shadow-overlay", lightHex: "#ffffff", darkHex: "#303030", crLight: "1.00:1 (shadow)", crDark: "1.22:1" },
		],
		notes: [
			"Weak fill step in light mode: #ffffff on #fcfcfc is only 1.03:1 (3 RGB steps). Separation depends on the 10% ink border (#e4e4e4, 1.24:1) and shadow.",
			"Tensions with DESIGN.md section 2 ('Layers by lightness, not by lines') because outlines do the work instead of surface lightness.",
			"Keeps the rounded content-panel frame next to the Sidebar.",
		],
	},
	{
		id: "c",
		badge: "Option C",
		badgeTone: "default",
		title: "Keep the panel, sink the cards",
		summary:
			"The content panel becomes --ts-surface. Cards and StatTiles become borderless inset wells using --ts-canvas with --ts-radius-2xl.",
		cardContrastLight: "1.11:1",
		cardContrastDark: "1.12:1",
		layers: [
			{ layer: "Ground (page & Sidebar)", token: "--ts-canvas", lightHex: "#f3f3f3", darkHex: "#161616", crLight: "—", crDark: "—" },
			{ layer: "Content panel", token: "--ts-surface + 1px --ts-border-subtle", lightHex: "#ffffff", darkHex: "#212121", crLight: "1.11:1", crDark: "1.12:1" },
			{ layer: "Card, StatTile & Chat", token: "--ts-canvas (no border, --ts-radius-2xl)", lightHex: "#f3f3f3", darkHex: "#161616", crLight: "1.11:1", crDark: "1.12:1" },
			{ layer: "Inset inside card (fix)", token: "--ts-surface + 1px --ts-border-subtle", lightHex: "#ffffff", darkHex: "#212121", crLight: "1.11:1", crDark: "1.12:1" },
			{ layer: "Raised (menus, dialogs)", token: "--ts-surface-elevated + --ts-shadow-overlay", lightHex: "#ffffff", darkHex: "#303030", crLight: "1.11:1", crDark: "1.39:1" },
		],
		notes: [
			"Rule failure without a fix: if sunk cards use --ts-surface-secondary (#f9f9f9 / #181818), nested inset ApprovalCards (--ts-surface-secondary) and dark SegmentedControl tracks (--ts-gray-100 = #181818) collide at 1.00:1.",
			"Smallest token-only fix: use --ts-canvas for sunk cards (1.11:1 light, 1.12:1 dark) and flip nested inset cards and count pills to --ts-surface with --ts-border-subtle.",
			"Even with that fix, soft buttons (--ts-primary-soft #ededed) and SegmentedControl tracks (--ts-gray-100 #ededed) sit at only 1.06:1 on --ts-canvas (#f3f3f3) in light mode, whereas Option A puts them on --ts-surface (#ffffff, 1.17:1).",
		],
	},
];

function nestedPreview(optId, theme) {
	const label = theme === "dark" ? "Dark" : "Light";
	const hasPanel = optId !== "a";
	return `<div class="spec-stage" data-theme="${theme}">
	<div class="spec-stage__head">${label}</div>
	<div class="spec-nest spec-nest--${optId}">
		<div class="spec-nest__ground">
			<span class="spec-nest__tag">Ground</span>
			${
				hasPanel
					? `<div class="spec-nest__panel">
				<span class="spec-nest__tag">Panel</span>
				<div class="spec-nest__card">
					<span class="spec-nest__tag">Card</span>
					<div class="spec-nest__inset"><span class="spec-nest__tag">Inset</span></div>
				</div>
			</div>`
					: `<div class="spec-nest__card">
				<span class="spec-nest__tag">Card</span>
				<div class="spec-nest__inset"><span class="spec-nest__tag">Inset</span></div>
			</div>`
			}
		</div>
	</div>
</div>`;
}

function specSheetBody() {
	return `<main class="spec-page">
	<header class="spec-hero">
		<div class="spec-hero__copy">
			<h1>Surface hierarchy options</h1>
			<p>Comparison of three token-only surface rules to fix flat pages where cards blend into the content panel. Every value comes from <code>design/tokens.json</code>.</p>
		</div>
		<div class="spec-hero__meta">
			<span data-slot="badge" class="ts-badge ts-badge--success">Recommended: Option A</span>
			<span data-slot="badge" class="ts-badge ts-badge--default">Tokens only · Light &amp; Dark</span>
		</div>
	</header>

	<section class="spec-summary-card">
		<h2>Card-to-background fill contrast at a glance</h2>
		<table class="spec-table">
			<thead>
				<tr>
					<th>Option</th>
					<th>Card sits on</th>
					<th>Card fill</th>
					<th>Light contrast</th>
					<th>Dark contrast</th>
					<th>Edge treatment</th>
				</tr>
			</thead>
			<tbody>
				<tr>
					<td><strong>Current</strong></td>
					<td><code>--ts-panel</code></td>
					<td><code>--ts-panel</code></td>
					<td><span data-slot="badge" class="ts-badge ts-badge--danger">1.00:1</span></td>
					<td><span data-slot="badge" class="ts-badge ts-badge--danger">1.00:1</span></td>
					<td>0.5 px <code>--ts-panel-border</code></td>
				</tr>
				<tr>
					<td><strong>Option A (Recommended)</strong></td>
					<td><code>--ts-canvas</code></td>
					<td><code>--ts-surface</code></td>
					<td><span data-slot="badge" class="ts-badge ts-badge--success">1.11:1</span></td>
					<td><span data-slot="badge" class="ts-badge ts-badge--success">1.12:1</span></td>
					<td>1 px <code>--ts-border-subtle</code> + <code>--ts-shadow-100</code></td>
				</tr>
				<tr>
					<td><strong>Option B</strong></td>
					<td><code>--ts-panel</code></td>
					<td><code>--ts-surface</code></td>
					<td><span data-slot="badge" class="ts-badge ts-badge--warning">1.03:1</span></td>
					<td><span data-slot="badge" class="ts-badge ts-badge--default">1.06:1</span></td>
					<td>1 px <code>--ts-border</code> + <code>--ts-shadow-100</code></td>
				</tr>
				<tr>
					<td><strong>Option C</strong></td>
					<td><code>--ts-surface</code></td>
					<td><code>--ts-canvas</code></td>
					<td><span data-slot="badge" class="ts-badge ts-badge--success">1.11:1</span></td>
					<td><span data-slot="badge" class="ts-badge ts-badge--success">1.12:1</span></td>
					<td>None (inset well, <code>--ts-radius-2xl</code>)</td>
				</tr>
			</tbody>
		</table>
	</section>

	<div class="spec-grid">
		${SPEC_OPTIONS.map(
			(opt) => `<section class="spec-option">
			<header class="spec-option__head">
				<div class="spec-option__title-row">
					<span data-slot="badge" class="ts-badge ts-badge--${opt.badgeTone}">${opt.badge}</span>
					<h2>${opt.title}</h2>
				</div>
				<p>${opt.summary}</p>
			</header>

			<div class="spec-previews">
				${nestedPreview(opt.id, "light")}
				${nestedPreview(opt.id, "dark")}
			</div>

			<table class="spec-table spec-table--layers">
				<thead>
					<tr>
						<th>Layer</th>
						<th>Token</th>
						<th>Light hex</th>
						<th>Dark hex</th>
						<th>vs under (L / D)</th>
					</tr>
				</thead>
				<tbody>
					${opt.layers
						.map(
							(r) => `<tr>
						<td><strong>${r.layer}</strong></td>
						<td><code>${r.token}</code></td>
						<td><code>${r.lightHex}</code></td>
						<td><code>${r.darkHex}</code></td>
						<td class="${r.warn ? "spec-warn" : ""}">${r.crLight} / ${r.crDark}</td>
					</tr>`,
						)
						.join("")}
				</tbody>
			</table>

			<div class="spec-code-block">
				<div class="spec-code-block__label">CSS override block</div>
				<pre><code>${escHtml(OPTION_CSS[opt.id])}</code></pre>
			</div>

			<ul class="spec-notes">
				${opt.notes.map((n) => `<li>${n}</li>`).join("")}
			</ul>
		</section>`,
		).join("")}
	</div>
</main>`;
}

const specSheetCss = `
body {
	background: var(--ts-canvas);
	color: var(--ts-text);
	font-family: var(--ts-font-sans);
}
.spec-page {
	max-inline-size: 90rem;
	margin-inline: auto;
	padding: var(--ts-space-8);
	display: grid;
	gap: var(--ts-space-6);
}
.spec-hero {
	display: flex;
	flex-wrap: wrap;
	align-items: flex-end;
	justify-content: space-between;
	gap: var(--ts-space-4);
}
.spec-hero h1 {
	margin: 0;
	color: var(--ts-text-emphasis);
	font: var(--ts-page-title-font-weight) var(--ts-page-title-font-size) / var(--ts-page-title-line-height) var(--ts-page-title-font-family);
	letter-spacing: var(--ts-page-title-letter-spacing);
}
.spec-hero p {
	margin: var(--ts-space-2) 0 0;
	max-inline-size: 72ch;
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-md-font-size);
	line-height: var(--ts-text-md-line-height);
}
.spec-hero__meta {
	display: flex;
	flex-wrap: wrap;
	gap: var(--ts-space-2);
}

.spec-summary-card,
.spec-option {
	background: var(--ts-surface);
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-2xl);
	box-shadow: var(--ts-shadow-100);
	padding: var(--ts-space-5);
	display: grid;
	gap: var(--ts-space-4);
	align-content: start;
}
.spec-summary-card h2,
.spec-option h2 {
	margin: 0;
	color: var(--ts-text-emphasis);
	font-size: var(--ts-heading-sm-font-size);
	line-height: var(--ts-heading-sm-line-height);
	font-weight: 600;
}
.spec-grid {
	display: grid;
	grid-template-columns: repeat(2, minmax(0, 1fr));
	gap: var(--ts-space-6);
	align-items: start;
}
.spec-option__head {
	display: grid;
	gap: var(--ts-space-2);
}
.spec-option__title-row {
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	gap: var(--ts-space-2);
}
.spec-option__head p {
	margin: 0;
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-sm-font-size);
	line-height: var(--ts-text-sm-line-height);
}

.spec-previews {
	display: grid;
	grid-template-columns: repeat(2, minmax(0, 1fr));
	gap: var(--ts-space-3);
}
.spec-stage {
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-xl);
	background: var(--ts-canvas);
	color: var(--ts-text);
	padding: var(--ts-space-3);
	display: grid;
	gap: var(--ts-space-2);
}
.spec-stage__head {
	font-size: var(--ts-text-xs-font-size);
	font-weight: 600;
	color: var(--ts-text-secondary);
}
.spec-nest__ground,
.spec-nest__panel,
.spec-nest__card,
.spec-nest__inset {
	padding: var(--ts-space-2-5);
	border-radius: var(--ts-radius-lg);
	display: grid;
	gap: var(--ts-space-2);
}
.spec-nest__ground {
	background: var(--ts-canvas);
}
.spec-nest__tag {
	font-size: var(--ts-text-2xs-font-size);
	font-weight: 600;
	color: var(--ts-text-secondary);
}

/* Nested layer tokens per option */
.spec-nest--current .spec-nest__panel { background: var(--ts-panel); }
.spec-nest--current .spec-nest__card { background: var(--ts-panel); border: 0.5px solid var(--ts-panel-border); }
.spec-nest--current .spec-nest__inset { background: var(--ts-surface-secondary); }

.spec-nest--a .spec-nest__card { background: var(--ts-surface); border: 1px solid var(--ts-border-subtle); box-shadow: var(--ts-shadow-100); }
.spec-nest--a .spec-nest__inset { background: var(--ts-surface-secondary); }

.spec-nest--b .spec-nest__panel { background: var(--ts-panel); }
.spec-nest--b .spec-nest__card { background: var(--ts-surface); border: 1px solid var(--ts-border); box-shadow: var(--ts-shadow-100); }
.spec-nest--b .spec-nest__inset { background: var(--ts-surface-secondary); }

.spec-nest--c .spec-nest__panel { background: var(--ts-surface); border: 1px solid var(--ts-border-subtle); }
.spec-nest--c .spec-nest__card { background: var(--ts-canvas); }
.spec-nest--c .spec-nest__inset { background: var(--ts-surface); border: 1px solid var(--ts-border-subtle); }

.spec-table {
	inline-size: 100%;
	border-collapse: collapse;
	font-size: var(--ts-text-xs-font-size);
	font-variant-numeric: tabular-nums;
}
.spec-table th,
.spec-table td {
	text-align: start;
	padding: var(--ts-space-2) var(--ts-space-2-5);
	border-block-end: 1px solid var(--ts-border-subtle);
	vertical-align: top;
}
.spec-table th {
	color: var(--ts-text-secondary);
	font-weight: 600;
}
.spec-table code,
.spec-hero code {
	font-family: var(--ts-font-mono);
	font-size: var(--ts-text-2xs-font-size);
	color: var(--ts-text-emphasis);
}
.spec-warn {
	color: var(--ts-danger-text);
	font-weight: 600;
}

.spec-code-block {
	background: var(--ts-surface-secondary);
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-xl);
	overflow: hidden;
}
.spec-code-block__label {
	padding: var(--ts-space-2) var(--ts-space-3);
	border-block-end: 1px solid var(--ts-border-subtle);
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-2xs-font-size);
	font-weight: 600;
}
.spec-code-block pre {
	margin: 0;
	padding: var(--ts-space-3);
	overflow-inline: auto;
	font-family: var(--ts-font-mono);
	font-size: var(--ts-text-xs-font-size);
	line-height: 1.5;
	color: var(--ts-text-emphasis);
}

.spec-notes {
	margin: 0;
	padding-inline-start: var(--ts-space-4);
	display: grid;
	gap: var(--ts-space-1-5);
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-xs-font-size);
	line-height: var(--ts-text-xs-line-height);
}
`;

// ---------------------------------------------------------------------------
// Generate all 16 HTML files
// ---------------------------------------------------------------------------

const outputs = [];

function writeComp(filename, { title, locale = "en", theme = "light", css, body }) {
	const html = page({ title, locale, theme, css, body });
	writeFileSync(`${DIR}${filename}`, html);
	outputs.push(filename);
}

// 1. Spec sheet
writeComp("surfaces-spec.html", {
	title: "Surface hierarchy spec — tensquads-ui",
	locale: "en",
	theme: "light",
	css: specSheetCss,
	body: specSheetBody(),
});

const baseScreenCss = screenBaseCss();

// 2. Store dashboard: current (en light) + options A, B, C (en light & en dark)
writeComp("dashboard-current-en-light.html", {
	title: "Store dashboard (Current) — en light",
	locale: "en",
	theme: "light",
	css: `${baseScreenCss}\n${OPTION_CSS.current}`,
	body: storeDashboardBody(),
});

for (const opt of ["a", "b", "c"]) {
	for (const theme of ["light", "dark"]) {
		writeComp(`dashboard-${opt}-en-${theme}.html`, {
			title: `Store dashboard (Option ${opt.toUpperCase()}) — en ${theme}`,
			locale: "en",
			theme,
			css: `${baseScreenCss}\n${OPTION_CSS[opt]}`,
			body: storeDashboardBody(),
		});
	}
}

// 3. Owner chat: options A, B, C (en light)
for (const opt of ["a", "b", "c"]) {
	writeComp(`owner-chat-${opt}-en-light.html`, {
		title: `Owner chat (Option ${opt.toUpperCase()}) — en light`,
		locale: "en",
		theme: "light",
		css: `${baseScreenCss}\n${OPTION_CSS[opt]}`,
		body: ownerChatBody({ locale: "en" }),
	});
}

// 4. Owner control panel: options A, B, C (en light)
for (const opt of ["a", "b", "c"]) {
	writeComp(`owner-panel-${opt}-en-light.html`, {
		title: `Owner control panel (Option ${opt.toUpperCase()}) — en light`,
		locale: "en",
		theme: "light",
		css: `${baseScreenCss}\n${OPTION_CSS[opt]}`,
		body: ownerPanelBody(),
	});
}

// 5. Option A RTL (ar light) & phone (390 en light)
writeComp("owner-chat-a-ar-light.html", {
	title: "Owner chat (Option A) — ar light",
	locale: "ar",
	theme: "light",
	css: `${baseScreenCss}\n${OPTION_CSS.a}`,
	body: ownerChatBody({ locale: "ar" }),
});

writeComp("owner-chat-a-390-en-light.html", {
	title: "Owner chat (Option A) — 390px en light",
	locale: "en",
	theme: "light",
	css: `${baseScreenCss}\n${OPTION_CSS.a}`,
	body: ownerChatBody({ locale: "en" }),
});

console.log(`Generated ${outputs.length} comps in ${DIR}:`);
for (const f of outputs) console.log(`  - ${f}`);
