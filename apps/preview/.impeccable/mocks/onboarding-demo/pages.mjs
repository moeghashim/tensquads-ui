// Page builders for all 22 onboarding demo static HTML comps.

import {
	BURGER_MENU,
	CAFE_MENU,
	CANTINA_MENU,
	COMMON,
	COMPETITORS,
	INTERVIEW,
	RESEARCH_COPY,
	SQUAD_PANEL,
	STAGES,
	WEBSITE_DATA,
} from "./data.mjs";
import {
	BRAND_MARK_DARK,
	BRAND_MARK_LIGHT,
	esc,
	fmt,
	htmlDoc,
	icon,
	portrait,
	SQUADMATE_META,
} from "./kit.mjs";
import { ONBOARDING_CSS } from "./styles.mjs";

const STAGE_LINKS = {
	en: {
		idea: "interview-en-light.html",
		market: "research-en-light.html",
		website: "website-done-en-light.html",
		menu: "menu-burgers-en-light.html",
		launch: "menu-burgers-checkout-en-light.html",
	},
	ar: {
		idea: "interview-ar-light.html",
		market: "research-ar-light.html",
		website: "website-ar-light.html",
		menu: "menu-burgers-ar-light.html",
		launch: "menu-burgers-checkout-en-light.html",
	},
};

function renderSquadPanelContent(locale) {
	const c = COMMON[locale];
	const sp = SQUAD_PANEL[locale];
	const runningHtml = sp.runningTasks
		.map(
			(t) => `
		<div class="ob-squad-row">
			${portrait(t.agent, { size: 32, state: t.state, locale })}
			<div class="ob-squad-row__body">
				<div class="ob-squad-row__title">${esc(t.title)}</div>
				<div class="ob-squad-row__meta">${esc(t.detail)}</div>
			</div>
			<span class="ob-badge ob-badge--${t.state === "running" ? "info" : "discovery"}">${esc(locale === "ar" ? (t.state === "running" ? "قيد العمل" : "تخطيط") : t.state === "running" ? "Running" : "Planning")}</span>
		</div>`,
		)
		.join("");

	const schedHtml = sp.scheduledTasks
		.map(
			(t) => `
		<div class="ob-squad-row">
			<span class="ob-squad-icon-tile">${icon("clock", { size: 15 })}</span>
			<div class="ob-squad-row__body">
				<div class="ob-squad-row__title">${esc(t.title)}</div>
				<div class="ob-squad-row__meta">${esc(t.nextRun)}</div>
			</div>
			<button type="button" class="ob-switch" role="switch" aria-checked="${t.enabled}" aria-label="${esc(t.title)}" data-toggle-switch>
				<span class="ob-switch__thumb"></span>
			</button>
		</div>`,
		)
		.join("");

	return `
	<div class="ob-squad-section">
		<div class="ob-squad-section__head">
			<h3 class="ob-squad-section__title">${esc(c.running)} · ${fmt.num(sp.runningTasks.length, locale)}</h3>
			<button type="button" class="ob-btn ob-btn--outline" style="min-block-size:28px;padding-block:2px;padding-inline:var(--ts-space-3);font-size:var(--ts-text-xs-font-size)">${icon("plus", { size: 12 })} ${esc(c.assignGoal)}</button>
		</div>
		<div class="ob-squad-list">${runningHtml}</div>
	</div>
	<div class="ob-squad-section">
		<div class="ob-squad-section__head">
			<h3 class="ob-squad-section__title">${esc(c.scheduled)} · ${fmt.num(sp.scheduledTasks.length, locale)}</h3>
		</div>
		<div class="ob-squad-list">${schedHtml}</div>
	</div>`;
}

function renderTopbar({ locale = "en", theme = "light", squadOpen = false, showAgent = true } = {}) {
	const c = COMMON[locale];
	const petraName = SQUADMATE_META.petra[locale];
	const brandMark = theme === "dark" ? BRAND_MARK_DARK : BRAND_MARK_LIGHT;
	const center = showAgent
		? `
		<div class="ob-agent-trigger-wrap">
			<button type="button" class="ob-agent-pill" aria-expanded="${squadOpen}" aria-controls="ob-squad-popover" data-squad-trigger>
				${portrait("petra", { size: 28, state: "running", locale })}
				<span>${esc(petraName)}</span>
				<span class="ob-agent-pill__chev">${icon("chevron", { size: 13 })}</span>
			</button>
			<div id="ob-squad-popover" class="ob-squad-panel" ${squadOpen ? "" : "hidden"}>
				${renderSquadPanelContent(locale)}
			</div>
		</div>`
		: `<div></div>`;

	return `
	<header class="ob-topbar">
		<div class="ob-topbar__start">
			<a class="ob-brand-link" href="index.html">
				${brandMark}
				<span class="ob-brand-text">${esc(c.brand)}</span>
			</a>
		</div>
		${center}
		<div class="ob-topbar__end">
			<span class="ob-badge">${esc(c.demoData)}</span>
		</div>
	</header>`;
}

function renderProgressTrack({ locale = "en", activeIndex = 0, live = false } = {}) {
	const stage = STAGES[activeIndex];
	const links = STAGE_LINKS[locale];
	const stepsHtml = STAGES.map((s, idx) => {
		const isDone = idx < activeIndex;
		const isActive = idx === activeIndex;
		const cls = isDone
			? "ob-track-step--done"
			: isActive
				? "ob-track-step--active"
				: "ob-track-step--upcoming";
		const pState = isDone ? "done" : isActive ? (live ? "running" : "planning") : null;
		return `
		<a class="ob-track-step ${cls}" href="${links[s.id]}" ${isActive ? 'aria-current="step"' : ""}>
			${portrait(s.agent, {
				size: 36,
				crop: false,
				state: pState,
				animated: isActive,
				locale,
				cls: "ob-portrait--full",
			})}
			<span class="ob-track-step__rail"><span class="ob-track-step__fill"></span></span>
			<span class="ob-track-step__label">${esc(s[locale].label)}</span>
		</a>`;
	}).join("");

	const mateName = SQUADMATE_META[stage.agent][locale];
	const mateRole = locale === "ar" ? SQUADMATE_META[stage.agent].roleAr : SQUADMATE_META[stage.agent].roleEn;

	return `
	<section class="ob-track-card" aria-label="${esc(stage[locale].title)}">
		<div class="ob-track-head">
			<h2 class="ob-track-stage-title">${esc(stage[locale].title)}</h2>
			<span class="ob-badge ob-badge--${live ? "info" : "discovery"}">${esc(mateName)} · ${esc(mateRole)}</span>
		</div>
		<div class="ob-track-steps">${stepsHtml}</div>
	</section>`;
}

const SHARED_SCRIPT = `
document.querySelectorAll('[data-squad-trigger]').forEach(btn => {
	btn.addEventListener('click', () => {
		const panel = document.getElementById(btn.getAttribute('aria-controls'));
		if (!panel) return;
		const open = btn.getAttribute('aria-expanded') === 'true';
		btn.setAttribute('aria-expanded', String(!open));
		panel.hidden = open;
	});
});
document.querySelectorAll('[data-toggle-switch]').forEach(sw => {
	sw.addEventListener('click', () => {
		const checked = sw.getAttribute('aria-checked') === 'true';
		sw.setAttribute('aria-checked', String(!checked));
	});
});
`;

// ============================================================================
// 1. Interview & Squad Panel Pages
// ============================================================================

export function buildInterviewPage({
	locale = "en",
	theme = "light",
	fallback = false,
	squadOpen = false,
} = {}) {
	const c = COMMON[locale];
	const iv = INTERVIEW[locale];

	const transcriptHtml = fallback
		? `
		<div class="ob-turn">
			${portrait("petra", { size: 32, locale })}
			<div class="ob-bubble-agent">
				<p>${esc(iv.greeting)}</p>
				<p>${esc(iv.q1)}</p>
			</div>
		</div>
		<div class="ob-turn ob-turn--user">
			<div class="ob-bubble-user">${esc(iv.fallbackUser)}</div>
		</div>
		<div class="ob-turn">
			${portrait("petra", { size: 32, state: "waiting", locale })}
			<div class="ob-bubble-agent">
				<p>${esc(iv.fallbackReply)}</p>
				<div class="ob-fallback-grid">
					${iv.fallbackChips
						.map(
							(ch) => `
					<a class="ob-fallback-card" href="${ch.href}">
						<strong>${esc(ch.label)}</strong>
						<span>${esc(ch.sub)}</span>
					</a>`,
						)
						.join("")}
				</div>
			</div>
		</div>`
		: `
		<div class="ob-turn">
			${portrait("petra", { size: 32, locale })}
			<div class="ob-bubble-agent">
				<p>${esc(iv.greeting)}</p>
				<p>${esc(iv.q1)}</p>
				<div class="ob-chips-row">
					${iv.q1Chips
						.map(
							(ch, i) =>
								`<button type="button" class="ob-chip-btn${i === 0 ? " ob-chip-btn--selected" : ""}" data-chip-reply="${esc(ch)}">${esc(ch)}</button>`,
						)
						.join("")}
				</div>
			</div>
		</div>
		<div class="ob-turn ob-turn--user">
			<div class="ob-bubble-user">${esc(iv.userA1)}</div>
		</div>
		<div class="ob-turn">
			${portrait("petra", { size: 32, locale })}
			<div class="ob-bubble-agent">
				<p>${esc(iv.q2)}</p>
				<div class="ob-chips-row">
					${iv.q2Chips
						.map(
							(ch, i) =>
								`<button type="button" class="ob-chip-btn${i === 0 ? " ob-chip-btn--selected" : ""}" data-chip-reply="${esc(ch)}">${esc(ch)}</button>`,
						)
						.join("")}
				</div>
			</div>
		</div>
		<div class="ob-turn ob-turn--user">
			<div class="ob-bubble-user">${esc(iv.userA2)}</div>
		</div>
		<div class="ob-turn">
			${portrait("petra", { size: 32, locale })}
			<div class="ob-bubble-agent">
				<p>${esc(iv.q3)}</p>
				<div class="ob-chips-row">
					${iv.q3Chips
						.map(
							(ch, i) =>
								`<button type="button" class="ob-chip-btn${i === 1 ? " ob-chip-btn--selected" : ""}" data-chip-reply="${esc(ch)}">${esc(ch)}</button>`,
						)
						.join("")}
				</div>
			</div>
		</div>
		<div class="ob-turn ob-turn--user">
			<div class="ob-bubble-user">${esc(iv.userA3)}</div>
		</div>
		<div class="ob-turn">
			${portrait("petra", { size: 32, state: "running", locale })}
			<div class="ob-bubble-agent">
				<p>${esc(iv.handoff)}</p>
				<div class="ob-chips-row">
					<a class="ob-btn ob-btn--solid" href="${locale === "ar" ? "research-ar-light.html" : "research-live-en-light.html"}">${esc(c.startResearch)} ${icon("back", { size: 13, mirror: true, cls: "ob-ic--fwd" })}</a>
				</div>
			</div>
		</div>
		<div class="ob-working-row">
			<span class="ob-working-dot" aria-hidden="true"></span>
			<span>${esc(c.working)}</span>
		</div>`;

	const staticSquadPanel = squadOpen
		? `<section class="ob-squad-panel ob-squad-panel--static" aria-label="${esc(c.activeSquad)}">
			${renderSquadPanelContent(locale)}
		</section>`
		: "";

	const body = `
	<div class="ob-shell">
		${renderTopbar({ locale, squadOpen: false })}
		<main class="ob-main ob-main--narrow">
			${staticSquadPanel}
			${renderProgressTrack({ locale, activeIndex: 0, live: !fallback })}
			<div class="ob-chat-log" id="ob-chat-log">
				${transcriptHtml}
			</div>
			<form class="ob-composer" id="ob-composer-form" autocomplete="off">
				<input type="text" id="ob-composer-input" placeholder="${esc(fallback ? c.composerIdle : c.composerWorking)}" aria-label="${esc(c.composerIdle)}">
				<button type="submit" class="ob-composer__send" aria-label="${esc(c.send)}">${icon("send", { size: 15 })}</button>
			</form>
		</main>
	</div>`;

	const script = `${SHARED_SCRIPT}
const form = document.getElementById('ob-composer-form');
const input = document.getElementById('ob-composer-input');
const log = document.getElementById('ob-chat-log');
if (form && input && log) {
	form.addEventListener('submit', (e) => {
		e.preventDefault();
		const text = input.value.trim();
		if (!text) return;
		const userTurn = document.createElement('div');
		userTurn.className = 'ob-turn ob-turn--user';
		userTurn.innerHTML = '<div class="ob-bubble-user"></div>';
		userTurn.querySelector('.ob-bubble-user').textContent = text;
		log.appendChild(userTurn);
		input.value = '';
		const lower = text.toLowerCase();
		let reply = "This interactive demo includes three sample menus: Burgers, Café, and Cantina. Pick the closest path to preview.";
		if (/burger|smash|fast/.test(lower)) reply = "Great — opening the Burgers path for your district.";
		else if (/cafe|café|coffee|tea|matcha/.test(lower)) reply = "Great — opening the Café path with coffee, matcha and karak.";
		else if (/mexican|taco|cantina|mole/.test(lower)) reply = "Great — opening the Cantina path with dietary and allergen filters.";
		const agentTurn = document.createElement('div');
		agentTurn.className = 'ob-turn';
		agentTurn.innerHTML = '<div class="ob-bubble-agent"><p></p></div>';
		agentTurn.querySelector('p').textContent = reply;
		log.appendChild(agentTurn);
	});
}`;

	return htmlDoc({
		title: fallback
			? "Onboarding demo — Fallback"
			: squadOpen
				? "Onboarding demo — Squad panel"
				: locale === "ar"
					? "عرض تعريفي — المقابلة"
					: "Onboarding demo — Interview",
		locale,
		theme,
		css: ONBOARDING_CSS,
		body,
		script,
	});
}

