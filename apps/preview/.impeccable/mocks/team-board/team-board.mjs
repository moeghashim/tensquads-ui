// Team board design comp (v0.5-team-board 001, D37). Run: node apps/preview/.impeccable/mocks/team-board/team-board.mjs
// Writes team-board-{en-light,en-dark,ar-light}.html. Library and template CSS are inlined from the repository.
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { fmt, icon, page, R } from "../date-range/kit.mjs";

const SRC = `${R}/packages/ui/src/squadmates`;
const tmp = mkdtempSync(`${tmpdir()}/team-board-`);
for (const f of ["mascots", "roster", "draw"]) {
	writeFileSync(`${tmp}/${f}.ts`, readFileSync(`${SRC}/${f}.ts`, "utf8").replaceAll('.js"', '.ts"'));
}
const { squadmateMarkup } = await import(`${tmp}/draw.ts`);
const { SQUADMATES } = await import(`${tmp}/roster.ts`);
const BY = Object.fromEntries(SQUADMATES.map((m) => [m.name.toLowerCase(), m]));

let uid = 0;
const mate = (slug, size, state = "idle") => {
	const n = ++uid;
	return squadmateMarkup(BY[slug].id, state, size).replaceAll(`sm-${slug}-`, `sm-${slug}${n}-`);
};

const AR_NAMES = {
	petra: "بترا",
	pisa: "بيزا",
	kyoto: "كيوتو",
	rio: "ريو",
	zurich: "زيورخ",
	giza: "الجيزة",
};
const mateName = (slug, l) => (l === "ar" ? AR_NAMES[slug] : BY[slug].name);
const num = (n, l) => fmt.num(n, l);
const pct = (n, l) => new Intl.NumberFormat(l === "ar" ? "ar-EG-u-nu-arab" : "en-US", { style: "percent" }).format(n / 100);
const bdi = (s) => `<bdi dir="ltr">${s}</bdi>`;
const tok = (s) => `<code class="spec-code" dir="ltr">${s}</code>`;

// Minimal monochrome portrait data URI for the image Avatar specimen (no external network, no stock art).
const portraitSvg = encodeURIComponent(
	'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#dfdfdf"/><circle cx="32" cy="25" r="11" fill="#767676"/><path d="M14 58c2-11 10-17 18-17s16 6 18 17" fill="#5d5d5d"/></svg>',
);
const PORTRAIT_SRC = `data:image/svg+xml,${portraitSvg}`;

const ico = {
	check: '<svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 8.5 6.5 11.5 12.5 4.5"/></svg>',
	pause: '<svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M5.5 3.5v9M10.5 3.5v9"/></svg>',
	play: '<svg aria-hidden="true" viewBox="0 0 16 16" fill="currentColor"><path d="M5 3.5 12.5 8 5 12.5z"/></svg>',
	alert: '<svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="8" r="6"/><path d="M8 5v3.5M8 11h.01"/></svg>',
	retry: '<svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M13 8a5 5 0 1 1-1.4-3.5L13 6m0-3v3h-3"/></svg>',
	send: '<svg aria-hidden="true" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 14V4m-4.5 4.5L9 4l4.5 4.5"/></svg>',
	at: '<svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="8" r="2.6"/><path d="M10.6 8v.8a1.9 1.9 0 0 0 3.8 0V8a6.4 6.4 0 1 0-2.4 5"/></svg>',
	menu: '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
	sliders: '<svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M2.5 4h11M2.5 8h11M2.5 12h11"/><circle cx="5.5" cy="4" r="1.4" fill="currentColor"/><circle cx="10.5" cy="8" r="1.4" fill="currentColor"/><circle cx="7" cy="12" r="1.4" fill="currentColor"/></svg>',
	ship: '<svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8h10M9.5 4.5 13 8l-3.5 3.5"/></svg>',
};

