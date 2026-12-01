// RunWaterfall design comp (v0.5-team-board 006, PLAN.md D41).
// Run: node apps/preview/.impeccable/mocks/run-waterfall/run-waterfall.mjs
// Writes run-waterfall-{en-light,en-dark,ar-light}.html.
// Library and template CSS are inlined from the repository via date-range/kit.mjs.
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { fmt, icon, page, R } from "../date-range/kit.mjs";

const SRC = `${R}/packages/ui/src/squadmates`;
const tmp = mkdtempSync(`${tmpdir()}/run-waterfall-`);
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
const bdi = (s) => `<bdi dir="ltr">${s}</bdi>`;
const tok = (s) => `<code class="rw-spec-code" dir="ltr">${s}</code>`;

// Format minutes/seconds for the waterfall axis and durations.
const durMin = (m, l) => (l === "ar" ? `${num(m, l)} د` : `${num(m, l)}m`);
const durMinSec = (m, s, l) => {
	if (l === "ar") return s ? `${num(m, l)} د ${num(s, l)} ث` : `${num(m, l)} د`;
	return s ? `${num(m, l)}m ${num(s, l)}s` : `${num(m, l)}m`;
};

const ico = {
	waterfall:
		'<svg aria-hidden="true" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 4.5h5M6 9h6.5M9.5 13.5h5.5"/></svg>',
	steps:
		'<svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M2.5 4h11M2.5 8h8M2.5 12h5.5"/></svg>',
	chevronDown:
		'<svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="m4.5 6.5 3.5 3.5 3.5-3.5"/></svg>',
	chevronRight:
		'<svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="m6.5 4.5 3.5 3.5-3.5 3.5"/></svg>',
	search:
		'<svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="7.2" cy="7.2" r="4.4"/><path d="m10.8 10.8 3 3"/></svg>',
	compare:
		'<svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="3" width="11" height="10" rx="1.8"/><path d="M2.5 6.5h11M8 6.5V13"/></svg>',
	doc:
		'<svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 2.5h5.5L13 6v7.5a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-10a1 1 0 0 1 1-1z"/><path d="M9.5 2.5V6H13M5.5 9h5M5.5 11.5h3.5"/></svg>',
	link:
		'<svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 9.5 9.5 6.5M8.5 4.5l1.2-1.2a2.5 2.5 0 0 1 3.5 3.5L12 8M7.5 11.5l-1.2 1.2a2.5 2.5 0 0 1-3.5-3.5L4 8"/></svg>',
	ext:
		'<svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 3.5H4a1 1 0 0 0-1 1v7.5a1 1 0 0 0 1 1h7.5a1 1 0 0 0 1-1V9.5M9.5 3h3.5v3.5M13 3 7.5 8.5"/></svg>',
	file:
		'<svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 2.5h5l3 3v8a1 1 0 0 1-1 1h-7a1 1 0 0 1-1-1v-10a1 1 0 0 1 1-1z"/><path d="M9.5 2.5v3h3"/></svg>',
	pause:
		'<svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M5.5 3.5v9M10.5 3.5v9"/></svg>',
	play: '<svg aria-hidden="true" viewBox="0 0 16 16" fill="currentColor"><path d="M5 3.5 12.5 8 5 12.5z"/></svg>',
	retry:
		'<svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M13 8a5 5 0 1 1-1.4-3.5L13 6m0-3v3h-3"/></svg>',
	alert:
		'<svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="8" r="6"/><path d="M8 5v3.5M8 11h.01"/></svg>',
	check:
		'<svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 8.5 6.5 11.5 12.5 4.5"/></svg>',
	menu:
		'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
	send:
		'<svg aria-hidden="true" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 14V4m-4.5 4.5L9 4l4.5 4.5"/></svg>',
	at: '<svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="8" r="2.6"/><path d="M10.6 8v.8a1.9 1.9 0 0 0 3.8 0V8a6.4 6.4 0 1 0-2.4 5"/></svg>',
	sliders:
		'<svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M2.5 4h11M2.5 8h11M2.5 12h11"/><circle cx="5.5" cy="4" r="1.4" fill="currentColor"/><circle cx="10.5" cy="8" r="1.4" fill="currentColor"/><circle cx="7" cy="12" r="1.4" fill="currentColor"/></svg>',
	layers:
		'<svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="m8 2.5 5.5 3L8 8.5l-5.5-3zM2.5 8.5 8 11.5l5.5-3M2.5 11.2 8 14.2l5.5-3"/></svg>',
	box: '<svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="m8 2.5 5 2.7v5.6L8 13.5l-5-2.7V5.2z"/><path d="M3 5.2 8 8l5-2.8M8 8v5.5"/></svg>',
};

const STATE_TONE = {
	working: "info",
	paused: "warning",
	done: "success",
	failed: "danger",
};

