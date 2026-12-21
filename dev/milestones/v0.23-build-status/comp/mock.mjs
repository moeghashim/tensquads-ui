// The script that drew the v0.23 comp (PLAN.md D70). It plays a search scene (Market) and a
// build scene (Website) on the live /interview page in a headless browser, then saves frames.
// It is a design mock, not product code: it sets inline styles frame by frame. Read it for
// sizes, positions, times and easing. Nothing is deployed and no project file is changed.
// Usage: node mock.mjs <outDir> <market|website> <stills|frames> [t1,t2,...]
import { createRequire } from "node:module";
import { mkdirSync } from "node:fs";
const require = createRequire(new URL("../../../../package.json", import.meta.url));
const { chromium } = require("@playwright/test");
const [out, stage, mode = "stills", arg = ""] = process.argv.slice(2);
const FPS = 30;
const T = 14.5;

const ICON = {
	check: "M3.5 8.5l3 3 6-7",
	clock: "M8 8m-5.5 0a5.5 5.5 0 1 0 11 0a5.5 5.5 0 1 0-11 0M8 5v3l2 1.5",
	more: "M4 8h.01M8 8h.01M12 8h.01",
	search: "M7 7m-4 0a4 4 0 1 0 8 0a4 4 0 1 0-8 0M10 10l3.5 3.5",
};

const CSS = `
*,*::before,*::after{transition:none!important}
.mk-head{display:flex;align-items:center;justify-content:space-between;width:100%;gap:12px}
.mk-head strong{font-size:16px}
.mk-head span{color:#676767;font-size:12.5px;font-weight:500}
.mk-meter{display:grid;grid-template-columns:repeat(5,1fr);gap:4px;margin:-8px 0 0}
.mk-meter i{height:4px;border-radius:4px;background:#ececeb;position:relative;overflow:hidden}
.mk-meter i[data-s=done]{background:#181818}
.mk-meter i[data-s=now]::after{content:"";position:absolute;inset-block:0;inset-inline-start:0;width:var(--p,0%);background:#181818;border-radius:4px}
.mk-label{display:block;color:#676767;font-size:12px;font-weight:600;letter-spacing:.02em;margin:0 0 8px}
.mk-col{display:flex;flex-direction:column;gap:14px}
.mk-bar{height:5px;border-radius:5px;background:#e4e4e2;overflow:hidden}
.mk-bar i{display:block;height:100%;border-radius:5px;background:#181818;width:0}
.mk-muted{color:#676767}
.mk-n{font-variant-numeric:tabular-nums}
.mk-now{background:#f8f8f7;border:1px solid #e6e6e4;border-radius:16px;padding:12px;display:flex;flex-direction:column;gap:10px}
.mk-now-head{display:flex;align-items:center;gap:12px}
.mk-now-head>div{min-width:0;flex:1}
.mk-now-head strong{display:block;font-size:15px;line-height:1.3}
.mk-sub{display:block;font-size:12.5px;margin-top:1px;color:#676767;white-space:nowrap}
.mk-sheet{background:#fff;border:1px solid #e6e6e4;border-radius:12px;overflow:hidden}
.mk-list{display:flex;flex-direction:column;gap:6px}
.mk-item{display:flex;align-items:center;gap:10px;border:1px solid #e6e6e4;border-radius:12px;padding:7px 10px;background:#fff}
.mk-item div{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}
.mk-item strong{font-size:13px;font-weight:600;line-height:1.3}
.mk-item div>span{font-size:11.5px;color:#676767;line-height:1.35}
.mk-item[data-s=next] .ts-squadmate{opacity:.5}
.mk-item[data-s=next] strong{color:#555;font-weight:500}

/* search scene */
.mk-q{display:flex;align-items:center;gap:7px;padding:0 10px;border-bottom:1px solid #eee;font-size:12px;height:34px;box-sizing:border-box}
.mk-q svg{flex:none;color:#676767}
.mk-qt{white-space:pre;font-weight:500}
.mk-caret{width:1.5px;height:13px;background:#1a5fb4;margin-inline-start:-5px;flex:none}
.mk-q b{margin-inline-start:auto;font-weight:500;color:#676767;font-variant-numeric:tabular-nums;white-space:nowrap}
.mk-field{position:relative;height:148px;overflow:hidden}
.mk-field svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
.mk-hub{position:absolute;width:30px;height:30px;margin:-15px 0 0 -15px;border-radius:30px;background:#181818;color:#fff;display:flex;align-items:center;justify-content:center}
.mk-pill{position:absolute;transform:translate(-50%,-50%);height:22px;box-sizing:border-box;padding:0 9px 0 7px;border-radius:22px;border:1px solid #e6e6e4;background:#fff;color:#8a8a88;font-size:11px;font-weight:500;display:inline-flex;align-items:center;gap:5px;white-space:nowrap}
.mk-pill i{width:10px;height:10px;position:relative;flex:none}
.mk-pill i u{position:absolute;inset:2.5px;border-radius:9px;background:currentColor}
.mk-pill i svg{position:absolute;inset:0;width:10px;height:10px}
.mk-far{position:absolute;width:4px;height:4px;margin:-2px 0 0 -2px;border-radius:4px;background:#dededc}
.mk-tick{display:flex;align-items:center;gap:8px;padding:0 10px;border-top:1px solid #eee;font-size:12px;height:32px;box-sizing:border-box;overflow:hidden}
.mk-tick span{white-space:nowrap}
.mk-live{width:6px;height:6px;border-radius:6px;background:#1a5fb4;flex:none}
.mk-found{display:flex;flex-direction:column;gap:5px}
.mk-found>div{display:flex;gap:5px;min-height:22px}
.mk-found small{color:#676767;font-size:11.5px;font-weight:500;white-space:nowrap;margin-inline-end:2px}
.mk-fchip{height:22px;box-sizing:border-box;padding:0 7px;border-radius:22px;background:#e4f5ea;color:#1b7a43;font-size:11px;font-weight:600;display:inline-flex;align-items:center;white-space:nowrap}
.mk-tsk{position:absolute;inset:0;pointer-events:none}
.mk-tsk u{position:absolute;border-radius:6px;background:#ececeb}

/* build scene */
.mk-site-bar{display:flex;align-items:center;gap:5px;padding:0 10px;height:30px;box-sizing:border-box;border-bottom:1px solid #eee}
.mk-site-bar i{width:6px;height:6px;border-radius:6px;background:#dcdcda}
.mk-site-bar span{margin-inline-start:6px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:10.5px;color:#676767;background:#f4f4f3;border-radius:20px;padding:2px 8px}
.mk-page{padding:10px;display:flex;justify-content:center}
.mk-page-in{position:relative;width:300px;flex:none}
.mk-slot{position:absolute;left:0;width:300px;box-sizing:border-box;border-radius:7px;border:1.5px dashed #dcdcda;background:#fff;overflow:hidden;display:flex;align-items:center;justify-content:center;font-size:10.5px;font-weight:500;color:#8a8a88}
.mk-slot b{position:absolute;top:0;bottom:0;width:60px;background:linear-gradient(90deg,rgba(255,255,255,0),rgba(255,255,255,.85),rgba(255,255,255,0));z-index:2}
.mk-part{position:absolute}
.mk-schips{display:flex;gap:6px}
.mk-schip{height:22px;box-sizing:border-box;padding:0 9px 0 6px;border-radius:22px;border:1px solid #e6e6e4;background:#fff;color:#8a8a88;font-size:11px;font-weight:500;display:inline-flex;align-items:center;gap:5px;white-space:nowrap}
.mk-schip i{width:12px;height:12px;border-radius:12px;position:relative;flex:none;box-sizing:border-box;border:1.5px solid #cfcfcd}
.mk-schip i svg{position:absolute;inset:-1.5px;width:12px;height:12px}
.mk-lsk{position:absolute;inset:0;pointer-events:none}
.mk-lsk u{position:absolute;border-radius:6px;background:#e6e6e4}

/* left: one place to talk to Petra */
.mk-dock{position:sticky;bottom:0;z-index:5;background:#fff;border-top:1px solid #e4e4e2;padding:12px 24px 14px}
.mk-dock-in{max-width:1052px;margin:0 auto;display:flex;flex-direction:column;gap:10px}
.mk-dock-row{display:flex;align-items:center;gap:10px}
.mk-dock-msg{background:#f4f4f3;border-radius:18px;border-start-start-radius:4px;padding:8px 14px;font-size:14px;line-height:1.5}
.mk-chips{display:flex;gap:8px;margin-inline-start:auto}
.mk-chip{background:#fff;border:1px solid #e6e6e4;border-radius:40px;min-height:34px;padding:7px 13px;font-size:13px;font-weight:500;display:inline-flex;align-items:center;white-space:nowrap}
.mk-dock form{border:1px solid #ddd;border-radius:24px;gap:8px;padding:6px;display:flex}
.mk-dock input{background:0 0;border:none;flex:1;min-width:0;padding-inline:10px;font-size:16px;font-family:inherit}
.mk-dock form button{color:#fff;background:#181818;border:0;border-radius:40px;min-height:34px;padding:7px 13px;opacity:.45}
`;