// ============================================================================
// 2. Market Research Pages (Live & Finished)
// ============================================================================

export function buildResearchLivePage({ locale = "en", theme = "light" } = {}) {
	const c = COMMON[locale];
	const rc = RESEARCH_COPY[locale];

	const feedHtml = rc.liveSteps
		.map((s) => {
			const ic =
				s.status === "done"
					? icon("check", { size: 12 })
					: s.status === "running"
						? icon("clock", { size: 12 })
						: icon("more", { size: 12 });
			return `
			<div class="ob-feed-row">
				<span class="ob-feed-status ob-feed-status--${s.status}">${ic}</span>
				<div class="ob-feed-body">
					<div class="ob-feed-text">${esc(s.text)}</div>
					<div class="ob-feed-meta">${esc(s.source)}</div>
				</div>
				<div class="ob-feed-count" data-tick-target="${s.count}" data-tick-unit="${esc(s.unit)}">${fmt.num(s.count, locale)} ${esc(s.unit)}</div>
			</div>`;
		})
		.join("");

	const body = `
	<div class="ob-shell">
		${renderTopbar({ locale, theme })}
		<main class="ob-main">
			${renderProgressTrack({ locale, activeIndex: 1, live: true })}
			<div class="ob-page-head">
				<div>
					<h1 class="ob-page-title">${esc(rc.liveTitle)}</h1>
					<p class="ob-page-sub">${esc(rc.liveSubtitle)}</p>
				</div>
				<div class="ob-page-actions">
					<a class="ob-btn ob-btn--solid" href="research-en-light.html">View completed research</a>
				</div>
			</div>

			<div class="ob-stat-grid">
				<div class="ob-stat">
					<span class="ob-stat__label">Competitors found</span>
					<span class="ob-stat__val" data-tick-target="6">6</span>
					<span class="ob-stat__delta">Maps · Olaya 2 km</span>
				</div>
				<div class="ob-stat">
					<span class="ob-stat__label">Reviews read</span>
					<span class="ob-stat__val" data-tick-target="1240">1,240</span>
					<span class="ob-stat__delta ob-stat__delta--success">Streaming live</span>
				</div>
				<div class="ob-stat">
					<span class="ob-stat__label">Menu items compared</span>
					<span class="ob-stat__val" data-tick-target="54">54</span>
					<span class="ob-stat__delta">Delivery apps</span>
				</div>
				<div class="ob-stat">
					<span class="ob-stat__label">Hours windows checked</span>
					<span class="ob-stat__val" data-tick-target="96">96</span>
					<span class="ob-stat__delta">Detecting gaps…</span>
				</div>
			</div>

			<div class="ob-grid-2">
				<section class="ob-card">
					<div class="ob-card__head">
						<div>
							<h2 class="ob-card__title">${esc(rc.liveFeedTitle)}</h2>
							<p class="ob-card__sub">Machu · Market researcher</p>
						</div>
						<span class="ob-badge ob-badge--info">${esc(c.running)}</span>
					</div>
					<div class="ob-feed-list">${feedHtml}</div>
				</section>

				<section class="ob-card">
					<div class="ob-card__head">
						<div>
							<h2 class="ob-card__title">District map & competitor profiles</h2>
							<p class="ob-card__sub">Resolving 6 pins in Olaya…</p>
						</div>
						<span class="ob-badge">Loading</span>
					</div>
					<div class="ob-skel" style="block-size:11rem;margin-block-end:var(--ts-space-4)"></div>
					<div class="ob-skel" style="block-size:1.25rem;inline-size:65%;margin-block-end:var(--ts-space-2)"></div>
					<div class="ob-skel" style="block-size:1rem;inline-size:90%;margin-block-end:var(--ts-space-2)"></div>
					<div class="ob-skel" style="block-size:1rem;inline-size:78%"></div>
				</section>
			</div>

			<div class="ob-grid-3">
				<div class="ob-card">
					<div class="ob-skel" style="block-size:1rem;inline-size:40%;margin-block-end:var(--ts-space-3)"></div>
					<div class="ob-skel" style="block-size:1.25rem;inline-size:85%;margin-block-end:var(--ts-space-2)"></div>
					<div class="ob-skel" style="block-size:3rem;inline-size:100%"></div>
				</div>
				<div class="ob-card">
					<div class="ob-skel" style="block-size:1rem;inline-size:35%;margin-block-end:var(--ts-space-3)"></div>
					<div class="ob-skel" style="block-size:1.25rem;inline-size:80%;margin-block-end:var(--ts-space-2)"></div>
					<div class="ob-skel" style="block-size:3rem;inline-size:100%"></div>
				</div>
				<div class="ob-card">
					<div class="ob-skel" style="block-size:1rem;inline-size:45%;margin-block-end:var(--ts-space-3)"></div>
					<div class="ob-skel" style="block-size:1.25rem;inline-size:75%;margin-block-end:var(--ts-space-2)"></div>
					<div class="ob-skel" style="block-size:3rem;inline-size:100%"></div>
				</div>
			</div>
		</main>
	</div>`;

	const script = `${SHARED_SCRIPT}
if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
	document.querySelectorAll('[data-tick-target]').forEach(el => {
		const target = Number(el.dataset.tickTarget);
		const unit = el.dataset.tickUnit ? ' ' + el.dataset.tickUnit : '';
		let cur = Math.max(1, Math.floor(target * 0.72));
		const step = Math.max(1, Math.ceil((target - cur) / 14));
		const iv = setInterval(() => {
			cur = Math.min(target, cur + step);
			el.textContent = cur.toLocaleString('en-US') + unit;
			if (cur >= target) clearInterval(iv);
		}, 120);
	});
}`;

	return htmlDoc({
		title: "Onboarding demo — Market research (live)",
		locale,
		theme,
		css: ONBOARDING_CSS,
		body,
		script,
	});
}

function renderDistrictMapSvg(rc, locale = "en") {
	return `
	<svg class="ob-map-svg" viewBox="0 0 480 300" aria-hidden="true">
		<rect x="0" y="0" width="480" height="300" fill="var(--ob-map-bg)"/>
		<!-- Stylised city blocks -->
		<rect x="24" y="22" width="90" height="58" rx="8" fill="var(--ob-map-block)"/>
		<rect x="134" y="22" width="110" height="58" rx="8" fill="var(--ob-map-block)"/>
		<rect x="266" y="22" width="96" height="58" rx="8" fill="var(--ob-map-block)"/>
		<rect x="382" y="22" width="74" height="58" rx="8" fill="var(--ob-map-block)"/>
		<rect x="24" y="102" width="90" height="72" rx="8" fill="var(--ob-map-block)"/>
		<rect x="134" y="102" width="110" height="72" rx="8" fill="var(--ob-map-block)"/>
		<rect x="266" y="102" width="96" height="72" rx="8" fill="var(--ob-map-block)"/>
		<rect x="382" y="102" width="74" height="72" rx="8" fill="var(--ob-map-block)"/>
		<rect x="24" y="196" width="90" height="78" rx="8" fill="var(--ob-map-block)"/>
		<rect x="134" y="196" width="110" height="78" rx="8" fill="var(--ob-map-block)"/>
		<rect x="266" y="196" width="96" height="78" rx="8" fill="var(--ob-map-block)"/>
		<rect x="382" y="196" width="74" height="78" rx="8" fill="var(--ob-map-block)"/>
		<!-- Primary avenues -->
		<path d="M0 91 H480 M0 185 H480 M124 0 V300 M255 0 V300 M372 0 V300" stroke="var(--ob-map-road)" stroke-width="10"/>
		<!-- 2 km radius ring centred on Your Spot (50%, 50%) -->
		<circle cx="240" cy="150" r="118" fill="none" stroke="var(--ob-chart-edge)" stroke-width="1.5" stroke-dasharray="5 5" opacity="0.65"/>
		<text x="${locale === "ar" ? 460 : 20}" y="286" fill="var(--ts-text-tertiary)" font-size="12" font-family="var(--ts-font-sans)">${esc(rc.districtLabel)} · ${locale === "ar" ? "٢ كم" : "2 km"}</text>
	</svg>`;
}

