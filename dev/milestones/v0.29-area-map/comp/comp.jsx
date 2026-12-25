import { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { ChatAssistantMessage, ChatUserMessage } from "@d/react/Chat/Chat.js";
import { Badge } from "@d/react/Badge/Badge.js";
import { Button } from "@d/react/Button/Button.js";
import { Suggestions } from "@d/react/Suggestions/Suggestions.js";
import { SegmentedControl, SegmentedControlIndicator, SegmentedControlItem } from "@d/react/SegmentedControl/SegmentedControl.js";
import petra from "@d/squadmates/portraits/petra-bust-64.webp";
import stillLight from "./still-light.jpg";
import stillDark from "./still-dark.jpg";
import machu from "@d/squadmates/portraits/machu-bust-64.webp";
import "@d/styles/layer.css"; import "@d/tokens/tokens.css";
import "@d/styles/motion.css"; import "@d/styles/button.css"; import "@d/styles/badge.css"; import "@d/styles/chat.css"; import "@d/styles/suggestions.css"; import "@d/styles/segmented-control.css"; import "@d/styles/competitor-map.css";
import "./app.css";

const STILL = [stillLight, stillDark];
const SPOT = [46.685, 24.6935];
const KM = 1 / 111.32;
const at = (bearing, km) => {
	const a = (bearing * Math.PI) / 180;
	return [SPOT[0] + (Math.sin(a) * km * KM) / Math.cos((SPOT[1] * Math.PI) / 180), SPOT[1] + Math.cos(a) * km * KM];
};
const R = [
	["griddle", 300, 0.4, 4.6, 412, 41, 1, ["Griddle & Co.", "غريدل آند كو"], ["Mid", "متوسط"], ["12:00 – 01:00", "١٢:٠٠ – ٠١:٠٠"], ["Crispy lacy edges and consistent brioche toast.", "أطراف مقرمشة وخبز بريوش متقن باستمرار."], ["45-minute delivery waits on Thursday nights.", "تأخر التوصيل ٤٥ دقيقة في ليالي الخميس."]],
	["olaya", 12, 0.7, 4.4, 288, 38, 1, ["Olaya Smash House", "بيت سماش العليا"], ["Mid", "متوسط"], ["13:00 – 00:30", "١٣:٠٠ – ٠٠:٣٠"], ["Generous portions and house pickles.", "كميات سخية ومخلل محضّر يومياً."], ["Closes right as late-night orders peak.", "يغلق مع بداية ذروة طلبات آخر الليل."]],
	["stack", 238, 1.1, 4.2, 195, 32, 0, ["Stack & Bun", "ستاك آند بن"], ["Budget", "اقتصادي"], ["11:30 – 00:00", "١١:٣٠ – ٠٠:٠٠"], ["Fast counter pickup and approachable prices.", "استلام سريع وأسعار في متناول الجميع."], ["Thin single patty; fries arrive lukewarm.", "شريحة لحم رفيعة وبطاطس تصل فاترة."]],
	["copper", 338, 1.3, 4.7, 164, 48, 1, ["Copper Grill", "كوبر غريل"], ["Premium", "فاخر"], ["16:00 – 01:00", "١٦:٠٠ – ٠١:٠٠"], ["Standout beef quality and clean packaging.", "جودة لحم مميزة وتغليف نظيف."], ["SAR 48 without fries feels steep for a weekday.", "٤٨ ر.س بدون بطاطس يعد مرتفعاً لأيام الأسبوع."]],
	["lane", 278, 1.6, 3.9, 118, 33, 0, ["Lane 9 Burgers", "لين ٩ برجر"], ["Budget", "اقتصادي"], ["12:00 – 23:30", "١٢:٠٠ – ٢٣:٣٠"], ["Good value combos for lunch.", "وجبات غداء بقيمة مناسبة."], ["Buns turn soggy in delivery bags.", "الخبز يلين في أكياس التوصيل."]],
	["cedar", 196, 1.75, 4.5, 63, 39, 1, ["Cedar Patty", "سيدار باتي"], ["Mid", "متوسط"], ["13:00 – 00:30", "١٣:٠٠ – ٠٠:٣٠"], ["Strong truffle sauce and neat dine-in seating.", "صلصة ترافل غنية وجلسات داخلية مرتبة."], ["Slow prep times after 22:00.", "بطء التحضير بعد العاشرة مساءً."]],
].map(([id, b, km, rating, reviews, price, late, name, level, hours, good, bad], i) => ({ id, n: i + 1, km, rating, reviews, price, late, name, level, hours, good, bad, lngLat: at(b, km) }));

const T = [
	{
		sample: "Sample competitors", replay: "Play again", light: "Light", dark: "Dark", lang: "Language", theme: "Theme",
		ask: "Who are my competitors near Olaya?", petra: "Petra",
		intro: "Machu is checking burger places within 2 km of your spot.",
		done: "Six burger places are within 2 km. Griddle & Co. is the closest, 400 m away.",
		looking: "Machu is looking", found: (n) => `Machu found ${n} of 6`, all: "6 competitors within 2 km", lateChip: "4 open after midnight", gapChip: "Gap: east side",
		spot: "Your spot", near: "km away", facts: ["Distance", "Reviews", "Hours"], good: "Customers praise", bad: "Common complaint",
		s: { late: "Only the ones open after midnight", gap: "Where is the gap?", all: "Show all of them" },
		a: { late: "Four stay open after midnight. All of them close by 01:00.", gap: "The east side. None of the six burger places is there.", all: "Here are all six again." },
		gap: "Gap", region: "Map of competitors near your spot", zoom: ["Zoom in", "Zoom out"],
	},
	{
		sample: "منافسون للتجربة", replay: "إعادة العرض", light: "فاتح", dark: "داكن", lang: "اللغة", theme: "المظهر",
		ask: "من منافسيّ قرب العليا؟", petra: "بترا",
		intro: "ماتشو تبحث عن مطاعم البرجر ضمن ٢ كم من موقعك.",
		done: "هناك ستة مطاعم برجر ضمن ٢ كم. الأقرب غريدل آند كو، على بُعد ٤٠٠ متر.",
		looking: "ماتشو تبحث", found: (n) => `وجدت ماتشو ${ar(n)} من ٦`, all: "٦ منافسين ضمن ٢ كم", lateChip: "٤ تفتح بعد منتصف الليل", gapChip: "الفجوة: الجهة الشرقية",
		spot: "موقعك", near: "كم", facts: ["المسافة", "التقييمات", "ساعات العمل"], good: "ما يمدحه العملاء", bad: "شكوى متكررة",
		s: { late: "فقط ما يفتح بعد منتصف الليل", gap: "أين الفجوة؟", all: "اعرض الكل" },
		a: { late: "أربعة تفتح بعد منتصف الليل، وتغلق كلها بحلول الواحدة.", gap: "الجهة الشرقية. لا يوجد فيها أي من المطاعم الستة.", all: "هذه المطاعم الستة من جديد." },
		gap: "فجوة", region: "خريطة المنافسين قرب موقعك", zoom: ["تكبير", "تصغير"],
	},
];
const ar = (n) => new Intl.NumberFormat("ar-EG-u-nu-arab").format(n);
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const wait = (ms) => new Promise((r) => setTimeout(r, calm ? 0 : ms));

const probe = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
function color(token) {
	const el = document.createElement("i");
	el.style.color = `var(${token})`;
	document.body.append(el);
	const c = getComputedStyle(el).color;
	el.remove();
	probe.clearRect(0, 0, 1, 1); probe.fillStyle = c; probe.fillRect(0, 0, 1, 1);
	const [r, g, b, a] = probe.getImageData(0, 0, 1, 1).data;
	return `rgba(${r},${g},${b},${a / 255})`;
}
function circle(km) {
	return { type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: Array.from({ length: 97 }, (_, i) => at((i * 360) / 96, km)) } };
}
const zone = () => {
	const pts = [];
	for (let b = 48; b <= 148; b += 4) pts.push(at(b, 1.88));
	for (let b = 148; b >= 48; b -= 4) pts.push(at(b, 0.5));
	pts.push(pts[0]);
	return { type: "Feature", properties: {}, geometry: { type: "Polygon", coordinates: [pts] } };
};
function style(dark, l) {
	const ground = dark ? "#1b1b1c" : "#f3f3f2", minor = dark ? "#2a2a2c" : "#ffffff", major = dark ? "#38383b" : "#ffffff", edge = dark ? "#1b1b1c" : "#e2e2e0";
	const name = l ? ["coalesce", ["get", "name:ar"], ["get", "name"]] : ["coalesce", ["get", "name:en"], ["get", "name:latin"], ["get", "name"]];
	const cls = (...c) => ["match", ["get", "class"], c, true, false];
	const w = (a, b, c) => ["interpolate", ["exponential", 1.4], ["zoom"], 10, a, 14, b, 17, c];
	const road = (id, f, col, width, min = 0) => ({ id, type: "line", source: "o", "source-layer": "transportation", minzoom: min, filter: f, layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": col, "line-width": width } });
	const text = { "text-color": color("--ts-text-secondary"), "text-halo-color": ground, "text-halo-width": 1.4 };
	return {
		version: 8, glyphs: "https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf",
		sources: { o: { type: "vector", url: "https://tiles.openfreemap.org/planet" }, ring: { type: "geojson", data: circle(0.01) }, zone: { type: "geojson", data: zone() } },
		layers: [
			{ id: "bg", type: "background", paint: { "background-color": ground } },
			{ id: "park", type: "fill", source: "o", "source-layer": "park", paint: { "fill-color": dark ? "#1f2a22" : "#e3ede2" } },
			{ id: "green", type: "fill", source: "o", "source-layer": "landcover", filter: cls("grass", "wood"), paint: { "fill-color": dark ? "#1f2a22" : "#e3ede2" } },
			{ id: "water", type: "fill", source: "o", "source-layer": "water", paint: { "fill-color": dark ? "#1c2a35" : "#d5e4ee" } },
			{ id: "building", type: "fill", source: "o", "source-layer": "building", minzoom: 13, paint: { "fill-color": dark ? "#232325" : "#e9e9e7", "fill-opacity": ["interpolate", ["linear"], ["zoom"], 13, 0, 14, 1] } },
			road("minor", cls("minor", "service"), minor, w(0.2, 2.4, 12), 12),
			road("major-edge", cls("primary", "secondary", "tertiary", "trunk", "motorway"), edge, w(1.6, 7, 26)),
			road("major", cls("primary", "secondary", "tertiary"), major, w(0.7, 5, 22)),
			road("motor", cls("trunk", "motorway"), dark ? "#4a4a4e" : "#ffffff", w(1.2, 6.5, 26)),
			{ id: "zone", type: "fill", source: "zone", paint: { "fill-color": color("--ts-green-500"), "fill-opacity": 0, "fill-opacity-transition": { duration: 500 } } },
			{ id: "zone-l", type: "line", source: "zone", paint: { "line-color": color("--ts-green-500"), "line-width": 1.5, "line-opacity": 0, "line-opacity-transition": { duration: 500 } } },
			{ id: "ring", type: "line", source: "ring", paint: { "line-color": color("--ts-competitor-map-radius"), "line-width": 2, "line-dasharray": [2.5, 2.5], "line-opacity": 0 } },
			{ id: "road-name", type: "symbol", source: "o", "source-layer": "transportation_name", minzoom: 12.5, filter: cls("primary", "secondary", "trunk", "motorway", "tertiary"), layout: { "symbol-placement": "line", "text-field": name, "text-font": ["Noto Sans Regular"], "text-size": 11 }, paint: text },
			{ id: "place", type: "symbol", source: "o", "source-layer": "place", filter: cls("suburb", "quarter", "neighbourhood", "city"), layout: { "text-field": name, "text-font": ["Noto Sans Regular"], "text-size": ["match", ["get", "class"], "city", 16, 12], "text-padding": 12 }, paint: { ...text, "text-color": color("--ts-text") } },
		],
	};
}

function App() {
	const [l, setL] = useState(0);
	const [dark, setDark] = useState(matchMedia("(prefers-color-scheme: dark)").matches);
	const [run, setRun] = useState(0);
	const [found, setFound] = useState(0);
	const [phase, setPhase] = useState("looking");
	const [sel, setSel] = useState(null);
	const [view, setView] = useState("all");
	const [asked, setAsked] = useState(null);
	const [still, setStill] = useState(false);
	const box = useRef(null), map = useRef(null), gl = useRef(null), pins = useRef({}), gapTag = useRef(null), spotEl = useRef(null);
	const t = T[l], num = (n) => (l ? ar(n) : new Intl.NumberFormat("en-US").format(n));
	document.documentElement.dataset.theme = dark ? "dark" : "light";
	const live = useRef({}); live.current = { l, view };

	// One map for the whole visit. Language and theme only change its style.
	useEffect(() => {
		let off = false;
		(async () => {
			const m = await import("https://cdn.jsdelivr.net/npm/maplibre-gl@6.23.1/dist/maplibre-gl.mjs");
			if (off) return;
			gl.current = m.default?.Map ? m.default : m;
			map.current = new gl.current.Map({ container: box.current, style: style(dark, l), center: [46.7, 24.71], zoom: calm ? 13 : 10.4, attributionControl: { compact: false }, scrollZoom: false, dragRotate: false, pitchWithRotate: false });
			map.current.on("error", (e) => console.error("map", e.error?.message));
			window.__map = map.current;
			map.current.once("load", () => setRun(1));
		})().catch((e) => { console.error("map failed", e.message); if (off) return; setStill(true); setFound(6); setPhase("done"); setSel("griddle"); });
		return () => { off = true; map.current?.remove(); };
	}, []);

	const fit = (ms) => {
		const a = at(225, 2.85), b = at(45, 2.85);
		map.current.fitBounds([a, b], { padding: { top: 34, bottom: 14, left: 6, right: 6 }, duration: calm ? 0 : ms, essential: false });
	};
	const applyView = (v) => {
		const m = map.current;
		if (!m?.getLayer("zone")) return;
		m.setPaintProperty("zone", "fill-opacity", v === "gap" ? 0.2 : 0);
		m.setPaintProperty("zone-l", "line-opacity", v === "gap" ? 0.9 : 0);
		gapTag.current?.remove(); gapTag.current = null;
		if (v === "gap") {
			const el = document.createElement("div"); el.className = "anchor";
			el.innerHTML = `<div class="drop"><span class="gap-tag"></span></div>`;
			el.querySelector("span").textContent = T[live.current.l].gap;
			gapTag.current = new gl.current.Marker({ element: el }).setLngLat(at(98, 1.25)).addTo(m);
		}
		for (const r of R) pins.current[r.id]?.toggleAttribute("data-dimmed", v === "late" && !r.late);
	};

	useEffect(() => {
		if (!run) return;
		let off = false; const m = map.current, made = [];
		setFound(0); setPhase("looking"); setSel(null); setView("all"); setAsked(null); pins.current = {};
		(async () => {
			m.setPaintProperty("ring", "line-opacity", 0);
			if (!calm) m.jumpTo({ center: [46.7, 24.71], zoom: 10.4 });
			await wait(500); if (off) return;
			fit(2200); await wait(2300); if (off) return;
			const s = document.createElement("div"); s.className = "anchor"; s.style.zIndex = 2;
			s.innerHTML = `<div class="drop pulse"><i class="dot"></i><b class="under"><span data-slot="competitor-map-spot" class="ts-competitor-map__spot"></span></b></div>`;
			spotEl.current = s.querySelector("span"); spotEl.current.textContent = T[live.current.l].spot;
			made.push(new gl.current.Marker({ element: s }).setLngLat(SPOT).addTo(m));
			await wait(350); if (off) return;
			m.setPaintProperty("ring", "line-opacity", 0.85);
			const t0 = performance.now(), ms = calm ? 1 : 900;
			await new Promise((ok) => {
				const step = (now) => {
					if (off) return ok();
					const p = Math.min(1, Math.max(0, now - t0) / ms), e = 1 - (1 - p) ** 3;
					m.getSource("ring")?.setData(circle(Math.max(0.01, 2 * e)));
					p < 1 ? requestAnimationFrame(step) : ok();
				};
				requestAnimationFrame(step);
			});
			for (const r of R) {
				await wait(520); if (off) return;
				const el = document.createElement("div"); el.className = "anchor";
				el.innerHTML = `<div class="drop pulse"><button type="button" data-slot="competitor-map-pin" class="ts-competitor-map__pin"></button></div>`;
				const b = el.querySelector("button");
				b.onclick = () => setSel(r.id);
				pins.current[r.id] = b;
				b.textContent = live.current.l ? ar(r.n) : r.n;
				b.setAttribute("aria-label", `${b.textContent}, ${r.name[live.current.l]}`);
				made.push(new gl.current.Marker({ element: el }).setLngLat(r.lngLat).addTo(m));
				setFound(r.n);
			}
			await wait(700); if (off) return;
			setPhase("done"); setSel("griddle");
		})();
		return () => { off = true; for (const x of made) x.remove(); gapTag.current?.remove(); gapTag.current = null; };
	}, [run]);

	const first = useRef(true);
	useEffect(() => {
		if (first.current) { first.current = false; return; }
		const m = map.current; if (!m) return;
		const ringOn = m.getPaintProperty("ring", "line-opacity");
		m.setStyle(style(dark, l), { diff: false });
		m.once("style.load", () => {
			m.setPaintProperty("ring", "line-opacity", ringOn ?? 0);
			if (ringOn) m.getSource("ring").setData(circle(2));
			applyView(live.current.view);
		});
		if (spotEl.current) spotEl.current.textContent = t.spot;
		for (const r of R) { const b = pins.current[r.id]; if (b) { b.textContent = num(r.n); b.setAttribute("aria-label", `${b.textContent}, ${r.name[l]}`); } }
	}, [dark, l]);
	useEffect(() => { for (const r of R) { const b = pins.current[r.id]; if (!b) continue; b.toggleAttribute("data-selected", r.id === sel); b.setAttribute("aria-pressed", String(r.id === sel)); b.closest(".anchor").style.zIndex = r.id === sel ? 3 : 1; } }, [sel, found]);
	useEffect(() => applyView(view), [view]);

	const place = R.find((r) => r.id === sel);
	const chip = phase !== "done" ? (found ? t.found(found) : t.looking) : view === "late" ? t.lateChip : view === "gap" ? t.gapChip : t.all;
	const next = ["late", "gap", "all"].filter((k) => k !== view);
	const pick = (k) => { setView(k); setAsked(k); if (k === "late" && place && !place.late) setSel("griddle"); if (k === "gap") setSel(null); else if (!sel) setSel("griddle"); };
	const Seg = ({ label, value, set, items }) => (
		<SegmentedControl aria-label={label} value={value} onValueChange={(v) => v && set(v)}>
			<SegmentedControlIndicator />
			{items.map(([v, s]) => <SegmentedControlItem key={v} value={v}>{s}</SegmentedControlItem>)}
		</SegmentedControl>
	);
	return (
		<div className="demo" dir={l ? "rtl" : "ltr"} lang={l ? "ar" : "en"}>
			<div className="bar">
				{Seg({ label: t.lang, value: String(l), set: (v) => setL(Number(v)), items: [["0", "English"], ["1", "العربية"]] })}
				{Seg({ label: t.theme, value: dark ? "d" : "l", set: (v) => setDark(v === "d"), items: [["l", t.light], ["d", t.dark]] })}
				<Button className="push" variant="outline" size="sm" pill onClick={() => setRun((n) => n + 1)}>{t.replay}</Button>
			</div>
			<div className="thread">
				<ChatUserMessage>{t.ask}</ChatUserMessage>
				<ChatAssistantMessage author={t.petra} locale={l ? "ar" : "en"} avatar={<img className="face" src={petra} alt="" />}>
					<div className="reply">
						<p>{phase === "done" ? t.done : t.intro}</p>
						<div data-slot="competitor-map" className="ts-competitor-map" role="region" aria-label={t.region}>
							<div className="stage">
								<div dir="ltr" ref={box} style={{ position: "absolute", inset: 0 }} />
								{still && <img className="still" src={STILL[dark ? 1 : 0]} alt="" />}
								<div className="live" role="status"><img className="face sm" src={machu} alt="" />{chip}</div>
								<div className="zoom" hidden={still}>
									<button type="button" aria-label={t.zoom[0]} onClick={() => map.current?.zoomIn()}>+</button>
									<button type="button" aria-label={t.zoom[1]} onClick={() => map.current?.zoomOut()}>−</button>
								</div>
							</div>
							{place && (
								<div key={place.id} data-slot="competitor-map-details" className="ts-competitor-map__details card-in">
									<div className="ts-competitor-map__detail-head">
										<div className="ts-competitor-map__detail-name"><span className="ts-competitor-map__pin-badge" aria-hidden="true">{num(place.n)}</span><span>{place.name[l]}</span></div>
										<Badge>{place.level[l]}</Badge>
									</div>
									<dl className="ts-competitor-map__facts">
										{[`${num(place.km)} ${t.near}`, `${num(place.rating)} (${num(place.reviews)})`, place.hours[l]].map((v, i) => (
											<div key={i} className="ts-competitor-map__fact"><dt className="ts-competitor-map__fact-label">{t.facts[i]}</dt><dd className="ts-competitor-map__fact-value">{v}</dd></div>
										))}
									</dl>
									<dl className="ts-competitor-map__notes">
										<div className="ts-competitor-map__note" data-tone="success"><dt className="ts-competitor-map__note-label">{t.good}</dt><dd className="ts-competitor-map__note-value">{place.good[l]}</dd></div>
										<div className="ts-competitor-map__note" data-tone="danger"><dt className="ts-competitor-map__note-label">{t.bad}</dt><dd className="ts-competitor-map__note-value">{place.bad[l]}</dd></div>
									</dl>
								</div>
							)}
						</div>
						<div><Badge>{t.sample}</Badge></div>
					</div>
				</ChatAssistantMessage>
				{asked && <ChatUserMessage>{t.s[asked]}</ChatUserMessage>}
				{asked && <ChatAssistantMessage author={t.petra} locale={l ? "ar" : "en"} avatar={<img className="face" src={petra} alt="" />}>{t.a[asked]}</ChatAssistantMessage>}
				{phase === "done" && !still && <Suggestions locale={l ? "ar" : "en"} items={next.map((k) => ({ id: k, label: t.s[k] }))} onSelect={(_, item) => pick(item.id)} />}
			</div>
		</div>
	);
}
createRoot(document.getElementById("root")).render(<App />);
