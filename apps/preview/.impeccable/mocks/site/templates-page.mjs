// Template detail page (/templates/team-board) redesign comp; see ../README.md for its task.
// Mirrors the three-column component page layout (component-page.mjs): left templates
// catalog sidebar, middle content with breadcrumb, title, description, action bar,
// live preview stage (Preview / Code / Components used), structured sections, and right
// On-this-page TOC + Ask your agent card.
//
// Run: node apps/preview/.impeccable/mocks/site/templates-page.mjs
// Writes templates-page-{en-light,en-dark,ar-light}.html.
import { writeFileSync } from "node:fs";
import { fmt, icons, mate, mateName, page, sharedSiteCss, siteFooter, siteHeader } from "./parts.mjs";

const TEMPLATE_GROUPS = [
	{
		id: "workspace",
		en: "Workspace",
		ar: "مساحة العمل",
		items: [
			{ id: "app-shell", en: "App shell", ar: "هيكل التطبيق" },
			{ id: "settings", en: "Settings", ar: "الإعدادات" },
		],
	},
	{
		id: "data",
		en: "Data",
		ar: "البيانات",
		items: [
			{ id: "dashboard", en: "Dashboard", ar: "لوحة المؤشرات" },
			{ id: "list", en: "List and table", ar: "القائمة والجدول" },
			{ id: "list-detail", en: "List and detail", ar: "القائمة والتفاصيل" },
		],
	},
	{
		id: "conversation",
		en: "Conversation",
		ar: "المحادثة",
		items: [
			{ id: "chat", en: "Chat", ar: "المحادثة" },
			{ id: "team-board", en: "Team board", ar: "لوحة الفريق" },
		],
	},
];