const copy = {
	en: {
		eyebrow: "v0.5 · Team board",
		boardTitle: "Team board",
		boardLead:
			"People and squadmates in one live thread, with the active work pane beside it at 1024 px and up. On phones the live work pane moves into a tab. Built from tensquads tokens and library patterns.",
		workspace: "Store workspace",
		brandMark: "S",
		nav: ["Overview", "Team board", "Orders", "Rules", "Chat"],
		squad: "Your squad",
		squadmates: [
			["petra", "Squad lead", "idle"],
			["pisa", "Orders", "running"],
			["kyoto", "Support", "done"],
			["zurich", "Finance", "blocked"],
			["giza", "Inventory", "escalated"],
		],
		user: ["Moe Ghashim", "Store owner"],
		pageTitle: "Team board",
		pageSubtitle: "Order fulfillment · People and squadmates working in one thread",
		onlineCount: "6 online",
		boardSettings: "Board rules",
		tabs: ["Thread", "Live work"],
		threadTitle: "Order fulfillment",
		activeRunsBadge: "2 active runs",
		via: (name) => `via ${name}`,
		people: {
			moe: { name: "Moe Ghashim", short: "Moe", initials: "MG", role: "Store owner" },
			yousef: { name: "Yousef Nasser", short: "Yousef", initials: "YN", role: "Operations" },
		},
		times: {
			t1: "09:42",
			t2: "09:42",
			t3: "09:45",
			t4: "09:46",
			elapsedWorking: "00:18",
			elapsedDone: "00:11",
			elapsedPaused: "01:24",
			elapsedFailed: "00:42",
		},
		messages: {
			m1: `Order ${bdi("#1044")} is flagged for express dispatch. <span class="tb-mention">@Pisa</span> check stock with Giza and prepare the shipment label.`,
			m2: `Checking Riyadh stock for order ${bdi("#1044")} and requesting the express courier waybill.`,
			m3: `Thanks. <span class="tb-mention">@Kyoto</span> check whether the customer asked for gift wrapping on ${bdi("#1044")}.`,
			m4: `Checked the support inbox. No gift wrap was requested; the dispatch confirmation is ready to ship.`,
		},
		runs: {
			working: {
				agent: "pisa",
				state: "working",
				badge: "Working",
				title: "Prepare express dispatch",
				progressLabel: "3 of 5 steps",
				pct: 60,
				steps: [
					["done", "Verify payment capture for #1044"],
					["done", "Confirm 4 units in Riyadh warehouse"],
					["active", "Request Aramex express waybill"],
					["pending", "Attach waybill to order #1044"],
					["pending", "Send tracking link to customer"],
				],
				action: "Pause",
			},
			done: {
				agent: "kyoto",
				state: "done",
				badge: "Done",
				title: "Draft dispatch confirmation",
				progressLabel: "3 of 3 steps",
				pct: 100,
				steps: [
					["done", "Read customer thread for #1044"],
					["done", "Confirm no gift wrap requested"],
					["done", "Prepare English and Arabic receipt"],
				],
				primaryAction: "Ship",
				secondaryAction: "View draft",
			},
			paused: {
				agent: "zurich",
				state: "paused",
				badge: "Paused",
				title: "Reconcile Mada settlement batch",
				note: `Waiting for Moe to confirm ${fmt.sar(14280, "en")} payout.`,
				steps: [
					["done", "Match 38 captured orders"],
					["paused", "Confirm settlement payout threshold"],
				],
				action: "Resume",
			},
			failed: {
				agent: "giza",
				state: "failed",
				badge: "Failed",
				title: "Sync Riyadh warehouse stock",
				error: `Warehouse connector timed out on ${bdi("SKU-4412")} (${bdi("504")}).`,
				steps: [
					["done", "Fetch stock delta for 24 SKUs"],
					["failed", `Push inventory lock for ${bdi("SKU-4412")}`],
				],
				action: "Retry",
			},
		},
		composer: {
			value: "Check the courier cutoff with ",
			mention: "@Pi",
			placeholder: "Message the team or @mention a squadmate",
			sendLabel: "Send message",
			mentionHeading: "Mention",
			suggestions: [
				{ kind: "mate", slug: "pisa", name: "Pisa", meta: "Orders", active: true },
				{ kind: "mate", slug: "petra", name: "Petra", meta: "Squad lead" },
				{ kind: "mate", slug: "kyoto", name: "Kyoto", meta: "Support" },
				{ kind: "mate", slug: "giza", name: "Giza", meta: "Inventory" },
				{ kind: "person", initials: "YN", name: "Yousef Nasser", meta: "Online" },
			],
		},
		workPane: {
			title: "Live work",
			subtitle: "Runs needing attention or in progress",
			timelineTitle: "Run timeline",
			timelineSubtitle: `Pisa · ${bdi("run-408")}`,
			events: [
				["default", "Run invoked", "Pisa via Moe", "09:42:01"],
				["success", "Payment verified", "Mada •• 4421 captured", "09:42:04"],
				["success", "Stock reserved", "4 units locked with Giza", "09:42:09"],
				["warning", "Courier API retry", "Rate limit, retried after 2 s", "09:42:14"],
				["info", "Generating waybill", "Aramex express label", "09:42:18"],
			],
		},
		toast: {
			title: "Dispatch confirmation shipped",
			body: `Sent to customer for order ${bdi("#1044")}.`,
			action: "Undo",
			close: "Dismiss notice",
		},
		mobileSection: {
			title: "Phone layout: Live work tab and Run timeline sheet",
			tabLabel: "Live work tab",
			sheetLabel: "Run timeline sheet (on tap)",
			closeSheet: "Close run timeline",
			notesTitle: "Layout, interaction and motion notes (D36, D37)",
			notes: [
				"At 1024 px and up, the thread and the live work pane sit side by side. Below 1024 px, a segmented tab bar switches between Thread and Live work without losing scroll position.",
				"On phones, tapping any run in Live work opens its Run timeline in a bottom sheet over the tab.",
				"AvatarStack shows a presence dot on every avatar so online and away states stay visible at a glance.",
				"Attribution (“Pisa via Moe”) sits next to the squadmate name on invoked runs so everyone sees who started the work. Existing Chat output stays unchanged when attribution is omitted.",
				"AgentRun uses the D36 drawn-mark recipe when each step completes, icon swap on state badge transitions, and press scale 0.97 on Ship, Pause, Resume and Retry.",
				"Only one squadmate animates at a time in the board (D33). Reduced motion replaces movement with a fade.",
			],
		},
		specimensTitle: "Component specimens",
		specimensLead: "Each new component from v0.5-team-board shown alone with its states and D36 motion recipe.",
		spec: {
			avatar: {
				title: "Avatar",
				variants: ["Image", "Squadmate", "Initials"],
				presence: [
					["online", "Online"],
					["away", "Away"],
					["offline", "Offline"],
				],
				sizes: ["24 px", "32 px", "40 px"],
				motion: `D36 motion: presence dot changes with icon swap (scale 0.5 → 1, fade, ${tok("--ts-duration-basic")} ${tok("--ts-ease-pop")}). Reduced motion: fade only.`,
			},
			avatarStack: {
				title: "AvatarStack",
				labels: ["With presence and overflow", "Compact"],
				motion: `D36 motion: inline hover spread uses ${tok("--ts-duration-basic")} ${tok("--ts-ease-move")} and mirrors in RTL. Reduced motion: static.`,
			},
			progress: {
				title: "Progress",
				labels: ["Determinate (60%)", "Complete (100%)", "Error (40%)", "Indeterminate"],
				motion: `D36 motion: determinate fill transitions inline-size (${tok("--ts-duration-enter")} ${tok("--ts-ease-move")}). Indeterminate sweeps along the inline axis (mirrors in RTL). Reduced motion: static bar with text value.`,
			},
			timeline: {
				title: "Timeline",
				motion: `D36 motion: appended events enter with ${tok("--ts-duration-enter")} ${tok("--ts-ease-enter")} and ${tok("--ts-stagger")} (40 ms) per item. Reduced motion: fade only.`,
			},
			toast: {
				title: "Toast",
				items: [
					["default", "Rule updated", "Express cutoff set to 14:00.", "Undo"],
					["success", "Confirmation shipped", `Sent for order ${bdi("#1044")}.`, "View"],
					["warning", "Run paused", "Zurich needs payout approval.", "Review"],
					["danger", "Stock sync failed", `Connector timeout on ${bdi("SKU-4412")}.`, "Retry"],
				],
				motion: `D36 motion: enters and exits via UI SDK ${tok("data-starting-style")} / ${tok("data-ending-style")} (${tok("--ts-duration-enter")} ${tok("--ts-ease-enter")} / ${tok("--ts-duration-exit")} ${tok("--ts-ease-exit-snappy")}). Action press: scale 0.97 (${tok("--ts-duration-press")}).`,
			},
			agentRun: {
				title: "AgentRun",
				motion: `D36 motion: step checkmarks use drawn-mark stroke draw (${tok("--ts-duration-enter")} ${tok("--ts-ease-enter")}). State badge uses icon swap (${tok("--ts-ease-pop")}). Action buttons use press scale 0.97 (${tok("--ts-duration-press")}).`,
			},
		},
	},
	ar: {
		eyebrow: "v0.5 · لوحة الفريق",
		boardTitle: "لوحة الفريق",
		boardLead:
			"أشخاص وأعضاء الفريق في محادثة مباشرة واحدة، وبجانبها لوحة العمل الجاري على الشاشات من ١٠٢٤ بكسل فأكثر. وعلى الهاتف تنتقل لوحة العمل إلى تبويب. مبنية من رموز التصميم وأنماط المكتبة.",
		workspace: "مساحة عمل المتجر",
		brandMark: "م",
		nav: ["نظرة عامة", "لوحة الفريق", "الطلبات", "القواعد", "المحادثة"],
		squad: "فريقك",
		squadmates: [
			["petra", "قائدة الفريق", "idle"],
			["pisa", "الطلبات", "running"],
			["kyoto", "الدعم", "done"],
			["zurich", "المالية", "blocked"],
			["giza", "المخزون", "escalated"],
		],
		user: ["مو", "صاحب المتجر"],
		pageTitle: "لوحة الفريق",
		pageSubtitle: "تنفيذ الطلبات · الأشخاص وفريقك يعملون في محادثة واحدة",
		onlineCount: "٦ متصلون",
		boardSettings: "قواعد اللوحة",
		tabs: ["المحادثة", "العمل الجاري"],
		threadTitle: "تنفيذ الطلبات",
		activeRunsBadge: "مهمتان نشطتان",
		via: (name) => `عبر ${name}`,
		people: {
			moe: { name: "مو", short: "مو", initials: "مو", role: "صاحب المتجر" },
			yousef: { name: "يوسف ناصر", short: "يوسف", initials: "ين", role: "العمليات" },
		},
		times: {
			t1: "٠٩:٤٢",
			t2: "٠٩:٤٢",
			t3: "٠٩:٤٥",
			t4: "٠٩:٤٦",
			elapsedWorking: "٠٠:١٨",
			elapsedDone: "٠٠:١١",
			elapsedPaused: "٠١:٢٤",
			elapsedFailed: "٠٠:٤٢",
		},
		messages: {
			m1: `الطلب ${bdi("#1044")} محدّد للشحن السريع. <span class="tb-mention">@بيزا</span> تحقّق من المخزون مع الجيزة وجهّز بوليصة الشحن.`,
			m2: `جارٍ التحقّق من مخزون الرياض للطلب ${bdi("#1044")} وطلب بوليصة الشحن السريع.`,
			m3: `شكرًا. <span class="tb-mention">@كيوتو</span> تحقّق إن كان العميل طلب تغليف هدية للطلب ${bdi("#1044")}.`,
			m4: `تمت مراجعة رسائل الدعم. لم يُطلب تغليف هدية، ومسودة تأكيد الشحن جاهزة للإرسال.`,
		},
		runs: {
			working: {
				agent: "pisa",
				state: "working",
				badge: "قيد العمل",
				title: "تجهيز الشحن السريع",
				progressLabel: "٣ من ٥ خطوات",
				pct: 60,
				steps: [
					["done", `التحقّق من تحصيل الدفع للطلب ${bdi("#1044")}`],
					["done", "تأكيد توفر ٤ قطع في مستودع الرياض"],
					["active", "طلب بوليصة شحن سريع من أرامكس"],
					["pending", `إرفاق البوليصة بالطلب ${bdi("#1044")}`],
					["pending", "إرسال رابط التتبع إلى العميل"],
				],
				action: "إيقاف مؤقت",
			},
			done: {
				agent: "kyoto",
				state: "done",
				badge: "تم",
				title: "إعداد رسالة تأكيد الشحن",
				progressLabel: "٣ من ٣ خطوات",
				pct: 100,
				steps: [
					["done", `قراءة محادثة العميل للطلب ${bdi("#1044")}`],
					["done", "التأكّد من عدم طلب تغليف هدية"],
					["done", "تجهيز الإيصال بالعربية والإنجليزية"],
				],
				primaryAction: "إرسال",
				secondaryAction: "عرض المسودة",
			},
			paused: {
				agent: "zurich",
				state: "paused",
				badge: "متوقف مؤقتًا",
				title: "مطابقة دفعة تسوية مدى",
				note: `بانتظار تأكيد مو لصرف مبلغ ${fmt.sar(14280, "ar")}`,
				steps: [
					["done", "مطابقة ٣٨ طلبًا محصّلًا"],
					["paused", "تأكيد حد صرف التسوية"],
				],
				action: "متابعة",
			},
			failed: {
				agent: "giza",
				state: "failed",
				badge: "فشل",
				title: "مزامنة مخزون مستودع الرياض",
				error: `انتهت مهلة الاتصال بالمستودع للصنف ${bdi("SKU-4412")} (${bdi("504")}).`,
				steps: [
					["done", "جلب فروقات المخزون لـ ٢٤ صنفًا"],
					["failed", `حجز المخزون للصنف ${bdi("SKU-4412")}`],
				],
				action: "إعادة المحاولة",
			},
		},
		composer: {
			value: "تحقّق من موعد استلام الشحن مع ",
			mention: "@بي",
			placeholder: "اكتب للفريق أو أشر إلى أحد أعضاء الفريق بـ @",
			sendLabel: "إرسال الرسالة",
			mentionHeading: "إشارة",
			suggestions: [
				{ kind: "mate", slug: "pisa", name: "بيزا", meta: "الطلبات", active: true },
				{ kind: "mate", slug: "petra", name: "بترا", meta: "قائدة الفريق" },
				{ kind: "mate", slug: "kyoto", name: "كيوتو", meta: "الدعم" },
				{ kind: "mate", slug: "giza", name: "الجيزة", meta: "المخزون" },
				{ kind: "person", initials: "ين", name: "يوسف ناصر", meta: "متصل" },
			],
		},
		workPane: {
			title: "العمل الجاري",
			subtitle: "المهام الجارية أو التي تحتاج متابعة",
			timelineTitle: "الخط الزمني للمهمة",
			timelineSubtitle: `بيزا · ${bdi("run-408")}`,
			events: [
				["default", "بدء المهمة", "بيزا عبر مو", "٠٩:٤٢:٠١"],
				["success", "تأكيد الدفع", "مدى •• ٤٤٢١ محصّل", "٠٩:٤٢:٠٤"],
				["success", "حجز المخزون", "حجز ٤ قطع مع الجيزة", "٠٩:٤٢:٠٩"],
				["warning", "إعادة محاولة الشحن", "تجاوز الحد، أُعيدت بعد ثانيتين", "٠٩:٤٢:١٤"],
				["info", "إصدار البوليصة", "ملصق شحن أرامكس السريع", "٠٩:٤٢:١٨"],
			],
		},
		toast: {
			title: "تم إرسال تأكيد الشحن",
			body: `أُرسل إلى العميل للطلب ${bdi("#1044")}.`,
			action: "تراجع",
			close: "إغلاق الإشعار",
		},
		mobileSection: {
			title: "عرض الهاتف: تبويب العمل الجاري ولوحة الخط الزمني",
			tabLabel: "تبويب العمل الجاري",
			sheetLabel: "الخط الزمني في لوحة سفلية (عند النقر)",
			closeSheet: "إغلاق الخط الزمني",
			notesTitle: "ملاحظات التخطيط والتفاعل والحركة (D36, D37)",
			notes: [
				"على الشاشات من ١٠٢٤ بكسل فأكثر تظهر المحادثة ولوحة العمل الجاري جنبًا إلى جنب. وتحت ذلك يبدّل شريط تبويب بين المحادثة والعمل الجاري دون فقدان موضع التمرير.",
				"على الهاتف يفتح النقر على أي مهمة في العمل الجاري خطّها الزمني في لوحة سفلية فوق التبويب.",
				"يعرض AvatarStack نقطة حضور على كل صورة رمزية لتبقى حالات الاتصال واضحة بنظرة واحدة.",
				"يظهر نسب التشغيل («بيزا عبر مو») بجانب اسم عضو الفريق ليعرف الجميع من بدأ المهمة، دون تغيير شكل رسائل المحادثة المعتادة عند غيابه.",
				"يستخدم AgentRun وصفة رسم العلامة (D36) عند اكتمال كل خطوة، وتبديل الأيقونة عند تغيّر الشارة، ومقياس الضغط ٠٫٩٧ على أزرار الإرسال والإيقاف وإعادة المحاولة.",
				"يتحرك عضو فريق واحد فقط في اللوحة في الوقت نفسه (D33). وتستبدل الحركة المخفّضة الحركة بتلاشٍ هادئ.",
			],
		},
		specimensTitle: "عيّنات المكوّنات",
		specimensLead: "كل مكوّن جديد في v0.5-team-board معروض منفردًا مع حالاته ووصفة الحركة المعتمدة في D36.",
		spec: {
			avatar: {
				title: "Avatar",
				variants: ["صورة", "عضو فريق", "أحرف أولى"],
				presence: [
					["online", "متصل"],
					["away", "بعيد"],
					["offline", "غير متصل"],
				],
				sizes: ["٢٤ بكسل", "٣٢ بكسل", "٤٠ بكسل"],
				motion: `حركة D36: تتغيّر نقطة الحضور بوصفة تبديل الأيقونة (مقياس ${bdi("0.5 → 1")} مع تلاشي، ${tok("--ts-duration-basic")} ${tok("--ts-ease-pop")}). مع الحركة المخفّضة: تلاشي فقط.`,
			},
			avatarStack: {
				title: "AvatarStack",
				labels: ["مع حالة الحضور والعدد الإضافي", "مضغوط"],
				motion: `حركة D36: يتباعد الصف عند التمرير وفق ${tok("--ts-duration-basic")} ${tok("--ts-ease-move")} على المحور الأفقي ويعكس اتجاهه في العربية. مع الحركة المخفّضة: ثابت.`,
			},
			progress: {
				title: "Progress",
				labels: ["محدّد (٦٠٪)", "مكتمل (١٠٠٪)", "خطأ (٤٠٪)", "غير محدّد"],
				motion: `حركة D36: يتغيّر امتداد الشريط المحدّد بـ ${tok("--ts-duration-enter")} ${tok("--ts-ease-move")}. ويمر الشريط غير المحدّد بهدوء على المحور الأفقي (معكوس في العربية). مع الحركة المخفّضة: شريط ثابت مع النسبة النصية.`,
			},
			timeline: {
				title: "Timeline",
				motion: `حركة D36: تدخل الأحداث الجديدة بـ ${tok("--ts-duration-enter")} ${tok("--ts-ease-enter")} مع تأخير ${tok("--ts-stagger")} (٤٠ مللي ثانية). مع الحركة المخفّضة: تلاشي فقط.`,
			},
			toast: {
				title: "Toast",
				items: [
					["default", "تحديث القاعدة", "حُدّد موعد الشحن السريع عند ١٤:٠٠.", "تراجع"],
					["success", "تم إرسال التأكيد", `أُرسل للطلب ${bdi("#1044")}.`, "عرض"],
					["warning", "توقف المهمة مؤقتًا", "ينتظر زيورخ تأكيد الصرف.", "مراجعة"],
					["danger", "فشلت مزامنة المخزون", `انتهت مهلة الصنف ${bdi("SKU-4412")}.`, "إعادة المحاولة"],
				],
				motion: `حركة D36: الدخول والخروج عبر ${tok("data-starting-style")} و${tok("data-ending-style")} من UI SDK (${tok("--ts-duration-enter")} ${tok("--ts-ease-enter")} / ${tok("--ts-duration-exit")} ${tok("--ts-ease-exit-snappy")}). والضغط بمقياس ${bdi("0.97")} (${tok("--ts-duration-press")}).`,
			},
			agentRun: {
				title: "AgentRun",
				motion: `حركة D36: علامات الخطوات تُرسم بوصفة ${tok("drawn-mark")} (${tok("--ts-duration-enter")} ${tok("--ts-ease-enter")}). شارة الحالة تستخدم تبديل الأيقونة (${tok("--ts-ease-pop")}). أزرار الإجراء تستخدم مقياس الضغط ${bdi("0.97")} (${tok("--ts-duration-press")}).`,
			},
		},
	},
};

