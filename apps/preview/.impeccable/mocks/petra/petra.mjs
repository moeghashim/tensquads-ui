// Petra mascot redesign comps: Current vs P1, P2 and P3.
// Run: node apps/preview/.impeccable/mocks/petra/petra.mjs
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";

const R = new URL("../../../../../", import.meta.url).pathname.replace(/\/$/, "");
const tokens = readFileSync(`${R}/packages/ui/src/tokens/tokens.css`, "utf8");
const sidebarCss = readFileSync(`${R}/packages/ui/src/styles/sidebar.css`, "utf8");
const cardCss = readFileSync(`${R}/packages/ui/src/styles/card.css`, "utf8");
const approvalCss = readFileSync(`${R}/packages/ui/src/styles/approval-card.css`, "utf8");
const badgeCss = readFileSync(`${R}/packages/ui/src/styles/badge.css`, "utf8");
const b64 = (f) => readFileSync(`${R}/packages/ui/src/fonts/ibm-plex-sans/${f}`).toString("base64");

// Import the shared mascot drawing source the same way mascot-hero.mjs does.
const SRC = `${R}/packages/ui/src/squadmates`;
const tmp = mkdtempSync(`${tmpdir()}/petra-`);
for (const f of ["mascots", "roster", "draw"]) {
	writeFileSync(`${tmp}/${f}.ts`, readFileSync(`${SRC}/${f}.ts`, "utf8").replaceAll('.js"', '.ts"'));
}
const { PALETTES, BUST, defs, shadow, DRAW } = await import(`${tmp}/mascots.ts`);
const { squadmateMarkup } = await import(`${tmp}/draw.ts`);
const { SQUADMATES } = await import(`${tmp}/roster.ts`);

const MASTER = PALETTES.master;
const BY_SLUG = Object.fromEntries(SQUADMATES.map((m) => [m.name.toLowerCase(), m]));

// ---- SVG helpers matching mascots.ts conventions ----
const path = (d, fill, extra = "") => `<path d="${d}" fill="${fill}"${extra ? ` ${extra}` : ""}/>`;
const oval = (x, y, rx, ry, fill, extra = "") =>
	`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}"${extra ? ` ${extra}` : ""}/>`;
const box = (x, y, w, h, r, fill) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;
const line = (d, stroke, w, opacity = 1) =>
	path(
		d,
		"none",
		`stroke="${stroke}" stroke-width="${w}"${opacity < 1 ? ` opacity="${opacity}"` : ""} stroke-linecap="round" stroke-linejoin="round"`,
	);
const group = (transform, content) => `<g transform="${transform}">${content}</g>`;
const arch = (x, y, w, h, fill) =>
	path(`M${x} ${y + h}v-${h - w / 2}a${w / 2} ${w / 2} 0 0 1 ${w} 0v${h - w / 2}Z`, fill);

// ---- Concept definitions (body, FACE position, BUST crop, optional prop & extra defs) ----
const PEBBLE_D =
	"M150 80C196 80 227 110 233 158C239 204 235 246 211 264C193 276 107 276 89 264C65 246 61 204 67 158C73 110 104 80 150 80Z";

function doorGlowDef(k) {
	return `<radialGradient id="${k}doorglow" cx="52%" cy="46%" r="65%"><stop offset="0" stop-color="#fff8d6"/><stop offset=".55" stop-color="#f5c25c"/><stop offset="1" stop-color="#c97442"/></radialGradient>`;
}