const copy = {
	en: {
		allTemplates: "All templates",
		templatesMenu: "Templates",
		crumbRoot: "Templates",
		crumbGroup: "Conversation",
		title: "Team board",
		badge: "15 components",
		summary: "People and squadmates in one live thread, with presence, AgentRuns and a RunWaterfall work pane.",
		copySource: "Copy source",
		copyStyles: "Copy styles",
		copyPage: "Copy page",
		github: "View on GitHub",
		tabs: { preview: "Preview", code: "Code", components: "Components used" },
		widthFit: "Fit",
		widthPhone: "390px",
		onPage: "On this page",
		toc: [
			{ id: "overview", label: "Overview", active: true },
			{ id: "when-to-use", label: "When to use" },
			{ id: "components-used", label: "Components used" },
			{ id: "code", label: "Code" },
			{ id: "layout", label: "Layout" },
			{ id: "motion", label: "Motion" },
		],
		askTitle: "Ask your agent",
		askLead: "Paste the prompt into your coding agent to copy TeamBoard and wire your live data.",
		copyPrompt: "Copy prompt",
		copyBtn: "Copy",
		whenTitle: "When to use",
		whenLead: "What Team board is built for, and when another template fits better.",
		useTitle: "Use it when",
		useItems: [
			"People and multiple squadmates collaborate in one shared thread and need to inspect background jobs beside the chat.",
			"Reviewers need live presence, @mention hand-offs, inline AgentRun progress and a RunWaterfall timeline in one workspace.",
		],
		notTitle: "When not to use",
		notItems: [
			"For a 1-on-1 conversation with Petra and inline OpenUI forms, use <strong>Chat</strong> instead.",
			"For reviewing metrics, trends and completed tasks without a live thread, use <strong>Dashboard</strong> instead.",
		],
		compTitle: "Components used",
		compLead:
			"Every piece of TeamBoard comes from @tensquads/ui/react and the AppShell template. No external UI libraries.",
		compCols: ["Component", "Role in template"],
		compRows: [
			["AppShell / Sidebar", "Workspace chrome with navigation links and the online squad list."],
			["PageHeader", "Board title, subtitle, AvatarStack presence summary and Board rules action."],
			["Avatar & AvatarStack", "People and squadmate presence indicators in the header and thread."],
			["Chat, ChatLog & ChatComposer", "Shared message stream with @mention menu and reply composition."],
			["AgentRun", "Inline step-by-step run card inside squadmate replies and attention queue."],
			["RunWaterfall", "Multi-lane timeline for long background jobs with playhead and step details."],
			["Timeline", "Chronological event log for the selected run."],
			["SegmentedControl & Dialog", "Switches Thread and Live work on phones; opens run Timeline in a sheet."],
			[
				"Card, Badge, Button, Menu & ToastRegion",
				"Containers, state labels, actions, @mention menu and isolated notices.",
			],
		],
		codeTitle: "Code",
		codeLead: "Copy TeamBoard.tsx and team-board.css into your app, then pass plain data or connect tenchefs.ts.",
		layoutTitle: "Layout and responsive behavior",
		layoutLead: "Side-by-side workspace on desktop, tabbed view on phones, and full logical mirroring in RTL.",
		layoutCols: ["Breakpoint", "Behavior"],
		layoutRows: [
			["Desktop (>= 1024 px)", "Thread and Live work pane sit side by side (minmax(0, 1fr) minmax(20rem, 25rem))."],
			[
				"Phone (< 1024 px)",
				"SegmentedControl switches between Thread and Live work; Timeline opens in a bottom-sheet Dialog.",
			],
			[
				"Right to left (ar)",
				"Sidebar, thread alignment, RunWaterfall time axis and directional icons mirror automatically.",
			],
		],
		motionTitle: "Motion",
		motionLead: "Follows D36 motion recipes and D33 squadmate rules.",
		motionRows: [
			["Squadmate", "One performer at a time", "Only the active running squadmate animates; others stay still."],
			["Press", "--ts-duration-press (100ms)", "Action buttons scale to 0.97 with --ts-ease-pop on press."],
			[
				"Enter and exit",
				"--ts-duration-enter (240ms)",
				"Bottom-sheet Dialog and @mention Menu enter with --ts-ease-enter.",
			],
		],
		motionNote:
			"Under prefers-reduced-motion: reduce, squadmates stay still, waterfall growth stops, and transitions fade.",
		// Live preview strings
		preview: {
			brand: "Northstar Goods",
			brandMark: "N",
			nav: ["Overview", "Team board", "Orders", "Rules"],
			title: "Team board",
			subtitle: "Order fulfillment · People and squadmates in one thread",
			online: "6 online",
			rules: "Board rules",
			moe: "Moe Ghashim",
			moeInit: "MG",
			viaMoe: "via Moe",
			m1: 'Order <bdi dir="ltr">#1044</bdi> is flagged for express dispatch. <span class="pv-mention">@Pisa</span> prepare the shipment label.',
			m2: 'Checking Riyadh stock for <bdi dir="ltr">#1044</bdi> and requesting the express courier waybill.',
			runTitle: "Prepare express dispatch",
			runBadge: "Working",
			runStep1: "Confirm 4 units in Riyadh warehouse",
			runStep2: "Request Aramex express waybill",
			runProgress: "3 of 5 steps",
			composerPh: "Message the board or type @ to mention…",
			wfTitle: "Express dispatch · #1044",
			wfState: "Working",
			wfElapsed: "18m",
			tlTitle: "Run timeline",
			tl1: "Stock confirmed in Riyadh",
			tl2: "Waybill requested from Aramex",
		},
	},
	ar: {
		allTemplates: "كل القوالب",
		templatesMenu: "القوالب",
		crumbRoot: "القوالب",
		crumbGroup: "المحادثة",
		title: "لوحة الفريق",
		badge: "١٥ مكوّنًا",
		summary: "أشخاص وأعضاء الفريق في محادثة واحدة مع حالة الحضور وبطاقات المهام ولوحة العمل الجاري.",
		copySource: "نسخ المصدر",
		copyStyles: "نسخ الأنماط",
		copyPage: "نسخ الصفحة",
		github: "عرض على GitHub",
		tabs: { preview: "معاينة", code: "الشيفرة", components: "المكوّنات المستخدمة" },
		widthFit: "ملاءمة",
		widthPhone: "٣٩٠ بكسل",
		onPage: "في هذه الصفحة",
		toc: [
			{ id: "overview", label: "نظرة عامة", active: true },
			{ id: "when-to-use", label: "متى تستخدمه" },
			{ id: "components-used", label: "المكوّنات المستخدمة" },
			{ id: "code", label: "الشيفرة" },
			{ id: "layout", label: "التخطيط" },
			{ id: "motion", label: "الحركة" },
		],
		askTitle: "اطلب من وكيلك",
		askLead: "الصق التوجيه في وكيل البرمجة لنسخ TeamBoard وربطه ببياناتك الحية.",
		copyPrompt: "نسخ التوجيه",
		copyBtn: "نسخ",
		whenTitle: "متى تستخدمه",
		whenLead: "الحالات التي صُمّم لها قالب لوحة الفريق، ومتى يناسب قالب آخر.",
		useTitle: "استخدمه عندما",
		useItems: [
			"يتعاون أشخاص وعدة وكلاء من الفريق في محادثة واحدة مع متابعة المهام الخلفية بجانبها.",
			"يحتاج المراجعون إلى رؤية الحضور الحي والإشارات (@mention) وتقدّم AgentRun ومسار RunWaterfall معًا.",
		],
		notTitle: "متى لا تستخدمه",
		notItems: [
			"لمحادثة فردية مع بترا ونماذج OpenUI المضمنة، استخدم قالب <strong>المحادثة</strong> بدلًا منه.",
			"لمتابعة المؤشرات والاتجاهات والمهام المكتملة دون محادثة حية، استخدم <strong>لوحة المؤشرات</strong> بدلًا منه.",
		],
		compTitle: "المكوّنات المستخدمة",
		compLead: "كل جزء في TeamBoard مبني من @tensquads/ui/react وقالب AppShell دون مكتبات واجهة خارجية.",
		compCols: ["المكوّن", "الدور في القالب"],
		compRows: [
			["AppShell / Sidebar", "هيكل مساحة العمل مع روابط التنقل وقائمة أعضاء الفريق المتصلين."],
			["PageHeader", "عنوان اللوحة والوصف ومجموعة صور الحضور AvatarStack وزر قواعد اللوحة."],
			["Avatar & AvatarStack", "مؤشرات حضور الأشخاص وأعضاء الفريق في الترويسة والمحادثة."],
			["Chat, ChatLog & ChatComposer", "سجل الرسائل المشترك مع قائمة الإشارة @mention وكتابة الردود."],
			["AgentRun", "بطاقة خطوات المهمة داخل ردود الفريق وقائمة المهام الجارية."],
			["RunWaterfall", "مسار زمني متعدد المسارات للمهام الطويلة مع مؤشر الوقت وتفاصيل الخطوات."],
			["Timeline", "سجل زمني مرتّب لأحداث المهمة المحددة."],
			["SegmentedControl & Dialog", "التبديل بين المحادثة والعمل الجاري على الهاتف، وعرض السجل في لوحة سفلية."],
			[
				"Card, Badge, Button, Menu & ToastRegion",
				"الحاويات وشارات الحالة والأزرار وقائمة الإشارات والإشعارات المعزولة.",
			],
		],
		codeTitle: "الشيفرة",
		codeLead: "انسخ TeamBoard.tsx وteam-board.css إلى تطبيقك ثم مرّر بياناتك أو اربط tenchefs.ts.",
		layoutTitle: "التخطيط والاستجابة",
		layoutLead: "عمودان متجاوران على سطح المكتب، وتبويبان على الهاتف، وانعكاس منطقي كامل في RTL.",
		layoutCols: ["نقطة التوقف", "السلوك"],
		layoutRows: [
			["سطح المكتب (>= ١٠٢٤ بكسل)", "تجاور المحادثة ولوحة العمل الجاري بنمط minmax(0, 1fr) minmax(20rem, 25rem)."],
			["الهاتف (< ١٠٢٤ بكسل)", "يتبدل SegmentedControl بين المحادثة والعمل الجاري ويفتح Timeline في لوحة سفلية."],
			[
				"من اليمين إلى اليسار (ar)",
				"تنعكس القائمة الجانبية والمحادثة ومحور الزمن في RunWaterfall وأيقونات الاتجاه تلقائيًا.",
			],
		],
		motionTitle: "الحركة",
		motionLead: "يتبع وصفات الحركة D36 وقواعد حركة شخصيات الفريق D33.",
		motionRows: [
			["Squadmate", "شخصية متحركة واحدة", "تتحرك شخصية الوكيل النشط فقط وتبقى بقية الشخصيات ساكنة."],
			[
				"الضغط (Press)",
				"--ts-duration-press (١٠٠ مللي ثانية)",
				"تتقلّص أزرار الإجراءات إلى ٠٫٩٧ بمنحنى --ts-ease-pop عند الضغط.",
			],
			[
				"الدخول والخروج",
				"--ts-duration-enter (٢٤٠ مللي ثانية)",
				"تظهر اللوحة السفلية وقائمة @mention بمنحنى --ts-ease-enter.",
			],
		],
		motionNote:
			"عند تفعيل prefers-reduced-motion: reduce تتوقف حركة الشخصيات ونمو الأشرطة وتُستبدل الانتقالات بتلاشي.",
		preview: {
			brand: "متجر النجم",
			brandMark: "ن",
			nav: ["نظرة عامة", "لوحة الفريق", "الطلبات", "القواعد"],
			title: "لوحة الفريق",
			subtitle: "تجهيز الطلبات · أشخاص وأعضاء الفريق في محادثة واحدة",
			online: "٦ متصلون",
			rules: "قواعد اللوحة",
			moe: "مهند غشيم",
			moeInit: "مغ",
			viaMoe: "بواسطة مهند",
			m1: 'الطلب <bdi dir="ltr">#1044</bdi> محدّد للشحن السريع. <span class="pv-mention">@بيزا</span> جهّز بوليصة الشحن.',
			m2: 'أتحقق من مخزون الرياض للطلب <bdi dir="ltr">#1044</bdi> وأطلب بوليصة الشحن السريع.',
			runTitle: "تجهيز الشحن السريع",
			runBadge: "قيد العمل",
			runStep1: "تأكيد توفّر ٤ قطع في مستودع الرياض",
			runStep2: "طلب بوليصة أرامكس السريعة",
			runProgress: "٣ من ٥ خطوات",
			composerPh: "اكتب رسالة للفريق أو @ للإشارة…",
			wfTitle: "الشحن السريع · #1044",
			wfState: "قيد العمل",
			wfElapsed: "١٨ د",
			tlTitle: "السجل الزمني",
			tl1: "تم تأكيد المخزون في الرياض",
			tl2: "تم طلب البوليصة من أرامكس",
		},
	},
};