function avatar({ kind = "initials", text = "", slug = "petra", state = "idle", size = "md", presence = "", alt = "" }) {
	const px = size === "sm" ? 24 : size === "lg" ? 40 : 32;
	let inner = "";
	if (kind === "image") {
		inner = `<img src="${PORTRAIT_SRC}" alt="${alt}" class="ts-avatar__img" width="${px}" height="${px}"/>`;
	} else if (kind === "mate") {
		inner = `<span class="ts-avatar__mate">${mate(slug, px, state)}</span>`;
	} else {
		inner = `<span class="ts-avatar__fallback" aria-hidden="true">${text}</span>`;
	}
	const dot = presence ? `<span class="ts-avatar__presence ts-avatar__presence--${presence}" data-presence="${presence}" aria-hidden="true"></span>` : "";
	return `<span class="ts-avatar ts-avatar--${size}" data-slot="avatar"${alt ? ` aria-label="${alt}"` : ""}>${inner}${dot}</span>`;
}

function avatarStack(items, overflow, l, size = "md") {
	const more = overflow ? `<span class="ts-avatar-stack__more ts-avatar--${size}" aria-label="+${overflow}">+${num(overflow, l)}</span>` : "";
	return `<div class="ts-avatar-stack" data-slot="avatar-stack">${items.join("")}${more}</div>`;
}

function progress({ value, indeterminate = false, tone = "default", label = "" }) {
	const attrs = indeterminate
		? `data-state="indeterminate" aria-label="${label}"`
		: `aria-valuenow="${value}" aria-valuemin="0" aria-valuemax="100" aria-label="${label}"`;
	const barStyle = indeterminate ? "" : ` style="inline-size:${value}%"`;
	return `<div class="ts-progress ts-progress--${tone}${indeterminate ? " ts-progress--indeterminate" : ""}" data-slot="progress" role="progressbar" ${attrs}><div class="ts-progress__track" data-slot="progress-track"><div class="ts-progress__indicator" data-slot="progress-indicator"${barStyle}></div></div></div>`;
}

function timeline(events) {
	const items = events
		.map(
			([tone, title, detail, time]) =>
				`<li class="ts-timeline__item ts-timeline__item--${tone}" data-slot="timeline-item"><span class="ts-timeline__rail" aria-hidden="true"><span class="ts-timeline__dot"></span></span><div class="ts-timeline__body"><div class="ts-timeline__head"><strong class="ts-timeline__title">${title}</strong><time class="ts-timeline__time">${time}</time></div>${detail ? `<p class="ts-timeline__detail">${detail}</p>` : ""}</div></li>`,
		)
		.join("");
	return `<ol class="ts-timeline" data-slot="timeline">${items}</ol>`;
}

function toast({ tone = "default", title, body, action, closeLabel }) {
	const glyph =
		tone === "success"
			? `<span class="ts-toast__icon ts-toast__icon--success" aria-hidden="true">${ico.check}</span>`
			: tone === "danger"
				? `<span class="ts-toast__icon ts-toast__icon--danger" aria-hidden="true">${ico.alert}</span>`
				: tone === "warning"
					? `<span class="ts-toast__icon ts-toast__icon--warning" aria-hidden="true">${ico.pause}</span>`
					: "";
	return `<div class="ts-toast ts-toast--${tone}" data-slot="toast" role="status" aria-live="polite">${glyph}<div class="ts-toast__copy"><strong class="ts-toast__title">${title}</strong>${body ? `<p class="ts-toast__desc">${body}</p>` : ""}</div><div class="ts-toast__actions">${action ? `<button type="button" class="ts-button ts-button--soft ts-button--sm" data-slot="button">${action}</button>` : ""}<button type="button" class="ts-toast__close" aria-label="${closeLabel}">${icon.close}</button></div></div>`;
}

const RUN_TONE = { working: "info", paused: "warning", done: "success", failed: "danger" };
const RUN_MATE_STATE = { working: "running", paused: "blocked", done: "done", failed: "escalated" };