function renderScatterSvg(locale, rc) {
	// Price domain: 28 to 52 SAR -> x: 46 to 414
	// Rating domain: 3.6 to 5.0 -> y: 186 to 24
	const xPos = (p) => 46 + ((p - 28) / (52 - 28)) * 368;
	const yPos = (r) => 186 - ((r - 3.6) / (5.0 - 3.6)) * 162;

	const gridY = [3.8, 4.2, 4.6, 5.0]
		.map((r) => {
			const y = yPos(r).toFixed(1);
			return `<line x1="46" y1="${y}" x2="414" y2="${y}" stroke="var(--ts-border-subtle)" stroke-width="1"/>
			<text x="38" y="${Number(y) + 4}" text-anchor="end" fill="var(--ts-text-tertiary)" font-size="12" font-family="var(--ts-font-sans)">${fmt.dec(r, locale, 1)}</text>`;
		})
		.join("");

	const gridX = [30, 35, 40, 45, 50]
		.map((p) => {
			const x = xPos(p).toFixed(1);
			return `<line x1="${x}" y1="24" x2="${x}" y2="186" stroke="var(--ts-border-subtle)" stroke-width="1"/>
			<text x="${x}" y="206" text-anchor="middle" fill="var(--ts-text-tertiary)" font-size="12" font-family="var(--ts-font-sans)">${fmt.num(p, locale)}</text>`;
		})
		.join("");

	const dots = COMPETITORS.map((comp) => {
		const cx = xPos(comp.classicPrice).toFixed(1);
		const cy = yPos(comp.rating).toFixed(1);
		return `<g class="ob-scatter-dot" data-select-comp="${comp.id}" tabindex="0" role="button" aria-label="${esc(comp[locale].name)}">
			<circle cx="${cx}" cy="${cy}" r="9" fill="var(--ob-chart-soft)" stroke="var(--ob-chart-primary)" stroke-width="2"/>
			<text x="${cx}" y="${Number(cy) + 4}" text-anchor="middle" fill="var(--ts-text-emphasis)" font-size="12" font-weight="600" font-family="var(--ts-font-sans)">${fmt.num(comp.pin, locale)}</text>
		</g>`;
	}).join("");

	const youX = xPos(34).toFixed(1);
	const youY = yPos(4.65).toFixed(1);

	return `
	<svg class="ob-scatter-svg" viewBox="0 0 440 226" role="img" aria-label="${esc(rc.scatterTitle)}">
		${gridY}
		${gridX}
		<!-- Your planned position -->
		<circle cx="${youX}" cy="${youY}" r="11" fill="var(--ts-primary-solid)"/>
		<circle cx="${youX}" cy="${youY}" r="16" fill="none" stroke="var(--ts-primary-solid)" stroke-width="1.5" stroke-dasharray="3 3" opacity="0.5"/>
		<text x="${youX}" y="${Number(youY) - 21}" text-anchor="middle" fill="var(--ts-text-emphasis)" font-size="12" font-weight="600" font-family="var(--ts-font-sans)">${esc(rc.yourSpot)}</text>
		${dots}
	</svg>`;
}

