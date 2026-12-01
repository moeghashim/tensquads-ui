// Component page redesign comp — ApprovalCard example (v0.5-site 001, D40).
// Run: node apps/preview/.impeccable/mocks/site/component-page.mjs
// Writes component-page-{en-light,en-dark,ar-light}.html.
import { writeFileSync } from "node:fs";
import {
	approvalCardMarkup,
	CATALOG_GROUPS,
	fmt,
	icons,
	INSTALL_CMD,
	page,
	sharedSiteCss,
	siteFooter,
	siteHeader,
	TOTAL_COMPONENTS,
} from "./parts.mjs";

const copy = {
	en: {
		allComponents: "All components",
		searchPh: "Search components",
		componentsMenu: "Components",
		crumbRoot: "Components",
		crumbGroup: "Chat and agents",
		summary:
			"Ask a person to approve or decline an agent action before it runs, with amount, rule limit, and a locked decision state.",
		copyPrompt: "Copy prompt",
		copyCode: "Copy code",
		copyPage: "Copy page",
		tabs: { preview: "Preview", code: "Code", openui: "OpenUI" },
		widthFit: "Fit",
		widthPhone: "390px",
		onPage: "On this page",
		toc: [
			{ id: "overview", label: "Overview", active: true },
			{ id: "when-to-use", label: "When to use" },
			{ id: "props", label: "Props" },
			{ id: "a11y", label: "Keyboard and accessibility" },
			{ id: "motion", label: "Motion" },
			{ id: "prompt", label: "Agent prompt" },
		],
		askTitle: "Ask your agent",
		askLead: "Paste the prompt into your coding agent to install ApprovalCard and wire onDecision.",
		whenTitle: "When to use",
		whenLead: "What ApprovalCard is built for, and when another library component fits better.",
		useTitle: "Use it when",
		useItems: [
			"An agent needs a person's decision before issuing a refund, sending funds, or changing store rules.",
			"The reviewer needs the action, amount, rule limit, and task ID in one card before approving or declining.",
		],
		notTitle: "When not to use",
		notItems: [
			"For agent status updates that need no decision, use <strong>OwnerMessageView</strong> instead.",
			"For confirming a user-initiated destructive action outside an agent flow, use <strong>Dialog</strong> instead.",
		],
		propsTitle: "Props",
		propsLead: "Imported from @tensquads/ui/react. Pass a platform approval_request as request.",
		propsCols: ["Prop", "Type", "Description"],
		propsRows: [
			["request", "PlatformApprovalRequest", "Action, content, contentHash, amount, optional rule and limit, bot, and taskId."],
			["locale", '"en" | "ar"', 'Formats amounts with tabular figures and sets default button and status labels (default "en").'],
			["actionLabels", "Record&lt;string, string&gt;", "Maps platform action IDs (such as refund) to localized card headings."],
			["ruleLabels", "Record&lt;string, string&gt;", 'Maps rule IDs to human-readable limit labels; replaces "Limit" when matched.'],
			["squadmates", "Record&lt;string, AgentSlug&gt;", "Maps request.bot to a squadmate character using OwnerMessageView mapping rules."],
			["decision", '"approve" | "reject"', "Restores a locked decision state from saved host state."],
			["disabled", "boolean", "Disables both controls (for example while streaming or awaiting host state)."],
			["onDecision", "(cmd) =&gt; void | boolean | Promise", "Receives an ApprovalDecision command body; returning false vetoes locking the card."],
		],
		a11yTitle: "Keyboard and accessibility",
		a11yLead: "Native button semantics, tabular numbers, and bidirectional isolation built in.",
		a11yCols: ["Key", "Behavior"],
		a11yKeys: [
			["Tab", "Moves focus between Approve and Decline controls."],
			["Enter / Space", "Activates the focused decision button and disables both while pending."],
		],
		a11yNotes: [
			"Approve and Decline render as native <code>&lt;button&gt;</code> elements inside a labelled card region.",
			"<code>taskId</code> is wrapped in <code>&lt;bdi&gt;</code> so IDs stay readable in RTL layouts.",
			"Once decided, both buttons lock with <code>disabled</code> and the outcome row confirms the decision.",
		],
		motionTitle: "Motion",
		motionLead: "Uses the D36 motion recipes with token-only durations and easing.",
		motionRows: [
			["Press", "--ts-duration-press (100ms)", "Approve and Decline buttons scale to 0.97 on press to confirm input."],
			["Enter and exit", "--ts-duration-enter (240ms)", "Card enters with --ts-ease-enter when streamed inside a ChatReply."],
			["Content resolve", "--ts-duration-basic (150ms)", "Locked outcome fades in once onDecision resolves."],
		],
		motionNote: "Under prefers-reduced-motion: reduce, movement is replaced with a simple opacity fade.",
		promptTitle: "Agent prompt",
		promptLead: "Copy this prompt for your coding agent to add ApprovalCard in React or OpenUI.",
		copyBtn: "Copy",
	},
	ar: {
		allComponents: "كل المكوّنات",
		searchPh: "ابحث في المكوّنات",
		componentsMenu: "المكوّنات",
		crumbRoot: "المكوّنات",
		crumbGroup: "المحادثة والوكلاء",
		summary:
			"اطلب من شخص اعتماد إجراء الوكيل أو رفضه قبل تنفيذه، مع المبلغ وحد القاعدة وحالة القرار المقفلة.",
		copyPrompt: "نسخ التوجيه",
		copyCode: "نسخ الشيفرة",
		copyPage: "نسخ الصفحة",
		tabs: { preview: "معاينة", code: "الشيفرة", openui: "OpenUI" },
		widthFit: "ملاءمة",
		widthPhone: "٣٩٠ بكسل",
		onPage: "في هذه الصفحة",
		toc: [
			{ id: "overview", label: "نظرة عامة", active: true },
			{ id: "when-to-use", label: "متى تستخدمه" },
			{ id: "props", label: "الخصائص" },
			{ id: "a11y", label: "لوحة المفاتيح وإمكانية الوصول" },
			{ id: "motion", label: "الحركة" },
			{ id: "prompt", label: "توجيه الوكيل" },
		],
		askTitle: "اطلب من وكيلك",
		askLead: "الصق التوجيه في وكيل البرمجة لتثبيت ApprovalCard وربط onDecision.",
		whenTitle: "متى تستخدمه",
		whenLead: "الحالات التي صُمّم لها ApprovalCard، ومتى يناسب مكوّن آخر من المكتبة.",
		useTitle: "استخدمه عندما",
		useItems: [
			"يحتاج الوكيل إلى قرار شخص قبل تنفيذ استرداد أو تحويل مالي أو تعديل قواعد المتجر.",
			"يحتاج المراجع إلى رؤية الإجراء والمبلغ وحد القاعدة ومعرّف المهمة في بطاقة واحدة قبل القرار.",
		],
		notTitle: "متى لا تستخدمه",
		notItems: [
			"لتحديثات حالة الوكيل التي لا تتطلب قرارًا، استخدم <strong>OwnerMessageView</strong> بدلًا منه.",
			"لتأكيد إجراء حذف يبدأه المستخدم خارج تدفّق الوكيل، استخدم <strong>Dialog</strong> بدلًا منه.",
		],
		propsTitle: "الخصائص",
		propsLead: "يُستورد من @tensquads/ui/react. مرّر رسالة approval_request في الخاصية request.",
		propsCols: ["الخاصية", "النوع", "الوصف"],
		propsRows: [
			["request", "PlatformApprovalRequest", "الإجراء والمحتوى وبصمة المحتوى والمبلغ والقاعدة والحد ومعرّف المهمة."],
			["locale", '"en" | "ar"', 'ينسّق المبالغ بأرقام مجدولة ويضبط التسميات الافتراضية (الافتراضي "en").'],
			["actionLabels", "Record&lt;string, string&gt;", "يحوّل معرّفات الإجراءات (مثل refund) إلى عناوين مترجمة للبطاقة."],
			["ruleLabels", "Record&lt;string, string&gt;", 'يربط معرّفات القواعد بتسميات واضحة تحل محل كلمة "الحد".'],
			["squadmates", "Record&lt;string, AgentSlug&gt;", "يربط request.bot بشخصية من الفريق وفق قواعد OwnerMessageView."],
			["decision", '"approve" | "reject"', "يستعيد حالة القرار المقفلة عند تحميل حالة محفوظة."],
			["disabled", "boolean", "يعطّل زرّي الموافقة والرفض أثناء البث أو الانتظار."],
			["onDecision", "(cmd) =&gt; void | boolean | Promise", "يستقبل أمر ApprovalDecision؛ إرجاع false يمنع قفل البطاقة."],
		],
		a11yTitle: "لوحة المفاتيح وإمكانية الوصول",
		a11yLead: "أزرار أصلية وأرقام مجدولة وعزل اتجاه المعرّفات مدمج في المكوّن.",
		a11yCols: ["المفتاح", "السلوك"],
		a11yKeys: [
			["Tab", "يتنقل بالتركيز بين زر الموافقة وزر الرفض."],
			["Enter / Space", "ينفّذ الزر المركّز ويعطّل الزرين أثناء انتظار الرد."],
		],
		a11yNotes: [
			"يُعرض زرا الموافقة والرفض كعناصر <code>&lt;button&gt;</code> أصلية داخل بطاقة معنونة.",
			"يُحاط <code>taskId</code> بعنصر <code>&lt;bdi&gt;</code> لتبقى المعرّفات مقروءة في واجهة RTL.",
			"بعد اتخاذ القرار يُقفل الزران وتظهر نتيجة القرار بوضوح في أسفل البطاقة.",
		],
		motionTitle: "الحركة",
		motionLead: "يتبع وصفات الحركة D36 بمدد ومنحنيات مبنية على رموز التصميم فقط.",
		motionRows: [
			["الضغط (Press)", "--ts-duration-press (١٠٠ مللي ثانية)", "يتقلّص زرا الموافقة والرفض إلى ٠٫٩٧ عند الضغط لتأكيد التفاعل."],
			["الدخول والخروج", "--ts-duration-enter (٢٤٠ مللي ثانية)", "تظهر البطاقة بمنحنى --ts-ease-enter عند بثها داخل ChatReply."],
			["استقرار النتيجة", "--ts-duration-basic (١٥٠ مللي ثانية)", "تظهر حالة القرار المقفلة بسلاسة فور اكتمال onDecision."],
		],
		motionNote: "عند تفعيل prefers-reduced-motion: reduce تُستبدل الحركة بتلاشي شفافية بسيط.",
		promptTitle: "توجيه الوكيل",
		promptLead: "انسخ هذا التوجيه إلى وكيل البرمجة لإضافة ApprovalCard في React أو OpenUI.",
		copyBtn: "نسخ",
	},
};

