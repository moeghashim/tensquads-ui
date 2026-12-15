import { readFileSync, writeFileSync } from "node:fs";
import { page, R } from "../date-range/kit.mjs";
const portrait = (file) =>
	"data:image/webp;base64," + readFileSync(R + "/design/mascots/portraits/" + file + ".webp").toString("base64");
const art = portrait("web/petra-320"),
	bust = portrait("avatar/petra-bust-64");
const css = `
body{font-size:14px;--line:1px solid var(--ts-border-subtle);--muted:var(--ts-text-secondary);--paper:var(--ts-surface);--soft:var(--ts-surface-secondary)}
main{max-inline-size:1440px;margin:auto;padding:0 clamp(12px,3vw,48px) 32px}
header,nav,.row,footer,section,.pair,.sample,label,.modes,h1,h2{display:flex;align-items:center;gap:10px}
header{padding-block:10px;justify-content:space-between}
h1,h2,p{margin:0}h1{font-size:22px;letter-spacing:-.03em}h2{font-size:16px}h1 img,.sample img{border-radius:50%;background:var(--ts-surface-tertiary)}
small,p,footer,label,.meta{font-size:13px;color:var(--muted);font-weight:400}
button,select{font:500 14px var(--ts-font-sans);color:inherit;border:1px solid transparent;background:none;border-radius:var(--ts-radius-sm);cursor:pointer;padding:7px 12px;white-space:nowrap}
button:hover,select:hover{background:var(--ts-surface-tertiary)}
button[aria-pressed=true]{background:var(--ts-text);color:var(--ts-text-inverse)}
button:focus-visible,input:focus-visible,select:focus-visible{outline:2px solid var(--ts-ring);outline-offset:2px}
nav{position:sticky;inset-block-start:0;z-index:2;flex-direction:column;align-items:stretch;background:var(--ts-canvas);padding-block:6px 14px}
.modes{padding:3px;background:var(--ts-surface-tertiary);gap:3px;border-radius:var(--ts-radius-md);overflow:auto}
.modes button[aria-pressed=true]{background:var(--paper);color:var(--ts-text);box-shadow:var(--ts-shadow-100)}
.row{flex-wrap:wrap;gap:12px 24px}
.panel{background:var(--paper);border:var(--line);box-shadow:var(--ts-shadow-100);border-radius:var(--ts-radius-xl)}
#controls{padding:10px 16px}
#states{display:flex;gap:4px;overflow:auto;padding:4px;margin:-4px}
#states button{padding-inline:16px}
.settings{border-block-start:var(--line);margin-block-start:10px;padding-block-start:10px}
label{gap:7px;cursor:pointer}input{margin:0;accent-color:var(--ts-text);cursor:pointer}
input[type=checkbox]{inline-size:15px;block-size:15px}
output{font-variant-numeric:tabular-nums;color:var(--ts-text)}
select,header button,.reset{border-color:var(--ts-border-strong);padding:5px 9px;font-size:13px;background:var(--paper)}
.push{margin-inline-start:auto}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,465px),1fr));gap:16px}
article{min-inline-size:0;overflow:hidden}
article .row,footer{padding:14px 18px;justify-content:space-between}
svg{inline-size:18px;block-size:18px;vertical-align:middle}
.stage{position:relative;block-size:clamp(350px,49vh,585px);background:radial-gradient(ellipse at 50% 40%,var(--paper),var(--soft));overflow:hidden;border-block:var(--line)}
.stage:before{content:"";position:absolute;inset:0;background:radial-gradient(var(--ts-border-strong) .8px,transparent 1px) center/20px 20px;mask-image:linear-gradient(transparent 30%,black)}
.stage canvas,.still{position:absolute;inset:0;inline-size:100%;block-size:100%}
.still{object-fit:contain;padding-block:7vh;max-block-size:100%}.sample img.mini{background:none;border-radius:0;aspect-ratio:1;object-fit:contain}button:disabled{cursor:default;opacity:.55}
#clay{cursor:crosshair}
#notice{position:absolute;inset:45% 12% auto;text-align:center;background:var(--paper);padding:12px;border-radius:var(--ts-radius-md)}
footer{min-block-size:56px;flex-wrap:wrap}
section{margin-block-start:16px;padding:14px 24px;justify-content:space-between;flex-wrap:wrap}
.pair{gap:28px}.sample{gap:14px}.sample b{display:block;font-size:14px;font-weight:500}
.sample canvas{display:block}.sample div{white-space:nowrap}
[hidden]{display:none!important}
@media(max-width:1050px){header{flex-wrap:wrap}.modes{order:3;inline-size:100%}.pair{gap:16px}.push{margin:0}.settings{gap:12px}section{justify-content:space-around}}
@media(max-width:700px){header{padding-block:4px}h1{font-size:18px}.stage{block-size:330px}#controls{padding:8px}.row{gap:8px 12px}input[type=range]{inline-size:85px}.settings{flex-wrap:nowrap;overflow:auto}.settings label{flex:none}.pair{inline-size:100%;justify-content:space-around}.sample{flex-direction:column;text-align:center;gap:4px}section{padding:12px}.meta{font-size:12px}article .row,footer{padding:12px}footer{min-block-size:48px}}
`;
const icon = (d) =>
	`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${d}"/></svg>`;
