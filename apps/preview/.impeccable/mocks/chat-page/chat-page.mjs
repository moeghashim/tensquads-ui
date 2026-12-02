// Chat demo page redesign comp (v0.8-site-polish 001, D45 + D22/D23 + D36).
// Run: node apps/preview/.impeccable/mocks/chat-page/chat-page.mjs
// Writes chat-page-{en-light,en-dark,ar-light}.html.
import { writeFileSync } from "node:fs";
import { fmt, icons, mate, mateName, page, sharedSiteCss, siteFooter, siteHeader } from "../site/parts.mjs";

const copy = {
	en: {
		pageTitle: "Chat demo — tensquads design system",
		eyebrow: "Chat demo",
		scriptedPill: "Scripted demo · no live model",
		title: "The conversation behind an agent-built screen",
		lead: "Ask Petra for something. The squad does the work, and the answer comes back as real components you can edit and approve.",
		replay: "Replay",
		langEn: "EN",
		langAr: "العربية",
		themeLight: "Light",
		themeDark: "Dark",
		petraRole: "Squad lead",
		scriptedBadge: "Scripted demo",
		userRequest: "Set up a store for me",
		workingLabel: "Petra is coordinating the squad",
		worked: "3 squadmates worked on this",
		done: "Done",
		steps: [
			{ slug: "pisa", role: "Orders", id: "orders-204", duration: "12s" },
			{ slug: "angkor", role: "Website", id: "website-318", duration: "20s" },
			{ slug: "petra", role: "Squad lead", id: "master-421", duration: "4s" },
		],
		replyProse: "I have a plan ready. Update any details, then approve it to continue.",
		launchPlan: "Launch plan",
		openuiTag: "OpenUI",
		storeNameLabel: "Store name",
		storeNameValue: "Bannaa Market",
		emailLabel: "Email me when done",
		cadenceLabel: "Update frequency",
		weekly: "Weekly",
		monthly: "Monthly",
		sendBack: "Send back",
		approve: "Approve plan",
		planActions: {
			approve: {
				action: "Approved launch plan",
				reply: "Plan approved:",
				badge: "Plan approved",
				lockedNote: "Plan locked after approval (D23 action turn).",
			},
			revise: {
				action: "Sent back launch plan",
				reply: "Plan sent back for revision:",
				badge: "Sent back",
				lockedNote: "Plan locked after sending back (D23 action turn).",
			},
		},
		emailEnabled: "Email notifications enabled",
		emailDisabled: "Email notifications disabled",
		placeholder: "Ask Petra anything",
		sendLabel: "Send message",
		suggestionsLabel: "Suggested messages",
		suggestions: ["Add a returns policy", "Use my brand colours", "Connect Instagram"],
		sideHeading: "In this screen",
		sideHint: "Hover or select a part",
		mobilePartsLabel: "Parts in this screen",
		mobileDetailsClose: "Close details",
		browseAll: "Browse components",
		parts: [
			{
				id: "reply",
				num: 1,
				title: "ChatReply",
				links: [{ label: "ChatReply", href: "/components/ChatReply" }],
				detail: "Petra's turn, with Squadmate avatar and streamed prose.",
			},
			{
				id: "steps",
				num: 2,
				title: "Step rows",
				links: [{ label: "Chat", href: "/components/Chat" }],
				detail: "Who worked, with task IDs and tabular durations.",
			},
			{
				id: "plan",
				num: 3,
				title: "OpenUI block",
				links: [{ label: "Form", href: "/components/Form" }],
				detail: "Real components streamed inline inside the reply.",
			},
			{
				id: "fields",
				num: 4,
				title: "Field · Switch · SegmentedControl",
				links: [
					{ label: "Field", href: "/components/Field" },
					{ label: "Switch", href: "/components/Switch" },
					{ label: "SegmentedControl", href: "/components/SegmentedControl" },
				],
				detail: "Editable values inside the streamed plan.",
			},
			{
				id: "approval",
				num: 5,
				title: "Approval actions",
				links: [{ label: "ApprovalCard", href: "/components/ApprovalCard" }],
				detail: "Send back or approve; action becomes a user turn and locks.",
			},
			{
				id: "composer",
				num: 6,
				title: "Composer",
				links: [{ label: "Chat", href: "/components/Chat" }],
				detail: "Pinned message box with quick suggestion pills.",
			},
		],
		motion: {
			eyebrow: "Motion and replay (D36)",
			title: "How a scripted replay progresses",
			lead: "Press Replay above or here to step through the scripted stream. All timings use Agent-UI motion tokens and degrade cleanly under reduced motion.",
			playBtn: "Play replay",
			reducedLabel: "Reduced motion",
			stages: [
				{
					step: "01",
					title: "User turn and working",
					timing: "0–450ms",
					detail: "User bubble appears; ChatWorking enters with Petra in planning state.",
				},
				{
					step: "02",
					title: "Steps tick in",
					timing: "40ms stagger",
					detail: "Pisa, Angkor and Petra rows enter sequentially using --ts-stagger and --ts-ease-enter.",
				},
				{
					step: "03",
					title: "Prose and OpenUI stream",
					timing: "150ms / line",
					detail: "Petra's reply resolves, then Launch plan rows appear in reading order.",
				},
				{
					step: "04",
					title: "Ready for approval",
					timing: "100ms press",
					detail: "Approval actions unlock; pressing scales to 0.97 and locks the plan on submit (D23).",
				},
			],
			cols: ["Part", "Tokens", "Standard motion", "Reduced motion"],
			rows: [
				[
					"ChatStep rows",
					"--ts-duration-enter (240ms) · --ts-stagger (40ms)",
					"Rows enter along block axis with --ts-ease-enter; status dots resolve to --ts-success-solid.",
					"All three rows appear together with a 150ms opacity fade and no translation.",
				],
				[
					"ChatReply & OpenUI lines",
					"--ts-duration-basic (150ms) · --ts-ease-enter",
					"Prose and Launch plan fields resolve line-by-line as the stream advances.",
					"Skip streaming pause and stagger; full reply and plan fade in immediately.",
				],
				[
					"Part pins & highlight ring",
					"--ts-duration-basic (150ms) · --ts-ease-basic",
					"2px --ts-ring outline and active pin fill cross-fade on hover or focus.",
					"Instant highlight state change with no transition.",
				],
				[
					"Approval actions & lock",
					"--ts-duration-press (100ms) · --ts-ease-basic",
					"Buttons press to scale(0.97); locked confirmation resolves over 150ms.",
					"No scale transform; locked state fades in over 150ms.",
				],
				[
					"Petra Squadmate (D33)",
					"State-driven loop",
					"Petra animates in planning state while waiting, then settles to idle.",
					"Static Squadmate SVG; zero loop motion.",
				],
			],
		},
	},
	ar: {
		pageTitle: "عرض المحادثة — نظام تصميم بنّاء",
		eyebrow: "عرض المحادثة",
		scriptedPill: "عرض معدّ مسبقًا · بلا نموذج مباشر",
		title: "المحادثة وراء واجهة يبنيها الوكيل",
		lead: "تتلقّى بترا الطلب، وينفّذه الفريق. ويأتي الردّ بمكوّنات تفاعلية تتيح تعديل التفاصيل واعتمادها.",
		replay: "إعادة العرض",
		langEn: "EN",
		langAr: "العربية",
		themeLight: "فاتحة",
		themeDark: "داكنة",
		petraRole: "قيادة الفريق",
		scriptedBadge: "عرض معدّ مسبقًا",
		userRequest: "أعدّ لي متجراً",
		workingLabel: "بترا تنسّق العمل مع الفريق",
		worked: "شارك ٣ من شخصيات الفريق في العمل",
		done: "تم",
		steps: [
			{ slug: "pisa", role: "الطلبات", id: "orders-204", duration: "١٢ ث" },
			{ slug: "angkor", role: "الموقع", id: "website-318", duration: "٢٠ ث" },
			{ slug: "petra", role: "قيادة الفريق", id: "master-421", duration: "٤ ث" },
		],
		replyProse: "أعددت الخطة. يمكن تعديل التفاصيل ثم اعتمادها للمتابعة.",
		launchPlan: "خطة الإطلاق",
		openuiTag: "OpenUI",
		storeNameLabel: "اسم المتجر",
		storeNameValue: "متجر بنّاء",
		emailLabel: "أرسل إليّ إشعاراً عند الانتهاء",
		cadenceLabel: "وتيرة التحديثات",
		weekly: "أسبوعي",
		monthly: "شهري",
		sendBack: "إعادة للمراجعة",
		approve: "اعتماد الخطة",
		planActions: {
			approve: {
				action: "تم اعتماد خطة الإطلاق",
				reply: "تم اعتماد الخطة:",
				badge: "تم اعتماد الخطة",
				lockedNote: "أُقفلت الخطة بعد الاعتماد (إجراء كدور مستخدم D23).",
			},
			revise: {
				action: "أُعيدت خطة الإطلاق للمراجعة",
				reply: "أُعيدت الخطة للمراجعة:",
				badge: "أُعيدت للمراجعة",
				lockedNote: "أُقفلت الخطة بعد إعادتها للمراجعة (إجراء كدور مستخدم D23).",
			},
		},
		emailEnabled: "إشعارات البريد مفعّلة",
		emailDisabled: "إشعارات البريد معطّلة",
		placeholder: "رسالة إلى بترا",
		sendLabel: "إرسال الرسالة",
		suggestionsLabel: "رسائل مقترحة",
		suggestions: ["إضافة سياسة إرجاع", "استخدام ألوان العلامة التجارية", "ربط Instagram"],
		sideHeading: "في هذه الشاشة",
		sideHint: "مرّر أو اختر جزءًا",
		mobilePartsLabel: "الأجزاء في هذه الشاشة",
		mobileDetailsClose: "إغلاق التفاصيل",
		browseAll: "عرض المكوّنات",
		parts: [
			{
				id: "reply",
				num: 1,
				title: "ChatReply",
				links: [{ label: "ChatReply", href: "/components/ChatReply" }],
				detail: "شخصية بترا ونصّ الردّ المبثوث.",
			},
			{
				id: "steps",
				num: 2,
				title: "صفوف الخطوات",
				links: [{ label: "Chat", href: "/components/Chat" }],
				detail: "الشخصيات المشاركة ومعرّفات المهام ومددها.",
			},
			{
				id: "plan",
				num: 3,
				title: "كتلة OpenUI",
				links: [{ label: "Form", href: "/components/Form" }],
				detail: "المكوّنات الحقيقية التي يبثّها الوكيل ضمن الردّ.",
			},
			{
				id: "fields",
				num: 4,
				title: "Field · Switch · SegmentedControl",
				links: [
					{ label: "Field", href: "/components/Field" },
					{ label: "Switch", href: "/components/Switch" },
					{ label: "SegmentedControl", href: "/components/SegmentedControl" },
				],
				detail: "القيم القابلة للتعديل داخل الخطة.",
			},
			{
				id: "approval",
				num: 5,
				title: "إجراءات الاعتماد",
				links: [{ label: "ApprovalCard", href: "/components/ApprovalCard" }],
				detail: "إعادة الخطة للمراجعة أو اعتمادها مع قفل البطاقة.",
			},
			{
				id: "composer",
				num: 6,
				title: "محرّر الرسائل",
				links: [{ label: "Chat", href: "/components/Chat" }],
				detail: "حقل الرسالة المثبّت في الأسفل مع الاقتراحات.",
			},
		],
		motion: {
			eyebrow: "الحركة وإعادة العرض (D36)",
			title: "تتابع مراحل العرض المعدّ مسبقًا",
			lead: "اضغط على إعادة العرض لمشاهدة تدفّق الخطوات ومكوّنات OpenUI. تعتمد كل المدد على رموز الحركة وتتحوّل لتلاشي بسيط عند تقليل الحركة.",
			playBtn: "تشغيل الإعادة",
			reducedLabel: "تقليل الحركة",
			stages: [
				{
					step: "٠١",
					title: "رسالة المستخدم والعمل",
					timing: "٠–٤٥٠ مللي ثانية",
					detail: "تظهر فقاعة المستخدم، ويدخل ChatWorking مع بترا في حالة التخطيط.",
				},
				{
					step: "٠٢",
					title: "تتابع صفوف الخطوات",
					timing: "تأخير ٤٠ مللي ثانية",
					detail: "تظهر صفوف بيزا وأنغكور وبترا بالتتابع باستخدام --ts-stagger و--ts-ease-enter.",
				},
				{
					step: "٠٣",
					title: "بثّ النص وكتلة OpenUI",
					timing: "١٥٠ مللي ثانية / سطر",
					detail: "يستقرّ ردّ بترا ثم تظهر حقول خطة الإطلاق بترتيب القراءة.",
				},
				{
					step: "٠٤",
					title: "الجاهزية للاعتماد",
					timing: "١٠٠ مللي ثانية للضغط",
					detail: "تُفعّل أزرار الاعتماد مع تقلّص ٠٫٩٧ عند الضغط وقفل الخطة فور الإرسال (D23).",
				},
			],
			cols: ["الجزء", "الرموز", "الحركة القياسية", "تقليل الحركة"],
			rows: [
				[
					"صفوف ChatStep",
					"--ts-duration-enter (٢٤٠ مللي ثانية) · --ts-stagger (٤٠ مللي ثانية)",
					"تدخل الصفوف بالتتابع بمنحنى --ts-ease-enter وتستقرّ نقاط الإنجاز بلون --ts-success-solid.",
					"تظهر الصفوف الثلاثة معًا بتلاشي شفافية خلال ١٥٠ مللي ثانية دون إزاحة.",
				],
				[
					"ChatReply وكتلة OpenUI",
					"--ts-duration-basic (١٥٠ مللي ثانية) · --ts-ease-enter",
					"يستقرّ النص ثم تظهر حقول خطة الإطلاق سطرًا بعد سطر مع تقدّم البث.",
					"تُتجاوز وقفة البث والتتابع ويظهر الرد والخطة كاملة فورًا بتلاشٍ خفيف.",
				],
				[
					"الدبابيس وإطار التمييز",
					"--ts-duration-basic (١٥٠ مللي ثانية) · --ts-ease-basic",
					"يظهر إطار --ts-ring بسمك ٢ بكسل ويتبدّل لون الدبوس عند المرور أو التركيز.",
					"تبديل فوري لحالة التمييز دون انتقال.",
				],
				[
					"إجراءات الاعتماد والقفل",
					"--ts-duration-press (١٠٠ مللي ثانية) · --ts-ease-basic",
					"يتقلّص الزر إلى ٠٫٩٧ عند الضغط، ويستقرّ إشعار القفل خلال ١٥٠ مللي ثانية.",
					"دون تحجيم؛ تظهر حالة القفل بتلاشٍ خلال ١٥٠ مللي ثانية.",
				],
				[
					"شخصية بترا (D33)",
					"حركة مرتبطة بالحالة",
					"تتحرّك بترا في حالة التخطيط أثناء الانتظار ثم تستقرّ في حالة السكون.",
					"رسم ثابت لشخصية الفريق دون أي حركة متكررة.",
				],
			],
		},
	},
};