const AGENT_PROMPT = `Add ApprovalCard from @tensquads/ui/react to this screen.
Install: npm install github:moeghashim/tensquads-ui#&lt;commit-sha&gt;
Import: import { ApprovalCard } from "@tensquads/ui/react";
Pass a platform approval_request object to \`request\` (approvalId, action, content, contentHash, rule, limit, amount, bot, taskId).
Map action IDs with \`actionLabels\`, rule IDs with \`ruleLabels\`, and bot IDs to squadmates with \`squadmates\`.
Wire \`onDecision\` to send the ApprovalDecision command to the host; return false if the host rejects the action.
For OpenUI streams, register ApprovalCard via @tensquads/ui/openui and pass chat.act(event, blockId) from ChatReply.onAction.`;

function leftSidebar(locale) {
	const c = copy[locale];
	const ar = locale === "ar";
	return `<aside class="doc-left" aria-label="${ar ? "فهرس المكوّنات" : "Component catalog"}">
	<div class="doc-search">
		${icons.search}
		<input type="search" aria-label="${c.searchPh}" placeholder="${c.searchPh}" readonly />
		<kbd dir="ltr">/</kbd>
	</div>
	<a class="doc-left__all" href="#">
		<span>${c.allComponents}</span>
		<span class="doc-count">${fmt.num(TOTAL_COMPONENTS, locale)}</span>
	</a>
	<nav class="doc-groups" aria-label="${ar ? "مجموعات المكوّنات" : "Component groups"}">
		${CATALOG_GROUPS.map((g) => {
			const expanded = g.id === "chat";
			const label = ar ? g.ar : g.en;
			return `<div class="doc-group${expanded ? " is-open" : ""}">
				<button type="button" class="doc-group__head" aria-expanded="${expanded}">
					<span class="doc-group__name">${label}</span>
					<span class="doc-count">${fmt.num(g.items.length, locale)}</span>
					<span class="ic doc-group__chev${expanded ? "" : " flip-rtl"}">${expanded ? icons.chevronDown : icons.chevronEnd}</span>
				</button>
				${
					expanded
						? `<ul class="doc-group__list">
						${g.items
							.map(
								(item) =>
									`<li><a href="#"${item === "ApprovalCard" ? ' aria-current="page"' : ""} dir="ltr">${item}</a></li>`,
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

function body(locale, theme) {
	const c = copy[locale];
	const ar = locale === "ar";
	return `${siteHeader({ locale, theme, active: "components" })}
<div class="site-wrap doc-shell">
	${leftSidebar(locale)}
	<main class="doc-main" id="overview">
		<div class="doc-mobile-bar">
			<button type="button" data-slot="button" class="ts-button ts-button--soft ts-button--sm">
				<span class="ic">${icons.menu}</span>
				<span>${c.componentsMenu}</span>
			</button>
			<span class="doc-mobile-bar__group">${c.crumbGroup}</span>
		</div>

		<nav class="doc-crumb" aria-label="${ar ? "مسار التنقل" : "Breadcrumb"}">
			<a href="#">${c.crumbRoot}</a>
			<span class="ic flip-rtl">${icons.chevronEnd}</span>
			<a href="#">${c.crumbGroup}</a>
			<span class="ic flip-rtl">${icons.chevronEnd}</span>
			<span aria-current="page" dir="ltr">ApprovalCard</span>
		</nav>

		<header class="doc-head">
			<div class="doc-head__title-row">
				<h1 dir="ltr">ApprovalCard</h1>
				<span class="idx-card__pill" dir="ltr">OpenUI</span>
			</div>
			<p class="doc-head__lead">${c.summary}</p>
			<div class="doc-actions">
				<button type="button" data-slot="button" class="ts-button ts-button--solid ts-button--sm ts-button--pill">
					<span class="ic">${icons.sparkle}</span>
					<span>${c.copyPrompt}</span>
				</button>
				<button type="button" data-slot="button" class="ts-button ts-button--soft ts-button--sm ts-button--pill">
					<span class="ic">${icons.code}</span>
					<span>${c.copyCode}</span>
				</button>
				<button type="button" data-slot="button" class="ts-button ts-button--outline ts-button--sm ts-button--pill">
					<span class="ic flip-rtl">${icons.doc}</span>
					<span>${c.copyPage}</span>
				</button>
			</div>
			<div class="cmd-bar doc-install" dir="ltr">
				<span class="cmd-bar__prompt">$</span>
				<code>${INSTALL_CMD}</code>
				<button type="button" class="cmd-bar__copy" aria-label="${c.copyBtn}">${icons.copy}</button>
			</div>
		</header>

		<section class="stage-box" aria-label="${c.tabs.preview}">
			<div class="stage-bar">
				<div data-slot="segmented-control" class="ts-segmented-control stage-tabs" role="tablist">
					<button type="button" role="tab" aria-selected="true" data-slot="segmented-control-item" class="ts-segmented-control__item is-active" data-checked="">${c.tabs.preview}</button>
					<button type="button" role="tab" aria-selected="false" data-slot="segmented-control-item" class="ts-segmented-control__item">${c.tabs.code}</button>
					<button type="button" role="tab" aria-selected="false" data-slot="segmented-control-item" class="ts-segmented-control__item" dir="ltr">${c.tabs.openui}</button>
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
			<div class="stage-canvas">
				<div class="stage-specimen">
					${approvalCardMarkup({ locale })}
				</div>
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

		<section class="doc-sec" id="props">
			<h2>${c.propsTitle}</h2>
			<p class="doc-sec__lead">${c.propsLead}</p>
			<div class="doc-table-wrap">
				<table class="doc-table">
					<thead>
						<tr>${c.propsCols.map((col) => `<th scope="col">${col}</th>`).join("")}</tr>
					</thead>
					<tbody>
						${c.propsRows
							.map(
								([name, type, desc]) =>
									`<tr><td><code class="doc-code" dir="ltr">${name}</code></td><td><code class="doc-type" dir="ltr">${type}</code></td><td>${desc}</td></tr>`,
							)
							.join("")}
					</tbody>
				</table>
			</div>
		</section>

		<section class="doc-sec" id="a11y">
			<h2>${c.a11yTitle}</h2>
			<p class="doc-sec__lead">${c.a11yLead}</p>
			<div class="doc-table-wrap">
				<table class="doc-table doc-table--keys">
					<thead>
						<tr>${c.a11yCols.map((col) => `<th scope="col">${col}</th>`).join("")}</tr>
					</thead>
					<tbody>
						${c.a11yKeys
							.map(
								([k, desc]) =>
									`<tr><td><kbd class="doc-kbd" dir="ltr">${k}</kbd></td><td>${desc}</td></tr>`,
							)
							.join("")}
					</tbody>
				</table>
			</div>
			<ul class="doc-bullets">
				${c.a11yNotes.map((n) => `<li>${n}</li>`).join("")}
			</ul>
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

		<section class="doc-sec" id="prompt">
			<h2>${c.promptTitle}</h2>
			<p class="doc-sec__lead">${c.promptLead}</p>
			<div class="prompt-box" dir="ltr">
				<button type="button" class="cmd-bar__copy prompt-box__copy" aria-label="${c.copyBtn}">${icons.copy}</button>
				<pre><code>${AGENT_PROMPT}</code></pre>
			</div>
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

/* Left catalog sidebar */
.doc-left {
	position: sticky;
	inset-block-start: calc(3.75rem + var(--ts-space-6));
	display: grid;
	gap: var(--ts-space-3);
	padding-inline-end: var(--ts-space-5);
	border-inline-end: 1px solid var(--ts-border-subtle);
}
.doc-search {
	display: flex;
	align-items: center;
	gap: var(--ts-space-2);
	block-size: var(--ts-control-md);
	padding-inline: var(--ts-space-2-5);
	border: 1px solid var(--ts-border);
	border-radius: var(--ts-radius-lg);
	background: var(--ts-surface);
	color: var(--ts-text-secondary);
}
.doc-search svg { inline-size: var(--ts-icon-xs); block-size: var(--ts-icon-xs); flex: none; }
.doc-search input {
	all: unset;
	min-inline-size: 0;
	flex: 1;
	font-size: var(--ts-text-xs-font-size);
	color: var(--ts-text);
}
.doc-search input::placeholder { color: var(--ts-text-tertiary); }
.doc-search kbd {
	padding-inline: var(--ts-space-1-5);
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-xs);
	background: var(--ts-surface-secondary);
	font-size: var(--ts-text-2xs-font-size);
	color: var(--ts-text-secondary);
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
.doc-install { inline-size: 100%; justify-content: space-between; }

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
.stage-canvas {
	display: grid;
	place-items: center;
	min-block-size: 19rem;
	padding: var(--ts-space-10) var(--ts-space-6);
	background: var(--ts-surface-secondary);
}
.stage-specimen {
	inline-size: 100%;
	max-inline-size: 27rem;
}
.stage-specimen .ts-approval-card {
	background: var(--ts-surface);
	border: 1px solid var(--ts-border-subtle);
	box-shadow: var(--ts-shadow-200);
	padding: var(--ts-space-5);
}

/* Standard documentation sections */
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

/* When to use / When not to use */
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
.when-card h3 {
	margin: 0;
	color: var(--ts-text-emphasis);
	font-size: var(--ts-text-sm-font-size);
	font-weight: 600;
}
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

/* Tables */
.doc-table-wrap {
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-xl);
	background: var(--ts-surface);
	overflow-x: auto;
}
.doc-table {
	inline-size: 100%;
	border-collapse: collapse;
	font-size: var(--ts-text-sm-font-size);
}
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
.doc-code {
	font-family: var(--ts-font-mono);
	font-size: var(--ts-code-font-size);
	font-weight: 500;
	color: var(--ts-text-emphasis);
	white-space: nowrap;
}
.doc-type {
	font-family: var(--ts-font-mono);
	font-size: var(--ts-text-xs-font-size);
	color: var(--ts-text-secondary);
	overflow-wrap: anywhere;
}
.doc-kbd {
	display: inline-flex;
	align-items: center;
	padding: var(--ts-space-0-5) var(--ts-space-2);
	border: 1px solid var(--ts-border);
	border-radius: var(--ts-radius-sm);
	background: var(--ts-surface-secondary);
	font-family: var(--ts-font-mono);
	font-size: var(--ts-text-xs-font-size);
	color: var(--ts-text-emphasis);
	white-space: nowrap;
}
.doc-bullets {
	display: grid;
	gap: var(--ts-space-2);
	margin: var(--ts-space-1) 0 0;
	padding-inline-start: var(--ts-space-5);
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-sm-font-size);
}
.doc-bullets code {
	padding-inline: var(--ts-space-1);
	border-radius: var(--ts-radius-xs);
	background: var(--ts-surface-secondary);
	font-family: var(--ts-font-mono);
	font-size: var(--ts-text-xs-font-size);
	color: var(--ts-text-emphasis);
}
.doc-motion-note { margin: 0; color: var(--ts-text-secondary); font-size: var(--ts-text-xs-font-size); }