const copy = {
	en: {
		eyebrow: "v0.5 · Team board · D41",
		pageTitle: "RunWaterfall",
		pageLead:
			"Progress view for long background jobs. Each squadmate owns a lane on a minute or hour axis, nested steps fold and unfold, running steps grow dashed up to the live playhead, and selecting any step opens what it took in and produced.",
		motionModeFull: "Full motion",
		motionModeReduced: "Reduced motion",
		workspace: "Store workspace",
		brandMark: "S",
		nav: ["Overview", "Team board", "Orders", "Rules", "Chat"],
		squad: "Your squad",
		squadmates: [
			["petra", "Squad lead", "idle"],
			["rio", "Marketing", "running"],
			["zurich", "Finance", "done"],
			["kyoto", "Support", "running"],
			["pisa", "Orders", "done"],
			["giza", "Inventory", "idle"],
		],
		user: ["Moe", "Store owner"],
		boardTitle: "Team board",
		boardSubtitle: "Background jobs · People and squadmates working in one thread",
		onlineCount: "6 online",
		boardSettings: "Board rules",
		tabs: ["Thread", "Live work"],
		threadTitle: "Riyadh launch and store build",
		activeJobsBadge: "2 background jobs",
		viaMoe: "via Moe",
		moe: { name: "Moe", initials: "M", role: "Store owner" },
		messages: {
			m1: `<span class="tb-mention">@Petra</span> coordinate the Riyadh home-goods market research with Rio, Zurich and Kyoto. Keep the store website build ready for review once Pisa, Kyoto and Giza finish.`,
			m2: `Started both background jobs. Rio finished comparing six Riyadh home-goods stores and Zurich completed the pricing model; Kyoto is drafting the launch plan now.`,
			m3: `Store website build is done. All three pages, bilingual copy and product catalog files are ready in the draft preview.`,
		},
		times: { t1: "09:10", t2: "09:28", t3: "09:52" },
		composer: {
			placeholder: "Message the team or @mention a squadmate",
			value: "Ask ",
			mention: "@Kyoto",
			tail: " to include delivery tiers in the launch plan",
			sendLabel: "Send message",
			mentionHeading: "Mention",
		},
		workPane: {
			title: "Live work",
			subtitle: "Long background jobs with live progress waterfalls",
		},
		labels: {
			steps: "Steps",
			now: "Now",
			running: "Running",
			elapsed: "Elapsed",
			stepsTile: "Steps",
			outputs: "Outputs",
			squadmates: "Squadmates",
			tookIn: "Took in",
			produced: "Produced",
			stepDetails: "Step details",
			closeDetail: "Close step details",
			pause: "Pause",
			resume: "Resume",
			retry: "Retry",
			retryStep: "Retry step",
			openFull: "Open full run",
			openDraft: "Open draft",
			working: "Working",
			paused: "Paused",
			done: "Done",
			failed: "Failed",
			nestedCount: (n) => `${n} steps`,
			startAt: (m) => `Start ${m}`,
			duration: (d) => `Duration ${d}`,
		},
		// Job 1: Market research (Working)
		marketJob: {
			id: "job-204",
			title: "Research the Riyadh home-goods market",
			subtitle: `4 squadmates · 7 steps · ${bdi("job-204")}`,
			state: "working",
			scale: 25,
			ticks: [0, 5, 10, 15, 20, 25],
			now: 17.5,
			stats: [
				{ label: "Elapsed", value: "17m 30s" },
				{ label: "Steps", value: "6 / 7" },
				{ label: "Outputs", value: "6 sources" },
				{ label: "Squadmates", value: "4" },
			],
			lanes: [
				{ slug: "petra", role: "Lead" },
				{ slug: "rio", role: "Research" },
				{ slug: "zurich", role: "Pricing" },
				{ slug: "kyoto", role: "Launch plan" },
			],
			steps: [
				{
					id: "mr-plan",
					slug: "petra",
					title: "Plan research scope",
					kind: "Lead",
					start: 0,
					duration: 2.5,
					durLabel: "2m 30s",
					status: "done",
					detail: {
						input: "Owner brief from Moe: map Riyadh home-goods competitors, delivery promises, price bands and launch messaging.",
						outputs: [
							{ kind: "file", label: bdi("riyadh-research-brief.md"), meta: "4 research questions · 6 target stores" },
						],
					},
				},
				{
					id: "mr-research",
					slug: "rio",
					title: "Research competitors and pricing",
					kind: "Research",
					start: 2.5,
					duration: 9.5,
					durLabel: "9m 30s",
					status: "done",
					children: [
						{
							id: "mr-search",
							slug: "rio",
							icon: "search",
							title: "Search Riyadh home-goods stores",
							kind: "Web search",
							start: 2.5,
							duration: 3,
							durLabel: "3m",
							status: "done",
							detail: {
								input: "Queries covering Riyadh ceramic tableware, linen bedding, and same-day home delivery storefronts.",
								outputs: [
									{ kind: "source", label: "Riyadh Home Retail Directory", url: "https://directory.sa/home-goods/riyadh", meta: "18 active storefronts indexed" },
									{ kind: "source", label: "Saudi E-Commerce Logistics Report 2026", url: "https://reports.commerce.sa/logistics-2026", meta: "Same-day cutoff benchmarks" },
								],
							},
						},
						{
							id: "mr-compare",
							slug: "rio",
							icon: "compare",
							title: "Compare 6 stores",
							kind: "6 stores",
							start: 5.5,
							duration: 4.5,
							durLabel: "4m 30s",
							status: "done",
							selected: true,
							detail: {
								input: "Top 6 Riyadh home-goods storefronts shortlisted by delivery speed, catalog depth and bundle pricing.",
								outputs: [
									{ kind: "source", label: "Storefront A — Tableware & Dining", url: "https://riyadh-retail-a.example/tableware", meta: "Median basket SAR 340 · 24h delivery" },
									{ kind: "source", label: "Storefront B — Soft Furnishings", url: "https://riyadh-retail-b.example/living", meta: "Median basket SAR 410 · free shipping > SAR 300" },
									{ kind: "source", label: "Storefront C — Kitchen & Storage", url: "https://riyadh-retail-c.example/kitchen", meta: "Bundle discount 15% on 3+ items" },
									{ kind: "file", label: bdi("riyadh-6-stores-matrix.csv"), meta: "6 stores · 42 SKUs compared" },
								],
							},
						},
						{
							id: "mr-summarize",
							slug: "rio",
							icon: "doc",
							title: "Summarize market findings",
							kind: "Synthesis",
							start: 10,
							duration: 2,
							durLabel: "2m",
							status: "done",
							detail: {
								input: "Normalized price matrix and shipping terms across 6 Riyadh stores.",
								outputs: [
									{ kind: "file", label: bdi("competitor-summary.md"), meta: "3 pricing gaps · 2 delivery opportunities" },
								],
							},
						},
					],
				},
				{
					id: "mr-pricing",
					slug: "zurich",
					title: "Model pricing and margin",
					kind: "Pricing",
					start: 11.5,
					duration: 4.5,
					durLabel: "4m 30s",
					status: "done",
					detail: {
						input: "Competitor price matrix from Rio plus Store workspace landed costs and Riyadh courier rates.",
						outputs: [
							{ kind: "file", label: bdi("pricing-model-sar.xlsx"), meta: "3 price tiers · 38% target gross margin" },
						],
					},
				},
				{
					id: "mr-launch",
					slug: "kyoto",
					title: "Draft the launch plan",
					kind: "Launch plan",
					start: 14.5,
					duration: 3,
					durLabel: "3m…",
					status: "running",
					detail: {
						input: "Competitor summary from Rio and SAR margin tiers from Zurich.",
						outputs: [
							{ kind: "draft", label: "Riyadh launch plan (draft in progress)", meta: "Section 2 of 4 · messaging & channel calendar" },
						],
					},
				},
			],
		},
		// Job 2: Website build (Done)
		websiteJob: {
			id: "job-198",
			title: "Build the store website",
			subtitle: `3 squadmates · 6 steps · ${bdi("job-198")}`,
			state: "done",
			scale: 45,
			ticks: [0, 15, 30, 45],
			stats: [
				{ label: "Elapsed", value: "42m 10s" },
				{ label: "Steps", value: "6 / 6" },
				{ label: "Outputs", value: "1 draft · 3 files" },
				{ label: "Squadmates", value: "3" },
			],
			lanes: [
				{ slug: "pisa", role: "Pages" },
				{ slug: "kyoto", role: "Copy" },
				{ slug: "giza", role: "Products" },
			],
			steps: [
				{
					id: "wb-pages",
					slug: "pisa",
					title: "Build store pages",
					kind: "Pages",
					start: 0,
					duration: 20,
					durLabel: "20m",
					status: "done",
					selected: true,
					detail: {
						input: "Store workspace layout spec, navigation structure and RTL/LTR responsive tokens.",
						outputs: [
							{ kind: "link", label: "Store workspace draft preview", url: "https://preview.store-workspace.example/draft-198", meta: "Home, Collection and Product templates" },
							{ kind: "file", label: bdi("store-home.html"), meta: "48 KB · RTL & LTR verified" },
							{ kind: "file", label: bdi("collection-grid.html"), meta: "36 KB · 390 px checked" },
						],
					},
					children: [
						{
							id: "wb-shell",
							slug: "pisa",
							icon: "layers",
							title: "Assemble layout shell and navigation",
							kind: "Layout",
							start: 0,
							duration: 8,
							durLabel: "8m",
							status: "done",
						},
						{
							id: "wb-sections",
							slug: "pisa",
							icon: "layers",
							title: "Build hero, catalog grid and checkout drawer",
							kind: "Templates",
							start: 8,
							duration: 12,
							durLabel: "12m",
							status: "done",
						},
					],
				},
				{
					id: "wb-copy",
					slug: "kyoto",
					title: "Write English and Arabic copy",
					kind: "Copy",
					start: 10,
					duration: 18,
					durLabel: "18m",
					status: "done",
					detail: {
						input: "Store workspace voice rules and Riyadh launch positioning.",
						outputs: [
							{ kind: "file", label: bdi("store-copy-en-ar.md"), meta: "14 sections · bilingual" },
						],
					},
				},
				{
					id: "wb-products",
					slug: "giza",
					title: "Prepare products and stock feed",
					kind: "Products",
					start: 22,
					duration: 20.1,
					durLabel: "20m 10s",
					status: "done",
					detail: {
						input: "Riyadh warehouse SKU list (32 items) with dimensions, SAR prices and stock counts.",
						outputs: [
							{ kind: "file", label: bdi("catalog-products.json"), meta: "32 SKUs · images & stock synced" },
						],
					},
				},
			],
		},
		// Job 3: Paused + Folded parents specimen
		pausedJob: {
			id: "job-204",
			title: "Research the Riyadh home-goods market",
			subtitle: `4 squadmates · 7 steps · ${bdi("job-204")}`,
			state: "paused",
			scale: 25,
			ticks: [0, 5, 10, 15, 20, 25],
			stats: [
				{ label: "Elapsed", value: "16m 00s" },
				{ label: "Steps", value: "5 / 7" },
				{ label: "Outputs", value: "6 sources" },
				{ label: "Waiting on", value: "Moe" },
			],
			lanes: [
				{ slug: "petra", role: "Lead" },
				{ slug: "rio", role: "Research" },
				{ slug: "zurich", role: "Pricing" },
				{ slug: "kyoto", role: "Launch plan" },
			],
			pauseNote: "Paused before Kyoto drafts the launch plan. Confirm target margin band with Zurich to resume.",
			steps: [
				{
					id: "ps-plan",
					slug: "petra",
					title: "Plan research scope",
					kind: "Lead",
					start: 0,
					duration: 2.5,
					durLabel: "2m 30s",
					status: "done",
				},
				{
					id: "ps-research",
					slug: "rio",
					title: "Research competitors and pricing",
					kind: "Research",
					start: 2.5,
					duration: 9.5,
					durLabel: "9m 30s",
					status: "done",
					folded: true,
					children: [
						{ id: "ps-c1", slug: "rio", icon: "search", title: "Search Riyadh home-goods stores", kind: "Web search", start: 2.5, duration: 3, durLabel: "3m", status: "done" },
						{ id: "ps-c2", slug: "rio", icon: "compare", title: "Compare 6 stores", kind: "6 stores", start: 5.5, duration: 4.5, durLabel: "4m 30s", status: "done" },
						{ id: "ps-c3", slug: "rio", icon: "doc", title: "Summarize market findings", kind: "Synthesis", start: 10, duration: 2, durLabel: "2m", status: "done" },
					],
				},
				{
					id: "ps-pricing",
					slug: "zurich",
					title: "Model pricing and margin",
					kind: "Pricing",
					start: 11.5,
					duration: 4.5,
					durLabel: "4m 30s",
					status: "paused",
				},
				{
					id: "ps-launch",
					slug: "kyoto",
					title: "Draft the launch plan",
					kind: "Queued",
					start: 16,
					duration: 3,
					durLabel: "Paused",
					status: "paused",
				},
			],
		},
		// Job 4: Failed variant of Website build with Retry
		failedJob: {
			id: "job-199",
			title: "Build the store website",
			subtitle: `3 squadmates · 6 steps · ${bdi("job-199")}`,
			state: "failed",
			scale: 45,
			ticks: [0, 15, 30, 45],
			stats: [
				{ label: "Elapsed", value: "31m 40s" },
				{ label: "Steps", value: "4 / 6" },
				{ label: "Failed", value: "1 step" },
				{ label: "Squadmates", value: "3" },
			],
			lanes: [
				{ slug: "pisa", role: "Pages" },
				{ slug: "kyoto", role: "Copy" },
				{ slug: "giza", role: "Products" },
			],
			steps: [
				{
					id: "fl-pages",
					slug: "pisa",
					title: "Build store pages",
					kind: "Pages",
					start: 0,
					duration: 20,
					durLabel: "20m",
					status: "done",
					folded: true,
					children: [
						{ id: "fl-s1", slug: "pisa", icon: "layers", title: "Assemble layout shell and navigation", kind: "Layout", start: 0, duration: 8, durLabel: "8m", status: "done" },
						{ id: "fl-s2", slug: "pisa", icon: "layers", title: "Build hero, catalog grid and checkout drawer", kind: "Templates", start: 8, duration: 12, durLabel: "12m", status: "done" },
					],
				},
				{
					id: "fl-copy",
					slug: "kyoto",
					title: "Write English and Arabic copy",
					kind: "Copy",
					start: 10,
					duration: 18,
					durLabel: "18m",
					status: "done",
				},
				{
					id: "fl-products",
					slug: "giza",
					title: "Prepare products and stock feed",
					kind: "Products",
					start: 22,
					duration: 9.7,
					durLabel: "9m 40s",
					status: "failed",
					selected: true,
					detail: {
						input: "Riyadh warehouse SKU feed (32 items) for Store workspace draft.",
						error: `Inventory connector returned ${bdi("504 Gateway Timeout")} while exporting photos for ${bdi("SKU-4412")}. 28 of 32 items exported before timeout.`,
						outputs: [
							{ kind: "file", label: bdi("catalog-partial-28.json"), meta: "28 / 32 SKUs · incomplete" },
						],
						retry: true,
					},
				},
			],
		},
		sections: {
			boardEyebrow: "In context",
			boardHeading: "Inside the Team board live work pane",
			boardLead:
				"Both background jobs sit in the Live work pane beside the Team board thread, reusing the AppShell, PageHeader and Card chrome from team-board. Selecting a step inside the narrow pane opens its details in a side sheet from the inline end.",
			specimensEyebrow: "Stand-alone specimens",
			specimensHeading: "RunWaterfall states, folding and detail panels",
			specimensLead:
				"Every required state shown at full width with its D36 motion recipe caption. Click parent chevrons to fold or unfold, or click any step row to inspect its details.",
			spec1Title: "1 · Market-research job — Working, unfolded parent, live playhead and sources detail",
			spec1Motion: `D36 motion: running bar grows smoothly along the inline axis (${tok("--ts-duration-enter")} ${tok("--ts-ease-move")}); live playhead pulses gently; completed bars reveal once in view (${tok("--ts-stagger")} 40 ms); detail panel enters with ${tok("--ts-duration-enter")} ${tok("--ts-ease-enter")}. Reduced motion: playhead and growth stop; panel fades in.`,
			spec2Title: "2 · Website-build job — Done, draft page link and output files",
			spec2Motion: `D36 motion: done badge uses icon swap (${tok("--ts-duration-enter")} ${tok("--ts-ease-pop")}); summary tiles use rolling digits (${tok("--ts-stagger")}, ${tok("--ts-ease-move")}); Open draft button uses press scale 0.97 (${tok("--ts-duration-press")}). Reduced motion: fade only.`,
			spec3Title: "3 · Folded parent and Paused state",
			spec3Motion: `D36 motion: fold/unfold chevron swaps with ${tok("--ts-duration-basic")} ${tok("--ts-ease-move")}; nested rows enter/exit with ${tok("--ts-duration-enter")} ${tok("--ts-ease-enter")} / ${tok("--ts-duration-exit")} ${tok("--ts-ease-exit")}; Resume uses press scale 0.97. Reduced motion: instant height with opacity fade.`,
			spec4Title: "4 · Failed step variant with Retry",
			spec4Motion: `D36 motion: failed state badge appears without looping animation; Retry button uses press scale 0.97 (${tok("--ts-duration-press")} ${tok("--ts-ease-pop")}). Reduced motion: pressed colour only.`,
			mobileHeading: "390 px phone view: stacked waterfall list and step detail sheet",
			mobileTabLabel: "Stacked list with proportional inline bars (390 px)",
			mobileSheetLabel: "Selected step detail in a bottom sheet (on tap)",
			mobileNotesTitle: "Mobile layout and RTL rules (D36, D41)",
			mobileNotes: [
				"At 390 px, RunWaterfall switches to a stacked step list with a proportional inline bar beneath each step title. Full step names stay legible without horizontal page overflow.",
				"Tapping a step on a phone opens its detail panel (what it took in, sources, links or files, and Retry on failure) in a bottom sheet over the Live work tab.",
				"In RTL (Arabic), the time axis mirrors so 0m starts on the right and bars grow right-to-left via logical inset-inline-start. URLs, file names and job IDs remain isolated LTR.",
				"Only one squadmate animates at a time (D33). Reduced motion stops dashed-bar growth and the live playhead pulse while keeping every state and word clear.",
			],
		},
	},
	ar: {
		eyebrow: "v0.5 · لوحة الفريق · D41",
		pageTitle: "شلال المهمة (RunWaterfall)",
		pageLead:
			"عرض التقدّم للمهام الطويلة في الخلفية. لكل عضو فريق مسار على محور الدقائق أو الساعات، وتُطوى الخطوات الفرعية وتُفتح، وتنمو الخطوة الجارية بخط متقطع حتى مؤشّر «الآن»، ويفتح النقر على أي خطوة تفاصيل ما استلمته وما أنتجته.",
		motionModeFull: "حركة كاملة",
		motionModeReduced: "حركة مخففة",
		workspace: "مساحة عمل المتجر",
		brandMark: "م",
		nav: ["نظرة عامة", "لوحة الفريق", "الطلبات", "القواعد", "المحادثة"],
		squad: "فريقك",
		squadmates: [
			["petra", "قائدة الفريق", "idle"],
			["rio", "التسويق", "running"],
			["zurich", "المالية", "done"],
			["kyoto", "الدعم", "running"],
			["pisa", "الطلبات", "done"],
			["giza", "المخزون", "idle"],
		],
		user: ["مو", "صاحب المتجر"],
		boardTitle: "لوحة الفريق",
		boardSubtitle: "مهام الخلفية · الأشخاص وفريقك يعملون في محادثة واحدة",
		onlineCount: "٦ متصلون",
		boardSettings: "قواعد اللوحة",
		tabs: ["المحادثة", "العمل الجاري"],
		threadTitle: "إطلاق الرياض وبناء المتجر",
		activeJobsBadge: "مهمتان في الخلفية",
		viaMoe: "عبر مو",
		moe: { name: "مو", initials: "مو", role: "صاحب المتجر" },
		messages: {
			m1: `<span class="tb-mention">@بترا</span> نسّق بحث سوق الأدوات المنزلية في الرياض مع ريو وزيورخ وكيوتو، وأبقِ بناء موقع المتجر جاهزًا للمراجعة فور انتهاء بيزا وكيوتو والجيزة.`,
			m2: `بدأت المهمتان في الخلفية. أنهى ريو مقارنة ستة متاجر للأدوات المنزلية في الرياض وأكمل زيورخ نموذج التسعير، وكيوتو يعمل الآن على مسودة خطة الإطلاق.`,
			m3: `اكتمل بناء موقع المتجر. الصفحات الثلاث والنصوص بالعربية والإنجليزية وملفات المنتجات جاهزة في معاينة المسودة.`,
		},
		times: { t1: "٠٩:١٠", t2: "٠٩:٢٨", t3: "٠٩:٥٢" },
		composer: {
			placeholder: "اكتب للفريق أو أشر إلى أحد أعضاء الفريق بـ @",
			value: "اطلب من ",
			mention: "@كيوتو",
			tail: " إضافة شرائح التوصيل في خطة الإطلاق",
			sendLabel: "إرسال الرسالة",
			mentionHeading: "إشارة",
		},
		workPane: {
			title: "العمل الجاري",
			subtitle: "مهام طويلة في الخلفية مع شلال التقدّم المباشر",
		},
		labels: {
			steps: "الخطوات",
			now: "الآن",
			running: "قيد العمل",
			elapsed: "الوقت المنقضي",
			stepsTile: "الخطوات",
			outputs: "المخرجات",
			squadmates: "الفريق",
			tookIn: "المدخلات",
			produced: "المخرجات",
			stepDetails: "تفاصيل الخطوة",
			closeDetail: "إغلاق تفاصيل الخطوة",
			pause: "إيقاف مؤقت",
			resume: "متابعة",
			retry: "إعادة المحاولة",
			retryStep: "إعادة الخطوة",
			openFull: "فتح المهمة كاملة",
			openDraft: "فتح المسودة",
			working: "قيد العمل",
			paused: "متوقف مؤقتًا",
			done: "تم",
			failed: "فشل",
			nestedCount: (n) => `${num(n, "ar")} خطوات`,
			startAt: (m) => `البداية ${m}`,
			duration: (d) => `المدة ${d}`,
		},
		marketJob: {
			id: "job-204",
			title: "بحث سوق الأدوات المنزلية في الرياض",
			subtitle: `٤ أعضاء · ٧ خطوات · ${bdi("job-204")}`,
			state: "working",
			scale: 25,
			ticks: [0, 5, 10, 15, 20, 25],
			now: 17.5,
			stats: [
				{ label: "الوقت المنقضي", value: "١٧ د ٣٠ ث" },
				{ label: "الخطوات", value: "٦ / ٧" },
				{ label: "المخرجات", value: "٦ مصادر" },
				{ label: "الفريق", value: "٤" },
			],
			lanes: [
				{ slug: "petra", role: "القيادة" },
				{ slug: "rio", role: "البحث" },
				{ slug: "zurich", role: "التسعير" },
				{ slug: "kyoto", role: "خطة الإطلاق" },
			],
			steps: [
				{
					id: "mr-plan",
					slug: "petra",
					title: "تخطيط نطاق البحث",
					kind: "تخطيط",
					start: 0,
					duration: 2.5,
					durLabel: "٢ د ٣٠ ث",
					status: "done",
					detail: {
						input: "ملخّص مو: حصر منافسي الأدوات المنزلية في الرياض، ووعود التوصيل، ونطاقات الأسعار، ورسائل الإطلاق.",
						outputs: [
							{ kind: "file", label: bdi("riyadh-research-brief.md"), meta: "٤ أسئلة بحثية · ٦ متاجر مستهدفة" },
						],
					},
				},
				{
					id: "mr-research",
					slug: "rio",
					title: "بحث المنافسين والأسعار",
					kind: "بحث",
					start: 2.5,
					duration: 9.5,
					durLabel: "٩ د ٣٠ ث",
					status: "done",
					children: [
						{
							id: "mr-search",
							slug: "rio",
							icon: "search",
							title: "البحث عن متاجر الأدوات المنزلية في الرياض",
							kind: "بحث ويب",
							start: 2.5,
							duration: 3,
							durLabel: "٣ د",
							status: "done",
							detail: {
								input: "استعلامات تغطي أدوات المائدة الخزفية ومفارش الكتان والتوصيل في اليوم نفسه بالرياض.",
								outputs: [
									{ kind: "source", label: "دليل متاجر الأدوات المنزلية بالرياض", url: "https://directory.sa/home-goods/riyadh", meta: "فهرسة ١٨ متجرًا نشطًا" },
									{ kind: "source", label: "تقرير لوجستيات التجارة الإلكترونية ٢٠٢٦", url: "https://reports.commerce.sa/logistics-2026", meta: "مؤشرات مواعيد التوصيل السريع" },
								],
							},
						},
						{
							id: "mr-compare",
							slug: "rio",
							icon: "compare",
							title: "مقارنة ٦ متاجر",
							kind: "٦ متاجر",
							start: 5.5,
							duration: 4.5,
							durLabel: "٤ د ٣٠ ث",
							status: "done",
							selected: true,
							detail: {
								input: "أبرز ٦ متاجر أدوات منزلية في الرياض مرتّبة حسب سرعة التوصيل وتنوع الأصناف وعروض الحزم.",
								outputs: [
									{ kind: "source", label: "المتجر أ — أدوات المائدة والضيافة", url: "https://riyadh-retail-a.example/tableware", meta: `متوسط السلة ${fmt.sar(340, "ar")} · توصيل خلال ٢٤ ساعة` },
									{ kind: "source", label: "المتجر ب — المفروشات الخفيفة", url: "https://riyadh-retail-b.example/living", meta: `متوسط السلة ${fmt.sar(410, "ar")} · شحن مجاني فوق ${fmt.sar(300, "ar")}` },
									{ kind: "source", label: "المتجر ج — المطبخ والتنظيم", url: "https://riyadh-retail-c.example/kitchen", meta: "خصم ١٥٪ على حزم ٣ قطع فأكثر" },
									{ kind: "file", label: bdi("riyadh-6-stores-matrix.csv"), meta: "٦ متاجر · مقارنة ٤٢ صنفًا" },
								],
							},
						},
						{
							id: "mr-summarize",
							slug: "rio",
							icon: "doc",
							title: "تلخيص نتائج السوق",
							kind: "ملخص",
							start: 10,
							duration: 2,
							durLabel: "٢ د",
							status: "done",
							detail: {
								input: "مصفوفة الأسعار الموحّدة وشروط الشحن لـ ٦ متاجر في الرياض.",
								outputs: [
									{ kind: "file", label: bdi("competitor-summary.md"), meta: "٣ فجوات سعرية · فرصتا توصيل" },
								],
							},
						},
					],
				},
				{
					id: "mr-pricing",
					slug: "zurich",
					title: "نمذجة التسعير والهامش",
					kind: "تسعير",
					start: 11.5,
					duration: 4.5,
					durLabel: "٤ د ٣٠ ث",
					status: "done",
					detail: {
						input: "مصفوفة أسعار المنافسين من ريو مع تكاليف مساحة عمل المتجر وأسعار الشحن داخل الرياض.",
						outputs: [
							{ kind: "file", label: bdi("pricing-model-sar.xlsx"), meta: "٣ شرائح سعرية · هامش مستهدف ٣٨٪" },
						],
					},
				},
				{
					id: "mr-launch",
					slug: "kyoto",
					title: "إعداد مسودة خطة الإطلاق",
					kind: "خطة الإطلاق",
					start: 14.5,
					duration: 3,
					durLabel: "٣ د…",
					status: "running",
					detail: {
						input: "ملخص المنافسين من ريو وشرائح الهامش بالريال من زيورخ.",
						outputs: [
							{ kind: "draft", label: "خطة إطلاق الرياض (مسودة قيد الإعداد)", meta: "القسم ٢ من ٤ · الرسائل وجدول القنوات" },
						],
					},
				},
			],
		},
		websiteJob: {
			id: "job-198",
			title: "بناء موقع المتجر",
			subtitle: `٣ أعضاء · ٦ خطوات · ${bdi("job-198")}`,
			state: "done",
			scale: 45,
			ticks: [0, 15, 30, 45],
			stats: [
				{ label: "الوقت المنقضي", value: "٤٢ د ١٠ ث" },
				{ label: "الخطوات", value: "٦ / ٦" },
				{ label: "المخرجات", value: "مسودة · ٣ ملفات" },
				{ label: "الفريق", value: "٣" },
			],
			lanes: [
				{ slug: "pisa", role: "الصفحات" },
				{ slug: "kyoto", role: "النصوص" },
				{ slug: "giza", role: "المنتجات" },
			],
			steps: [
				{
					id: "wb-pages",
					slug: "pisa",
					title: "بناء صفحات المتجر",
					kind: "الصفحات",
					start: 0,
					duration: 20,
					durLabel: "٢٠ د",
					status: "done",
					selected: true,
					detail: {
						input: "مواصفات تخطيط مساحة عمل المتجر وبنية التنقل ورموز الاتجاهين.",
						outputs: [
							{ kind: "link", label: "معاينة مسودة موقع المتجر", url: "https://preview.store-workspace.example/draft-198", meta: "قوالب الرئيسية والتصنيفات والمنتج" },
							{ kind: "file", label: bdi("store-home.html"), meta: "٤٨ ك.ب · متوافق مع العربية والإنجليزية" },
							{ kind: "file", label: bdi("collection-grid.html"), meta: "٣٦ ك.ب · مُختبر على ٣٩٠ بكسل" },
						],
					},
					children: [
						{ id: "wb-shell", slug: "pisa", icon: "layers", title: "تجميع هيكل الصفحة والتنقل", kind: "تخطيط", start: 0, duration: 8, durLabel: "٨ د", status: "done" },
						{ id: "wb-sections", slug: "pisa", icon: "layers", title: "بناء الواجهة وشبكة المنتجات وسلة الدفع", kind: "قوالب", start: 8, duration: 12, durLabel: "١٢ د", status: "done" },
					],
				},
				{
					id: "wb-copy",
					slug: "kyoto",
					title: "كتابة النصوص بالعربية والإنجليزية",
					kind: "النصوص",
					start: 10,
					duration: 18,
					durLabel: "١٨ د",
					status: "done",
					detail: {
						input: "دليل نبرة مساحة عمل المتجر وتموضع إطلاق الرياض.",
						outputs: [
							{ kind: "file", label: bdi("store-copy-en-ar.md"), meta: "١٤ قسمًا · ثنائي اللغة" },
						],
					},
				},
				{
					id: "wb-products",
					slug: "giza",
					title: "تجهيز المنتجات ومغذّي المخزون",
					kind: "المنتجات",
					start: 22,
					duration: 20.1,
					durLabel: "٢٠ د ١٠ ث",
					status: "done",
					detail: {
						input: "قائمة أصناف مستودع الرياض (٣٢ منتجًا) بالأبعاد والأسعار بالريال والكميات.",
						outputs: [
							{ kind: "file", label: bdi("catalog-products.json"), meta: "٣٢ صنفًا · الصور والمخزون متزامنة" },
						],
					},
				},
			],
		},
		pausedJob: {
			id: "job-204",
			title: "بحث سوق الأدوات المنزلية في الرياض",
			subtitle: `٤ أعضاء · ٧ خطوات · ${bdi("job-204")}`,
			state: "paused",
			scale: 25,
			ticks: [0, 5, 10, 15, 20, 25],
			stats: [
				{ label: "الوقت المنقضي", value: "١٦ د" },
				{ label: "الخطوات", value: "٥ / ٧" },
				{ label: "المخرجات", value: "٦ مصادر" },
				{ label: "بانتظار", value: "مو" },
			],
			lanes: [
				{ slug: "petra", role: "القيادة" },
				{ slug: "rio", role: "البحث" },
				{ slug: "zurich", role: "التسعير" },
				{ slug: "kyoto", role: "خطة الإطلاق" },
			],
			pauseNote: "توقفت المهمة قبل بدء كيوتو بمسودة خطة الإطلاق. أكّد شريحة الهامش مع زيورخ للمتابعة.",
			steps: [
				{ id: "ps-plan", slug: "petra", title: "تخطيط نطاق البحث", kind: "تخطيط", start: 0, duration: 2.5, durLabel: "٢ د ٣٠ ث", status: "done" },
				{
					id: "ps-research",
					slug: "rio",
					title: "بحث المنافسين والأسعار",
					kind: "بحث",
					start: 2.5,
					duration: 9.5,
					durLabel: "٩ د ٣٠ ث",
					status: "done",
					folded: true,
					children: [
						{ id: "ps-c1", slug: "rio", icon: "search", title: "البحث عن متاجر الأدوات المنزلية في الرياض", kind: "بحث ويب", start: 2.5, duration: 3, durLabel: "٣ د", status: "done" },
						{ id: "ps-c2", slug: "rio", icon: "compare", title: "مقارنة ٦ متاجر", kind: "٦ متاجر", start: 5.5, duration: 4.5, durLabel: "٤ د ٣٠ ث", status: "done" },
						{ id: "ps-c3", slug: "rio", icon: "doc", title: "تلخيص نتائج السوق", kind: "ملخص", start: 10, duration: 2, durLabel: "٢ د", status: "done" },
					],
				},
				{ id: "ps-pricing", slug: "zurich", title: "نمذجة التسعير والهامش", kind: "تسعير", start: 11.5, duration: 4.5, durLabel: "٤ د ٣٠ ث", status: "paused" },
				{ id: "ps-launch", slug: "kyoto", title: "إعداد مسودة خطة الإطلاق", kind: "بانتظار", start: 16, duration: 3, durLabel: "متوقف", status: "paused" },
			],
		},
		failedJob: {
			id: "job-199",
			title: "بناء موقع المتجر",
			subtitle: `٣ أعضاء · ٦ خطوات · ${bdi("job-199")}`,
			state: "failed",
			scale: 45,
			ticks: [0, 15, 30, 45],
			stats: [
				{ label: "الوقت المنقضي", value: "٣١ د ٤٠ ث" },
				{ label: "الخطوات", value: "٤ / ٦" },
				{ label: "تعذّرت", value: "خطوة واحدة" },
				{ label: "الفريق", value: "٣" },
			],
			lanes: [
				{ slug: "pisa", role: "الصفحات" },
				{ slug: "kyoto", role: "النصوص" },
				{ slug: "giza", role: "المنتجات" },
			],
			steps: [
				{
					id: "fl-pages",
					slug: "pisa",
					title: "بناء صفحات المتجر",
					kind: "الصفحات",
					start: 0,
					duration: 20,
					durLabel: "٢٠ د",
					status: "done",
					folded: true,
					children: [
						{ id: "fl-s1", slug: "pisa", icon: "layers", title: "تجميع هيكل الصفحة والتنقل", kind: "تخطيط", start: 0, duration: 8, durLabel: "٨ د", status: "done" },
						{ id: "fl-s2", slug: "pisa", icon: "layers", title: "بناء الواجهة وشبكة المنتجات وسلة الدفع", kind: "قوالب", start: 8, duration: 12, durLabel: "١٢ د", status: "done" },
					],
				},
				{ id: "fl-copy", slug: "kyoto", title: "كتابة النصوص بالعربية والإنجليزية", kind: "النصوص", start: 10, duration: 18, durLabel: "١٨ د", status: "done" },
				{
					id: "fl-products",
					slug: "giza",
					title: "تجهيز المنتجات ومغذّي المخزون",
					kind: "المنتجات",
					start: 22,
					duration: 9.7,
					durLabel: "٩ د ٤٠ ث",
					status: "failed",
					selected: true,
					detail: {
						input: "مغذّي أصناف مستودع الرياض (٣٢ منتجًا) لمسودة مساحة عمل المتجر.",
						error: `أعاد موصّل المخزون خطأ ${bdi("504 Gateway Timeout")} أثناء تصدير صور الصنف ${bdi("SKU-4412")}. تم تصدير ٢٨ من أصل ٣٢ صنفًا قبل انتهاء المهلة.`,
						outputs: [
							{ kind: "file", label: bdi("catalog-partial-28.json"), meta: "٢٨ / ٣٢ صنفًا · غير مكتمل" },
						],
						retry: true,
					},
				},
			],
		},
		sections: {
			boardEyebrow: "في السياق",
			boardHeading: "داخل لوحة العمل الجاري في لوحة الفريق",
			boardLead:
				"تظهر المهمتان الطويلتان في لوحة العمل الجاري بجانب محادثة لوحة الفريق، مع إعادة استخدام هيكل التطبيق ورأس الصفحة والبطاقات من تصميم لوحة الفريق. ويفتح اختيار أي خطوة داخل اللوحة الضيقة تفاصيلها في لوحة جانبية من طرف النهاية.",
			specimensEyebrow: "عيّنات مستقلة",
			specimensHeading: "حالات شلال المهمة والطي ولوحة التفاصيل",
			specimensLead:
				"كل حالة مطلوبة معروضة بالعرض الكامل مع وصفة حركة D36 الخاصة بها. انقر على أسهم الطي لإخفاء الخطوات الفرعية أو إظهارها، أو انقر على أي صف لمعاينة تفاصيله.",
			spec1Title: "١ · بحث السوق — قيد العمل، خطوات فرعية مفتوحة، مؤشّر الآن وتفاصيل المصادر",
			spec1Motion: `حركة D36: ينمو الشريط الجاري بسلاسة على المحور الأفقي (${tok("--ts-duration-enter")} ${tok("--ts-ease-move")})، وينبض مؤشّر «الآن» بهدوء، وتظهر الأشرطة المكتملة عند الدخول (${tok("--ts-stagger")} ٤٠ مللي ثانية)، وتدخل لوحة التفاصيل بـ ${tok("--ts-duration-enter")} ${tok("--ts-ease-enter")}. مع الحركة المخفّضة: يتوقف النمو ومؤشّر الآن وتظهر اللوحة بالتلاشي.`,
			spec2Title: "٢ · بناء موقع المتجر — مكتمل، رابط المسودة وملفات المخرجات",
			spec2Motion: `حركة D36: تستخدم شارة الاكتمال تبديل الأيقونة (${tok("--ts-duration-enter")} ${tok("--ts-ease-pop")})، وتستخدم بطاقات الملخص الأرقام الدوّارة (${tok("--ts-stagger")}, ${tok("--ts-ease-move")})، ويستخدم زر فتح المسودة مقياس الضغط ${bdi("0.97")} (${tok("--ts-duration-press")}). مع الحركة المخفّضة: تلاشي فقط.`,
			spec3Title: "٣ · خطوة أب مطوية وحالة التوقف المؤقت",
			spec3Motion: `حركة D36: يدور سهم الطي وفق ${tok("--ts-duration-basic")} ${tok("--ts-ease-move")} ويعكس اتجاهه في العربية، وتدخل الخطوات الفرعية وتخرج بـ ${tok("--ts-duration-enter")} ${tok("--ts-ease-enter")} / ${tok("--ts-duration-exit")} ${tok("--ts-ease-exit")}. مع الحركة المخفّضة: تبديل فوري مع تلاشي.`,
			spec4Title: "٤ · حالة فشل خطوة مع زر إعادة المحاولة",
			spec4Motion: `حركة D36: تظهر شارة الفشل دون حركة متكررة، ويستخدم زر إعادة المحاولة مقياس الضغط ${bdi("0.97")} (${tok("--ts-duration-press")} ${tok("--ts-ease-pop")}). مع الحركة المخفّضة: لون الضغط فقط.`,
			mobileHeading: "عرض الهاتف (٣٩٠ بكسل): قائمة مكدّسة مع أشرطة نسبية ولوحة سفلية للتفاصيل",
			mobileTabLabel: "قائمة مكدّسة مع أشرطة زمنية نسبية (٣٩٠ بكسل)",
			mobileSheetLabel: "تفاصيل الخطوة المختارة في لوحة سفلية (عند النقر)",
			mobileNotesTitle: "قواعد الهاتف والاتجاه من اليمين إلى اليسار (D36, D41)",
			mobileNotes: [
				"على عرض ٣٩٠ بكسل ينتقل شلال المهمة إلى قائمة خطوات مكدّسة مع شريط زمني نسبي أسفل عنوان كل خطوة، فتبقى الأسماء واضحة بلا تمرير أفقي للصفحة.",
				"يفتح النقر على أي خطوة في الهاتف لوحة تفاصيلها (المدخلات، والمصادر أو الملفات، وزر إعادة المحاولة عند الفشل) في لوحة سفلية فوق تبويب العمل الجاري.",
				"في العربية ينعكس المحور الزمني تلقائيًا بحيث تبدأ الدقيقة ٠ من اليمين وتنمو الأشرطة من اليمين إلى اليسار عبر inset-inline-start، بينما تبقى الروابط وأسماء الملفات والمعرّفات معزولة من اليسار إلى اليمين.",
				"يتحرك عضو فريق واحد فقط في الوقت نفسه (D33)، وتوقف الحركة المخفّضة نمو الشريط المتقطع ونبض مؤشّر الآن مع الحفاظ على وضوح الحالة بالكلمات.",
			],
		},
	},
};