const sendIcon =
	'<svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M8 12.5V3.5M4 7.5 8 3.5l4 4"/></svg>';

function pinButton(part, locale) {
	const num = fmt.num(part.num, locale);
	const label = locale === "ar" ? `الجزء ${num}: ${part.title}` : `Part ${num}: ${part.title}`;
	return `<button type="button" class="chat-pin" data-pin="${part.id}" aria-label="${label}" title="${part.title}">${num}</button>`;
}

function heroSection(locale, theme) {
	const c = copy[locale];
	const ar = locale === "ar";
	return `<section class="chat-hero" aria-labelledby="chat-hero-title">
	<div class="chat-hero__copy">
		<div class="chat-hero__meta">
			<span class="chat-hero__eyebrow">${c.eyebrow}</span>
			<span class="chat-hero__pill">${c.scriptedPill}</span>
		</div>
		<h1 id="chat-hero-title">${c.title}</h1>
		<p class="chat-hero__lead">${c.lead}</p>
	</div>
	<div class="chat-hero__controls" aria-label="${ar ? "عناصر التحكّم السريعة" : "Quick demo controls"}">
		<div data-slot="segmented-control" class="ts-segmented-control chat-hero__seg" role="radiogroup" aria-label="${ar ? "اللغة" : "Language"}">
			<button type="button" data-slot="segmented-control-item" class="ts-segmented-control__item${!ar ? " is-active" : ""}" role="radio" aria-checked="${!ar}" lang="en">${c.langEn}</button>
			<button type="button" data-slot="segmented-control-item" class="ts-segmented-control__item${ar ? " is-active" : ""}" role="radio" aria-checked="${ar}" lang="ar">${c.langAr}</button>
		</div>
		<div data-slot="segmented-control" class="ts-segmented-control chat-hero__seg" role="radiogroup" aria-label="${ar ? "السمة" : "Theme"}">
			<button type="button" data-slot="segmented-control-item" class="ts-segmented-control__item${theme === "light" ? " is-active" : ""}" role="radio" aria-checked="${theme === "light"}" aria-label="${c.themeLight}" title="${c.themeLight}" data-theme-pick="light"><span class="ic">${icons.sun}</span></button>
			<button type="button" data-slot="segmented-control-item" class="ts-segmented-control__item${theme === "dark" ? " is-active" : ""}" role="radio" aria-checked="${theme === "dark"}" aria-label="${c.themeDark}" title="${c.themeDark}" data-theme-pick="dark"><span class="ic">${icons.moon}</span></button>
		</div>
		<button type="button" data-slot="button" class="ts-button ts-button--soft ts-button--sm ts-button--pill chat-replay-trigger">
			<span class="ic">${icons.replay}</span>
			<span>${c.replay}</span>
		</button>
	</div>
</section>`;
}