const CODE_SNIPPET = `import { TeamBoard } from "./templates/team-board/TeamBoard";
import "./templates/team-board/team-board.css";

export function FulfillmentBoard({ locale }: { locale: "en" | "ar" }) {
  return (
    &lt;TeamBoard
      locale={locale}
      messages={messages}
      runs={activeRuns}
      jobs={backgroundJobs}
      onSendMessage={(text) =&gt; postToBoard(text)}
      onRunAction={(runId, action) =&gt; handleRunAction(runId, action)}
    /&gt;
  );
}`;

function leftSidebar(locale) {
	const c = copy[locale];
	const ar = locale === "ar";
	const total = TEMPLATE_GROUPS.reduce((sum, g) => sum + g.items.length, 0);
	return `<aside class="doc-left" aria-label="${ar ? "فهرس القوالب" : "Template catalog"}">
	<a class="doc-left__all" href="#">
		<span>${c.allTemplates}</span>
		<span class="doc-count">${fmt.num(total, locale)}</span>
	</a>
	<nav class="doc-groups" aria-label="${ar ? "مجموعات القوالب" : "Template groups"}">
		${TEMPLATE_GROUPS.map((g) => {
			const expanded = g.id === "conversation";
			return `<div class="doc-group${expanded ? " is-open" : ""}">
				<button type="button" class="doc-group__head" aria-expanded="${expanded}">
					<span class="doc-group__name">${ar ? g.ar : g.en}</span>
					<span class="doc-count">${fmt.num(g.items.length, locale)}</span>
					<span class="ic doc-group__chev${expanded ? "" : " flip-rtl"}">${expanded ? icons.chevronDown : icons.chevronEnd}</span>
				</button>
				${
					expanded
						? `<ul class="doc-group__list">
						${g.items
							.map(
								(item) =>
									`<li><a href="#"${item.id === "team-board" ? ' aria-current="page"' : ""}>${ar ? item.ar : item.en}</a></li>`,
							)
							.join("")}
					</ul>`
						: ""
				}
			</div>`;
		}).join("")}
	</nav>
</aside>`;
}

function rightSidebar(locale) {
	const c = copy[locale];
	return `<aside class="doc-right" aria-label="${c.onPage}">
	<div class="doc-toc">
		<div class="doc-toc__head"><span class="ic flip-rtl">${icons.list}</span><span>${c.onPage}</span></div>
		<nav>
			${c.toc.map((t) => `<a href="#${t.id}"${t.active ? ' aria-current="location"' : ""}>${t.label}</a>`).join("")}
		</nav>
	</div>
	<section class="doc-agent-card">
		<h3>${c.askTitle}</h3>
		<p>${c.askLead}</p>
		<button type="button" data-slot="button" class="ts-button ts-button--solid ts-button--sm ts-button--pill doc-agent-card__btn">
			<span class="ic">${icons.sparkle}</span>
			<span>${c.copyPrompt}</span>
		</button>
	</section>
</aside>`;
}