function avatar({ kind = "initials", text = "", slug = "petra", state = "idle", size = "md", presence = "", alt = "" }) {
	const px = size === "sm" ? 24 : size === "lg" ? 40 : 32;
	const inner =
		kind === "mate"
			? `<span class="ts-avatar__mate">${mate(slug, px, state)}</span>`
			: `<span class="ts-avatar__fallback" aria-hidden="true">${text}</span>`;
	const dot = presence
		? `<span class="ts-avatar__presence ts-avatar__presence--${presence}" data-presence="${presence}" aria-hidden="true"></span>`
		: "";
	return `<span class="ts-avatar ts-avatar--${size}" data-slot="avatar"${alt ? ` aria-label="${alt}"` : ""}>${inner}${dot}</span>`;
}

function avatarStack(items, overflow, l, size = "sm") {
	const more = overflow
		? `<span class="ts-avatar-stack__more ts-avatar--${size}" aria-label="+${overflow}">+${num(overflow, l)}</span>`
		: "";
	return `<div class="ts-avatar-stack" data-slot="avatar-stack">${items.join("")}${more}</div>`;
}

function findSelectedStep(job) {
	for (const s of job.steps) {
		if (s.selected) return s;
		if (s.children) {
			for (const ch of s.children) {
				if (ch.selected) return ch;
			}
		}
	}
	return null;
}