export function buildResearchFinishedPage({
	locale = "en",
	theme = "light",
	phone = false,
} = {}) {
	const c = COMMON[locale];
	const rc = RESEARCH_COPY[locale];
	const first = COMPETITORS[0];

	const statsHtml = rc.stats
		.map(
			(s) => `
		<div class="ob-stat">
			<span class="ob-stat__label">${esc(s.label)}</span>
			<span class="ob-stat__val">${esc(s.value)}</span>
			<span class="ob-stat__delta${s.tone === "success" ? " ob-stat__delta--success" : ""}">${esc(s.delta)}</span>
		</div>`,
		)
		.join("");

	const pinsHtml = COMPETITORS.map((comp, i) => {
		const inlinePos = locale === "ar" ? 100 - comp.x : comp.x;
		return `<button type="button" class="ob-map-pin" style="inset-inline-start:${inlinePos}%;inset-block-start:${comp.y}%" aria-pressed="${i === 0}" data-select-comp="${comp.id}" data-price="${comp.priceLevel}" data-open="${comp.openNow}" aria-label="${esc(comp[locale].name)}">${fmt.num(comp.pin, locale)}</button>`;
	}).join("");

	const rowsHtml = COMPETITORS.map((comp, i) => {
		const d = comp[locale];
		return `
		<tr aria-selected="${i === 0}" data-select-comp="${comp.id}" data-price="${comp.priceLevel}" data-open="${comp.openNow}" tabindex="0">
			<td>
				<div class="ob-table-name">
					<span class="ob-pin-num">${fmt.num(comp.pin, locale)}</span>
					<div>
						<div>${esc(d.name)}</div>
						<div class="ob-table-sub">${esc(d.signature)}</div>
					</div>
				</div>
			</td>
			<td class="ob-tabular">${fmt.dec(comp.distanceKm, locale, 1)} ${locale === "ar" ? "كم" : "km"}</td>
			<td class="ob-tabular">${fmt.dec(comp.rating, locale, 1)} (${fmt.num(comp.reviews, locale)})</td>
			<td class="is-end ob-tabular">${fmt.sar(comp.classicPrice, locale)}</td>
			<td class="ob-tabular">${esc(d.hours)}</td>
		</tr>`;
	}).join("");

	const maxPrice = 52;
	const targetPct = ((34 / maxPrice) * 100).toFixed(1);
	const barRowsHtml = [
		{ name: rc.yourSpot, price: 34, isYou: true },
		...COMPETITORS.map((comp) => ({
			name: comp[locale].name,
			price: comp.classicPrice,
			isYou: false,
		})),
	]
		.map((b) => {
			const w = ((b.price / maxPrice) * 100).toFixed(1);
			return `
		<div class="ob-bar-row">
			<span class="ob-bar-label">${esc(b.name)}</span>
			<div class="ob-bar-track">
				<div class="ob-bar-fill${b.isYou ? " ob-bar-fill--you" : ""}" style="inline-size:${w}%"></div>
				<span class="ob-bar-target-line" style="inset-inline-start:${targetPct}%" aria-hidden="true"></span>
			</div>
			<span class="ob-bar-val">${fmt.sar(b.price, locale)}</span>
		</div>`;
		})
		.join("");

	// Hours grid: 11:00 to 02:00 (16 one-hour buckets: 11..26)
	const hoursCols = Array.from({ length: 16 }, (_, idx) => 11 + idx);
	const hoursHeader =
		`<span></span>` +
		hoursCols
			.map((h) => {
				const disp = h % 24;
				const isGap = h >= 25;
				const label = fmt.num(disp, locale).padStart(2, locale === "ar" ? "٠" : "0");
				return `<span class="ob-hours-hdr${isGap ? " ob-hours-hdr--gap" : ""}">${label}</span>`;
			})
			.join("");

	const hoursRows = [
		...COMPETITORS.map((comp) => {
			const cells = hoursCols
				.map((h) => {
					const open = h >= comp.openHour && h < comp.closeHour;
					const isGap = h >= 25;
					const cls = open
						? "ob-hours-cell--open"
						: isGap
							? "ob-hours-cell--gap"
							: "";
					return `<span class="ob-hours-cell ${cls}" aria-hidden="true"></span>`;
				})
				.join("");
			return `<span class="ob-hours-name">${esc(comp[locale].name)}</span>${cells}`;
		}),
		`<span class="ob-hours-name ob-hours-name--you">${esc(rc.yourSpot)}</span>` +
			hoursCols
				.map((h) => {
					const open = h >= 18;
					return `<span class="ob-hours-cell ${open ? "ob-hours-cell--you" : ""}" aria-hidden="true"></span>`;
				})
				.join(""),
	].join("");

	const renderThemes = (list, maxCount, isComplaint) =>
		list
			.map(
				(t) => `
			<div class="ob-theme-row">
				<div class="ob-theme-row__top">
					<span class="ob-theme-quote">${esc(t.quote)}</span>
					<span class="ob-theme-count">${fmt.num(t.count, locale)}</span>
				</div>
				<div class="ob-theme-bar">
					<div class="ob-theme-bar__fill${isComplaint ? " ob-theme-bar__fill--complaint" : ""}" style="inline-size:${Math.round((t.count / maxCount) * 100)}%"></div>
				</div>
			</div>`,
			)
			.join("");

	const gapsHtml = rc.gaps
		.map(
			(g) => `
		<article class="ob-gap-card" data-gap-card data-applied="${g.applied}">
			<div style="display:flex;align-items:center;justify-content:space-between;gap:var(--ts-space-2)">
				<span class="ob-badge ob-badge--discovery">${esc(g.badge)}</span>
				<span class="ob-badge ob-badge--success" data-gap-badge ${g.applied ? "" : "hidden"}>${icon("check", { size: 12 })} ${esc(rc.usedLabel)}</span>
			</div>
			<h3 class="ob-gap-card__title">${esc(g.title)}</h3>
			<p class="ob-gap-card__body">${esc(g.body)}</p>
			<div class="ob-gap-card__foot">
				<button type="button" class="ob-btn ${g.applied ? "ob-btn--soft" : "ob-btn--solid"}" data-gap-btn data-use-label="${esc(rc.useThis)}" data-used-label="${esc(rc.usedLabel)}">
					${g.applied ? `${icon("check", { size: 13 })} ${esc(rc.usedLabel)}` : esc(rc.useThis)}
				</button>
			</div>
		</article>`,
		)
		.join("");

	const compPayload = JSON.stringify(
		Object.fromEntries(
			COMPETITORS.map((comp) => [
				comp.id,
				{
					pin: fmt.num(comp.pin, locale),
					name: comp[locale].name,
					priceLabel: comp[locale].priceLabel,
					signature: comp[locale].signature,
					classicPrice: fmt.sar(comp.classicPrice, locale),
					rating: `${fmt.dec(comp.rating, locale, 1)} (${fmt.num(comp.reviews, locale)})`,
					hours: comp[locale].hours,
					praise: comp[locale].praise,
					complaint: comp[locale].complaint,
				},
			]),
		),
	);

	const body = `
	<div class="ob-shell">
		${renderTopbar({ locale, theme })}
		<main class="ob-main">
			${renderProgressTrack({ locale, activeIndex: 1, live: false })}

			<div class="ob-page-head">
				<div>
					<h1 class="ob-page-title">${esc(rc.pageTitle)}</h1>
					<p class="ob-page-sub">${esc(rc.pageSubtitle)}</p>
				</div>
				<div class="ob-page-actions">
					<a class="ob-btn ob-btn--solid" href="${locale === "ar" ? "website-ar-light.html" : "website-build-en-light.html"}">${esc(c.buildWebsite)}</a>
				</div>
			</div>

			<div class="ob-stat-grid">${statsHtml}</div>

			<div class="ob-filter-bar">
				<div class="ob-seg" role="group" aria-label="Price level filter">
					<button type="button" class="ob-seg__btn" aria-pressed="true" data-filter-price="all">${esc(rc.filterAll)}</button>
					<button type="button" class="ob-seg__btn" aria-pressed="false" data-filter-price="budget">${esc(rc.filterBudget)}</button>
					<button type="button" class="ob-seg__btn" aria-pressed="false" data-filter-price="mid">${esc(rc.filterMid)}</button>
					<button type="button" class="ob-seg__btn" aria-pressed="false" data-filter-price="premium">${esc(rc.filterPremium)}</button>
				</div>
				<label class="ob-toggle-pill">
					<span>${esc(rc.filterOpenNow)}</span>
					<button type="button" class="ob-switch" role="switch" aria-checked="false" aria-label="${esc(rc.filterOpenNow)}" id="ob-open-now-switch">
						<span class="ob-switch__thumb"></span>
					</button>
				</label>
			</div>

			<!-- Competitors: Map + Selected Card + Table -->
			<div class="ob-grid-2">
				<section class="ob-card">
					<div class="ob-card__head">
						<div>
							<h2 class="ob-card__title">${esc(rc.mapTitle)}</h2>
							<p class="ob-card__sub">${esc(rc.mapSubtitle)}</p>
						</div>
						<span class="ob-badge ob-badge--discovery">${fmt.num(COMPETITORS.length, locale)}</span>
					</div>
					<div class="ob-map-wrap">
						${renderDistrictMapSvg(rc, locale)}
						<span class="ob-map-pin ob-map-pin--you" style="inset-inline-start:50%;inset-block-start:50%">${esc(rc.yourSpot)}</span>
						${pinsHtml}
					</div>
					<div class="ob-comp-detail" id="ob-comp-detail">
						<div class="ob-comp-detail__head">
							<div class="ob-comp-detail__name">
								<span class="ob-pin-num" id="cd-pin">${fmt.num(first.pin, locale)}</span>
								<span id="cd-name">${esc(first[locale].name)}</span>
							</div>
							<span class="ob-badge" id="cd-price-label">${esc(first[locale].priceLabel)}</span>
						</div>
						<div class="ob-comp-facts">
							<div>
								<div class="ob-fact-label">${esc(rc.detailSignature)}</div>
								<div class="ob-fact-val" id="cd-sig">${esc(first[locale].signature)} · ${fmt.sar(first.classicPrice, locale)}</div>
							</div>
							<div>
								<div class="ob-fact-label">${esc(rc.detailReviews)}</div>
								<div class="ob-fact-val ob-tabular" id="cd-rating">${fmt.dec(first.rating, locale, 1)} (${fmt.num(first.reviews, locale)})</div>
							</div>
							<div>
								<div class="ob-fact-label">${esc(rc.detailHours)}</div>
								<div class="ob-fact-val ob-tabular" id="cd-hours">${esc(first[locale].hours)}</div>
							</div>
						</div>
						<div class="ob-comp-notes">
							<div>
								<div class="ob-comp-note-k ob-comp-note-k--good">${esc(rc.detailPraise)}</div>
								<div class="ob-comp-note-v" id="cd-praise">${esc(first[locale].praise)}</div>
							</div>
							<div>
								<div class="ob-comp-note-k ob-comp-note-k--bad">${esc(rc.detailComplaint)}</div>
								<div class="ob-comp-note-v" id="cd-complaint">${esc(first[locale].complaint)}</div>
							</div>
						</div>
					</div>
				</section>

				<section class="ob-card ob-card--flush">
					<div style="padding:var(--ts-space-5) var(--ts-space-5) var(--ts-space-3)">
						<h2 class="ob-card__title">${esc(rc.tableCols.name)}</h2>
						<p class="ob-card__sub">${esc(rc.mapSubtitle)}</p>
					</div>
					<div class="ob-table-scroll">
						<table class="ob-table">
							<thead>
								<tr>
									<th>${esc(rc.tableCols.name)}</th>
									<th>${esc(rc.tableCols.distance)}</th>
									<th>${esc(rc.tableCols.rating)}</th>
									<th class="is-end">${esc(rc.tableCols.price)}</th>
									<th>${esc(rc.tableCols.hours)}</th>
								</tr>
							</thead>
							<tbody>${rowsHtml}</tbody>
						</table>
					</div>
				</section>
			</div>

			<!-- How they compare: Price BarChart + Price vs Rating Scatter -->
			<div class="ob-grid-2">
				<section class="ob-card">
					<div class="ob-card__head">
						<div>
							<h2 class="ob-card__title">${esc(rc.priceChartTitle)}</h2>
							<p class="ob-card__sub">${esc(rc.priceChartSubtitle)}</p>
						</div>
					</div>
					<div class="ob-barchart">${barRowsHtml}</div>
					<div class="ob-chart-legend">
						<span class="ob-legend-item"><span class="ob-legend-swatch ob-legend-swatch--you"></span>${esc(rc.yourTargetLabel)}</span>
						<span class="ob-legend-item"><span class="ob-legend-swatch"></span>${esc(rc.avgLabel)}</span>
						<span class="ob-legend-item"><span class="ob-legend-swatch ob-legend-swatch--target"></span>${esc(rc.yourSpot)}</span>
					</div>
				</section>

				<section class="ob-card">
					<div class="ob-card__head">
						<div>
							<h2 class="ob-card__title">${esc(rc.scatterTitle)}</h2>
							<p class="ob-card__sub">${esc(rc.scatterSubtitle)}</p>
						</div>
					</div>
					${renderScatterSvg(locale, rc)}
				</section>
			</div>

			<!-- When they are open: Hours Grid -->
			<section class="ob-card" style="margin-block-end:var(--ts-space-4)">
				<div class="ob-card__head">
					<div>
						<h2 class="ob-card__title">${esc(rc.hoursTitle)}</h2>
						<p class="ob-card__sub">${esc(rc.hoursSubtitle)}</p>
					</div>
					<span class="ob-badge ob-badge--success">${esc(rc.hoursGapBadge)}</span>
				</div>
				<div class="ob-hours-wrap">
					<div class="ob-hours-grid">
						${hoursHeader}
						${hoursRows}
					</div>
				</div>
			</section>

			<!-- What customers say -->
			<section class="ob-card" style="margin-block-end:var(--ts-space-5)">
				<div class="ob-card__head">
					<div>
						<h2 class="ob-card__title">${esc(rc.themesTitle)}</h2>
						<p class="ob-card__sub">${esc(rc.themesSubtitle)}</p>
					</div>
				</div>
				<div class="ob-themes-cols">
					<div>
						<h3 class="ob-theme-group-title">${esc(rc.praiseHeading)}</h3>
						<div class="ob-theme-list">${renderThemes(rc.praiseThemes, 340, false)}</div>
					</div>
					<div>
						<h3 class="ob-theme-group-title">${esc(rc.complaintHeading)}</h3>
						<div class="ob-theme-list">${renderThemes(rc.complaintThemes, 340, true)}</div>
					</div>
				</div>
			</section>

			<!-- The gaps -->
			<div style="margin-block-end:var(--ts-space-3)">
				<h2 class="ob-card__title" style="font-size:var(--ts-heading-xs-font-size)">${esc(rc.gapsTitle)}</h2>
				<p class="ob-card__sub">${esc(rc.gapsSubtitle)}</p>
			</div>
			<div class="ob-grid-3">${gapsHtml}</div>
		</main>
	</div>`;

	const script = `${SHARED_SCRIPT}
const COMPS = ${compPayload};
function selectComp(id) {
	const d = COMPS[id];
	if (!d) return;
	document.getElementById('cd-pin').textContent = d.pin;
	document.getElementById('cd-name').textContent = d.name;
	document.getElementById('cd-price-label').textContent = d.priceLabel;
	document.getElementById('cd-sig').textContent = d.signature + ' · ' + d.classicPrice;
	document.getElementById('cd-rating').textContent = d.rating;
	document.getElementById('cd-hours').textContent = d.hours;
	document.getElementById('cd-praise').textContent = d.praise;
	document.getElementById('cd-complaint').textContent = d.complaint;
	document.querySelectorAll('[data-select-comp]').forEach(el => {
		const match = el.dataset.selectComp === id;
		if (el.tagName === 'BUTTON') el.setAttribute('aria-pressed', String(match));
		if (el.tagName === 'TR') el.setAttribute('aria-selected', String(match));
	});
}
document.querySelectorAll('[data-select-comp]').forEach(el => {
	el.addEventListener('click', () => selectComp(el.dataset.selectComp));
});

let activePrice = 'all';
let openOnly = false;
function applyFilters() {
	document.querySelectorAll('tbody tr[data-price]').forEach(tr => {
		const okPrice = activePrice === 'all' || tr.dataset.price === activePrice;
		const okOpen = !openOnly || tr.dataset.open === 'true';
		tr.hidden = !(okPrice && okOpen);
	});
	document.querySelectorAll('.ob-map-pin[data-price]').forEach(pin => {
		const okPrice = activePrice === 'all' || pin.dataset.price === activePrice;
		const okOpen = !openOnly || pin.dataset.open === 'true';
		pin.classList.toggle('is-dim', !(okPrice && okOpen));
	});
}
document.querySelectorAll('[data-filter-price]').forEach(btn => {
	btn.addEventListener('click', () => {
		activePrice = btn.dataset.filterPrice;
		document.querySelectorAll('[data-filter-price]').forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
		applyFilters();
	});
});
const openSw = document.getElementById('ob-open-now-switch');
if (openSw) {
	openSw.addEventListener('click', () => {
		openOnly = !openOnly;
		openSw.setAttribute('aria-checked', String(openOnly));
		applyFilters();
	});
}
document.querySelectorAll('[data-gap-card]').forEach(card => {
	const btn = card.querySelector('[data-gap-btn]');
	const badge = card.querySelector('[data-gap-badge]');
	btn.addEventListener('click', () => {
		const next = card.dataset.applied !== 'true';
		card.dataset.applied = String(next);
		badge.hidden = !next;
		btn.className = 'ob-btn ' + (next ? 'ob-btn--soft' : 'ob-btn--solid');
		btn.textContent = next ? btn.dataset.usedLabel : btn.dataset.useLabel;
	});
});
`;

	return htmlDoc({
		title:
			locale === "ar"
				? "عرض تعريفي — دراسة السوق"
				: "Onboarding demo — Market research",
		locale,
		theme,
		css: ONBOARDING_CSS,
		body,
		script,
		phone,
	});
}

// ============================================================================
// 3. Website Build Pages (Mid-build & Done)
// ============================================================================