function pebbleBody(k, c, p) {
	const { light, deep } = c;
	const { clay } = p;
	const topknot =
		path("M138 84Q141 75 144 72H156Q159 75 162 84Z", clay) +
		oval(151, 64, 17, 16, deep) +
		oval(150, 63, 17, 16, clay) +
		oval(144, 58, 5.5, 4, light, 'opacity=".58"');
	// Petra's wavy sandstone bands, using only PALETTES.master. Kept above brows and below mouth.
	const bands = `<g clip-path="url(#${k}pebble)">${
		path("M58 98Q105 84 152 96T242 90V74H58Z", deep, 'opacity=".42"') +
		path("M58 106Q108 93 154 104T242 99V90Q195 96 152 96Q105 84 58 98Z", light, 'opacity=".54"') +
		path("M58 230Q108 217 154 229T242 223V244Q194 250 150 240Q104 230 58 243Z", deep, 'opacity=".46"') +
		path("M58 243Q104 230 150 240T242 244V253Q194 258 150 249Q104 240 58 252Z", light, 'opacity=".58"') +
		path("M58 252Q104 240 150 249T242 253V282H58Z", deep, 'opacity=".58"')
	}</g>`;
	return {
		extraDefs: `<clipPath id="${k}pebble"><path d="${PEBBLE_D}"/></clipPath>`,
		body:
			topknot +
			group("translate(4 2)", path(PEBBLE_D, deep)) +
			path(PEBBLE_D, clay) +
			bands +
			line("M84 140Q92 106 122 92", "white", 4, 0.28),
	};
}

const CONCEPTS = {
	current: {
		id: "current",
		label: "Current Petra",
		shortLabel: "Current",
		title: "Current Petra",
		note: "The Treasury facade frames the face inside a dark arch with side pillars. At 24 px, the pillars read like bars around a pink box.",
		face: [150, 174],
		bust: BUST.master,
	},
	p1: {
		id: "p1",
		label: "P1 · Dome head, belly door",
		shortLabel: "P1",
		title: "P1 — Head on the dome, door on the belly",
		note: "The Treasury tholos dome and finial become an open head with no pillars. The doorway moves to the belly, half open with warm light inside.",
		face: [150, 132],
		bust: [50, 22, 200],
		build(k, c, p) {
			const { light, deep } = c;
			const { clay, wood, gold } = p;
			const finial =
				path("M135 66Q139 58 142 54H158Q161 58 165 66Z", clay) +
				box(133, 61, 34, 9, 4.5, clay) +
				line("M139 64H161", light, 2.5, 0.72) +
				oval(151, 45, 18, 17, deep) +
				oval(150, 44, 18, 17, clay) +
				oval(143, 38, 6, 4.5, light, 'opacity=".58"');
			const dome =
				path("M73 196V141C73 90 106 64 151 64C196 64 230 90 230 141V196Z", deep) +
				path("M70 196V140C70 89 104 63 149 63C194 63 227 89 227 140V196Z", clay) +
				line("M86 120Q95 85 128 74", "white", 4, 0.28);
			const belly =
				path("M70 202H234V242Q234 274 202 276H102Q70 274 70 242Z", deep) +
				path("M66 202H230V242Q230 274 198 276H98Q66 274 66 242Z", clay) +
				box(62, 191, 176, 15, 7.5, clay) +
				line("M74 195H226", light, 3, 0.72) +
				line("M74 206H226", deep, 2.5, 0.35);
			const door =
				arch(125, 211, 50, 58, deep) +
				arch(129, 215, 42, 53, `url(#${k}doorglow)`) +
				path("M147 268L171 268L177 274H141Z", "#ffe69e", 'opacity=".48"') +
				path("M129 268V236A21 21 0 0 1 146 216L146 264Z", wood) +
				path("M146 216L150 218V265L146 264Z", "#774231") +
				line("M134 236V261", "#ffe0a6", 2, 0.55) +
				oval(143, 245, 2.6, 2.6, gold) +
				box(118, 267, 64, 9, 4.5, clay) +
				line("M124 269H176", light, 2, 0.65);
			return {
				extraDefs: doorGlowDef(k),
				body: finial + dome + belly + door,
				prop: "",
			};
		},
	},
	p2: {
		id: "p2",
		label: "P2 · Striped sandstone pebble",
		shortLabel: "P2",
		title: "P2 — Striped sandstone pebble",
		note: "A soft sandstone pebble with wavy rose bands and a round finial topknot. The face sits on a wide, smooth clay front.",
		face: [150, 162],
		bust: [50, 44, 200],
		build(k, c, p) {
			const { extraDefs, body } = pebbleBody(k, c, p);
			return { extraDefs, body, prop: "" };
		},
	},
	p3: {
		id: "p3",
		label: "P3 · Sandstone body, doorway prop",
		shortLabel: "P3",
		title: "P3 — Sandstone body, doorway prop",
		note: "The striped sandstone body paired with a small carved arch doorway in the right hand. The raised left hand still waves the squad in.",
		face: [150, 162],
		bust: [50, 44, 200],
		build(k, c, p) {
			const { extraDefs, body } = pebbleBody(k, c, p);
			const { light, deep } = c;
			const { clay } = p;
			const doorwayProp = group(
				"rotate(10 238 220)",
				arch(215, 186, 56, 72, deep) +
					arch(210, 184, 56, 72, clay) +
					path("M213 205L238 186L263 205Q263 209 259 209H217Q213 209 213 205Z", clay) +
					line("M219 204L238 190L257 204", light, 2.5, 0.72) +
					oval(238, 181, 7, 6.5, clay) +
					arch(223, 212, 30, 42, deep) +
					arch(226, 215, 24, 38, `url(#${k}doorglow)`) +
					box(207, 250, 62, 9, 4, clay) +
					line("M213 252H263", light, 2, 0.62),
			);
			return {
				extraDefs: extraDefs + doorGlowDef(k),
				body,
				prop: doorwayProp,
			};
		},
	},
};

