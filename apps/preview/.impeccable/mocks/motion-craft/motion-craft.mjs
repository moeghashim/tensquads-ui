// Run from the repository root with node. The browser shares the generator's integrator.
import { readFileSync, writeFileSync } from "node:fs";
import { page, R } from "../date-range/kit.mjs";

function step({ k, d, m }, x, v, goal, h) {
	const a = (p, u) => (k * (goal - p) - d * u) / m;
	const a1 = a(x, v),
		v2 = v + (h * a1) / 2;
	const a2 = a(x + (h * v) / 2, v2),
		v3 = v + (h * a2) / 2;
	const a3 = a(x + (h * v2) / 2, v3),
		v4 = v + h * a3;
	const a4 = a(x + h * v3, v4);
	return [x + (h * (v + 2 * v2 + 2 * v3 + v4)) / 6, v + (h * (a1 + 2 * a2 + 2 * a3 + a4)) / 6];
}

function spring(name, k, d, m = 1) {
	const spec = { name, k, d, m },
		samples = [0];
	let x = 0,
		v = 0;
	// Settle within 0.1% displacement and 1% of the travel per second.
	while (Math.abs(1 - x) > 0.001 || Math.abs(v) > 0.01) {
		[x, v] = step(spec, x, v, 1, 0.004);
		samples.push(+x.toFixed(5));
	}
	samples[samples.length - 1] = 1;
	const ms = (samples.length - 1) * 4;
	const points = samples
		.map((y, i) => [(i * 200) / (samples.length - 1), 76 - y * 56].map((n) => n.toFixed(2)).join(","))
		.join(" ");
	return { ...spec, ms, points, css: `--ts-spring-${name}:linear(${samples});--ts-duration-spring-${name}:${ms}ms;` };
}
const springs = [
	spring("snappy", 480, 34),
	spring("smooth", 300, 30),
	spring("bouncy", 380, 20),
	spring("gentle", 180, 24),
];
const variants = ["en-light", "en-dark", "ar-light"];
const portraits = ["petra", "machu", "angkor"].map(
	(slug) =>
		"data:image/webp;base64," + readFileSync(`${R}/design/mascots/portraits/web/${slug}-320.webp`).toString("base64"),
);