export function buildWebsitePage({
	locale = "en",
	theme = "light",
	done = false,
	device = "desktop",
	openWhyId = null,
} = {}) {
	const c = COMMON[locale];
	const w = WEBSITE_DATA[locale];
	const bm = BURGER_MENU[locale];
	const heroSec = w.sections[0];
	const storySec = w.sections[1];
	const menuSec = w.sections[2];
	const locSec = w.sections[3];

	const stepsHtml = w.sections
		.map((s) => {
			const status = done ? "done" : s.statusMid;
			const ic =
				status === "done"
					? icon("check", { size: 12 })
					: status === "running"
						? icon("clock", { size: 12 })
						: icon("more", { size: 12 });
			return `
			<button type="button" class="ob-web-step" aria-current="${openWhyId === s.id}" data-focus-sec="${s.id}">
				<span class="ob-feed-status ob-feed-status--${status}">${ic}</span>
				<div>
					<div class="ob-web-step__title">${esc(s.label)}</div>
					<div class="ob-web-step__tag">${esc(s.tag)}</div>
				</div>
			</button>`;
		})
		.join("");

	const renderWhy = (sec) => `
		<div class="ob-why-card" data-why-box="${sec.id}" ${openWhyId === sec.id ? "" : "hidden"}>
			<div class="ob-why-card__head">
				${portrait("angkor", { size: 22, locale })}
				<span>${esc(w.whyTitle)}</span>
			</div>
			<p class="ob-why-card__body">${esc(sec.why)}</p>
		</div>`;

	const menuSectionBody = done
		? `
		<div class="ob-site-menu-mini">
			${bm.items
				.slice(0, 4)
				.map(
					(it) => `
				<div class="ob-mini-dish">
					<img src="${it.photo}" alt="${esc(it.name)}">
					<div>
						<div class="ob-mini-dish__name">${esc(it.name)}</div>
						<div class="ob-mini-dish__price">${fmt.sar(it.price, locale)}</div>
					</div>
				</div>`,
				)
				.join("")}
		</div>`
		: `
		<div class="ob-site-menu-mini">
			<div class="ob-mini-dish">
				<img src="${bm.items[0].photo}" alt="${esc(bm.items[0].name)}">
				<div>
					<div class="ob-mini-dish__name">${esc(bm.items[0].name)}</div>
					<div class="ob-mini-dish__price">${fmt.sar(bm.items[0].price, locale)}</div>
				</div>
			</div>
			<div class="ob-skel" style="block-size:4.5rem"></div>
		</div>`;

	const locationSectionBody = done
		? `
		<p style="margin-block-end:var(--ts-space-1);color:var(--ts-text-emphasis);font-weight:500">${esc(locSec.address)}</p>
		<p style="margin-block-end:var(--ts-space-1)">${esc(locSec.hours)}</p>
		<p style="margin:0">${esc(locSec.pickup)}</p>`
		: `
		<div class="ob-skel" style="block-size:1rem;inline-size:55%;margin-block-end:var(--ts-space-2)"></div>
		<div class="ob-skel" style="block-size:1rem;inline-size:40%"></div>`;

	const body = `
	<div class="ob-shell">
		${renderTopbar({ locale, theme })}
		<main class="ob-main">
			${renderProgressTrack({ locale, activeIndex: 2, live: !done })}

			<div class="ob-page-head">
				<div>
					<h1 class="ob-page-title">${esc(done ? w.doneTitle : w.pageTitle)}</h1>
					<p class="ob-page-sub">${esc(done ? w.doneSubtitle : w.pageSubtitle)}</p>
				</div>
				<div class="ob-page-actions">
					<div class="ob-seg" role="group" aria-label="Device preview">
						<button type="button" class="ob-seg__btn" aria-pressed="${device === "desktop"}" data-device-btn="desktop">${esc(w.desktop)}</button>
						<button type="button" class="ob-seg__btn" aria-pressed="${device === "mobile"}" data-device-btn="mobile">${esc(w.mobile)}</button>
					</div>
					<div class="ob-seg" role="group" aria-label="Site language">
						<a class="ob-seg__btn" href="website-done-en-light.html" style="text-decoration:none" aria-pressed="${locale === "en"}">${esc(w.langEn)}</a>
						<a class="ob-seg__btn" href="website-ar-light.html" style="text-decoration:none" aria-pressed="${locale === "ar"}">${esc(w.langAr)}</a>
					</div>
					<a class="ob-btn ob-btn--solid" href="${locale === "ar" ? "menu-burgers-ar-light.html" : "menu-burgers-en-light.html"}">${esc(c.viewMenu)}</a>
				</div>
			</div>

			<div class="ob-web-layout">
				<aside class="ob-web-rail">
					<section class="ob-card">
						<div class="ob-card__head">
							<div style="display:flex;align-items:center;gap:var(--ts-space-3)">
								${portrait("angkor", { size: 36, state: done ? "done" : "running", animated: !done, locale })}
								<div>
									<h2 class="ob-card__title">${esc(SQUADMATE_META.angkor[locale])}</h2>
									<p class="ob-card__sub">${esc(w.buildQueueTitle)}</p>
								</div>
							</div>
						</div>
						<div class="ob-feed-list">${stepsHtml}</div>
					</section>
				</aside>

				<div>
					<div class="ob-browser" id="ob-browser-frame" data-device="${device}">
						<div class="ob-browser__chrome">
							<div class="ob-browser__dots" aria-hidden="true"><span></span><span></span><span></span></div>
							<span class="ob-browser__url">${esc(w.domain)}</span>
							<span class="ob-badge ob-badge--${done ? "success" : "info"}">${esc(done ? (locale === "ar" ? "جاهز" : "Ready") : c.running)}</span>
						</div>
						<div class="ob-browser__body">
							<section class="ob-site-section" data-site-sec="hero" data-selected="${openWhyId === "hero"}">
								<div class="ob-site-section__note">
									<span class="ob-badge ob-badge--discovery">${esc(heroSec.tag)}</span>
								</div>
								<h2 class="ob-site-hero-title">${esc(heroSec.headline)}</h2>
								<p>${esc(heroSec.sub)}</p>
								<a class="ob-btn ob-btn--solid" href="${locale === "ar" ? "menu-burgers-ar-light.html" : "menu-burgers-en-light.html"}">${esc(heroSec.cta)}</a>
								${renderWhy(heroSec)}
							</section>

							<section class="ob-site-section" data-site-sec="story" data-selected="${openWhyId === "story"}">
								<div class="ob-site-section__note">
									<span class="ob-badge ob-badge--info">${esc(storySec.tag)}</span>
								</div>
								<h3 class="ob-card__title" style="margin-block-end:var(--ts-space-2)">${esc(storySec.headline)}</h3>
								<p style="margin:0">${esc(storySec.body)}</p>
								${renderWhy(storySec)}
							</section>

							<section class="ob-site-section" data-site-sec="menu" data-selected="${openWhyId === "menu"}">
								<div class="ob-site-section__note">
									<span class="ob-badge ob-badge--success">${esc(menuSec.tag)}</span>
								</div>
								<h3 class="ob-card__title">${esc(menuSec.headline)}</h3>
								${menuSectionBody}
								${renderWhy(menuSec)}
							</section>

							<section class="ob-site-section" data-site-sec="location" data-selected="${openWhyId === "location"}">
								<div class="ob-site-section__note">
									<span class="ob-badge">${esc(locSec.tag)}</span>
								</div>
								${locationSectionBody}
								${renderWhy(locSec)}
							</section>
						</div>
					</div>
				</div>
			</div>
		</main>
	</div>`;

	const script = `${SHARED_SCRIPT}
const frame = document.getElementById('ob-browser-frame');
document.querySelectorAll('[data-device-btn]').forEach(btn => {
	btn.addEventListener('click', () => {
		const dev = btn.dataset.deviceBtn;
		frame.dataset.device = dev;
		document.querySelectorAll('[data-device-btn]').forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
	});
});
function selectSection(id) {
	document.querySelectorAll('[data-site-sec]').forEach(sec => {
		const match = sec.dataset.siteSec === id;
		sec.dataset.selected = String(match);
		const box = sec.querySelector('[data-why-box]');
		if (box) box.hidden = !match;
	});
	document.querySelectorAll('[data-focus-sec]').forEach(btn => {
		btn.setAttribute('aria-current', String(btn.dataset.focusSec === id));
	});
}
document.querySelectorAll('[data-site-sec]').forEach(sec => {
	sec.addEventListener('click', (e) => {
		if (e.target.closest('a')) return;
		selectSection(sec.dataset.siteSec);
	});
});
document.querySelectorAll('[data-focus-sec]').forEach(btn => {
	btn.addEventListener('click', () => selectSection(btn.dataset.focusSec));
});
`;

	return htmlDoc({
		title: done
			? locale === "ar"
				? "عرض تعريفي — الموقع جاهز"
				: "Onboarding demo — Website ready"
			: "Onboarding demo — Building website",
		locale,
		theme,
		css: ONBOARDING_CSS,
		body,
		script,
	});
}

// ============================================================================
// 4. Interactive Menus (Burgers, Café, Cantina — Tap Only)
// ============================================================================