function mobileGuideBar(locale) {
	const c = copy[locale];
	return `<div class="chat-guide-mobile" aria-label="${c.mobilePartsLabel}">
	<div class="chat-guide-mobile__chips" role="list">
		${c.parts
			.map(
				(p) =>
					`<button type="button" class="chat-guide-chip" data-guide-item="${p.id}" role="listitem"><span class="chat-guide-chip__num">${fmt.num(p.num, locale)}</span><span>${p.title}</span></button>`,
			)
			.join("")}
	</div>
	<div class="chat-guide-mobile__detail" data-mobile-detail hidden>
		<div class="chat-guide-mobile__detail-body">
			<div class="chat-guide-mobile__detail-links" data-mobile-detail-links></div>
			<p data-mobile-detail-text></p>
		</div>
		<button type="button" class="chat-guide-mobile__close" data-mobile-detail-close aria-label="${c.mobileDetailsClose}">
			<span class="ic">${icons.x}</span>
		</button>
	</div>
</div>`;
}

function chatFrame(locale) {
	const c = copy[locale];
	const ar = locale === "ar";
	const pById = Object.fromEntries(c.parts.map((p) => [p.id, p]));
	return `<section class="ts-chat chat-frame" aria-label="${c.eyebrow}">
	<header class="chat-frame__header">
		<span class="chat-frame__avatar" aria-hidden="true">${mate("petra", 32, "idle")}</span>
		<div class="chat-frame__identity">
			<strong>${mateName("petra", locale)}</strong>
			<small>${c.petraRole}</small>
		</div>
		<span class="chat-frame__scripted">${c.scriptedBadge}</span>
		<button type="button" data-slot="button" class="ts-button ts-button--soft ts-button--sm ts-button--pill chat-replay-trigger">
			<span class="ic">${icons.replay}</span>
			<span>${c.replay}</span>
		</button>
	</header>

	<div class="ts-chat__log chat-frame__log" data-chat-log>
		<div class="ts-chat__log-content chat-frame__log-content">
			<div class="ts-chat__user-message chat-frame__user" data-replay-stage="1">${c.userRequest}</div>

			<div class="chat-frame__working" data-replay-working hidden aria-live="polite">
				<span aria-hidden="true">${mate("petra", 24, "planning")}</span>
				<span class="ts-chat__spinner" aria-hidden="true"></span>
				<span>${c.workingLabel}</span>
			</div>

			<div class="chat-frame__turn chat-annotated" data-part-target="reply" data-replay-stage="2">
				<div class="chat-frame__turn-rail">
					<span class="chat-frame__turn-avatar" aria-hidden="true">${mate("petra", 30, "idle")}</span>
					${pinButton(pById.reply, locale)}
				</div>
				<div class="chat-frame__turn-body">
					<section class="chat-steps chat-annotated" data-part-target="steps" aria-label="${ar ? "خطوات العمل" : "Work steps"}">
						${pinButton(pById.steps, locale)}
						<header class="chat-steps__head">
							<span>${c.worked}</span>
							<span class="chat-steps__done">${c.done}</span>
						</header>
						${c.steps
							.map(
								(s, idx) => `<div class="ts-chat__step chat-steps__row" data-replay-step="${idx}">
							<span class="ts-chat__step-glyph" aria-hidden="true">${mate(s.slug, 24, "done")}</span>
							<div class="ts-chat__step-content chat-steps__content">
								<div class="ts-chat__step-heading">
									<strong>${mateName(s.slug, locale)}</strong>
									<span class="ts-chat__status">${s.role}</span>
								</div>
								<code class="ts-chat__response-id" dir="ltr">${s.id}</code>
								<span class="chat-steps__duration">${s.duration}</span>
							</div>
						</div>`,
							)
							.join("")}
					</section>

					<p class="chat-frame__prose" data-replay-stage="3">${c.replyProse}</p>

					<section class="chat-plan chat-annotated" data-part-target="plan" data-replay-stage="3" aria-labelledby="chat-plan-heading">
						${pinButton(pById.plan, locale)}
						<header class="chat-plan__head">
							<h2 id="chat-plan-heading">${c.launchPlan}</h2>
							<span class="chat-plan__tag" lang="en">${c.openuiTag}</span>
						</header>

						<div class="chat-plan__fields chat-annotated" data-part-target="fields">
							${pinButton(pById.fields, locale)}
							<div class="chat-plan__row" data-replay-line="0">
								<label class="chat-plan__label" for="demo-store-name">${c.storeNameLabel}</label>
								<input id="demo-store-name" type="text" data-slot="input" class="ts-input chat-plan__input" value="${c.storeNameValue}" />
							</div>
							<div class="chat-plan__row" data-replay-line="1">
								<span class="chat-plan__label" id="demo-email-label">${c.emailLabel}</span>
								<button type="button" role="switch" aria-checked="true" aria-labelledby="demo-email-label" data-slot="switch" data-checked="" class="ts-switch chat-plan__switch">
									<span data-slot="switch-thumb" class="ts-switch__thumb"></span>
								</button>
							</div>
							<div class="chat-plan__row" data-replay-line="2">
								<span class="chat-plan__label" id="demo-cadence-label">${c.cadenceLabel}</span>
								<div data-slot="segmented-control" class="ts-segmented-control chat-plan__seg" role="radiogroup" aria-labelledby="demo-cadence-label">
									<button type="button" data-slot="segmented-control-item" class="ts-segmented-control__item is-active" data-checked="" role="radio" aria-checked="true">${c.weekly}</button>
									<button type="button" data-slot="segmented-control-item" class="ts-segmented-control__item" role="radio" aria-checked="false">${c.monthly}</button>
								</div>
							</div>
						</div>

						<footer class="chat-plan__actions chat-annotated" data-part-target="approval" data-replay-stage="4">
							${pinButton(pById.approval, locale)}
							<span class="chat-plan__locked-msg" data-locked-note hidden></span>
							<div class="chat-plan__btns">
								<button type="button" data-slot="button" class="ts-button ts-button--soft ts-button--sm ts-button--pill" data-plan-action="revise">${c.sendBack}</button>
								<button type="button" data-slot="button" class="ts-button ts-button--solid ts-button--sm ts-button--pill" data-plan-action="approve">${c.approve}</button>
							</div>
						</footer>
					</section>
				</div>
			</div>

			<div class="ts-chat__user-message chat-frame__user" data-approved-turn hidden></div>
			<div class="chat-frame__turn" data-approved-reply hidden>
				<span class="chat-frame__turn-avatar" aria-hidden="true">${mate("petra", 30, "done")}</span>
				<div class="chat-frame__turn-body">
					<p class="chat-frame__prose"></p>
					<div><span data-slot="badge" class="ts-badge ts-badge--soft"></span></div>
				</div>
			</div>
		</div>
	</div>

	<div class="chat-frame__compose chat-annotated" data-part-target="composer">
		${pinButton(pById.composer, locale)}
		<div class="chat-frame__suggestions" role="group" aria-label="${c.suggestionsLabel}">
			${c.suggestions
				.map(
					(s) =>
						`<button type="button" data-slot="button" class="ts-button ts-button--outline ts-button--sm ts-button--pill chat-frame__sugg" data-suggestion="${s}">${s}</button>`,
				)
				.join("")}
		</div>
		<div class="ts-chat__composer chat-frame__composer">
			<input type="text" class="chat-frame__composer-input" aria-label="${c.placeholder}" placeholder="${c.placeholder}" data-composer-input />
			<button type="button" data-slot="button" class="ts-button ts-button--solid ts-button--sm ts-button--pill chat-frame__send" aria-label="${c.sendLabel}">
				${sendIcon}
			</button>
		</div>
	</div>
</section>`;
}