const css = `
:root{${springs.map((s) => s.css).join("")}--slow:1;--quick:calc(var(--slow)*var(--ts-duration-spring-snappy)) var(--ts-spring-snappy);--flow:calc(var(--slow)*var(--ts-duration-spring-smooth)) var(--ts-spring-smooth);--pop:calc(var(--slow)*var(--ts-duration-spring-bouncy)) var(--ts-spring-bouncy);scroll-padding-block-start:92px}
body{font-size:14px;line-height:1.5;font-variant-numeric:tabular-nums}
h1,h2,h3,p{margin:0}h1{font-size:clamp(32px,4vw,46px);line-height:1.2}h2{font-size:24px}h3{font-size:17px}h1,h2,h3,b,strong{font-weight:600}
p,small,.muted,nav a,header a{color:var(--ts-text-secondary)}small,nav,header,code{font-size:12px}
button:where(:not(.ts-button)),input,select{font:inherit;color:inherit}button,select,a,input[type=checkbox]{cursor:pointer}@layer reset{button:not(.ts-button){border:0;background:none;padding:0}}a{color:inherit;text-decoration:none}
:focus-visible{outline:2px solid var(--ts-ring);outline-offset:2px}
[hidden]{display:none!important}
.wrap{inline-size:min(1120px,94%);margin-inline:auto}
header{position:sticky;inset-block-start:0;z-index:20;background:var(--ts-surface);border-block-end:1px solid var(--ts-border-subtle)}
.row,nav,.bar,.split,.choices{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.split,.bar{justify-content:space-between}
.bar{padding-block:12px}.bar b{font-size:15px}
nav a,header a{padding:5px 3px}a:hover,a[aria-current]{color:var(--ts-text);text-decoration:underline;text-underline-offset:5px}
input{accent-color:var(--ts-primary-solid);vertical-align:middle}
main{padding-block:44px 90px}section{margin-block-start:52px}section>h2{margin-block-end:16px}h2 small{margin-inline-end:12px;font-size:15px}
.intro{margin-block-end:24px}.intro p{font-size:16px;margin-block-start:8px}
.grid,.curves,.stats{display:grid;gap:16px;grid-template-columns:repeat(2,minmax(0,1fr));align-items:start}
.surface,article,.curve,.node,.toast,.dock,.menu{background:var(--ts-surface);border:1px solid var(--ts-border-subtle);border-radius:var(--ts-radius-2xl);box-shadow:var(--ts-shadow-100);min-inline-size:0}
article{padding:22px}article>p,.intro+p{margin-block-start:6px}article>.row,article>.split+div,.space{margin-block-start:16px}
.curves{grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}
.curve{padding:16px;text-align:start;transition:transform var(--quick)}.curve:hover{transform:translateY(-2px)}.curve[aria-pressed=true]{border-color:var(--ts-text);box-shadow:inset 0 0 0 1px var(--ts-text)}
.curve b{font-size:16px}.curve svg{display:block;inline-size:100%;block-size:92px;margin-block:8px}
.curve polyline{stroke:currentColor;stroke-width:2;fill:none;vector-effect:non-scaling-stroke}
.curve path{stroke:var(--ts-border-strong);stroke-dasharray:3 3}
.race{margin-block-start:14px;display:grid;grid-template-columns:220px 1fr;gap:26px;align-items:center}
.lane{display:grid;grid-template-columns:104px 1fr;align-items:center;gap:8px;font-size:13px;min-block-size:40px}
.track{margin-inline:14%;background:var(--ts-border-strong);block-size:2px;position:relative}
.track i{position:absolute;inset-block-start:-9px;inset-inline-start:0;inline-size:20px;block-size:20px;border-radius:50%;background:var(--ts-primary-solid);transition:inset-inline-start calc(var(--slow)*var(--time)) var(--ease)}
.lane:last-child i{background:var(--ts-surface);border:2px solid var(--ts-text-secondary);--ease:var(--ts-ease-move)}
.go i{inset-inline-start:calc(100% - 20px)}
.inset,.choices,input[type=search]{background:var(--ts-surface-secondary);border-radius:var(--ts-radius-lg);padding:14px}
.choices{position:relative;isolation:isolate;padding:3px;gap:0;inline-size:max-content;max-inline-size:100%}
.choices button{padding:5px 10px;font-weight:500;font-size:13px;z-index:1}
.choices i{position:absolute;background:var(--ts-surface);border-radius:var(--ts-radius-md);box-shadow:var(--ts-shadow-100);transition:inset-inline-start var(--quick),inset-block-start var(--quick),inline-size var(--quick)}
.tabs{background:none}.tabs i{border-block-end:2px solid var(--ts-text);border-radius:0;box-shadow:none}
.clip{overflow:clip}.clip>div{display:flow-root}
.stats{grid-template-columns:repeat(3,1fr);gap:8px}.stats b{display:block;font-size:22px}
.approval{padding:16px}.approval p{margin-block:6px 14px}.mark{inline-size:24px;color:var(--ts-success-text);stroke-dasharray:1;animation:draw var(--pop)}
@keyframes draw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
.enter{animation:resolve var(--flow)}@keyframes resolve{from{opacity:0;filter:blur(4px);transform:translateY(9px)}}
.stage,.board{position:relative;overflow:clip;border-radius:var(--ts-radius-lg);background:var(--ts-surface-secondary)}
.stage{block-size:300px}.dock{position:absolute;inset-inline-end:14px;inset-block-end:14px;box-shadow:var(--ts-shadow-overlay);transform-origin:0 0;border-radius:var(--ts-radius-full)}
.dock.open{inline-size:calc(100% - 28px);padding:18px;border-radius:var(--ts-radius-2xl)}
.dock:not(.open) .messages,.open #launch{display:none}
#launch{padding-block:6px;padding-inline:8px 16px}.avatar{inline-size:34px;block-size:34px;object-fit:contain}
.deck{position:relative;block-size:202px;overflow:clip}.toast{position:absolute;inset-inline:4%;inset-block-end:4px;padding:13px;box-shadow:var(--ts-shadow-300);touch-action:pan-y;transition:transform var(--flow),opacity var(--flow);transform:translateY(calc(var(--i)*-10px)) scale(calc(1 - var(--i)*.05))}
.deck:is(:hover,:focus-within) .toast{transform:translateY(calc(var(--i)*-64px))}
.sheet{position:absolute;inset-block:0;inset-inline-end:0;inline-size:80%;background:var(--ts-surface);box-shadow:var(--ts-shadow-overlay);padding:20px;touch-action:pan-y}
#drawer{block-size:202px;display:grid;place-items:center}
.menu{position:absolute;inset-block-start:calc(100% + 6px);inset-inline-end:0;box-shadow:var(--ts-shadow-overlay);z-index:4;padding:6px;transform-origin:100% 0;transition:transform var(--quick),opacity var(--quick);inline-size:170px}
:dir(rtl).menu{transform-origin:0 0}.menu[inert]{opacity:0;transform:translateY(-6px) scale(.82)}
.menu button,.question,.cmd{display:flex;align-items:center;justify-content:space-between;inline-size:100%;padding:10px;border-radius:var(--ts-radius-md)}
.menu button:hover,.question:hover,.cmd:hover{background:var(--ts-ghost-hover)}
input[type=search]{inline-size:100%;border:1px solid var(--ts-border);font-size:16px;padding:10px}
.question:after{content:"+"}.question[aria-expanded=true]:after{content:"−"}
.answer{padding:0 10px 12px}.hero{display:grid;place-items:center;block-size:190px}
.hero img{inline-size:100%;block-size:100%;object-fit:contain}
#stages{position:relative;display:flex;justify-content:space-around;isolation:isolate;margin-block:52px 32px}
#stages:before,#rail{content:"";position:absolute;inset-inline-start:16.667%;inset-block-start:33px;block-size:3px;inline-size:66.666%;background:var(--ts-border);z-index:-1}
#rail{background:var(--ts-success-solid);transition:inline-size var(--flow);inline-size:0}
.agent{text-align:center;transition:transform var(--pop)}.agent img{display:block;inline-size:66px;block-size:66px;border-radius:50%;margin-block-end:8px}.agent.active{transform:translateY(-7px)}.active img{box-shadow:var(--ts-shadow-400)}
.board{block-size:360px;background-image:radial-gradient(var(--ts-border-strong) 1px,transparent 1px);background-size:16px 16px;touch-action:none}
#world,.board svg{position:absolute;inset:0;overflow:visible;transform-origin:0 0}
.node{position:absolute;inline-size:146px;block-size:64px;display:flex;justify-content:center;align-items:center;gap:5px;cursor:grab;user-select:none;box-shadow:var(--ts-shadow-node);border-radius:var(--ts-radius-lg);font-weight:500}
.port{position:absolute;inline-size:14px;block-size:14px;border-radius:50%;background:var(--ts-text);border:3px solid var(--ts-surface);box-shadow:var(--ts-shadow-handle);inset-inline-end:-8px;cursor:crosshair}
.port.in{inset-inline-start:-8px;inset-inline-end:auto;background:var(--ts-surface);border-color:var(--ts-text-secondary)}.port.hot{scale:1.6}
.board path{fill:none;stroke:var(--ts-text-secondary);stroke-width:2}.board circle{fill:var(--ts-success-solid)}
.table{overflow:auto}table{inline-size:100%;text-align:start;border-collapse:collapse}th,td{text-align:start;padding:12px;border-block-end:1px solid var(--ts-border-subtle);white-space:nowrap}
[data-ts-motion-reduced] *{transition:none!important;animation:none!important}
@media(max-width:970px){.bar{gap:5px}nav{order:3;inline-size:100%;justify-content:center}.curves{grid-template-columns:repeat(2,minmax(0,1fr))}:root{scroll-padding-block-start:145px}}
@media(max-width:740px){.grid,.race{grid-template-columns:minmax(0,1fr)}.bar b{display:none}article{padding:14px}.curve{padding:10px}.curve svg{block-size:66px}.curve small{font-size:11px}.bar .row,nav{gap:6px}.bar{justify-content:center;padding-block:6px}.bar a{padding:2px}.choices button{padding:5px 7px}.race{gap:12px}.stats .inset{padding:8px}.stats b{font-size:18px}.lane{grid-template-columns:80px 1fr}.board{block-size:280px}main{padding-block-start:24px}}
`;
function layout({ t, $, names, states, images, specs, labels, uses, actions, running, request, avatar, btn }) {
	const group = (id, items, cls = "") =>
		`<div id="${id}" class="choices ${cls}"><i></i>${items.map((x) => `<button>${x}</button>`).join("")}</div>`;
	const clip = (id, body) => `<div id="${id}" class="clip"><div>${body}</div></div>`;
	const titles = t(
		["Stream to screen", "Touch and depth", "Squadmates", "Workflow canvas", "Spring tokens"],
		["من البث إلى الشاشة", "اللمس والعمق", "أعضاء الفريق", "لوحة سير العمل", "رموز الحركة"],
	);
	const section = (i) => `<section id="p${i}"><h2><small>0${i}</small>${titles[i - 1]}</h2>`;
	const note = t(
		"I excluded subscribers who already used the offer.",
		"استبعدت المشتركين الذين استخدموا العرض من قبل.",
	);
	const close = t("Close", "إغلاق");
	const questions = t(
		["Who gets the offer?", "When does it go out?", "Can I cancel it?"],
		["من يستلم العرض؟", "متى يرسل؟", "هل يمكن إلغاء الإرسال؟"],
	);
	const answers = t(
		[
			"Only active subscribers who haven’t redeemed the offer.",
			"Tomorrow at 9 AM in each subscriber’s time zone.",
			"Yes. Select Cancel in Scheduled before the first send.",
		],
		[
			"المشتركون النشطون الذين لم يستخدموا العرض.",
			"غدًا الساعة ٩ صباحًا حسب توقيت كل مشترك.",
			"نعم، اختر إلغاء في قائمة الرسائل المجدولة قبل أول إرسال.",
		],
	);
	const root = document.documentElement;
	document.body.insertAdjacentHTML(
		"afterbegin",
		`
 <header><div class="wrap bar"><b>${t("Motion lab", "مختبر الحركة")}</b>
 <nav>${t(["Stream", "Touch", "Agents", "Canvas", "Tokens"], ["البث", "اللمس", "الفريق", "اللوحة", "الرموز"])
		.map((l, i) => `<a href="#p${i + 1}">${l}</a>`)
		.join("")}</nav>
 <div class="row">${group("speed", ["1×", "0.5×", "0.25×"])}<label><input id="reduce" type="checkbox"> ${t("Reduce motion", "تقليل الحركة")}</label></div>
 <div class="row" dir="ltr">${["en-light", "en-dark", "ar-light"].map((v, i) => `<a ${v === root.lang + "-" + root.dataset.theme ? 'aria-current="page"' : ""} href="motion-craft-${v}.html">${["EN Light", "EN Dark", "AR Light"][i]}</a>`).join("")}</div></div></header>
 <main class="wrap"><div class="intro"><h1>${t("Motion Craft", "فن الحركة")}</h1><p>${t("Choose a spring, then reverse the race mid-flight to feel how it responds.", "اختر نابضًا ثم اعكس اتجاه السباق أثناء الحركة لتجربة استجابته.")}</p></div>
 <div class="curves">${specs
		.map(
			(
				{ k, d, m, ms, points },
				i,
			) => `<button class="curve"><span class="split"><b>${labels[i]}</b><small dir="ltr">${ms} ms</small></span>
 <svg viewBox="0 0 200 84" preserveAspectRatio="none" aria-hidden="true"><path d="M0 20H200M0 76H200M50 0V84M100 0V84M150 0V84"/><polyline points="${points}"/></svg>
 <small dir="ltr">k ${k} · d ${d} · m ${m}</small></button>`,
		)
		.join("")}</div>
 <article class="race"><div><h3>${t("Spring vs. cubic-bezier", "النابض مقابل منحنى بيزيه")}</h3><p id="use"></p><div class="row space">${btn("race", t("Start race", "ابدأ السباق"), "solid")}</div></div>
 <div id="lanes"><div class="lane"><b id="type"></b><div class="track"><i></i></div></div><div class="lane"><span dir="ltr">ease-move</span><div class="track"><i></i></div></div></div></article>
 ${section(1)}<div class="grid"><article><div class="split"><h3>${t("OpenUI reply", "رد OpenUI")}</h3>${group("pace", t(["Fast", "Slow"], ["سريع", "بطيء"]))}${btn("replay", t("Replay stream", "إعادة البث"))}</div>
 <div class="row">${avatar(0)}<b>${names[0]}</b></div>
 ${clip(
		"reply",
		`<div id="blocks"><p class="space">${t("The audience is ready. Here’s the forecast.", "الجمهور جاهز. إليك التوقعات.")}</p>
 <div class="stats space">${t(["Audience", "Opens", "Orders"], ["الجمهور", "الفتح", "الطلبات"])
		.map(
			(s, i) =>
				`<div class="inset"><small>${s}</small><b>${t(["2,480", "42%", "136"], ["٢٬٤٨٠", "٤٢٪", "١٣٦"])[i]}</b></div>`,
		)
		.join("")}</div>
 <div class="surface approval space" id="approval">${request}</div><p class="space">${note}</p></div>`,
 )}
 </article><article><h3>${t("Chat launcher", "نافذة المحادثة")}</h3><p>${t("Open the dock and close it before it settles.", "افتح المحادثة وأغلقها قبل أن تستقر.")}</p>
 <div class="stage space"><div class="dock" id="dock"><button class="row" id="launch">${avatar(0)}${t("Ask Petra", "اسأل بترا")}</button><div class="messages"><div class="split"><b class="row">${avatar(0)}${names[0]}</b>${btn("shut", close, "ghost")}</div><div class="inset space">${note}</div><div class="space">${btn("review", actions[0])}</div></div></div></div></article></div></section>
 ${section(2)}<div class="grid"><article><div class="split"><h3>${t("Toast stack", "الإشعارات")}</h3>${btn("push", t("Push toast", "إضافة إشعار"), "solid")}</div><p>${t("Hover to expand. Swipe right to dismiss.", "مرّر المؤشر للتوسيع واسحب لليسار للإغلاق.")}</p><div class="deck" id="deck"></div></article>
 <article><div class="split"><h3>${t("Side sheet", "اللوحة الجانبية")}</h3>${btn("open", t("Open drawer", "فتح اللوحة"))}</div><p>${t("Drag toward the right edge or flick to close.", "اسحب باتجاه الحافة اليسرى أو ادفع بسرعة للإغلاق.")}</p>
 <div class="stage space" id="drawer"><small>${t("Campaign workspace", "مساحة الحملة")}</small><div class="sheet" id="sheet" inert><div class="split"><b>${actions[0]}</b>${btn("dismiss", close, "ghost")}</div><p class="space">${note}</p></div></div></article>
 <article><div class="split"><h3>${t("Command palette", "لوحة الأوامر")}</h3><div style="position:relative">${btn("filter", t("Filter ▾", "تصفية ▾"))}<div id="menu" class="menu" inert>${[t("All", "الكل"), ...actions].map((a) => `<button>${a}</button>`).join("")}</div></div></div>
 <div class="surface space"><input id="search" type="search" aria-label="${t("Search", "بحث")}" placeholder="${t("Find a command…", "ابحث عن أمر…")}">${clip("commands", "")}</div><p id="selection" aria-live="polite"></p></article>
 <article><div class="split"><h3>${t("Campaign details", "تفاصيل الحملة")}</h3>${group("segment", t(["Email", "SMS"], ["بريد", "رسائل"]))}</div>
 ${group("tabs", t(["Audience", "Schedule", "Delivery"], ["الجمهور", "الجدولة", "الإرسال"]), "tabs")}<p id="detail"></p>
 ${questions.map((q, i) => `<button class="question" aria-expanded="false">${q}</button>${clip("answer" + i, `<p class="answer" hidden>${answers[i]}</p>`)}`).join("")}</article></div></section>
 ${section(3)}<div class="grid"><article><div class="split"><h3>${t("Agent state", "حالة العضو")}</h3>${group("agent", names)}</div>
 <div class="hero inset" id="hero"><div id="tilt"><div id="impulse"><div class="ts-squadmate" data-animated data-state="idle" style="--ts-squadmate-size:150px" id="actor"><img class="ts-squadmate__motion" id="face" src="${images[0]}" alt="${names[0]}"></div></div></div></div>${group("states", states)}</article>
 <article><div class="split"><h3>${t("Agent handoff", "تسليم المهمة")}</h3>${btn("handoff", t("Run handoff", "بدء التسليم"), "solid")}</div>
 <div id="stages"><i id="rail"></i>${names.map((n, i) => `<div class="agent"><img class="surface" src="${images[i]}" alt="">${n}</div>`).join("")}</div><div class="inset" id="run" aria-live="polite">${t("Ready to plan the campaign", "جاهز لتخطيط الحملة")}</div></article></div></section>
 ${section(4)}<article><div class="split"><div class="row">${btn("scramble", t("Scramble", "بعثرة"))}${btn("tidy", t("Tidy layout", "ترتيب") + " <bdi>⌘⇧L</bdi>", "solid")}${btn("fit", t("Fit view", "احتواء"))}${btn("zoom", t("Zoom in", "تكبير"))}</div>${btn("play", running)}</div>
 <p>${t("Drag the canvas to pan. Move a node or pull a solid port to an open input.", "اسحب اللوحة أو العقد لتحريكها. اسحب من منفذ ممتلئ إلى مدخل فارغ لإضافة مسار.")}</p>
 <div class="board space" id="board"><div id="world"><svg width="100%" height="100%" id="wires"></svg></div></div></article></section>
 ${section(5)}<article class="table"><table><thead><tr>${t(
		["Curve", "Duration", "k / d / m", "Use"],
		["المنحنى", "المدة", "المعاملات", "الاستخدام"],
 )
		.map((s) => `<th>${s}</th>`)
		.join(
			"",
		)}</tr></thead><tbody>${specs.map(({ name, k, d, m, ms }, i) => `<tr><td><code dir="ltr">--ts-spring-${name}</code></td><td><code dir="ltr">--ts-duration-spring-${name} · ${ms}ms</code></td><td><bdi>${k} / ${d} / ${m}</bdi></td><td>${uses[i]}</td></tr>`).join("")}</tbody></table></article></section></main>`,
	);
}
function lab(specs, images) {
	const root = document.documentElement,
		rtl = root.dir === "rtl",
		dir = rtl ? -1 : 1;
	const t = (en, ar) => (rtl ? ar : en),
		$ = (id) => document.getElementById(id);
	const btn = (id, label, v = "outline") =>
		`<button id="${id}" data-slot="button" class="ts-button ts-button--sm ts-button--${v} ts-motion-press">${label}</button>`;
	const avatar = (i) => `<img alt="" class="avatar" draggable="false" src="${images[i]}">`;
	const names = t(["Petra", "Machu", "Angkor"], ["بترا", "ماتشو", "أنغكور"]);
	const states = t(
		["Idle", "Planning", "Running", "Checking", "Done", "Escalated"],
		["انتظار", "تخطيط", "تنفيذ", "تحقق", "اكتمال", "تصعيد"],
	);
	const uses = t(
		["Workspace controls", "Resizing surfaces", "Celebrations", "Camera and layout"],
		["عناصر التحكم", "تغيير الأبعاد", "الاحتفال", "الكاميرا والترتيب"],
	);
	const labels = t(["Snappy", "Smooth", "Bouncy", "Gentle"], ["سريعة", "سلسة", "نابضة", "هادئة"]);
	const actions = t(
		["Review campaign", "Export report", "Schedule launch", "Invite teammate"],
		["مراجعة الحملة", "تصدير التقرير", "جدولة الإطلاق", "دعوة زميل"],
	);
	const running = t("Running", "قيد التشغيل");
	const request = `<b>${t("Launch the winter campaign?", "هل نطلق حملة الشتاء؟")}</b><p>${t("Send the offer to 2,480 subscribers tomorrow at 9 AM.", "إرسال العرض إلى ٢٬٤٨٠ مشتركًا غدًا الساعة ٩ صباحًا.")}</p><div class="row">${btn("yes", t("Approve", "موافقة"), "solid")}${btn("no", t("Decline", "رفض"))}</div>`;
	layout({ t, $, names, states, images, specs, labels, uses, actions, running, request, avatar, btn });
	const reduced = () => $("reduce").checked;
	let slow = 1,
		clock = 0,
		last = performance.now();
	const pending = new Set(),
		active = new Set();
	function tick(now) {
		const dt = Math.max(0, Math.min(64, now - last)) / slow;
		last = now;
		clock += dt;
		for (const task of pending)
			if (clock >= task.at) {
				pending.delete(task);
				task.done();
			}
		for (const a of active) a.update(dt / 1000);
		paint(clock);
		requestAnimationFrame(tick);
	}
	const wait = (ms) => new Promise((done) => pending.add({ at: clock + ms, done }));
	function motor(x, draw, index = 1) {
		let v = 0,
			goal = x;
		const a = {
			get value() {
				return x;
			},
			set(n) {
				active.delete(a);
				v = 0;
				goal = x = n;
				draw(x);
			},
			to(n, velocity = v) {
				goal = n;
				v = velocity;
				if (reduced()) a.set(n);
				else active.add(a);
			},
			update(dt) {
				for (let left = dt; left > 0; left -= 1 / 120)
					[x, v] = step(specs[index], x, v, goal, Math.min(left, 1 / 120));
				if (reduced() || (Math.abs(x - goal) < 0.001 && Math.abs(v) < 0.01)) a.set(goal);
				else draw(x);
			},
		};
		draw(x);
		return a;
	}
	function choose(id, change) {
		const box = $(id),
			pill = box.firstElementChild,
			buttons = [...box.querySelectorAll("button")];
		let selected = 0;
		function place() {
			const b = buttons[selected];
			Object.assign(pill.style, {
				insetInlineStart: (rtl ? box.clientWidth - b.offsetLeft - b.offsetWidth : b.offsetLeft) + "px",
				insetBlockStart: b.offsetTop + "px",
				inlineSize: b.offsetWidth + "px",
				blockSize: b.offsetHeight + "px",
			});
		}
		function pick(i) {
			selected = i;
			buttons.forEach((b, j) => b.setAttribute("aria-pressed", i === j));
			place();
			change(i);
		}
		buttons.forEach((b, i) => (b.onclick = () => pick(i)));
		new ResizeObserver(place).observe(box);
		pick(0);
	}
	choose("speed", (i) => {
		slow = 2 ** i;
		root.style.setProperty("--slow", slow);
		for (const a of $("actor").getAnimations({ subtree: true })) a.updatePlaybackRate(1 / slow);
	});
	$("reduce").checked = matchMedia("(prefers-reduced-motion: reduce)").matches;
	$("reduce").onchange = () => {
		root.toggleAttribute("data-ts-motion-reduced", reduced());
		if (reduced()) {
			$("tilt").style.transform = "none";
			for (const a of document.getAnimations()) if (!a.animationName) a.cancel();
		}
	};
	$("reduce").onchange();
	const lanes = $("lanes"),
		curves = [...document.querySelectorAll(".curve")];
	function select(i) {
		curves.forEach((b, j) => b.setAttribute("aria-pressed", i === j));
		$("use").textContent = uses[i];
		$("type").textContent = labels[i];
		lanes.style.setProperty("--time", `var(--ts-duration-spring-${specs[i].name})`);
		lanes.style.setProperty("--ease", `var(--ts-spring-${specs[i].name})`);
	}
	curves.forEach((b, i) => (b.onclick = () => select(i)));
	select(0);
	$("race").onclick = () => {
		lanes.classList.toggle("go");
		$("race").textContent = t("Reverse race", "اعكس الاتجاه");
	};
	const context = {
		t,
		$,
		dir,
		rtl,
		btn,
		choose,
		motor,
		wait,
		reduced,
		images,
		names,
		actions,
		running,
		request,
		avatar,
		slow: () => slow,
	};
	interactions(context);
	const paint = canvas(context);
	document.querySelectorAll(".clip").forEach((box) => {
		const inner = box.firstElementChild;
		const height = motor(inner.offsetHeight, (x) => (box.style.blockSize = Math.max(0, x) + "px"));
		new ResizeObserver(() => height.to(inner.offsetHeight)).observe(inner);
	});
	requestAnimationFrame(tick);
}
function interactions({ t, $, dir, btn, choose, motor, wait, reduced, images, names, actions, request, slow }) {
	const approval = $("approval");
	approval.innerHTML = '<div class="clip"><div></div></div>';
	function show(content, animate = true) {
		approval.firstElementChild.firstElementChild.innerHTML = `<div class="${animate ? "enter" : ""}">${content}</div>`;
	}
	show(request, false);
	approval.onclick = (e) => {
		const id = e.target.id;
		if (id === "undo") {
			show(request);
			$("yes").focus({ preventScroll: true });
			return;
		}
		if (!["yes", "no"].includes(id)) return;
		show(
			`<div class="split"><b class="row"><svg viewBox="0 0 24 24" class="mark"><path pathLength="1" fill="none" stroke="currentColor" stroke-width="2.5" d="M3 12l6 6L21 5"/></svg>${id === "yes" ? t("Campaign scheduled", "تمت الجدولة") : t("Launch declined", "رُفض الإطلاق")}</b>${btn("undo", t("Undo", "تراجع"))}</div>`,
		);
		$("undo").focus({ preventScroll: true });
	};
	let pace = 0,
		replay = 0;
	choose("pace", (i) => (pace = i));
	$("replay").onclick = async () => {
		const run = ++replay,
			blocks = [...$("blocks").children];
		blocks.forEach((el) => (el.hidden = true));
		show(request);
		for (const el of blocks) {
			await wait(pace ? 1050 : 380);
			if (run !== replay) return;
			el.hidden = false;
			el.classList.add("enter");
		}
	};
	const dock = $("dock");
	function flip() {
		const first = dock.getBoundingClientRect();
		dock.getAnimations().forEach((a) => a.cancel());
		const open = dock.classList.toggle("open"),
			last = dock.getBoundingClientRect();
		if (!reduced())
			dock.animate(
				[
					{
						transform: `translate(${first.x - last.x}px,${first.y - last.y}px) scale(${first.width / last.width},${first.height / last.height})`,
					},
					{ transform: "none" },
				],
				{
					duration: parseFloat(getComputedStyle(dock).getPropertyValue("--ts-duration-spring-smooth")) * slow(),
					easing: getComputedStyle(dock).getPropertyValue("--ts-spring-smooth"),
				},
			);
		$(open ? "shut" : "launch").focus({ preventScroll: true });
	}
	$("launch").onclick = $("shut").onclick = flip;
	$("review").onclick = () => {
		approval.scrollIntoView({ block: "center" });
		approval.querySelector("button").focus({ preventScroll: true });
	};
	// Track the last pointer segment so a short flick can carry the sheet past its threshold.
	function swipe(el, offset, finish) {
		el.onpointerdown = (e) => {
			if (e.button || e.target.closest("button")) return;
			el.setPointerCapture(e.pointerId);
			let start = e.clientX,
				prev = start,
				time = e.timeStamp,
				v = 0,
				base = offset.value;
			offset.set(base);
			el.onpointermove = (p) => {
				const x = base + dir * (p.clientX - start);
				v = (dir * (p.clientX - prev) * 1000) / Math.max(1, p.timeStamp - time);
				prev = p.clientX;
				time = p.timeStamp;
				offset.set(x < 0 ? -Math.sqrt(-x) * 3 : x);
			};
			el.onpointerup = el.onpointercancel = (p) => {
				if (p.timeStamp - time > 90) v = 0;
				el.onpointermove = el.onpointerup = el.onpointercancel = null;
				finish(p.type === "pointerup" && (offset.value > el.clientWidth * 0.36 || v > 550), v);
			};
		};
	}
	const sheet = $("sheet");
	const slide = motor(sheet.offsetWidth + 30, (x) => (sheet.style.translate = dir * x + "px"));
	function drawer(open, v) {
		sheet.inert = !open;
		$("open").setAttribute("aria-expanded", open);
		slide.to(open ? 0 : sheet.offsetWidth + 30, v);
	}
	new ResizeObserver(() => {
		if (sheet.inert) slide.set(sheet.offsetWidth + 30);
	}).observe(sheet);
	$("open").onclick = () => drawer(true);
	$("dismiss").onclick = () => drawer(false);
	swipe(sheet, slide, (close, v) => drawer(!close, v));
	let count = 0;
	const deck = $("deck");
	function stack() {
		[...deck.children].reverse().forEach((el, i) => el.style.setProperty("--i", i));
	}
	function push(animate = true) {
		const el = document.createElement("div");
		el.className = "toast split surface";
		el.innerHTML = `<span>${t("Report saved", "تم حفظ التقرير")} · ${++count}</span><button aria-label="${t("Dismiss", "إغلاق")}">×</button>`;
		deck.append(el);
		if (deck.childElementCount > 3) deck.firstElementChild.remove();
		stack();
		let leaving = false;
		const offset = motor(0, (x) => {
			el.style.translate = dir * x + "px";
			if (leaving && x > el.offsetWidth + 16) {
				el.remove();
				stack();
			}
		});
		function finish(close, v = 0) {
			leaving = close;
			if (close) el.inert = true;
			offset.to(close ? el.offsetWidth + 50 : 0, v);
		}
		swipe(el, offset, finish);
		el.querySelector("button").onclick = () => finish(true);
		if (animate && !reduced())
			el.animate(
				[
					{ opacity: 0, translate: "0 18px" },
					{ opacity: 1, translate: "0 0" },
				],
				{ duration: 320 * slow(), easing: "ease-out" },
			);
	}
	$("push").onclick = () => push();
	push(false);
	push(false);
	push(false);
	const search = $("search"),
		menu = $("menu"),
		commands = $("commands").firstElementChild;
	function filter() {
		const matches = actions.filter((x) => x.toLowerCase().includes(search.value.toLowerCase()));
		commands.innerHTML =
			matches.map((x) => `<button class="cmd">${x}</button>`).join("") ||
			`<p class="inset">${t("No matches", "لا نتائج")}</p>`;
	}
	search.oninput = filter;
	filter();
	commands.onclick = (e) => {
		if (e.target.matches("button")) $("selection").textContent = "✓ " + e.target.textContent;
	};
	function popup(open) {
		menu.inert = !open;
		$("filter").setAttribute("aria-expanded", open);
	}
	$("filter").onclick = () => popup(menu.inert);
	menu.onclick = (e) => {
		if (e.target.matches("button")) {
			search.value = e.target === menu.firstElementChild ? "" : e.target.textContent;
			filter();
			popup(false);
			search.focus();
		}
	};
	document.addEventListener("click", (e) => {
		if (!menu.parentElement.contains(e.target)) popup(false);
	});
	document.addEventListener("keydown", (e) => {
		if (e.key === "Escape") {
			if (!menu.inert) popup(false);
			else if (!sheet.inert) drawer(false);
			else if (dock.classList.contains("open")) flip();
		}
	});
	let channel = 0,
		tab = 0;
	function details() {
		$("detail").textContent = t(
			[
				["2,480 subscribers", "Tomorrow, 9 AM", "42% expected opens"],
				["840 contacts", "Tomorrow, noon", "98% expected delivery"],
			],
			[
				["٢٬٤٨٠ مشتركًا", "غدًا، ٩ صباحًا", "٤٢٪ فتح متوقع"],
				["٨٤٠ جهة اتصال", "غدًا، الظهر", "٩٨٪ تسليم متوقع"],
			],
		)[channel][tab];
	}
	choose("segment", (i) => {
		channel = i;
		details();
	});
	choose("tabs", (i) => {
		tab = i;
		details();
	});
	document.querySelectorAll(".question").forEach(
		(b, i) =>
			(b.onclick = () => {
				const p = $("answer" + i).querySelector("p");
				b.setAttribute("aria-expanded", p.hidden);
				p.hidden = !p.hidden;
			}),
	);
	const actor = $("actor"),
		tilt = $("tilt");
	function impulse() {
		const el = $("impulse"),
			from = getComputedStyle(el).transform;
		el.getAnimations().forEach((a) => a.cancel());
		if (!reduced())
			el.animate(
				[
					{ transform: from },
					{ transform: "translateY(4px) scale(.95) rotate(-3deg)", offset: 0.23 },
					{ transform: "translateY(-6px) scale(1.05) rotate(2deg)", offset: 0.57 },
					{ transform: "none" },
				],
				{ duration: 440 * slow(), easing: "ease-in-out" },
			);
	}
	choose("agent", (i) => {
		impulse();
		$("face").src = images[i];
		$("face").alt = names[i];
	});
	choose("states", (i) => {
		impulse();
		actor.dataset.state = ["idle", "planning", "running", "checking", "done", "escalated"][i];
		actor.getAnimations({ subtree: true }).forEach((a) => a.updatePlaybackRate(1 / slow()));
	});
	tilt.style.transition = "transform var(--flow)";
	$("hero").onpointermove = (e) => {
		if (reduced()) return;
		const r = $("hero").getBoundingClientRect(),
			clamp = (x) => Math.max(-1, Math.min(1, x));
		const x = clamp((2 * (e.clientX - r.x)) / r.width - 1),
			y = clamp((2 * (e.clientY - r.y)) / r.height - 1);
		tilt.style.transform = `perspective(500px) translate(${7 * x}px,${5 * y}px) rotateY(${8 * x}deg) rotateX(${-6 * y}deg)`;
	};
	$("hero").onpointerleave = () => (tilt.style.transform = "none");
	let sequence = 0;
	$("handoff").onclick = async () => {
		const id = ++sequence;
		for (let i = 0; i <= 3; i++) {
			if (sequence !== id) return;
			document.querySelectorAll(".agent").forEach((el, j) => el.classList.toggle("active", i === j));
			$("rail").style.inlineSize = (Math.min(2, i) * 100) / 3 + "%";
			$("run").textContent = t(
				[
					"Petra · Planning the launch",
					"Machu · Building the audience",
					"Angkor · Checking delivery",
					"✓ Campaign ready",
				],
				["بترا · تخطيط الإطلاق", "ماتشو · إعداد الجمهور", "أنغكور · التحقق من التسليم", "✓ الحملة جاهزة"],
			)[i];
			await wait(1150);
		}
	};
}
function canvas({ t, $, dir, rtl, motor, reduced, running, avatar }) {
	const board = $("board"),
		world = $("world"),
		svg = $("wires");
	let dirty = true,
		playing = true,
		previous = 0,
		elapsed = 0,
		drag = null,
		target = null;
	const axis = (n) => motor(n, () => (dirty = true), 3);
	const camera = { x: axis(0), y: axis(0), zoom: axis(1) };
	world.dir = "ltr";
	const nodes = t(
		["Start", "Petra Agent", "Guardrails", "User Approval", "End"],
		["بداية", "بترا", "ضوابط", "موافقة المستخدم", "نهاية"],
	).map((label, i) => {
		const el = document.createElement("div");
		el.className = "node";
		el.dir = rtl ? "rtl" : "ltr";
		el.innerHTML =
			(i ? '<i class="port in"></i>' : "") +
			(i === 1 ? avatar(0) : "") +
			label +
			(i < 4 ? '<i class="port out"></i>' : "");
		world.append(el);
		const node = { el, x: axis(0), y: axis(0), i };
		el.onpointerdown = (e) => {
			if (e.button || drag) return;
			el.setPointerCapture(e.pointerId);
			node.x.set(node.x.value);
			node.y.set(node.y.value);
			drag = {
				node,
				wire: e.target.classList.contains("out"),
				px: e.clientX,
				py: e.clientY,
				x: node.x.value,
				y: node.y.value,
			};
			if (drag.wire) {
				tip.x.set(node.x.value + 73 * dir);
				tip.y.set(node.y.value);
				ghost.style.visibility = "visible";
			}
		};
		return node;
	});
	const tip = { x: axis(0), y: axis(0) };
	function shape(tag) {
		const el = document.createElementNS("http://www.w3.org/2000/svg", tag);
		svg.append(el);
		return el;
	}
	const edges = [];
	function connect(a, b) {
		const path = shape("path"),
			dot = shape("circle");
		dot.setAttribute("r", 4);
		edges.push({ a, b, path, dot });
		dirty = true;
	}
	for (let i = 0; i < 4; i++) connect(nodes[i], nodes[i + 1]);
	const ghost = shape("path");
	ghost.style.visibility = "hidden";
	ghost.setAttribute("stroke-dasharray", "5 4");
	function wire(path, a, b) {
		const x = a.x.value + dir * 73,
			y = a.y.value,
			u = b.x.value - (b === tip ? 0 : dir * 73),
			v = b.y.value;
		const bend = dir * Math.max(34, Math.abs(u - x) * 0.5);
		// Skip connections arc above the intervening nodes.
		const lift = b.i - a.i > 1 ? 110 : 0;
		path.setAttribute("d", `M${x} ${y} C${x + bend} ${y - lift} ${u - bend} ${v - lift} ${u} ${v}`);
	}
	board.onpointerdown = (e) => {
		if (drag || e.button) return;
		board.setPointerCapture(e.pointerId);
		const x = camera.x.value,
			y = camera.y.value;
		camera.x.set(x);
		camera.y.set(y);
		camera.zoom.set(camera.zoom.value);
		drag = { pan: true, x, y, px: e.clientX, py: e.clientY };
	};
	board.onpointermove = (e) => {
		if (!drag) return;
		const z = camera.zoom.value,
			{ node, wire, px, py, x, y } = drag;
		if (drag.pan) {
			camera.x.set(x + e.clientX - px);
			camera.y.set(y + e.clientY - py);
			return;
		}
		if (!wire) {
			node.x.set(x + (e.clientX - px) / z);
			node.y.set(y + (e.clientY - py) / z);
			return;
		}
		const r = board.getBoundingClientRect();
		const u = (e.clientX - r.x - camera.x.value) / z,
			v = (e.clientY - r.y - camera.y.value) / z;
		target = nodes.find(
			(n) =>
				n.i > node.i &&
				!edges.some((edge) => edge.a === node && edge.b === n) &&
				Math.hypot(u - n.x.value + 73 * dir, v - n.y.value) * z < 32,
		);
		nodes.slice(1).forEach((n) => n.el.querySelector(".in").classList.toggle("hot", n === target));
		tip.x.to(target ? target.x.value - dir * 73 : u);
		tip.y.to(target ? target.y.value : v);
	};
	board.onpointerup = board.onpointercancel = (e) => {
		if (drag?.wire && target && e.type === "pointerup") connect(drag.node, target);
		target?.el.querySelector(".in").classList.remove("hot");
		drag = target = null;
		ghost.style.visibility = "hidden";
	};
	function fit(points, instant = false) {
		const xs = points.map((p) => p[0]),
			ys = points.map((p) => p[1]);
		const l = Math.min(...xs) - 96,
			r = Math.max(...xs) + 96,
			top = Math.min(...ys) - 120,
			bottom = Math.max(...ys) + 72;
		const w = board.clientWidth,
			h = board.clientHeight,
			z = Math.min(1.2, w / (r - l), h / (bottom - top));
		const method = instant ? "set" : "to";
		camera.zoom[method](z);
		camera.x[method]((w - z * (l + r)) / 2);
		camera.y[method]((h - z * (top + bottom)) / 2);
	}
	function layoutNodes(mix = false, instant = false) {
		const points = nodes.map(({ x, y }, i) => {
			const u = dir * ((mix ? [2, 0, 4, 1, 3][i] : i) - 2) * 210,
				v = mix ? (Math.random() - 0.5) * 220 : 0;
			const mode = instant ? "set" : "to";
			x[mode](u);
			y[mode](v);
			return [u, v];
		});
		fit(points, instant);
	}
	$("zoom").onclick = () => {
		const z = camera.zoom.value,
			next = Math.min(2, z * 1.6);
		const cx = board.clientWidth / 2,
			cy = board.clientHeight / 2;
		camera.x.to(cx + ((camera.x.value - cx) * next) / z);
		camera.y.to(cy + ((camera.y.value - cy) * next) / z);
		camera.zoom.to(next);
	};
	$("scramble").onclick = () => layoutNodes(true);
	$("tidy").onclick = () => layoutNodes();
	$("fit").onclick = () => fit(nodes.map((n) => [n.x.value, n.y.value]));
	document.addEventListener("keydown", (e) => {
		if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.code === "KeyL") {
			e.preventDefault();
			layoutNodes();
		}
	});
	$("play").onclick = () => {
		playing = !playing;
		$("play").textContent = playing ? running : t("Paused", "متوقف مؤقتًا");
	};
	layoutNodes(false, true);
	new ResizeObserver(() => $("fit").click()).observe(board);
	return (now) => {
		if (!dirty && (!playing || reduced()) && svg.dataset.calm === String(reduced())) {
			previous = now;
			return;
		}
		svg.dataset.calm = String(reduced());
		if (playing && !reduced()) elapsed += now - previous;
		previous = now;
		if (dirty) {
			world.style.transform = `translate(${camera.x.value}px,${camera.y.value}px) scale(${camera.zoom.value})`;
			for (const { el, x, y } of nodes) el.style.transform = `translate(${x.value - 73}px,${y.value - 32}px)`;
			for (const edge of edges) {
				wire(edge.path, edge.a, edge.b);
				edge.length = edge.path.getTotalLength();
			}
			if (drag?.wire) wire(ghost, drag.node, tip);
			dirty = false;
		}
		for (const { dot, path, length } of edges) {
			const p = path.getPointAtLength((length * (elapsed % 1500)) / 1500);
			dot.setAttribute("cx", p.x);
			dot.setAttribute("cy", p.y);
			dot.style.visibility = reduced() ? "hidden" : "visible";
		}
	};
}
for (const variant of variants) {
	const [locale, theme] = variant.split("-");
	const data = springs.map(({ name, k, d, m, ms, points }) => ({ name, k, d, m, ms, points }));
	const body = `<script>${[step, layout, interactions, canvas, lab].join("\n")}\nlab(${JSON.stringify(data)},${JSON.stringify(portraits)});</script>`;
	const file = `motion-craft-${variant}.html`;
	writeFileSync(
		new URL(file, import.meta.url),
		page({ title: locale === "ar" ? "فن الحركة" : "Motion Craft", locale, theme, css, body }),
	);
	console.log(file);
}