function agentRun(run, elapsed, l, { compact = false } = {}) {
	const tone = RUN_TONE[run.state];
	const mState = RUN_MATE_STATE[run.state];
	const stepsHtml = run.steps
		.map(([st, text]) => {
			let mark = "";
			if (st === "done") mark = `<span class="ts-agent-run__mark ts-agent-run__mark--done" aria-hidden="true">${ico.check}</span>`;
			else if (st === "active") mark = `<span class="ts-agent-run__mark ts-agent-run__mark--active" aria-hidden="true"><span class="ts-chat__spinner"></span></span>`;
			else if (st === "paused") mark = `<span class="ts-agent-run__mark ts-agent-run__mark--paused" aria-hidden="true">${ico.pause}</span>`;
			else if (st === "failed") mark = `<span class="ts-agent-run__mark ts-agent-run__mark--failed" aria-hidden="true">${ico.alert}</span>`;
			else mark = `<span class="ts-agent-run__mark ts-agent-run__mark--pending" aria-hidden="true"></span>`;
			return `<li class="ts-agent-run__step ts-agent-run__step--${st}">${mark}<span>${text}</span></li>`;
		})
		.join("");

	const progHtml =
		run.state === "working"
			? `<div class="ts-agent-run__progress">${progress({ value: run.pct, tone: "default", label: run.progressLabel })}<span class="ts-agent-run__progress-label">${run.progressLabel}</span></div>`
			: "";

	const noteHtml = run.note ? `<p class="ts-agent-run__note">${run.note}</p>` : "";
	const errHtml = run.error ? `<p class="ts-agent-run__error">${run.error}</p>` : "";

	let footerHtml = "";
	if (run.state === "done" && run.primaryAction) {
		footerHtml = `<footer class="ts-agent-run__footer"><button type="button" class="ts-button ts-button--solid ts-button--sm" data-slot="button">${run.primaryAction}<span class="tb-ico tb-flip">${ico.ship}</span></button>${run.secondaryAction ? `<button type="button" class="ts-button ts-button--ghost ts-button--sm" data-slot="button">${run.secondaryAction}</button>` : ""}</footer>`;
	} else if (run.action) {
		const actionIcon = run.state === "working" ? ico.pause : run.state === "paused" ? ico.play : ico.retry;
		footerHtml = `<footer class="ts-agent-run__footer"><button type="button" class="ts-button ts-button--soft ts-button--sm" data-slot="button"><span class="tb-ico">${actionIcon}</span>${run.action}</button></footer>`;
	}

	return `<section class="ts-agent-run ts-agent-run--${run.state}${compact ? " ts-agent-run--compact" : ""}" data-slot="agent-run" data-state="${run.state}">
<header class="ts-agent-run__header">
  <div class="ts-agent-run__identity">
    <span class="ts-agent-run__mate">${mate(run.agent, 24, mState)}</span>
    <div class="ts-agent-run__heading">
      <strong class="ts-agent-run__title">${run.title}</strong>
      <span class="ts-agent-run__agent">${mateName(run.agent, l)}</span>
    </div>
  </div>
  <span class="ts-agent-run__meta">
    <time class="ts-agent-run__elapsed">${elapsed}</time>
    <span data-slot="badge" class="ts-badge ts-badge--${tone}">${run.badge}</span>
  </span>
</header>
${progHtml}
<ol class="ts-agent-run__steps">${stepsHtml}</ol>
${noteHtml}${errHtml}
${footerHtml}
</section>`;
}

function sidebar(l) {
	const c = copy[l];
	const icons = [
		"M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z",
		"M4 6h16M4 12h10M4 18h13M17 11l3 3-3 3",
		"M5 7h14l-1.5 11h-11zM9 7a3 3 0 0 1 6 0",
		"M5 6h14M5 12h14M5 18h14M8 4v4m8 2v4m-5 2v4",
		"M4 5h16v11H9l-5 4z",
	];
	const items = c.nav
		.map(
			(n, i) =>
				`<a href="#" class="ts-sidebar-item" data-slot="button" ${i === 1 ? 'aria-current="page"' : ""}><span class="ts-sidebar-item-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[i]}"/></svg></span><span class="ts-sidebar-item-label">${n}</span></a>`,
		)
		.join("");
	const squad = c.squadmates
		.map(
			([s, role, st], i) =>
				`<div class="ts-sidebar-agent${i === 0 ? " ts-sidebar-agent--featured" : ""}">${mate(s, i === 0 ? 40 : 28, st)}<span class="ts-sidebar-agent-copy"><strong>${mateName(s, l)}</strong><span>${role}</span></span>${i ? '<span class="ts-sidebar-status ts-sidebar-status--online" aria-hidden="true"></span>' : ""}</div>`,
		)
		.join("");
	return `<aside class="template-shell__sidebar" aria-label="${c.workspace}"><div class="ts-sidebar-shell"><div class="ts-sidebar-mobile-bar"><button type="button" class="ts-sidebar-menu" aria-label="${c.workspace}">${ico.menu}</button><span>${c.workspace}</span></div><nav aria-label="${c.workspace}" class="ts-sidebar template-shell__navigation"><div class="ts-sidebar-brand"><span class="ts-sidebar-brand-icon" aria-hidden="true">${c.brandMark}</span><span class="ts-sidebar-brand-copy"><strong>${c.workspace}</strong></span></div><section class="ts-sidebar-section"><h2>${c.workspace}</h2><div>${items}</div></section><section class="ts-sidebar-section"><h2>${c.squad}</h2><div>${squad}</div></section><div class="ts-sidebar-user"><span class="ts-sidebar-avatar" aria-hidden="true">${c.people.moe.initials}</span><span class="ts-sidebar-user-copy"><strong>${c.user[0]}</strong><span>${c.user[1]}</span></span></div></nav></div></aside>`;
}

function pageHeader(l) {
	const c = copy[l];
	const onlineAvatars = [
		avatar({ kind: "initials", text: c.people.moe.initials, size: "sm", presence: "online", alt: c.people.moe.name }),
		avatar({ kind: "initials", text: c.people.yousef.initials, size: "sm", presence: "online", alt: c.people.yousef.name }),
		avatar({ kind: "mate", slug: "petra", state: "idle", size: "sm", presence: "online", alt: mateName("petra", l) }),
		avatar({ kind: "mate", slug: "pisa", state: "running", size: "sm", presence: "online", alt: mateName("pisa", l) }),
	];
	return `<header data-slot="page-header" class="ts-page-header">
<div class="ts-page-header__main">
  <div class="ts-page-header__copy">
    <h1 class="ts-page-header__title">${c.pageTitle}</h1>
    <p class="ts-page-header__subtitle">${c.pageSubtitle}</p>
  </div>
  <div class="ts-page-header__actions">
    <div class="tb-presence-group">${avatarStack(onlineAvatars, 2, l, "sm")}<span class="tb-presence-count">${c.onlineCount}</span></div>
    <button type="button" class="ts-button ts-button--soft ts-button--sm" data-slot="button"><span class="tb-ico">${ico.sliders}</span>${c.boardSettings}</button>
  </div>
</div>
</header>`;
}

function threadPane(l) {
	const c = copy[l];
	const mentionItems = c.composer.suggestions
		.map((s) => {
			const av =
				s.kind === "mate"
					? avatar({ kind: "mate", slug: s.slug, state: "idle", size: "sm" })
					: avatar({ kind: "initials", text: s.initials, size: "sm", presence: "online" });
			return `<div class="tb-mention-item${s.active ? " is-active" : ""}" role="option" aria-selected="${Boolean(s.active)}">${av}<strong class="tb-mention-item__name">${s.name}</strong><span class="tb-mention-item__meta">${s.meta}</span></div>`;
		})
		.join("");

	return `<section class="tb-thread" aria-label="${c.threadTitle}">
<header class="tb-thread__header">
  <div class="tb-thread__title-row">
    <h2 class="tb-thread__title">${c.threadTitle}</h2>
    <span data-slot="badge" class="ts-badge ts-badge--info">${c.activeRunsBadge}</span>
  </div>
</header>

<div class="tb-thread__log">
  <article class="tb-msg">
    <div class="tb-msg__avatar">${avatar({ kind: "initials", text: c.people.moe.initials, size: "md", presence: "online", alt: c.people.moe.name })}</div>
    <div class="tb-msg__body">
      <div class="tb-msg__head">
        <strong class="tb-msg__author">${c.people.moe.name}</strong>
        <span class="tb-msg__role">${c.people.moe.role}</span>
        <time class="tb-msg__time">${c.times.t1}</time>
      </div>
      <p class="tb-msg__text">${c.messages.m1}</p>
    </div>
  </article>

  <article class="tb-msg tb-msg--agent">
    <div class="tb-msg__avatar">${avatar({ kind: "mate", slug: "pisa", state: "running", size: "md", presence: "online", alt: mateName("pisa", l) })}</div>
    <div class="tb-msg__body">
      <div class="tb-msg__head">
        <strong class="tb-msg__author">${mateName("pisa", l)}</strong>
        <span class="tb-via" data-slot="message-attribution">${c.via(c.people.moe.short)}</span>
        <time class="tb-msg__time">${c.times.t2}</time>
      </div>
      <p class="tb-msg__text">${c.messages.m2}</p>
      ${agentRun(c.runs.working, c.times.elapsedWorking, l)}
    </div>
  </article>

  <article class="tb-msg">
    <div class="tb-msg__avatar">${avatar({ kind: "initials", text: c.people.yousef.initials, size: "md", presence: "online", alt: c.people.yousef.name })}</div>
    <div class="tb-msg__body">
      <div class="tb-msg__head">
        <strong class="tb-msg__author">${c.people.yousef.name}</strong>
        <span class="tb-msg__role">${c.people.yousef.role}</span>
        <time class="tb-msg__time">${c.times.t3}</time>
      </div>
      <p class="tb-msg__text">${c.messages.m3}</p>
    </div>
  </article>

  <article class="tb-msg tb-msg--agent">
    <div class="tb-msg__avatar">${avatar({ kind: "mate", slug: "kyoto", state: "done", size: "md", presence: "online", alt: mateName("kyoto", l) })}</div>
    <div class="tb-msg__body">
      <div class="tb-msg__head">
        <strong class="tb-msg__author">${mateName("kyoto", l)}</strong>
        <span class="tb-via" data-slot="message-attribution">${c.via(c.people.yousef.short)}</span>
        <time class="tb-msg__time">${c.times.t4}</time>
      </div>
      <p class="tb-msg__text">${c.messages.m4}</p>
      ${agentRun(c.runs.done, c.times.elapsedDone, l)}
    </div>
  </article>
</div>

<div class="tb-composer-wrap">
  <div class="tb-mention-menu" role="listbox" aria-label="${c.composer.mentionHeading}">
    <div class="tb-mention-menu__head">${c.composer.mentionHeading}</div>
    ${mentionItems}
  </div>
  <div class="ts-chat__composer tb-composer">
    <div class="tb-composer__input" role="textbox" aria-label="${c.composer.placeholder}">
      <span>${c.composer.value}</span><span class="tb-mention tb-mention--active">${c.composer.mention}</span><span class="tb-caret" aria-hidden="true"></span>
    </div>
    <div class="ts-chat__composer-actions">
      <button type="button" class="ts-button ts-button--ghost ts-button--sm ts-button--icon-only" data-slot="button" aria-label="${c.composer.mentionHeading}"><span class="tb-ico">${ico.at}</span></button>
      <button type="button" class="ts-button ts-button--solid ts-button--pill ts-button--icon-only ts-chat__send" data-slot="button" aria-label="${c.composer.sendLabel}">${ico.send}</button>
    </div>
  </div>
</div>
</section>`;
}