function detailPanel(step, job, l, { inSheet = false } = {}) {
	const c = copy[l];
	const lb = c.labels;
	if (!step) return "";
	const d = step.detail || {};
	const tone =
		step.status === "failed"
			? "danger"
			: step.status === "running"
				? "info"
				: step.status === "paused"
					? "warning"
					: "success";
	const stateText =
		step.status === "failed"
			? lb.failed
			: step.status === "running"
				? lb.running
				: step.status === "paused"
					? lb.paused
					: lb.done;

	const outputsHtml = (d.outputs || [])
		.map((o) => {
			const glyph =
				o.kind === "link"
					? ico.link
					: o.kind === "source"
						? ico.ext
						: o.kind === "draft"
							? ico.doc
							: ico.file;
			const urlLine = o.url ? `<span class="ts-wf-out__url">${bdi(o.url)}</span>` : "";
			return `<li class="ts-wf-out__item">
        <span class="ts-wf-out__ico" aria-hidden="true">${glyph}</span>
        <div class="ts-wf-out__copy">
          <div class="ts-wf-out__head">
            <strong class="ts-wf-out__label">${o.label}</strong>
            ${o.kind === "link" ? `<span class="ts-wf-out__action">${lb.openDraft}</span>` : ""}
          </div>
          ${urlLine}
          ${o.meta ? `<span class="ts-wf-out__meta">${o.meta}</span>` : ""}
        </div>
      </li>`;
		})
		.join("");

	const errHtml = d.error
		? `<div class="ts-wf-detail__error" role="alert"><span class="rw-ico" aria-hidden="true">${ico.alert}</span><span>${d.error}</span></div>`
		: "";

	const retryHtml = d.retry
		? `<div class="ts-wf-detail__actions"><button type="button" class="ts-button ts-button--solid ts-button--sm ts-motion-press" data-slot="button"><span class="rw-ico">${ico.retry}</span>${lb.retryStep}</button></div>`
		: "";

	const headMeta = `${lb.startAt(durMin(step.start, l))} · ${lb.duration(step.durLabel)}`;

	return `<section class="ts-wf-detail${inSheet ? " ts-wf-detail--sheet" : ""}" data-slot="run-waterfall-detail" aria-label="${step.title}">
    <header class="ts-wf-detail__head">
      <div class="ts-wf-detail__who">
        <span class="ts-wf-detail__mate">${mate(step.slug, 24, step.status === "failed" ? "escalated" : step.status === "running" ? "running" : "done")}</span>
        <div class="ts-wf-detail__titles">
          <strong class="ts-wf-detail__title">${step.title}</strong>
          <span class="ts-wf-detail__meta">${mateName(step.slug, l)} · ${headMeta}</span>
        </div>
      </div>
      <div class="ts-wf-detail__right">
        <span data-slot="badge" class="ts-badge ts-badge--${tone}">${stateText}</span>
        ${inSheet ? "" : `<button type="button" class="ts-wf-detail__close" data-wf-close aria-label="${lb.closeDetail}">${icon.close}</button>`}
      </div>
    </header>
    ${errHtml}
    ${step.detail ? `<div class="ts-wf-detail__cols">
      <div class="ts-wf-detail__block">
        <h4>${lb.tookIn}</h4>
        <p>${d.input}</p>
      </div>
      <div class="ts-wf-detail__block">
        <h4>${lb.produced}</h4>
        <ul class="ts-wf-out">${outputsHtml}</ul>
      </div>
    </div>` : ""}
    ${retryHtml}
  </section>`;
}

function runWaterfall(job, l, { compact = false, showDetail = true, hideSelection = false, instanceId = "wf" } = {}) {
	const c = copy[l];
	const lb = c.labels;
	const tone = STATE_TONE[job.state];
	const stateText = lb[job.state];
	const scale = job.scale;
	const hasNow = job.state === "working" && typeof job.now === "number";
	const nowPct = hasNow ? Math.min(100, (job.now / scale) * 100) : null;

	const statsHtml = job.stats
		.map(
			(s) =>
				`<div class="ts-wf-stat" data-slot="run-waterfall-stat"><span class="ts-wf-stat__label">${s.label}</span><strong class="ts-wf-stat__value">${s.value}</strong></div>`,
		)
		.join("");

	const ticksHtml = job.ticks
		.map((t, i) => {
			// In compact mode, omit a penultimate tick that sits too close to the right-aligned last tick.
			if (compact && i === job.ticks.length - 2 && (job.ticks[i + 1] - t) / scale < 0.25) return "";
			const pct = (t / scale) * 100;
			const align = i === 0 ? "is-first" : i === job.ticks.length - 1 ? "is-last" : "";
			return `<span class="ts-wf-tick ${align}" style="inset-inline-start:${pct.toFixed(2)}%">${durMin(t, l)}</span>`;
		})
		.join("");

	const gridLinesHtml = job.ticks
		.map((t) => {
			const pct = (t / scale) * 100;
			return `<span class="ts-wf-gridline" style="inset-inline-start:${pct.toFixed(2)}%" aria-hidden="true"></span>`;
		})
		.join("");

	const playheadLine = hasNow
		? `<span class="ts-wf-playhead" style="inset-inline-start:${nowPct.toFixed(2)}%" aria-hidden="true"><span class="ts-wf-playhead__dot"></span></span>`
		: "";
	const playheadTag = hasNow
		? `<span class="ts-wf-now-tag" style="inset-inline-start:${nowPct.toFixed(2)}%">${lb.now}</span>`
		: "";

	const renderRow = (step, { isChild = false, parentId = "", hidden = false } = {}) => {
		const hasChildren = Boolean(step.children && step.children.length > 0);
		const isFolded = Boolean(step.folded);
		const isSelected = Boolean(step.selected) && !hideSelection;
		const startPct = (step.start / scale) * 100;
		const widthPct = Math.max(3.5, (step.duration / scale) * 100);
		const endPct = startPct + widthPct;

		// Decide duration label placement; in compact pane, hide when it does not fit without colliding with playhead or track edge.
		let durPlacement = "after";
		if (compact) {
			const neededPct = ((step.durLabel.length * 7 + 16) / 160) * 100;
			const endsAtNow = hasNow && Math.abs(endPct - nowPct) <= 1.2;
			const afterAvail = hasNow && endPct <= nowPct + 1.2 ? nowPct - endPct - 4 : 100 - endPct - 2;
			const beforeAvail = hasNow && startPct >= nowPct ? startPct - nowPct - 4 : startPct - 2;
			if (endsAtNow) {
				durPlacement = beforeAvail >= neededPct ? "before" : "hide";
			} else if (afterAvail >= neededPct) {
				durPlacement = "after";
			} else if (beforeAvail >= neededPct) {
				durPlacement = "before";
			} else {
				durPlacement = "hide";
			}
		} else if (endPct > 84 || (hasNow && endPct <= nowPct + 0.5 && nowPct - endPct < 14)) {
			durPlacement = "before";
		}

		const barCls = [
			"ts-wf-bar",
			isChild ? "ts-wf-bar--child" : "ts-wf-bar--parent",
			step.status === "running" && "ts-wf-bar--running",
			step.status === "paused" && "ts-wf-bar--paused",
			step.status === "failed" && "ts-wf-bar--failed",
		]
			.filter(Boolean)
			.join(" ");

		const rowCls = [
			"ts-wf-row",
			isChild && "ts-wf-row--child",
			isSelected && "is-selected",
			step.status === "failed" && "is-failed",
			hidden && "is-hidden",
		]
			.filter(Boolean)
			.join(" ");

		const mateState =
			step.status === "running"
				? "running"
				: step.status === "failed"
					? "escalated"
					: step.status === "paused"
						? "blocked"
						: "done";

		let leadHtml = "";
		if (isChild) {
			leadHtml = `<span class="ts-wf-row__tree" aria-hidden="true"></span><span class="ts-wf-row__glyph" aria-hidden="true">${ico[step.icon] || ico.doc}</span>`;
		} else {
			const toggle = hasChildren
				? `<button type="button" class="ts-wf-fold" data-wf-fold="${instanceId}-${step.id}" aria-expanded="${!isFolded}" aria-label="${step.title}"><span class="rw-ico${isFolded ? " rw-flip" : ""}">${isFolded ? ico.chevronRight : ico.chevronDown}</span></button>`
				: `<span class="ts-wf-fold-spacer" aria-hidden="true"></span>`;
			leadHtml = `${toggle}<span class="ts-wf-row__mate">${mate(step.slug, compact ? 20 : 24, mateState)}</span>`;
		}

		const countChip =
			hasChildren && isFolded
				? `<span class="ts-wf-count-chip">${lb.nestedCount(step.children.length)}</span>`
				: "";

		let durEl = "";
		if (durPlacement === "before") {
			durEl = `<span class="ts-wf-dur ts-wf-dur--before" style="inset-inline-start:calc(${startPct.toFixed(2)}% - var(--ts-space-1-5))">${step.durLabel}</span>`;
		} else if (durPlacement === "after") {
			durEl = `<span class="ts-wf-dur" style="inset-inline-start:calc(${endPct.toFixed(2)}% + var(--ts-space-2))">${step.durLabel}</span>`;
		}

		return `<div class="${rowCls}" role="row" data-wf-row="${instanceId}-${step.id}"${parentId ? ` data-wf-parent="${instanceId}-${parentId}"` : ""}${isSelected ? ' aria-selected="true"' : ""}>
      <div class="ts-wf-row__label" role="gridcell">
        ${leadHtml}
        <div class="ts-wf-row__copy">
          <span class="ts-wf-row__title">${step.title}</span>
          <span class="ts-wf-row__sub">${isChild ? step.kind : `${mateName(step.slug, l)} · ${step.kind}`}</span>
        </div>
        ${countChip}
      </div>
      <div class="ts-wf-row__track" role="gridcell">
        <div class="${barCls}" style="inset-inline-start:${startPct.toFixed(2)}%;inline-size:${widthPct.toFixed(2)}%" title="${step.title} (${step.durLabel})"></div>
        ${durEl}
      </div>
    </div>`;
	};

	const rowsHtml = job.steps
		.map((step) => {
			const parentRow = renderRow(step);
			if (!step.children || !step.children.length) return parentRow;
			const childRows = step.children
				.map((ch) => renderRow(ch, { isChild: true, parentId: step.id, hidden: Boolean(step.folded) }))
				.join("");
			return parentRow + childRows;
		})
		.join("");

	const legendHtml = [
		`<span class="ts-wf-legend__item"><span class="ts-wf-legend__swatch ts-wf-legend__swatch--done" aria-hidden="true"></span>${lb.done}</span>`,
		`<span class="ts-wf-legend__item"><span class="ts-wf-legend__swatch ts-wf-legend__swatch--running" aria-hidden="true"></span>${lb.running}</span>`,
		`<span class="ts-wf-legend__item"><span class="ts-wf-legend__swatch ts-wf-legend__swatch--paused" aria-hidden="true"></span>${lb.paused}</span>`,
		`<span class="ts-wf-legend__item"><span class="ts-wf-legend__swatch ts-wf-legend__swatch--failed" aria-hidden="true"></span>${lb.failed}</span>`,
	].join("");

	let footerAction = "";
	if (job.state === "working") {
		footerAction = `<button type="button" class="ts-button ts-button--soft ts-button--sm ts-motion-press" data-slot="button"><span class="rw-ico">${ico.pause}</span>${lb.pause}</button>`;
	} else if (job.state === "paused") {
		footerAction = `<button type="button" class="ts-button ts-button--solid ts-button--sm ts-motion-press" data-slot="button"><span class="rw-ico">${ico.play}</span>${lb.resume}</button>`;
	} else if (job.state === "failed" && !showDetail) {
		footerAction = `<button type="button" class="ts-button ts-button--soft ts-button--sm ts-motion-press" data-slot="button"><span class="rw-ico">${ico.retry}</span>${lb.retry}</button>`;
	} else {
		footerAction = `<button type="button" class="ts-button ts-button--ghost ts-button--sm ts-motion-press" data-slot="button">${lb.openFull}</button>`;
	}

	const pauseBanner = job.pauseNote
		? `<div class="ts-wf-banner ts-wf-banner--warning"><span class="rw-ico" aria-hidden="true">${ico.pause}</span><span>${job.pauseNote}</span></div>`
		: "";

	const selected = showDetail ? findSelectedStep(job) : null;

	return `<section class="ts-waterfall ts-waterfall--${job.state}${compact ? " ts-waterfall--compact" : ""}" data-slot="run-waterfall" data-state="${job.state}" data-wf-id="${instanceId}">
    <header class="ts-wf-head">
      <div class="ts-wf-head__top">
        <div class="ts-wf-head__id">
          <span class="ts-wf-head__icon" aria-hidden="true">${ico.waterfall}</span>
          <div class="ts-wf-head__copy">
            <h3 class="ts-wf-head__title">${job.title}</h3>
            <p class="ts-wf-head__sub">${job.subtitle}</p>
          </div>
        </div>
        <span data-slot="badge" class="ts-badge ts-badge--${tone} ts-wf-badge">${job.state === "working" ? '<span class="ts-wf-live-dot" aria-hidden="true"></span>' : ""}${stateText}</span>
      </div>
      <div class="ts-wf-stats">${statsHtml}</div>
      ${pauseBanner}
    </header>

    <div class="ts-wf-grid" role="grid" aria-label="${job.title}">
      <div class="ts-wf-axis${hasNow ? " has-now" : ""}" role="row">
        <div class="ts-wf-axis__label" role="columnheader"><span class="rw-ico" aria-hidden="true">${ico.steps}</span>${lb.steps}</div>
        <div class="ts-wf-axis__ticks" role="columnheader">${ticksHtml}${playheadTag}</div>
      </div>
      <div class="ts-wf-body">
        <div class="ts-wf-backdrop" aria-hidden="true">
          <div class="ts-wf-backdrop__spacer"></div>
          <div class="ts-wf-backdrop__tracks">${gridLinesHtml}${playheadLine}</div>
        </div>
        <div class="ts-wf-rows">${rowsHtml}</div>
      </div>
    </div>

    ${selected ? detailPanel(selected, job, l) : ""}

    <footer class="ts-wf-foot">
      <div class="ts-wf-legend">${legendHtml}</div>
      <div class="ts-wf-foot__actions">${footerAction}</div>
    </footer>
  </section>`;
}