// ---- Render any concept by reusing DRAW.master's shared boots, arms, face & badge ----
let uid = 0;

function extractMasterParts(k, state) {
	const full = DRAW.master(k, MASTER, state);
	// Split around the torso body so we keep exact boots, arms, hands and face from mascots.ts.
	const rightArmMarker = '<g transform="translate(207 186)"><g class="sm-arm-r">';
	const leftHandMarker = '<g transform="translate(108 192)"><g class="sm-arm-l sm-raised">';
	const faceMarker = '<g transform="translate(150 162)"><g class="sm-face">';

	const firstArmR = full.indexOf(rightArmMarker);
	const bodyStart = full.indexOf("</g></g></g>", firstArmR) + "</g></g></g>".length;
	const secondArmL = full.indexOf(leftHandMarker, bodyStart);
	const faceStart = full.indexOf(faceMarker, secondArmL);
	const secondArmR = full.indexOf(rightArmMarker, faceStart);

	const beforeBody = full.slice(0, bodyStart);
	const leftHandPart = full.slice(secondArmL, faceStart);
	const facePart = full.slice(faceStart, secondArmR);
	const rightHandPart = full.slice(secondArmR);

	// Extract state badge from draw.ts so badges match production 1:1.
	const badgeMatch = squadmateMarkup("master", state, 64).match(/<g class="sm-badge">[\s\S]*?<\/g>/);
	const badgeMarkup = badgeMatch ? badgeMatch[0] : "";

	return { beforeBody, leftHandPart, facePart, rightHandPart, badgeMarkup };
}