function workPane(l) {
	const c = copy[l];
	return `<aside class="tb-work" aria-label="${c.workPane.title}">
<section data-slot="card" data-variant="default" class="ts-card">
  <header class="ts-card__header" data-slot="card-header">
    <div class="ts-card__heading">
      <div class="ts-card__title-row">
        <h2 class="ts-card__title">${c.workPane.title}</h2>
        <span class="ts-card__count">${num(4, l)}</span>
      </div>
      <p class="ts-card__subtitle">${c.workPane.subtitle}</p>
    </div>
  </header>
  <div class="ts-card__body tb-work__runs" data-slot="card-body">
    ${agentRun(c.runs.paused, c.times.elapsedPaused, l, { compact: true })}
    ${agentRun(c.runs.failed, c.times.elapsedFailed, l, { compact: true })}
  </div>
</section>

<section data-slot="card" data-variant="default" class="ts-card">
  <header class="ts-card__header" data-slot="card-header">
    <div class="ts-card__heading">
      <div class="ts-card__title-row">
        <h2 class="ts-card__title">${c.workPane.timelineTitle}</h2>
      </div>
      <p class="ts-card__subtitle">${c.workPane.timelineSubtitle}</p>
    </div>
  </header>
  <div class="ts-card__body" data-slot="card-body">
    ${timeline(c.workPane.events)}
  </div>
</section>
</aside>`;
}

function phoneTopBar(l) {
	const c = copy[l];
	return `<div class="tb-phone-top">
    <div class="tb-phone-head">
      <strong>${c.pageTitle}</strong>
      ${avatarStack(
				[
					avatar({ kind: "initials", text: c.people.moe.initials, size: "sm", presence: "online" }),
					avatar({ kind: "mate", slug: "pisa", state: "running", size: "sm", presence: "online" }),
					avatar({ kind: "mate", slug: "kyoto", state: "done", size: "sm", presence: "online" }),
				],
				3,
				l,
				"sm",
			)}
    </div>
    <div class="ts-segmented-control tb-phone-tabs" data-slot="segmented-control" role="tablist">
      <button type="button" class="ts-segmented-control__item" data-slot="segmented-control-item" role="tab" aria-selected="false">${c.tabs[0]}</button>
      <button type="button" class="ts-segmented-control__item is-active" data-slot="segmented-control-item" data-checked role="tab" aria-selected="true">${c.tabs[1]} <span class="tb-tab-count">${num(4, l)}</span></button>
    </div>
  </div>`;
}

function phoneTabPreview(l) {
	const c = copy[l];
	return `<figure class="tb-phone-col">
<div class="phone">
<div class="phone__screen">
  ${phoneTopBar(l)}
  <div class="tb-phone-body">
    ${agentRun(c.runs.working, c.times.elapsedWorking, l, { compact: true })}
    ${agentRun(c.runs.paused, c.times.elapsedPaused, l, { compact: true })}
    ${agentRun(c.runs.failed, c.times.elapsedFailed, l, { compact: true })}
  </div>
</div>
</div>
<figcaption class="tb-phone-caption">${c.mobileSection.tabLabel}</figcaption>
</figure>`;
}

function phoneSheetPreview(l) {
	const c = copy[l];
	return `<figure class="tb-phone-col">
<div class="phone">
<div class="phone__screen phone__screen--sheet">
  <div class="tb-phone-behind" aria-hidden="true">
    ${phoneTopBar(l)}
    <div class="tb-phone-body">
      ${agentRun(c.runs.working, c.times.elapsedWorking, l, { compact: true })}
    </div>
  </div>
  <div class="tb-sheet-backdrop" aria-hidden="true"></div>
  <section class="tb-sheet" role="dialog" aria-modal="true" aria-label="${c.workPane.timelineTitle}">
    <div class="tb-sheet__handle" aria-hidden="true"></div>
    <header class="tb-sheet__head">
      <div class="tb-sheet__copy">
        <strong class="tb-sheet__title">${c.workPane.timelineTitle}</strong>
        <span class="tb-sheet__subtitle">${c.workPane.timelineSubtitle}</span>
      </div>
      <button type="button" class="ts-toast__close" aria-label="${c.mobileSection.closeSheet}">${icon.close}</button>
    </header>
    <div class="tb-sheet__body">
      ${timeline(c.workPane.events)}
    </div>
  </section>
</div>
</div>
<figcaption class="tb-phone-caption">${c.mobileSection.sheetLabel}</figcaption>
</figure>`;
}

function specimens(l) {
	const c = copy[l];
	const s = c.spec;
	const stackFull = avatarStack(
		[
			avatar({ kind: "image", size: "md", presence: "online", alt: c.people.moe.name }),
			avatar({ kind: "initials", text: c.people.yousef.initials, size: "md", presence: "online", alt: c.people.yousef.name }),
			avatar({ kind: "mate", slug: "petra", state: "idle", size: "md", presence: "online", alt: mateName("petra", l) }),
			avatar({ kind: "mate", slug: "pisa", state: "running", size: "md", presence: "away", alt: mateName("pisa", l) }),
		],
		3,
		l,
		"md",
	);
	const stackCompact = avatarStack(
		[
			avatar({ kind: "initials", text: c.people.moe.initials, size: "sm", presence: "online", alt: c.people.moe.name }),
			avatar({ kind: "mate", slug: "kyoto", state: "done", size: "sm", presence: "online", alt: mateName("kyoto", l) }),
			avatar({ kind: "mate", slug: "zurich", state: "idle", size: "sm", presence: "away", alt: mateName("zurich", l) }),
		],
		5,
		l,
		"sm",
	);

	return `<section class="spec-section" aria-label="${c.specimensTitle}">
<div class="spec-section__head">
  <h2>${c.specimensTitle}</h2>
  <p>${c.specimensLead}</p>
</div>

<div class="spec-grid">
  <article class="spec-card">
    <h3>${s.avatar.title}</h3>
    <div class="spec-rows">
      <div class="spec-group">
        <div class="spec-item">${avatar({ kind: "image", size: "lg", alt: c.people.moe.name })}<span>${s.avatar.variants[0]}</span></div>
        <div class="spec-item">${avatar({ kind: "mate", slug: "petra", state: "idle", size: "lg", alt: mateName("petra", l) })}<span>${s.avatar.variants[1]}</span></div>
        <div class="spec-item">${avatar({ kind: "initials", text: c.people.moe.initials, size: "lg", alt: c.people.moe.name })}<span>${s.avatar.variants[2]}</span></div>
      </div>
      <div class="spec-group">
        ${s.avatar.presence
					.map(
						([p, label], i) =>
							`<div class="spec-item">${avatar({ kind: i === 1 ? "mate" : "initials", slug: "kyoto", text: i === 0 ? c.people.moe.initials : c.people.yousef.initials, size: "md", presence: p, alt: label })}<span>${label}</span></div>`,
					)
					.join("")}
      </div>
      <div class="spec-group spec-group--baseline">
        <div class="spec-item">${avatar({ kind: "initials", text: c.people.moe.initials, size: "sm" })}<span>${s.avatar.sizes[0]}</span></div>
        <div class="spec-item">${avatar({ kind: "initials", text: c.people.moe.initials, size: "md" })}<span>${s.avatar.sizes[1]}</span></div>
        <div class="spec-item">${avatar({ kind: "initials", text: c.people.moe.initials, size: "lg" })}<span>${s.avatar.sizes[2]}</span></div>
      </div>
    </div>
    <p class="spec-motion">${s.avatar.motion}</p>
  </article>

  <article class="spec-card">
    <h3>${s.avatarStack.title}</h3>
    <div class="spec-rows">
      <div class="spec-stack-row">${stackFull}<span class="spec-caption">${s.avatarStack.labels[0]}</span></div>
      <div class="spec-stack-row">${stackCompact}<span class="spec-caption">${s.avatarStack.labels[1]}</span></div>
    </div>
    <p class="spec-motion">${s.avatarStack.motion}</p>
  </article>

  <article class="spec-card">
    <h3>${s.progress.title}</h3>
    <div class="spec-progress-list">
      <div class="spec-progress-item"><div class="spec-progress-head"><span>${s.progress.labels[0]}</span><span class="tb-num">${pct(60, l)}</span></div>${progress({ value: 60, tone: "default", label: s.progress.labels[0] })}</div>
      <div class="spec-progress-item"><div class="spec-progress-head"><span>${s.progress.labels[1]}</span><span class="tb-num">${pct(100, l)}</span></div>${progress({ value: 100, tone: "success", label: s.progress.labels[1] })}</div>
      <div class="spec-progress-item"><div class="spec-progress-head"><span>${s.progress.labels[2]}</span><span class="tb-num">${pct(40, l)}</span></div>${progress({ value: 40, tone: "danger", label: s.progress.labels[2] })}</div>
      <div class="spec-progress-item"><div class="spec-progress-head"><span>${s.progress.labels[3]}</span></div>${progress({ indeterminate: true, tone: "default", label: s.progress.labels[3] })}</div>
    </div>
    <p class="spec-motion">${s.progress.motion}</p>
  </article>

  <article class="spec-card">
    <h3>${s.timeline.title}</h3>
    ${timeline(c.workPane.events)}
    <p class="spec-motion">${s.timeline.motion}</p>
  </article>

  <article class="spec-card spec-card--wide">
    <h3>${s.toast.title}</h3>
    <div class="spec-toast-grid">
      ${s.toast.items.map(([tone, title, body, action]) => toast({ tone, title, body, action, closeLabel: c.toast.close })).join("")}
    </div>
    <p class="spec-motion">${s.toast.motion}</p>
  </article>

  <article class="spec-card spec-card--wide">
    <h3>${s.agentRun.title}</h3>
    <div class="spec-run-grid">
      ${agentRun(c.runs.working, c.times.elapsedWorking, l)}
      ${agentRun(c.runs.paused, c.times.elapsedPaused, l)}
      ${agentRun(c.runs.done, c.times.elapsedDone, l)}
      ${agentRun(c.runs.failed, c.times.elapsedFailed, l)}
    </div>
    <p class="spec-motion">${s.agentRun.motion}</p>
  </article>
</div>
</section>`;
}