/* Agent prompt block */
.prompt-box {
	position: relative;
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-xl);
	background: var(--ts-surface);
	padding: var(--ts-space-4);
	padding-inline-end: var(--ts-space-12);
}
.prompt-box pre {
	margin: 0;
	white-space: pre-wrap;
	overflow-wrap: anywhere;
	font-family: var(--ts-font-mono);
	font-size: var(--ts-code-font-size);
	line-height: var(--ts-code-line-height);
	color: var(--ts-text);
}
.prompt-box__copy {
	position: absolute;
	inset-block-start: var(--ts-space-3);
	inset-inline-end: var(--ts-space-3);
}

/* Right sidebar */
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
.doc-toc nav {
	display: grid;
	border-inline-start: 1px solid var(--ts-border-subtle);
}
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

/* Collapse right sidebar below 1160px */
@media (max-width: 72.5rem) {
	.doc-shell { grid-template-columns: 14.5rem minmax(0, 1fr); }
	.doc-right { display: none; }
}

/* Collapse left sidebar on tablet & phone (<= 900px) */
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
	.stage-canvas { padding: var(--ts-space-6) var(--ts-space-4); min-block-size: 14rem; }
}

/* Phone 390px polish */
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
		out(`component-page-${locale}-${theme}.html`),
		page({
			title: `ApprovalCard — Component page comp (${locale}, ${theme})`,
			locale,
			theme,
			css,
			body: body(locale, theme),
		}),
	);
}
