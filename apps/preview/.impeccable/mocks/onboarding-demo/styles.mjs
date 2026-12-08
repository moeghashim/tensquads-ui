// Onboarding demo comp stylesheet.
// Strictly --ts-* tokens and logical CSS properties. Supports LTR/RTL, light/dark, 1440/390.

export const ONBOARDING_CSS = `
/* ==========================================================================
   Onboarding Demo — Shared shell, tokens, motion (D36), surfaces (D51), type (D52)
   ========================================================================== */

:root,
[data-theme="light"] {
	--ob-chart-primary: var(--ts-purple-500);
	--ob-chart-soft: var(--ts-purple-50);
	--ob-chart-edge: var(--ts-purple-400);
	--ob-map-bg: var(--ts-surface-secondary);
	--ob-map-road: var(--ts-surface);
	--ob-map-block: var(--ts-alpha-05);
}

[data-theme="dark"] {
	--ob-chart-primary: var(--ts-purple-300);
	--ob-chart-soft: var(--ts-purple-a50);
	--ob-chart-edge: var(--ts-purple-300);
	--ob-map-bg: var(--ts-surface-secondary);
	--ob-map-road: var(--ts-alpha-08);
	--ob-map-block: var(--ts-alpha-04);
}

[hidden] {
	display: none !important;
}

.ob-ic {
	display: inline-block;
	flex: none;
	vertical-align: middle;
}
[dir="rtl"] .ob-ic--mirror {
	transform: scaleX(-1);
}
.ob-ic--fwd {
	transform: scaleX(-1);
}
[dir="rtl"] .ob-ic--fwd {
	transform: none;
}

.ob-tabular {
	font-variant-numeric: tabular-nums;
}

/* Squadmate v2 portraits (D56) */
.ob-portrait {
	position: relative;
	display: inline-grid;
	place-items: center;
	inline-size: var(--ob-psize, 40px);
	block-size: var(--ob-psize, 40px);
	border-radius: var(--ts-radius-full);
	background: var(--ts-surface-secondary);
	border: 1px solid var(--ts-border-subtle);
	flex: none;
}
.ob-portrait img {
	inline-size: 100%;
	block-size: 100%;
	border-radius: var(--ts-radius-full);
	object-fit: contain;
	padding: var(--ts-space-1);
	display: block;
}
.ob-portrait--crop img {
	object-fit: cover;
	object-position: 50% 24%;
	padding: 0;
}
.ob-portrait--full {
	background: transparent;
	border: 0;
	border-radius: 0;
}
.ob-portrait--full img {
	border-radius: 0;
	padding: 0;
	object-fit: contain;
}
.ob-portrait__state {
	position: absolute;
	inset-block-end: -1px;
	inset-inline-end: -1px;
	inline-size: 10px;
	block-size: 10px;
	border-radius: var(--ts-radius-full);
	border: 2px solid var(--ts-surface);
	background: var(--ts-text-tertiary);
}
.ob-portrait__state--running { background: var(--ts-info-solid); }
.ob-portrait__state--planning { background: var(--ts-discovery-solid); }
.ob-portrait__state--done { background: var(--ts-success-solid); }
.ob-portrait__state--waiting { background: var(--ts-warning-solid); }

@keyframes ob-bob {
	0%, 100% { transform: translateY(0); }
	50% { transform: translateY(-4px); }
}
.ob-portrait--anim {
	animation: ob-bob 1.4s var(--ts-ease-basic) infinite;
}

@keyframes ob-pulse-soft {
	0%, 100% { opacity: 0.45; }
	50% { opacity: 0.9; }
}

@media (prefers-reduced-motion: reduce) {
	.ob-portrait--anim {
		animation: ob-pulse-soft 2.4s ease-in-out infinite;
	}
	*, *::before, *::after {
		transition-duration: 0.01ms !important;
	}
}

/* Top bar: calm centered agent header + subtle meta */
.ob-shell {
	min-block-size: 100vh;
	display: flex;
	flex-direction: column;
	background: var(--ts-canvas);
}

.ob-topbar {
	position: sticky;
	inset-block-start: 0;
	z-index: 30;
	display: grid;
	grid-template-columns: 1fr auto 1fr;
	align-items: center;
	gap: var(--ts-space-3);
	padding-block: var(--ts-space-3);
	padding-inline: var(--ts-space-6);
	background: var(--ts-canvas);
	border-block-end: 1px solid var(--ts-border-subtle);
}

.ob-topbar__start {
	display: flex;
	align-items: center;
	gap: var(--ts-space-2);
	min-inline-size: 0;
}
.ob-topbar__end {
	display: flex;
	align-items: center;
	justify-content: flex-end;
	gap: var(--ts-space-2);
	min-inline-size: 0;
}

.ob-brand-link {
	display: inline-flex;
	align-items: center;
	gap: var(--ts-space-2);
	color: var(--ts-text-emphasis);
	text-decoration: none;
	font-size: var(--ts-text-sm-font-size);
	font-weight: 500;
	padding: var(--ts-space-1) var(--ts-space-2);
	border-radius: var(--ts-radius-md);
}
.ob-brand-link:hover { background: var(--ts-ghost-hover); }
.ob-brand-link svg { inline-size: 20px; block-size: 20px; flex: none; }

/* Centered Petra agent pill (inspired by clip1208 pacing, tensquads look) */
.ob-agent-trigger-wrap {
	position: relative;
	display: flex;
	flex-direction: column;
	align-items: center;
}
.ob-agent-pill {
	display: inline-flex;
	align-items: center;
	gap: var(--ts-space-2);
	padding-block: var(--ts-space-1);
	padding-inline: var(--ts-space-2) var(--ts-space-3);
	border-radius: var(--ts-radius-full);
	background: var(--ts-surface);
	border: 1px solid var(--ts-border-subtle);
	box-shadow: var(--ts-shadow-100);
	color: var(--ts-text-emphasis);
	font-family: var(--ts-font-sans);
	font-size: var(--ts-text-sm-font-size);
	font-weight: 500;
	cursor: pointer;
	transition: background var(--ts-duration-basic) var(--ts-ease-basic);
}
.ob-agent-pill:hover { background: var(--ts-surface-secondary); }
.ob-agent-pill:focus-visible { outline: 2px solid var(--ts-ring); outline-offset: 2px; }
.ob-agent-pill[aria-expanded="true"] .ob-agent-pill__chev { transform: rotate(180deg); }

/* Squad panel popover */
.ob-squad-panel {
	position: absolute;
	inset-block-start: calc(100% + var(--ts-space-2));
	inset-inline-start: 50%;
	transform: translateX(-50%);
	inline-size: min(26rem, calc(100vw - var(--ts-space-8)));
	background: var(--ts-panel);
	border: 1px solid var(--ts-border);
	border-radius: var(--ts-radius-2xl);
	box-shadow: var(--ts-shadow-overlay);
	padding: var(--ts-space-4);
	z-index: 40;
	text-align: start;
}
[dir="rtl"] .ob-squad-panel {
	transform: translateX(50%);
}
.ob-squad-panel[hidden] { display: none; }
.ob-squad-panel--static {
	position: static;
	transform: none;
	margin-inline: auto;
	margin-block-end: var(--ts-space-6);
}
[dir="rtl"] .ob-squad-panel--static { transform: none; }

.ob-squad-section + .ob-squad-section {
	margin-block-start: var(--ts-space-4);
	padding-block-start: var(--ts-space-4);
	border-block-start: 1px solid var(--ts-border-subtle);
}
.ob-squad-section__head {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: var(--ts-space-2);
	margin-block-end: var(--ts-space-3);
}
.ob-squad-section__title {
	margin: 0;
	font-size: var(--ts-text-xs-font-size);
	line-height: var(--ts-text-xs-line-height);
	font-weight: 600;
	color: var(--ts-text-secondary);
}
.ob-squad-list {
	display: flex;
	flex-direction: column;
	gap: var(--ts-space-2);
}
.ob-squad-row {
	display: flex;
	align-items: center;
	gap: var(--ts-space-3);
	padding: var(--ts-space-3) var(--ts-space-3);
	border-radius: var(--ts-radius-xl);
	background: var(--ts-surface-secondary);
}
.ob-squad-row__body { flex: 1; min-inline-size: 0; }
.ob-squad-row__title {
	font-size: var(--ts-text-sm-font-size);
	font-weight: 500;
	color: var(--ts-text-emphasis);
}
.ob-squad-row__meta {
	font-size: var(--ts-text-xs-font-size);
	color: var(--ts-text-secondary);
	margin-block-start: var(--ts-space-1);
}
.ob-squad-icon-tile {
	inline-size: 32px;
	block-size: 32px;
	border-radius: var(--ts-radius-lg);
	background: var(--ts-surface);
	border: 1px solid var(--ts-border-subtle);
	display: grid;
	place-items: center;
	color: var(--ts-text-secondary);
	flex: none;
}

/* Switch control (matches library Switch tokens) */
.ob-switch {
	position: relative;
	display: inline-flex;
	align-items: center;
	inline-size: 36px;
	block-size: 20px;
	padding: 2px;
	border: 0;
	border-radius: var(--ts-radius-full);
	background: var(--ts-switch-track);
	cursor: pointer;
	flex: none;
	transition: background var(--ts-duration-basic) var(--ts-ease-basic);
}
.ob-switch[aria-checked="true"] { background: var(--ts-switch-track-checked); }
.ob-switch:focus-visible { outline: 2px solid var(--ts-ring); outline-offset: 2px; }
.ob-switch__thumb {
	inline-size: 16px;
	block-size: 16px;
	border-radius: var(--ts-radius-full);
	background: var(--ts-switch-thumb);
	box-shadow: var(--ts-shadow-switch-thumb);
	transition: transform var(--ts-duration-basic) var(--ts-ease-basic);
}
.ob-switch[aria-checked="true"] .ob-switch__thumb { transform: translateX(16px); }
[dir="rtl"] .ob-switch[aria-checked="true"] .ob-switch__thumb { transform: translateX(-16px); }

/* Main page container */
.ob-main {
	inline-size: 100%;
	max-inline-size: 76rem;
	margin-inline: auto;
	padding-block: var(--ts-space-6) var(--ts-space-12);
	padding-inline: var(--ts-space-6);
	flex: 1;
}
.ob-main--narrow {
	max-inline-size: 48rem;
}

/* Progress track card (stays visible across stages) */
.ob-track-card {
	background: var(--ts-surface);
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-2xl);
	box-shadow: var(--ts-shadow-100);
	padding: var(--ts-space-4) var(--ts-space-5);
	margin-block-end: var(--ts-space-6);
}
.ob-track-head {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: var(--ts-space-3);
	flex-wrap: wrap;
	margin-block-end: var(--ts-space-3);
}
.ob-track-stage-title {
	margin: 0;
	font-size: var(--ts-text-sm-font-size);
	line-height: var(--ts-text-sm-line-height);
	font-weight: 600;
	color: var(--ts-text-emphasis);
}
.ob-track-steps {
	display: grid;
	grid-template-columns: repeat(5, minmax(0, 1fr));
	gap: var(--ts-space-2);
	position: relative;
}
.ob-track-step {
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: var(--ts-space-2);
	text-align: center;
	min-inline-size: 0;
	position: relative;
	text-decoration: none;
	color: inherit;
	padding-block: var(--ts-space-1);
	border-radius: var(--ts-radius-lg);
}
.ob-track-step:hover { background: var(--ts-ghost-hover); }
.ob-track-step__rail {
	inline-size: 100%;
	block-size: 4px;
	border-radius: var(--ts-radius-full);
	background: var(--ts-border);
	overflow: hidden;
}
.ob-track-step__fill {
	block-size: 100%;
	inline-size: 0;
	border-radius: var(--ts-radius-full);
	background: var(--ts-primary-solid);
}
.ob-track-step--done .ob-track-step__fill { inline-size: 100%; }
.ob-track-step--active .ob-track-step__fill { inline-size: 62%; background: var(--ob-chart-primary); }
.ob-track-step__label {
	font-size: var(--ts-text-xs-font-size);
	line-height: var(--ts-text-xs-line-height);
	color: var(--ts-text-secondary);
	font-weight: 500;
}
.ob-track-step--active .ob-track-step__label,
.ob-track-step--done .ob-track-step__label {
	color: var(--ts-text-emphasis);
}
.ob-track-step--upcoming .ob-portrait {
	opacity: 0.45;
}

/* Section / page headings (D52 Compact scale: 24 / 14 / 12) */
.ob-page-head {
	display: flex;
	align-items: flex-start;
	justify-content: space-between;
	gap: var(--ts-space-4);
	flex-wrap: wrap;
	margin-block-end: var(--ts-space-5);
}
.ob-page-title {
	margin: 0;
	font-size: var(--ts-heading-lg-font-size);
	line-height: var(--ts-heading-lg-line-height);
	font-weight: 600;
	letter-spacing: var(--ts-heading-lg-letter-spacing);
	color: var(--ts-text-emphasis);
}
.ob-page-sub {
	margin: var(--ts-space-1) 0 0;
	font-size: var(--ts-text-sm-font-size);
	line-height: var(--ts-text-sm-line-height);
	color: var(--ts-text-secondary);
}
.ob-page-actions {
	display: flex;
	align-items: center;
	gap: var(--ts-space-2);
	flex-wrap: wrap;
}

/* Cards (D51) */
.ob-card {
	background: var(--ts-surface);
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-2xl);
	box-shadow: var(--ts-shadow-100);
	padding: var(--ts-space-5);
	min-inline-size: 0;
}
.ob-card--flush { padding: 0; overflow: hidden; }
.ob-card__head {
	display: flex;
	align-items: flex-start;
	justify-content: space-between;
	gap: var(--ts-space-3);
	flex-wrap: wrap;
	margin-block-end: var(--ts-space-4);
}
.ob-card__title {
	margin: 0;
	font-size: var(--ts-text-sm-font-size);
	line-height: var(--ts-text-sm-line-height);
	font-weight: 600;
	color: var(--ts-text-emphasis);
}
.ob-card__sub {
	margin: var(--ts-space-1) 0 0;
	font-size: var(--ts-text-xs-font-size);
	line-height: var(--ts-text-xs-line-height);
	color: var(--ts-text-secondary);
}

/* Badges */
.ob-badge {
	display: inline-flex;
	align-items: center;
	gap: var(--ts-space-1);
	padding-block: var(--ts-space-1);
	padding-inline: var(--ts-space-2);
	border-radius: var(--ts-radius-full);
	font-size: var(--ts-text-xs-font-size);
	line-height: var(--ts-text-xs-line-height);
	font-weight: 500;
	background: var(--ts-surface-secondary);
	color: var(--ts-text-secondary);
	border: 1px solid var(--ts-border-subtle);
	white-space: nowrap;
}
.ob-badge--success { background: var(--ts-success-surface); color: var(--ts-success-surface-text); border-color: transparent; }
.ob-badge--info { background: var(--ts-info-surface); color: var(--ts-info-surface-text); border-color: transparent; }
.ob-badge--warning { background: var(--ts-warning-surface); color: var(--ts-warning-surface-text); border-color: transparent; }
.ob-badge--danger { background: var(--ts-danger-surface); color: var(--ts-danger-surface-text); border-color: transparent; }
.ob-badge--discovery { background: var(--ts-discovery-surface); color: var(--ts-discovery-surface-text); border-color: transparent; }

/* Buttons */
.ob-btn {
	display: inline-flex;
	align-items: center;
	justify-content: center;
	gap: var(--ts-space-2);
	min-block-size: var(--ts-control-sm);
	padding-block: var(--ts-space-2);
	padding-inline: var(--ts-space-4);
	border-radius: var(--ts-radius-lg);
	border: 1px solid transparent;
	font-family: var(--ts-font-sans);
	font-size: var(--ts-text-sm-font-size);
	line-height: var(--ts-text-sm-line-height);
	font-weight: 500;
	text-decoration: none;
	cursor: pointer;
	transition: background var(--ts-duration-basic) var(--ts-ease-basic), transform var(--ts-duration-press) var(--ts-ease-pop);
}
.ob-btn:active { transform: scale(0.97); }
.ob-btn:focus-visible { outline: 2px solid var(--ts-ring); outline-offset: 2px; }
.ob-btn--solid { background: var(--ts-primary-solid); color: var(--ts-text-inverse); }
.ob-btn--solid:hover { background: var(--ts-primary-solid-hover); }
.ob-btn--soft { background: var(--ts-primary-soft); color: var(--ts-text-emphasis); }
.ob-btn--soft:hover { background: var(--ts-primary-soft-hover); }
.ob-btn--outline { background: var(--ts-surface); color: var(--ts-text-emphasis); border-color: var(--ts-primary-outline-border); }
.ob-btn--outline:hover { background: var(--ts-ghost-hover); }
.ob-btn--ghost { background: transparent; color: var(--ts-text-secondary); }
.ob-btn--ghost:hover { background: var(--ts-ghost-hover); color: var(--ts-text-emphasis); }
.ob-btn--pill { border-radius: var(--ts-radius-full); }
.ob-btn--lg { min-block-size: var(--ts-control-md); padding-inline: var(--ts-space-4); }

/* Segmented control */
.ob-seg {
	display: inline-flex;
	align-items: center;
	gap: var(--ts-space-1);
	padding: var(--ts-space-1);
	border-radius: var(--ts-radius-lg);
	background: var(--ts-segmented-track);
	flex-wrap: wrap;
}
.ob-seg__btn {
	border: 0;
	background: transparent;
	color: var(--ts-text-secondary);
	font-family: var(--ts-font-sans);
	font-size: var(--ts-text-xs-font-size);
	line-height: var(--ts-text-xs-line-height);
	font-weight: 500;
	padding-block: var(--ts-space-2);
	padding-inline: var(--ts-space-3);
	border-radius: var(--ts-radius-md);
	cursor: pointer;
	display: inline-flex;
	align-items: center;
	gap: var(--ts-space-1);
}
.ob-seg__btn:focus-visible { outline: 2px solid var(--ts-ring); outline-offset: 2px; }
.ob-seg__btn[aria-pressed="true"],
.ob-seg__btn[aria-selected="true"] {
	background: var(--ts-segmented-thumb);
	color: var(--ts-text-emphasis);
	box-shadow: var(--ts-shadow-100);
}

/* ==========================================================================
   Stage 1: Calm Interview Chat
   ========================================================================== */
.ob-chat-log {
	display: flex;
	flex-direction: column;
	gap: var(--ts-space-4);
	margin-block-end: var(--ts-space-6);
}
.ob-turn {
	display: flex;
	align-items: flex-start;
	gap: var(--ts-space-3);
}
.ob-turn--user {
	justify-content: flex-end;
}
.ob-bubble-agent {
	background: var(--ts-surface);
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-2xl);
	box-shadow: var(--ts-shadow-100);
	padding: var(--ts-space-4) var(--ts-space-5);
	max-inline-size: min(100%, 40rem);
	color: var(--ts-text);
}
.ob-bubble-agent p { margin: 0; }
.ob-bubble-agent p + p { margin-block-start: var(--ts-space-3); }
.ob-bubble-user {
	background: var(--ts-primary-solid);
	color: var(--ts-text-inverse);
	border-radius: var(--ts-radius-2xl);
	padding: var(--ts-space-3) var(--ts-space-4);
	max-inline-size: min(85%, 32rem);
}
.ob-chips-row {
	display: flex;
	flex-wrap: wrap;
	gap: var(--ts-space-2);
	margin-block-start: var(--ts-space-3);
}
.ob-chip-btn {
	display: inline-flex;
	align-items: center;
	gap: var(--ts-space-2);
	padding-block: var(--ts-space-2);
	padding-inline: var(--ts-space-4);
	border-radius: var(--ts-radius-full);
	background: var(--ts-surface);
	border: 1px solid var(--ts-border);
	color: var(--ts-text-emphasis);
	font-family: var(--ts-font-sans);
	font-size: var(--ts-text-sm-font-size);
	font-weight: 500;
	cursor: pointer;
	text-decoration: none;
}
.ob-chip-btn:hover { background: var(--ts-surface-secondary); border-color: var(--ts-border-strong); }
.ob-chip-btn:focus-visible { outline: 2px solid var(--ts-ring); outline-offset: 2px; }
.ob-chip-btn--selected {
	background: var(--ts-primary-solid);
	color: var(--ts-text-inverse);
	border-color: var(--ts-primary-solid);
}

.ob-fallback-grid {
	display: grid;
	grid-template-columns: repeat(3, minmax(0, 1fr));
	gap: var(--ts-space-3);
	margin-block-start: var(--ts-space-4);
}
.ob-fallback-card {
	display: flex;
	flex-direction: column;
	gap: var(--ts-space-1);
	padding: var(--ts-space-3);
	border-radius: var(--ts-radius-xl);
	background: var(--ts-surface-secondary);
	border: 1px solid var(--ts-border-subtle);
	text-decoration: none;
	color: inherit;
}
.ob-fallback-card:hover { background: var(--ts-ghost-hover); border-color: var(--ts-border); }
.ob-fallback-card strong { font-size: var(--ts-text-sm-font-size); font-weight: 600; color: var(--ts-text-emphasis); }
.ob-fallback-card span { font-size: var(--ts-text-xs-font-size); color: var(--ts-text-secondary); }

.ob-working-row {
	display: inline-flex;
	align-items: center;
	gap: var(--ts-space-2);
	color: var(--ts-text-secondary);
	font-size: var(--ts-text-sm-font-size);
	padding-inline-start: calc(32px + var(--ts-space-3));
}
.ob-working-dot {
	inline-size: 8px;
	block-size: 8px;
	border-radius: var(--ts-radius-full);
	background: var(--ob-chart-primary);
	animation: ob-pulse-soft 1.4s ease-in-out infinite;
}

.ob-composer {
	display: flex;
	align-items: center;
	gap: var(--ts-space-2);
	padding: var(--ts-space-2) var(--ts-space-2) var(--ts-space-2) var(--ts-space-4);
	background: var(--ts-surface);
	border: 1px solid var(--ts-border);
	border-radius: var(--ts-radius-full);
	box-shadow: var(--ts-shadow-100);
}
.ob-composer input {
	flex: 1;
	min-inline-size: 0;
	border: 0;
	background: transparent;
	color: var(--ts-text-emphasis);
	font-family: var(--ts-font-sans);
	font-size: var(--ts-text-sm-font-size);
	outline: none;
}
.ob-composer input::placeholder { color: var(--ts-text-tertiary); }
.ob-composer:focus-within { border-color: var(--ts-input-border-focus); outline: 2px solid var(--ts-ring); outline-offset: 2px; }
.ob-composer__send {
	inline-size: var(--ts-control-sm);
	block-size: var(--ts-control-sm);
	border-radius: var(--ts-radius-full);
	border: 0;
	background: var(--ts-primary-solid);
	color: var(--ts-text-inverse);
	display: grid;
	place-items: center;
	cursor: pointer;
	flex: none;
}

/* ==========================================================================
   Stage 3: Market Research (Centrepiece)
   ========================================================================== */
.ob-stat-grid {
	display: grid;
	grid-template-columns: repeat(4, minmax(0, 1fr));
	gap: var(--ts-space-4);
	margin-block-end: var(--ts-space-5);
}
.ob-stat {
	background: var(--ts-surface);
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-2xl);
	box-shadow: var(--ts-shadow-100);
	padding: var(--ts-space-4) var(--ts-space-5);
	display: flex;
	flex-direction: column;
	gap: var(--ts-space-1);
	min-inline-size: 0;
}
.ob-stat__label {
	font-size: var(--ts-text-xs-font-size);
	color: var(--ts-text-secondary);
}
.ob-stat__val {
	font-size: var(--ts-heading-lg-font-size);
	line-height: var(--ts-heading-lg-line-height);
	font-weight: 600;
	color: var(--ts-text-emphasis);
	font-variant-numeric: tabular-nums;
}
.ob-stat__delta {
	font-size: var(--ts-text-xs-font-size);
	color: var(--ts-text-secondary);
}
.ob-stat__delta--success { color: var(--ts-success-text); }

.ob-filter-bar {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: var(--ts-space-3);
	flex-wrap: wrap;
	margin-block-end: var(--ts-space-4);
}
.ob-filter-group {
	display: flex;
	align-items: center;
	gap: var(--ts-space-2);
	flex-wrap: wrap;
}
.ob-toggle-pill {
	display: inline-flex;
	align-items: center;
	gap: var(--ts-space-2);
	padding-block: var(--ts-space-2);
	padding-inline: var(--ts-space-3);
	border-radius: var(--ts-radius-lg);
	background: var(--ts-surface);
	border: 1px solid var(--ts-border-subtle);
	font-size: var(--ts-text-xs-font-size);
	font-weight: 500;
	color: var(--ts-text-emphasis);
}

/* Competitor Map + Table + Detail */
.ob-grid-2 {
	display: grid;
	grid-template-columns: minmax(0, 1.05fr) minmax(0, 1fr);
	gap: var(--ts-space-4);
	margin-block-end: var(--ts-space-4);
}
.ob-grid-3 {
	display: grid;
	grid-template-columns: repeat(3, minmax(0, 1fr));
	gap: var(--ts-space-4);
	margin-block-end: var(--ts-space-5);
}

.ob-map-wrap {
	position: relative;
	border-radius: var(--ts-radius-xl);
	background: var(--ob-map-bg);
	border: 1px solid var(--ts-border-subtle);
	overflow: hidden;
	aspect-ratio: 16 / 10;
	margin-block-end: var(--ts-space-4);
}
.ob-map-svg {
	inline-size: 100%;
	block-size: 100%;
	display: block;
}
.ob-map-pin {
	position: absolute;
	transform: translate(-50%, -50%);
	inline-size: 28px;
	block-size: 28px;
	border-radius: var(--ts-radius-full);
	background: var(--ts-surface);
	border: 2px solid var(--ts-text-emphasis);
	color: var(--ts-text-emphasis);
	font-family: var(--ts-font-sans);
	font-size: var(--ts-text-xs-font-size);
	font-weight: 600;
	font-variant-numeric: tabular-nums;
	display: grid;
	place-items: center;
	cursor: pointer;
	box-shadow: var(--ts-shadow-100);
	transition: transform var(--ts-duration-basic) var(--ts-ease-pop), background var(--ts-duration-basic);
}
[dir="rtl"] .ob-map-pin { transform: translate(50%, -50%); }
.ob-map-pin:hover { transform: translate(-50%, -50%) scale(1.1); }
[dir="rtl"] .ob-map-pin:hover { transform: translate(50%, -50%) scale(1.1); }
.ob-map-pin:focus-visible { outline: 2px solid var(--ts-ring); outline-offset: 2px; }
.ob-map-pin[aria-pressed="true"] {
	background: var(--ts-primary-solid);
	color: var(--ts-text-inverse);
	border-color: var(--ts-primary-solid);
	z-index: 3;
}
.ob-map-pin--you {
	inline-size: auto;
	padding-inline: var(--ts-space-3);
	background: var(--ob-chart-primary);
	border-color: var(--ts-surface);
	color: var(--ts-text-inverse);
	pointer-events: none;
	z-index: 2;
}
.ob-map-pin.is-dim { opacity: 0.25; }

/* Selected competitor detail inset */
.ob-comp-detail {
	background: var(--ts-surface-secondary);
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-xl);
	padding: var(--ts-space-4);
}
.ob-comp-detail__head {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: var(--ts-space-2);
	flex-wrap: wrap;
	margin-block-end: var(--ts-space-3);
}
.ob-comp-detail__name {
	display: flex;
	align-items: center;
	gap: var(--ts-space-2);
	font-size: var(--ts-text-sm-font-size);
	font-weight: 600;
	color: var(--ts-text-emphasis);
}
.ob-pin-num {
	inline-size: 22px;
	block-size: 22px;
	border-radius: var(--ts-radius-full);
	background: var(--ts-primary-solid);
	color: var(--ts-text-inverse);
	font-size: var(--ts-text-xs-font-size);
	font-weight: 600;
	display: inline-grid;
	place-items: center;
	font-variant-numeric: tabular-nums;
	flex: none;
}
.ob-comp-facts {
	display: grid;
	grid-template-columns: repeat(3, minmax(0, 1fr));
	gap: var(--ts-space-3);
	margin-block-end: var(--ts-space-3);
}
.ob-fact-label {
	font-size: var(--ts-text-xs-font-size);
	color: var(--ts-text-secondary);
}
.ob-fact-val {
	font-size: var(--ts-text-sm-font-size);
	font-weight: 500;
	color: var(--ts-text-emphasis);
	margin-block-start: var(--ts-space-1);
}
.ob-comp-notes {
	display: grid;
	grid-template-columns: repeat(2, minmax(0, 1fr));
	gap: var(--ts-space-3);
	padding-block-start: var(--ts-space-3);
	border-block-start: 1px solid var(--ts-border-subtle);
}
.ob-comp-note-k {
	font-size: var(--ts-text-xs-font-size);
	font-weight: 500;
	margin-block-end: var(--ts-space-1);
}
.ob-comp-note-k--good { color: var(--ts-success-text); }
.ob-comp-note-k--bad { color: var(--ts-danger-text); }
.ob-comp-note-v {
	font-size: var(--ts-text-xs-font-size);
	color: var(--ts-text);
}

/* Competitor Table */
.ob-table-scroll {
	overflow-x: auto;
	inline-size: 100%;
}
.ob-table {
	inline-size: 100%;
	border-collapse: collapse;
	font-size: var(--ts-text-sm-font-size);
}
.ob-table th {
	text-align: start;
	font-size: var(--ts-text-xs-font-size);
	font-weight: 500;
	color: var(--ts-text-secondary);
	padding-block: var(--ts-space-3);
	padding-inline: var(--ts-space-3);
	border-block-end: 1px solid var(--ts-border-subtle);
	white-space: nowrap;
}
.ob-table th.is-end,
.ob-table td.is-end { text-align: end; }
.ob-table td {
	padding-block: var(--ts-space-3);
	padding-inline: var(--ts-space-3);
	border-block-end: 1px solid var(--ts-border-subtle);
	vertical-align: middle;
}
.ob-table tbody tr {
	cursor: pointer;
	transition: background var(--ts-duration-basic) var(--ts-ease-basic);
}
.ob-table tbody tr:hover { background: var(--ts-ghost-hover); }
.ob-table tbody tr[aria-selected="true"] { background: var(--ts-surface-secondary); }
.ob-table tbody tr[hidden] { display: none; }
.ob-table-name {
	display: flex;
	align-items: center;
	gap: var(--ts-space-2);
	font-weight: 500;
	color: var(--ts-text-emphasis);
}
.ob-table-sub {
	font-size: var(--ts-text-xs-font-size);
	color: var(--ts-text-secondary);
	margin-block-start: var(--ts-space-1);
}

/* Charts (D43 Purple data accent) */
.ob-barchart {
	display: flex;
	flex-direction: column;
	gap: var(--ts-space-3);
}
.ob-bar-row {
	display: grid;
	grid-template-columns: minmax(7rem, 9rem) minmax(0, 1fr) 4.25rem;
	align-items: center;
	gap: var(--ts-space-3);
}
.ob-bar-label {
	font-size: var(--ts-text-xs-font-size);
	color: var(--ts-text);
	white-space: nowrap;
	overflow: hidden;
	text-overflow: ellipsis;
}
.ob-bar-track {
	position: relative;
	block-size: 20px;
	border-radius: var(--ts-radius-md);
	background: var(--ts-surface-secondary);
}
.ob-bar-fill {
	block-size: 100%;
	border-radius: var(--ts-radius-md);
	background: var(--ob-chart-primary);
}
.ob-bar-fill--you {
	background: var(--ts-primary-solid);
}
.ob-bar-target-line {
	position: absolute;
	inset-block: -3px;
	inline-size: 2px;
	background: var(--ts-success-solid);
	pointer-events: none;
}
.ob-bar-val {
	font-size: var(--ts-text-xs-font-size);
	font-weight: 500;
	color: var(--ts-text-emphasis);
	text-align: end;
	font-variant-numeric: tabular-nums;
}
.ob-chart-legend {
	display: flex;
	align-items: center;
	gap: var(--ts-space-4);
	flex-wrap: wrap;
	margin-block-start: var(--ts-space-3);
	padding-block-start: var(--ts-space-3);
	border-block-start: 1px solid var(--ts-border-subtle);
	font-size: var(--ts-text-xs-font-size);
	color: var(--ts-text-secondary);
}
.ob-legend-item {
	display: inline-flex;
	align-items: center;
	gap: var(--ts-space-2);
}
.ob-legend-swatch {
	inline-size: 10px;
	block-size: 10px;
	border-radius: var(--ts-radius-xs);
	background: var(--ob-chart-primary);
}
.ob-legend-swatch--you { background: var(--ts-primary-solid); }
.ob-legend-swatch--target { background: var(--ts-success-solid); }

/* Scatter SVG */
.ob-scatter-svg {
	inline-size: 100%;
	block-size: auto;
	display: block;
}
.ob-scatter-dot {
	cursor: pointer;
	transition: r var(--ts-duration-basic) var(--ts-ease-pop);
}

/* Hours Grid */
.ob-hours-wrap {
	overflow-x: auto;
	inline-size: 100%;
}
.ob-hours-grid {
	display: grid;
	grid-template-columns: minmax(8.5rem, 10rem) repeat(16, minmax(22px, 1fr));
	gap: var(--ts-space-1);
	align-items: center;
	min-inline-size: 38rem;
}
.ob-hours-hdr {
	font-size: var(--ts-text-xs-font-size);
	color: var(--ts-text-tertiary);
	text-align: center;
	font-variant-numeric: tabular-nums;
	padding-block-end: var(--ts-space-1);
}
.ob-hours-hdr--gap {
	color: var(--ts-success-text);
	font-weight: 600;
}
.ob-hours-name {
	font-size: var(--ts-text-xs-font-size);
	color: var(--ts-text);
	white-space: nowrap;
	overflow: hidden;
	text-overflow: ellipsis;
}
.ob-hours-name--you {
	font-weight: 600;
	color: var(--ts-text-emphasis);
}
.ob-hours-cell {
	block-size: 20px;
	border-radius: var(--ts-radius-xs);
	background: var(--ts-surface-secondary);
}
.ob-hours-cell--open { background: var(--ob-chart-primary); opacity: 0.78; }
.ob-hours-cell--gap {
	background: var(--ts-success-surface);
	border: 1px dashed var(--ts-success-solid);
}
.ob-hours-cell--you {
	background: var(--ts-primary-solid);
}

/* Review themes */
.ob-themes-cols {
	display: grid;
	grid-template-columns: repeat(2, minmax(0, 1fr));
	gap: var(--ts-space-5);
}
.ob-theme-group-title {
	margin: 0 0 var(--ts-space-3);
	font-size: var(--ts-text-xs-font-size);
	font-weight: 600;
	color: var(--ts-text-secondary);
}
.ob-theme-list {
	display: flex;
	flex-direction: column;
	gap: var(--ts-space-3);
}
.ob-theme-row {
	display: flex;
	flex-direction: column;
	gap: var(--ts-space-1);
}
.ob-theme-row__top {
	display: flex;
	align-items: baseline;
	justify-content: space-between;
	gap: var(--ts-space-2);
}
.ob-theme-quote {
	font-size: var(--ts-text-sm-font-size);
	color: var(--ts-text-emphasis);
}
.ob-theme-count {
	font-size: var(--ts-text-xs-font-size);
	color: var(--ts-text-secondary);
	font-variant-numeric: tabular-nums;
	white-space: nowrap;
}
.ob-theme-bar {
	block-size: 6px;
	border-radius: var(--ts-radius-full);
	background: var(--ts-surface-secondary);
	overflow: hidden;
}
.ob-theme-bar__fill {
	block-size: 100%;
	border-radius: var(--ts-radius-full);
	background: var(--ts-success-solid);
}
.ob-theme-bar__fill--complaint { background: var(--ts-warning-solid); }

/* Gap insight cards */
.ob-gap-card {
	background: var(--ts-surface);
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-2xl);
	box-shadow: var(--ts-shadow-100);
	padding: var(--ts-space-5);
	display: flex;
	flex-direction: column;
	gap: var(--ts-space-3);
}
.ob-gap-card[data-applied="true"] {
	border-color: var(--ts-success-solid);
}
.ob-gap-card__title {
	margin: 0;
	font-size: var(--ts-text-sm-font-size);
	line-height: var(--ts-text-sm-line-height);
	font-weight: 600;
	color: var(--ts-text-emphasis);
}
.ob-gap-card__body {
	margin: 0;
	font-size: var(--ts-text-sm-font-size);
	color: var(--ts-text-secondary);
	flex: 1;
}
.ob-gap-card__foot {
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding-block-start: var(--ts-space-2);
}

/* Live activity feed & skeletons */
.ob-feed-list {
	display: flex;
	flex-direction: column;
	gap: var(--ts-space-3);
}
.ob-feed-row {
	display: flex;
	align-items: center;
	gap: var(--ts-space-3);
	padding: var(--ts-space-3) var(--ts-space-4);
	border-radius: var(--ts-radius-xl);
	background: var(--ts-surface-secondary);
}
.ob-feed-status {
	inline-size: 22px;
	block-size: 22px;
	border-radius: var(--ts-radius-full);
	display: grid;
	place-items: center;
	flex: none;
}
.ob-feed-status--done { background: var(--ts-success-surface); color: var(--ts-success-surface-text); }
.ob-feed-status--running { background: var(--ts-info-surface); color: var(--ts-info-surface-text); }
.ob-feed-status--queued { background: var(--ts-surface); color: var(--ts-text-tertiary); border: 1px solid var(--ts-border-subtle); }
.ob-feed-body { flex: 1; min-inline-size: 0; }
.ob-feed-text { font-size: var(--ts-text-sm-font-size); color: var(--ts-text-emphasis); font-weight: 500; }
.ob-feed-meta { font-size: var(--ts-text-xs-font-size); color: var(--ts-text-secondary); margin-block-start: var(--ts-space-1); }
.ob-feed-count {
	font-size: var(--ts-text-sm-font-size);
	font-weight: 600;
	color: var(--ts-text-emphasis);
	font-variant-numeric: tabular-nums;
	white-space: nowrap;
}

.ob-skel {
	border-radius: var(--ts-radius-md);
	background: var(--ts-surface-secondary);
	animation: ob-pulse-soft 1.6s ease-in-out infinite;
}

/* ==========================================================================
   Stage 4: Website Build Frame
   ========================================================================== */
.ob-web-layout {
	display: grid;
	grid-template-columns: 18rem minmax(0, 1fr);
	gap: var(--ts-space-5);
	align-items: start;
}
.ob-web-rail {
	display: flex;
	flex-direction: column;
	gap: var(--ts-space-4);
}
.ob-web-step {
	display: flex;
	align-items: flex-start;
	gap: var(--ts-space-3);
	padding: var(--ts-space-3) var(--ts-space-3);
	border-radius: var(--ts-radius-xl);
	background: var(--ts-surface-secondary);
	border: 1px solid transparent;
	cursor: pointer;
	text-align: start;
	inline-size: 100%;
	font-family: var(--ts-font-sans);
}
.ob-web-step[aria-current="true"] {
	background: var(--ts-surface);
	border-color: var(--ts-border-strong);
	box-shadow: var(--ts-shadow-100);
}
.ob-web-step__title {
	font-size: var(--ts-text-sm-font-size);
	font-weight: 500;
	color: var(--ts-text-emphasis);
}
.ob-web-step__tag {
	font-size: var(--ts-text-xs-font-size);
	color: var(--ts-text-secondary);
	margin-block-start: var(--ts-space-1);
}

.ob-browser {
	background: var(--ts-surface);
	border: 1px solid var(--ts-border);
	border-radius: var(--ts-radius-2xl);
	box-shadow: var(--ts-shadow-300);
	overflow: hidden;
	margin-inline: auto;
	inline-size: 100%;
	transition: max-inline-size var(--ts-duration-enter) var(--ts-ease-move);
}
.ob-browser[data-device="mobile"] {
	max-inline-size: 25.5rem;
}
.ob-browser__chrome {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: var(--ts-space-3);
	padding: var(--ts-space-3) var(--ts-space-4);
	background: var(--ts-surface-secondary);
	border-block-end: 1px solid var(--ts-border-subtle);
}
.ob-browser__dots {
	display: inline-flex;
	gap: var(--ts-space-2);
}
.ob-browser__dots span {
	inline-size: 8px;
	block-size: 8px;
	border-radius: var(--ts-radius-full);
	background: var(--ts-border-strong);
}
.ob-browser__url {
	font-family: var(--ts-font-mono);
	font-size: var(--ts-text-xs-font-size);
	color: var(--ts-text-secondary);
	background: var(--ts-surface);
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-full);
	padding-block: var(--ts-space-1);
	padding-inline: var(--ts-space-3);
	direction: ltr;
	unicode-bidi: isolate;
}
.ob-browser__body {
	padding: var(--ts-space-5);
	display: flex;
	flex-direction: column;
	gap: var(--ts-space-4);
}
.ob-site-section {
	position: relative;
	padding: var(--ts-space-5);
	border-radius: var(--ts-radius-xl);
	background: var(--ts-canvas);
	border: 1px solid var(--ts-border-subtle);
	cursor: pointer;
	transition: border-color var(--ts-duration-basic);
}
.ob-site-section:hover { border-color: var(--ts-border-strong); }
.ob-site-section[data-selected="true"] {
	border-color: var(--ob-chart-primary);
	outline: 2px solid var(--ob-chart-soft);
}
.ob-site-section__note {
	display: inline-flex;
	align-items: center;
	gap: var(--ts-space-2);
	margin-block-end: var(--ts-space-3);
}
.ob-site-hero-title {
	margin: 0 0 var(--ts-space-2);
	font-size: var(--ts-heading-lg-font-size);
	line-height: var(--ts-heading-lg-line-height);
	font-weight: 600;
	color: var(--ts-text-emphasis);
}
.ob-site-section p {
	margin: 0 0 var(--ts-space-3);
	color: var(--ts-text-secondary);
	max-inline-size: 56ch;
}
.ob-site-menu-mini {
	display: grid;
	grid-template-columns: repeat(2, minmax(0, 1fr));
	gap: var(--ts-space-3);
	margin-block-start: var(--ts-space-3);
}
.ob-browser[data-device="mobile"] .ob-site-menu-mini {
	grid-template-columns: 1fr;
}
.ob-mini-dish {
	display: flex;
	align-items: center;
	gap: var(--ts-space-3);
	padding: var(--ts-space-3);
	border-radius: var(--ts-radius-lg);
	background: var(--ts-surface);
	border: 1px solid var(--ts-border-subtle);
}
.ob-mini-dish img {
	inline-size: 52px;
	block-size: 52px;
	border-radius: var(--ts-radius-md);
	object-fit: cover;
	flex: none;
}
.ob-mini-dish__name { font-size: var(--ts-text-sm-font-size); font-weight: 500; color: var(--ts-text-emphasis); }
.ob-mini-dish__price { font-size: var(--ts-text-xs-font-size); color: var(--ts-text-secondary); font-variant-numeric: tabular-nums; }

.ob-why-card {
	margin-block-start: var(--ts-space-3);
	padding: var(--ts-space-4) var(--ts-space-4);
	border-radius: var(--ts-radius-xl);
	background: var(--ts-surface);
	border: 1px solid var(--ob-chart-edge);
	box-shadow: var(--ts-shadow-100);
}
.ob-why-card__head {
	display: flex;
	align-items: center;
	gap: var(--ts-space-2);
	margin-block-end: var(--ts-space-2);
	font-size: var(--ts-text-xs-font-size);
	font-weight: 600;
	color: var(--ts-text-emphasis);
}
.ob-why-card__body {
	margin: 0;
	font-size: var(--ts-text-xs-font-size);
	line-height: var(--ts-text-xs-line-height);
	color: var(--ts-text);
}

/* ==========================================================================
   Stage 5: Interactive Menu Kiosk (Tap-only)
   ========================================================================== */
.ob-kiosk-layout {
	display: grid;
	grid-template-columns: minmax(0, 1fr) 21rem;
	gap: var(--ts-space-5);
	align-items: start;
}
.ob-menu-grid {
	display: grid;
	grid-template-columns: repeat(2, minmax(0, 1fr));
	gap: var(--ts-space-4);
}
.ob-item-card {
	background: var(--ts-surface);
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-2xl);
	box-shadow: var(--ts-shadow-100);
	overflow: hidden;
	display: flex;
	flex-direction: column;
	min-inline-size: 0;
}
.ob-item-card--excluded {
	opacity: 0.52;
}
.ob-item-card__media {
	position: relative;
	aspect-ratio: 16 / 10;
	background: var(--ts-gray-950);
	overflow: hidden;
}
.ob-item-card__media img {
	inline-size: 100%;
	block-size: 100%;
	object-fit: cover;
	display: block;
}
.ob-item-card__badge {
	position: absolute;
	inset-block-start: var(--ts-space-3);
	inset-inline-start: var(--ts-space-3);
	box-shadow: var(--ts-shadow-100);
}
.ob-badge--photo-success {
	background: var(--ts-success-solid);
	color: var(--ts-text-inverse);
	border-color: transparent;
}
.ob-badge--photo-danger {
	background: var(--ts-danger-solid);
	color: var(--ts-text-inverse);
	border-color: transparent;
}
.ob-item-card__body {
	padding: var(--ts-space-4);
	display: flex;
	flex-direction: column;
	gap: var(--ts-space-2);
	flex: 1;
}
.ob-item-card__top {
	display: flex;
	align-items: baseline;
	justify-content: space-between;
	gap: var(--ts-space-2);
}
.ob-item-card__name {
	margin: 0;
	font-size: var(--ts-text-sm-font-size);
	font-weight: 600;
	color: var(--ts-text-emphasis);
}
.ob-item-card__price {
	font-size: var(--ts-text-sm-font-size);
	font-weight: 600;
	color: var(--ts-text-emphasis);
	font-variant-numeric: tabular-nums;
	white-space: nowrap;
}
.ob-item-card__desc {
	margin: 0;
	font-size: var(--ts-text-xs-font-size);
	line-height: var(--ts-text-xs-line-height);
	color: var(--ts-text-secondary);
	flex: 1;
}
.ob-item-card__actions {
	display: flex;
	align-items: center;
	gap: var(--ts-space-2);
	margin-block-start: var(--ts-space-2);
}

/* Order summary panel */
.ob-order-card {
	position: sticky;
	inset-block-start: 4.75rem;
}
.ob-order-list {
	display: flex;
	flex-direction: column;
	gap: var(--ts-space-3);
	margin-block-end: var(--ts-space-4);
}
.ob-order-row {
	display: flex;
	align-items: flex-start;
	justify-content: space-between;
	gap: var(--ts-space-2);
	padding-block-end: var(--ts-space-3);
	border-block-end: 1px solid var(--ts-border-subtle);
}
.ob-order-row__name { font-size: var(--ts-text-sm-font-size); font-weight: 500; color: var(--ts-text-emphasis); }
.ob-order-row__mods { font-size: var(--ts-text-xs-font-size); color: var(--ts-text-secondary); margin-block-start: var(--ts-space-1); }
.ob-qty {
	display: inline-flex;
	align-items: center;
	gap: var(--ts-space-2);
	background: var(--ts-surface-secondary);
	border-radius: var(--ts-radius-lg);
	padding: var(--ts-space-1);
}
.ob-qty button {
	inline-size: 24px;
	block-size: 24px;
	border: 0;
	border-radius: var(--ts-radius-md);
	background: var(--ts-surface);
	color: var(--ts-text-emphasis);
	font-size: var(--ts-text-sm-font-size);
	cursor: pointer;
	display: grid;
	place-items: center;
}
.ob-qty span {
	min-inline-size: 1.25rem;
	text-align: center;
	font-size: var(--ts-text-xs-font-size);
	font-weight: 600;
	font-variant-numeric: tabular-nums;
}
.ob-totals {
	display: flex;
	flex-direction: column;
	gap: var(--ts-space-2);
	margin-block-end: var(--ts-space-4);
}
.ob-total-row {
	display: flex;
	align-items: center;
	justify-content: space-between;
	font-size: var(--ts-text-sm-font-size);
	color: var(--ts-text-secondary);
}
.ob-total-row--grand {
	font-weight: 600;
	color: var(--ts-text-emphasis);
	padding-block-start: var(--ts-space-2);
	border-block-start: 1px solid var(--ts-border-subtle);
}

/* Customise sheet */
.ob-sheet-panel {
	background: var(--ts-surface);
	border: 1px solid var(--ts-border);
	border-radius: var(--ts-radius-2xl);
	box-shadow: var(--ts-shadow-overlay);
	overflow: hidden;
}
.ob-sheet-hero {
	position: relative;
	aspect-ratio: 16 / 8;
	background: var(--ts-gray-950);
}
.ob-sheet-hero img {
	inline-size: 100%;
	block-size: 100%;
	object-fit: cover;
	display: block;
}
.ob-sheet-body {
	padding: var(--ts-space-5);
	display: flex;
	flex-direction: column;
	gap: var(--ts-space-4);
}
.ob-opt-group {
	display: flex;
	flex-direction: column;
	gap: var(--ts-space-2);
}
.ob-opt-label {
	font-size: var(--ts-text-xs-font-size);
	font-weight: 600;
	color: var(--ts-text-secondary);
}
.ob-topping-grid {
	display: grid;
	grid-template-columns: repeat(2, minmax(0, 1fr));
	gap: var(--ts-space-2);
}
.ob-topping-row {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: var(--ts-space-2);
	padding: var(--ts-space-2) var(--ts-space-3);
	border-radius: var(--ts-radius-lg);
	background: var(--ts-surface-secondary);
	font-size: var(--ts-text-xs-font-size);
	color: var(--ts-text-emphasis);
}

/* Storyboard & Index */
.ob-index-grid {
	display: grid;
	grid-template-columns: repeat(3, minmax(0, 1fr));
	gap: var(--ts-space-4);
}
.ob-index-card {
	display: flex;
	flex-direction: column;
	gap: var(--ts-space-2);
	padding: var(--ts-space-4);
	background: var(--ts-surface);
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-2xl);
	box-shadow: var(--ts-shadow-100);
	text-decoration: none;
	color: inherit;
}
.ob-index-card:hover { border-color: var(--ts-border-strong); box-shadow: var(--ts-shadow-300); }
.ob-index-card__title { font-size: var(--ts-text-sm-font-size); font-weight: 600; color: var(--ts-text-emphasis); }
.ob-index-card__desc { font-size: var(--ts-text-xs-font-size); color: var(--ts-text-secondary); margin: 0; }
.ob-index-card__file { font-family: var(--ts-font-mono); font-size: var(--ts-text-xs-font-size); color: var(--ts-text-tertiary); direction: ltr; unicode-bidi: isolate; }

.ob-story-grid {
	display: grid;
	grid-template-columns: repeat(5, minmax(0, 1fr));
	gap: var(--ts-space-4);
}
.ob-story-card {
	background: var(--ts-surface);
	border: 1px solid var(--ts-border-subtle);
	border-radius: var(--ts-radius-2xl);
	box-shadow: var(--ts-shadow-100);
	padding: var(--ts-space-4);
	display: flex;
	flex-direction: column;
	gap: var(--ts-space-3);
	text-decoration: none;
	color: inherit;
}
.ob-story-card:hover { border-color: var(--ts-border-strong); box-shadow: var(--ts-shadow-300); }
.ob-story-thumb {
	border-radius: var(--ts-radius-xl);
	background: var(--ts-canvas);
	border: 1px solid var(--ts-border-subtle);
	padding: var(--ts-space-3);
	min-block-size: 9.5rem;
	display: flex;
	flex-direction: column;
	gap: var(--ts-space-2);
}

/* Mobile 390px and responsive rules */
@media (max-width: 960px) {
	.ob-stat-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
	.ob-grid-2,
	.ob-grid-3,
	.ob-web-layout,
	.ob-kiosk-layout,
	.ob-themes-cols,
	.ob-index-grid,
	.ob-story-grid {
		grid-template-columns: 1fr;
	}
	.ob-order-card { position: static; }
}

@media (max-width: 520px) {
	.ob-topbar { padding-inline: var(--ts-space-3); }
	.ob-main { padding-inline: var(--ts-space-3); padding-block: var(--ts-space-4) var(--ts-space-10); }
	.ob-menu-grid,
	.ob-fallback-grid,
	.ob-topping-grid,
	.ob-comp-notes {
		grid-template-columns: 1fr;
	}
	.ob-comp-facts { grid-template-columns: repeat(2, minmax(0, 1fr)); }
	.ob-bar-row { grid-template-columns: 6.5rem minmax(0, 1fr) 3.75rem; gap: var(--ts-space-2); }
	.ob-track-steps { gap: var(--ts-space-1); }
}

/* Explicit 390px comp mode */
[data-viewport="390"] .ob-shell {
	max-inline-size: 390px;
	margin-inline: auto;
	border-inline: 1px solid var(--ts-border-subtle);
}
[data-viewport="390"] .ob-topbar { padding-inline: var(--ts-space-3); }
[data-viewport="390"] .ob-main { padding-inline: var(--ts-space-3); padding-block: var(--ts-space-4) var(--ts-space-10); }
[data-viewport="390"] .ob-stat-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--ts-space-3); }
[data-viewport="390"] .ob-grid-2,
[data-viewport="390"] .ob-grid-3,
[data-viewport="390"] .ob-kiosk-layout,
[data-viewport="390"] .ob-menu-grid,
[data-viewport="390"] .ob-themes-cols,
[data-viewport="390"] .ob-comp-notes,
[data-viewport="390"] .ob-topping-grid {
	grid-template-columns: 1fr;
}
[data-viewport="390"] .ob-comp-facts { grid-template-columns: repeat(2, minmax(0, 1fr)); }
[data-viewport="390"] .ob-bar-row { grid-template-columns: 6rem minmax(0, 1fr) 3.75rem; gap: var(--ts-space-2); }
[data-viewport="390"] .ob-order-card { position: static; }
[data-viewport="390"] .ob-topbar__start .ob-brand-text { display: none; }
`;