export function buildBurgersMenuPage({
	locale = "en",
	theme = "light",
	mode = "grid", // "grid" | "customise" | "checkout"
	phone = false,
} = {}) {
	const bm = BURGER_MENU[locale];
	const stageIdx = mode === "checkout" ? 4 : 3;

	const renderOrderSummary = () => {
		const subtotal = 34 + 42 + 14 + 9; // 99 SAR
		const vat = Number((subtotal * 0.15).toFixed(2));
		const total = Number((subtotal + vat).toFixed(2));
		return `
		<aside class="ob-card ob-order-card">
			<div class="ob-card__head">
				<h2 class="ob-card__title">${esc(bm.ui.orderSummary)}</h2>
				<span class="ob-badge ob-tabular" id="ob-cart-count">${fmt.num(4, locale)}</span>
			</div>
			<div class="ob-order-list" id="ob-order-list">
				<div class="ob-order-row" data-line-price="34">
					<div>
						<div class="ob-order-row__name">${esc(bm.items[0].name)}</div>
						<div class="ob-order-row__mods">${esc(locale === "ar" ? "دبل · أمريكية · بريوش" : "Double · American · Brioche")}</div>
					</div>
					<div class="ob-qty">
						<button type="button" data-qty-delta="-1" aria-label="Decrease">−</button>
						<span data-qty-val>1</span>
						<button type="button" data-qty-delta="1" aria-label="Increase">+</button>
					</div>
				</div>
				<div class="ob-order-row" data-line-price="42">
					<div>
						<div class="ob-order-row__name">${esc(bm.items[1].name)}</div>
						<div class="ob-order-row__mods">${esc(locale === "ar" ? "سنجل · سويسرية · فطر" : "Single · Swiss · Mushrooms")}</div>
					</div>
					<div class="ob-qty">
						<button type="button" data-qty-delta="-1" aria-label="Decrease">−</button>
						<span data-qty-val>1</span>
						<button type="button" data-qty-delta="1" aria-label="Increase">+</button>
					</div>
				</div>
				<div class="ob-order-row" data-line-price="14">
					<div>
						<div class="ob-order-row__name">${esc(bm.items[4].name)}</div>
					</div>
					<div class="ob-qty">
						<button type="button" data-qty-delta="-1" aria-label="Decrease">−</button>
						<span data-qty-val>1</span>
						<button type="button" data-qty-delta="1" aria-label="Increase">+</button>
					</div>
				</div>
				<div class="ob-order-row" data-line-price="9">
					<div>
						<div class="ob-order-row__name">${esc(bm.items[7].name)}</div>
					</div>
					<div class="ob-qty">
						<button type="button" data-qty-delta="-1" aria-label="Decrease">−</button>
						<span data-qty-val>1</span>
						<button type="button" data-qty-delta="1" aria-label="Increase">+</button>
					</div>
				</div>
			</div>
			<div class="ob-totals">
				<div class="ob-total-row"><span>${esc(bm.ui.subtotal)}</span><span class="ob-tabular" id="ob-sub">${fmt.sar(subtotal, locale)}</span></div>
				<div class="ob-total-row"><span>${esc(bm.ui.vat)}</span><span class="ob-tabular" id="ob-vat">${fmt.sar(vat, locale)}</span></div>
				<div class="ob-total-row ob-total-row--grand"><span>${esc(bm.ui.total)}</span><span class="ob-tabular" id="ob-tot">${fmt.sar(total, locale)}</span></div>
			</div>
			<a class="ob-btn ob-btn--solid ob-btn--lg" style="inline-size:100%" href="menu-burgers-checkout-en-light.html">${esc(bm.ui.checkout)}</a>
		</aside>`;
	};

	let mainContent = "";

	if (mode === "checkout") {
		const subtotal = 99;
		const vat = 14.85;
		const total = 113.85;
		mainContent = `
		<div class="ob-card" style="max-inline-size:36rem;margin-inline:auto">
			<div style="display:flex;align-items:center;gap:var(--ts-space-3);margin-block-end:var(--ts-space-4)">
				${portrait("pisa", { size: 48, state: "done", locale })}
				<div>
					<span class="ob-badge ob-badge--success">${icon("check", { size: 12 })} ${esc(bm.ui.orderConfirmed)}</span>
					<h1 class="ob-page-title" style="margin-block-start:var(--ts-space-1)">${esc(bm.ui.orderNumber)}</h1>
					<p class="ob-page-sub">${esc(bm.ui.readyIn)}</p>
				</div>
			</div>
			<div class="ob-order-list">
				<div class="ob-order-row">
					<div>
						<div class="ob-order-row__name">1 × ${esc(bm.items[0].name)}</div>
						<div class="ob-order-row__mods">Double · American · Mild · Brioche</div>
					</div>
					<span class="ob-tabular" style="font-weight:500">${fmt.sar(34, locale)}</span>
				</div>
				<div class="ob-order-row">
					<div>
						<div class="ob-order-row__name">1 × ${esc(bm.items[1].name)}</div>
						<div class="ob-order-row__mods">Single · Swiss · Mushrooms · Brioche</div>
					</div>
					<span class="ob-tabular" style="font-weight:500">${fmt.sar(42, locale)}</span>
				</div>
				<div class="ob-order-row">
					<div class="ob-order-row__name">1 × ${esc(bm.items[4].name)}</div>
					<span class="ob-tabular" style="font-weight:500">${fmt.sar(14, locale)}</span>
				</div>
				<div class="ob-order-row">
					<div class="ob-order-row__name">1 × ${esc(bm.items[7].name)}</div>
					<span class="ob-tabular" style="font-weight:500">${fmt.sar(9, locale)}</span>
				</div>
			</div>
			<div class="ob-totals">
				<div class="ob-total-row"><span>${esc(bm.ui.subtotal)}</span><span class="ob-tabular">${fmt.sar(subtotal, locale)}</span></div>
				<div class="ob-total-row"><span>${esc(bm.ui.vat)}</span><span class="ob-tabular">${fmt.sar(vat, locale)}</span></div>
				<div class="ob-total-row ob-total-row--grand"><span>${esc(bm.ui.total)}</span><span class="ob-tabular">${fmt.sar(total, locale)}</span></div>
			</div>
			<div style="display:flex;gap:var(--ts-space-2);flex-wrap:wrap">
				<a class="ob-btn ob-btn--solid ob-btn--lg" style="flex:1" href="index.html">${esc(bm.ui.launchCta)}</a>
				<a class="ob-btn ob-btn--outline ob-btn--lg" href="menu-burgers-en-light.html">${esc(bm.ui.startNew)}</a>
			</div>
		</div>`;
	} else if (mode === "customise") {
		const item = bm.items[0];
		const opts = bm.options;
		const renderSegGroup = (key, group, def) => `
			<div class="ob-opt-group">
				<span class="ob-opt-label">${esc(group.label)}</span>
				<div class="ob-seg" role="group" aria-label="${esc(group.label)}">
					${group.choices
						.map(
							(ch) =>
								`<button type="button" class="ob-seg__btn" aria-pressed="${ch.id === def}" data-opt-key="${key}" data-opt-val="${ch.id}" data-opt-delta="${ch.delta ?? 0}">${esc(ch.label)}</button>`,
						)
						.join("")}
				</div>
			</div>`;

		const toppingsHtml = opts.toppings
			.map((t) => {
				const on = item.defaults.toppings.includes(t.id);
				return `
				<div class="ob-topping-row">
					<span>${esc(t.label)}${t.delta ? ` (+${fmt.sar(t.delta, locale)})` : ""}</span>
					<button type="button" class="ob-switch" role="switch" aria-checked="${on}" aria-label="${esc(t.label)}" data-topping="${t.id}" data-topping-delta="${t.delta}">
						<span class="ob-switch__thumb"></span>
					</button>
				</div>`;
			})
			.join("");

		mainContent = `
		<div class="ob-kiosk-layout">
			<section class="ob-sheet-panel">
				<div class="ob-sheet-hero">
					<img id="ob-cust-photo" src="${item.photo}" data-default-photo="${item.photo}" data-triple-photo="${item.triplePhoto}" alt="${esc(item.name)}">
				</div>
				<div class="ob-sheet-body">
					<div style="display:flex;align-items:baseline;justify-content:space-between;gap:var(--ts-space-3)">
						<div>
							<h1 class="ob-page-title">${esc(item.name)}</h1>
							<p class="ob-page-sub">${esc(item.tagline)}</p>
						</div>
						<span class="ob-page-title ob-tabular" id="ob-cust-price">${fmt.sar(item.price, locale)}</span>
					</div>
					${renderSegGroup("patties", opts.patties, item.defaults.patties)}
					${renderSegGroup("cheese", opts.cheese, item.defaults.cheese)}
					${renderSegGroup("heat", opts.heat, item.defaults.heat)}
					${renderSegGroup("bun", opts.bun, item.defaults.bun)}
					<div class="ob-opt-group">
						<span class="ob-opt-label">${esc(opts.toppingsLabel)}</span>
						<div class="ob-topping-grid">${toppingsHtml}</div>
					</div>
					<div style="display:flex;gap:var(--ts-space-2);padding-block-start:var(--ts-space-2)">
						<a class="ob-btn ob-btn--solid ob-btn--lg" style="flex:1" href="menu-burgers-en-light.html">${esc(bm.ui.addToOrder)} · <span id="ob-cust-btn-price">${fmt.sar(item.price, locale)}</span></a>
						<a class="ob-btn ob-btn--outline ob-btn--lg" href="menu-burgers-en-light.html">Cancel</a>
					</div>
				</div>
			</section>
			${renderOrderSummary()}
		</div>`;
	} else {
		// Menu grid + Order summary
		const cardsHtml = bm.items
			.map(
				(it) => `
			<article class="ob-item-card" data-cat="${it.category}">
				<div class="ob-item-card__media">
					<img src="${it.photo}" alt="${esc(it.name)}">
					${it.badge ? `<span class="ob-badge ob-badge--photo-success ob-item-card__badge">${esc(it.badge)}</span>` : ""}
				</div>
				<div class="ob-item-card__body">
					<div class="ob-item-card__top">
						<h3 class="ob-item-card__name">${esc(it.name)}</h3>
						<span class="ob-item-card__price">${fmt.sar(it.price, locale)}</span>
					</div>
					<p class="ob-item-card__desc">${esc(it.tagline)}</p>
					<div class="ob-item-card__actions">
						${
							it.customisable
								? `<a class="ob-btn ob-btn--soft" style="flex:1" href="menu-burgers-customise-en-light.html">${esc(bm.ui.customise)}</a>`
								: ""
						}
						<button type="button" class="ob-btn ob-btn--solid" style="flex:1">${icon("plus", { size: 13 })} ${esc(bm.ui.add)}</button>
					</div>
				</div>
			</article>`,
			)
			.join("");

		mainContent = `
		<div class="ob-page-head">
			<div>
				<h1 class="ob-page-title">${esc(bm.brand)}</h1>
				<p class="ob-page-sub">${esc(bm.subtitle)}</p>
			</div>
			<div class="ob-page-actions">
				<div class="ob-seg" role="tablist" aria-label="Menu categories">
					${bm.categories
						.map(
							(cat, i) =>
								`<button type="button" class="ob-seg__btn" role="tab" aria-selected="${i === 0}" data-cat-tab="${cat.id}">${esc(cat.label)}</button>`,
						)
						.join("")}
					<button type="button" class="ob-seg__btn" role="tab" aria-selected="false" data-cat-tab="all">${esc(locale === "ar" ? "الكل" : "All")}</button>
				</div>
			</div>
		</div>
		<div class="ob-kiosk-layout">
			<div class="ob-menu-grid" id="ob-menu-grid">${cardsHtml}</div>
			${renderOrderSummary()}
		</div>`;
	}

	const body = `
	<div class="ob-shell">
		${renderTopbar({ locale, theme })}
		<main class="ob-main">
			${renderProgressTrack({ locale, activeIndex: stageIdx, live: false })}
			${mainContent}
		</main>
	</div>`;

	const script = `${SHARED_SCRIPT}
// Category tabs
const tabs = document.querySelectorAll('[data-cat-tab]');
if (tabs.length) {
	function showCat(cat) {
		document.querySelectorAll('[data-cat]').forEach(card => {
			card.hidden = cat !== 'all' && card.dataset.cat !== cat;
		});
		tabs.forEach(t => t.setAttribute('aria-selected', String(t.dataset.catTab === cat)));
	}
	tabs.forEach(t => t.addEventListener('click', () => showCat(t.dataset.catTab)));
	showCat('burgers');
}
// Order summary quantity steppers
const orderList = document.getElementById('ob-order-list');
if (orderList) {
	const sarFmt = new Intl.NumberFormat('${locale === "ar" ? "ar-EG-u-nu-arab" : "en-US"}', { style: 'currency', currency: 'SAR', maximumFractionDigits: 2 });
	function recalc() {
		let sub = 0; let count = 0;
		orderList.querySelectorAll('.ob-order-row').forEach(r => {
			const q = Number(r.querySelector('[data-qty-val]').textContent);
			sub += q * Number(r.dataset.linePrice);
			count += q;
		});
		const vat = Number((sub * 0.15).toFixed(2));
		document.getElementById('ob-sub').textContent = sarFmt.format(sub);
		document.getElementById('ob-vat').textContent = sarFmt.format(vat);
		document.getElementById('ob-tot').textContent = sarFmt.format(sub + vat);
		document.getElementById('ob-cart-count').textContent = String(count);
	}
	orderList.querySelectorAll('[data-qty-delta]').forEach(btn => {
		btn.addEventListener('click', () => {
			const span = btn.parentElement.querySelector('[data-qty-val]');
			const next = Math.max(0, Number(span.textContent) + Number(btn.dataset.qtyDelta));
			span.textContent = String(next);
			recalc();
		});
	});
}
// Customise sheet live price + triple bacon photo swap
const custPriceEl = document.getElementById('ob-cust-price');
if (custPriceEl) {
	const base = 34;
	const sarFmt = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'SAR', maximumFractionDigits: 0 });
	function updateCust() {
		let delta = 0;
		let isTriple = false;
		let hasBacon = false;
		document.querySelectorAll('[data-opt-key][aria-pressed="true"]').forEach(b => {
			delta += Number(b.dataset.optDelta || 0);
			if (b.dataset.optKey === 'patties' && b.dataset.optVal === 'triple') isTriple = true;
		});
		document.querySelectorAll('[data-topping]').forEach(sw => {
			if (sw.getAttribute('aria-checked') === 'true') {
				delta += Number(sw.dataset.toppingDelta || 0);
				if (sw.dataset.topping === 'bacon') hasBacon = true;
			}
		});
		const formatted = sarFmt.format(base + delta);
		custPriceEl.textContent = formatted;
		const btnP = document.getElementById('ob-cust-btn-price');
		if (btnP) btnP.textContent = formatted;
		const img = document.getElementById('ob-cust-photo');
		if (img) img.src = (isTriple && hasBacon) ? img.dataset.triplePhoto : img.dataset.defaultPhoto;
	}
	document.querySelectorAll('[data-opt-key]').forEach(b => {
		b.addEventListener('click', () => {
			const key = b.dataset.optKey;
			document.querySelectorAll('[data-opt-key="' + key + '"]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
			updateCust();
		});
	});
	document.querySelectorAll('[data-topping]').forEach(sw => {
		sw.addEventListener('click', () => {
			sw.setAttribute('aria-checked', String(sw.getAttribute('aria-checked') !== 'true'));
			updateCust();
		});
	});
}
`;

	return htmlDoc({
		title:
			mode === "customise"
				? "Onboarding demo — Customise burger"
				: mode === "checkout"
					? "Onboarding demo — Order confirmed"
					: locale === "ar"
						? "عرض تعريفي — قائمة البرجر"
						: "Onboarding demo — Burgers menu",
		locale,
		theme,
		css: ONBOARDING_CSS,
		body,
		script,
		phone,
	});
}