async function setup(page) {
	await page.evaluate(
		({ stage, CSS, ICON, T }) => {
			const $ = (s, r = document) => r.querySelector(s);
			const $$ = (s, r = document) => [...r.querySelectorAll(s)];
			const style = document.createElement("style");
			style.textContent = CSS;
			document.head.append(style);
			// One-shot entrance animations hold their end state; only loops are stepped per frame.
			for (const a of document.getAnimations()) if (a.effect?.getTiming().iterations !== Infinity) a.finish();

			const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
			const prog = (t, s, d) => clamp((t - s) / d);
			const lerp = (a, b, p) => a + (b - a) * p;
			const bez = (x1, y1, x2, y2) => (x) => {
				if (x <= 0) return 0;
				if (x >= 1) return 1;
				let u = x;
				for (let i = 0; i < 10; i++) {
					const fx = 3 * (1 - u) * (1 - u) * u * x1 + 3 * (1 - u) * u * u * x2 + u * u * u - x;
					const dx = 3 * (1 - u) * (1 - u) * x1 + 6 * (1 - u) * u * (x2 - x1) + 3 * u * u * (1 - x2);
					if (Math.abs(dx) < 1e-6) break;
					u = clamp(u - fx / dx);
				}
				return 3 * (1 - u) * (1 - u) * u * y1 + 3 * (1 - u) * u * u * y2 + u * u * u;
			};
			const eEnter = bez(0.19, 1, 0.22, 1);
			const eMove = bez(0.65, 0, 0.35, 1);
			const ePop = bez(0.34, 1.4, 0.64, 1);
			const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
			const mix = (a, b, p) => {
				const A = hex(a);
				const B = hex(b);
				return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], clamp(p)))).join(",")})`;
			};
			const mix3 = (a, b, c, p1, p2) => (p2 > 0 ? mix(b, c, p2) : mix(a, b, p1));
			const INK = "#181818", BLUE = "#1a5fb4", BLUEBG = "#e8f1ff", GREEN = "#1b7a43", GREENBG = "#e4f5ea";
			const pulse = (t, period) => 0.5 - 0.5 * Math.cos((2 * Math.PI * t) / period);
			// Text that changes at set times; each change rises in.
			const swap = (el, items, t) => {
				let cur = items[0];
				for (const it of items) if (it[0] <= t) cur = it;
				if (el.textContent !== cur[1]) el.textContent = cur[1];
				const p = cur[0] <= 0 ? 1 : eEnter(prog(t, cur[0], 0.26));
				el.style.opacity = String(p);
				el.style.transform = `translateY(${(1 - p) * 6}px)`;
			};
			// A number that moves to a new value at set times.
			const count = (steps, t) => {
				let v = 0;
				for (const [at, to] of steps) v = lerp(v, to, eMove(prog(t, at, 0.45)));
				return Math.round(v);
			};

			// A light that travels along the progress bar while work runs.
			const sheen = (el, t, on) => {
				el.style.background = on
					? `linear-gradient(90deg,#181818 0%,#181818 38%,#6b6b6b 50%,#181818 62%,#181818 100%) ${(120 - ((t % 1.6) / 1.6) * 240).toFixed(1)}% 0 / 300% 100%`
					: "#181818";
			};
			const badge =
				'<span class="ts-squadmate__badge ts-squadmate__badge--bottom" data-badge="done" aria-hidden="true" style="--ts-squadmate-badge-size: 10px;"><svg viewBox="0 0 24 24" aria-hidden="true"><circle class="ts-squadmate__badge-bg" cx="12" cy="12" r="9.5" stroke-width="3"></circle><path class="ts-squadmate__badge-check" d="M7.6 12.2 l3 3 l5.8 -6" fill="none" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"></path></svg></span>';
			const sq = (slug, size, state = "idle") =>
				`<span class="ts-squadmate" style="--ts-squadmate-size:${size}px" data-state="${state}" data-size="${size}" data-crop="bust" data-bust=""${state === "running" ? ' data-animated=""' : ""}><span class="ts-squadmate__motion"><span class="ts-squadmate__frame"><img class="ts-squadmate__img" src="/squadmates/portraits/${slug}-bust-64.webp" srcset="/squadmates/portraits/${slug}-bust-64.webp 1x, /squadmates/portraits/${slug}-bust-128.webp 2x" width="${size}" height="${size}" alt=""></span></span>${state === "done" ? badge : ""}</span>`;
			const item = (s, slug, title, sub) =>
				`<div class="mk-item" data-s="${s}">${sq(slug, 30, s === "done" ? "done" : "idle")}<div><strong>${title}</strong><span>${sub}</span></div></div>`;
			const icon = (name, size) =>
				`<svg viewBox="0 0 16 16" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ICON[name]}"></path></svg>`;
			const checkSvg = `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="${ICON.check}" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"></path></svg>`;
			const stepNo = stage === "market" ? 2 : 3;
			const meter = `<div class="mk-meter">${[0, 1, 2, 3, 4].map((i) => `<i data-s="${i < stepNo - 1 ? "done" : i === stepNo - 1 ? "now" : "next"}"></i>`).join("")}</div>`;
			const header = `<header><div class="mk-head"><strong>Build status</strong><span>Step ${stepNo} of 5</span></div></header>`;
			const aside = $$("aside").find((a) => !a.className);
			const main = $(".studio-body > main");
			$(".studio-squad-row")?.remove();
			const dock = (msg, chips) => {
				const el = document.createElement("div");
				el.className = "mk-dock";
				el.innerHTML = `<div class="mk-dock-in"><div class="mk-dock-row">${sq("petra", 30)}<div class="mk-dock-msg">${msg}</div><div class="mk-chips">${chips.map((c) => `<span class="mk-chip">${c}</span>`).join("")}</div></div><form><input placeholder="Ask Petra" aria-label="Ask Petra"><button type="button" aria-label="Send">↑</button></form></div>`;
				main.append(el);
			};
			const renderers = [];

			if (stage === "market") {
				const Q = [
					{ q: "specialty cafés within 3 km", short: "Nearby cafés", find: "9 cafés", pills: [0, 1], src: [5, 9] },
					{ q: "café reviews, weekday peaks", short: "Reviews", find: "657 reviews", pills: [2, 3], src: [16, 22] },
					{ q: "drink prices and margins", short: "Prices", find: "14 menu items", pills: [4, 5], src: [27, 31] },
					{ q: "iced matcha and karak searches", short: "Demand", find: "4 channels", pills: [6, 7], src: [36, 41] },
				];
				const START = 0.4, GAP = 3.25;
				Q.forEach((q, i) => { q.s = START + i * GAP; });
				const PILLS = [
					["Maps", 46, 30], ["Menus", 118, 20], ["Reviews", 40, 84], ["Social", 84, 126],
					["Delivery", 272, 30], ["Blogs", 204, 20], ["Trends", 280, 86], ["News", 232, 126],
				];
				const FAR = [[102, 60], [222, 58], [160, 128], [16, 54], [306, 56], [134, 104], [190, 106], [150, 22], [18, 120], [302, 124]];
				const HX = 160, HY = 74;
				aside.innerHTML = `${header}${meter}<div class="mk-col"><div><small class="mk-label">Now</small><div class="mk-now">
					<div class="mk-now-head">${sq("machu", 44, "running")}<div><strong id="mk-ttl">Machu is searching the web</strong><span class="mk-sub" id="mk-sub"></span></div></div>
					<div class="mk-bar"><i id="mk-fill"></i></div>
					<div class="mk-sheet">
						<div class="mk-q">${icon("search", 13)}<span class="mk-qt" id="mk-qt"></span><i class="mk-caret" id="mk-caret"></i><b id="mk-src">0 sources</b></div>
						<div class="mk-field" id="mk-field"><svg id="mk-svg"></svg>${FAR.map(() => '<span class="mk-far"></span>').join("")}<span class="mk-hub" id="mk-hub">${icon("search", 13)}</span>${PILLS.map(([l]) => `<span class="mk-pill"><i><u></u>${checkSvg}</i>${l}</span>`).join("")}</div>
						<div class="mk-tick"><i class="mk-live" id="mk-live"></i><span id="mk-tk"></span></div>
					</div>
					<div class="mk-found"><small>Found so far</small><div>${Q.map((q) => `<span class="mk-fchip">${q.find}</span>`).join("")}</div></div>
				</div></div>
				<div><small class="mk-label">Done</small><div class="mk-list">${item("done", "petra", "Business brief", "Specialty café · Midtown · $4–7 a drink")}</div></div>
				<div><small class="mk-label">Next</small><div class="mk-list">${item("next", "angkor", "Website", "Angkor builds your site from the findings")}${item("next", "pisa", "Menu", "Pisa sets up ordering")}${item("next", "rio", "Launch", "Rio publishes and announces")}</div></div></div>`;
				dock("Machu and the squad are checking your market. Ask me anything while they work.", ["What are they checking?", "Next · Website"]);

				const field = $("#mk-field");
				const k = field.clientWidth / 320;
				const hx = HX * k, hy = HY;
				const hub = $("#mk-hub");
				hub.style.left = `${hx}px`;
				hub.style.top = `${hy}px`;
				const fars = $$(".mk-far", field).map((el, i) => {
					const x = FAR[i][0] * k, y = FAR[i][1];
					el.style.left = `${x}px`;
					el.style.top = `${y}px`;
					return { el, d: Math.hypot(x - hx, y - hy) };
				});
				const svg = $("#mk-svg");
				const NS = "http://www.w3.org/2000/svg";
				const mk = (name, attrs) => {
					const el = document.createElementNS(NS, name);
					for (const [a, v] of Object.entries(attrs)) el.setAttribute(a, v);
					svg.append(el);
					return el;
				};
				const rings = Q.map(() => mk("circle", { cx: hx, cy: hy, r: 17, fill: "none", stroke: BLUE, "stroke-width": 1.5, opacity: 0 }));
				const pills = $$(".mk-pill", field).map((el, i) => {
					const x = PILLS[i][1] * k, y = PILLS[i][2];
					el.style.left = `${x}px`;
					el.style.top = `${y}px`;
					const hw = el.offsetWidth / 2 + 3, hh = 11 + 3;
					const dx = x - hx, dy = y - hy, len = Math.hypot(dx, dy);
					const ux = dx / len, uy = dy / len;
					const edge = Math.min(hw / Math.abs(ux || 1e-6), hh / Math.abs(uy || 1e-6));
					const a = [hx + ux * 19, hy + uy * 19];
					const b = [x - ux * edge, y - uy * edge];
					const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
					const line = mk("line", { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: BLUE, "stroke-width": 1.5, "stroke-linecap": "round", "stroke-dasharray": L, "stroke-dashoffset": L });
					const packets = [0, 1].map(() => mk("circle", { r: 2.6, fill: BLUE, opacity: 0 }));
					const qi = Q.findIndex((q) => q.pills.includes(i));
					const order = Q[qi].pills.indexOf(i);
					const s = Q[qi].s + order * 0.3;
					return { el, dot: $("u", el), check: $("path", el), line, packets, a, b, L, draw: s + 0.85, read: s + 1.15, done: s + 2.25, pk: [s + 1.25, s + 1.75] };
				});
				const doneTimes = pills.map((p) => p.done).sort((x, y) => x - y);
				const srcSteps = Q.flatMap((q) => q.pills.map((pi, j) => [pills[pi].done, q.src[j]]));
				const END = Q[3].s + 2.7;
				const chips = $$(".mk-fchip", aside);
				const qt = $("#mk-qt"), caret = $("#mk-caret"), srcEl = $("#mk-src"), tk = $("#mk-tk"), live = $("#mk-live"), sub = $("#mk-sub"), fill = $("#mk-fill"), seg = $(".mk-meter i[data-s=now]", aside);
				const tkItems = [[0, "Starting the search"]];
				const subItems = [[0, "Search 1 of 4 · Nearby cafés"]];
				Q.forEach((q, i) => {
					tkItems.push([q.s, `Searching “${q.q}”`], [pills[q.pills[0]].read, `Reading · ${PILLS[q.pills[0]][0]}`], [pills[q.pills[1]].read + 0.25, `Reading · ${PILLS[q.pills[1]][0]}`], [q.s + 2.7, `Found · ${q.find}`]);
					if (i) subItems.push([q.s, `Search ${i + 1} of 4 · ${q.short}`]);
				});
				tkItems.push([END + 0.45, "Market report ready"]);
				subItems.push([END + 0.2, "4 searches · 41 sources read"]);
				const ttl = $("#mk-ttl"), ttlItems = [[0, "Machu is searching the web"], [END + 0.2, "Machu finished the market check"]];

				// Left: the research feed and the stat tiles follow the same clock.
				const feed = $(".ts-activity-feed");
				const feedMate = $(".ts-activity-feed__mate .ts-squadmate", feed);
				feedMate.removeAttribute("data-animated");
				$(".ts-squadmate__badge", feedMate)?.remove();
				const feedBadge = $(".ts-activity-feed__badge", feed);
				const rows = $$(".ts-activity-feed__step", feed).map((li, i) => {
					const cnt = $(".ts-activity-feed__count", li);
					const roll = $(".ts-motion-rolling", cnt);
					const final = Number(roll.querySelector("bdi").textContent.replace(/[^\d.]/g, ""));
					const n = document.createElement("span");
					n.className = "mk-n";
					roll.replaceWith(n);
					return { li, marker: $(".ts-activity-feed__marker", li), path: $(".ts-activity-feed__marker path", li), state: $(".ts-activity-feed__state", li), cnt, n, final, s: Q[i].s };
				});
				const LABEL = { queued: "Queued", running: "Running", done: "Done" };
				const tiles = $$(".ts-stat-tile").map((el, i) => {
					el.style.position = "relative";
					const value = $(".ts-stat-tile__value", el);
					const text = $("bdi", value).textContent;
					value.innerHTML = `<span class="mk-n">${text}</span>`;
					const mainEl = $(".ts-stat-tile__main", el), foot = $(".ts-stat-tile__footer", el);
					const sk = document.createElement("div");
					sk.className = "mk-tsk";
					const r0 = el.getBoundingClientRect(), r1 = mainEl.getBoundingClientRect(), r2 = foot.getBoundingClientRect();
					sk.innerHTML = `<u style="left:${r1.left - r0.left}px;top:${r1.top - r0.top + 5}px;width:104px;height:${r1.height - 10}px"></u><u style="left:${r2.left - r0.left}px;top:${r2.top - r0.top + 3}px;width:150px;height:${r2.height - 6}px"></u>`;
					el.append(sk);
					return { n: $(".mk-n", value), text, mainEl, foot, bars: $$("u", sk) };
				});
				const tileAt = [[Q[0].s + 2.7, Q[0].s + 2.7], [Q[1].s + 1.15, Q[1].s + 2.7], [Q[3].s + 2.7, Q[3].s + 2.75]];

				renderers.push((t) => {
					// query line
					let qi = 0;
					Q.forEach((q, i) => { if (t >= q.s) qi = i; });
					const q = Q[qi];
					const typed = t < q.s ? 0 : Math.floor(q.q.length * prog(t, q.s, 0.75));
					const text = q.q.slice(0, typed);
					if (qt.textContent !== text) qt.textContent = text;
					const next = Q[qi + 1];
					qt.style.opacity = next ? String(1 - prog(t, next.s - 0.15, 0.15)) : "1";
					caret.style.opacity = t >= q.s && t < q.s + 1 ? "1" : "0";
					const sources = count(srcSteps, t);
					srcEl.textContent = `${sources} ${sources === 1 ? "source" : "sources"}`;
					swap(tk, tkItems, t);
					swap(sub, subItems, t);
					swap(ttl, ttlItems, t);
					sheen(fill, t, t < END);
					const working = t < END;
					live.style.background = working ? BLUE : GREEN;
					live.style.opacity = working ? String(0.45 + 0.55 * pulse(t, 1.2)) : "1";
					// field
					let beat = 0;
					Q.forEach((qq, i) => {
						const p = prog(t, qq.s + 0.75, 1.1);
						rings[i].setAttribute("r", String(lerp(17, 175, eEnter(p))));
						rings[i].setAttribute("opacity", p > 0 && p < 1 ? String(0.3 * (1 - p)) : "0");
						for (const f of fars) {
							const at = qq.s + 0.75 + (f.d / 175) * 0.5;
							const fp = prog(t, at, 0.6);
							if (fp > 0 && fp < 1) f.flash = Math.sin(Math.PI * fp);
						}
					});
					for (const f of fars) {
						f.el.style.background = mix("#dededc", BLUE, f.flash ?? 0);
						f.el.style.transform = `scale(${1 + 0.6 * (f.flash ?? 0)})`;
						f.flash = 0;
					}
					for (const p of pills) {
						const dp = eEnter(prog(t, p.draw, 0.35));
						p.line.setAttribute("stroke-dashoffset", String(p.L * (1 - dp)));
						const rp = prog(t, p.read, 0.18), fp = prog(t, p.done, 0.22);
						p.line.setAttribute("stroke", mix(BLUE, "#d6d6d4", prog(t, p.done, 0.4)));
						p.el.style.borderColor = mix3("#e6e6e4", BLUE, "#bfe3cd", rp, fp);
						p.el.style.background = mix3("#ffffff", BLUEBG, GREENBG, rp, fp);
						p.el.style.color = mix3("#8a8a88", BLUE, GREEN, rp, fp);
						const reading = rp > 0 && fp === 0;
						p.dot.style.opacity = fp > 0 ? String(1 - fp) : reading ? String(0.4 + 0.6 * pulse(t - p.read, 0.8)) : "0.55";
						p.dot.style.transform = `scale(${reading ? 0.85 + 0.35 * pulse(t - p.read, 0.8) : 1})`;
						p.check.setAttribute("stroke-dashoffset", String(1 - eEnter(prog(t, p.done + 0.05, 0.32))));
						const pop = prog(t, p.done, 0.3);
						p.el.style.transform = `translate(-50%,-50%) scale(${1 + 0.07 * Math.sin(Math.PI * pop)})`;
						p.packets.forEach((c, j) => {
							const pp = prog(t, p.pk[j], 0.45);
							const e = eMove(pp);
							c.setAttribute("cx", String(lerp(p.b[0], p.a[0], e)));
							c.setAttribute("cy", String(lerp(p.b[1], p.a[1], e)));
							c.setAttribute("opacity", pp > 0 && pp < 1 ? String(Math.min(1, 4 * pp, 4 * (1 - pp))) : "0");
							const arrive = prog(t, p.pk[j] + 0.4, 0.28);
							if (arrive > 0 && arrive < 1) beat = Math.max(beat, Math.sin(Math.PI * arrive));
						});
					}
					hub.style.transform = `scale(${1 + 0.1 * beat})`;
					// findings, progress
					chips.forEach((c, i) => {
						const p = prog(t, Q[i].s + 2.7, 0.32);
						c.style.opacity = String(Math.min(1, p * 3));
						c.style.transform = `scale(${lerp(0.8, 1, ePop(p))})`;
					});
					const done = doneTimes.reduce((sum, at) => sum + eMove(prog(t, at, 0.5)), 0) / doneTimes.length;
					fill.style.width = `${(4 + 96 * done).toFixed(2)}%`;
					seg.style.setProperty("--p", `${(6 + 94 * done).toFixed(2)}%`);
					// left feed
					for (const r of rows) {
						const st = t < r.s ? "queued" : t < r.s + 2.7 ? "running" : "done";
						if (r.li.dataset.state !== st) {
							for (const el of [r.li, r.marker, r.state]) el.dataset.state = st;
							r.path.setAttribute("d", ICON[st === "done" ? "check" : st === "running" ? "clock" : "more"]);
							r.state.textContent = LABEL[st];
						}
						r.cnt.style.visibility = t >= r.s + 1.15 ? "visible" : "hidden";
						r.n.textContent = String(Math.round(r.final * eMove(prog(t, r.s + 1.15, 1.5))));
					}
					const all = t >= END;
					feed.dataset.state = all ? "done" : "running";
					feedMate.dataset.state = all ? "done" : "running";
					feedBadge.className = `ts-badge ts-badge--${all ? "success" : "info"} ts-activity-feed__badge`;
					feedBadge.textContent = all ? "Done" : "Running";
					tiles.forEach((tile, i) => {
						const [a, b] = tileAt[i];
						const pa = eEnter(prog(t, a, 0.3)), pb = eEnter(prog(t, b, 0.3));
						tile.mainEl.style.opacity = String(pa);
						tile.mainEl.style.transform = `translateY(${(1 - pa) * 4}px)`;
						tile.foot.style.opacity = String(pb);
						tile.bars[0].style.opacity = String((1 - prog(t, a, 0.15)) * (0.55 + 0.45 * pulse(t, 1.8)));
						tile.bars[1].style.opacity = String((1 - prog(t, b, 0.15)) * (0.55 + 0.45 * pulse(t, 1.8)));
						if (i === 1) tile.n.textContent = String(Math.round(657 * eMove(prog(t, a, 1.5))));
					});
				});
			}

			if (stage === "website") {
				const SK = "#c6daf5", GREY = "#cfcfcd", TILE = "#16302a";
				const S = [
					{ id: "hero", name: "Hero", chip: "Hero", y: 20, h: 54, ticks: ["Placing the headline", "Adding the order button"] },
					{ id: "menu", name: "Menu", chip: "Menu", y: 80, h: 42, ticks: ["Adding 14 menu items", "Linking prices and options"] },
					{ id: "orders", name: "Order & checkout", chip: "Order", y: 128, h: 28, ticks: ["Building the pickup bag", "Adding tips and pickup numbers"] },
					{ id: "hours", name: "Hours & location", chip: "Hours", y: 162, h: 28, ticks: ["Adding opening hours", "Pinning the map"] },
				];
				const START = 0.5, GAP = 3.2, LEN = 2.8;
				S.forEach((s, i) => { s.s = START + i * GAP; s.d = s.s + LEN; });
				const END = S[3].d;
				// [slot, x, y, w, h, radius, colour]
				const P = [
					[0, 0, 1, 34, 10, 5, INK], [0, 168, 4, 20, 4, 2, GREY], [0, 194, 4, 20, 4, 2, GREY], [0, 220, 4, 20, 4, 2, GREY], [0, 256, 0, 44, 12, 6, INK],
					[0, 10, 30, 132, 9, 3, INK], [0, 10, 43, 100, 9, 3, INK], [0, 10, 58, 46, 10, 5, INK], [0, 200, 28, 90, 38, 6, TILE],
					[1, 10, 88, 64, 6, 3, INK], [1, 10, 100, 67, 16, 5, TILE], [1, 81, 100, 67, 16, 5, TILE], [1, 152, 100, 67, 16, 5, TILE], [1, 223, 100, 67, 16, 5, TILE],
					[2, 10, 134, 16, 16, 4, INK], [2, 34, 136, 84, 5, 2, INK], [2, 34, 146, 56, 4, 2, GREY], [2, 238, 135, 52, 14, 7, INK],
					[3, 10, 167, 40, 18, 4, "#d2d2d0"], [3, 58, 169, 92, 5, 2, INK], [3, 58, 179, 64, 4, 2, GREY], [3, 240, 170, 50, 12, 6, "#bfe3cd"],
				];
				aside.innerHTML = `${header}${meter}<div class="mk-col"><div><small class="mk-label">Now</small><div class="mk-now">
					<div class="mk-now-head">${sq("angkor", 44, "running")}<div><strong id="mk-ttl">Angkor is building your website</strong><span class="mk-sub" id="mk-sub"></span></div></div>
					<div class="mk-bar"><i id="mk-fill"></i></div>
					<div class="mk-sheet">
						<div class="mk-site-bar"><i></i><i></i><i></i><span>sara-cafe.tensquads.site</span></div>
						<div class="mk-page"><div class="mk-page-in" style="height:190px">${S.map((s) => `<div class="mk-slot" style="top:${s.y}px;height:${s.h}px"><span>${s.name}</span><b></b></div>`).join("")}${P.map((p) => `<div class="mk-part" style="left:${p[1]}px;top:${p[2]}px;width:${p[3]}px;height:${p[4]}px;border-radius:${p[5]}px"></div>`).join("")}</div></div>
						<div class="mk-tick"><i class="mk-live" id="mk-live"></i><span id="mk-tk"></span></div>
					</div>
					<div class="mk-schips">${S.map((s) => `<span class="mk-schip"><i>${checkSvg}</i>${s.chip}</span>`).join("")}</div>
				</div></div>
				<div><small class="mk-label">Done</small><div class="mk-list">${item("done", "petra", "Business brief", "Specialty café · Midtown · $4–7 a drink")}${item("done", "machu", "Market report", "9 cafés · 657 reviews · 1 opportunity picked")}</div></div>
				<div><small class="mk-label">Next</small><div class="mk-list">${item("next", "pisa", "Menu", "Pisa sets up ordering")}${item("next", "rio", "Launch", "Rio publishes and announces")}</div></div></div>`;
				dock("Angkor is building your site. Ask me anything while it comes together.", ["What should I check?", "Next · Menu"]);

				const slots = $$(".mk-slot", aside).map((el, i) => ({ el, label: $("span", el), band: $("b", el), ...S[i] }));
				const counts = [0, 0, 0, 0];
				const parts = $$(".mk-part", aside).map((el, i) => {
					const [slot, , , , , , colour] = P[i];
					const j = counts[slot]++;
					return { el, slot, j, colour };
				});
				for (const p of parts) {
					const s = S[p.slot];
					const step = Math.min(0.2, 1.45 / counts[p.slot]);
					p.at = s.s + 0.3 + p.j * step;
					p.res = s.s + 2.05 + p.j * 0.045;
				}
				const chips = $$(".mk-schip", aside).map((el) => ({ el, dot: $("i", el), check: $("path", el) }));
				const tk = $("#mk-tk"), live = $("#mk-live"), sub = $("#mk-sub"), fill = $("#mk-fill"), seg = $(".mk-meter i[data-s=now]", aside);
				const tkItems = [[0, "Reading the brief and the market report"]];
				const subItems = [[0, "Hero · section 1 of 4"]];
				S.forEach((s, i) => {
					tkItems.push([s.s, s.ticks[0]], [s.s + 1.4, s.ticks[1]]);
					if (i) subItems.push([s.s, `${s.name} · section ${i + 1} of 4`]);
				});
				tkItems.push([END + 0.1, "Website ready to review"]);
				subItems.push([END + 0.1, "4 sections ready"]);
				const ttl = $("#mk-ttl"), ttlItems = [[0, "Angkor is building your website"], [END + 0.1, "Angkor finished your website"]];

				// Left: the real preview is built section by section, and the page follows the work.
				const chrome = $(".ts-wbf__chrome .ts-badge");
				main.scrollTop = 0;
				const m0 = main.getBoundingClientRect();
				const secs = S.map((s) => {
					const el = $(`.ts-wbf__section[data-section-id="${s.id}"]`);
					const tags = $(".ts-wbf__section-tags", el), title = $(".ts-wbf__section-title", el), body = $(".ts-wbf__section-body", el), kids = $(".ts-wbf__section-children", el);
					const pill = document.createElement("span");
					pill.className = "ts-wbf__building-pill";
					pill.innerHTML = '<span class="ts-wbf__building-dot" aria-hidden="true"></span>Building';
					tags.append(pill);
					const r0 = el.getBoundingClientRect();
					const sk = document.createElement("div");
					sk.className = "mk-lsk";
					const bars = [];
					const bar = (r, w, inset, kind) => bars.push({ kind, html: `<u style="left:${r.left - r0.left}px;top:${r.top - r0.top + inset}px;width:${w}px;height:${r.height - inset * 2}px"></u>` });
					const tr = title.getBoundingClientRect();
					bar(tr, tr.width * 0.92, tr.height * 0.2, "title");
					const range = document.createRange();
					range.selectNodeContents(body);
					for (const r of range.getClientRects()) bar(r, r.width, r.height * 0.22, "body");
					if (kids) {
						const kr = kids.getBoundingClientRect();
						bars.push({ kind: "kids", html: `<u style="left:${kr.left - r0.left}px;top:${kr.top - r0.top}px;width:${kr.width}px;height:${kr.height}px;border-radius:24px"></u>` });
					}
					sk.innerHTML = bars.map((b) => b.html).join("");
					el.append(sk);
					const us = $$("u", sk);
					if (kids) {
						kids.style.position = "relative";
						kids.style.zIndex = "1";
					}
					return { el, tags, title, body, kids, pill, bars: bars.map((b, i) => ({ kind: b.kind, el: us[i] })), top: r0.top - m0.top, height: r0.height, ...s };
				});
				const maxScroll = main.scrollHeight - main.clientHeight;
				const view = main.clientHeight - 150;
				const scrollSteps = secs.slice(1).map((s) => [s.s - 0.3, clamp(s.top - 96, 0, maxScroll)]);
				const scrollAt = (t) => {
					let y = 0;
					for (const [at, to] of scrollSteps) y = lerp(y, to, eMove(prog(t, at, 0.75)));
					return y;
				};
				void view;

				renderers.push((t) => {
					swap(tk, tkItems, t);
					swap(sub, subItems, t);
					swap(ttl, ttlItems, t);
					sheen(fill, t, t < END);
					const working = t < END;
					live.style.background = working ? BLUE : GREEN;
					live.style.opacity = working ? String(0.45 + 0.55 * pulse(t, 1.2)) : "1";
					let total = 0;
					slots.forEach((s, i) => {
						const a = prog(t, s.s, 0.2), d = prog(t, s.d, 0.28);
						s.el.style.borderColor = mix3("#dcdcda", BLUE, "#e6e6e4", a, d);
						s.el.style.borderStyle = t >= s.d ? "solid" : "dashed";
						s.el.style.background = mix3("#ffffff", "#f3f8ff", "#fafaf9", a, d);
						s.label.style.opacity = String(1 - prog(t, s.s, 0.18));
						const on = t >= s.s + 0.3 && t < s.s + 2.05;
						s.band.style.opacity = on ? "1" : "0";
						s.band.style.left = `${lerp(-70, 310, ((t - s.s) % 1.15) / 1.15)}px`;
						total += prog(t, s.s + 0.15, LEN - 0.15);
						// chips
						const c = chips[i];
						c.el.style.borderColor = mix3("#e6e6e4", BLUE, "#bfe3cd", a, d);
						c.el.style.background = mix3("#ffffff", BLUEBG, GREENBG, a, d);
						c.el.style.color = mix3("#8a8a88", BLUE, GREEN, a, d);
						const building = a > 0 && d === 0;
						c.dot.style.borderColor = mix3("#cfcfcd", BLUE, GREEN, a, d);
						c.dot.style.background = building ? `rgba(26,95,180,${0.25 + 0.75 * pulse(t - s.s, 0.9)})` : "transparent";
						c.check.setAttribute("stroke-dashoffset", String(1 - eEnter(prog(t, s.d + 0.05, 0.34))));
						c.el.style.transform = `scale(${1 + 0.07 * Math.sin(Math.PI * prog(t, s.d, 0.3))})`;
					});
					for (const p of parts) {
						const e = eEnter(prog(t, p.at, 0.34));
						p.el.style.opacity = String(Math.min(1, prog(t, p.at, 0.12)));
						p.el.style.transform = `translateY(${(1 - e) * -7}px) scale(${lerp(0.88, 1, e)})`;
						p.el.style.background = mix(SK, p.colour, eMove(prog(t, p.res, 0.3)));
					}
					const done = total / 4;
					fill.style.width = `${(3 + 97 * done).toFixed(2)}%`;
					seg.style.setProperty("--p", `${(5 + 95 * done).toFixed(2)}%`);
					// left preview
					let k = 0;
					secs.forEach((s, i) => { if (t >= s.s) k = i; });
					const ready = t >= END;
					chrome.className = `ts-badge ts-badge--${ready ? "success" : "info"}`;
					chrome.textContent = ready ? "Ready" : `Building · ${k + 1} of 4`;
					main.scrollTop = scrollAt(t);
					for (const s of secs) {
						const a = prog(t, s.s, 0.2), d = prog(t, s.d, 0.28);
						if (t >= s.d + 0.28) {
							s.el.style.borderColor = "";
							s.el.style.background = "";
							s.el.style.borderStyle = "";
						} else {
							s.el.style.borderStyle = t >= s.d ? "solid" : "dashed";
							s.el.style.borderColor = mix3("#cfcfcd", BLUE, "#e6e6e4", a, d);
							s.el.style.background = mix3("#fbfbfa", "#f4f8ff", "#f4f4f3", a, d);
						}
						s.tags.style.opacity = String(lerp(0.45, 1, a));
						s.pill.style.opacity = String(a * (1 - d));
						const tp = eEnter(prog(t, s.s + 0.9, 0.36)), bp = eEnter(prog(t, s.s + 1.25, 0.36));
						s.title.style.opacity = String(tp);
						s.title.style.transform = `translateY(${(1 - tp) * 6}px)`;
						s.title.style.display = "inline-block";
						s.body.style.opacity = String(bp);
						s.body.style.transform = `translateY(${(1 - bp) * 6}px)`;
						let kp = 1;
						if (s.kids) {
							kp = eMove(prog(t, s.s + 1.45, 1.2));
							s.kids.style.clipPath = `inset(0 0 ${((1 - kp) * 100).toFixed(2)}% 0 round 24px)`;
							s.kids.style.opacity = String(Math.min(1, prog(t, s.s + 1.45, 0.15)));
						}
						const live2 = a > 0 ? 0.6 + 0.4 * pulse(t - s.s, 1.8) : 0.5;
						for (const b of s.bars) {
							const gone = b.kind === "title" ? prog(t, s.s + 0.9, 0.15) : b.kind === "body" ? prog(t, s.s + 1.25, 0.15) : prog(t, s.s + 2.6, 0.1);
							b.el.style.opacity = String((1 - gone) * live2);
						}
					}
				});
			}

			window.__mk = (t) => {
				for (const r of renderers) r(t);
				for (const a of document.getAnimations()) {
					if (a.effect?.getTiming().iterations === Infinity) {
						a.pause();
						a.currentTime = t * 1000;
					}
				}
			};
			window.__mk(0);
		},
		{ stage, CSS, ICON, T },
	);
	await page.evaluate(() => Promise.all([...document.images].map((img) => (img.complete ? null : new Promise((r) => { img.onload = img.onerror = r; })))));
	await page.waitForTimeout(500);
}

mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
page.on("pageerror", (e) => console.log("pageerror:", String(e).slice(0, 300)));
await page.goto(`https://tensquads.com/interview?demo=cafe&stage=${stage}`, { waitUntil: "load" });
await page.waitForTimeout(4500);
await setup(page);
const fit = await page.evaluate(() => { const a = document.querySelector(".studio-body > aside"); return { scroll: a.scrollHeight, client: a.clientHeight }; });
console.log(stage, "aside", JSON.stringify(fit));
if (mode === "stills") {
	for (const t of arg.split(",").map(Number)) {
		await page.evaluate((t) => window.__mk(t), t);
		await page.screenshot({ path: `${out}/${stage}-t${String(t).replace(".", "_")}.jpg`, type: "jpeg", quality: 88 });
	}
} else {
	const dir = `${out}/frames-${stage}`;
	mkdirSync(dir, { recursive: true });
	const n = Math.round(T * FPS);
	for (let f = 0; f < n; f++) {
		await page.evaluate((t) => window.__mk(t), f / FPS);
		await page.screenshot({ path: `${dir}/f${String(f).padStart(4, "0")}.jpg`, type: "jpeg", quality: 93 });
	}
	console.log("frames", n);
}
await browser.close();