// 390px stacked mobile waterfall component
function mobileStackedWaterfall(job, l) {
	const c = copy[l];
	const lb = c.labels;
	const tone = STATE_TONE[job.state];
	const scale = job.scale;
	const nowPct = typeof job.now === "number" ? (job.now / scale) * 100 : null;

	const renderMobItem = (step, isChild = false) => {
		const startPct = (step.start / scale) * 100;
		const widthPct = Math.max(5, (step.duration / scale) * 100);
		const barCls = [
			"ts-wf-bar",
			isChild ? "ts-wf-bar--child" : "ts-wf-bar--parent",
			step.status === "running" && "ts-wf-bar--running",
			step.status === "paused" && "ts-wf-bar--paused",
			step.status === "failed" && "ts-wf-bar--failed",
		]
			.filter(Boolean)
			.join(" ");

		return `<li class="ts-wf-mob__item${isChild ? " ts-wf-mob__item--child" : ""}${step.selected ? " is-selected" : ""}">
      <div class="ts-wf-mob__row">
        ${isChild ? `<span class="ts-wf-row__glyph" aria-hidden="true">${ico[step.icon] || ico.doc}</span>` : `<span class="ts-wf-row__mate">${mate(step.slug, 20, step.status === "running" ? "running" : "done")}</span>`}
        <span class="ts-wf-mob__title">${step.title}</span>
        <span class="ts-wf-mob__dur">${step.durLabel}</span>
      </div>
      <div class="ts-wf-mob__track" aria-hidden="true">
        ${nowPct !== null ? `<span class="ts-wf-mob__now" style="inset-inline-start:${nowPct.toFixed(2)}%"></span>` : ""}
        <span class="${barCls}" style="inset-inline-start:${startPct.toFixed(2)}%;inline-size:${widthPct.toFixed(2)}%"></span>
      </div>
    </li>`;
	};

	const listHtml = job.steps
		.map((s) => renderMobItem(s) + (s.children ? s.children.map((ch) => renderMobItem(ch, true)).join("") : ""))
		.join("");

	return `<section class="ts-wf-mob" aria-label="${job.title}">
    <header class="ts-wf-mob__head">
      <div class="ts-wf-mob__top">
        <strong>${job.title}</strong>
        <span data-slot="badge" class="ts-badge ts-badge--${tone} ts-wf-badge"><span class="ts-wf-live-dot" aria-hidden="true"></span>${lb[job.state]}</span>
      </div>
      <div class="ts-wf-mob__stats">
        ${job.stats
					.slice(0, 3)
					.map((st) => `<span><small>${st.label}</small><b>${st.value}</b></span>`)
					.join("")}
      </div>
    </header>
    <div class="ts-wf-mob__axis" aria-hidden="true">
      <span>${durMin(0, l)}</span>
      <span>${durMin(Math.round(scale / 2), l)}</span>
      <span>${durMin(scale, l)}</span>
    </div>
    <ol class="ts-wf-mob__list">${listHtml}</ol>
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
	return `<aside class="template-shell__sidebar" aria-label="${c.workspace}"><div class="ts-sidebar-shell"><div class="ts-sidebar-mobile-bar"><button type="button" class="ts-sidebar-menu" aria-label="${c.workspace}">${ico.menu}</button><span>${c.workspace}</span></div><nav aria-label="${c.workspace}" class="ts-sidebar template-shell__navigation"><div class="ts-sidebar-brand"><span class="ts-sidebar-brand-icon" aria-hidden="true">${c.brandMark}</span><span class="ts-sidebar-brand-copy"><strong>${c.workspace}</strong></span></div><section class="ts-sidebar-section"><h2>${c.workspace}</h2><div>${items}</div></section><section class="ts-sidebar-section"><h2>${c.squad}</h2><div>${squad}</div></section><div class="ts-sidebar-user"><span class="ts-sidebar-avatar" aria-hidden="true">${c.moe.initials}</span><span class="ts-sidebar-user-copy"><strong>${c.user[0]}</strong><span>${c.user[1]}</span></span></div></nav></div></aside>`;
}

function teamBoardFrame(l) {
	const c = copy[l];
	const onlineAvatars = [
		avatar({ kind: "initials", text: c.moe.initials, size: "sm", presence: "online", alt: c.moe.name }),
		avatar({ kind: "mate", slug: "petra", state: "idle", size: "sm", presence: "online", alt: mateName("petra", l) }),
		avatar({ kind: "mate", slug: "rio", state: "done", size: "sm", presence: "online", alt: mateName("rio", l) }),
		avatar({ kind: "mate", slug: "kyoto", state: "running", size: "sm", presence: "online", alt: mateName("kyoto", l) }),
	];

	return `<div class="frame">
  <div class="template-shell">
    ${sidebar(l)}
    <main class="template-shell__panel">
      <header data-slot="page-header" class="ts-page-header">
        <div class="ts-page-header__main">
          <div class="ts-page-header__copy">
            <h2 class="ts-page-header__title">${c.boardTitle}</h2>
            <p class="ts-page-header__subtitle">${c.boardSubtitle}</p>
          </div>
          <div class="ts-page-header__actions">
            <div class="tb-presence-group">${avatarStack(onlineAvatars, 2, l, "sm")}<span class="tb-presence-count">${c.onlineCount}</span></div>
            <button type="button" class="ts-button ts-button--soft ts-button--sm" data-slot="button"><span class="rw-ico">${ico.sliders}</span>${c.boardSettings}</button>
          </div>
        </div>
      </header>

      <div class="ts-segmented-control tb-mobile-tabs" data-slot="segmented-control" role="tablist">
        <button type="button" class="ts-segmented-control__item" data-slot="segmented-control-item" role="tab" aria-selected="false">${c.tabs[0]}</button>
        <button type="button" class="ts-segmented-control__item is-active" data-slot="segmented-control-item" data-checked role="tab" aria-selected="true">${c.tabs[1]} <span class="tb-tab-count">${num(2, l)}</span></button>
      </div>

      <div class="tb-wf-layout is-sheet-open" data-wf-board-layout>
        <section class="tb-thread" aria-label="${c.threadTitle}">
          <header class="tb-thread__header">
            <div class="tb-thread__title-row">
              <h3 class="tb-thread__title">${c.threadTitle}</h3>
              <span data-slot="badge" class="ts-badge ts-badge--info">${c.activeJobsBadge}</span>
            </div>
          </header>
          <div class="tb-thread__log">
            <article class="tb-msg">
              <div class="tb-msg__avatar">${avatar({ kind: "initials", text: c.moe.initials, size: "md", presence: "online", alt: c.moe.name })}</div>
              <div class="tb-msg__body">
                <div class="tb-msg__head">
                  <strong class="tb-msg__author">${c.moe.name}</strong>
                  <span class="tb-msg__role">${c.moe.role}</span>
                  <time class="tb-msg__time">${c.times.t1}</time>
                </div>
                <p class="tb-msg__text">${c.messages.m1}</p>
              </div>
            </article>
            <article class="tb-msg tb-msg--agent">
              <div class="tb-msg__avatar">${avatar({ kind: "mate", slug: "petra", state: "done", size: "md", presence: "online", alt: mateName("petra", l) })}</div>
              <div class="tb-msg__body">
                <div class="tb-msg__head">
                  <strong class="tb-msg__author">${mateName("petra", l)}</strong>
                  <span class="tb-via">${c.viaMoe}</span>
                  <time class="tb-msg__time">${c.times.t2}</time>
                </div>
                <p class="tb-msg__text">${c.messages.m2}</p>
              </div>
            </article>
            <article class="tb-msg tb-msg--agent">
              <div class="tb-msg__avatar">${avatar({ kind: "mate", slug: "pisa", state: "done", size: "md", presence: "online", alt: mateName("pisa", l) })}</div>
              <div class="tb-msg__body">
                <div class="tb-msg__head">
                  <strong class="tb-msg__author">${mateName("pisa", l)}</strong>
                  <span class="tb-via">${c.viaMoe}</span>
                  <time class="tb-msg__time">${c.times.t3}</time>
                </div>
                <p class="tb-msg__text">${c.messages.m3}</p>
              </div>
            </article>
          </div>
          <div class="tb-composer-wrap">
            <div class="ts-chat__composer tb-composer">
              <div class="tb-composer__input" role="textbox" aria-label="${c.composer.placeholder}">
                <span>${c.composer.value}</span><span class="tb-mention tb-mention--active">${c.composer.mention}</span><span>${c.composer.tail}</span>
              </div>
              <div class="ts-chat__composer-actions">
                <button type="button" class="ts-button ts-button--ghost ts-button--sm ts-button--icon-only" data-slot="button" aria-label="${c.composer.mentionHeading}"><span class="rw-ico">${ico.at}</span></button>
                <button type="button" class="ts-button ts-button--solid ts-button--pill ts-button--icon-only ts-chat__send" data-slot="button" aria-label="${c.composer.sendLabel}">${ico.send}</button>
              </div>
            </div>
          </div>
        </section>

        <aside class="tb-work" aria-label="${c.workPane.title}">
          <section data-slot="card" data-variant="default" class="ts-card">
            <header class="ts-card__header" data-slot="card-header">
              <div class="ts-card__heading">
                <div class="ts-card__title-row">
                  <h3 class="ts-card__title">${c.workPane.title}</h3>
                  <span class="ts-card__count">${num(2, l)}</span>
                </div>
                <p class="ts-card__subtitle">${c.workPane.subtitle}</p>
              </div>
            </header>
            <div class="ts-card__body tb-work__runs" data-slot="card-body">
              ${runWaterfall(c.marketJob, l, { compact: true, showDetail: false, instanceId: "pane-market" })}
              ${runWaterfall(c.websiteJob, l, { compact: true, showDetail: false, hideSelection: true, instanceId: "pane-website" })}
            </div>
          </section>
        </aside>

        <aside class="tb-side-sheet" role="dialog" aria-label="${c.labels.stepDetails}" data-wf-side-sheet>
          <header class="tb-side-sheet__bar">
            <span class="tb-side-sheet__title">${c.labels.stepDetails}</span>
            <button type="button" class="ts-wf-detail__close" data-wf-sheet-close aria-label="${c.labels.closeDetail}">${icon.close}</button>
          </header>
          <div class="tb-side-sheet__body">
            ${detailPanel(findSelectedStep(c.marketJob), c.marketJob, l, { inSheet: true })}
          </div>
        </aside>
      </div>
    </main>
  </div>
</div>`;
}

function phoneSection(l) {
	const c = copy[l];
	const s = c.sections;
	const selectedMarketStep = findSelectedStep(c.marketJob);
	const phoneTop = `<div class="tb-phone-top">
    <div class="tb-phone-head">
      <strong>${c.boardTitle}</strong>
      ${avatarStack(
				[
					avatar({ kind: "initials", text: c.moe.initials, size: "sm", presence: "online" }),
					avatar({ kind: "mate", slug: "rio", state: "done", size: "sm", presence: "online" }),
					avatar({ kind: "mate", slug: "kyoto", state: "running", size: "sm", presence: "online" }),
				],
				3,
				l,
				"sm",
			)}
    </div>
    <div class="ts-segmented-control tb-phone-tabs" data-slot="segmented-control" role="tablist">
      <button type="button" class="ts-segmented-control__item" data-slot="segmented-control-item" role="tab" aria-selected="false">${c.tabs[0]}</button>
      <button type="button" class="ts-segmented-control__item is-active" data-slot="segmented-control-item" data-checked role="tab" aria-selected="true">${c.tabs[1]} <span class="tb-tab-count">${num(2, l)}</span></button>
    </div>
  </div>`;

	return `<div class="tb-mobile-row">
    <section class="spec-cell">
      <h2>${s.mobileNotesTitle}</h2>
      <ul class="spec-notes">${s.mobileNotes.map((n) => `<li>${n}</li>`).join("")}</ul>
    </section>
    <section class="spec-cell">
      <h2>${s.mobileHeading}</h2>
      <div class="tb-phones">
        <figure class="tb-phone-col">
          <div class="phone">
            <div class="phone__screen">
              ${phoneTop}
              <div class="tb-phone-body">
                ${mobileStackedWaterfall(c.marketJob, l)}
              </div>
            </div>
          </div>
          <figcaption class="tb-phone-caption">${s.mobileTabLabel}</figcaption>
        </figure>
        <figure class="tb-phone-col">
          <div class="phone">
            <div class="phone__screen phone__screen--sheet">
              <div class="tb-phone-behind" aria-hidden="true">
                ${phoneTop}
                <div class="tb-phone-body">
                  ${mobileStackedWaterfall(c.marketJob, l)}
                </div>
              </div>
              <div class="tb-sheet-backdrop" aria-hidden="true"></div>
              <section class="tb-sheet" role="dialog" aria-modal="true" aria-label="${selectedMarketStep.title}">
                <div class="tb-sheet__handle" aria-hidden="true"></div>
                ${detailPanel(selectedMarketStep, c.marketJob, l, { inSheet: true })}
              </section>
            </div>
          </div>
          <figcaption class="tb-phone-caption">${s.mobileSheetLabel}</figcaption>
        </figure>
      </div>
    </section>
  </div>`;
}

function body(l) {
	const c = copy[l];
	const s = c.sections;

	return `<main class="board">
  <header class="rw-comp-head">
    <div>
      <p class="eyebrow">${c.eyebrow}</p>
      <h1>${c.pageTitle}</h1>
      <p class="lead">${c.pageLead}</p>
    </div>
    <div class="rw-motion-toggle" role="group" aria-label="${c.motionModeFull}">
      <button type="button" aria-pressed="true" data-motion-mode="full">${c.motionModeFull}</button>
      <button type="button" aria-pressed="false" data-motion-mode="reduced">${c.motionModeReduced}</button>
    </div>
  </header>

  <section class="rw-section" aria-label="${s.boardHeading}">
    <div class="rw-section__head">
      <p class="eyebrow">${s.boardEyebrow}</p>
      <h2>${s.boardHeading}</h2>
      <p>${s.boardLead}</p>
    </div>
    ${teamBoardFrame(l)}
  </section>

  <section class="rw-section" aria-label="${s.specimensHeading}">
    <div class="rw-section__head">
      <p class="eyebrow">${s.specimensEyebrow}</p>
      <h2>${s.specimensHeading}</h2>
      <p>${s.specimensLead}</p>
    </div>

    <div class="rw-spec-stack">
      <article class="spec-card">
        <h3>${s.spec1Title}</h3>
        ${runWaterfall(c.marketJob, l, { instanceId: "spec-market" })}
        <p class="spec-motion">${s.spec1Motion}</p>
      </article>

      <article class="spec-card">
        <h3>${s.spec2Title}</h3>
        ${runWaterfall(c.websiteJob, l, { instanceId: "spec-website" })}
        <p class="spec-motion">${s.spec2Motion}</p>
      </article>

      <div class="rw-spec-two">
        <article class="spec-card">
          <h3>${s.spec3Title}</h3>
          ${runWaterfall(c.pausedJob, l, { showDetail: false, instanceId: "spec-paused" })}
          <p class="spec-motion">${s.spec3Motion}</p>
        </article>

        <article class="spec-card">
          <h3>${s.spec4Title}</h3>
          ${runWaterfall(c.failedJob, l, { instanceId: "spec-failed" })}
          <p class="spec-motion">${s.spec4Motion}</p>
        </article>
      </div>
    </div>
  </section>

  ${phoneSection(l)}
</main>
<script>${interactiveScript(l)}</script>`;
}

const interactiveScript = (l) => {
	const c = copy[l];
	const jobs = Object.fromEntries(["market", "website", "paused", "failed"].map((name) => {
		const job = c[`${name}Job`];
		return [name, job.steps.flatMap((step) => [step, ...(step.children || [])]).map((step) => ({
			title: step.title,
			inline: detailPanel(step, job, l),
			sheet: detailPanel(step, job, l, { inSheet: true }),
		}))];
	}));
	return `
const jobs = ${JSON.stringify(jobs).replaceAll("<", "\\u003c")};
document.querySelectorAll(".tb-sheet").forEach((sheet) => {
  const selected = jobs.market.find((step) => step.title === sheet.getAttribute("aria-label"));
  sheet.innerHTML = '<div class="tb-sheet__handle" aria-hidden="true"></div>' + selected.inline;
});
const root = document.documentElement;
document.querySelectorAll("[data-motion-mode]").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("[data-motion-mode]").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
    if (btn.dataset.motionMode === "reduced") root.setAttribute("data-ts-motion-reduced", "");
    else root.removeAttribute("data-ts-motion-reduced");
  });
});
if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const rb = document.querySelector('[data-motion-mode="reduced"]');
  if (rb) rb.click();
}
document.querySelectorAll("[data-wf-fold]").forEach((btn) => {
  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    const key = btn.dataset.wfFold;
    const expanded = btn.getAttribute("aria-expanded") === "true";
    btn.setAttribute("aria-expanded", String(!expanded));
    const ico = btn.querySelector(".rw-ico");
    if (ico) ico.classList.toggle("is-folded", expanded);
    document.querySelectorAll('[data-wf-parent="' + key + '"]').forEach((row) => {
      row.classList.toggle("is-hidden", expanded);
    });
  });
});
document.addEventListener("click", (event) => {
  const close = event.target.closest("[data-wf-close], [data-wf-sheet-close]");
  if (!close) return;
  const sheet = close.closest("[data-wf-side-sheet], .tb-sheet");
  if (sheet) {
    sheet.hidden = true;
    const layout = sheet.closest("[data-wf-board-layout]");
    if (layout) layout.classList.remove("is-sheet-open");
    const screen = sheet.closest(".phone__screen");
    if (screen) {
      screen.querySelector(".tb-sheet-backdrop").hidden = true;
      screen.querySelector(".tb-phone-behind").removeAttribute("aria-hidden");
      screen.classList.add("is-sheet-closed");
    }
  } else {
    close.closest(".ts-wf-detail").hidden = true;
  }
});
document.querySelectorAll(".ts-waterfall, .ts-wf-mob").forEach((waterfall) => {
  const mobile = waterfall.matches(".ts-wf-mob");
  const steps = jobs[mobile ? "market" : waterfall.dataset.wfId.split("-")[1]];
  const rows = waterfall.querySelectorAll(mobile ? ".ts-wf-mob__item" : ".ts-wf-row");
  rows.forEach((row, index) => {
    row.tabIndex = 0;
    const inspect = () => {
      const step = steps[index];
      const layout = waterfall.closest("[data-wf-board-layout]");
      const screen = waterfall.closest(".phone__screen");
      const scope = layout || waterfall;
      scope.querySelectorAll(".ts-wf-row, .ts-wf-mob__item").forEach((item) => {
        item.classList.toggle("is-selected", item === row);
        if (!mobile) item.setAttribute("aria-selected", String(item === row));
      });
      if (layout) {
        const sheet = layout.querySelector("[data-wf-side-sheet]");
        sheet.querySelector(".tb-side-sheet__body").innerHTML = step.sheet;
        sheet.hidden = false;
        layout.classList.add("is-sheet-open");
      } else if (mobile) {
        let sheet = screen.querySelector(".tb-sheet");
        if (!sheet) {
          screen.classList.add("phone__screen--sheet");
          const behind = document.createElement("div");
          behind.className = "tb-phone-behind";
          behind.append(...screen.childNodes);
          screen.append(behind);
          screen.insertAdjacentHTML("beforeend", '<div class="tb-sheet-backdrop" aria-hidden="true"></div><section class="tb-sheet" role="dialog" aria-modal="true"></section>');
          sheet = screen.querySelector(".tb-sheet");
        }
        sheet.innerHTML = '<div class="tb-sheet__handle" aria-hidden="true"></div>' + step.inline;
        sheet.setAttribute("aria-label", step.title);
        sheet.hidden = false;
        screen.querySelector(".tb-sheet-backdrop").hidden = false;
        screen.querySelector(".tb-phone-behind").setAttribute("aria-hidden", "true");
        screen.classList.remove("is-sheet-closed");
      } else {
        const detail = waterfall.querySelector(".ts-wf-detail");
        if (detail) detail.remove();
        waterfall.querySelector(".ts-wf-foot").insertAdjacentHTML("beforebegin", step.inline);
      }
    };
    row.addEventListener("click", inspect);
    row.addEventListener("keydown", (event) => {
      if (event.target !== row || !["Enter", " "].includes(event.key)) return;
      event.preventDefault();
      inspect();
    });
  });
});
`;
};

const css = `
/* Comp page chrome */
.board{max-inline-size:96rem;margin-inline:auto;padding:var(--ts-space-10) var(--ts-space-6) var(--ts-space-16)}
.rw-comp-head{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:var(--ts-space-4);margin-block-end:var(--ts-space-8)}
.eyebrow{margin:0 0 var(--ts-space-2);color:var(--ts-text-secondary);font-size:var(--ts-text-xs-font-size);font-weight:600;letter-spacing:.06em;text-transform:uppercase}
.rw-comp-head h1{margin:0;color:var(--ts-text-emphasis);font-size:var(--ts-heading-3xl-font-size);line-height:var(--ts-heading-3xl-line-height);font-weight:600;letter-spacing:-.02em}
.lead{max-inline-size:66ch;margin:var(--ts-space-3) 0 0;color:var(--ts-text-secondary);font-size:var(--ts-text-md-font-size);line-height:var(--ts-text-md-line-height)}
.rw-motion-toggle{display:inline-flex;padding:var(--ts-space-0-5);border-radius:var(--ts-radius-md);background:var(--ts-surface-secondary);border:1px solid var(--ts-border-subtle);flex:none}
.rw-motion-toggle button{all:unset;cursor:pointer;padding:var(--ts-space-1-5) var(--ts-space-3);border-radius:var(--ts-radius-sm);font-size:var(--ts-text-xs-font-size);font-weight:500;color:var(--ts-text-secondary)}
.rw-motion-toggle button[aria-pressed="true"]{background:var(--ts-surface);color:var(--ts-text-emphasis);box-shadow:var(--ts-shadow-hairline)}
.rw-motion-toggle button:focus-visible{outline:2px solid var(--ts-ring);outline-offset:2px}