export function buildCafeMenuPage() {
	const cm = CAFE_MENU;
	const matcha = cm.items[0];
	const cardsHtml = cm.items
		.map(
			(it) => `
		<article class="ob-item-card">
			<div class="ob-item-card__media"><img src="${it.photo}" alt="${esc(it.name)}"></div>
			<div class="ob-item-card__body">
				<div class="ob-item-card__top">
					<h3 class="ob-item-card__name">${esc(it.name)}</h3>
					<span class="ob-item-card__price">${fmt.sar(it.price, "en")}</span>
				</div>
				<p class="ob-item-card__desc">${esc(it.tagline)}</p>
				<div class="ob-item-card__actions">
					<button type="button" class="ob-btn ob-btn--soft" style="flex:1">Customise</button>
					<button type="button" class="ob-btn ob-btn--solid" style="flex:1">${icon("plus", { size: 13 })} Add</button>
				</div>
			</div>
		</article>`,
		)
		.join("");

	const renderOpt = (key, grp, def) => `
		<div class="ob-opt-group">
			<span class="ob-opt-label">${esc(grp.label)}</span>
			<div class="ob-seg" role="group" aria-label="${esc(grp.label)}">
				${grp.choices
					.map(
						(ch) =>
							`<button type="button" class="ob-seg__btn" aria-pressed="${ch.id === def}" data-cafe-opt="${key}" data-delta="${ch.delta ?? 0}">${esc(ch.label)}</button>`,
					)
					.join("")}
			</div>
		</div>`;

	const body = `
	<div class="ob-shell">
		${renderTopbar({ locale: "en" })}
		<main class="ob-main">
			${renderProgressTrack({ locale: "en", activeIndex: 3, live: false })}
			<div class="ob-page-head">
				<div>
					<h1 class="ob-page-title">${esc(cm.brand)}</h1>
					<p class="ob-page-sub">${esc(cm.subtitle)}</p>
				</div>
				<div class="ob-page-actions">
					<a class="ob-btn ob-btn--outline" href="menu-burgers-en-light.html">Burgers</a>
					<a class="ob-btn ob-btn--outline" href="menu-cantina-en-light.html">Cantina</a>
				</div>
			</div>
			<div class="ob-kiosk-layout">
				<div class="ob-menu-grid">${cardsHtml}</div>
				<aside class="ob-sheet-panel ob-order-card">
					<div class="ob-sheet-hero"><img src="${matcha.photo}" alt="${esc(matcha.name)}"></div>
					<div class="ob-sheet-body">
						<div style="display:flex;align-items:baseline;justify-content:space-between;gap:var(--ts-space-2)">
							<h2 class="ob-card__title">${esc(matcha.name)}</h2>
							<span class="ob-card__title ob-tabular" id="ob-cafe-price">${fmt.sar(25, "en")}</span>
						</div>
						${renderOpt("temp", cm.options.temp, matcha.defaults.temp)}
						${renderOpt("milk", cm.options.milk, matcha.defaults.milk)}
						${renderOpt("sugar", cm.options.sugar, matcha.defaults.sugar)}
						${renderOpt("caffeine", cm.options.caffeine, matcha.defaults.caffeine)}
						<button type="button" class="ob-btn ob-btn--solid ob-btn--lg" style="inline-size:100%">Add to order · <span id="ob-cafe-btn-p">${fmt.sar(25, "en")}</span></button>
					</div>
				</aside>
			</div>
		</main>
	</div>`;

	const script = `${SHARED_SCRIPT}
const sarFmt = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'SAR', maximumFractionDigits: 0 });
document.querySelectorAll('[data-cafe-opt]').forEach(btn => {
	btn.addEventListener('click', () => {
		const k = btn.dataset.cafeOpt;
		document.querySelectorAll('[data-cafe-opt="' + k + '"]').forEach(x => x.setAttribute('aria-pressed', String(x === btn)));
		let total = 22;
		document.querySelectorAll('[data-cafe-opt][aria-pressed="true"]').forEach(x => { total += Number(x.dataset.delta || 0); });
		document.getElementById('ob-cafe-price').textContent = sarFmt.format(total);
		document.getElementById('ob-cafe-btn-p').textContent = sarFmt.format(total);
	});
});`;

	return htmlDoc({
		title: "Onboarding demo — Café menu",
		locale: "en",
		theme: "light",
		css: ONBOARDING_CSS,
		body,
		script,
	});
}

export function buildCantinaMenuPage() {
	const ct = CANTINA_MENU;
	const mole = ct.items[3];

	const cardsHtml = ct.items
		.map((it) => {
			// Default filter: Halal active -> Birria (pork) & Tres Leches (alcohol) show exclusion badge
			const excludedHalal = it.containsPork || it.containsAlcohol;
			const reason = it.containsPork
				? "Contains pork"
				: it.containsAlcohol
					? "Contains alcohol"
					: "";
			return `
			<article class="ob-item-card${excludedHalal ? " ob-item-card--excluded" : ""}" data-cantina-card data-pork="${it.containsPork}" data-alcohol="${it.containsAlcohol}" data-kosher="${it.isKosher}" data-vegan="${it.isVegan}" data-allergens="${it.allergens.join(",")}">
				<div class="ob-item-card__media">
					<img src="${it.photo}" alt="${esc(it.name)}">
					<span class="ob-badge ob-badge--photo-danger ob-item-card__badge" data-excl-badge ${excludedHalal ? "" : "hidden"}>${esc(reason)}</span>
				</div>
				<div class="ob-item-card__body">
					<div class="ob-item-card__top">
						<h3 class="ob-item-card__name">${esc(it.name)}</h3>
						<span class="ob-item-card__price">${fmt.sar(it.price, "en")}</span>
					</div>
					<p class="ob-item-card__desc">${esc(it.tagline)}</p>
					<div style="display:flex;flex-wrap:wrap;gap:var(--ts-space-1)">
						<span class="ob-badge">${esc(it.category)}</span>
						${it.allergens.length === 0 ? `<span class="ob-badge ob-badge--success">Allergen-free</span>` : it.allergens.map((a) => `<span class="ob-badge ob-badge--warning">${esc(a)}</span>`).join("")}
					</div>
					<div class="ob-item-card__actions">
						<button type="button" class="ob-btn ob-btn--soft" style="flex:1">Customise</button>
						<button type="button" class="ob-btn ob-btn--solid" style="flex:1">${icon("plus", { size: 13 })} Add</button>
					</div>
				</div>
			</article>`;
		})
		.join("");

	const body = `
	<div class="ob-shell">
		${renderTopbar({ locale: "en" })}
		<main class="ob-main">
			${renderProgressTrack({ locale: "en", activeIndex: 3, live: false })}
			<div class="ob-page-head">
				<div>
					<h1 class="ob-page-title">${esc(ct.brand)}</h1>
					<p class="ob-page-sub">${esc(ct.subtitle)}</p>
				</div>
				<div class="ob-page-actions">
					<a class="ob-btn ob-btn--outline" href="menu-burgers-en-light.html">Burgers</a>
					<a class="ob-btn ob-btn--outline" href="menu-cafe-en-light.html">Café</a>
				</div>
			</div>

			<section class="ob-card" style="margin-block-end:var(--ts-space-4);padding:var(--ts-space-4)">
				<div style="display:flex;flex-direction:column;gap:var(--ts-space-3)">
					<div style="display:flex;align-items:center;gap:var(--ts-space-2);flex-wrap:wrap">
						<span class="ob-opt-label" style="min-inline-size:4.5rem">Dietary</span>
						${ct.dietaryFilters
							.map(
								(f) =>
									`<button type="button" class="ob-chip-btn${f.id === "halal" ? " ob-chip-btn--selected" : ""}" style="padding-block:var(--ts-space-1);font-size:var(--ts-text-xs-font-size)" aria-pressed="${f.id === "halal"}" data-diet="${f.id}">${esc(f.label)}</button>`,
							)
							.join("")}
					</div>
					<div style="display:flex;align-items:center;gap:var(--ts-space-2);flex-wrap:wrap">
						<span class="ob-opt-label" style="min-inline-size:4.5rem">Allergens</span>
						${ct.allergenFilters
							.map(
								(f) =>
									`<button type="button" class="ob-chip-btn" style="padding-block:var(--ts-space-1);font-size:var(--ts-text-xs-font-size)" aria-pressed="false" data-allergen="${f.id}">${esc(f.label)}</button>`,
							)
							.join("")}
					</div>
				</div>
			</section>

			<div class="ob-kiosk-layout">
				<div class="ob-menu-grid">${cardsHtml}</div>
				<aside class="ob-sheet-panel ob-order-card">
					<div class="ob-sheet-hero"><img src="${mole.photo}" alt="${esc(mole.name)}"></div>
					<div class="ob-sheet-body">
						<div style="display:flex;align-items:baseline;justify-content:space-between;gap:var(--ts-space-2)">
							<h2 class="ob-card__title">${esc(mole.name)}</h2>
							<span class="ob-card__title ob-tabular">${fmt.sar(mole.price, "en")}</span>
						</div>
						<div style="padding:var(--ts-space-3);border-radius:var(--ts-radius-lg);background:var(--ts-warning-surface);color:var(--ts-warning-surface-text);font-size:var(--ts-text-xs-font-size)">
							${esc(mole.note)}
						</div>
						<div class="ob-opt-group">
							<span class="ob-opt-label">Spice level</span>
							<div class="ob-seg" role="group" aria-label="Spice level">
								<button type="button" class="ob-seg__btn" aria-pressed="false" data-spice>Mild</button>
								<button type="button" class="ob-seg__btn" aria-pressed="true" data-spice>Medium</button>
								<button type="button" class="ob-seg__btn" aria-pressed="false" data-spice>Spicy</button>
							</div>
						</div>
						<div class="ob-topping-row">
							<span>Extra corn tortillas</span>
							<button type="button" class="ob-switch" role="switch" aria-checked="true" aria-label="Extra corn tortillas" data-toggle-switch>
								<span class="ob-switch__thumb"></span>
							</button>
						</div>
						<button type="button" class="ob-btn ob-btn--solid ob-btn--lg" style="inline-size:100%">Add to order · ${fmt.sar(mole.price, "en")}</button>
					</div>
				</aside>
			</div>
		</main>
	</div>`;

	const script = `${SHARED_SCRIPT}
const activeDiet = new Set(['halal']);
const activeAllergens = new Set();
function applyCantinaFilters() {
	document.querySelectorAll('[data-cantina-card]').forEach(card => {
		const reasons = [];
		const pork = card.dataset.pork === 'true';
		const alc = card.dataset.alcohol === 'true';
		const kosher = card.dataset.kosher === 'true';
		const vegan = card.dataset.vegan === 'true';
		const alls = card.dataset.allergens ? card.dataset.allergens.split(',') : [];
		if (activeDiet.has('halal') && (pork || alc)) reasons.push(pork ? 'Contains pork' : 'Contains alcohol');
		if (activeDiet.has('no_pork') && pork) reasons.push('Contains pork');
		if (activeDiet.has('no_alcohol') && alc) reasons.push('Contains alcohol');
		if (activeDiet.has('kosher') && !kosher) reasons.push('Not kosher');
		if (activeDiet.has('vegan') && !vegan) reasons.push('Not vegan');
		activeAllergens.forEach(a => { if (alls.includes(a)) reasons.push('Contains ' + a); });
		const badge = card.querySelector('[data-excl-badge]');
		card.classList.toggle('ob-item-card--excluded', reasons.length > 0);
		badge.hidden = reasons.length === 0;
		if (reasons.length) badge.textContent = reasons[0];
	});
}
document.querySelectorAll('[data-diet]').forEach(btn => {
	btn.addEventListener('click', () => {
		const id = btn.dataset.diet;
		if (activeDiet.has(id)) activeDiet.delete(id); else activeDiet.add(id);
		const on = activeDiet.has(id);
		btn.setAttribute('aria-pressed', String(on));
		btn.classList.toggle('ob-chip-btn--selected', on);
		applyCantinaFilters();
	});
});
document.querySelectorAll('[data-allergen]').forEach(btn => {
	btn.addEventListener('click', () => {
		const id = btn.dataset.allergen;
		if (activeAllergens.has(id)) activeAllergens.delete(id); else activeAllergens.add(id);
		const on = activeAllergens.has(id);
		btn.setAttribute('aria-pressed', String(on));
		btn.classList.toggle('ob-chip-btn--selected', on);
		applyCantinaFilters();
	});
});
document.querySelectorAll('[data-spice]').forEach(btn => {
	btn.addEventListener('click', () => {
		document.querySelectorAll('[data-spice]').forEach(x => x.setAttribute('aria-pressed', String(x === btn)));
	});
});
`;

	return htmlDoc({
		title: "Onboarding demo — Cantina menu",
		locale: "en",
		theme: "light",
		css: ONBOARDING_CSS,
		body,
		script,
	});
}