function guideAside(locale) {
	const c = copy[locale];
	return `<aside class="chat-guide-card" aria-labelledby="chat-guide-title">
	<div class="chat-guide-card__head">
		<h2 id="chat-guide-title">${c.sideHeading}</h2>
		<span class="chat-guide-card__hint">${c.sideHint}</span>
	</div>
	<ol class="chat-guide-list">
		${c.parts
			.map(
				(p) => `<li class="chat-guide-item" data-guide-item="${p.id}" tabindex="0">
			<span class="chat-guide-item__num" aria-hidden="true">${fmt.num(p.num, locale)}</span>
			<div class="chat-guide-item__body">
				<div class="chat-guide-item__links">
					${p.links
						.map((lk, i) => {
							const sep = i > 0 ? '<span class="chat-guide-item__sep" aria-hidden="true">·</span>' : "";
							const label = p.id === "fields" ? `<bdi>${lk.label}</bdi>` : p.title;
							return `${sep}<a href="${lk.href}">${label}</a>`;
						})
						.join("")}
				</div>
				<p>${p.detail}</p>
			</div>
		</li>`,
			)
			.join("")}
	</ol>
	<div class="chat-guide-card__foot">
		<a class="chat-guide-card__browse" href="/components">
			<span>${c.browseAll}</span>
			<span class="ic flip-rtl" aria-hidden="true">${icons.arrowEnd}</span>
		</a>
	</div>
</aside>`;
}

function motionSection(locale) {
	const m = copy[locale].motion;
	return `<section class="chat-motion" aria-labelledby="chat-motion-title">
	<header class="chat-motion__head">
		<div>
			<p class="chat-motion__eyebrow">${m.eyebrow}</p>
			<h2 id="chat-motion-title">${m.title}</h2>
			<p class="chat-motion__lead">${m.lead}</p>
		</div>
		<div class="chat-motion__actions">
			<label class="chat-motion__toggle">
				<input type="checkbox" class="sr-only" data-reduced-motion-toggle />
				<span data-slot="switch" class="ts-switch chat-motion__switch" aria-hidden="true">
					<span data-slot="switch-thumb" class="ts-switch__thumb"></span>
				</span>
				<span>${m.reducedLabel}</span>
			</label>
			<button type="button" data-slot="button" class="ts-button ts-button--soft ts-button--sm ts-button--pill chat-replay-trigger">
				<span class="ic">${icons.replay}</span>
				<span>${m.playBtn}</span>
			</button>
		</div>
	</header>

	<div class="motion-stages">
		${m.stages
			.map(
				(s, idx) => `<article class="motion-stage" data-stage-card="${idx + 1}">
			<div class="motion-stage__top">
				<span class="motion-stage__step">${s.step}</span>
				<code class="motion-stage__timing" dir="ltr">${s.timing}</code>
			</div>
			<h3>${s.title}</h3>
			<p>${s.detail}</p>
		</article>`,
			)
			.join("")}
	</div>

	<div class="motion-table-wrap">
		<table class="motion-table">
			<thead>
				<tr>${m.cols.map((col) => `<th scope="col">${col}</th>`).join("")}</tr>
			</thead>
			<tbody>
				${m.rows
					.map(
						([part, token, std, red]) => `<tr>
					<td><strong>${part}</strong></td>
					<td><code dir="ltr">${token}</code></td>
					<td>${std}</td>
					<td>${red}</td>
				</tr>`,
					)
					.join("")}
			</tbody>
		</table>
	</div>
</section>`;
}

function interactionScript(locale) {
	const partsJson = JSON.stringify(
		Object.fromEntries(copy[locale].parts.map((p) => [p.id, { links: p.links, detail: p.detail, title: p.title }])),
	);
	return `<script>
(() => {
	const root = document.querySelector(".chat-workspace");
	if (!root) return;
	const partsMeta = ${partsJson};
	const guideItems = [...document.querySelectorAll("[data-guide-item]")];
	const targets = [...document.querySelectorAll("[data-part-target]")];
	const pins = [...document.querySelectorAll("[data-pin]")];
	const mobileDetail = document.querySelector("[data-mobile-detail]");
	const mobileLinks = document.querySelector("[data-mobile-detail-links]");
	const mobileText = document.querySelector("[data-mobile-detail-text]");
	const mobileClose = document.querySelector("[data-mobile-detail-close]");
	let lockedPart = null;

	function applyHighlight(partId) {
		for (const el of guideItems) el.classList.toggle("is-active", el.dataset.guideItem === partId);
		for (const el of targets) el.classList.toggle("is-highlighted", el.dataset.partTarget === partId);
		for (const el of pins) el.classList.toggle("is-active", el.dataset.pin === partId);
	}

	function showMobileDetail(partId) {
		if (!mobileDetail || !mobileLinks || !mobileText) return;
		const info = partsMeta[partId];
		if (!info) {
			mobileDetail.hidden = true;
			return;
		}
		mobileLinks.innerHTML = info.links
			.map((l) => '<a href="' + l.href + '">' + l.label + "</a>")
			.join('<span aria-hidden="true"> · </span>');
		mobileText.textContent = info.detail;
		mobileDetail.hidden = false;
	}

	for (const el of guideItems) {
		const id = el.dataset.guideItem;
		el.addEventListener("mouseenter", () => { if (!lockedPart) applyHighlight(id); });
		el.addEventListener("mouseleave", () => { if (!lockedPart) applyHighlight(null); });
		el.addEventListener("focus", () => { if (!lockedPart) applyHighlight(id); });
		el.addEventListener("blur", () => { if (!lockedPart) applyHighlight(null); });
		el.addEventListener("click", (e) => {
			if (e.target.closest("a")) return;
			lockedPart = lockedPart === id ? null : id;
			applyHighlight(lockedPart);
			if (el.classList.contains("chat-guide-chip")) {
				showMobileDetail(lockedPart);
			}
			const target = targets.find((t) => t.dataset.partTarget === id);
			if (lockedPart && target) target.scrollIntoView({ block: "nearest", behavior: "smooth" });
		});
	}

	for (const pin of pins) {
		const id = pin.dataset.pin;
		pin.addEventListener("mouseenter", () => { if (!lockedPart) applyHighlight(id); });
		pin.addEventListener("mouseleave", () => { if (!lockedPart) applyHighlight(null); });
		pin.addEventListener("focus", () => { if (!lockedPart) applyHighlight(id); });
		pin.addEventListener("blur", () => { if (!lockedPart) applyHighlight(null); });
		pin.addEventListener("click", (e) => {
			e.stopPropagation();
			lockedPart = lockedPart === id ? null : id;
			applyHighlight(lockedPart);
			showMobileDetail(lockedPart);
		});
	}

	if (mobileClose) {
		mobileClose.addEventListener("click", () => {
			lockedPart = null;
			applyHighlight(null);
			mobileDetail.hidden = true;
		});
	}

	// Switch & segmented control interactions in the plan
	document.querySelectorAll(".chat-plan__switch").forEach((sw) => {
		sw.addEventListener("click", () => {
			const next = sw.getAttribute("aria-checked") !== "true";
			sw.setAttribute("aria-checked", String(next));
			sw.toggleAttribute("data-checked", next);
		});
	});
	document.querySelectorAll(".chat-plan__seg button").forEach((btn) => {
		btn.addEventListener("click", () => {
			const group = btn.closest(".chat-plan__seg");
			group.querySelectorAll("button").forEach((b) => {
				const on = b === btn;
				b.classList.toggle("is-active", on);
				b.setAttribute("aria-checked", String(on));
				b.toggleAttribute("data-checked", on);
			});
		});
	});

	// Theme quick toggle in hero
	document.querySelectorAll("[data-theme-pick]").forEach((btn) => {
		btn.addEventListener("click", () => {
			const t = btn.dataset.themePick;
			document.documentElement.setAttribute("data-theme", t);
			btn.closest('[role="radiogroup"]').querySelectorAll("button").forEach((b) => {
				const on = b === btn;
				b.classList.toggle("is-active", on);
				b.setAttribute("aria-checked", String(on));
			});
		});
	});

	// Suggestions fill composer
	const composerInput = document.querySelector("[data-composer-input]");
	document.querySelectorAll("[data-suggestion]").forEach((btn) => {
		btn.addEventListener("click", () => {
			if (composerInput) {
				composerInput.value = btn.dataset.suggestion;
				composerInput.focus();
			}
		});
	});

	// Approval action locks the plan (D23)
	const planEl = document.querySelector(".chat-plan");
	const approvedTurn = document.querySelector("[data-approved-turn]");
	const approvedReply = document.querySelector("[data-approved-reply]");
	const lockedNote = document.querySelector("[data-locked-note]");
	const chatLog = document.querySelector("[data-chat-log]");
	document.querySelectorAll("[data-plan-action]").forEach((btn) => {
		btn.addEventListener("click", () => {
			if (!planEl) return;
			const outcome = ${JSON.stringify(copy[locale].planActions)}[btn.dataset.planAction];
			const storeName = planEl.querySelector("#demo-store-name").value;
			const cadence = planEl.querySelector('.chat-plan__seg [aria-checked="true"]').textContent;
			const emailEnabled = planEl.querySelector(".chat-plan__switch").getAttribute("aria-checked") === "true";
			const email = emailEnabled ? ${JSON.stringify(copy[locale].emailEnabled)} : ${JSON.stringify(copy[locale].emailDisabled)};
			const values = storeName + " · " + cadence + " · " + email;
			approvedTurn.textContent = outcome.action + " · " + values;
			approvedReply.querySelector(".chat-frame__prose").textContent = outcome.reply + " " + values + ".";
			const badge = approvedReply.querySelector(".ts-badge");
			badge.textContent = outcome.badge;
			badge.classList.toggle("ts-badge--success", btn.dataset.planAction === "approve");
			badge.classList.toggle("ts-badge--default", btn.dataset.planAction === "revise");
			lockedNote.textContent = outcome.lockedNote;
			planEl.classList.add("is-locked");
			planEl.querySelectorAll("input, button").forEach((c) => { c.disabled = true; });
			if (lockedNote) lockedNote.hidden = false;
			if (approvedTurn) approvedTurn.hidden = false;
			if (approvedReply) approvedReply.hidden = false;
			if (chatLog) chatLog.scrollTop = chatLog.scrollHeight;
		});
	});

	// Reduced motion toggle + Replay progression
	const reducedToggle = document.querySelector("[data-reduced-motion-toggle]");
	const reducedSwitch = document.querySelector(".chat-motion__switch");
	const isReduced = () =>
		(reducedToggle && reducedToggle.checked) ||
		window.matchMedia("(prefers-reduced-motion: reduce)").matches;
	if (reducedToggle && reducedSwitch) {
		reducedToggle.addEventListener("change", () => {
			reducedSwitch.toggleAttribute("data-checked", reducedToggle.checked);
			document.documentElement.classList.toggle("is-reduced-motion", reducedToggle.checked);
		});
	}

	let timers = [];
	const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };
	const stageCards = [...document.querySelectorAll("[data-stage-card]")];
	const setStageCard = (n) => stageCards.forEach((c) => c.classList.toggle("is-active", Number(c.dataset.stageCard) === n));

	function runReplay() {
		clearTimers();
		if (planEl) {
			planEl.classList.remove("is-locked");
			planEl.querySelectorAll("input, button").forEach((c) => { c.disabled = false; });
		}
		if (lockedNote) lockedNote.hidden = true;
		if (approvedTurn) approvedTurn.hidden = true;
		if (approvedReply) approvedReply.hidden = true;

		const working = document.querySelector("[data-replay-working]");
		const stage2 = document.querySelector('[data-replay-stage="2"]');
		const stage3 = [...document.querySelectorAll('[data-replay-stage="3"]')];
		const stage4 = document.querySelector('[data-replay-stage="4"]');
		const stepRows = [...document.querySelectorAll("[data-replay-step]")];
		const planLines = [...document.querySelectorAll("[data-replay-line]")];

		if (isReduced()) {
			if (working) working.hidden = true;
			[stage2, ...stage3, stage4, ...stepRows, ...planLines].forEach((el) => {
				if (!el) return;
				el.classList.remove("is-replay-hidden");
				el.classList.add("is-replay-fade");
			});
			setStageCard(4);
			timers.push(setTimeout(() => {
				[stage2, ...stage3, stage4, ...stepRows, ...planLines].forEach((el) => el && el.classList.remove("is-replay-fade"));
				setStageCard(0);
			}, 300));
			return;
		}

		[stage2, ...stage3, stage4, ...stepRows, ...planLines].forEach((el) => el && el.classList.add("is-replay-hidden"));
		if (working) working.hidden = false;
		setStageCard(1);

		timers.push(setTimeout(() => {
			if (working) working.hidden = true;
			if (stage2) stage2.classList.remove("is-replay-hidden");
			setStageCard(2);
			stepRows.forEach((row, i) => {
				timers.push(setTimeout(() => row.classList.remove("is-replay-hidden"), i * 160));
			});
		}, 500));

		timers.push(setTimeout(() => {
			setStageCard(3);
			stage3.forEach((el) => el.classList.remove("is-replay-hidden"));
			planLines.forEach((line, i) => {
				timers.push(setTimeout(() => line.classList.remove("is-replay-hidden"), i * 150));
			});
		}, 1100));

		timers.push(setTimeout(() => {
			setStageCard(4);
			if (stage4) stage4.classList.remove("is-replay-hidden");
		}, 1650));

		timers.push(setTimeout(() => setStageCard(0), 2600));
	}

	document.querySelectorAll(".chat-replay-trigger").forEach((btn) => {
		btn.addEventListener("click", runReplay);
	});
})();
</script>`;
}