const buttons = (names) => names.map((n, i) => `<button aria-pressed="${!i}">${n}</button>`).join("");
const body = `
<main><nav aria-label="Motion controls"><header><h1><img width="36" src="${bust}" alt="">Petra motion lab</h1>
<div class="modes" id="modes">${buttons(["Compare Side-by-Side", "3D Clay Rig (Three.js)", "2.5D Mesh Rig (Original WebP)"])}</div>
<div class="row"><button id="theme">Dark</button><button id="direction">RTL</button></div></header>
<div class="panel" id="controls">
<div id="states">${buttons("Idle Walk Run Jump Wave Planning Done Escalated Dropped".split(" "))}</div>
<div class="row settings"><label>Blend duration <input type="range" min="5" max="50" value="24" id="blend"><output id="duration">0.24s</output></label>
<label>Playback speed <select id="speed"><option value="1">1×</option><option value="0.5">0.5×</option><option value="0.25">0.25×</option></select></label>
<label class="push"><input type="checkbox" id="look" checked>Cursor look-at</label><label><input type="checkbox" id="reduce">Reduced motion</label></div></div></nav>
<div class="grid">
<article id="a" class="panel"><div class="row"><h2>${icon("M12 2 22 7.5V17L12 22 2 17V7.5ZM2 7.5 12 13 22 7.5M12 13V22")}3D clay rig</h2><span class="meta">Three.js · AnimationMixer</span></div>
<div class="stage"><canvas id="clay" aria-label="Petra in 3D"></canvas><p id="notice">Loading the clay studio…</p></div>
<footer><span id="hint">Click the floor to walk</span><button class="reset" id="center">Recenter</button><label><input id="bones" type="checkbox">Show 3D skeleton</label></footer></article>
<article id="b" class="panel"><div class="row"><h2>${icon("M3 3H21V21H3ZM3 3 21 21M21 3 3 21M3 12H21M12 3V21")}2.5D mesh rig</h2><span class="meta">Original WebP · Linear blend skinning</span></div>
<div class="stage"><canvas id="mesh" aria-label="Petra portrait skinning"></canvas></div>
<footer><span>Front view · 7 bone groups</span><label><input type="checkbox" id="wire">Show mesh</label></footer></article>
</div>
<section class="panel"><div><h2>&lt;Squadmate /&gt;</h2><p id="tier">Static busts and live mesh</p></div>
<div class="pair">${[20, 32, 80, 160].map((s, i) => `${i === 2 ? '</div><div class="pair">' : ""}<div class="sample">${i < 2 ? `<img src="${bust}" width="${s}" alt="Petra">` : `<canvas width="${2 * s}" height="${2 * s}" style="width:${s}px;height:${s}px"></canvas>`}<div><b>${["RecordTable", "Sidebar", "Chat", "Onboarding / Hero"][i]}</b><small>${s}px · ${i < 2 ? "Static" : "Live"}</small></div></div>`).join("")}</div></section></main>
<script type="importmap">{"imports":{"three":"https://esm.sh/three@0.174.0","room":"https://esm.sh/three@0.174.0/examples/jsm/environments/RoomEnvironment.js"}}</script>
<script type="module">(${studio.toString()})('${art}')</script>`;
writeFileSync(
	new URL("petra-rig-prototype.html", import.meta.url),
	page({ title: "Petra motion lab", locale: "en", theme: "light", css, body }),
);
async function studio(src) {
	const $ = (id) => document.getElementById(id),
		html = document.documentElement;
	const image = new Image();
	image.src = src;
	await image.decode();
	const { sin, cos, PI, abs, max, min } = Math,
		tau = 2 * PI;
	const clamp = (n, a = 0, b = 1) => max(a, min(b, n)),
		ease = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x));
	const blend = () => +$("blend").value / 100;
	let mode = 0,
		state = "Idle",
		prior = "Idle",
		age = 0,
		time = 0,
		fade = 0,
		from = {},
		rig,
		tx = 0,
		ty = 0,
		gx = 0,
		gy = 0;
	const lengths = {
		Idle: 4,
		Walk: 0.92,
		Run: 0.56,
		Jump: 1.16,
		Wave: 1.5,
		Planning: 2,
		Done: 1.8,
		Escalated: 1.12,
		Dropped: 5,
	};
	function sample(name, t) {
		const u = clamp(t / lengths[name]),
			q = tau * u,
			w = sin(q),
			c = cos(q);
		const p = {
			lift: 0,
			squash: 0,
			sway: 0,
			tilt: 0,
			pitch: 0,
			turn: 0,
			step: 0,
			heel: 0,
			toe: 0,
			swing: 0,
			left: 0,
			right: 0,
			wrist: 0,
			think: 0,
			joy: 0,
			sleep: 0,
			alert: 0,
			tip: 0,
			tuck: 0,
		};
		switch (name) {
			case "Idle":
				Object.assign(p, {
					sway: 3 * w,
					tilt: 0.023 * w,
					squash: 0.012 * c,
					tip: 2 * sin(q - 0.5),
					left: 0.045 * w,
				});
				break;
			case "Walk":
			case "Run": {
				const run = name === "Run",
					k = run ? 1.5 : 1;
				Object.assign(p, {
					sway: 5 * c,
					tilt: 0.045 * c,
					pitch: run ? 0.24 : 0.075,
					turn: 0.15 * w,
					lift: (run ? 15 : 5) * c * c,
					step: (32 * k * Math.asin(w) * 2) / PI,
					heel: 21 * k * max(0, -c),
					toe: 21 * k * max(0, c),
					swing: 0.76 * k * w,
					left: 0.22,
					right: 0.22,
					tip: -5 * k * sin(2 * q),
					joy: run ? 0.4 : 0,
				});
				break;
			}
			case "Jump": {
				const air = clamp((u - 0.2) / 0.57),
					h = 4 * air * (1 - air),
					dip = sin(PI * clamp(u / 0.2)) + 0.86 * sin(PI * clamp((u - 0.77) / 0.23));
				Object.assign(p, {
					lift: 77 * h,
					squash: 0.14 * dip - 0.04 * sin(tau * air),
					left: 2.3 * h,
					right: 2.3 * h,
					tuck: h,
					joy: h,
					tip: -8 * sin(tau * air) + 5 * dip,
				});
				break;
			}
			case "Wave":
				Object.assign(p, {
					left: 2.24 + 0.11 * c,
					wrist: 0.45 * sin(q * 3),
					tilt: -0.105 + 0.025 * w,
					joy: 0.8,
					sway: 5 * w,
					right: 0.12,
				});
				break;
			case "Planning":
				Object.assign(p, {
					think: 1,
					tilt: 0.14 + 0.015 * c,
					turn: -0.12,
					toe: 9 * max(0, sin(3 * q)),
					pitch: 0.08,
				});
				break;
			case "Done": {
				const h = abs(sin(q));
				Object.assign(p, {
					lift: 68 * h,
					left: 1.6 + 0.9 * h,
					right: 1.6 + 0.9 * h,
					joy: 1,
					tilt: 0.13 * w,
					tuck: h,
					turn: tau * ease((u - 0.23) / 0.54),
					squash: 0.09 * (1 - h),
				});
				break;
			}
			case "Escalated":
				Object.assign(p, {
					lift: 43 * max(0, w),
					tilt: 0.105 * sin(5 * q),
					alert: 1,
					left: 1.2 + 0.2 * c,
					right: 1.2 + 0.2 * c,
					tip: 6 * sin(q * 4),
				});
				break;
			case "Dropped":
				Object.assign(p, { sleep: 1, squash: 0.095 + 0.017 * c, tilt: 0.12, pitch: 0.19, tip: -7 + 2 * w });
				break;
		}
		return p;
	}
	let pose = sample(state, 0);
	function choose(next, travel = false) {
		if (!travel) rig?.cancel();
		if (next === "Jump" && state !== "Jump") prior = state === "Done" ? "Idle" : state;
		state = next;
		age = 0;
		from = { ...pose };
		fade = blend();
		rig?.play(state, fade);
		for (const b of $("states").children) b.ariaPressed = String(b.textContent === state);
	}
	for (const b of $("states").children) b.onclick = () => choose(b.textContent);
	Array.from($("modes").children).forEach(
		(b, i) =>
			(b.onclick = () => {
				if (i === 2 && rig?.traveling()) choose("Idle");
				mode = i;
				for (const el of b.parentNode.children) el.ariaPressed = String(el === b);
				$("a").hidden = i === 2;
				$("b").hidden = i === 1;
			}),
	);
	$("theme").onclick = () => {
		const dark = html.dataset.theme === "light";
		html.dataset.theme = dark ? "dark" : "light";
		$("theme").textContent = dark ? "Light" : "Dark";
	};
	$("direction").onclick = () => {
		html.dir = html.dir === "rtl" ? "ltr" : "rtl";
		$("direction").textContent = html.dir === "rtl" ? "LTR" : "RTL";
	};
	$("blend").oninput = () => ($("duration").value = blend().toFixed(2) + "s");
	document.onpointermove = (e) => {
		const r = $(mode === 2 || e.target === $("mesh") ? "mesh" : "clay").getBoundingClientRect();
		tx = clamp((e.clientX - r.left - r.width / 2) / 220, -1, 1);
		ty = clamp((e.clientY - r.top - r.height / 2) / 180, -1, 1);
	};
	const reduced = matchMedia("(prefers-reduced-motion: reduce)");
	const live = [...document.querySelectorAll(".sample canvas")];
	for (const el of document.querySelectorAll(".stage canvas,.sample canvas")) {
		const still = image.cloneNode();
		still.alt = "Petra";
		still.className = live.includes(el) ? "mini" : "still";
		if (live.includes(el)) still.width = el.width / 2;
		el.after(still);
	}
	function motion() {
		const stop = $("reduce").checked;
		for (const el of document.querySelectorAll(".still,.mini")) {
			el.hidden = !stop;
			el.previousElementSibling.hidden = stop;
		}
		$("notice").hidden = stop || !!rig;
		$("tier").textContent = stop ? "Static portraits" : "Static busts and live mesh";
		for (const el of document.querySelectorAll("#states button,#bones,#wire,#look,#center")) el.disabled = stop;
		for (const el of document.querySelectorAll(".sample small"))
			el.textContent = el.textContent.replace(stop ? "Live" : "Still", stop ? "Still" : "Live");
	}
	$("reduce").onchange = motion;
	reduced.onchange = () => {
		$("reduce").checked = reduced.matches;
		motion();
	};
	reduced.onchange();
	function surface(w, h) {
		const el = document.createElement("canvas");
		el.width = w;
		el.height = h;
		return el.getContext("2d");
	}
	// The atlas keeps the silhouette edges separate where the arms overlap the body.
	function makeSkin() {
		const atlas = surface(320 * 5, 396);
		const masks = [
			"M0 0H320V396H0Z",
			"M0 60H94L66 146Q69 183 58 204H0Z",
			"M257 171Q250 185 251 216C228 232 234 254 250 258Q270 266 292 240L309 216V160Z",
			"M0 277L80 277L149 284L154 396H0Z",
			"M154 396L153 284L230 280L320 275V396Z",
		].map((d) => new Path2D(d));
		function paint() {
			atlas.clearRect(0, 0, 1600, 396);
			for (let i = 0; i < 5; i++) {
				atlas.save();
				atlas.translate(320 * i, 0);
				atlas.clip(masks[i]);
				atlas.drawImage(image, 0, 0);
				if (!i) {
					atlas.globalCompositeOperation = "destination-out";
					for (const path of masks.slice(1)) atlas.fill(path);
					atlas.globalCompositeOperation = "destination-over";
					atlas.save();
					atlas.clip(new Path2D("M226 168L254 168Q270 220 255 269H226Z"));
					atlas.drawImage(image, 210, 169, 24, 97, 231, 169, 33, 97);
					atlas.restore();
					atlas.drawImage(image, 89, 263, 138, 14, 90, 272, 137, 11);
					atlas.drawImage(image, 72, 151, 8, 50, 62, 151, 10, 50);
					atlas.globalCompositeOperation = "source-over";
				}
				atlas.restore();
			}
		}
		const output = surface(800, 1000),
			canvas = $("mesh"),
			ctx = canvas.getContext("2d");
		const buffer = document.createElement("canvas");
		buffer.width = 800;
		buffer.height = 1000;
		const gl = buffer.getContext("webgl2", { alpha: true, premultipliedAlpha: true });
		const points = [],
			indices = [],
			N = 64,
			M = 79;
		for (let layer = 0; layer < 5; layer++) {
			for (let j = 0; j <= M; j++)
				for (let i = 0; i <= N; i++) {
					const x = (i * 320) / N,
						y = (j * 396) / M,
						k = points.length;
					points.push([x, y, layer, ease((y - 272) / -103), ease((88 - y) / 47)]);
					if (i === N || j === M) continue;
					if (
						(layer === 1 && (x > 95 || y > 210 || y < 50)) ||
						(layer === 2 && (x < 210 || y < 150 || y > 265)) ||
						(layer >= 3 && (y < 270 || (layer === 3 ? x > 155 : x < 145)))
					)
						continue;
					indices.push(k, k + 1, k + N + 1, k + 1, k + N + 2, k + N + 1);
				}
		}
		paint();
		const alpha = atlas.getImageData(0, 0, 1600, 396).data;
		const edges = [];
		for (let i = 0; i < indices.length; i += 6) {
			const k = indices[i],
				[x, y, l] = points[k];
			if (!alpha[4 * (Math.round(y) * 1600 + l * 320 + x) + 3] || x % 10 || Math.round(y / 5) % 2) continue;
			for (const j of [k + 2, k + 2 * (N + 1), k + 2 * (N + 2)])
				if (points[j]?.[2] === l) edges.push([4 * k, 4 * j]);
		}
		const data = new Float32Array(points.length * 4);
		if (gl) {
			const program = gl.createProgram();
			for (const [type, code] of [
				[
					gl.VERTEX_SHADER,
					"in vec4 v;out vec2 uv;void main(){gl_Position=vec4((v.x-150.)/240.,(150.-v.y)/300.,0.,1.);uv=v.zw;}",
				],
				[
					gl.FRAGMENT_SHADER,
					"precision highp float;in vec2 uv;uniform sampler2D tex;out vec4 color;void main(){color=texture(tex,uv);}",
				],
			]) {
				const shader = gl.createShader(type);
				gl.shaderSource(shader, "#version 300 es\n" + code);
				gl.compileShader(shader);
				gl.attachShader(program, shader);
			}
			gl.linkProgram(program);
			gl.useProgram(program);
			gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
			const loc = gl.getAttribLocation(program, "v");
			gl.enableVertexAttribArray(loc);
			gl.vertexAttribPointer(loc, 4, gl.FLOAT, false, 0, 0);
			gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
			gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);
			gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
			gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
			gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
			gl.enable(gl.BLEND);
			gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
		}
		function rotate(x, y, a, ox, oy) {
			return [ox + (x - ox) * cos(a) - (y - oy) * sin(a), oy + (y - oy) * cos(a) + (x - ox) * sin(a)];
		}
		function mix(a, b, t) {
			return a + (b - a) * t;
		}
		let previous;
		return (p, blink) => {
			const key = [blink.toFixed(2), gx.toFixed(2), gy.toFixed(2)].join();
			if (key !== previous) {
				paint();
				if (blink > 0.01 || abs(gx) + abs(gy) > 0.01)
					for (const [cx, cy] of [
						[124, 154],
						[188, 147],
					]) {
						atlas.save();
						atlas.beginPath();
						atlas.ellipse(cx, cy, 22, 23, -0.1, 0, tau);
						atlas.clip();
						atlas.fillStyle = "#e88773";
						atlas.fillRect(cx - 25, cy - 25, 50, 50);
						atlas.translate(cx, cy);
						atlas.scale(1, 1 - blink * 0.98);
						atlas.drawImage(image, cx - 22, cy - 23, 44, 46, -22 + gx * 2, -23 + gy * 2, 44, 46);
						atlas.restore();
						if (blink > 0.5) {
							atlas.strokeStyle = "#56251d";
							atlas.lineWidth = 3;
							atlas.beginPath();
							atlas.moveTo(cx - 14, cy);
							atlas.quadraticCurveTo(cx, cy + 7, cx + 14, cy);
							atlas.stroke();
						}
					}
				if (gl) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlas.canvas);
				previous = key;
			}
			for (let i = 0; i < points.length; i++) {
				const [x, y, l, spine, finial] = points[i];
				let a = x,
					b = y;
				if (l >= 3) {
					const sign = l === 3 ? -1 : 1,
						weight = ease((y - 277) / 38),
						z = sign * p.step;
					a += weight * (z * 0.32 + sign * p.tuck * 9 + (x - 150) * z * 0.0012);
					b += weight * (z * 0.28 - (l === 3 ? p.heel : p.toe) - p.tuck * 30);
					a += p.sway * (1 - weight);
					b -= p.lift;
				} else {
					if (l === 1) {
						[a, b] = rotate(x, y, p.wrist * ease((168 - y) / 44), 44, 155);
						[a, b] = rotate(
							a,
							b,
							clamp(-0.015 - p.left * 0.06 + p.swing * 0.32, -0.44, 0.61) * ease((184 - y) / 28),
							67,
							186,
						);
					}
					if (l === 2) {
						const reach = ease((y - 169) / 42);
						[a, b] = rotate(x, y, (-0.6 * p.right + 0.45 * p.swing + 0.94 * p.think) * reach, 254, 183);
						a += p.right * 8 * reach;
					}
					const falloff = l ? 1 : spine;
					const [rx, ry] = rotate(a, b, -p.tilt, 155, 219);
					a = mix(a, rx, falloff) + p.sway + (gx * 4 + sin(p.turn) * 7) * spine + finial * 3 * sin(time * 3);
					b = mix(b, ry, falloff) + (282 - y) * p.squash - p.lift - p.tip * finial + gy * 2 * spine;
				}
				data[i * 4] = a;
				data[i * 4 + 1] = b;
				data[i * 4 + 2] = (x + l * 320) / 1600;
				data[i * 4 + 3] = y / 396;
			}
			output.clearRect(0, 0, 800, 1000);
			if (gl) {
				gl.clear(gl.COLOR_BUFFER_BIT);
				gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW);
				gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);
				output.drawImage(buffer, 0, 0);
			} else {
				// Canvas fallback for browsers without a WebGL2 context.
				output.save();
				output.scale(5 / 3, 5 / 3);
				output.translate(90, 150);
				for (let i = 0; i < indices.length; i += 6) {
					const k = 4 * indices[i],
						u = k + 4,
						v = k + 4 * (N + 1);
					output.save();
					output.transform(
						(data[u] - data[k]) / 5,
						(data[u + 1] - data[k + 1]) / 5,
						(data[v] - data[k]) / 5,
						(data[v + 1] - data[k + 1]) / 5,
						data[k],
						data[k + 1],
					);
					output.drawImage(atlas.canvas, data[k + 2] * 1600, data[k + 3] * 396, 5, 5, 0, 0, 5.3, 5.3);
					output.restore();
				}
				output.restore();
			}
			const w = canvas.clientWidth,
				h = canvas.clientHeight,
				dpr = min(2, devicePixelRatio);
			if (w && h) {
				if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
					canvas.width = w * dpr;
					canvas.height = h * dpr;
				}
				const s = min(h / 572, w / 422) * dpr;
				ctx.setTransform(s, 0, 0, s, canvas.width / 2 - 150 * s, canvas.height * 0.845 - 390 * s);
				ctx.clearRect(-2000, -1000, 4000, 2000);
				ctx.save();
				ctx.translate(152, 385);
				ctx.scale(1, 0.16);
				const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 150 + p.lift * 0.3);
				g.addColorStop(0, "rgba(56,28,13," + 0.29 / (1 + p.lift * 0.03) + ")");
				g.addColorStop(1, "transparent");
				ctx.fillStyle = g;
				ctx.fillRect(-200, -200, 400, 400);
				ctx.restore();
				ctx.drawImage(output.canvas, -90, -150, 480, 600);
				if ($("wire").checked) {
					ctx.beginPath();
					ctx.strokeStyle = "rgba(38,78,108,.68)";
					ctx.lineWidth = 0.75;
					for (const [k, j] of edges) {
						ctx.moveTo(data[k], data[k + 1]);
						ctx.lineTo(data[j], data[j + 1]);
					}
					ctx.stroke();
				}
			}
			for (const el of live) {
				const c = el.getContext("2d"),
					size = el.width;
				c.clearRect(0, 0, size, size);
				const scale = size / (410 + p.lift);
				c.drawImage(output.canvas, size / 2 - 240 * scale, size - 545 * scale, 480 * scale, 600 * scale);
			}
		};
	}
	async function makeClay() {
		const [T, { RoomEnvironment }] = await Promise.all([import("three"), import("room")]);
		const canvas = $("clay"),
			renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true });
		renderer.setPixelRatio(min(2, devicePixelRatio));
		const scene = new T.Scene(),
			camera = new T.OrthographicCamera(-300, 300, 278, -278, 1, 4000);
		const env = new RoomEnvironment(),
			pmrem = new T.PMREMGenerator(renderer);
		scene.environment = pmrem.fromScene(env, 0.04).texture;
		env.dispose();
		pmrem.dispose();
		const key = new T.DirectionalLight(0xffe9d9, 2.05),
			rim = new T.DirectionalLight(0xffd5bd, 1.2);
		key.position.set(-4, 7, 4);
		rim.position.set(4, 3, -4);
		scene.add(key, rim);
		function put(parent, obj, x = 0, y = 0, z = 0) {
			parent.add(obj);
			obj.position.set(x, y, z);
			return obj;
		}
		const group = (parent, ...v) => put(parent, new T.Group(), ...v);
		const mat = (color, extra = {}) => new T.MeshStandardMaterial({ color, roughness: 0.83, ...extra });
		const clay = mat(0xe18773),
			sand = mat(0xf29e85),
			rose = mat(0xd96b59),
			brow = mat(0x59291f),
			mouth = mat(0x541e16),
			tongue = mat(0xe7645d),
			milk = mat(0xffeed9),
			iris = mat(0x793a16, { roughness: 0.27 }),
			black = mat(0x24110c, { roughness: 0.14 }),
			shine = new T.MeshBasicMaterial({ color: 0xffffff }),
			leather = mat(0x874c34),
			sole = mat(0x593425),
			tan = mat(0xe6ad71),
			cream = mat(0xffddaa);
		const sphere = new T.SphereGeometry(1, 32, 24);
		function ball(parent, m, x, y, z, a, b = a, c = a) {
			const el = put(parent, new T.Mesh(sphere, m), x, y, z);
			el.scale.set(a, b, c);
			return el;
		}
		function tube(parent, m, r, ...path) {
			const curve = new T.CatmullRomCurve3(path.map((v) => new T.Vector3(...v)));
			const obj = put(parent, new T.Mesh(new T.TubeGeometry(curve, 14, r, 10, false), m));
			for (const v of [path[0], path.at(-1)]) ball(parent, m, ...v, r);
			return obj;
		}
		const walker = group(scene),
			body = group(walker, 0, 197),
			head = group(body),
			crown = group(head, 0, 124);
		// A wrapped cylindrical UV map follows the sculpted horizontal sections.
		const tex = surface(1024, 512);
		const grad = tex.createLinearGradient(0, 0, 0, 512);
		grad.addColorStop(0, "#f39c85");
		grad.addColorStop(0.6, "#e48875");
		grad.addColorStop(1, "#cb6452");
		tex.fillStyle = grad;
		tex.fillRect(0, 0, 1024, 512);
		for (const [offset, height, color] of [
			[0, 3, "#f5aa96"],
			[3, 39, "#dd7363"],
			[42, 34, "#ffccac"],
			[76, 5, "#be5c50"],
		]) {
			tex.fillStyle = color;
			tex.beginPath();
			for (let i = 0; i <= 1024; i++) {
				const t = (tau * i) / 1024 - PI;
				tex.lineTo(i, 360 + offset + 65 * sin(t) + 15 * cos(t));
			}
			for (let i = 1024; i >= 0; i--) {
				const t = (tau * i) / 1024 - PI;
				tex.lineTo(i, 360 + offset + height + 65 * sin(t) + 15 * cos(t));
			}
			tex.fill();
		}
		for (const x of [414, 610]) {
			const g = tex.createRadialGradient(x, 276, 2, x, 276, 35);
			g.addColorStop(0, "#d85850");
			g.addColorStop(1, "#df515100");
			tex.fillStyle = g;
			tex.fillRect(x - 38, 238, 76, 76);
		}
		const pixels = tex.getImageData(0, 0, 1024, 512);
		let seed = 11;
		for (let i = 0; i < pixels.data.length; i += 4) {
			seed = (seed * 16807) % 2147483647;
			const n = (seed / 2147483647 - 0.5) * 16;
			for (let j = 0; j < 3; j++) pixels.data[i + j] += n;
		}
		tex.putImageData(pixels, 0, 0);
		const map = new T.CanvasTexture(tex.canvas);
		map.colorSpace = T.SRGBColorSpace;
		const stone = mat(0xffffff, { map, bumpMap: map, bumpScale: 0.28 });
		function sculpt(parent, m, profile, slant = 0) {
			const geometry = new T.BufferGeometry(),
				v = [],
				uv = [],
				idx = [];
			const spline = new T.CatmullRomCurve3(profile.map(([y, r, z]) => new T.Vector3(y, r, z)));
			const rows = profile.length * 5;
			for (let j = 0; j <= rows; j++) {
				const { x: y, y: r, z } = spline.getPoint(j / rows);
				for (let i = 0; i <= 96; i++) {
					const angle = tau * (i / 96 - 0.5),
						x = r * sin(angle),
						k = v.length / 3;
					v.push(x, y + slant * x, z * cos(angle));
					uv.push(i / 96, (y - profile[0][0]) / (profile.at(-1)[0] - profile[0][0]));
					if (i < 96 && j < rows) idx.push(k, k + 1, k + 97, k + 1, k + 98, k + 97);
				}
			}
			geometry.setAttribute("position", new T.Float32BufferAttribute(v, 3));
			geometry.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
			geometry.setIndex(idx);
			geometry.computeVertexNormals();
			return put(parent, new T.Mesh(geometry, m));
		}
		sculpt(head, stone, [
			[-92, 0, 0],
			[-91, 65, 59],
			[-86, 90, 77],
			[-76, 101, 85],
			[-53, 106, 88],
			[-12, 99, 86],
			[35, 92, 82],
			[68, 84, 75],
			[88, 75, 65],
			[99, 62, 54],
			[109, 38, 36],
			[112, 0, 0],
		]);
		for (const [y, r, d] of [
			[87, 83, 71],
			[107, 69, 59],
			[126, 49, 43],
		]) {
			sculpt(
				head,
				clay,
				[
					[y - 19, 0, 0],
					[y - 16, r * 0.94, d * 0.96],
					[y - 6, r, d],
					[y + 2, r - 2, d - 2],
					[y + 5, r - 6, d - 5],
					[y + 7, 0, 0],
				],
				0.165,
			);
		}
		ball(crown, rose, 0, 15, 0, 12, 17, 12);
		ball(crown, clay, 0, 40, 0, 23, 23, 23);
		const eyes = [],
			arms = [],
			legs = [],
			links = [];
		function bone(a, b) {
			links.push([a, b]);
		}
		bone(walker, body);
		bone(body, crown);
		bone(crown, group(crown, 0, 40));
		for (const sign of [-1, 1]) {
			const eye = group(head, sign * 32, 43, 76),
				lid = group(eye),
				pupil = group(lid, -sign * 2, 0, 12);
			eye.rotation.y = sign * 0.21;
			ball(lid, milk, 0, 0, 0, 22, 24, 13);
			ball(pupil, iris, 0, 0, 0, 13.7, 15, 5);
			ball(pupil, black, 0, 0, 3, 9.4, 10.5, 3);
			ball(pupil, shine, -4, 6, 5.7, 3.5);
			ball(pupil, shine, 5, -3, 6, 1.35);
			const shut = group(eye);
			tube(shut, brow, 1.9, [-15, 1, 8], [0, -5, 12], [15, 1, 8]);
			const arch = group(eye, 0, 30, -9);
			tube(arch, brow, 4.2, [-13, -1, 0], [0, 5, 1], [13, 0, 0]);
			eyes.push({ eye, lid, pupil, arch, shut, sign });
			const shoulder = group(body, sign * 88, 2, 0),
				elbow = group(shoulder, sign * 25, -34, 5),
				hand = group(elbow, 0, -36, 5);
			bone(body, shoulder);
			bone(shoulder, elbow);
			bone(elbow, hand);
			tube(shoulder, clay, 15, [0, 0, 0], [sign * 17, -19, 3], [sign * 25, -34, 5]);
			tube(elbow, clay, 14, [0, 0, 0], [0, -18, 3], [0, -36, 5]);
			ball(hand, clay, 0, 0, 0, 21, 20, 14);
			for (let j = -1; j <= 1; j++) ball(hand, clay, 12 * j, -17 + abs(j) * 3, 1, 7, 17, 8).rotation.z = j * 0.2;
			ball(hand, clay, -sign * 17, -6, 8, 9, 15, 9).rotation.z = -sign * 0.65;
			arms.push({ sign, shoulder, elbow, hand });
			const hip = group(walker, sign * 52, 118),
				knee = group(hip, 0, -28),
				ankle = group(knee, 0, -26),
				boot = group(ankle, 0, -64);
			bone(body, hip);
			bone(hip, knee);
			bone(knee, ankle);
			bone(ankle, group(boot, 0, 18, 50));
			tube(hip, clay, 22, [0, 0, 0], [0, -28, 0]);
			tube(knee, clay, 21, [0, 0, 0], [0, -26, 0]);
			boot.rotation.y = sign * 0.24;
			boot.scale.x = 0.92;
			const shoe = group(boot, 0, 0, 10);
			sculpt(shoe, sole, [
				[0, 0, 0],
				[1, 49, 62],
				[5, 53, 66],
				[16, 53, 66],
				[20, 48, 62],
				[21, 0, 0],
			]);
			sculpt(shoe, tan, [
				[16, 0, 0],
				[17, 53, 66],
				[20, 54, 67],
				[22, 52, 65],
				[23, 0, 0],
			]);
			ball(shoe, leather, 0, 24, 4, 52, 29, 62);
			ball(boot, leather, 0, 51, -4, 36, 37, 40);
			ball(boot, leather, 0, 78, -5, 36, 10, 39);
			for (let j = 0; j < 3; j++) {
				const y = 50 + j * 10,
					z = 41 - j * 2;
				tube(boot, cream, 2.6, [-14, y, z - 3], [0, y + 2, z], [14, y, z - 3]);
			}
			for (let j = -4; j <= 4; j++) {
				const x = j * 7,
					y = 30 + 8 * cos(x / 30),
					z = 14 + 62 * Math.sqrt(1 - (x / 52) ** 2 - ((y - 24) / 29) ** 2);
				tube(boot, tan, 0.92, [x - 2, y, z], [x + 2, y, z - x * 0.09]);
			}
			legs.push({ sign, hip, knee, ankle, boot });
		}
		ball(head, rose, 0, 24, 88, 14, 12, 12);
		const smile = group(head, 0, -4, 87);
		const shape = new T.Shape();
		shape.moveTo(-24, 9);
		shape.quadraticCurveTo(0, 1, 24, 9);
		shape.bezierCurveTo(18, -28, -16, -28, -24, 9);
		put(smile, new T.Mesh(new T.ShapeGeometry(shape), mouth));
		ball(smile, tongue, 0, -12, 1, 12, 5, 1);
		tube(smile, milk, 2.3, [-17, 5, 1], [0, 2, 1], [17, 5, 1]);
		const o = ball(head, mouth, 0, -6, 87, 10, 12, 3);
		const shadowTex = surface(256, 256),
			shade = shadowTex.createRadialGradient(128, 128, 1, 128, 128, 128);
		shade.addColorStop(0, "#311609aa");
		shade.addColorStop(0.54, "#31160955");
		shade.addColorStop(1, "#31160900");
		shadowTex.fillStyle = shade;
		shadowTex.fillRect(0, 0, 256, 256);
		const shadow = put(
			scene,
			new T.Mesh(
				new T.PlaneGeometry(310, 200),
				new T.MeshBasicMaterial({
					map: new T.CanvasTexture(shadowTex.canvas),
					transparent: true,
					depthWrite: false,
				}),
			),
		);
		shadow.rotation.x = -PI / 2;
		const lines = new T.BufferGeometry(),
			coords = new Float32Array(links.length * 6);
		lines.setAttribute("position", new T.BufferAttribute(coords, 3));
		const overlay = put(
			scene,
			new T.LineSegments(lines, new T.LineBasicMaterial({ color: 0x0875cf, depthTest: false, transparent: true })),
		);
		overlay.frustumCulled = false;
		overlay.renderOrder = 20;
		const dots = links.flat().map(() => {
			const dot = ball(
				scene,
				new T.MeshBasicMaterial({ color: 0xffffff, depthTest: false, transparent: true }),
				0,
				0,
				0,
				4,
			);
			dot.renderOrder = 21;
			return dot;
		});
		// Each track controls a pose channel. Snapshot interrupted fades so their
		// current weights survive a second click without snapping to the bind pose.
		const driver = new T.Object3D(),
			fields = Object.keys(pose);
		Object.assign(driver, pose);
		const mixer = new T.AnimationMixer(driver);
		function clip(name, frames, duration) {
			const times = frames.map((_, i) => (i * duration) / max(1, frames.length - 1));
			return new T.AnimationClip(
				name,
				duration,
				fields.map(
					(f) =>
						new T.NumberKeyframeTrack(
							"." + f,
							times,
							frames.map((p) => p[f]),
						),
				),
			);
		}
		const clips = {};
		for (const [name, d] of Object.entries(lengths))
			clips[name] = clip(
				name,
				Array.from({ length: 121 }, (_, i) => sample(name, (i * d) / 120)),
				d,
			);
		let action,
			old,
			remaining = 0,
			snapshot;
		function play(name, d) {
			if (old || action?.getClip() === clips[name] || action?.getClip() === clips.Done) {
				const current = Object.fromEntries(fields.map((f) => [f, driver[f]]));
				current.turn = Math.atan2(sin(current.turn), cos(current.turn));
				mixer.stopAllAction();
				if (snapshot) mixer.uncacheClip(snapshot);
				snapshot = clip("interruption", [current], 1);
				action = mixer.clipAction(snapshot).play();
			}
			old = action;
			action = mixer.clipAction(clips[name]).reset().setEffectiveWeight(1);
			const once = ["Done", "Jump"].includes(name);
			action.setLoop(once ? T.LoopOnce : T.LoopRepeat, once ? 1 : Infinity);
			action.clampWhenFinished = once;
			action.play();
			if (old) old.crossFadeTo(action, d, false);
			remaining = d;
		}
		play(state, 0);
		action.time = age % lengths[state];
		let width,
			height,
			span = 556,
			yaw = 0,
			trip = null;
		const marker = put(
			scene,
			new T.Mesh(new T.RingGeometry(13, 17, 40), new T.MeshBasicMaterial({ color: 0xb57050, side: T.DoubleSide })),
		);
		marker.rotation.x = -PI / 2;
		marker.visible = false;
		const limit = () => max(0, (span * width) / height / 2 - 158);
		function go(x, z) {
			if ($("reduce").checked) return;
			const start = walker.position.clone(),
				end = new T.Vector3(clamp(x, -limit(), limit()), 0, clamp(z, -150, 235));
			start.y = 0;
			const distance = start.distanceTo(end);
			if (distance < 2) return;
			trip = { start, end, distance, elapsed: 0, angle: Math.atan2(end.x - start.x, end.z - start.z), initial: yaw };
			marker.position.copy(end);
			marker.visible = true;
			choose("Walk", true);
		}
		canvas.onclick = (e) => {
			const r = canvas.getBoundingClientRect(),
				ray = new T.Raycaster();
			ray.setFromCamera(
				new T.Vector2((2 * (e.clientX - r.left)) / r.width - 1, 1 - (2 * (e.clientY - r.top)) / r.height),
				camera,
			);
			const hit = ray.ray.intersectPlane(new T.Plane(new T.Vector3(0, 1, 0), 0), new T.Vector3());
			if (hit) go(hit.x, hit.z);
		};
		$("center").onclick = () => go(0, 0);
		const cancel = () => {
			trip = null;
			marker.visible = false;
			$("hint").textContent = "Click the floor to walk";
		};
		function render(dt, blink) {
			if (canvas.clientWidth !== width || canvas.clientHeight !== height) {
				width = canvas.clientWidth;
				height = canvas.clientHeight;
				if (width && height) {
					renderer.setSize(width, height, false);
					span = max(572, (422 * height) / width);
					camera.left = -(camera.right = (span * width) / height / 2);
					camera.bottom = -(camera.top = span / 2);
					camera.position.set(0, 350, 1100);
					camera.lookAt(0, 190, 0);
					camera.updateProjectionMatrix();
					camera.updateMatrixWorld();
					walker.position.x = clamp(walker.position.x, -limit(), limit());
				}
			}
			mixer.update(dt);
			if (old && (remaining -= dt) <= 0) {
				old.stop();
				old = null;
			}
			if (!width || !height) return;
			if (trip) {
				const t = trip;
				t.elapsed += dt;
				const delta = t.angle - t.initial;
				yaw = t.initial + Math.atan2(sin(delta), cos(delta)) * ease(t.elapsed / 0.28);
				const travel = (max(0, t.elapsed - 0.25) * 128) / lengths.Walk;
				walker.position.lerpVectors(t.start, t.end, min(1, travel / t.distance));
				walker.position.x = clamp(walker.position.x, -limit(), limit());
				$("hint").textContent = "Walking to target";
				if (travel >= t.distance) {
					cancel();
					choose("Idle");
				}
			} else yaw *= Math.exp(-dt * 9);
			const p = driver,
				dark = html.dataset.theme === "dark";
			key.intensity = dark ? 1.6 : 1.72;
			scene.environmentIntensity = dark ? 0.39 : 0.59;
			rim.intensity = dark ? 3.1 : 1.6;
			rim.color.set(dark ? 0xa8cfff : 0xffd5bd);
			walker.rotation.y = yaw + p.turn;
			walker.position.y = p.lift;
			shadow.position.set(walker.position.x, 0, walker.position.z);
			shadow.scale.setScalar(1 + p.lift * 0.004);
			shadow.material.opacity = 0.8 / (1 + p.lift * 0.036);
			body.position.set(p.sway, 197 - 93 * p.squash, 0);
			body.scale.set(1 + p.squash * 0.38, 1 - p.squash, 1);
			body.rotation.set(p.pitch + gy * 0.055, gx * 0.12, p.tilt);
			head.rotation.y = gx * 0.04;
			head.rotation.z = 0.052;
			crown.position.y = 124 + p.tip;
			for (const { eye, lid, arch, pupil, shut, sign } of eyes) {
				lid.scale.y = max(0.01, (1 - blink) * (1 + 0.12 * p.alert));
				lid.visible = blink < 0.92;
				shut.visible = blink >= 0.92;
				pupil.position.set(-sign * 2 + gx * 4, -gy * 4, 12);
				arch.position.y = 30 + p.alert * 6 - p.sleep * 4 + p.think * sign * 4;
				arch.rotation.z = sign * (0.06 + p.alert * 0.31 - p.sleep * 0.26);
			}
			const round = max(p.alert, p.sleep, p.think);
			smile.scale.set(1 + 0.11 * p.joy - 0.72 * round, max(0.01, 1 + 0.28 * p.joy - round), 1);
			smile.visible = round < 0.94;
			o.visible = round > 0.1;
			o.scale.set(10 * round, 12 * round * (1 - 0.78 * max(p.sleep, p.think)), 3);
			for (const { sign, shoulder, elbow, hand } of arms) {
				const left = sign < 0,
					raise = left ? p.left : p.right,
					chin = left ? 0 : p.think;
				shoulder.rotation.set(
					sign * p.swing - 0.32 - chin * 0.98,
					-sign * 0.12,
					sign * (raise * 0.81 - 0.04) - chin * 0.52,
				);
				elbow.rotation.set(-0.48 - chin * 1.34, 0, sign * (raise * 0.19 - 0.36) - chin * 0.8);
				hand.rotation.set(0.2, 0, sign * raise * 0.48 + (left ? -p.wrist : 0));
				shoulder.position.z = chin * 47;
				if (chin) {
					const aim = (joint, axis, target) =>
						joint.quaternion.slerp(
							new T.Quaternion().setFromUnitVectors(
								new T.Vector3(...axis).normalize(),
								new T.Vector3(...target).normalize(),
							),
							chin,
						);
					aim(shoulder, [25, -34, 5], [-17, -23, 31]);
					const goal = new T.Vector3(-32, 1, 17).applyQuaternion(shoulder.quaternion.clone().invert());
					aim(elbow, [0, -36, 5], goal.toArray());
					hand.quaternion.slerp(
						elbow.quaternion.clone().invert().multiply(shoulder.quaternion.clone().invert()),
						chin,
					);
				}
			}
			for (const { sign, hip, knee, ankle, boot } of legs) {
				const lift = sign < 0 ? p.heel : p.toe;
				hip.position.x = sign * 52 + p.sway * 0.6;
				hip.position.y = 118 - p.squash * 12;
				hip.rotation.x = (-sign * p.step) / 70 - p.tuck * 0.8;
				knee.rotation.x = lift / 70 + p.tuck * 0.76;
				ankle.rotation.x = -hip.rotation.x - knee.rotation.x + 0.009 * lift;
				boot.position.z =
					sign * p.step + 28 * sin(hip.rotation.x) + 26 * sin(hip.rotation.x + knee.rotation.x) + p.tuck * 22;
				boot.position.y =
					-64 -
					min(p.lift, 5) * min(1, abs(p.swing) * 2 + abs(p.step) / 12) +
					lift +
					p.tuck * 14 -
					28 * (1 - cos(hip.rotation.x)) -
					26 * (1 - cos(hip.rotation.x + knee.rotation.x)) +
					p.squash * 12;
			}
			overlay.visible = $("bones").checked;
			for (let i = 0; i < dots.length; i++) {
				const dot = dots[i];
				dot.visible = overlay.visible;
				if (dot.visible) {
					links[i >> 1][i % 2].getWorldPosition(dot.position);
					dot.position.toArray(coords, i * 3);
				}
			}
			lines.attributes.position.needsUpdate = true;
			renderer.render(scene, camera);
		}
		return { render, play, cancel, traveling: () => !!trip };
	}
	const skin = makeSkin();
	makeClay()
		.then((value) => {
			rig = value;
			$("notice").hidden = true;
		})
		.catch((err) => {
			console.warn("Clay studio unavailable", err);
			$("notice").textContent =
				"3D needs WebGL2 and access to esm.sh. Check your connection and reload. The WebP rig works offline.";
		});
	let last = performance.now();
	function frame(now) {
		const dt = min(0.15, (now - last) / 1000) * Number($("speed").value);
		last = now;
		requestAnimationFrame(frame);
		if ($("reduce").checked) return;
		age += dt;
		time += dt;
		if ((state === "Jump" || state === "Done") && age >= lengths[state]) choose(state === "Jump" ? prior : "Idle");
		const next = sample(state, age % lengths[state]),
			weight = fade ? ease(age / fade) : 1;
		for (const f in next) pose[f] = weight === 1 ? next[f] : from[f] + (next[f] - from[f]) * weight;
		const k = 1 - Math.exp(-dt * 9);
		gx += (($("look").checked ? tx : 0) - gx) * k;
		gy += (($("look").checked ? ty : 0) - gy) * k;
		const blink = max(pose.sleep, clamp(1 - abs((time % 4.3) - 3.32) / 0.095));
		rig?.render(dt, blink);
		skin(pose, blink);
	}
	requestAnimationFrame(frame);
}