const css = `
/* Comp page chrome */
.board{max-inline-size:96rem;margin-inline:auto;padding:var(--ts-space-10) var(--ts-space-6) var(--ts-space-16)}
.eyebrow{margin:0 0 var(--ts-space-2);color:var(--ts-text-secondary);font-size:var(--ts-text-xs-font-size);font-weight:600;letter-spacing:.06em;text-transform:uppercase}
.board > h1{margin:0;color:var(--ts-text-emphasis);font-size:var(--ts-heading-3xl-font-size);line-height:var(--ts-heading-3xl-line-height);font-weight:600;letter-spacing:-.02em}
.lead{max-inline-size:66ch;margin:var(--ts-space-3) 0 var(--ts-space-8);color:var(--ts-text-secondary);font-size:var(--ts-text-md-font-size);line-height:var(--ts-text-md-line-height)}
.frame{border:1px solid var(--ts-border-subtle);border-radius:var(--ts-radius-2xl);overflow:hidden;box-shadow:var(--ts-shadow-200)}
.frame .template-shell{min-block-size:0}

/* Shared helpers */
.tb-ico{display:inline-grid;place-items:center;inline-size:var(--ts-icon-xs);block-size:var(--ts-icon-xs);flex:none}
.tb-ico svg{inline-size:100%;block-size:100%}
[dir="rtl"] .tb-flip svg{transform:scaleX(-1)}
.tb-num{font-variant-numeric:tabular-nums;color:var(--ts-text-secondary);font-size:var(--ts-text-xs-font-size)}

/* Header online presence cluster */
.tb-presence-group{display:inline-flex;align-items:center;gap:var(--ts-space-2-5);padding-inline-end:var(--ts-space-1)}
.tb-presence-count{color:var(--ts-text-secondary);font-size:var(--ts-text-sm-font-size);font-variant-numeric:tabular-nums;white-space:nowrap}

/* Mobile tab switcher inside responsive app panel (hidden at >=1024px) */
.tb-mobile-tabs{display:none;margin-block-end:var(--ts-space-4)}

/* Main Team board 2-column layout (>=1024px: thread beside live work pane) */
.tb-layout{display:grid;grid-template-columns:minmax(0,1fr) 23.5rem;gap:var(--ts-space-4);align-items:start}

/* Thread surface */
.tb-thread{display:flex;flex-direction:column;min-inline-size:0;border:1px solid var(--ts-panel-border);border-radius:var(--ts-radius-2xl);background:var(--ts-surface);overflow:visible}
.tb-thread__header{display:flex;align-items:center;justify-content:space-between;gap:var(--ts-space-3);padding:var(--ts-space-4) var(--ts-space-5);border-block-end:1px solid var(--ts-border-subtle)}
.tb-thread__title-row{display:flex;align-items:center;gap:var(--ts-space-2);flex-wrap:wrap}
.tb-thread__title{margin:0;color:var(--ts-text-emphasis);font-size:var(--ts-heading-xs-font-size);line-height:var(--ts-heading-xs-line-height);font-weight:600}
.tb-thread__log{display:grid;gap:var(--ts-space-5);padding:var(--ts-space-5)}

/* Messages */
.tb-msg{display:grid;grid-template-columns:auto minmax(0,1fr);gap:var(--ts-space-3);align-items:start}
.tb-msg__avatar{padding-block-start:var(--ts-space-0-5)}
.tb-msg__body{display:grid;gap:var(--ts-space-2);min-inline-size:0}
.tb-msg__head{display:flex;align-items:baseline;flex-wrap:wrap;gap:var(--ts-space-2)}
.tb-msg__author{color:var(--ts-text-emphasis);font-size:var(--ts-text-sm-font-size);font-weight:600}
.tb-msg__role{color:var(--ts-text-tertiary);font-size:var(--ts-text-xs-font-size)}
.tb-msg__time{color:var(--ts-text-tertiary);font-size:var(--ts-text-xs-font-size);font-variant-numeric:tabular-nums;margin-inline-start:auto}
.tb-msg__text{margin:0;color:var(--ts-text);font-size:var(--ts-text-sm-font-size);line-height:var(--ts-text-sm-line-height);max-inline-size:66ch;overflow-wrap:anywhere}
.tb-via{display:inline-flex;align-items:center;padding-inline:var(--ts-space-1-5);block-size:var(--ts-space-5);border-radius:var(--ts-radius-full);background:var(--ts-surface-secondary);border:1px solid var(--ts-border-subtle);color:var(--ts-text-secondary);font-size:var(--ts-text-xs-font-size);font-weight:500}
.tb-mention{display:inline-flex;align-items:center;padding-inline:var(--ts-space-1-5);border-radius:var(--ts-radius-sm);background:var(--ts-primary-soft);color:var(--ts-text-emphasis);font-weight:500}
.tb-mention--active{background:var(--ts-info-surface);color:var(--ts-info-surface-text)}

/* Composer + @mention menu */
.tb-composer-wrap{position:relative;padding:var(--ts-space-2) var(--ts-space-4) var(--ts-space-4);display:grid;gap:var(--ts-space-2)}
.tb-mention-menu{align-self:start;justify-self:start;inline-size:min(18rem,100%);padding:var(--ts-space-1-5);border:1px solid var(--ts-border-subtle);border-radius:var(--ts-radius-xl);background:var(--ts-surface-elevated);box-shadow:var(--ts-shadow-overlay),var(--ts-shadow-hairline);display:grid;gap:var(--ts-space-0-5)}
.tb-mention-menu__head{padding:var(--ts-space-1) var(--ts-space-2);color:var(--ts-text-tertiary);font-size:var(--ts-text-xs-font-size);font-weight:500}
.tb-mention-item{display:flex;align-items:center;gap:var(--ts-space-2-5);padding:var(--ts-space-1-5) var(--ts-space-2);border-radius:var(--ts-radius-md);color:var(--ts-text);font-size:var(--ts-text-sm-font-size)}
.tb-mention-item.is-active{background:var(--ts-ghost-hover);color:var(--ts-text-emphasis)}
.tb-mention-item__name{font-weight:500;color:var(--ts-text-emphasis)}
.tb-mention-item__meta{margin-inline-start:auto;color:var(--ts-text-secondary);font-size:var(--ts-text-xs-font-size)}
.tb-composer{inline-size:100%;margin-block-end:0;box-shadow:var(--ts-shadow-100),var(--ts-shadow-hairline)}
.tb-composer__input{flex:1 1 auto;min-inline-size:0;min-block-size:var(--ts-control-xl);display:flex;align-items:center;flex-wrap:wrap;gap:var(--ts-space-1);color:var(--ts-text-emphasis);font-size:var(--ts-text-sm-font-size);line-height:var(--ts-text-sm-line-height)}
.tb-caret{display:inline-block;inline-size:1.5px;block-size:1em;background:var(--ts-text-emphasis);vertical-align:text-bottom}

/* Live work pane */
.tb-work{display:grid;gap:var(--ts-space-4);min-inline-size:0}
.tb-work__runs{display:grid;gap:var(--ts-space-3)}

/* Floating Toast inside panel */
.tb-toast-dock{display:flex;justify-content:flex-end;margin-block-start:var(--ts-space-4)}

/* ===== NEW COMPONENT SPECS (tokens only, logical properties) ===== */

/* 1. Avatar */
.ts-avatar{position:relative;display:inline-grid;place-items:center;flex:none;border-radius:var(--ts-radius-full);background:var(--ts-surface-secondary);color:var(--ts-text-emphasis);font-weight:600;user-select:none;box-shadow:var(--ts-shadow-hairline)}
.ts-avatar--sm{inline-size:var(--ts-control-2xs);block-size:var(--ts-control-2xs);font-size:var(--ts-text-2xs-font-size)}
.ts-avatar--md{inline-size:var(--ts-control-md);block-size:var(--ts-control-md);font-size:var(--ts-text-xs-font-size)}
.ts-avatar--lg{inline-size:var(--ts-control-xl);block-size:var(--ts-control-xl);font-size:var(--ts-text-sm-font-size)}
.ts-avatar__img{inline-size:100%;block-size:100%;object-fit:cover;border-radius:var(--ts-radius-full);display:block}
.ts-avatar__mate{display:grid;place-items:center;inline-size:100%;block-size:100%;border-radius:var(--ts-radius-full);overflow:hidden}
.ts-avatar__fallback{line-height:1;letter-spacing:-.02em}
.ts-avatar__presence{position:absolute;inset-block-end:-1px;inset-inline-end:-1px;inline-size:var(--ts-space-2);block-size:var(--ts-space-2);border-radius:var(--ts-radius-full);border:2px solid var(--ts-surface);box-sizing:content-box;transition:transform var(--ts-duration-basic) var(--ts-ease-pop),opacity var(--ts-duration-basic) var(--ts-ease-basic)}
.ts-avatar--lg .ts-avatar__presence{inline-size:var(--ts-space-2-5);block-size:var(--ts-space-2-5)}
.ts-avatar__presence--online{background:var(--ts-success-solid)}
.ts-avatar__presence--away{background:var(--ts-warning-solid)}
.ts-avatar__presence--offline{background:var(--ts-gray-300)}

/* 2. AvatarStack */
.ts-avatar-stack{display:inline-flex;align-items:center}
.ts-avatar-stack > .ts-avatar,.ts-avatar-stack > .ts-avatar-stack__more{border:2px solid var(--ts-panel);box-sizing:content-box}
.ts-avatar-stack > * + *{margin-inline-start:calc(-1 * var(--ts-space-2))}
.ts-avatar-stack__more{display:inline-grid;place-items:center;border-radius:var(--ts-radius-full);background:var(--ts-primary-soft);color:var(--ts-text-secondary);font-weight:600;font-variant-numeric:tabular-nums}

/* 3. Progress */
.ts-progress{inline-size:100%;min-inline-size:0}
.ts-progress__track{position:relative;inline-size:100%;block-size:var(--ts-space-1-5);border-radius:var(--ts-radius-full);background:var(--ts-primary-soft);overflow:hidden}
.ts-progress__indicator{block-size:100%;border-radius:var(--ts-radius-full);background:var(--ts-primary-solid);transition:inline-size var(--ts-duration-enter) var(--ts-ease-move)}
.ts-progress--success .ts-progress__indicator{background:var(--ts-success-solid)}
.ts-progress--danger .ts-progress__indicator{background:var(--ts-danger-solid)}
.ts-progress--indeterminate .ts-progress__indicator{position:absolute;inset-block:0;inset-inline-start:0;inline-size:36%;animation:ts-progress-slide 1.5s var(--ts-ease-move) infinite}
@keyframes ts-progress-slide{0%{inset-inline-start:-36%}100%{inset-inline-start:100%}}
@media (prefers-reduced-motion:reduce){.ts-progress--indeterminate .ts-progress__indicator{animation:none;inset-inline-start:0;inline-size:50%;opacity:.65}}

/* 4. Timeline */
.ts-timeline{display:grid;margin:0;padding:0;list-style:none}
.ts-timeline__item{display:grid;grid-template-columns:var(--ts-space-4) minmax(0,1fr);gap:var(--ts-space-2-5);padding-block-end:var(--ts-space-3)}
.ts-timeline__item:last-child{padding-block-end:0}
.ts-timeline__rail{position:relative;display:flex;justify-content:center;padding-block-start:var(--ts-space-1-5)}
.ts-timeline__rail::after{content:"";position:absolute;inset-block-start:var(--ts-space-4);inset-block-end:calc(-1 * var(--ts-space-1-5));inline-size:1px;background:var(--ts-border)}
.ts-timeline__item:last-child .ts-timeline__rail::after{display:none}
.ts-timeline__dot{inline-size:var(--ts-space-2);block-size:var(--ts-space-2);border-radius:var(--ts-radius-full);background:var(--ts-border-strong);position:relative;z-index:1}
.ts-timeline__item--success .ts-timeline__dot{background:var(--ts-success-solid)}
.ts-timeline__item--info .ts-timeline__dot{background:var(--ts-info-solid)}
.ts-timeline__item--warning .ts-timeline__dot{background:var(--ts-warning-solid)}
.ts-timeline__item--danger .ts-timeline__dot{background:var(--ts-danger-solid)}
.ts-timeline__body{display:grid;gap:var(--ts-space-0-5);min-inline-size:0}
.ts-timeline__head{display:flex;align-items:baseline;justify-content:space-between;gap:var(--ts-space-2)}
.ts-timeline__title{color:var(--ts-text-emphasis);font-size:var(--ts-text-sm-font-size);font-weight:500}
.ts-timeline__time{color:var(--ts-text-tertiary);font-size:var(--ts-text-xs-font-size);font-variant-numeric:tabular-nums;white-space:nowrap}
.ts-timeline__detail{margin:0;color:var(--ts-text-secondary);font-size:var(--ts-text-xs-font-size);line-height:var(--ts-text-xs-line-height)}

/* 5. Toast */
.ts-toast{display:flex;align-items:center;gap:var(--ts-space-3);max-inline-size:26rem;inline-size:100%;padding-block:var(--ts-space-3);padding-inline-start:var(--ts-space-4);padding-inline-end:var(--ts-space-3);border:1px solid var(--ts-border-subtle);border-radius:var(--ts-radius-xl);background:var(--ts-surface-elevated);box-shadow:var(--ts-shadow-overlay),var(--ts-shadow-hairline)}
.ts-toast__icon{display:grid;place-items:center;inline-size:var(--ts-control-2xs);block-size:var(--ts-control-2xs);border-radius:var(--ts-radius-full);flex:none}
.ts-toast__icon svg{inline-size:var(--ts-icon-xs);block-size:var(--ts-icon-xs)}
.ts-toast__icon--success{background:var(--ts-success-surface);color:var(--ts-success-text)}
.ts-toast__icon--warning{background:var(--ts-warning-surface);color:var(--ts-warning-text)}
.ts-toast__icon--danger{background:var(--ts-danger-surface);color:var(--ts-danger-text)}
.ts-toast__copy{display:grid;gap:var(--ts-space-0-5);flex:1 1 auto;min-inline-size:0}
.ts-toast__title{color:var(--ts-text-emphasis);font-size:var(--ts-text-sm-font-size);font-weight:600}
.ts-toast__desc{margin:0;color:var(--ts-text-secondary);font-size:var(--ts-text-xs-font-size);line-height:var(--ts-text-xs-line-height)}
.ts-toast__actions{display:flex;align-items:center;gap:var(--ts-space-1);flex:none}
.ts-toast__close{all:unset;display:grid;place-items:center;inline-size:var(--ts-control-sm);block-size:var(--ts-control-sm);border-radius:var(--ts-radius-md);color:var(--ts-text-secondary);cursor:pointer}
.ts-toast__close:hover{background:var(--ts-ghost-hover);color:var(--ts-text-emphasis)}
.ts-toast__close svg{inline-size:var(--ts-icon-xs);block-size:var(--ts-icon-xs)}

/* 6. AgentRun */
.ts-agent-run{display:grid;gap:var(--ts-space-3);padding:var(--ts-space-4);border:1px solid var(--ts-border-subtle);border-radius:var(--ts-radius-xl);background:var(--ts-surface-secondary);min-inline-size:0}
.ts-agent-run--failed{border-color:var(--ts-border)}
.ts-agent-run__header{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:var(--ts-space-2) var(--ts-space-3);min-inline-size:0}
.ts-agent-run__identity{display:flex;align-items:center;gap:var(--ts-space-2-5);flex:1 1 11rem;min-inline-size:0}
.ts-agent-run__mate{display:grid;place-items:center;flex:none}
.ts-agent-run__heading{display:grid;gap:var(--ts-space-0-5);flex:1 1 auto;min-inline-size:0}
.ts-agent-run__title{color:var(--ts-text-emphasis);font-size:var(--ts-text-sm-font-size);font-weight:600;line-height:var(--ts-text-sm-line-height)}
.ts-agent-run__agent{color:var(--ts-text-secondary);font-size:var(--ts-text-xs-font-size)}
.ts-agent-run__meta{display:flex;align-items:center;gap:var(--ts-space-2);flex:none}
.ts-agent-run__elapsed{color:var(--ts-text-tertiary);font-family:var(--ts-font-mono);font-size:var(--ts-text-xs-font-size);font-variant-numeric:tabular-nums}
.ts-agent-run__progress{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:var(--ts-space-2-5)}
.ts-agent-run__progress-label{color:var(--ts-text-secondary);font-size:var(--ts-text-xs-font-size);font-variant-numeric:tabular-nums;white-space:nowrap}
.ts-agent-run__steps{display:grid;gap:var(--ts-space-1-5);margin:0;padding:0;list-style:none}
.ts-agent-run__step{display:grid;grid-template-columns:var(--ts-icon-sm) minmax(0,1fr);gap:var(--ts-space-2);align-items:start;color:var(--ts-text);font-size:var(--ts-text-sm-font-size);line-height:var(--ts-text-sm-line-height)}
.ts-agent-run__step--pending{color:var(--ts-text-tertiary)}
.ts-agent-run__step--failed{color:var(--ts-danger-text)}
.ts-agent-run__mark{display:grid;place-items:center;inline-size:var(--ts-icon-sm);block-size:var(--ts-text-sm-line-height)}
.ts-agent-run__mark svg{inline-size:var(--ts-icon-xs);block-size:var(--ts-icon-xs)}
.ts-agent-run__mark--done{color:var(--ts-success-text)}
.ts-agent-run__mark--paused{color:var(--ts-warning-text)}
.ts-agent-run__mark--failed{color:var(--ts-danger-text)}
.ts-agent-run__mark--pending::after{content:"";inline-size:var(--ts-space-1-5);block-size:var(--ts-space-1-5);border-radius:var(--ts-radius-full);border:1.5px solid var(--ts-border-strong)}
.ts-agent-run__note{margin:0;padding:var(--ts-space-2) var(--ts-space-3);border-radius:var(--ts-radius-md);background:var(--ts-warning-surface);color:var(--ts-warning-surface-text);font-size:var(--ts-text-xs-font-size);line-height:var(--ts-text-xs-line-height)}
.ts-agent-run__error{margin:0;padding:var(--ts-space-2) var(--ts-space-3);border-radius:var(--ts-radius-md);background:var(--ts-danger-surface);color:var(--ts-danger-surface-text);font-size:var(--ts-text-xs-font-size);line-height:var(--ts-text-xs-line-height)}
.ts-agent-run__footer{display:flex;align-items:center;gap:var(--ts-space-2);padding-block-start:var(--ts-space-1)}

/* Mobile preview + notes row */
.tb-mobile-row{display:grid;grid-template-columns:minmax(18rem,1fr) minmax(0,44rem);gap:var(--ts-space-6);margin-block-start:var(--ts-space-8);align-items:start}
.spec-cell{padding:var(--ts-space-6);border:1px solid var(--ts-border-subtle);border-radius:var(--ts-radius-xl);background:var(--ts-panel);min-inline-size:0}
.spec-cell > h2{margin:0 0 var(--ts-space-4);color:var(--ts-text-secondary);font-size:var(--ts-text-xs-font-size);font-weight:600;letter-spacing:.04em;text-transform:uppercase}
.spec-notes{margin:0;padding-inline-start:var(--ts-space-5);color:var(--ts-text-secondary);font-size:var(--ts-text-sm-font-size);line-height:1.65}
.spec-notes li + li{margin-block-start:var(--ts-space-2-5)}

/* Phone frames */
.tb-phones{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--ts-space-5);align-items:start}
.tb-phone-col{margin:0;display:grid;gap:var(--ts-space-2-5);justify-items:center;min-inline-size:0}
.tb-phone-caption{color:var(--ts-text-secondary);font-size:var(--ts-text-xs-font-size);font-weight:500;text-align:center}
.phone{inline-size:min(20rem,100%);margin-inline:auto;border-radius:var(--ts-radius-4xl);padding:var(--ts-space-2-5);background:var(--ts-gray-1000);box-shadow:var(--ts-shadow-overlay),var(--ts-shadow-hairline)}
.phone__screen{border-radius:var(--ts-radius-3xl);overflow:hidden;background:var(--ts-panel);display:grid}
.phone__screen--sheet{position:relative;min-block-size:33.5rem;align-content:end}
.tb-phone-behind{position:absolute;inset:0;display:grid;align-content:start;pointer-events:none}
.tb-sheet-backdrop{position:absolute;inset:0;background:var(--ts-backdrop);z-index:1}
.tb-sheet{position:relative;z-index:2;display:grid;gap:var(--ts-space-3);padding:var(--ts-space-2-5) var(--ts-space-4) var(--ts-space-5);border-start-start-radius:var(--ts-radius-2xl);border-start-end-radius:var(--ts-radius-2xl);border-block-start:1px solid var(--ts-border-subtle);background:var(--ts-surface-elevated);box-shadow:var(--ts-shadow-overlay)}
.tb-sheet__handle{inline-size:var(--ts-space-9);block-size:var(--ts-space-1);border-radius:var(--ts-radius-full);background:var(--ts-border-strong);justify-self:center}
.tb-sheet__head{display:flex;align-items:flex-start;justify-content:space-between;gap:var(--ts-space-2);padding-block-end:var(--ts-space-2);border-block-end:1px solid var(--ts-border-subtle)}
.tb-sheet__copy{display:grid;gap:var(--ts-space-0-5);min-inline-size:0}
.tb-sheet__title{color:var(--ts-text-emphasis);font-size:var(--ts-text-sm-font-size);font-weight:600}
.tb-sheet__subtitle{color:var(--ts-text-secondary);font-size:var(--ts-text-xs-font-size)}
.tb-sheet__body{min-inline-size:0}
.tb-phone-top{display:grid;gap:var(--ts-space-3);padding:var(--ts-space-4);border-block-end:1px solid var(--ts-border-subtle);background:var(--ts-surface)}
.tb-phone-top .ts-avatar-stack > .ts-avatar,.tb-phone-top .ts-avatar-stack > .ts-avatar-stack__more{border-color:var(--ts-surface)}
.spec-code{font-family:var(--ts-font-mono);font-size:var(--ts-text-2xs-font-size);padding:var(--ts-space-0-5) var(--ts-space-1);border-radius:var(--ts-radius-xs);background:var(--ts-surface-secondary);color:var(--ts-text-secondary)}
.tb-phone-head{display:flex;align-items:center;justify-content:space-between;gap:var(--ts-space-2)}
.tb-phone-head strong{color:var(--ts-text-emphasis);font-size:var(--ts-heading-xs-font-size)}
.tb-phone-tabs{inline-size:100%;display:grid;grid-template-columns:1fr 1fr}
.tb-phone-tabs .ts-segmented-control__item{font-size:var(--ts-text-xs-font-size);font-weight:500;min-block-size:var(--ts-control-sm)}
.tb-phone-tabs .ts-segmented-control__item.is-active{background:var(--ts-segmented-thumb);color:var(--ts-text-emphasis);box-shadow:var(--ts-shadow-100)}
.tb-tab-count{display:inline-grid;place-items:center;min-inline-size:var(--ts-space-4);block-size:var(--ts-space-4);padding-inline:var(--ts-space-1);border-radius:var(--ts-radius-full);background:var(--ts-primary-soft);color:var(--ts-text-secondary);font-size:var(--ts-text-2xs-font-size);font-variant-numeric:tabular-nums}
.tb-phone-body{display:grid;gap:var(--ts-space-3);padding:var(--ts-space-3);background:var(--ts-panel)}

/* Specimens section */
.spec-section{margin-block-start:var(--ts-space-12)}
.spec-section__head{margin-block-end:var(--ts-space-6)}
.spec-section__head h2{margin:0;color:var(--ts-text-emphasis);font-size:var(--ts-heading-lg-font-size);line-height:var(--ts-heading-lg-line-height);font-weight:600}
.spec-section__head p{margin:var(--ts-space-2) 0 0;color:var(--ts-text-secondary);font-size:var(--ts-text-sm-font-size);max-inline-size:66ch}
.spec-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--ts-space-4)}
.spec-card{display:flex;flex-direction:column;gap:var(--ts-space-4);padding:var(--ts-space-5);border:1px solid var(--ts-border-subtle);border-radius:var(--ts-radius-2xl);background:var(--ts-panel);min-inline-size:0}
.spec-card--wide{grid-column:1 / -1}
.spec-card > h3{margin:0;color:var(--ts-text-secondary);font-size:var(--ts-text-xs-font-size);font-weight:600;letter-spacing:.04em;text-transform:uppercase}
.spec-rows{display:grid;gap:var(--ts-space-4)}
.spec-group{display:flex;align-items:center;flex-wrap:wrap;gap:var(--ts-space-5)}
.spec-group--baseline{align-items:flex-end}
.spec-item{display:inline-flex;align-items:center;gap:var(--ts-space-2);color:var(--ts-text-secondary);font-size:var(--ts-text-xs-font-size)}
.spec-stack-row{display:flex;align-items:center;flex-wrap:wrap;gap:var(--ts-space-3)}
.spec-caption{color:var(--ts-text-secondary);font-size:var(--ts-text-xs-font-size)}
.spec-progress-list{display:grid;gap:var(--ts-space-3)}
.spec-progress-item{display:grid;gap:var(--ts-space-1-5)}
.spec-progress-head{display:flex;align-items:center;justify-content:space-between;color:var(--ts-text);font-size:var(--ts-text-xs-font-size)}
.spec-toast-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--ts-space-3)}
.spec-toast-grid .ts-toast{max-inline-size:none}
.spec-run-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--ts-space-4);align-items:start}
.spec-motion{margin:auto 0 0;padding-block-start:var(--ts-space-3);border-block-start:1px solid var(--ts-border-subtle);color:var(--ts-text-tertiary);font-size:var(--ts-text-xs-font-size);line-height:var(--ts-text-xs-line-height)}

/* Dark-theme token adjustments for status badge/icon readability */
[data-theme="dark"] .ts-toast__icon--success{color:var(--ts-success-surface-text)}
[data-theme="dark"] .ts-toast__icon--warning{color:var(--ts-warning-surface-text)}
[data-theme="dark"] .ts-toast__icon--danger{color:var(--ts-danger-surface-text)}
[data-theme="dark"] .ts-agent-run__mark--done{color:var(--ts-success-surface-text)}
[data-theme="dark"] .ts-agent-run__mark--paused{color:var(--ts-warning-surface-text)}
[data-theme="dark"] .ts-agent-run__mark--failed{color:var(--ts-danger-surface-text)}
[data-theme="dark"] .ts-agent-run__step--failed{color:var(--ts-danger-surface-text)}
[data-theme="dark"] .phone{background:var(--ts-gray-200)}

/* Responsive breakpoints: below 1024px (64rem) stack thread & work pane and show tab bar; no overflow at 390px */
@media (max-width: 68rem) {
  .tb-mobile-row{grid-template-columns:minmax(0,1fr)}
}
@media (max-width: 64rem) {
  .tb-layout{grid-template-columns:minmax(0,1fr)}
  .tb-mobile-tabs{display:grid;grid-template-columns:1fr 1fr;inline-size:100%}
  .tb-mobile-tabs .ts-segmented-control__item.is-active{background:var(--ts-segmented-thumb);color:var(--ts-text-emphasis);box-shadow:var(--ts-shadow-100)}
}
@media (max-width: 52rem) {
  .board{padding:var(--ts-space-6) var(--ts-space-4) var(--ts-space-12)}
  .board > h1{font-size:var(--ts-heading-2xl-font-size);line-height:var(--ts-heading-2xl-line-height)}
  .spec-grid,.spec-toast-grid,.spec-run-grid,.tb-phones{grid-template-columns:minmax(0,1fr)}
  .ts-toast{flex-wrap:wrap}
  .ts-agent-run__header{flex-wrap:wrap}
  .tb-thread__log{padding:var(--ts-space-4)}
}
`;