const css = `
${sharedSiteCss()}

[hidden] {
	display: none !important;
}

.sr-only {
	position: absolute;
	inline-size: 1px;
	block-size: 1px;
	padding: 0;
	margin: -1px;
	overflow: hidden;
	clip-path: inset(50%);
	white-space: nowrap;
	border: 0;
}

.chat-main {
	padding-block: var(--ts-space-4) var(--ts-space-12);
}

/* Full-width compact hero */
.chat-hero {
	display: grid;
	grid-template-columns: minmax(0, 1fr) auto;
	align-items: end;
	gap: var(--ts-space-3) var(--ts-space-6);
	padding-block-end: var(--ts-space-3);
	margin-block-end: var(--ts-space-4);
	border-block-end: 1px solid var(--ts-border-subtle);
}
.chat-hero__copy {
	display: grid;
	gap: var(--ts-space-1-5);
	min-inline-size: 0;
}
.chat-hero__meta {
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	gap: var(--ts-space-2);
}
.chat-hero__eyebrow {
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-xs-font-size);
	font-weight: 600;
	letter-spacing: 0.02em;
}
.chat-hero__pill {
	display: inline-flex;
	align-items: center;
	padding-block: var(--ts-space-0-5);
	padding-inline: var(--ts-space-2-5);
	border-radius: var(--ts-radius-full);
	background: var(--ts-surface-tertiary);
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-2xs-font-size);
	font-weight: 500;
}
.chat-hero h1 {
	margin: 0;
	color: var(--ts-text-emphasis);
	font-size: var(--ts-heading-xl-font-size);
	line-height: var(--ts-heading-xl-line-height);
	letter-spacing: var(--ts-heading-xl-letter-spacing);
	font-weight: 600;
	text-wrap: balance;
}
.chat-hero__lead {
	margin: 0;
	max-inline-size: 62ch;
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-sm-font-size);
	line-height: var(--ts-text-sm-line-height);
}
.chat-hero__controls {
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	gap: var(--ts-space-2);
}
.chat-hero__seg .ts-segmented-control__item {
	min-block-size: var(--ts-control-sm);
	padding-inline: var(--ts-space-2-5);
	font-size: var(--ts-text-xs-font-size);
}

/* Main workspace: app-like chat frame + sticky guide */
.chat-workspace {
	display: grid;
	grid-template-columns: minmax(0, 1fr) 21.5rem;
	gap: var(--ts-space-6);
	align-items: start;
}

/* Fixed-height app-like chat frame sized for 1440x900 above-the-fold */
.chat-frame {
	position: relative;
	min-inline-size: 0;
	block-size: min(41.5rem, calc(100dvh - 13rem));
	min-block-size: 37rem;
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-2xl);
	background: var(--ts-surface);
	box-shadow: var(--ts-shadow-100);
	overflow: hidden;
}
.chat-frame__header {
	display: flex;
	flex: none;
	align-items: center;
	gap: var(--ts-space-2-5);
	min-block-size: 3rem;
	padding-inline: var(--ts-space-4);
	border-block-end: 1px solid var(--ts-border-subtle);
	background: var(--ts-surface);
}
.chat-frame__avatar {
	display: grid;
	place-items: center;
	flex: none;
}
.chat-frame__identity {
	display: flex;
	align-items: baseline;
	gap: var(--ts-space-2);
	flex: 1;
	min-inline-size: 0;
}
.chat-frame__identity strong {
	color: var(--ts-text-emphasis);
	font-size: var(--ts-text-sm-font-size);
	font-weight: 600;
}
.chat-frame__identity small {
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-xs-font-size);
}
.chat-frame__scripted {
	padding-block: var(--ts-space-0-5);
	padding-inline: var(--ts-space-2-5);
	border-radius: var(--ts-radius-full);
	background: var(--ts-surface-tertiary);
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-2xs-font-size);
	font-weight: 500;
}

/* Scrollable thread with dedicated inline-end pin rail */
.chat-frame__log {
	flex: 1 1 auto;
	min-block-size: 0;
	overflow-y: auto;
	padding-block: var(--ts-space-3);
	padding-inline: var(--ts-space-4) var(--ts-space-10);
}
.chat-frame__log-content {
	gap: var(--ts-space-2-5);
	max-inline-size: none;
}
.chat-frame__user {
	padding: var(--ts-space-1-5) var(--ts-space-4);
	font-size: var(--ts-text-sm-font-size);
	line-height: var(--ts-text-sm-line-height);
	border-end-end-radius: var(--ts-radius-xs);
}
.chat-frame__working {
	display: inline-flex;
	align-items: center;
	gap: var(--ts-space-2);
	padding: var(--ts-space-2) var(--ts-space-3);
	border-radius: var(--ts-radius-lg);
	background: var(--ts-surface-secondary);
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-xs-font-size);
	align-self: flex-start;
}
.chat-frame__turn {
	display: grid;
	grid-template-columns: 1.875rem minmax(0, 1fr);
	align-items: start;
	gap: var(--ts-space-2-5);
	padding: var(--ts-space-1);
	border-radius: var(--ts-radius-xl);
}
.chat-frame__turn-rail {
	display: grid;
	justify-items: center;
	gap: var(--ts-space-2);
	padding-block-start: var(--ts-space-0-5);
}
.chat-frame__turn-rail .chat-pin {
	position: static;
	transform: none;
}
.chat-frame__turn-avatar {
	display: grid;
	place-items: center;
}
.chat-frame__turn-body {
	display: grid;
	gap: var(--ts-space-2);
	min-inline-size: 0;
}
.chat-frame__prose {
	margin: 0;
	color: var(--ts-text);
	font-size: var(--ts-text-sm-font-size);
	line-height: var(--ts-text-sm-line-height);
}

/* Compact step rows */
.chat-steps {
	min-inline-size: 0;
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-xl);
	background: var(--ts-surface);
}
.chat-steps__head {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: var(--ts-space-2);
	padding: var(--ts-space-1-5) var(--ts-space-3);
	border-start-start-radius: inherit;
	border-start-end-radius: inherit;
	background: var(--ts-surface-secondary);
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-xs-font-size);
	font-weight: 500;
}
.chat-steps__done,
.chat-steps__duration {
	display: inline-flex;
	align-items: center;
	gap: var(--ts-space-1);
	color: var(--ts-success-text);
	font-size: var(--ts-text-xs-font-size);
	font-weight: 500;
	font-variant-numeric: tabular-nums;
}
.chat-steps__done::before,
.chat-steps__duration::before {
	content: "";
	inline-size: var(--ts-space-1-5);
	block-size: var(--ts-space-1-5);
	border-radius: var(--ts-radius-full);
	background: var(--ts-success-solid);
}
.chat-steps__row {
	align-items: center;
	padding: var(--ts-space-1) var(--ts-space-3);
	border-block-start: 1px solid var(--ts-border-subtle);
	font-size: var(--ts-text-xs-font-size);
}
.chat-steps__content {
	display: grid;
	grid-template-columns: minmax(0, 1fr) 10.5ch max-content;
	align-items: center;
	gap: var(--ts-space-3);
}
.chat-steps__content .ts-chat__response-id {
	margin: 0;
	font-size: var(--ts-text-2xs-font-size);
}

/* OpenUI Launch plan block */
.chat-plan {
	min-inline-size: 0;
	border: 1px solid var(--ts-border);
	border-radius: var(--ts-radius-xl);
	background: var(--ts-surface);
}
.chat-plan__head {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: var(--ts-space-2);
	padding: var(--ts-space-2) var(--ts-space-3);
	border-block-end: 1px solid var(--ts-border-subtle);
}
.chat-plan__head h2 {
	margin: 0;
	color: var(--ts-text-emphasis);
	font-size: var(--ts-text-sm-font-size);
	font-weight: 600;
}
.chat-plan__tag {
	padding-block: var(--ts-space-0-5);
	padding-inline: var(--ts-space-2);
	border-radius: var(--ts-radius-full);
	background: var(--ts-info-surface);
	color: var(--ts-info-surface-text);
	font-size: var(--ts-text-2xs-font-size);
	font-weight: 600;
}
.chat-plan__fields {
	display: grid;
}
.chat-plan__row {
	display: grid;
	grid-template-columns: minmax(0, 1fr) minmax(0, 1.25fr);
	align-items: center;
	gap: var(--ts-space-2) var(--ts-space-4);
	min-block-size: 2.5rem;
	padding: var(--ts-space-1) var(--ts-space-3);
	border-block-end: 1px solid var(--ts-border-subtle);
}
.chat-plan__label {
	color: var(--ts-text);
	font-size: var(--ts-text-xs-font-size);
	font-weight: 500;
}
.chat-plan__input {
	block-size: var(--ts-control-sm);
	font-size: var(--ts-text-xs-font-size);
}
.chat-plan__switch,
.chat-plan__seg {
	justify-self: end;
}
.chat-plan__seg .ts-segmented-control__item {
	min-block-size: var(--ts-control-2xs);
	padding-inline: var(--ts-space-2-5);
	font-size: var(--ts-text-xs-font-size);
}
.chat-plan__actions {
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	justify-content: flex-end;
	gap: var(--ts-space-2);
	padding: var(--ts-space-2) var(--ts-space-3);
	border-end-start-radius: inherit;
	border-end-end-radius: inherit;
	background: var(--ts-surface-secondary);
}
.chat-plan__btns {
	display: inline-flex;
	align-items: center;
	gap: var(--ts-space-2);
}
.chat-plan__locked-msg {
	margin-inline-end: auto;
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-2xs-font-size);
}
.chat-plan.is-locked .chat-plan__fields {
	opacity: 0.72;
}

/* Pinned composer at bottom of chat frame */
.chat-frame__compose {
	flex: none;
	padding-block: var(--ts-space-2) var(--ts-space-2-5);
	padding-inline: var(--ts-space-4) var(--ts-space-10);
	border-block-start: 1px solid var(--ts-border-subtle);
	background: var(--ts-surface);
}
.chat-frame__suggestions {
	display: flex;
	flex-wrap: wrap;
	gap: var(--ts-space-1-5);
	margin-block-end: var(--ts-space-1-5);
}
.chat-frame__sugg {
	block-size: var(--ts-control-2xs);
	padding-inline: var(--ts-space-2-5);
	font-size: var(--ts-text-xs-font-size);
	color: var(--ts-text-secondary);
}
.chat-frame__composer {
	align-items: center;
	inline-size: 100%;
	max-inline-size: none;
	margin: 0;
	padding: var(--ts-space-1) var(--ts-space-1-5);
	padding-inline-start: var(--ts-space-4);
	box-shadow: none;
	border-radius: var(--ts-radius-full);
}
.chat-frame__composer-input {
	flex: 1;
	min-inline-size: 0;
	border: 0;
	background: transparent;
	color: var(--ts-text-emphasis);
	font-family: var(--ts-font-sans);
	font-size: var(--ts-text-sm-font-size);
	outline: none;
}
.chat-frame__composer-input::placeholder {
	color: var(--ts-text-tertiary);
}
.chat-frame__send {
	inline-size: var(--ts-control-sm);
	block-size: var(--ts-control-sm);
	padding: 0;
	display: grid;
	place-items: center;
	flex: none;
}
.chat-frame__send svg {
	inline-size: var(--ts-icon-xs);
	block-size: var(--ts-icon-xs);
}

/* Numbered annotation pins aligned cleanly in the inline-end gutter */
.chat-annotated {
	position: relative;
	transition: outline-color var(--ts-duration-basic) var(--ts-ease-basic), background-color var(--ts-duration-basic) var(--ts-ease-basic);
}
.chat-pin {
	position: absolute;
	inset-block-start: var(--ts-space-1-5);
	inset-inline-end: calc(-1 * (var(--ts-space-6) + var(--ts-space-1-5)));
	z-index: 4;
	display: inline-grid;
	place-items: center;
	inline-size: 1.375rem;
	block-size: 1.375rem;
	padding: 0;
	border: 1px solid var(--ts-border);
	border-radius: var(--ts-radius-full);
	background: var(--ts-surface);
	color: var(--ts-text-secondary);
	font-family: var(--ts-font-sans);
	font-size: var(--ts-text-2xs-font-size);
	font-weight: 600;
	font-variant-numeric: tabular-nums;
	cursor: pointer;
	box-shadow: var(--ts-shadow-100);
	transition:
		background-color var(--ts-duration-basic) var(--ts-ease-basic),
		border-color var(--ts-duration-basic) var(--ts-ease-basic),
		color var(--ts-duration-basic) var(--ts-ease-basic),
		transform var(--ts-duration-press) var(--ts-ease-basic);
}
.chat-plan__fields > .chat-pin,
.chat-plan__actions > .chat-pin {
	inset-block-start: 50%;
	transform: translateY(-50%);
}
.chat-frame__compose > .chat-pin {
	inset-block-start: var(--ts-space-2-5);
	inset-inline-end: var(--ts-space-2-5);
}
.chat-pin:hover,
.chat-pin:focus-visible,
.chat-pin.is-active {
	background: var(--ts-ring);
	border-color: var(--ts-ring);
	color: var(--ts-gray-0);
	outline: none;
}
.chat-pin:focus-visible {
	outline: 2px solid var(--ts-ring);
	outline-offset: 2px;
}

/* Highlight ring on annotated chat regions */
.chat-annotated.is-highlighted {
	outline: 2px solid var(--ts-ring);
	outline-offset: 2px;
	border-radius: var(--ts-radius-lg);
}

/* Pure CSS :has() fallback for hover/focus without JS */
.chat-workspace:has([data-guide-item="reply"]:is(:hover, :focus-within)) [data-part-target="reply"],
.chat-workspace:has([data-guide-item="steps"]:is(:hover, :focus-within)) [data-part-target="steps"],
.chat-workspace:has([data-guide-item="plan"]:is(:hover, :focus-within)) [data-part-target="plan"],
.chat-workspace:has([data-guide-item="fields"]:is(:hover, :focus-within)) [data-part-target="fields"],
.chat-workspace:has([data-guide-item="approval"]:is(:hover, :focus-within)) [data-part-target="approval"],
.chat-workspace:has([data-guide-item="composer"]:is(:hover, :focus-within)) [data-part-target="composer"] {
	outline: 2px solid var(--ts-ring);
	outline-offset: 2px;
	border-radius: var(--ts-radius-lg);
}
.chat-workspace:has([data-guide-item="reply"]:is(:hover, :focus-within)) [data-pin="reply"],
.chat-workspace:has([data-guide-item="steps"]:is(:hover, :focus-within)) [data-pin="steps"],
.chat-workspace:has([data-guide-item="plan"]:is(:hover, :focus-within)) [data-pin="plan"],
.chat-workspace:has([data-guide-item="fields"]:is(:hover, :focus-within)) [data-pin="fields"],
.chat-workspace:has([data-guide-item="approval"]:is(:hover, :focus-within)) [data-pin="approval"],
.chat-workspace:has([data-guide-item="composer"]:is(:hover, :focus-within)) [data-pin="composer"] {
	background: var(--ts-ring);
	border-color: var(--ts-ring);
	color: var(--ts-gray-0);
}

/* Sticky "In this screen" guide */
.chat-guide-card {
	position: sticky;
	inset-block-start: calc(3.75rem + var(--ts-space-4));
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-2xl);
	background: var(--ts-surface);
	padding: var(--ts-space-4);
}
.chat-guide-card__head {
	display: flex;
	align-items: baseline;
	justify-content: space-between;
	gap: var(--ts-space-2);
	margin-block-end: var(--ts-space-3);
}
.chat-guide-card__head h2 {
	margin: 0;
	color: var(--ts-text-emphasis);
	font-size: var(--ts-text-sm-font-size);
	font-weight: 600;
}
.chat-guide-card__hint {
	color: var(--ts-text-tertiary);
	font-size: var(--ts-text-2xs-font-size);
}
.chat-guide-list {
	margin: 0;
	padding: 0;
	list-style: none;
	display: grid;
	gap: var(--ts-space-1);
}
.chat-guide-item {
	display: grid;
	grid-template-columns: 1.5rem minmax(0, 1fr);
	gap: var(--ts-space-2-5);
	padding: var(--ts-space-2);
	border: 1px solid transparent;
	border-radius: var(--ts-radius-lg);
	cursor: pointer;
	transition:
		background-color var(--ts-duration-basic) var(--ts-ease-basic),
		border-color var(--ts-duration-basic) var(--ts-ease-basic);
}
.chat-guide-item:hover,
.chat-guide-item:focus-visible,
.chat-guide-item.is-active {
	background: var(--ts-surface-secondary);
	border-color: var(--ts-border);
	outline: none;
}
.chat-guide-item:focus-visible {
	outline: 2px solid var(--ts-ring);
	outline-offset: 2px;
}
.chat-guide-item__num {
	display: inline-grid;
	place-items: center;
	align-self: start;
	inline-size: 1.375rem;
	block-size: 1.375rem;
	margin-block-start: var(--ts-space-0-5);
	border-radius: var(--ts-radius-full);
	background: var(--ts-surface-tertiary);
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-2xs-font-size);
	font-weight: 600;
	font-variant-numeric: tabular-nums;
	transition:
		background-color var(--ts-duration-basic) var(--ts-ease-basic),
		color var(--ts-duration-basic) var(--ts-ease-basic);
}
.chat-guide-item:hover .chat-guide-item__num,
.chat-guide-item:focus-visible .chat-guide-item__num,
.chat-guide-item.is-active .chat-guide-item__num {
	background: var(--ts-ring);
	color: var(--ts-gray-0);
}
.chat-guide-item__body {
	min-inline-size: 0;
}
.chat-guide-item__links {
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	gap: var(--ts-space-1);
}
.chat-guide-item__links a {
	color: var(--ts-text-emphasis);
	font-size: var(--ts-text-sm-font-size);
	font-weight: 500;
	text-decoration: none;
	text-underline-offset: var(--ts-space-0-5);
}
.chat-guide-item__links a:hover {
	color: var(--ts-link);
	text-decoration: underline;
}
.chat-guide-item__sep {
	color: var(--ts-text-tertiary);
	font-size: var(--ts-text-xs-font-size);
}
.chat-guide-item__body p {
	margin: var(--ts-space-0-5) 0 0;
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-xs-font-size);
	line-height: var(--ts-text-xs-line-height);
}
.chat-guide-card__foot {
	margin-block-start: var(--ts-space-3);
	padding-block-start: var(--ts-space-3);
	border-block-start: 1px solid var(--ts-border-subtle);
}
.chat-guide-card__browse {
	display: inline-flex;
	align-items: center;
	gap: var(--ts-space-1-5);
	color: var(--ts-text-emphasis);
	font-size: var(--ts-text-sm-font-size);
	font-weight: 500;
	text-decoration: none;
}
.chat-guide-card__browse:hover {
	color: var(--ts-link);
}

/* Mobile horizontal chip row (hidden on desktop) */
.chat-guide-mobile {
	display: none;
}

/* Replay motion states */
[data-replay-stage],
[data-replay-step],
[data-replay-line] {
	transition:
		opacity var(--ts-duration-enter) var(--ts-ease-enter),
		transform var(--ts-duration-enter) var(--ts-ease-enter);
}
.is-replay-hidden {
	opacity: 0;
	transform: translateY(var(--ts-space-2));
	pointer-events: none;
}
.is-replay-fade {
	opacity: 0.25;
}
.ts-button:active {
	transform: scale(0.97);
	transition: transform var(--ts-duration-press) var(--ts-ease-basic);
}

/* Motion and replay documentation section (D36) */
.chat-motion {
	margin-block-start: var(--ts-space-10);
	padding-block-start: var(--ts-space-8);
	border-block-start: 1px solid var(--ts-border-subtle);
	display: grid;
	gap: var(--ts-space-5);
}
.chat-motion__head {
	display: flex;
	flex-wrap: wrap;
	align-items: flex-end;
	justify-content: space-between;
	gap: var(--ts-space-4);
}
.chat-motion__eyebrow {
	margin: 0 0 var(--ts-space-1);
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-xs-font-size);
	font-weight: 600;
}
.chat-motion__head h2 {
	margin: 0;
	color: var(--ts-text-emphasis);
	font-size: var(--ts-heading-lg-font-size);
	line-height: var(--ts-heading-lg-line-height);
	letter-spacing: var(--ts-heading-lg-letter-spacing);
}
.chat-motion__lead {
	margin: var(--ts-space-1-5) 0 0;
	max-inline-size: 62ch;
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-sm-font-size);
}
.chat-motion__actions {
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	gap: var(--ts-space-3);
}
.chat-motion__toggle {
	display: inline-flex;
	align-items: center;
	gap: var(--ts-space-2);
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-xs-font-size);
	font-weight: 500;
	cursor: pointer;
}
.motion-stages {
	display: grid;
	grid-template-columns: repeat(4, minmax(0, 1fr));
	gap: var(--ts-space-3);
}
.motion-stage {
	display: grid;
	align-content: start;
	gap: var(--ts-space-1-5);
	padding: var(--ts-space-4);
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-xl);
	background: var(--ts-surface);
	transition:
		border-color var(--ts-duration-basic) var(--ts-ease-basic),
		box-shadow var(--ts-duration-basic) var(--ts-ease-basic);
}
.motion-stage.is-active {
	border-color: var(--ts-ring);
	box-shadow: 0 0 0 1px var(--ts-ring);
}
.motion-stage__top {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: var(--ts-space-2);
}
.motion-stage__step {
	color: var(--ts-text-tertiary);
	font-size: var(--ts-text-xs-font-size);
	font-weight: 600;
	font-variant-numeric: tabular-nums;
}
.motion-stage__timing {
	padding: var(--ts-space-0-5) var(--ts-space-2);
	border-radius: var(--ts-radius-full);
	background: var(--ts-surface-secondary);
	color: var(--ts-text-secondary);
	font-family: var(--ts-font-mono);
	font-size: var(--ts-text-2xs-font-size);
}
.motion-stage h3 {
	margin: 0;
	color: var(--ts-text-emphasis);
	font-size: var(--ts-text-sm-font-size);
	font-weight: 600;
}
.motion-stage p {
	margin: 0;
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-xs-font-size);
	line-height: var(--ts-text-xs-line-height);
}
.motion-table-wrap {
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-xl);
	background: var(--ts-surface);
	overflow-x: auto;
}
.motion-table {
	inline-size: 100%;
	border-collapse: collapse;
	text-align: start;
	font-size: var(--ts-text-xs-font-size);
}
.motion-table th,
.motion-table td {
	padding: var(--ts-space-3) var(--ts-space-4);
	border-block-end: 1px solid var(--ts-border-subtle);
	vertical-align: top;
}
.motion-table thead th {
	background: var(--ts-surface-secondary);
	color: var(--ts-text-secondary);
	font-weight: 600;
}
.motion-table tbody tr:last-child td {
	border-block-end: 0;
}
.motion-table td strong {
	color: var(--ts-text-emphasis);
	font-weight: 600;
}
.motion-table td code {
	font-family: var(--ts-font-mono);
	font-size: var(--ts-text-2xs-font-size);
	color: var(--ts-text-secondary);
}

/* Reduced motion */
@media (prefers-reduced-motion: reduce) {
	[data-replay-stage],
	[data-replay-step],
	[data-replay-line],
	.chat-annotated,
	.chat-pin,
	.chat-guide-item,
	.motion-stage {
		transition: opacity var(--ts-duration-basic) linear;
	}
	.is-replay-hidden {
		transform: none;
	}
	.ts-button:active {
		transform: none;
	}
}
.is-reduced-motion [data-replay-stage],
.is-reduced-motion [data-replay-step],
.is-reduced-motion [data-replay-line],
.is-reduced-motion .ts-button:active {
	transform: none;
	transition: opacity var(--ts-duration-basic) linear;
}

/* Tablet and phone collapse (<= 900px) */
@media (max-width: 56.25rem) {
	.chat-hero {
		grid-template-columns: minmax(0, 1fr);
		align-items: start;
	}
	.chat-workspace {
		grid-template-columns: minmax(0, 1fr);
		gap: var(--ts-space-3);
	}
	.chat-guide-card {
		display: none;
	}
	.chat-guide-mobile {
		display: grid;
		gap: var(--ts-space-2);
		position: sticky;
		inset-block-start: 3.75rem;
		z-index: 12;
		padding-block: var(--ts-space-2);
		background: var(--ts-canvas);
	}
	.chat-guide-mobile__chips {
		display: flex;
		gap: var(--ts-space-1-5);
		overflow-x: auto;
		scrollbar-width: none;
		padding-block: var(--ts-space-0-5);
	}
	.chat-guide-chip {
		display: inline-flex;
		align-items: center;
		gap: var(--ts-space-1-5);
		flex: none;
		padding: var(--ts-space-1) var(--ts-space-2-5);
		border: 1px solid var(--ts-border-subtle);
		border-radius: var(--ts-radius-full);
		background: var(--ts-surface);
		color: var(--ts-text);
		font-family: var(--ts-font-sans);
		font-size: var(--ts-text-xs-font-size);
		font-weight: 500;
		white-space: nowrap;
		cursor: pointer;
	}
	.chat-guide-chip.is-active {
		border-color: var(--ts-ring);
		background: var(--ts-surface-secondary);
		color: var(--ts-text-emphasis);
	}
	.chat-guide-chip__num {
		display: inline-grid;
		place-items: center;
		inline-size: 1.125rem;
		block-size: 1.125rem;
		border-radius: var(--ts-radius-full);
		background: var(--ts-surface-tertiary);
		color: var(--ts-text-secondary);
		font-size: var(--ts-text-2xs-font-size);
		font-weight: 600;
	}
	.chat-guide-chip.is-active .chat-guide-chip__num {
		background: var(--ts-ring);
		color: var(--ts-gray-0);
	}
	.chat-guide-mobile__detail {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: var(--ts-space-2);
		padding: var(--ts-space-2-5) var(--ts-space-3);
		border: 1px solid var(--ts-border);
		border-radius: var(--ts-radius-xl);
		background: var(--ts-surface);
		box-shadow: var(--ts-shadow-100);
	}
	.chat-guide-mobile__detail[hidden] {
		display: none;
	}
	.chat-guide-mobile__detail-body {
		display: grid;
		gap: var(--ts-space-0-5);
		min-inline-size: 0;
	}
	.chat-guide-mobile__detail-links a {
		color: var(--ts-link);
		font-size: var(--ts-text-xs-font-size);
		font-weight: 600;
		text-decoration: none;
	}
	.chat-guide-mobile__detail-body p {
		margin: 0;
		color: var(--ts-text-secondary);
		font-size: var(--ts-text-xs-font-size);
	}
	.chat-guide-mobile__close {
		all: unset;
		display: grid;
		place-items: center;
		inline-size: var(--ts-control-2xs);
		block-size: var(--ts-control-2xs);
		border-radius: var(--ts-radius-full);
		color: var(--ts-text-secondary);
		cursor: pointer;
	}
	.motion-stages {
		grid-template-columns: repeat(2, minmax(0, 1fr));
	}
}

/* Phone 390px polish */
@media (max-width: 35rem) {
	.chat-main {
		padding-block: var(--ts-space-3) var(--ts-space-8);
	}
	.chat-hero h1 {
		font-size: var(--ts-heading-lg-font-size);
		line-height: var(--ts-heading-lg-line-height);
	}
	.chat-frame {
		block-size: auto;
		min-block-size: 0;
	}
	.chat-frame__scripted {
		display: none;
	}
	.chat-frame__log {
		padding-block: var(--ts-space-3);
		padding-inline: var(--ts-space-2-5) var(--ts-space-10);
	}
	.chat-frame__turn {
		grid-template-columns: 1.5rem minmax(0, 1fr);
		gap: var(--ts-space-2);
	}
	.chat-frame__turn-avatar svg {
		inline-size: 24px;
		block-size: 24px;
	}
	.chat-steps__content {
		grid-template-columns: minmax(0, 1fr) max-content;
		gap: var(--ts-space-0-5) var(--ts-space-2);
	}
	.chat-steps__content .ts-chat__response-id {
		grid-column: 1;
		grid-row: 2;
	}
	.chat-steps__duration {
		grid-column: 2;
		grid-row: 1 / 3;
	}
	.chat-plan__row {
		grid-template-columns: minmax(0, 1fr);
		gap: var(--ts-space-1-5);
	}
	.chat-plan__switch,
	.chat-plan__seg {
		justify-self: start;
	}
	.chat-plan__actions {
		justify-content: flex-start;
	}
	.chat-frame__compose {
		padding-block: var(--ts-space-2-5);
		padding-inline: var(--ts-space-3) var(--ts-space-10);
	}
	.motion-stages {
		grid-template-columns: minmax(0, 1fr);
	}
	.motion-table th,
	.motion-table td {
		padding: var(--ts-space-2) var(--ts-space-2-5);
	}
}
`;

function body(locale, theme) {
	return `${siteHeader({ locale, theme, active: "chat" })}
<main id="main" class="site-wrap chat-main">
	${heroSection(locale, theme)}
	${mobileGuideBar(locale)}
	<div class="chat-workspace">
		${chatFrame(locale)}
		${guideAside(locale)}
	</div>
	${motionSection(locale)}
</main>
${siteFooter({ locale })}
${interactionScript(locale)}`;
}

const out = (name) => new URL(name, import.meta.url);
for (const [locale, theme] of [
	["en", "light"],
	["en", "dark"],
	["ar", "light"],
]) {
	writeFileSync(
		out(`chat-page-${locale}-${theme}.html`),
		page({
			title: `${copy[locale].pageTitle} (${locale}, ${theme})`,
			locale,
			theme,
			css,
			body: body(locale, theme),
		}),
	);
}