function renderConcept(conceptId, state, size, { full = size >= 64, showBadge = true } = {}) {
	const concept = CONCEPTS[conceptId];
	const k = `pt-${conceptId}-${++uid}-`;

	if (conceptId === "current") {
		const raw = squadmateMarkup("master", state, full ? Math.max(size, 64) : Math.min(size, 48))
			.replaceAll("sm-petra-", k)
			.replace(/width="\d+" height="\d+"/, `width="${size}" height="${size}"`);
		return showBadge ? raw : raw.replace(/<g class="sm-badge">[\s\S]*?<\/g>\n?/, "");
	}

	const p = {
		clay: `url(#${k}clay)`,
		arm: `url(#${k}arm)`,
		leather: `url(#${k}boot)`,
		wood: `url(#${k}wood)`,
		gold: `url(#${k}gold)`,
		recess: `url(#${k}recess)`,
		red: `url(#${k}red)`,
	};
	const { extraDefs = "", body, prop = "" } = concept.build(k, MASTER, p);
	const { beforeBody, leftHandPart, facePart, rightHandPart, badgeMarkup } = extractMasterParts(k, state);

	const [fx, fy] = concept.face;
	const movedFace = facePart
		.replaceAll("translate(150 162)", `translate(${fx} ${fy})`)
		.replaceAll("translate(-150 -162)", `translate(${-fx} ${-fy})`);

	// Insert optional prop right before the right hand inside the second sm-arm-r group.
	const handInsertMarker = '<g transform="translate(-207 -186)">';
	const rightHandWithProp = prop
		? rightHandPart.replace(handInsertMarker, `${handInsertMarker}${prop}`)
		: rightHandPart;

	const innerDefs = defs(k, MASTER).replace("</defs>", `${extraDefs}</defs>`);
	const drawing = `${beforeBody}${body}${leftHandPart}${movedFace}${rightHandWithProp}`;
	const [bx, by, side] = full ? [-35, 0, 370] : concept.bust;
	const scale = Number((64 / side).toFixed(5));

	return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="${size}" height="${size}" role="img" aria-label="${concept.label}, ${state}">
${innerDefs}<g transform="scale(${scale}) translate(${-bx} ${-by})">${full ? shadow(k) : ""}${drawing}</g>
${showBadge && badgeMarkup ? badgeMarkup : ""}
</svg>`;
}

function renderMate(slug, state, size) {
	const mate = BY_SLUG[slug];
	const k = `sm-${slug}-${++uid}-`;
	return squadmateMarkup(mate.id, state, size)
		.replaceAll(`sm-${slug}-`, k)
		.replace(/<g class="sm-badge">[\s\S]*?<\/g>\n?/, "");
}

// ---- Section 1: Current and concepts (full size ~300 px tall) ----
const sec1 = ["current", "p1", "p2", "p3"]
	.map((id) => {
		const c = CONCEPTS[id];
		const tag = id === "current" ? '<span class="pill pill--muted">Current</span>' : `<span class="pill">${c.shortLabel}</span>`;
		return `<article class="concept-card${id === "current" ? " concept-card--current" : ""}">
			<div class="concept-head">${tag}<h3>${c.title}</h3></div>
			<div class="concept-stage">${renderConcept(id, "idle", 296, { full: true, showBadge: false })}</div>
			<p class="concept-note">${c.note}</p>
		</article>`;
	})
	.join("");

// ---- Section 2: Faces (idle, running, done, escalated) ----
const STATES = [
	{ id: "idle", label: "Idle" },
	{ id: "running", label: "Running" },
	{ id: "done", label: "Done" },
	{ id: "escalated", label: "Escalated" },
];

const sec2 = ["p1", "p2", "p3"]
	.map((id) => {
		const c = CONCEPTS[id];
		const cells = STATES.map(
			(st) => `<div class="state-cell">
				<div class="state-art">
					${renderConcept(id, st.id, 136, { full: true, showBadge: true })}
				</div>
				<div class="state-meta">
					<span class="state-label">${st.label}</span>
					<span class="state-bust">${renderConcept(id, st.id, 40, { full: false, showBadge: true })}</span>
				</div>
			</div>`,
		).join("");
		return `<div class="state-row">
			<div class="row-title"><span class="pill">${c.shortLabel}</span><strong>${c.title}</strong></div>
			<div class="state-grid">${cells}</div>
		</div>`;
	})
	.join("");

// ---- Section 3: Small sizes (48, 32, 24 px on light and dark) ----
const SIZES = [48, 32, 24];

function smallBoard(theme) {
	const rows = ["current", "p1", "p2", "p3"]
		.map((id) => {
			const c = CONCEPTS[id];
			const icons = SIZES.map(
				(sz) => `<div class="sz-item">
					<div class="sz-frame" style="--sz:${sz}px">${renderConcept(id, "idle", sz, { full: false, showBadge: false })}</div>
					<span class="sz-cap">${sz} px</span>
				</div>`,
			).join("");
			return `<div class="sz-row">
				<div class="sz-name"><strong>${c.shortLabel}</strong><span>${id === "current" ? "Current" : c.title.replace(/^P\d — /, "")}</span></div>
				<div class="sz-strip">${icons}</div>
			</div>`;
		})
		.join("");
	return `<div class="surface-box" data-theme="${theme}">
		<div class="surface-head"><span>${theme === "light" ? "Light surface" : "Dark surface"}</span><code>${theme === "light" ? "data-theme=\"light\"" : "data-theme=\"dark\""}</code></div>
		<div class="sz-list">${rows}</div>
	</div>`;
}

// ---- Section 4: In context (Sidebar squad list + ApprovalCard meta row, light only) ----
const SQUAD_OTHERS = [
	{ slug: "pisa", name: "Pisa", role: "Orders", state: "running", status: "online" },
	{ slug: "kyoto", name: "Kyoto", role: "Support", state: "idle", status: "online" },
	{ slug: "rio", name: "Rio", role: "Marketing", state: "idle", status: "online" },
	{ slug: "zurich", name: "Zurich", role: "Finance", state: "waiting", status: "idle" },
	{ slug: "giza", name: "Giza", role: "Inventory", state: "idle", status: "online" },
];

const sec4 = ["p1", "p2", "p3"]
	.map((id) => {
		const c = CONCEPTS[id];
		const others = SQUAD_OTHERS.map(
			(m) => `<div class="ts-sidebar-agent">
				${renderMate(m.slug, m.state, 28)}
				<span class="ts-sidebar-agent-copy">
					<strong>${m.name}</strong>
					<span>${m.role}</span>
				</span>
				<span class="ts-sidebar-status ts-sidebar-status--${m.status}" aria-hidden="true"></span>
			</div>`,
		).join("");

		return `<div class="ctx-col">
			<div class="ctx-col-head"><span class="pill">${c.shortLabel}</span><strong>${c.title.replace(/^P\d — /, "")}</strong></div>
			<div class="ctx-stack">
				<div class="ctx-sidebar-frame">
					<nav class="ts-sidebar" aria-label="Squad list (${c.shortLabel})">
						<section class="ts-sidebar-section">
							<h2 style="margin-top:0">Squad</h2>
							<div>
								<div class="ts-sidebar-agent ts-sidebar-agent--featured">
									${renderConcept(id, "idle", 40, { full: false, showBadge: false })}
									<span class="ts-sidebar-agent-copy">
										<strong>Petra</strong>
										<span>Master · 5 online</span>
									</span>
								</div>
								${others}
							</div>
						</section>
					</nav>
				</div>
				<div class="ctx-approval-frame">
					<article class="ts-card ts-approval-card" data-variant="inset">
						<header class="ts-card__header">
							<div class="ts-card__heading">
								<div class="ts-card__title-row">
									<h4 class="ts-card__title">Issue refund to customer</h4>
								</div>
							</div>
							<div class="ts-approval-card__head-end">
								<span data-slot="badge" class="ts-badge ts-badge--warning">Medium risk</span>
							</div>
						</header>
						<div class="ts-card__body">
							<div class="ts-approval-card__meta">
								<span class="ts-approval-card__agent">
									${renderConcept(id, "waiting", 20, { full: false, showBadge: false })}
									Petra
								</span>
								<span class="ts-approval-card__task">Task: <bdi dir="ltr">TSK-4821</bdi></span>
							</div>
							<p class="ts-approval-card__content">Refund SAR 240.00 for damaged mug in order #10492 and notify the buyer.</p>
						</div>
					</article>
				</div>
			</div>
		</div>`;
	})
	.join("");

// ---- Section 5: Family lineup (Petra concept + Pisa, Kyoto, Rio, Giza, Machu at same height) ----
const FAMILY_MATES = [
	{ slug: "pisa", name: "Pisa", role: "Orders" },
	{ slug: "kyoto", name: "Kyoto", role: "Support" },
	{ slug: "rio", name: "Rio", role: "Marketing" },
	{ slug: "giza", name: "Giza", role: "Inventory" },
	{ slug: "machu", name: "Machu", role: "Market" },
];

const sec5 = ["p1", "p2", "p3"]
	.map((id) => {
		const c = CONCEPTS[id];
		const mates = FAMILY_MATES.map(
			(m) => `<figure class="fam-item">
				${renderMate(m.slug, "idle", 172)}
				<figcaption><strong>${m.name}</strong><span>${m.role}</span></figcaption>
			</figure>`,
		).join("");
		return `<div class="fam-row">
			<div class="row-title"><span class="pill">${c.shortLabel}</span><strong>${c.title}</strong></div>
			<div class="fam-lineup">
				<figure class="fam-item fam-item--petra">
					${renderConcept(id, "idle", 172, { full: true, showBadge: false })}
					<figcaption><strong>Petra (${c.shortLabel})</strong><span>Master</span></figcaption>
				</figure>
				${mates}
			</div>
		</div>`;
	})
	.join("");

// ---- Assemble full HTML ----
const css = `
@font-face{font-family:"IBM Plex Sans";src:url(data:font/woff2;base64,${b64("IBMPlexSans-Regular.woff2")}) format("woff2");font-weight:400}
@font-face{font-family:"IBM Plex Sans";src:url(data:font/woff2;base64,${b64("IBMPlexSans-Medium.woff2")}) format("woff2");font-weight:500}
@font-face{font-family:"IBM Plex Sans";src:url(data:font/woff2;base64,${b64("IBMPlexSans-SemiBold.woff2")}) format("woff2");font-weight:600}
${tokens}
${sidebarCss}
${cardCss}
${approvalCss}
${badgeCss}
*{box-sizing:border-box}
html,body{margin:0;padding:0}
body{
	background:var(--ts-canvas);
	color:var(--ts-text);
	font-family:"IBM Plex Sans",system-ui,sans-serif;
	-webkit-font-smoothing:antialiased;
}
.page{
	width:1440px;
	margin-inline:auto;
	padding:40px 48px 72px;
	display:grid;
	gap:48px;
}
.page-head{
	display:flex;
	align-items:flex-end;
	justify-content:space-between;
	gap:32px;
	padding-block-end:24px;
	border-block-end:1px solid var(--ts-border-subtle);
}
.eyebrow{
	font-size:12px;
	font-weight:600;
	letter-spacing:.06em;
	text-transform:uppercase;
	color:var(--ts-text-secondary);
	margin-block-end:8px;
}
.page-head h1{
	margin:0;
	font-size:32px;
	line-height:1.15;
	letter-spacing:-.02em;
	color:var(--ts-text-emphasis);
	font-weight:600;
}
.page-head p{
	margin:8px 0 0;
	max-width:74ch;
	font-size:14px;
	line-height:1.55;
	color:var(--ts-text-secondary);
}
.palette-bar{
	display:flex;
	align-items:center;
	gap:8px;
	padding:8px 12px;
	border-radius:var(--ts-radius-full);
	background:var(--ts-surface);
	border:1px solid var(--ts-border-subtle);
	font-size:12px;
	color:var(--ts-text-secondary);
	white-space:nowrap;
}
.swatch{
	inline-size:14px;
	block-size:14px;
	border-radius:50%;
	border:1px solid rgba(0,0,0,.08);
	display:inline-block;
}
.sec{
	display:grid;
	gap:20px;
}
.sec-head{
	display:flex;
	align-items:baseline;
	justify-content:space-between;
	gap:16px;
}
.sec-head h2{
	margin:0;
	font-size:20px;
	line-height:1.25;
	letter-spacing:-.015em;
	color:var(--ts-text-emphasis);
	font-weight:600;
}
.sec-head p{
	margin:0;
	font-size:13px;
	color:var(--ts-text-secondary);
}
.pill{
	display:inline-flex;
	align-items:center;
	padding:2px 9px;
	border-radius:var(--ts-radius-full);
	background:#FBD8D0;
	color:#7A342D;
	font-size:12px;
	font-weight:600;
	line-height:1.4;
}
.pill--muted{
	background:var(--ts-surface-tertiary);
	color:var(--ts-text-secondary);
}

/* Section 1: Concepts */
.concepts-grid{
	display:grid;
	grid-template-columns:repeat(4,1fr);
	gap:20px;
}
.concept-card{
	background:var(--ts-surface);
	border:1px solid var(--ts-border-subtle);
	border-radius:var(--ts-radius-2xl);
	padding:20px;
	display:grid;
	grid-template-rows:auto 1fr auto;
	gap:12px;
	box-shadow:var(--ts-shadow-100);
}
.concept-card--current{
	background:var(--ts-surface-secondary);
	box-shadow:none;
}
.concept-head{
	display:grid;
	gap:8px;
	justify-items:start;
}
.concept-head h3{
	margin:0;
	font-size:15px;
	line-height:1.3;
	color:var(--ts-text-emphasis);
	font-weight:600;
}
.concept-stage{
	display:grid;
	place-items:center;
	padding-block:8px;
	min-block-size:312px;
}
.concept-note{
	margin:0;
	font-size:13px;
	line-height:1.5;
	color:var(--ts-text-secondary);
}

/* Section 2: Faces */
.states-wrap{
	display:grid;
	gap:16px;
}
.state-row{
	background:var(--ts-surface);
	border:1px solid var(--ts-border-subtle);
	border-radius:var(--ts-radius-2xl);
	padding:20px 24px;
	display:grid;
	gap:16px;
}
.row-title{
	display:flex;
	align-items:center;
	gap:10px;
	font-size:14px;
	color:var(--ts-text-emphasis);
}
.state-grid{
	display:grid;
	grid-template-columns:repeat(4,1fr);
	gap:16px;
}
.state-cell{
	background:var(--ts-surface-secondary);
	border-radius:var(--ts-radius-xl);
	padding:14px 16px;
	display:grid;
	gap:10px;
	justify-items:center;
}
.state-art{
	display:grid;
	place-items:center;
}
.state-meta{
	inline-size:100%;
	display:flex;
	align-items:center;
	justify-content:space-between;
	padding-block-start:8px;
	border-block-start:1px solid var(--ts-border-subtle);
}
.state-label{
	font-size:13px;
	font-weight:500;
	color:var(--ts-text-emphasis);
}
.state-bust{
	display:inline-flex;
	align-items:center;
	padding:2px;
	border-radius:var(--ts-radius-md);
	background:var(--ts-surface);
	border:1px solid var(--ts-border-subtle);
}

/* Section 3: Small sizes */
.small-grid{
	display:grid;
	grid-template-columns:1fr 1fr;
	gap:20px;
}
.surface-box{
	background:var(--ts-surface);
	color:var(--ts-text);
	border:1px solid var(--ts-border-subtle);
	border-radius:var(--ts-radius-2xl);
	padding:20px 24px;
	display:grid;
	gap:16px;
}
.surface-head{
	display:flex;
	align-items:center;
	justify-content:space-between;
	font-size:13px;
	font-weight:600;
	color:var(--ts-text-emphasis);
	padding-block-end:12px;
	border-block-end:1px solid var(--ts-border-subtle);
}
.surface-head code{
	font-family:ui-monospace,SFMono-Regular,Menlo,monospace;
	font-size:11px;
	font-weight:400;
	color:var(--ts-text-secondary);
}
.sz-list{
	display:grid;
	gap:12px;
}
.sz-row{
	display:flex;
	align-items:center;
	justify-content:space-between;
	gap:16px;
	padding:12px 14px;
	border-radius:var(--ts-radius-xl);
	background:var(--ts-surface-secondary);
}
.sz-name{
	display:grid;
	gap:2px;
}
.sz-name strong{
	font-size:14px;
	color:var(--ts-text-emphasis);
}
.sz-name span{
	font-size:12px;
	color:var(--ts-text-secondary);
}
.sz-strip{
	display:flex;
	align-items:flex-end;
	gap:24px;
}
.sz-item{
	display:grid;
	justify-items:center;
	gap:6px;
}
.sz-frame{
	inline-size:var(--sz);
	block-size:var(--sz);
	display:grid;
	place-items:center;
}
.sz-cap{
	font-size:11px;
	font-variant-numeric:tabular-nums;
	color:var(--ts-text-secondary);
}

/* Section 4: In context */
.ctx-grid{
	display:grid;
	grid-template-columns:repeat(3,1fr);
	gap:20px;
}
.ctx-col{
	background:var(--ts-surface);
	border:1px solid var(--ts-border-subtle);
	border-radius:var(--ts-radius-2xl);
	padding:20px;
	display:grid;
	gap:16px;
	align-content:start;
}
.ctx-col-head{
	display:flex;
	align-items:center;
	gap:10px;
	font-size:14px;
	color:var(--ts-text-emphasis);
}
.ctx-stack{
	display:grid;
	gap:16px;
}
.ctx-sidebar-frame{
	border:1px solid var(--ts-border-subtle);
	border-radius:var(--ts-radius-xl);
	overflow:hidden;
	background:var(--ts-canvas);
}
.ctx-sidebar-frame .ts-sidebar{
	inline-size:100%;
	padding:16px;
	gap:12px;
}
.ctx-sidebar-frame .ts-sidebar-agent svg{
	flex:none;
	display:block;
}
.ctx-approval-frame .ts-approval-card__agent svg{
	flex:none;
	display:block;
}

/* Section 5: Family */
.fam-wrap{
	display:grid;
	gap:16px;
}
.fam-row{
	background:var(--ts-surface);
	border:1px solid var(--ts-border-subtle);
	border-radius:var(--ts-radius-2xl);
	padding:20px 24px;
	display:grid;
	gap:16px;
}
.fam-lineup{
	display:grid;
	grid-template-columns:repeat(6,1fr);
	gap:12px;
	align-items:end;
	background:var(--ts-surface-secondary);
	border-radius:var(--ts-radius-xl);
	padding:18px 16px 14px;
}
.fam-item{
	margin:0;
	display:grid;
	justify-items:center;
	gap:8px;
}
.fam-item--petra{
	background:var(--ts-surface);
	border-radius:var(--ts-radius-lg);
	padding:8px 4px 10px;
	border:1px solid var(--ts-border-subtle);
}
.fam-item figcaption{
	display:grid;
	justify-items:center;
	gap:1px;
	font-size:12px;
}
.fam-item figcaption strong{
	color:var(--ts-text-emphasis);
	font-weight:600;
}
.fam-item figcaption span{
	color:var(--ts-text-secondary);
}
`;

const html = `<!doctype html>
<html lang="en" data-theme="light">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Petra mascot redesign — design comps</title>
<style>${css}</style>
</head>
<body>
<main class="page">
	<header class="page-head">
		<div>
			<div class="eyebrow">Squadmates · Mascot exploration</div>
			<h1>Petra mascot options</h1>
			<p>Three concepts to replace Petra’s arched doorway facade. Every option keeps the Rose sandstone palette, clay toy style, shared face, raised waving arm, boots, shadow and 300 × 370 box. Nothing frames the face.</p>
		</div>
		<div class="palette-bar" aria-label="Rose sandstone palette">
			<span>Rose sandstone</span>
			<span class="swatch" style="background:${MASTER.light}" title="${MASTER.light}"></span>
			<span class="swatch" style="background:${MASTER.base}" title="${MASTER.base}"></span>
			<span class="swatch" style="background:${MASTER.limb}" title="${MASTER.limb}"></span>
			<span class="swatch" style="background:${MASTER.deep}" title="${MASTER.deep}"></span>
		</div>
	</header>

	<section class="sec" id="sec-concepts" aria-labelledby="h-concepts">
		<div class="sec-head">
			<h2 id="h-concepts">1. Current and concepts</h2>
			<p>Full-size drawings (296 px) comparing current Petra with P1, P2 and P3.</p>
		</div>
		<div class="concepts-grid">${sec1}</div>
	</section>

	<section class="sec" id="sec-faces" aria-labelledby="h-faces">
		<div class="sec-head">
			<h2 id="h-faces">2. Faces and states</h2>
			<p>Idle, running, done and escalated states using the shared expression and badge drawing from draw.ts.</p>
		</div>
		<div class="states-wrap">${sec2}</div>
	</section>

	<section class="sec" id="sec-small" aria-labelledby="h-small">
		<div class="sec-head">
			<h2 id="h-small">3. Small sizes</h2>
			<p>Avatar bust crops at 48, 32 and 24 px on light and dark surfaces.</p>
		</div>
		<div class="small-grid">
			${smallBoard("light")}
			${smallBoard("dark")}
		</div>
	</section>

	<section class="sec" id="sec-context" aria-labelledby="h-context">
		<div class="sec-head">
			<h2 id="h-context">4. In context</h2>
			<p>Dashboard Sidebar squad list (40 px featured, 28 px list) and ApprovalCard meta row (20 px avatar).</p>
		</div>
		<div class="ctx-grid">${sec4}</div>
	</section>

	<section class="sec" id="sec-family" aria-labelledby="h-family">
		<div class="sec-head">
			<h2 id="h-family">5. Family</h2>
			<p>Each concept next to Pisa, Kyoto, Rio, Giza and Machu at the same height (172 px).</p>
		</div>
		<div class="fam-wrap">${sec5}</div>
	</section>
</main>
</body>
</html>`;

writeFileSync(new URL("petra-options.html", import.meta.url), html);
console.log("Wrote apps/preview/.impeccable/mocks/petra/petra-options.html");