function teamBoardLivePreview(locale) {
	const p = copy[locale].preview;
	return `<div class="pv-shell">
		<div class="pv-sidebar" aria-hidden="true">
			<div class="pv-brand">
				<span class="pv-brand__mark">${p.brandMark}</span>
				<span class="pv-brand__name">${p.brand}</span>
			</div>
			<div class="pv-nav">
				${p.nav.map((label, idx) => `<span class="pv-nav__item${idx === 1 ? " is-active" : ""}">${label}</span>`).join("")}
			</div>
			<div class="pv-squad">
				<div class="pv-squad__row">${mate("petra", 18, "idle")}<span>${mateName("petra", locale)}</span><i class="is-on"></i></div>
				<div class="pv-squad__row">${mate("pisa", 18, "running")}<span>${mateName("pisa", locale)}</span><i class="is-on"></i></div>
				<div class="pv-squad__row">${mate("kyoto", 18, "done")}<span>${mateName("kyoto", locale)}</span><i class="is-on"></i></div>
			</div>
		</div>
		<div class="pv-panel">
			<header class="pv-header">
				<div class="pv-header__title">
					<h3>${p.title}</h3>
					<p>${p.subtitle}</p>
				</div>
				<div class="pv-header__meta">
					<div class="pv-avatars" aria-hidden="true">
						<span class="pv-av">${p.moeInit}</span>
						<span class="pv-av is-mate">${mate("pisa", 18, "running")}</span>
						<span class="pv-av is-mate">${mate("kyoto", 18, "done")}</span>
					</div>
					<span data-slot="badge" class="ts-badge ts-badge--success">${p.online}</span>
					<span class="ts-button ts-button--soft ts-button--sm">${p.rules}</span>
				</div>
			</header>
			<div class="pv-workspace">
				<div class="pv-thread">
					<div class="pv-msg">
						<span class="pv-av">${p.moeInit}</span>
						<div class="pv-msg__body">
							<div class="pv-msg__head"><strong>${p.moe}</strong><span dir="ltr">09:42</span></div>
							<p>${p.m1}</p>
						</div>
					</div>
					<div class="pv-msg">
						<span class="pv-av is-mate">${mate("pisa", 22, "running")}</span>
						<div class="pv-msg__body">
							<div class="pv-msg__head"><strong>${mateName("pisa", locale)}</strong><span class="pv-via">${p.viaMoe}</span><span dir="ltr">09:42</span></div>
							<p>${p.m2}</p>
							<div class="pv-run">
								<div class="pv-run__head">
									<strong>${p.runTitle}</strong>
									<span data-slot="badge" class="ts-badge ts-badge--info">${p.runBadge}</span>
								</div>
								<div class="pv-run__bar"><i style="inline-size:60%"></i></div>
								<ul class="pv-run__steps">
									<li class="is-done"><span class="ic">${icons.check}</span><span>${p.runStep1}</span></li>
									<li class="is-active"><i class="pv-dot"></i><span>${p.runStep2}</span></li>
								</ul>
								<div class="pv-run__foot"><span>${p.runProgress}</span><span dir="ltr">00:18</span></div>
							</div>
						</div>
					</div>
					<div class="pv-composer">
						<span>${p.composerPh}</span>
						<span class="pv-composer__send" aria-hidden="true">${icons.arrowEnd}</span>
					</div>
				</div>
				<div class="pv-pane">
					<div class="pv-card">
						<div class="pv-card__head">
							<strong>${p.wfTitle}</strong>
							<span data-slot="badge" class="ts-badge ts-badge--info">${p.wfState} · ${p.wfElapsed}</span>
						</div>
						<div class="pv-wf">
							<span class="pv-wf__playhead" aria-hidden="true"></span>
							<div class="pv-wf__row">
								<span class="pv-wf__who">${mate("pisa", 16, "running")}<span>${mateName("pisa", locale)}</span></span>
								<div class="pv-wf__track">
									<i class="is-done" style="inset-inline-start:0%;inline-size:36%"></i>
									<i class="is-run" style="inset-inline-start:36%;inline-size:44%"></i>
								</div>
							</div>
							<div class="pv-wf__row">
								<span class="pv-wf__who">${mate("kyoto", 16, "done")}<span>${mateName("kyoto", locale)}</span></span>
								<div class="pv-wf__track">
									<i class="is-done" style="inset-inline-start:16%;inline-size:48%"></i>
								</div>
							</div>
							<div class="pv-wf__row">
								<span class="pv-wf__who">${mate("giza", 16, "idle")}<span>${mateName("giza", locale)}</span></span>
								<div class="pv-wf__track">
									<i class="is-wait" style="inset-inline-start:56%;inline-size:32%"></i>
								</div>
							</div>
						</div>
					</div>
					<div class="pv-card">
						<div class="pv-card__head"><strong>${p.tlTitle}</strong></div>
						<ul class="pv-tl">
							<li><i class="is-ok"></i><span>${p.tl1}</span><b dir="ltr">09:42</b></li>
							<li><i class="is-info"></i><span>${p.tl2}</span><b dir="ltr">09:43</b></li>
						</ul>
					</div>
				</div>
			</div>
		</div>
	</div>`;
}