.rw-section{margin-block-start:var(--ts-space-10)}
.rw-section:first-of-type{margin-block-start:0}
.rw-section__head{margin-block-end:var(--ts-space-5)}
.rw-section__head h2{margin:0;color:var(--ts-text-emphasis);font-size:var(--ts-heading-lg-font-size);line-height:var(--ts-heading-lg-line-height);font-weight:600}
.rw-section__head p{margin:var(--ts-space-2) 0 0;color:var(--ts-text-secondary);font-size:var(--ts-text-sm-font-size);max-inline-size:66ch}

.frame{border:1px solid var(--ts-border-subtle);border-radius:var(--ts-radius-2xl);overflow:hidden;box-shadow:var(--ts-shadow-200)}
.frame .template-shell{min-block-size:0}

/* Shared helpers */
.rw-ico{display:inline-grid;place-items:center;inline-size:var(--ts-icon-xs);block-size:var(--ts-icon-xs);flex:none}
.rw-ico svg{inline-size:100%;block-size:100%}
[dir="rtl"] .rw-flip svg{transform:scaleX(-1)}
.rw-spec-code{font-family:var(--ts-font-mono);font-size:var(--ts-text-2xs-font-size);padding:var(--ts-space-0-5) var(--ts-space-1);border-radius:var(--ts-radius-xs);background:var(--ts-surface-secondary);color:var(--ts-text-secondary)}

/* Team board chrome reused from team-board.mjs */
.tb-presence-group{display:inline-flex;align-items:center;gap:var(--ts-space-2-5);padding-inline-end:var(--ts-space-1)}
.tb-presence-count{color:var(--ts-text-secondary);font-size:var(--ts-text-sm-font-size);font-variant-numeric:tabular-nums;white-space:nowrap}
.tb-mobile-tabs{display:none;margin-block-end:var(--ts-space-4)}
.tb-wf-layout{display:grid;grid-template-columns:minmax(0,1fr) minmax(26rem,32rem);gap:var(--ts-space-4);align-items:start}
.tb-wf-layout.is-sheet-open{grid-template-columns:minmax(13rem,1fr) minmax(25.5rem,29.5rem) minmax(17.5rem,20.5rem)}
.tb-side-sheet{display:grid;align-content:start;min-inline-size:0;border:1px solid var(--ts-border);border-inline-start:2px solid var(--ts-border-strong);border-radius:var(--ts-radius-2xl);background:var(--ts-surface-elevated);box-shadow:var(--ts-shadow-overlay);overflow:hidden}
.tb-side-sheet[hidden]{display:none}
.tb-side-sheet__bar{display:flex;align-items:center;justify-content:space-between;gap:var(--ts-space-2);padding:var(--ts-space-3) var(--ts-space-4);border-block-end:1px solid var(--ts-border-subtle);background:var(--ts-surface-secondary)}
.tb-side-sheet__title{color:var(--ts-text-secondary);font-size:var(--ts-text-xs-font-size);font-weight:600;letter-spacing:.03em;text-transform:uppercase}
.tb-side-sheet__body{padding:var(--ts-space-4)}
.tb-thread{display:flex;flex-direction:column;min-inline-size:0;border:1px solid var(--ts-panel-border);border-radius:var(--ts-radius-2xl);background:var(--ts-surface)}
.tb-thread__header{display:flex;align-items:center;justify-content:space-between;gap:var(--ts-space-3);padding:var(--ts-space-4) var(--ts-space-5);border-block-end:1px solid var(--ts-border-subtle)}
.tb-thread__title-row{display:flex;align-items:center;gap:var(--ts-space-2);flex-wrap:wrap}
.tb-thread__title{margin:0;color:var(--ts-text-emphasis);font-size:var(--ts-heading-xs-font-size);line-height:var(--ts-heading-xs-line-height);font-weight:600}
.tb-thread__log{display:grid;gap:var(--ts-space-5);padding:var(--ts-space-5)}
.tb-msg{display:grid;grid-template-columns:auto minmax(0,1fr);gap:var(--ts-space-3);align-items:start}
.tb-msg__avatar{padding-block-start:var(--ts-space-0-5)}
.tb-msg__body{display:grid;gap:var(--ts-space-1-5);min-inline-size:0}
.tb-msg__head{display:flex;align-items:baseline;flex-wrap:wrap;gap:var(--ts-space-2)}
.tb-msg__author{color:var(--ts-text-emphasis);font-size:var(--ts-text-sm-font-size);font-weight:600}
.tb-msg__role{color:var(--ts-text-tertiary);font-size:var(--ts-text-xs-font-size)}
.tb-msg__time{color:var(--ts-text-tertiary);font-size:var(--ts-text-xs-font-size);font-variant-numeric:tabular-nums;margin-inline-start:auto}
.tb-msg__text{margin:0;color:var(--ts-text);font-size:var(--ts-text-sm-font-size);line-height:var(--ts-text-sm-line-height);max-inline-size:60ch;overflow-wrap:anywhere}
.tb-via{display:inline-flex;align-items:center;padding-inline:var(--ts-space-1-5);block-size:var(--ts-space-5);border-radius:var(--ts-radius-full);background:var(--ts-surface-secondary);border:1px solid var(--ts-border-subtle);color:var(--ts-text-secondary);font-size:var(--ts-text-xs-font-size);font-weight:500}
.tb-mention{display:inline-flex;align-items:center;padding-inline:var(--ts-space-1-5);border-radius:var(--ts-radius-sm);background:var(--ts-primary-soft);color:var(--ts-text-emphasis);font-weight:500}
.tb-mention--active{background:var(--ts-info-surface);color:var(--ts-info-surface-text)}
.tb-composer-wrap{padding:var(--ts-space-2) var(--ts-space-4) var(--ts-space-4)}
.tb-composer{inline-size:100%;margin-block-end:0;box-shadow:var(--ts-shadow-100),var(--ts-shadow-hairline)}
.tb-composer__input{flex:1 1 auto;min-inline-size:0;min-block-size:var(--ts-control-xl);display:flex;align-items:center;flex-wrap:wrap;gap:var(--ts-space-1);color:var(--ts-text-emphasis);font-size:var(--ts-text-sm-font-size);line-height:var(--ts-text-sm-line-height)}
.tb-work{display:grid;gap:var(--ts-space-4);min-inline-size:0}
.tb-work__runs{display:grid;gap:var(--ts-space-4)}

/* Avatar + AvatarStack from team-board spec */
.ts-avatar{position:relative;display:inline-grid;place-items:center;flex:none;border-radius:var(--ts-radius-full);background:var(--ts-surface-secondary);color:var(--ts-text-emphasis);font-weight:600;user-select:none;box-shadow:var(--ts-shadow-hairline)}
.ts-avatar--sm{inline-size:var(--ts-control-2xs);block-size:var(--ts-control-2xs);font-size:var(--ts-text-2xs-font-size)}
.ts-avatar--md{inline-size:var(--ts-control-md);block-size:var(--ts-control-md);font-size:var(--ts-text-xs-font-size)}
.ts-avatar__mate{display:grid;place-items:center;inline-size:100%;block-size:100%;border-radius:var(--ts-radius-full);overflow:hidden}
.ts-avatar__fallback{line-height:1}
.ts-avatar__presence{position:absolute;inset-block-end:-1px;inset-inline-end:-1px;inline-size:var(--ts-space-2);block-size:var(--ts-space-2);border-radius:var(--ts-radius-full);border:2px solid var(--ts-surface);box-sizing:content-box}
.ts-avatar__presence--online{background:var(--ts-success-solid)}
.ts-avatar-stack{display:inline-flex;align-items:center}
.ts-avatar-stack > .ts-avatar,.ts-avatar-stack > .ts-avatar-stack__more{border:2px solid var(--ts-panel);box-sizing:content-box}
.ts-avatar-stack > * + *{margin-inline-start:calc(-1 * var(--ts-space-2))}
.ts-avatar-stack__more{display:inline-grid;place-items:center;border-radius:var(--ts-radius-full);background:var(--ts-primary-soft);color:var(--ts-text-secondary);font-weight:600;font-variant-numeric:tabular-nums}

/* =====================================================================
   RUN WATERFALL COMPONENT SPEC (D41 — tokens only, logical CSS)
   ===================================================================== */

/* Neutral bar ink; colour is reserved for step state only */
.ts-waterfall,.ts-wf-mob{--rw-bar-neutral:var(--ts-gray-600)}

.ts-waterfall{display:grid;border:1px solid var(--ts-panel-border);border-radius:var(--ts-radius-2xl);background:var(--ts-surface);overflow:hidden;min-inline-size:0}
.ts-waterfall--compact{border-radius:var(--ts-radius-xl);background:var(--ts-surface-secondary)}