function body(l) {
	const c = copy[l];
	return `<main class="board">
<p class="eyebrow">${c.eyebrow}</p>
<h1>${c.boardTitle}</h1>
<p class="lead">${c.boardLead}</p>

<div class="frame">
  <div class="template-shell">
    ${sidebar(l)}
    <main class="template-shell__panel">
      ${pageHeader(l)}
      <div class="ts-segmented-control tb-mobile-tabs" data-slot="segmented-control" role="tablist">
        <button type="button" class="ts-segmented-control__item is-active" data-slot="segmented-control-item" data-checked role="tab" aria-selected="true">${c.tabs[0]}</button>
        <button type="button" class="ts-segmented-control__item" data-slot="segmented-control-item" role="tab" aria-selected="false">${c.tabs[1]} <span class="tb-tab-count">${num(4, l)}</span></button>
      </div>
      <div class="tb-layout">
        ${threadPane(l)}
        ${workPane(l)}
      </div>
      <div class="tb-toast-dock">
        ${toast({ tone: "success", title: c.toast.title, body: c.toast.body, action: c.toast.action, closeLabel: c.toast.close })}
      </div>
    </main>
  </div>
</div>

<div class="tb-mobile-row">
  <section class="spec-cell">
    <h2>${c.mobileSection.notesTitle}</h2>
    <ul class="spec-notes">${c.mobileSection.notes.map((n) => `<li>${n}</li>`).join("")}</ul>
  </section>
  <section class="spec-cell">
    <h2>${c.mobileSection.title}</h2>
    <div class="tb-phones">
      ${phoneTabPreview(l)}
      ${phoneSheetPreview(l)}
    </div>
  </section>
</div>

${specimens(l)}
</main>`;
}

const out = (name) => new URL(name, import.meta.url);
for (const [l, theme] of [
	["en", "light"],
	["en", "dark"],
	["ar", "light"],
]) {
	writeFileSync(
		out(`team-board-${l}-${theme}.html`),
		page({ title: `Team board comp (${l}, ${theme})`, locale: l, theme, css, body: body(l) }),
	);
}