function body(locale, theme) {
	const c = copy[locale];
	const ar = locale === "ar";
	return `${siteHeader({ locale, theme, active: "templates" })}
<div class="site-wrap doc-shell">
	${leftSidebar(locale)}
	<main class="doc-main" id="overview">
		<div class="doc-mobile-bar">
			<button type="button" data-slot="button" class="ts-button ts-button--soft ts-button--sm">
				<span class="ic">${icons.menu}</span>
				<span>${c.templatesMenu}</span>
			</button>
			<span class="doc-mobile-bar__group">${c.crumbGroup}</span>
		</div>

		<nav class="doc-crumb" aria-label="${ar ? "مسار التنقل" : "Breadcrumb"}">
			<a href="#">${c.crumbRoot}</a>
			<span class="ic flip-rtl">${icons.chevronEnd}</span>
			<a href="#">${c.crumbGroup}</a>
			<span class="ic flip-rtl">${icons.chevronEnd}</span>
			<span aria-current="page">${c.title}</span>
		</nav>

		<header class="doc-head">
			<div class="doc-head__title-row">
				<h1>${c.title}</h1>
				<span class="idx-card__pill">${c.badge}</span>
			</div>
			<p class="doc-head__lead">${c.summary}</p>
			<div class="doc-actions">
				<button type="button" data-slot="button" class="ts-button ts-button--solid ts-button--sm ts-button--pill">
					<span class="ic">${icons.copy}</span>
					<span>${c.copySource}</span>
				</button>
				<button type="button" data-slot="button" class="ts-button ts-button--soft ts-button--sm ts-button--pill">
					<span class="ic">${icons.code}</span>
					<span>${c.copyStyles}</span>
				</button>
				<button type="button" data-slot="button" class="ts-button ts-button--outline ts-button--sm ts-button--pill">
					<span class="ic flip-rtl">${icons.doc}</span>
					<span>${c.copyPage}</span>
				</button>
				<a href="#" data-slot="button" class="ts-button ts-button--ghost ts-button--sm ts-button--pill">
					<span>${c.github}</span>
				</a>
			</div>
		</header>

		<section class="stage-box" aria-label="${c.tabs.preview}">
			<div class="stage-bar">
				<div data-slot="segmented-control" class="ts-segmented-control stage-tabs" role="tablist">
					<button type="button" role="tab" aria-selected="true" data-slot="segmented-control-item" class="ts-segmented-control__item is-active" data-checked="">${c.tabs.preview}</button>
					<button type="button" role="tab" aria-selected="false" data-slot="segmented-control-item" class="ts-segmented-control__item">${c.tabs.code}</button>
					<button type="button" role="tab" aria-selected="false" data-slot="segmented-control-item" class="ts-segmented-control__item">${c.tabs.components}</button>
				</div>
				<div class="stage-controls">
					<div data-slot="segmented-control" class="ts-segmented-control stage-seg" aria-label="${ar ? "لغة المعاينة" : "Preview language"}">
						<button type="button" data-slot="segmented-control-item" class="ts-segmented-control__item${!ar ? " is-active" : ""}" ${!ar ? 'data-checked=""' : ""} lang="en">English</button>
						<button type="button" data-slot="segmented-control-item" class="ts-segmented-control__item${ar ? " is-active" : ""}" ${ar ? 'data-checked=""' : ""} lang="ar">العربية</button>
					</div>
					<div data-slot="segmented-control" class="ts-segmented-control stage-seg" aria-label="${ar ? "مظهر المعاينة" : "Preview theme"}">
						<button type="button" data-slot="segmented-control-item" class="ts-segmented-control__item${theme === "light" ? " is-active" : ""}" ${theme === "light" ? 'data-checked=""' : ""} aria-label="${ar ? "فاتح" : "Light"}">${icons.sun}</button>
						<button type="button" data-slot="segmented-control-item" class="ts-segmented-control__item${theme === "dark" ? " is-active" : ""}" ${theme === "dark" ? 'data-checked=""' : ""} aria-label="${ar ? "داكن" : "Dark"}">${icons.moon}</button>
					</div>
					<div data-slot="segmented-control" class="ts-segmented-control stage-seg" aria-label="${ar ? "عرض المعاينة" : "Preview width"}">
						<button type="button" data-slot="segmented-control-item" class="ts-segmented-control__item is-active" data-checked="">${icons.desktop}<span>${c.widthFit}</span></button>
						<button type="button" data-slot="segmented-control-item" class="ts-segmented-control__item">${icons.phone}<span>${c.widthPhone}</span></button>
					</div>
				</div>
			</div>
			<div class="stage-canvas stage-canvas--template">
				${teamBoardLivePreview(locale)}
			</div>
		</section>

		<section class="doc-sec" id="when-to-use">
			<h2>${c.whenTitle}</h2>
			<p class="doc-sec__lead">${c.whenLead}</p>
			<div class="when-grid">
				<article class="when-card">
					<h3>${c.useTitle}</h3>
					<ul>
						${c.useItems.map((item) => `<li><span class="ic when-ok">${icons.check}</span><span>${item}</span></li>`).join("")}
					</ul>
				</article>
				<article class="when-card">
					<h3>${c.notTitle}</h3>
					<ul>
						${c.notItems.map((item) => `<li><span class="ic when-no">${icons.x}</span><span>${item}</span></li>`).join("")}
					</ul>
				</article>
			</div>
		</section>

		<section class="doc-sec" id="components-used">
			<h2>${c.compTitle}</h2>
			<p class="doc-sec__lead">${c.compLead}</p>
			<div class="doc-table-wrap">
				<table class="doc-table">
					<thead>
						<tr>${c.compCols.map((col) => `<th scope="col">${col}</th>`).join("")}</tr>
					</thead>
					<tbody>
						${c.compRows
							.map(
								([name, role]) =>
									`<tr><td><a class="doc-comp-link" href="#" dir="ltr">${name}</a></td><td>${role}</td></tr>`,
							)
							.join("")}
					</tbody>
				</table>
			</div>
		</section>

		<section class="doc-sec" id="code">
			<h2>${c.codeTitle}</h2>
			<p class="doc-sec__lead">${c.codeLead}</p>
			<div class="code-card">
				<div class="code-card__bar">
					<div class="code-card__files" dir="ltr">
						<span class="code-file is-active">TeamBoard.tsx</span>
						<span class="code-file">team-board.css</span>
						<span class="code-file">tenchefs.ts</span>
					</div>
					<button type="button" class="cmd-bar__copy" aria-label="${c.copyBtn}">${icons.copy}</button>
				</div>
				<div class="code-card__body" dir="ltr">
					<pre><code>${CODE_SNIPPET}</code></pre>
				</div>
			</div>
		</section>

		<section class="doc-sec" id="layout">
			<h2>${c.layoutTitle}</h2>
			<p class="doc-sec__lead">${c.layoutLead}</p>
			<div class="doc-table-wrap">
				<table class="doc-table">
					<thead>
						<tr>${c.layoutCols.map((col) => `<th scope="col">${col}</th>`).join("")}</tr>
					</thead>
					<tbody>
						${c.layoutRows
							.map(([bp, desc]) => `<tr><td><strong>${bp}</strong></td><td>${desc}</td></tr>`)
							.join("")}
					</tbody>
				</table>
			</div>
		</section>

		<section class="doc-sec" id="motion">
			<h2>${c.motionTitle}</h2>
			<p class="doc-sec__lead">${c.motionLead}</p>
			<div class="doc-table-wrap">
				<table class="doc-table">
					<thead>
						<tr>
							<th scope="col">${ar ? "الوصفة (D36)" : "Recipe (D36)"}</th>
							<th scope="col">${ar ? "الرمز" : "Token"}</th>
							<th scope="col">${ar ? "السلوك" : "Behavior"}</th>
						</tr>
					</thead>
					<tbody>
						${c.motionRows
							.map(
								([recipe, tok, desc]) =>
									`<tr><td><strong>${recipe}</strong></td><td><code class="doc-type" dir="ltr">${tok}</code></td><td>${desc}</td></tr>`,
							)
							.join("")}
					</tbody>
				</table>
			</div>
			<p class="doc-motion-note">${c.motionNote}</p>
		</section>
	</main>
	${rightSidebar(locale)}
</div>
${siteFooter({ locale })}`;
}