/* Header */
.ts-wf-head{display:grid;gap:var(--ts-space-3);padding:var(--ts-space-4) var(--ts-space-5);border-block-end:1px solid var(--ts-border-subtle)}
.ts-waterfall--compact .ts-wf-head{padding:var(--ts-space-3) var(--ts-space-4);gap:var(--ts-space-2-5)}
.ts-wf-head__top{display:flex;align-items:flex-start;justify-content:space-between;gap:var(--ts-space-3);flex-wrap:wrap}
.ts-wf-head__id{display:flex;align-items:center;gap:var(--ts-space-3);min-inline-size:0;flex:1 1 14rem}
.ts-wf-head__icon{display:grid;place-items:center;inline-size:var(--ts-control-lg);block-size:var(--ts-control-lg);border-radius:var(--ts-radius-lg);background:var(--ts-surface-secondary);border:1px solid var(--ts-border-subtle);color:var(--ts-text-emphasis);flex:none}
.ts-waterfall--compact .ts-wf-head__icon{inline-size:var(--ts-control-md);block-size:var(--ts-control-md);background:var(--ts-surface)}
.ts-wf-head__icon svg{inline-size:var(--ts-icon-md);block-size:var(--ts-icon-md)}
.ts-wf-head__copy{display:grid;gap:var(--ts-space-0-5);min-inline-size:0}
.ts-wf-head__title{margin:0;color:var(--ts-text-emphasis);font-size:var(--ts-heading-xs-font-size);line-height:var(--ts-heading-xs-line-height);font-weight:600}
.ts-waterfall--compact .ts-wf-head__title{font-size:var(--ts-text-sm-font-size);line-height:var(--ts-text-sm-line-height)}
.ts-wf-head__sub{margin:0;color:var(--ts-text-secondary);font-size:var(--ts-text-xs-font-size);line-height:var(--ts-text-xs-line-height)}
.ts-wf-badge{display:inline-flex;align-items:center;gap:var(--ts-space-1-5)}
.ts-wf-live-dot{inline-size:var(--ts-space-1-5);block-size:var(--ts-space-1-5);border-radius:var(--ts-radius-full);background:currentColor;animation:ts-wf-pulse 1.6s var(--ts-ease-basic) infinite}

/* Summary tiles */
.ts-wf-stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:var(--ts-space-2)}
.ts-waterfall--compact .ts-wf-stats{grid-template-columns:repeat(2,minmax(0,1fr))}
.ts-wf-stat{display:grid;gap:var(--ts-space-0-5);padding:var(--ts-space-2-5) var(--ts-space-3);border-radius:var(--ts-radius-lg);background:var(--ts-surface-secondary);border:1px solid var(--ts-border-subtle);min-inline-size:0}
.ts-waterfall--compact .ts-wf-stat{background:var(--ts-surface);padding:var(--ts-space-2) var(--ts-space-2-5)}
.ts-wf-stat__label{color:var(--ts-text-secondary);font-size:var(--ts-text-xs-font-size);line-height:var(--ts-text-xs-line-height)}
.ts-wf-stat__value{color:var(--ts-text-emphasis);font-size:var(--ts-text-md-font-size);line-height:var(--ts-text-md-line-height);font-weight:600;font-variant-numeric:tabular-nums;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ts-waterfall--compact .ts-wf-stat__value{font-size:var(--ts-text-sm-font-size)}

/* Pause banner */
.ts-wf-banner{display:flex;align-items:center;gap:var(--ts-space-2);padding:var(--ts-space-2) var(--ts-space-3);border-radius:var(--ts-radius-md);font-size:var(--ts-text-xs-font-size);line-height:var(--ts-text-xs-line-height)}
.ts-wf-banner--warning{background:var(--ts-warning-surface);color:var(--ts-warning-surface-text)}

/* Waterfall grid */
.ts-wf-grid{--rw-label-col:minmax(15rem,20rem);display:grid;min-inline-size:0}
.ts-waterfall--compact .ts-wf-grid{--rw-label-col:minmax(13.5rem,15.5rem)}

/* Axis header */
.ts-wf-axis{display:grid;grid-template-columns:var(--rw-label-col) minmax(0,1fr);align-items:center;padding-inline:var(--ts-space-5);block-size:var(--ts-control-md);border-block-end:1px solid var(--ts-border-subtle);background:var(--ts-surface-secondary)}
.ts-wf-axis.has-now{block-size:calc(var(--ts-control-md) + var(--ts-space-4));align-items:end}
.ts-wf-axis.has-now .ts-wf-axis__label{padding-block-end:var(--ts-space-1-5)}
.ts-waterfall--compact .ts-wf-axis{padding-inline:var(--ts-space-3);background:var(--ts-surface)}
.ts-wf-axis__label{display:inline-flex;align-items:center;gap:var(--ts-space-1-5);color:var(--ts-text-secondary);font-size:var(--ts-text-xs-font-size);font-weight:500}
.ts-wf-axis__ticks{position:relative;block-size:100%;margin-inline:var(--ts-space-2)}
.ts-wf-tick{position:absolute;inset-block-start:50%;transform:translateY(-50%) translateX(-50%);color:var(--ts-text-tertiary);font-size:var(--ts-text-2xs-font-size);font-variant-numeric:tabular-nums;white-space:nowrap;line-height:1}
[dir="rtl"] .ts-wf-tick{transform:translateY(-50%) translateX(50%)}
.ts-wf-tick.is-first{transform:translateY(-50%)}
[dir="rtl"] .ts-wf-tick.is-first{transform:translateY(-50%)}
.ts-wf-tick.is-last{transform:translateY(-50%) translateX(-100%)}
[dir="rtl"] .ts-wf-tick.is-last{transform:translateY(-50%) translateX(100%)}
.ts-wf-axis.has-now .ts-wf-tick{inset-block-start:auto;inset-block-end:var(--ts-space-1-5);transform:translateX(-50%)}
[dir="rtl"] .ts-wf-axis.has-now .ts-wf-tick{transform:translateX(50%)}
.ts-wf-axis.has-now .ts-wf-tick.is-first{transform:none}
[dir="rtl"] .ts-wf-axis.has-now .ts-wf-tick.is-first{transform:none}
.ts-wf-axis.has-now .ts-wf-tick.is-last{transform:translateX(-100%)}
[dir="rtl"] .ts-wf-axis.has-now .ts-wf-tick.is-last{transform:translateX(100%)}
.ts-wf-now-tag{position:absolute;inset-block-start:var(--ts-space-1);transform:translateX(-50%);padding:0 var(--ts-space-1-5);border-radius:var(--ts-radius-full);background:var(--ts-info-solid);color:var(--ts-text-inverse);font-size:var(--ts-text-2xs-font-size);font-weight:600;line-height:var(--ts-space-4);white-space:nowrap;z-index:2}
[dir="rtl"] .ts-wf-now-tag{transform:translateX(50%)}

/* Rows container with backdrop gridlines & playhead */
.ts-wf-body{position:relative;min-inline-size:0}
.ts-wf-backdrop{position:absolute;inset:0;display:grid;grid-template-columns:var(--rw-label-col) minmax(0,1fr);padding-inline:var(--ts-space-5);pointer-events:none}
.ts-waterfall--compact .ts-wf-backdrop{padding-inline:var(--ts-space-3)}
.ts-wf-backdrop__tracks{position:relative;margin-inline:var(--ts-space-2)}
.ts-wf-gridline{position:absolute;inset-block:0;inline-size:1px;background:var(--ts-border-subtle)}
.ts-wf-playhead{position:absolute;inset-block:0;inline-size:1.5px;background:var(--ts-info-solid);z-index:3;animation:ts-wf-playhead-pulse 2.2s var(--ts-ease-basic) infinite}
.ts-wf-playhead__dot{position:absolute;inset-block-start:calc(-1 * var(--ts-space-1));inset-inline-start:50%;transform:translateX(-50%);inline-size:var(--ts-space-2);block-size:var(--ts-space-2);border-radius:var(--ts-radius-full);background:var(--ts-info-solid)}
[dir="rtl"] .ts-wf-playhead__dot{transform:translateX(50%)}

.ts-wf-rows{position:relative;z-index:1;display:grid}
.ts-wf-row{display:grid;grid-template-columns:var(--rw-label-col) minmax(0,1fr);align-items:center;padding-inline:var(--ts-space-5);min-block-size:var(--ts-control-xl);border-block-end:1px solid var(--ts-border-subtle);transition:background-color var(--ts-duration-basic) var(--ts-ease-basic)}
.ts-waterfall--compact .ts-wf-row{padding-inline:var(--ts-space-3);min-block-size:var(--ts-control-lg)}
.ts-wf-row:last-child{border-block-end:none}
.ts-wf-row:hover{background:var(--ts-ghost-hover)}
.ts-wf-row.is-selected{background:var(--ts-surface-secondary);box-shadow:inset 2px 0 0 0 var(--ts-primary-solid)}
[dir="rtl"] .ts-wf-row.is-selected{box-shadow:inset -2px 0 0 0 var(--ts-primary-solid)}
.ts-wf-row.is-failed.is-selected{box-shadow:inset 2px 0 0 0 var(--ts-danger-solid)}
[dir="rtl"] .ts-wf-row.is-failed.is-selected{box-shadow:inset -2px 0 0 0 var(--ts-danger-solid)}
.ts-wf-row.is-hidden{display:none}
.ts-wf-row--child{min-block-size:var(--ts-control-lg)}
.ts-waterfall--compact .ts-wf-row--child{min-block-size:var(--ts-control-md)}

.ts-wf-row__label{display:flex;align-items:center;gap:var(--ts-space-2);padding-inline-end:var(--ts-space-3);min-inline-size:0}
.ts-waterfall--compact .ts-wf-row__label{gap:var(--ts-space-1-5);padding-inline-end:var(--ts-space-2)}
.ts-wf-fold{all:unset;display:grid;place-items:center;inline-size:var(--ts-space-5);block-size:var(--ts-space-5);border-radius:var(--ts-radius-xs);color:var(--ts-text-secondary);cursor:pointer;flex:none}
.ts-waterfall--compact .ts-wf-fold,.ts-waterfall--compact .ts-wf-fold-spacer{inline-size:var(--ts-space-4)}
.ts-wf-fold:hover{background:var(--ts-ghost-hover);color:var(--ts-text-emphasis)}
.ts-wf-fold:focus-visible{outline:2px solid var(--ts-ring);outline-offset:1px}
.ts-wf-fold-spacer{inline-size:var(--ts-space-5);flex:none}
.ts-wf-row__mate{display:grid;place-items:center;flex:none}
.ts-wf-row__tree{inline-size:var(--ts-space-5);block-size:var(--ts-space-5);margin-inline-start:var(--ts-space-2);border-inline-start:1px solid var(--ts-border);border-block-end:1px solid var(--ts-border);border-end-start-radius:var(--ts-radius-xs);flex:none;transform:translateY(calc(-1 * var(--ts-space-1-5)))}
.ts-waterfall--compact .ts-wf-row__tree{inline-size:var(--ts-space-3);margin-inline-start:var(--ts-space-1)}
.ts-wf-row__glyph{display:grid;place-items:center;inline-size:var(--ts-icon-sm);block-size:var(--ts-icon-sm);color:var(--ts-text-secondary);flex:none}
.ts-wf-row__glyph svg{inline-size:var(--ts-icon-xs);block-size:var(--ts-icon-xs)}
.ts-wf-row__copy{display:grid;min-inline-size:0;flex:1 1 auto}
.ts-wf-row__title{color:var(--ts-text-emphasis);font-size:var(--ts-text-sm-font-size);line-height:var(--ts-text-sm-line-height);font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ts-wf-row--child .ts-wf-row__title{color:var(--ts-text);font-size:var(--ts-text-xs-font-size);font-weight:400}
.ts-waterfall--compact .ts-wf-row__title{font-size:var(--ts-text-xs-font-size)}
.ts-wf-row__sub{color:var(--ts-text-tertiary);font-size:var(--ts-text-2xs-font-size);line-height:var(--ts-text-2xs-line-height);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ts-wf-count-chip{padding:0 var(--ts-space-1-5);border-radius:var(--ts-radius-full);background:var(--ts-primary-soft);color:var(--ts-text-secondary);font-size:var(--ts-text-2xs-font-size);font-weight:500;line-height:var(--ts-space-4);white-space:nowrap;flex:none}

/* Track bars: neutral for done, semantic colour for state only */
.ts-wf-row__track{position:relative;block-size:var(--ts-space-6);margin-inline:var(--ts-space-2);display:flex;align-items:center}
.ts-wf-bar{position:absolute;block-size:var(--ts-space-2-5);border-radius:var(--ts-radius-full);background:var(--rw-bar-neutral);transition:inline-size var(--ts-duration-enter) var(--ts-ease-move)}
.ts-wf-bar--child{block-size:var(--ts-space-2);background:color-mix(in srgb,var(--rw-bar-neutral) 30%,transparent);border:1px solid color-mix(in srgb,var(--rw-bar-neutral) 52%,transparent)}
.ts-wf-bar--running{background:var(--ts-info-surface);border:1.5px dashed var(--ts-info-solid);overflow:hidden}
.ts-wf-bar--running::after{content:"";position:absolute;inset-block:0;inset-inline-start:0;inline-size:45%;background:linear-gradient(90deg,transparent,color-mix(in srgb,var(--ts-info-solid) 38%,transparent),transparent);animation:ts-wf-grow 1.8s var(--ts-ease-move) infinite}
.ts-wf-bar--paused{background:var(--ts-warning-surface);border:1.5px dashed var(--ts-warning-solid)}
.ts-wf-bar--failed{background:var(--ts-danger-solid);border:none}
.ts-wf-dur{position:absolute;color:var(--ts-text-secondary);font-size:var(--ts-text-2xs-font-size);font-variant-numeric:tabular-nums;white-space:nowrap;line-height:1}
.ts-wf-dur--before{transform:translateX(-100%)}
[dir="rtl"] .ts-wf-dur--before{transform:translateX(100%)}
.ts-wf-row.is-failed .ts-wf-dur{color:var(--ts-danger-text);font-weight:600}
[data-theme="dark"] .ts-wf-row.is-failed .ts-wf-dur{color:var(--ts-danger-surface-text)}

/* Detail panel */
.ts-wf-detail{display:grid;gap:var(--ts-space-3);padding:var(--ts-space-4) var(--ts-space-5);border-block-start:1px solid var(--ts-border-subtle);background:var(--ts-surface-secondary)}
.ts-wf-detail[hidden],.tb-sheet[hidden],.tb-sheet-backdrop[hidden]{display:none}
.ts-wf-row:focus-visible,.ts-wf-mob__item:focus-visible{outline:2px solid var(--ts-ring);outline-offset:2px}
.ts-wf-detail--sheet{padding:0;border-block-start:none;background:transparent}
.ts-wf-detail__head{display:flex;align-items:flex-start;justify-content:space-between;gap:var(--ts-space-3);flex-wrap:wrap}
.ts-wf-detail__who{display:flex;align-items:center;gap:var(--ts-space-2-5);min-inline-size:0;flex:1 1 12rem}
.ts-wf-detail__mate{display:grid;place-items:center;flex:none}
.ts-wf-detail__titles{display:grid;gap:var(--ts-space-0-5);min-inline-size:0}
.ts-wf-detail__title{color:var(--ts-text-emphasis);font-size:var(--ts-text-sm-font-size);font-weight:600}
.ts-wf-detail__meta{color:var(--ts-text-secondary);font-size:var(--ts-text-xs-font-size);font-variant-numeric:tabular-nums}
.ts-wf-detail__right{display:flex;align-items:center;gap:var(--ts-space-2);flex:none}
.ts-wf-detail__close{all:unset;display:grid;place-items:center;inline-size:var(--ts-control-sm);block-size:var(--ts-control-sm);border-radius:var(--ts-radius-md);color:var(--ts-text-secondary);cursor:pointer}
.ts-wf-detail__close:hover{background:var(--ts-ghost-hover);color:var(--ts-text-emphasis)}
.ts-wf-detail__close svg{inline-size:var(--ts-icon-xs);block-size:var(--ts-icon-xs)}
.ts-wf-detail__error{display:flex;align-items:flex-start;gap:var(--ts-space-2);padding:var(--ts-space-2-5) var(--ts-space-3);border-radius:var(--ts-radius-md);background:var(--ts-danger-surface);color:var(--ts-danger-surface-text);font-size:var(--ts-text-xs-font-size);line-height:var(--ts-text-xs-line-height)}
.ts-wf-detail__cols{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.35fr);gap:var(--ts-space-4);align-items:start}
.ts-wf-detail--sheet .ts-wf-detail__cols{grid-template-columns:minmax(0,1fr);gap:var(--ts-space-3)}
.ts-wf-detail__block{display:grid;gap:var(--ts-space-1-5);min-inline-size:0}
.ts-wf-detail__block h4{margin:0;color:var(--ts-text-tertiary);font-size:var(--ts-text-2xs-font-size);font-weight:600;letter-spacing:.05em;text-transform:uppercase}
.ts-wf-detail__block p{margin:0;color:var(--ts-text);font-size:var(--ts-text-xs-font-size);line-height:var(--ts-text-xs-line-height)}
.ts-wf-detail__actions{display:flex;align-items:center;gap:var(--ts-space-2)}

/* Output list */
.ts-wf-out{display:grid;gap:var(--ts-space-1-5);margin:0;padding:0;list-style:none}
.ts-wf-out__item{display:grid;grid-template-columns:var(--ts-icon-sm) minmax(0,1fr);gap:var(--ts-space-2);align-items:start;padding:var(--ts-space-2) var(--ts-space-2-5);border-radius:var(--ts-radius-md);background:var(--ts-surface);border:1px solid var(--ts-border-subtle)}
.ts-wf-out__ico{display:grid;place-items:center;inline-size:var(--ts-icon-sm);block-size:var(--ts-text-xs-line-height);color:var(--ts-text-secondary)}
.ts-wf-out__ico svg{inline-size:var(--ts-icon-xs);block-size:var(--ts-icon-xs)}
.ts-wf-out__copy{display:grid;gap:var(--ts-space-0-5);min-inline-size:0}
.ts-wf-out__head{display:flex;align-items:center;justify-content:space-between;gap:var(--ts-space-2)}
.ts-wf-out__label{color:var(--ts-text-emphasis);font-size:var(--ts-text-xs-font-size);font-weight:500;overflow-wrap:anywhere}
.ts-wf-out__action{color:var(--ts-link);font-size:var(--ts-text-2xs-font-size);font-weight:500;white-space:nowrap}
.ts-wf-out__url{color:var(--ts-link);font-family:var(--ts-font-mono);font-size:var(--ts-text-2xs-font-size);overflow-wrap:anywhere}
.ts-wf-out__meta{color:var(--ts-text-secondary);font-size:var(--ts-text-2xs-font-size)}

/* Footer */
.ts-wf-foot{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:var(--ts-space-3);padding:var(--ts-space-2-5) var(--ts-space-5);border-block-start:1px solid var(--ts-border-subtle);background:var(--ts-surface)}
.ts-waterfall--compact .ts-wf-foot{padding:var(--ts-space-2) var(--ts-space-4)}
.ts-wf-legend{display:flex;align-items:center;flex-wrap:wrap;gap:var(--ts-space-3);color:var(--ts-text-secondary);font-size:var(--ts-text-xs-font-size)}
.ts-wf-legend__item{display:inline-flex;align-items:center;gap:var(--ts-space-1-5)}
.ts-wf-legend__swatch{inline-size:var(--ts-space-3);block-size:var(--ts-space-2);border-radius:var(--ts-radius-full);flex:none}
.ts-wf-legend__swatch--done{background:var(--rw-bar-neutral)}
.ts-wf-legend__swatch--running{background:var(--ts-info-surface);border:1.5px dashed var(--ts-info-solid)}
.ts-wf-legend__swatch--paused{background:var(--ts-warning-surface);border:1.5px dashed var(--ts-warning-solid)}
.ts-wf-legend__swatch--failed{background:var(--ts-danger-solid)}
.ts-wf-foot__actions{display:flex;align-items:center;gap:var(--ts-space-2)}

/* Keyframes & Reduced motion (D36, D41) */
@keyframes ts-wf-pulse{50%{opacity:.35}}
@keyframes ts-wf-playhead-pulse{50%{opacity:.45}}
@keyframes ts-wf-grow{0%{inset-inline-start:-45%}100%{inset-inline-start:100%}}

[data-ts-motion-reduced] .ts-wf-live-dot,
[data-ts-motion-reduced] .ts-wf-playhead,
[data-ts-motion-reduced] .ts-wf-bar--running::after{animation:none}
[data-ts-motion-reduced] .ts-wf-bar--running::after{display:none}
@media (prefers-reduced-motion:reduce){
  .ts-wf-live-dot,.ts-wf-playhead,.ts-wf-bar--running::after{animation:none}
  .ts-wf-bar--running::after{display:none}
}

/* Specimens layout */
.rw-spec-stack{display:grid;gap:var(--ts-space-5)}
.rw-spec-two{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--ts-space-5);align-items:start}
.spec-card{display:flex;flex-direction:column;gap:var(--ts-space-4);padding:var(--ts-space-5);border:1px solid var(--ts-border-subtle);border-radius:var(--ts-radius-2xl);background:var(--ts-panel);min-inline-size:0}
.spec-card > h3{margin:0;color:var(--ts-text-secondary);font-size:var(--ts-text-xs-font-size);font-weight:600;letter-spacing:.04em;text-transform:uppercase}
.spec-motion{margin:auto 0 0;padding-block-start:var(--ts-space-3);border-block-start:1px solid var(--ts-border-subtle);color:var(--ts-text-tertiary);font-size:var(--ts-text-xs-font-size);line-height:var(--ts-text-xs-line-height)}

/* 390px phone stacked waterfall */
.ts-wf-mob{display:grid;gap:var(--ts-space-2-5);padding:var(--ts-space-3);border:1px solid var(--ts-panel-border);border-radius:var(--ts-radius-xl);background:var(--ts-surface)}
.ts-wf-mob__head{display:grid;gap:var(--ts-space-2)}
.ts-wf-mob__top{display:flex;align-items:flex-start;justify-content:space-between;gap:var(--ts-space-2)}
.ts-wf-mob__top strong{color:var(--ts-text-emphasis);font-size:var(--ts-text-sm-font-size);line-height:var(--ts-text-sm-line-height);font-weight:600}
.ts-wf-mob__stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:var(--ts-space-1-5)}
.ts-wf-mob__stats span{display:grid;padding:var(--ts-space-1-5) var(--ts-space-2);border-radius:var(--ts-radius-md);background:var(--ts-surface-secondary);border:1px solid var(--ts-border-subtle)}
.ts-wf-mob__stats small{color:var(--ts-text-tertiary);font-size:var(--ts-text-2xs-font-size)}
.ts-wf-mob__stats b{color:var(--ts-text-emphasis);font-size:var(--ts-text-xs-font-size);font-variant-numeric:tabular-nums}
.ts-wf-mob__axis{display:flex;justify-content:space-between;color:var(--ts-text-tertiary);font-size:var(--ts-text-2xs-font-size);font-variant-numeric:tabular-nums;padding-block-end:var(--ts-space-1);border-block-end:1px solid var(--ts-border-subtle)}
.ts-wf-mob__list{display:grid;gap:var(--ts-space-2);margin:0;padding:0;list-style:none}
.ts-wf-mob__item{display:grid;gap:var(--ts-space-1);padding:var(--ts-space-1-5) var(--ts-space-2);border-radius:var(--ts-radius-md)}
.ts-wf-mob__item--child{padding-inline-start:var(--ts-space-5)}
.ts-wf-mob__item.is-selected{background:var(--ts-surface-secondary);box-shadow:inset 2px 0 0 0 var(--ts-primary-solid)}
[dir="rtl"] .ts-wf-mob__item.is-selected{box-shadow:inset -2px 0 0 0 var(--ts-primary-solid)}
.ts-wf-mob__row{display:flex;align-items:center;gap:var(--ts-space-1-5);min-inline-size:0}
.ts-wf-mob__title{color:var(--ts-text-emphasis);font-size:var(--ts-text-xs-font-size);font-weight:500;flex:1 1 auto;min-inline-size:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ts-wf-mob__item--child .ts-wf-mob__title{color:var(--ts-text);font-weight:400}
.ts-wf-mob__dur{color:var(--ts-text-secondary);font-size:var(--ts-text-2xs-font-size);font-variant-numeric:tabular-nums;white-space:nowrap}
.ts-wf-mob__track{position:relative;display:flex;align-items:center;block-size:var(--ts-space-2-5);border-radius:var(--ts-radius-full);background:var(--ts-surface-secondary);overflow:hidden}
.ts-wf-mob__now{position:absolute;inset-block:0;inline-size:1.5px;background:var(--ts-info-solid);z-index:2}

/* Mobile preview + notes row (from team-board.mjs) */
.tb-mobile-row{display:grid;grid-template-columns:minmax(18rem,1fr) minmax(0,44rem);gap:var(--ts-space-6);margin-block-start:var(--ts-space-10);align-items:start}
.spec-cell{padding:var(--ts-space-6);border:1px solid var(--ts-border-subtle);border-radius:var(--ts-radius-2xl);background:var(--ts-panel);min-inline-size:0}
.spec-cell > h2{margin:0 0 var(--ts-space-4);color:var(--ts-text-secondary);font-size:var(--ts-text-xs-font-size);font-weight:600;letter-spacing:.04em;text-transform:uppercase}
.spec-notes{margin:0;padding-inline-start:var(--ts-space-5);color:var(--ts-text-secondary);font-size:var(--ts-text-sm-font-size);line-height:1.65}
.spec-notes li + li{margin-block-start:var(--ts-space-2-5)}
.tb-phones{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--ts-space-5);align-items:start}
.tb-phone-col{margin:0;display:grid;gap:var(--ts-space-2-5);justify-items:center;min-inline-size:0}
.tb-phone-caption{color:var(--ts-text-secondary);font-size:var(--ts-text-xs-font-size);font-weight:500;text-align:center}
.phone{inline-size:min(20.5rem,100%);margin-inline:auto;border-radius:var(--ts-radius-4xl);padding:var(--ts-space-2-5);background:var(--ts-gray-1000);box-shadow:var(--ts-shadow-overlay),var(--ts-shadow-hairline)}
[data-theme="dark"] .phone{background:var(--ts-gray-200)}
.phone__screen{border-radius:var(--ts-radius-3xl);overflow:hidden;background:var(--ts-panel);display:grid}
.phone__screen--sheet{position:relative;min-block-size:35rem;align-content:end}
.phone__screen.is-sheet-closed{align-content:start}
.phone__screen.is-sheet-closed .tb-phone-behind{position:relative;pointer-events:auto}
.tb-phone-behind{position:absolute;inset:0;display:grid;align-content:start;pointer-events:none}
.tb-sheet-backdrop{position:absolute;inset:0;background:var(--ts-backdrop);z-index:1}
.tb-sheet{position:relative;z-index:2;display:grid;gap:var(--ts-space-3);padding:var(--ts-space-2-5) var(--ts-space-4) var(--ts-space-5);border-start-start-radius:var(--ts-radius-2xl);border-start-end-radius:var(--ts-radius-2xl);border-block-start:1px solid var(--ts-border-subtle);background:var(--ts-surface-elevated);box-shadow:var(--ts-shadow-overlay)}
.tb-sheet__handle{inline-size:var(--ts-space-10);block-size:var(--ts-space-1);border-radius:var(--ts-radius-full);background:var(--ts-border-strong);justify-self:center}
.tb-phone-top{display:grid;gap:var(--ts-space-3);padding:var(--ts-space-4);border-block-end:1px solid var(--ts-border-subtle);background:var(--ts-surface)}
.tb-phone-top .ts-avatar-stack > .ts-avatar,.tb-phone-top .ts-avatar-stack > .ts-avatar-stack__more{border-color:var(--ts-surface)}
.tb-phone-head{display:flex;align-items:center;justify-content:space-between;gap:var(--ts-space-2)}
.tb-phone-head strong{color:var(--ts-text-emphasis);font-size:var(--ts-heading-xs-font-size)}
.tb-phone-tabs{inline-size:100%;display:grid;grid-template-columns:1fr 1fr}
.tb-phone-tabs .ts-segmented-control__item{font-size:var(--ts-text-xs-font-size);font-weight:500;min-block-size:var(--ts-control-sm)}
.tb-phone-tabs .ts-segmented-control__item.is-active{background:var(--ts-segmented-thumb);color:var(--ts-text-emphasis);box-shadow:var(--ts-shadow-100)}
.tb-tab-count{display:inline-grid;place-items:center;min-inline-size:var(--ts-space-4);block-size:var(--ts-space-4);padding-inline:var(--ts-space-1);border-radius:var(--ts-radius-full);background:var(--ts-primary-soft);color:var(--ts-text-secondary);font-size:var(--ts-text-2xs-font-size);font-variant-numeric:tabular-nums}
.tb-phone-body{display:grid;gap:var(--ts-space-3);padding:var(--ts-space-3);background:var(--ts-panel)}