// ============================================================================
// 5. Storyboard Flow & Index Pages
// ============================================================================

export function buildFlowStoryboardPage() {
	const cards = [
		{
			num: "01",
			agent: "petra",
			title: "Interview",
			sub: "3–4 calm questions with quick-reply chips, free-text composer, and honest fallback.",
			href: "interview-en-light.html",
			thumb: `
				<span class="ob-badge">Petra · Lead</span>
				<div style="background:var(--ts-surface);border-radius:var(--ts-radius-lg);padding:var(--ts-space-2);font-size:var(--ts-text-xs-font-size)">What kind of place are you opening?</div>
				<div style="background:var(--ts-primary-solid);color:var(--ts-text-inverse);border-radius:var(--ts-radius-lg);padding:var(--ts-space-2) var(--ts-space-2);font-size:var(--ts-text-xs-font-size);align-self:flex-end">Late-night smash burgers</div>`,
		},
		{
			num: "02",
			agent: "machu",
			title: "Live research",
			sub: "Machu streams live counts from maps, delivery apps and reviews while skeletons resolve.",
			href: "research-live-en-light.html",
			thumb: `
				<span class="ob-badge ob-badge--info">Machu · Running</span>
				<div style="font-size:var(--ts-text-xs-font-size);font-weight:600">1,240 reviews · 6 places</div>
				<div class="ob-skel" style="block-size:10px;inline-size:90%"></div>
				<div class="ob-skel" style="block-size:10px;inline-size:70%"></div>`,
		},
		{
			num: "03",
			agent: "machu",
			title: "Market report",
			sub: "Stylised Olaya map, competitor table, price chart, scatter plot, hours gap grid and 3 insight cards.",
			href: "research-en-light.html",
			thumb: `
				<span class="ob-badge ob-badge--success">0 open after 01:00</span>
				<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:4px">
					<span style="block-size:28px;border-radius:4px;background:var(--ob-chart-primary)"></span>
					<span style="block-size:28px;border-radius:4px;background:var(--ob-chart-primary);opacity:0.65"></span>
					<span style="block-size:28px;border-radius:4px;background:var(--ts-primary-solid)"></span>
				</div>
				<div style="font-size:var(--ts-text-xs-font-size);color:var(--ts-text-secondary)">Avg SAR 38 · Yours SAR 34</div>`,
		},
		{
			num: "04",
			agent: "angkor",
			title: "Website build",
			sub: "Angkor builds a one-page site live with research-tied “why” notes, desktop/mobile and EN/AR switches.",
			href: "website-done-en-light.html",
			thumb: `
				<span class="ob-badge ob-badge--discovery">Angkor · Website builder</span>
				<div style="background:var(--ts-surface);border:1px solid var(--ts-border-subtle);border-radius:var(--ts-radius-lg);padding:var(--ts-space-2);font-size:var(--ts-text-xs-font-size)">
					<strong>nightgriddle.sa</strong><br>
					<span style="color:var(--ts-text-secondary)">Open till 3 am — no one else is</span>
				</div>`,
		},
		{
			num: "05",
			agent: "alexandria",
			title: "Interactive menu",
			sub: "Tap-only kiosk with photos, customisation sheets, live SAR totals, checkout and 3 menu paths.",
			href: "menu-burgers-en-light.html",
			thumb: `
				<img src="photos/burgers-classic-smash.webp" alt="Classic Smash" style="inline-size:100%;block-size:74px;object-fit:cover;border-radius:var(--ts-radius-md)">
				<div style="display:flex;justify-content:space-between;font-size:var(--ts-text-xs-font-size);font-weight:600">
					<span>Classic Smash</span><span>SAR 34</span>
				</div>`,
		},
	];

	const body = `
	<div class="ob-shell">
		${renderTopbar({ locale: "en", showAgent: true })}
		<main class="ob-main">
			<div class="ob-page-head">
				<div>
					<h1 class="ob-page-title">Onboarding demo storyboard</h1>
					<p class="ob-page-sub">End-to-end scripted template: Petra interviews, Machu researches Olaya, Angkor builds the site, and the owner taps through the live menu.</p>
				</div>
				<div class="ob-page-actions">
					<a class="ob-btn ob-btn--solid" href="interview-en-light.html">Start from step 1</a>
					<a class="ob-btn ob-btn--outline" href="index.html">All 22 comps</a>
				</div>
			</div>

			${renderProgressTrack({ locale: "en", activeIndex: 1, live: false })}

			<div class="ob-story-grid">
				${cards
					.map(
						(cd) => `
				<a class="ob-story-card" href="${cd.href}">
					<div style="display:flex;align-items:center;justify-content:space-between">
						<span class="ob-badge ob-tabular">${cd.num}</span>
						${portrait(cd.agent, { size: 32, locale: "en" })}
					</div>
					<div class="ob-story-thumb">${cd.thumb}</div>
					<div>
						<h2 class="ob-card__title">${esc(cd.title)}</h2>
						<p class="ob-card__sub" style="margin-block-start:var(--ts-space-1)">${esc(cd.sub)}</p>
					</div>
				</a>`,
					)
					.join("")}
			</div>
		</main>
	</div>`;

	return htmlDoc({
		title: "Onboarding demo — Storyboard",
		locale: "en",
		theme: "light",
		css: ONBOARDING_CSS,
		body,
		script: SHARED_SCRIPT,
	});
}

export function buildIndexPage(manifest) {
	const groups = [
		{ title: "Overview", items: manifest.filter((m) => m.group === "overview") },
		{ title: "1. Interview & squad panel", items: manifest.filter((m) => m.group === "interview") },
		{ title: "2. Market research (centrepiece)", items: manifest.filter((m) => m.group === "research") },
		{ title: "3. Website build", items: manifest.filter((m) => m.group === "website") },
		{ title: "4. Interactive menus (tap only)", items: manifest.filter((m) => m.group === "menu") },
	];

	const sectionsHtml = groups
		.map(
			(g) => `
		<section style="margin-block-end:var(--ts-space-6)">
			<h2 class="ob-card__title" style="margin-block-end:var(--ts-space-3)">${esc(g.title)}</h2>
			<div class="ob-index-grid">
				${g.items
					.map(
						(item) => `
				<a class="ob-index-card" href="${item.file}">
					<div style="display:flex;align-items:center;justify-content:space-between;gap:var(--ts-space-2)">
						<span class="ob-index-card__title">${esc(item.title)}</span>
						<span class="ob-badge">${esc(item.tag)}</span>
					</div>
					<p class="ob-index-card__desc">${esc(item.note)}</p>
					<span class="ob-index-card__file">${esc(item.file)}</span>
				</a>`,
					)
					.join("")}
			</div>
		</section>`,
		)
		.join("");

	const body = `
	<div class="ob-shell">
		${renderTopbar({ locale: "en", showAgent: false })}
		<main class="ob-main">
			<div class="ob-page-head">
				<div>
					<h1 class="ob-page-title">Onboarding demo comps</h1>
					<p class="ob-page-sub">22 static HTML comps using @tensquads/ui tokens, IBM Plex Sans, v2 squadmate portraits, icons.ts and converted WebP menu photos.</p>
				</div>
				<div class="ob-page-actions">
					<a class="ob-btn ob-btn--solid" href="flow-en-light.html">Open storyboard</a>
				</div>
			</div>
			${sectionsHtml}
		</main>
	</div>`;

	return htmlDoc({
		title: "Onboarding demo — Comps index",
		locale: "en",
		theme: "light",
		css: ONBOARDING_CSS,
		body,
	});
}