const css = `${sharedSiteCss()}
.doc-shell {
	display: grid;
	grid-template-columns: 15.5rem minmax(0, 1fr) 13.5rem;
	gap: var(--ts-space-8);
	align-items: start;
	padding-block: var(--ts-space-6) var(--ts-space-12);
}

/* Left catalog sidebar (matches component-page.mjs) */
.doc-left {
	position: sticky;
	inset-block-start: calc(3.75rem + var(--ts-space-6));
	display: grid;
	gap: var(--ts-space-3);
	padding-inline-end: var(--ts-space-5);
	border-inline-end: 1px solid var(--ts-border-subtle);
}
.doc-left__all {
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding: var(--ts-space-1-5) var(--ts-space-2-5);
	border-radius: var(--ts-radius-md);
	color: var(--ts-text-emphasis);
	font-size: var(--ts-text-xs-font-size);
	font-weight: 600;
	text-decoration: none;
}
.doc-left__all:hover { background: var(--ts-ghost-hover); }
.doc-count {
	display: inline-flex;
	align-items: center;
	justify-content: center;
	min-inline-size: 1.5rem;
	padding-inline: var(--ts-space-1-5);
	border-radius: var(--ts-radius-full);
	background: var(--ts-surface-secondary);
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-2xs-font-size);
	font-weight: 500;
	font-variant-numeric: tabular-nums;
}
.doc-groups { display: grid; gap: var(--ts-space-0-5); }
.doc-group__head {
	all: unset;
	box-sizing: border-box;
	display: flex;
	align-items: center;
	gap: var(--ts-space-2);
	inline-size: 100%;
	padding: var(--ts-space-1-5) var(--ts-space-2-5);
	border-radius: var(--ts-radius-md);
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-sm-font-size);
	font-weight: 500;
	cursor: pointer;
}
.doc-group__head:hover { background: var(--ts-ghost-hover); color: var(--ts-text-emphasis); }
.doc-group.is-open .doc-group__head { color: var(--ts-text-emphasis); font-weight: 600; }
.doc-group__name { flex: 1; min-inline-size: 0; }
.doc-group__chev { color: var(--ts-text-tertiary); }
.doc-group__list {
	display: grid;
	gap: var(--ts-space-0-5);
	margin: var(--ts-space-1) 0 var(--ts-space-2);
	padding: 0;
	padding-inline-start: var(--ts-space-3);
	border-inline-start: 1px solid var(--ts-border-subtle);
	margin-inline-start: var(--ts-space-3);
	list-style: none;
}
.doc-group__list a {
	display: block;
	padding: var(--ts-space-1-5) var(--ts-space-2-5);
	border-radius: var(--ts-radius-md);
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-sm-font-size);
	text-decoration: none;
}
.doc-group__list a:hover { background: var(--ts-ghost-hover); color: var(--ts-text-emphasis); }
.doc-group__list a[aria-current="page"] {
	background: var(--ts-primary-soft);
	color: var(--ts-text-emphasis);
	font-weight: 600;
}

/* Middle content */
.doc-main { min-inline-size: 0; display: grid; gap: var(--ts-space-8); }
.doc-mobile-bar { display: none; }
.doc-crumb {
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	gap: var(--ts-space-1-5);
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-xs-font-size);
}
.doc-crumb a { color: inherit; text-decoration: none; }
.doc-crumb a:hover { color: var(--ts-text-emphasis); text-decoration: underline; }
.doc-crumb [aria-current="page"] { color: var(--ts-text-emphasis); font-weight: 500; }
.doc-head { display: grid; gap: var(--ts-space-3); margin-block-start: calc(-1 * var(--ts-space-5)); min-inline-size: 0; }
.doc-head > * { min-inline-size: 0; }
.doc-head__title-row { display: flex; flex-wrap: wrap; align-items: center; gap: var(--ts-space-3); }
.doc-head h1 {
	margin: 0;
	color: var(--ts-text-emphasis);
	font-size: var(--ts-heading-2xl-font-size);
	line-height: var(--ts-heading-2xl-line-height);
	font-weight: var(--ts-heading-2xl-font-weight);
	letter-spacing: var(--ts-heading-2xl-letter-spacing);
}
.doc-head__lead {
	margin: 0;
	max-inline-size: 62ch;
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-md-font-size);
	line-height: var(--ts-text-md-line-height);
}
.doc-actions { display: flex; flex-wrap: wrap; align-items: center; gap: var(--ts-space-2); margin-block-start: var(--ts-space-1); }

/* Preview stage */
.stage-box {
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-2xl);
	background: var(--ts-surface);
	overflow: hidden;
	box-shadow: var(--ts-shadow-100);
}
.stage-bar {
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	justify-content: space-between;
	gap: var(--ts-space-3);
	padding: var(--ts-space-3) var(--ts-space-4);
	border-block-end: 1px solid var(--ts-border-subtle);
}
.stage-tabs .ts-segmented-control__item {
	min-block-size: var(--ts-control-sm);
	font-size: var(--ts-text-xs-font-size);
	font-weight: 500;
}
.stage-controls { display: flex; flex-wrap: wrap; align-items: center; gap: var(--ts-space-2); }
.stage-seg .ts-segmented-control__item {
	min-block-size: var(--ts-control-xs);
	min-inline-size: var(--ts-control-xs);
	padding-inline: var(--ts-space-2);
	font-size: var(--ts-text-xs-font-size);
	gap: var(--ts-space-1);
}
.stage-seg svg { inline-size: var(--ts-icon-xs); block-size: var(--ts-icon-xs); }
.stage-canvas--template {
	padding: var(--ts-space-4);
	background: var(--ts-surface-secondary);
}

/* Live TeamBoard specimen inside the preview frame */
.pv-shell {
	display: grid;
	grid-template-columns: 9.5rem minmax(0, 1fr);
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-xl);
	background: var(--ts-canvas);
	overflow: hidden;
	font-size: var(--ts-text-xs-font-size);
}
.pv-sidebar {
	display: flex;
	flex-direction: column;
	gap: var(--ts-space-3);
	padding: var(--ts-space-3);
}
.pv-brand { display: flex; align-items: center; gap: var(--ts-space-2); }
.pv-brand__mark {
	display: inline-grid;
	place-items: center;
	inline-size: var(--ts-space-6);
	block-size: var(--ts-space-6);
	border-radius: var(--ts-radius-md);
	background: var(--ts-primary-solid);
	color: var(--ts-text-inverse);
	font-weight: 600;
	font-size: var(--ts-text-xs-font-size);
	flex: none;
}
.pv-brand__name { color: var(--ts-text-emphasis); font-weight: 600; font-size: var(--ts-text-xs-font-size); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.pv-nav { display: grid; gap: var(--ts-space-0-5); }
.pv-nav__item {
	padding: var(--ts-space-1-5) var(--ts-space-2);
	border-radius: var(--ts-radius-md);
	color: var(--ts-text-secondary);
}
.pv-nav__item.is-active { background: var(--ts-alpha-08); color: var(--ts-text-emphasis); font-weight: 600; }
.pv-squad { margin-block-start: auto; display: grid; gap: var(--ts-space-1-5); padding-block-start: var(--ts-space-2); border-block-start: 1px solid var(--ts-border-subtle); }
.pv-squad__row { display: flex; align-items: center; gap: var(--ts-space-1-5); color: var(--ts-text-secondary); }
.pv-squad__row span { flex: 1; min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.pv-squad__row i.is-on { inline-size: var(--ts-space-1-5); block-size: var(--ts-space-1-5); border-radius: var(--ts-radius-full); background: var(--ts-success-solid); flex: none; }

.pv-panel {
	display: grid;
	gap: var(--ts-space-3);
	padding: var(--ts-space-4);
	background: var(--ts-panel);
	border-inline-start: 1px solid var(--ts-border-subtle);
	min-inline-size: 0;
}
.pv-header {
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	justify-content: space-between;
	gap: var(--ts-space-2);
}
.pv-header__title { display: grid; gap: var(--ts-space-0-5); }
.pv-header__title h3 { margin: 0; color: var(--ts-text-emphasis); font-size: var(--ts-text-md-font-size); font-weight: 600; }
.pv-header__title p { margin: 0; color: var(--ts-text-secondary); font-size: var(--ts-text-2xs-font-size); }
.pv-header__meta { display: flex; flex-wrap: wrap; align-items: center; gap: var(--ts-space-2); }
.pv-avatars { display: flex; align-items: center; }
.pv-av {
	display: inline-grid;
	place-items: center;
	inline-size: var(--ts-space-6);
	block-size: var(--ts-space-6);
	border-radius: var(--ts-radius-full);
	background: var(--ts-surface-secondary);
	border: 1px solid var(--ts-border);
	color: var(--ts-text-emphasis);
	font-size: var(--ts-text-2xs-font-size);
	font-weight: 600;
	flex: none;
}
.pv-avatars .pv-av + .pv-av { margin-inline-start: calc(-1 * var(--ts-space-1-5)); }
.pv-av.is-mate { background: var(--ts-surface); overflow: hidden; }

.pv-workspace {
	display: grid;
	grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr);
	gap: var(--ts-space-3);
	align-items: start;
}
.pv-thread {
	display: grid;
	gap: var(--ts-space-3);
	padding: var(--ts-space-3);
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-xl);
	background: var(--ts-surface);
}
.pv-msg { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: var(--ts-space-2); align-items: start; }
.pv-msg__body { display: grid; gap: var(--ts-space-1); min-inline-size: 0; }
.pv-msg__head { display: flex; flex-wrap: wrap; align-items: baseline; gap: var(--ts-space-1-5); }
.pv-msg__head strong { color: var(--ts-text-emphasis); font-size: var(--ts-text-xs-font-size); font-weight: 600; }
.pv-msg__head span { color: var(--ts-text-tertiary); font-size: var(--ts-text-2xs-font-size); }
.pv-via { padding: 0 var(--ts-space-1-5); border-radius: var(--ts-radius-full); background: var(--ts-surface-secondary); color: var(--ts-text-secondary); }
.pv-msg__body p { margin: 0; color: var(--ts-text); font-size: var(--ts-text-xs-font-size); line-height: var(--ts-text-xs-line-height); }
.pv-mention { color: var(--ts-link); font-weight: 500; }
.pv-run {
	display: grid;
	gap: var(--ts-space-2);
	margin-block-start: var(--ts-space-1);
	padding: var(--ts-space-2-5);
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-lg);
	background: var(--ts-surface-secondary);
}
.pv-run__head { display: flex; align-items: center; justify-content: space-between; gap: var(--ts-space-2); }
.pv-run__head strong { color: var(--ts-text-emphasis); font-size: var(--ts-text-xs-font-size); }
.pv-run__bar { block-size: var(--ts-space-1-5); border-radius: var(--ts-radius-full); background: var(--ts-alpha-08); overflow: hidden; }
.pv-run__bar i { display: block; block-size: 100%; border-radius: inherit; background: var(--ts-info-solid); }
.pv-run__steps { display: grid; gap: var(--ts-space-1); margin: 0; padding: 0; list-style: none; }
.pv-run__steps li { display: flex; align-items: center; gap: var(--ts-space-1-5); color: var(--ts-text-secondary); font-size: var(--ts-text-2xs-font-size); }
.pv-run__steps li.is-done .ic { color: var(--ts-success-text); }
.pv-run__steps li.is-active { color: var(--ts-text-emphasis); font-weight: 500; }
.pv-dot { inline-size: var(--ts-space-2); block-size: var(--ts-space-2); border-radius: var(--ts-radius-full); background: var(--ts-info-solid); flex: none; margin-inline: var(--ts-space-0-5); }
.pv-run__foot { display: flex; justify-content: space-between; color: var(--ts-text-tertiary); font-size: var(--ts-text-2xs-font-size); font-variant-numeric: tabular-nums; }
.pv-composer {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: var(--ts-space-2);
	padding: var(--ts-space-2) var(--ts-space-3);
	border: 1px solid var(--ts-border);
	border-radius: var(--ts-radius-full);
	background: var(--ts-surface);
	color: var(--ts-text-tertiary);
	font-size: var(--ts-text-2xs-font-size);
}
.pv-composer__send {
	display: inline-grid;
	place-items: center;
	inline-size: var(--ts-space-6);
	block-size: var(--ts-space-6);
	border-radius: var(--ts-radius-full);
	background: var(--ts-primary-solid);
	color: var(--ts-text-inverse);
	flex: none;
}
.pv-composer__send svg { inline-size: var(--ts-icon-xs); block-size: var(--ts-icon-xs); }
[dir="rtl"] .pv-composer__send svg { transform: scaleX(-1); }

.pv-pane { display: grid; gap: var(--ts-space-3); min-inline-size: 0; }
.pv-card {
	display: grid;
	gap: var(--ts-space-2-5);
	padding: var(--ts-space-3);
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-xl);
	background: var(--ts-surface);
}
.pv-card__head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--ts-space-1-5); }
.pv-card__head strong { color: var(--ts-text-emphasis); font-size: var(--ts-text-xs-font-size); font-weight: 600; }
.pv-wf { position: relative; display: grid; gap: var(--ts-space-2); }
.pv-wf__playhead {
	position: absolute;
	inset-block: 0;
	inset-inline-start: 78%;
	inline-size: 1.5px;
	background: var(--ts-info-solid);
	opacity: 0.7;
}
.pv-wf__row { display: grid; grid-template-columns: 4.5rem minmax(0, 1fr); align-items: center; gap: var(--ts-space-2); }
.pv-wf__who { display: flex; align-items: center; gap: var(--ts-space-1); color: var(--ts-text-secondary); font-size: var(--ts-text-2xs-font-size); min-inline-size: 0; }
.pv-wf__who span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.pv-wf__track { position: relative; block-size: var(--ts-space-3); border-radius: var(--ts-radius-xs); background: var(--ts-surface-secondary); }
.pv-wf__track i { position: absolute; inset-block: 2px; border-radius: var(--ts-radius-2xs); }
.pv-wf__track i.is-done { background: var(--ts-primary-solid); opacity: 0.78; }
.pv-wf__track i.is-run { background: var(--ts-info-surface); border: 1px dashed var(--ts-info-solid); }
.pv-wf__track i.is-wait { background: var(--ts-border-strong); }
.pv-tl { display: grid; gap: var(--ts-space-2); margin: 0; padding: 0; list-style: none; }
.pv-tl li { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: center; gap: var(--ts-space-2); font-size: var(--ts-text-2xs-font-size); color: var(--ts-text-secondary); }
.pv-tl li i { inline-size: var(--ts-space-2); block-size: var(--ts-space-2); border-radius: var(--ts-radius-full); }
.pv-tl li i.is-ok { background: var(--ts-success-solid); }
.pv-tl li i.is-info { background: var(--ts-info-solid); }
.pv-tl li b { color: var(--ts-text-tertiary); font-weight: 500; font-variant-numeric: tabular-nums; }

/* Standard documentation sections (matches component-page.mjs) */
.doc-sec { display: grid; gap: var(--ts-space-3); scroll-margin-block-start: var(--ts-space-16); }
.doc-sec h2 {
	margin: 0;
	color: var(--ts-text-emphasis);
	font-size: var(--ts-heading-lg-font-size);
	line-height: var(--ts-heading-lg-line-height);
	font-weight: var(--ts-heading-lg-font-weight);
	letter-spacing: var(--ts-heading-lg-letter-spacing);
}
.doc-sec__lead { margin: 0; color: var(--ts-text-secondary); font-size: var(--ts-text-sm-font-size); }

.when-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--ts-space-4); }
.when-card {
	display: grid;
	align-content: start;
	gap: var(--ts-space-3);
	padding: var(--ts-space-5);
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-xl);
	background: var(--ts-surface);
}
.when-card h3 { margin: 0; color: var(--ts-text-emphasis); font-size: var(--ts-text-sm-font-size); font-weight: 600; }
.when-card ul { display: grid; gap: var(--ts-space-2-5); margin: 0; padding: 0; list-style: none; }
.when-card li {
	display: grid;
	grid-template-columns: auto minmax(0, 1fr);
	gap: var(--ts-space-2);
	align-items: start;
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-sm-font-size);
	line-height: var(--ts-text-sm-line-height);
}
.when-card li strong { color: var(--ts-text-emphasis); font-weight: 600; }
.when-ok { color: var(--ts-success-text); margin-block-start: var(--ts-space-0-5); }
.when-no { color: var(--ts-text-tertiary); margin-block-start: var(--ts-space-0-5); }

.doc-table-wrap {
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-xl);
	background: var(--ts-surface);
	overflow-x: auto;
}
.doc-table { inline-size: 100%; border-collapse: collapse; font-size: var(--ts-text-sm-font-size); }
.doc-table th, .doc-table td {
	padding: var(--ts-space-3) var(--ts-space-4);
	border-block-end: 1px solid var(--ts-border-subtle);
	text-align: start;
	vertical-align: top;
}
.doc-table thead th {
	background: var(--ts-surface-secondary);
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-xs-font-size);
	font-weight: 600;
}
.doc-table tbody tr:last-child td { border-block-end: 0; }
.doc-comp-link {
	color: var(--ts-link);
	font-family: var(--ts-font-mono);
	font-size: var(--ts-code-font-size);
	font-weight: 500;
	text-decoration: none;
	white-space: nowrap;
}
.doc-comp-link:hover { text-decoration: underline; }
.doc-type {
	font-family: var(--ts-font-mono);
	font-size: var(--ts-text-xs-font-size);
	color: var(--ts-text-secondary);
	overflow-wrap: anywhere;
}
.doc-motion-note { margin: 0; color: var(--ts-text-secondary); font-size: var(--ts-text-xs-font-size); }

/* Code block with file tabs and copy button */
.code-card {
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-xl);
	background: var(--ts-surface);
	overflow: hidden;
}
.code-card__bar {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: var(--ts-space-2);
	padding: var(--ts-space-2) var(--ts-space-3);
	border-block-end: 1px solid var(--ts-border-subtle);
	background: var(--ts-surface-secondary);
}
.code-card__files { display: flex; flex-wrap: wrap; gap: var(--ts-space-1); }
.code-file {
	padding: var(--ts-space-1) var(--ts-space-2-5);
	border-radius: var(--ts-radius-md);
	color: var(--ts-text-secondary);
	font-family: var(--ts-font-mono);
	font-size: var(--ts-text-xs-font-size);
}
.code-file.is-active {
	background: var(--ts-surface);
	color: var(--ts-text-emphasis);
	font-weight: 600;
	box-shadow: var(--ts-shadow-100);
}
.code-card__body { padding: var(--ts-space-4); overflow-x: auto; }
.code-card__body pre {
	margin: 0;
	font-family: var(--ts-font-mono);
	font-size: var(--ts-code-font-size);
	line-height: var(--ts-code-line-height);
	color: var(--ts-text);
}

/* Right sidebar (matches component-page.mjs) */
.doc-right {
	position: sticky;
	inset-block-start: calc(3.75rem + var(--ts-space-6));
	display: grid;
	gap: var(--ts-space-5);
}
.doc-toc { display: grid; gap: var(--ts-space-2-5); }
.doc-toc__head {
	display: flex;
	align-items: center;
	gap: var(--ts-space-2);
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-xs-font-size);
	font-weight: 600;
}
.doc-toc nav { display: grid; border-inline-start: 1px solid var(--ts-border-subtle); }
.doc-toc nav a {
	padding: var(--ts-space-1-5) var(--ts-space-3);
	margin-inline-start: -1px;
	border-inline-start: 2px solid transparent;
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-xs-font-size);
	text-decoration: none;
}
.doc-toc nav a:hover { color: var(--ts-text-emphasis); }
.doc-toc nav a[aria-current="location"] {
	border-inline-start-color: var(--ts-text-emphasis);
	color: var(--ts-text-emphasis);
	font-weight: 600;
}
.doc-agent-card {
	display: grid;
	gap: var(--ts-space-2-5);
	padding: var(--ts-space-4);
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-xl);
	background: var(--ts-surface);
}
.doc-agent-card h3 { margin: 0; color: var(--ts-text-emphasis); font-size: var(--ts-text-sm-font-size); font-weight: 600; }
.doc-agent-card p { margin: 0; color: var(--ts-text-secondary); font-size: var(--ts-text-xs-font-size); line-height: var(--ts-text-xs-line-height); }
.doc-agent-card__btn { inline-size: 100%; }

@media (max-width: 72.5rem) {
	.doc-shell { grid-template-columns: 14.5rem minmax(0, 1fr); }
	.doc-right { display: none; }
}
@media (max-width: 56.25rem) {
	.doc-shell { grid-template-columns: minmax(0, 1fr); gap: var(--ts-space-5); padding-block-start: var(--ts-space-4); }
	.doc-left { display: none; }
	.doc-mobile-bar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--ts-space-2);
		padding-block-end: var(--ts-space-3);
		border-block-end: 1px solid var(--ts-border-subtle);
	}
	.doc-mobile-bar__group { color: var(--ts-text-secondary); font-size: var(--ts-text-xs-font-size); font-weight: 500; }
	.doc-head { margin-block-start: 0; }
	.when-grid { grid-template-columns: minmax(0, 1fr); }
	.pv-shell { grid-template-columns: minmax(0, 1fr); }
	.pv-sidebar { display: none; }
	.pv-panel { border-inline-start: 0; }
	.pv-workspace { grid-template-columns: minmax(0, 1fr); }
}
@media (max-width: 30rem) {
	.doc-head h1 { font-size: var(--ts-heading-xl-font-size); line-height: var(--ts-heading-xl-line-height); }
	.stage-bar { padding: var(--ts-space-2-5); gap: var(--ts-space-2); }
	.doc-table th, .doc-table td { padding: var(--ts-space-2-5) var(--ts-space-3); font-size: var(--ts-text-xs-font-size); }
}
`;

const out = (name) => new URL(name, import.meta.url);
for (const [locale, theme] of [
	["en", "light"],
	["en", "dark"],
	["ar", "light"],
]) {
	writeFileSync(
		out(`templates-page-${locale}-${theme}.html`),
		page({
			title: `Team board — Template page comp (${locale}, ${theme})`,
			locale,
			theme,
			css,
			body: body(locale, theme),
		}),
	);
}