/* Responsive breakpoints: zero horizontal overflow at 390px */
@media (max-width: 72rem) {
  .tb-wf-layout,.tb-wf-layout.is-sheet-open{grid-template-columns:minmax(0,1fr)}
  .rw-spec-two{grid-template-columns:minmax(0,1fr)}
  .tb-mobile-row{grid-template-columns:minmax(0,1fr)}
}
@media (max-width: 64rem) {
  .tb-mobile-tabs{display:grid;grid-template-columns:1fr 1fr;inline-size:100%}
  .tb-mobile-tabs .ts-segmented-control__item.is-active{background:var(--ts-segmented-thumb);color:var(--ts-text-emphasis);box-shadow:var(--ts-shadow-100)}
}
@media (max-width: 52rem) {
  .board{padding:var(--ts-space-6) var(--ts-space-3) var(--ts-space-12)}
  .rw-comp-head h1{font-size:var(--ts-heading-2xl-font-size);line-height:var(--ts-heading-2xl-line-height)}
  .ts-wf-stats{grid-template-columns:repeat(2,minmax(0,1fr))}
  .ts-wf-detail__cols{grid-template-columns:minmax(0,1fr)}
  .tb-phones{grid-template-columns:minmax(0,1fr)}
  .spec-card,.spec-cell{padding:var(--ts-space-4)}
  /* Stacked waterfall rows on narrow viewports so 390px never overflows */
  .ts-wf-axis{grid-template-columns:minmax(0,1fr);padding-inline:var(--ts-space-3)}
  .ts-wf-axis__label{display:none}
  .ts-wf-backdrop{display:none}
  .ts-wf-row{grid-template-columns:minmax(0,1fr);gap:var(--ts-space-1);padding:var(--ts-space-2-5) var(--ts-space-3)}
  .ts-wf-row__label{padding-inline-end:0}
  .ts-wf-row__track{margin-inline:0;block-size:var(--ts-space-4);border-radius:var(--ts-radius-full);background:var(--ts-surface-secondary)}
  .ts-wf-head{padding:var(--ts-space-3)}
  .ts-wf-detail{padding:var(--ts-space-3)}
  .ts-wf-foot{padding:var(--ts-space-2-5) var(--ts-space-3)}
}
`;

const out = (name) => new URL(name, import.meta.url);
for (const [l, theme] of [
	["en", "light"],
	["en", "dark"],
	["ar", "light"],
]) {
	writeFileSync(
		out(`run-waterfall-${l}-${theme}.html`),
		page({ title: `RunWaterfall comp (${l}, ${theme})`, locale: l, theme, css, body: body(l) }),
	);
}
console.log("wrote run-waterfall comps");
