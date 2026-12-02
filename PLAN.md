# tensquads-ui — Plan

Status: **Phase 1 locked, 2026-11-17.** The Decisions log at the end of this file is the source of truth. When anything downstream disagrees with it, the Decisions log wins. To change a decision, edit its row and say so in the PR.

## 1. Brief

tensquads-ui is the shared UI layer for tensquads (English) and بنّاء (Arabic). It gives agents one set of components that they can use in two places:

- **Frontend:** coding agents import `@tensquads/ui` to build screens in the tensquads app (`moeghashim/tensquads`), the website (`moeghashim/tensquad-website`) and the agent repos.
- **Backend:** live agents (Petra and the squad) stream UI from the server as OpenUI Lang. The browser renders that stream with the same React components.

A component is defined once. It has a React implementation and an OpenUI definition (a zod props schema plus a description), so generated UI cannot drift from hand-built UI.

Behaviors (keyboard, focus, popups, selection, dismissal, ARIA) come from UI SDK (`vercel-labs/ui`). The look comes from the Agent-UI tokens in `moeghashim/tensquads-design-system`. Every component works left to right and right to left, and is tested in both directions.

## 2. References

| From | tensquads-ui treatment |
|---|---|
| `moeghashim/tensquads-design-system` @ `644fd15` | Source of truth for the look. Consumed: `agent-ui/tokens.json`, `agent-ui/README.md`, `agent-ui/data-display.md`, the component guides under `agent-ui/components/*/README.md`, `mascots/` (svg, states, `mascots.json`) and `logo/`. Synced at a pinned commit and never edited here. |
| `vercel-labs/ui` (UI SDK), `@ui-sdk/core` + `@ui-sdk/react`, tracked release (0.1.0-beta.7 on 2026-11-17) | The behavior layer under every interactive component. Its rules apply (§7). Its `ui-sdk` skill is installed for coding agents. We stay compatible with every new release (§14, D14). MIT. |
| `thesysdev/openui`, `@openuidev/react-lang` + `@openuidev/lang-core` `1.1.1` | The runtime generative-UI format. Server agents emit OpenUI Lang; the browser renders it with our library. Already proven in the website's Petra interview. MIT. |
| `moeghashim/tensquads` `packages/squadmates` @ `0a1d7f9` | Moved here: the mascot drawing (`mascots.ts`), the roster (`roster.ts`) and the Agent loop state drawing (`draw.ts`). The app switches to `@tensquads/ui/squadmates` and retires its package in a later PR in that repo. |
| `moeghashim/tensquad-website` `src/components/interview/openui-library.tsx`, `src/lib/petra.ts` | Prior art for the OpenUI bridge: lazy library creation (Workers forbid random IDs at module load), prompt building, request caps and scripted fallback. Patterns are reused, code is rewritten against our components. |
| `moeghashim/tensquads` `AGENTS.md` | Process conventions copied: Simplified Technical English, receipt-first sessions, done checklist with evidence, DCO sign-off, `git push no-mistakes`. |

The website's marketing sections (round-table hero, pricing, nav) are **not** in scope. They stay in the website repo (decision D7).

## 3. Tech stack

| Layer | Choice | Why |
|---|---|---|
| Language | TypeScript 7.0.2, strict | Matches the tensquads app |
| Runtime | Node 26.x (26.13.1 LTS, npm 11.20.0), pinned per repo with mise | D19; the app and website move to 26 as well |
| Package manager | npm 11 workspaces | Matches the app; the consumer installs a git dependency with npm |
| UI | React 19 | Both consumers use React 19 |
| Behaviors | `@ui-sdk/react`, `@ui-sdk/core`, exact pin on the newest release, moved forward automatically (§14) | Decisions D4, D14. Renders no styles, so no library defaults show through (app AGENTS.md rule) |
| Styling | Plain CSS on Agent-UI custom properties, `@layer ui-sdk, tensquads;` | Decision D11. Styled from `data-slot` and state attributes |
| Generative UI | `@openuidev/react-lang`, `@openuidev/lang-core` (pinned exact) | Decision D1 |
| Schemas | zod 4 | OpenUI definitions and shared frontend/backend contracts |
| Lint/format | Biome 2.6.4 | Matches the app |
| Unit/behavior tests | Vitest + Testing Library (jsdom) | UI SDK testing reference uses them |
| Visual/a11y tests | Playwright 1.64 + `@axe-core/playwright` | Matches the app |
| Preview app | TanStack Start 1.169 on Cloudflare Workers (`@cloudflare/vite-plugin`) | Same hosting as every tensquads surface; it is the screenshot target |

## 4. Repo layout

```
tensquads-ui/
├── PLAN.md                     this file (contract; never overwritten by tools)
├── package.json                the installable package @tensquads/ui: exports map, deps, scripts (D13)
├── AGENTS.md                   rules for every agent; read first
├── README.md                   human overview and install
├── llms.txt                    index for agents: one line per component doc
├── design/                     synced from tensquads-design-system; never edited by hand
│   ├── MANIFEST.json           source repo, pinned commit, SHA-256 of every synced file
│   ├── tokens.json
│   ├── agent-ui/               README.md, data-display.md, components/*/README.md (reference only)
│   ├── mascots/                svg/, states/, mascots.json
│   └── logo/
├── packages/
│   └── ui/                     source of @tensquads/ui; build output in packages/ui/dist
│       ├── package.json        private workspace `@tensquads/ui-source`; the public exports (./tokens ./tokens.css ./styles.css ./react ./squadmates ./openui ./openui/server ./openui/server/anthropic ./schemas) live in the root package.json
│       └── src/
│           ├── tokens/         generated from design/tokens.json: tokens.css + tokens.ts
│           ├── styles/         base.css, one CSS file per component
│           ├── react/          one folder per component: Component.tsx, Component.openui.ts, Component.test.tsx, Component.md
│           ├── squadmates/     moved from tensquads packages/squadmates; <Squadmate> component
│           ├── openui/         createTensquadsLibrary() (lazy), <TensquadsRenderer>
│           │   └── server/     buildSystemPrompt(), stream helpers; providers/anthropic.ts is the only vendor import, served at its own subpath (D29)
│           └── schemas/        zod contracts shared by frontend and backend (AgentSlug, AgentState, Locale, …)
├── apps/
│   └── preview/                TanStack Start gallery: every component × {en/ltr, ar/rtl} × {light, dark}; its own npm project, not a root workspace (D16)
├── e2e/                        Playwright: screenshots 1440/390, axe, RTL pass, OpenUI round trip
├── scripts/
│   ├── sync-design.mjs         pull design files at the pinned commit, write MANIFEST.json
│   ├── design-check.mjs        fail on any hash drift
│   ├── build-tokens.mjs        tokens.json → tokens.css + tokens.ts
│   └── build-llms.mjs          component docs → llms.txt
├── .agents/skills/
│   ├── tensquads-ui/SKILL.md   how to use this library (frontend and backend), layered on ui-sdk
│   └── ui-sdk/                 installed from vercel-labs/ui
├── .claude/skills → .agents/skills
└── dev/milestones/             task files written by the implementer (Phase 2)
```

## 5. Commands

Headline:

| Command | Does |
|---|---|
| `npm run dev` | Preview app on localhost |
| `npm run check` | Biome, typecheck, `design:check`, unit tests |
| `npm run e2e` | Playwright screenshots, axe, RTL, OpenUI round trip |
| `npm run verify` | `check` then `e2e`. Exit 0 is the only definition of done |

Auxiliary:

| Command | Does |
|---|---|
| `npm run design:sync -- <commit>` | Re-pull design files at a new commit. Its own PR only |
| `npm run design:check` | Hash check against `design/MANIFEST.json` |
| `npm run tokens` | Rebuild `src/tokens/` from `design/tokens.json` |
| `npm run docs` | Rebuild `llms.txt` |
| `npm run deploy:preview` | Build and deploy the preview Worker |

## 6. Consumer onboarding

1. Add the dependency, pinned to one commit:
   `"@tensquads/ui": "github:moeghashim/tensquads-ui#<sha>"` (the root `package.json` is the package; `prepare` builds `packages/ui/dist` on install — D13).
2. In the global stylesheet: `@layer ui-sdk, tensquads;` then `@import "@tensquads/ui/fonts.css"; @import "@tensquads/ui/tokens.css"; @import "@tensquads/ui/styles.css";`.
3. Set `lang` and `dir` on `<html>`. Set `data-theme` or leave it to follow the system.
4. Frontend: `import { Button } from "@tensquads/ui/react"`.
5. Backend (Worker route): `import { buildSystemPrompt } from "@tensquads/ui/openui/server"`; stream the model output to the client.
6. Client: `<TensquadsRenderer stream={…} />` from `@tensquads/ui/openui`.
7. Install the skills: `npx skills@latest add moeghashim/tensquads-ui --skill tensquads-ui`.

## 7. Library conventions

From the UI SDK skill, applied to every component:

- Import UI SDK from per-component entries (`@ui-sdk/react/select`). Never from `internal/*`.
- One shape: a root and its parts. Change a part's element with `render`, never `as`.
- `defaultValue` or `value` + `onValueChange(value, details)`.
- Every control has a name: a label part or `aria-label`.
- Style only from `data-slot`, state attributes and CSS variables. No inline styles for state. No generated IDs in CSS.
- Text contrast 4.5:1; control edges, focus rings and state fills 3:1. Focus ring 2px in the `ring` token (`#0169cc` light, `#0285ff` dark), offset 2px.
- Lists are keyed by value or ID, never by index.
- RTL needs no provider. Use logical CSS properties only (`inline-start`, never `left`).
- No hand-rolled `role=` for anything UI SDK ships.
- Wrap, do not fork (D14): compose UI SDK roots and parts. Keep their part names, `data-slot` values, `render` prop and `value`/`onValueChange(value, details)` shape, and forward every other UI SDK prop, so the UI SDK docs stay true for our components and new upstream props reach consumers with no change here. Never copy UI SDK source.
- A component UI SDK does not ship is built from `@ui-sdk/core` (`definePrimitive`, `createParts`), not hand-rolled.
- Comments are rare.

tensquads additions:

- Only Agent-UI tokens. No other colour, font, radius or shadow. A missing token is a question, not a guess.
- Every component folder holds four files: `X.tsx`, `X.openui.ts`, `X.test.tsx`, `X.md`. A component without an OpenUI definition says why in `X.md`.
- No module-scope randomness or timers (Workers forbid them at startup). The OpenUI library is created lazily.
- No emoji, no exclamation marks; sentence case (Agent-UI content rules).
- Docs, comments, commits and PRs use Simplified Technical English.

## 8. OpenUI bridge (backend)

- `X.openui.ts` exports `defineComponent({ name, description, props: zodSchema, component: X })`.
- `createTensquadsLibrary(locale)` assembles every definition. It is lazy and memoized.
- `buildSystemPrompt({ library, locale, persona?, extra? })` returns the prompt text: the component catalogue, the rules, and examples in the requested locale. Arabic prompts have Arabic examples (fixes the website's English-only gap).
- `providers/anthropic.ts` is the only file that imports `@anthropic-ai/sdk`. Default model `claude-haiku-5-5`. It is exported from `@tensquads/ui/openui/server/anthropic`, not from `./openui/server`, and the SDK is an optional peer dependency (D29). Other providers get their own file and subpath.
- Server helpers enforce caps (body size, turns) and return a typed error that the client turns into its scripted fallback.
- Round-trip test: a fixture stream per component renders without error in both locales.

## 9. Roadmap

| Version | Scope |
|---|---|
| v0.1 | Repo scaffold, design sync + check, tokens build, preview app, AGENTS.md + skill + llms.txt, Squadmate (moved), Button, Badge, Chip, Input + Field, Switch, SegmentedControl, Menu, Dialog, Tooltip, OpenUI bridge (library, prompt builder, renderer, Anthropic provider), CI with `verify` |
| v0.2 | Home site first (D21, `dev/milestones/v0.2-home/`, done), then Chat with inline UI (D22, D23, `dev/milestones/v0.2-chat/`: composer, step rows, OpenUI blocks in replies, actions as turns), then Dashboards (D24, `dev/milestones/v0.2-dashboards/`: Card, PageHeader, StatTile with sparkline, BarChart, Bars, Distribution, DataTable, EmptyState, Sidebar, the platform message contract with ApprovalCard (D26), ChatLauncher, and the admin and store owner demo dashboards), then the platform contract at `b09e197` (D27, `dev/milestones/v0.2-platform/`, done), then ThemeToggle, Toolbar and CommandPalette (D28, `dev/milestones/v0.2-tools/`, done), then the Anthropic provider subpath with the SDK as an optional peer (D29, `dev/milestones/v0.2-server/`, done). First adoption PR in the tensquads app (squadmates switch) |
| v0.3 | Workflow builder first (D30, `dev/milestones/v0.3-workflow/`: icon sync, Node and BranchNode with the graph schema, Canvas, Palette and Inspector, MiniMap and WorkflowCard, the builder demo page), then agent-ready screens (D31, `dev/milestones/v0.3-agent/`: UI SDK `createAgent` and WebMCP so Petra can operate screens, with a person confirming money and deletes), and the design system home (D32, `dev/milestones/v0.3-design-system/`: the site becomes one home for foundations and components, with `llms.txt` and Markdown twins for agents; branches from `v0.3-workflow` and closes after it) |
| v0.4 | Gaps from the agent trial (D35, `dev/milestones/v0.4-trial-gaps/`, done) |
| v0.5 | Motion system (D36, `dev/milestones/v0.5-motion/`), then the Team board (D37, `dev/milestones/v0.5-team-board/`), and the site redesign alongside (D40, `dev/milestones/v0.5-site/`) |
| v0.6 | UI SDK wraps (D38, `dev/milestones/v0.6-sdk-wraps/`), then the AI and app set (D38, `dev/milestones/v0.6-ai-chat/`) |
| v0.7 | Agent operations views (D42, `dev/milestones/v0.7-agent-ops/`): LiveRuns, TaskQueue, GoalCard, BulkGeneration, GenerationQueue and canvas flow motion |
| v0.8 | Site polish (D43–D45, `dev/milestones/v0.8-site-polish/`): Templates index and template page, chart data colour, the Nodes app-mode header, and the Chat demo page |

## 10. Confirmed defaults

1. **Stack**: React 19, `@ui-sdk/react` + `@ui-sdk/core`, TS 7, Node 24, npm workspaces, Biome. Matches the app.
2. **Layout**: one package `@tensquads/ui` with subpath entries `/tokens`, `/react`, `/squadmates`, `/openui`, `/schemas`. One install, clear seams.
3. **Token sync**: `scripts/sync-design.mjs` pulls from tensquads-design-system at a pinned commit; hashes in `design/MANIFEST.json`; `design:check` fails on drift. Keeps the design repo authoritative.
4. **Styling**: plain CSS on tokens, from `data-slot` and state attributes; no Tailwind. No foreign defaults.
5. **One component, two uses**: React + OpenUI definition in the same folder. No drift.
6. **Backend helper**: `buildSystemPrompt` + stream helpers; vendor SDK in one provider file; default `claude-haiku-5-5`. Same as the website.
7. **Preview app**: TanStack Start gallery on Workers, EN/AR × light/dark. The screenshot target.
8. **Tests**: Vitest + Testing Library; Playwright 1440/390 px screenshots, axe, RTL; OpenUI round trip. Evidence, not opinion.
9. **Agent docs**: `AGENTS.md`, `.agents/skills/tensquads-ui/SKILL.md` over the ui-sdk skill, `llms.txt` + one Markdown page per component. Agents find the API without reading source.
10. **Process**: one task, one branch, one PR; Conventional Commits; DCO sign-off; push via `no-mistakes`; Opus reviews and merges (D15).
11. **Roadmap**: as §9.

All eleven locked by Moe on 2026-11-17.

## 11. Agents and roles

| Role | Who | Does | Does not |
|---|---|---|---|
| Orchestrator / reviewer | Claude Opus 5.5 (`claude-opus-5-5`) | Owns PLAN.md, writes handoffs, reviews every PR against this plan and the done checklist, signs off | Write implementation code |
| Implementer | Gemini 4 Neon (`gemini-4-neon`, Antigravity, thinking level medium) from v0.5-motion task 004 (D39). Earlier: GPT-6 Luna, then GPT-6.2 Sol | Does every coding task, including the static HTML design comps; builds one task per branch and opens PRs; several builders run at once, each in its own worktree (D39) | Change PLAN.md, invent decisions, design states the design does not show |
| Merger | Claude Opus 5.5 (D15) | Squash-merges a PR after its own sign-off and green checks, without asking Moe | Merge a PR with failing checks or open requested changes |

## 12. Done checklist (per component)

- [ ] `X.tsx`, `X.openui.ts`, `X.test.tsx`, `X.md` exist.
- [ ] Behavior tests cover keyboard, focus and every documented state. All pass.
- [ ] Preview page shows it in en/ltr and ar/rtl, light and dark.
- [ ] Playwright screenshots at 1440 and 390 px in both directions, attached to CI for review (D20); no horizontal scroll at 390 px.
- [ ] axe reports no violations. Every control has a name. Focus ring is 2px in the `ring` token colour of each theme, offset 2px.
- [ ] Only Agent-UI tokens in its CSS (a lint script checks for raw colour literals).
- [ ] OpenUI round-trip fixture renders in both locales.
- [ ] `llms.txt` lists it.
- [ ] `npm run verify` exits 0 in CI.

## 13. Decisions log

| # | Decision | Value | Source |
|---|---|---|---|
| D1 | Audience | Both: coding agents (frontend and backend code) and live server agents streaming OpenUI | Locked by user |
| D2 | Design source | tensquads-design-system stays the source of truth; this repo consumes it at a pinned commit with hash checks | Locked by user |
| D3 | Delivery | Pinned npm git dependency, like tensquads-agent-kit (tensquads decision 35) | Locked by user |
| D4 | UI SDK use in v0.1 | Behaviors under every interactive component. createAgent/WebMCP deferred to v0.3. Coding-agent skill comes via default 9 | Locked by user |
| D5 | v0.1 scope | App chrome + squad; workflow-builder components wait for v0.3 | Locked by user |
| D6 | Squadmates | Move from tensquads `packages/squadmates` into `@tensquads/ui/squadmates` | Locked by user |
| D7 | Website marketing pieces | Out of scope; shared base only (tokens, mascots, logos, controls) | Locked by user |
| D8 | RTL | Required and tested for every component; OpenUI prompts in both languages | Locked by user |
| D9 | Orchestrator | Claude Opus 5.5 | Locked by user |
| D10 | Implementer | GPT-6 Luna via Codex, reasoning effort medium ("GPT 6.1 Luna" is not in the catalog; user chose GPT-6 Luna) | Locked by user |
| D11 | Defaults 1–11 | As §10 | Locked by user |
| D12 | Brand names | English `tensquads` (always lowercase); Arabic `بنّاء`. No free-trial wording anywhere | Carried from website thread |
| D13 | Distribution shape of the git dependency | Root `package.json` is the package `@tensquads/ui`; `exports` point at `packages/ui/dist`; `prepare` builds it on git install; `dist/` git-ignored; a pack-and-install check proves every subpath. No `dist` branch | Proposed by implementer (Q1), signed off by Opus 2026-11-17 |
| D15 | Merge authority | Opus merges (squash) after its sign-off and green checks, without asking Moe. This includes the daily UI SDK update PRs that pass verify. A red update PR is fixed first, never merged red | Locked by user 2026-11-17 |
| D16 | Preview app install | `apps/preview` is not in the root `workspaces`. It has its own lockfile and reads `packages/ui/src` through a Vite alias. A consumer's git install (prepare) never installs the preview app's dependencies. Root scripts call it with `npm --prefix apps/preview` | Opus, task 004 escalation, 2026-11-17 |
| D17 | Fonts | `@tensquads/ui/fonts.css` self-hosts Inter (Latin UI), IBM Plex Sans Arabic (Arabic UI) and JetBrains Mono (code), all SIL OFL 1.1, the same faces the website loads. The `sans` stack is Inter, then IBM Plex Sans Arabic, then system fallbacks. Consumers import `fonts.css` before `tokens.css`. Task 020 | Opus, Q2, 2026-11-17 (matches the website) |
| D18 | Arabic agent-state labels | Gender-neutral nouns for all 13 agents: waiting بانتظارك، planning تخطيط، running قيد العمل، checking قيد التحقق، done تم، sentback إعادة للتعديل، blocked معلّق، escalated بانتظار قرارك، dropped أُلغي، idle في استراحة | Locked by user 2026-11-18 |
| D19 | Node version | Node 26 LTS (26.13.1, npm 11.20.0) for tensquads-ui, pinned with `mise.toml`; engines `26.x`. The website switched in its own repo (tensquad-website PR #1, merged 2026-11-18). The tensquads app is not built yet (Moe, 2026-11-18), so it has nothing to switch. Task 021 | Locked by user 2026-11-18 |
| D20 | Screenshots | No pixel comparisons. e2e takes full-page screenshots (1440 and 390 px, en/ar, light/dark) as CI artifacts for review only; no baselines are committed. Behaviour, accessibility, focus ring, overflow, keyboard, ARIA and OpenUI round-trip assertions stay. CI runs once per PR update with cancel-in-progress; no-mistakes runs the full verify before pushing. Task 022 | Locked by user 2026-11-18 (option B) |
| D21 | Project home | The preview gallery is deployed as the project's public home on Cloudflare Workers (now https://tensquads-ui-preview.mohanadgh.workers.dev) and grows into the home site in v0.2: component pages from X.md, getting started. No OpenUI playground. The workers.dev address stays (no custom domain). Opus deploys by hand with `npm run deploy:preview` after merges to main; no deploy workflow or Cloudflare secret in the repo | Locked by user 2026-11-18 (option 3; address and manual deploy confirmed the same day) |
| D22 | Chat reply format | An agent reply in the chat is markdown text with OpenUI blocks where the agent wants UI (fenced ```openui blocks). The client renders text and UI in reading order in one stream. `buildSystemPrompt` gains a chat mode that teaches this format; the existing UI-only mode stays | Locked by user 2026-11-18 |
| D23 | Chat actions | An action inside a chat element (button press, form submit) becomes the next user turn: a structured action message with the action name and form values, shown in the log as a user pill, then sent to the agent. The element that sent it locks after use. Host apps can observe or veto through `onAction` | Locked by user 2026-11-18 |
| D24 | Dashboards | Build the Agent-UI data-display set as library components (React plus OpenUI definition each): Card, PageHeader, StatTile (with its sparkline), BarChart, Bars, Distribution, DataTable, EmptyState. Add three components the specs do not have: Sidebar (app navigation, with a squad list variant), ApprovalCard (an agent's request with approve and decline actions that become chat action turns under D23) and ChatLauncher (the floating "Ask Petra" pill). The site shows two demo dashboards built only from library components: a super admin view (`/dashboards/admin`: Companies and Squad images) and a store owner view (`/dashboards/home`). All figures are demo data and say so on the page. The owner's references override one Agent-UI rule: a DataTable card may hold its own search box and filter chips in its head. `dev/milestones/v0.2-dashboards/` | Locked by user 2026-11-19 |
| D25 | Delegation without worktrees | No git worktrees outside the project folder. T3 places delegate worktrees outside it, so GPT-6 Luna works one task at a time in the project checkout (`isolation: "shared"`); Opus does not edit the checkout while Luna runs. Opus designs each task (exact specs in the task file) and reviews the rendered result before merge | Locked by user 2026-11-19 |
| D26 | Platform message contract | The chat speaks the tensquads platform contract (`moeghashim/tensquads-platform-amp`, `packages/contracts/src/messages.ts` and `commands.ts`, commit `c5eaad4`). `@tensquads/ui/schemas` restates, not copies, the six owner messages (`reply`, `question`, `approval_request`, `result`, `status`, `action_not_confirmed`) and the four owner chat commands (`OwnerMessage`, `OwnerAnswer`, `ApprovalDecision`, `CancelTask`) with the platform's exact names and values. `OwnerMessageView` renders each message with library components and returns command bodies through `onCommand`; the host adds `commandId` and `at` and posts them to `POST /v1/commands`. Platform messages carry no layout (platform O2), so every display choice lives in this library. ApprovalCard is built from `approval_request`. D23 action turns stay for inline OpenUI content; platform messages use commands. A field the UI needs and the contract lacks is listed in `dev/open-questions.md` (Q4), never invented. Task 005 | Locked by user 2026-11-19 |
| D27 | Platform contract b09e197 | The platform answered Q4 in `moeghashim/tensquads-platform-amp` commit `b09e197` (PR #19). `@tensquads/ui/schemas` restates that commit, not `c5eaad4`: eight owner messages (D26's six plus `approval_decided { approvalId, decision }` and `question_answered { questionId }`), and `approval_request` gains `amount` (millionths of a US dollar, nullable), `bot` and `taskId` (both required). Command bodies do not change. Bot ids are bot definition ids, not squadmate names: the host passes a `squadmates` map from bot id to squadmate, and a component shows a squadmate only through that map, never by matching the id. `approval_decided` locks its ApprovalCard after a reload and `question_answered` closes its question; both render nothing. `reply.text`, `result.summary` and `evidence` are plain text with linked URLs. `action` stays a tool id labelled by `actionLabels`. `dev/milestones/v0.2-platform/` | Locked by user 2026-11-20 (platform owner request) |
| D28 | App tools: ThemeToggle, Toolbar, CommandPalette | Build the last v0.2 Agent-UI components from their specs on UI SDK parts: ThemeToggle on `@ui-sdk/core` `createPreference` and `@ui-sdk/react/preferences` (light and dark only; first load follows the OS; the choice is stored as `tensquads.theme`, not the spec's `agent-ui.theme`, and sets `data-theme` on `<html>`), Toolbar on `@ui-sdk/react/toolbar` and `toggle`, CommandPalette on `@ui-sdk/react/dialog` and `command`. The specs' builder content (node tiles, Add node, Jump to) waits for the v0.3 workflow set; v0.2 ships the generic parts, which the consumer fills. None of the three has an OpenUI definition: they are application chrome with callbacks, not streamed content. The site gets a `⌘K` palette for its pages and settings. One task at a time (D25). `dev/milestones/v0.2-tools/` | Locked by user 2026-11-20 ("start the remaining v0.2") |
| D29 | Anthropic SDK optional | Answers Q3. `@anthropic-ai/sdk` moves from `dependencies` to an optional peer dependency (`peerDependencies` plus `peerDependenciesMeta.optional`) with the same exact version range the provider is tested against. `createAnthropicProvider` and `DEFAULT_ANTHROPIC_MODEL` move from `@tensquads/ui/openui/server` to the new subpath `@tensquads/ui/openui/server/anthropic`; `./openui/server` keeps every provider-neutral helper and no longer loads the SDK. Apps that only render UI, or use another provider, do not install it. Breaking change before 1.0; docs show the new import. A live smoke test against the API waits for the tensquads app adoption. `dev/milestones/v0.2-server/` | Locked by user 2026-11-20 ("go ahead with the suggested sequence") |
| D30 | Workflow builder | Build Canvas, Node, BranchNode, MiniMap, Palette, Inspector and WorkflowCard from their Agent-UI specs on `@ui-sdk/core` primitives (UI SDK ships no graph). **Icons**: `design:sync` also copies `agent-ui/components/bundle.js`, and `npm run icons` generates `packages/ui/src/icons/icons.ts` from its `ICONS` paths (checked like tokens; never edited by hand). **Graph**: the platform has no workflow contract, so `@tensquads/ui/schemas` owns a display schema, `WorkflowGraph` (nodes with `id`, `kind`, `title`, `meta`, `position`, optional `branches`; edges with `id`, `from`, `fromPort`, `to`). Thirteen kinds in six fixed families: agent (Core); classify, if-else, while, user-approval (Logic); start, end (End); note (Note); file-search, guardrails, mcp (Tool); transform, set-state (Data). Start draws the `play` glyph. A host maps its own data to this schema. **Canvas** is controlled: the host owns the graph, selection and viewport and gets `onNodeMove`, `onConnect`, `onSelectionChange`, `onViewportChange` and `onDelete`. Pointer: drag a node, drag from an output port to a node, drag the ground to pan, ⌘/Ctrl-wheel to zoom (50–200%). Keyboard: the nodes are one roving group (`createRovingFocus`, `spatialMove`); Enter or Space selects; Shift+arrows move the selected node 20px; Delete calls `onDelete`. Connecting by keyboard happens in the Inspector, so every drag has a keyboard path. Screen readers get each node's kind, title and outgoing connections. **Direction**: positions are logical; in RTL the graph mirrors (flow runs right to left, inputs on the inline start, outputs on the inline end), and node text stays upright. **Tidy layout** (the CommandPalette spec and `⌘⇧L`): the library owns a pure `tidyLayout` function. Columns run from Start to End along the inline axis, so RTL mirrors with the graph. The host applies the new positions as one undo step. No graph or layout library (xyflow, dagre, elkjs) and no new dependency. **OpenUI**: only WorkflowCard has a definition (a workflow summary an agent can stream). The rest are application chrome. The site gets a builder demo that also fills Toolbar and CommandPalette with the builder content D28 deferred. It is the "Nodes" nav link at `/nodes`, with a how-to guide card (Moe, 2026-11-24, comp in `apps/preview/.impeccable/mocks/nodes/`); `/workflows` lists the demo workflows. One task at a time (D25) | Locked by user 2026-11-22 |
| D31 | Agent-ready screens | Petra operates tensquads screens through UI SDK's agent bridge (`createAgent` and `registerTools` from `@ui-sdk/react/agent`), not through browser clicks. Hosts import the bridge from UI SDK directly, at the version `@tensquads/ui` pins; the library adds no agent subpath. Every library component must read well in `agent.snapshot()`: a label on every control and readable values. Custom primitives (Canvas, Palette) declare an `agent` key with their actions (select, move, connect, add). **A person decides money and deletes**: ApprovalCard's approve and reject buttons, and every delete or unpublish action, carry `data-agent-confirm` with a sentence that names the effect (for example, the amount and the task), so the bridge refuses them without a person's answer. The site registers WebMCP tools on the builder (`/nodes`) and `/dashboards/home` with `allow: (step) => !step.confirm`, and the builder demo shows a scripted "Watch Petra build" run through `agent.act` (no model, no API key, D21). `dev/milestones/v0.3-agent/` | Locked by user 2026-11-22 |
| D32 | Design system home | The site becomes the tensquads design system: one home for the design system (foundations) and the UI system (components). The home page introduces both. **Foundations** (colour, typography, spacing, radius, shadow, motion, logo, mascots) render from the synced `design/` files (`tokens.json`, `logo/`, `mascots/`), never from hand-copied values. **Components** live inside it at `/components` and `/components/$name` (unchanged URLs). The site name in the header is "Design system" next to the logo. 10squads.com/design is not changed now; it can redirect here later. **Agents**: the site serves `/llms.txt` (index of every page), `/llms-full.txt` (all pages in one file) and a raw Markdown version of every page at the same path plus `.md` (for example `/components/Node.md`, `/foundations/colour.md`), with `text/markdown` content type, generated at build time from the same sources as the HTML pages. No JSON endpoints and no WebMCP in this milestone. **Design** is approved by Moe before build: comps first, with a fixed grid, consistent card heights and aligned baselines (Moe flagged the current home and component index as badly aligned, 2026-11-24). `dev/milestones/v0.3-design-system/` | Locked by user 2026-11-24 ("one home, absorb it"; agents: llms.txt and Markdown pages) |
| D33 | Mascot motion | Squadmates act out their Agent loop state: the body, both arms, the feet and the face move separately, each turning at its joint. The design-system source wraps these parts in class hooks (`SQUADMATE_PARTS`: `sm-all`, `sm-torso`, `sm-foot-l`/`-r`, `sm-arm-l`/`-r`, `sm-face`, `sm-shadow`, `sm-badge`; `sm-raised` marks a raised left arm); the drawings look the same. The library owns the motion as token-based CSS and turns it on with `Squadmate animated` (off by default; an animated squadmate renders inline SVG with ids unique per instance). Energy follows the state: calm states loop over 3–7 s, busy states every 0.5–1.6 s, only Escalated is loud; Done plays once on entry. One performer at a time in a list. Nothing moves under `prefers-reduced-motion`; at 24 px and below only the face and badge move. The approved comp, `apps/preview/.impeccable/mocks/mascot-motion/`, is the spec for every motion value. The site documents it at `/foundations/mascots/motion`. `dev/milestones/v0.3-design-system/004-mascot-motion.md` | Approved by Moe 2026-11-25 |
| D34 | Design guide for agents | Agents that read only this repository must produce screens that look like tensquads. `main` stays current: a milestone merges to `main` as soon as a set of tasks lands, not only at milestone close. `DESIGN.md` at the root is the visual guide: look and feel, app shell, page layouts, token use, squadmates, copy, right to left and common mistakes, written from the built site and the reference screens, every value a token or a measured value. `templates/` holds copyable page templates (app shell, dashboard, list, settings, chat) built only from the library; they are examples, not package exports. The site serves both (`/foundations/guide`, `/templates/*`) with Markdown twins, and `llms.txt` lists the guide first. The tensquads-ui skill and the README tell agents to read `DESIGN.md` first. A trial with a fresh agent that sees only the repository checks the result. `dev/milestones/v0.3-design-system/005-design-guide.md`, `006-page-templates.md` | Decided by Moe 2026-11-25 |
| D35 | Gaps from the agent trial | The D34 trial (a fresh Claude agent and a fresh Codex agent built an Orders page from the repository alone) found gaps. Close them in `dev/milestones/v0.4-trial-gaps/`. **Public API**, approved by Moe: `Card` `title` and `subtitle` take any `ReactNode` (omit the HTML `title` attribute from Card's props); `StatusCell` gets the `info` tone that `Badge` has; `MenuTrigger` gets `variant` (`solid` default, `soft`, `ghost`), and Menu radio and checkbox items get styles; a new **DateRangePicker** wraps UI SDK's Date Picker in range mode (two inputs, one popup, presets slot), with an OpenUI definition. **Visual**: every Badge tone keeps 4.5:1 contrast on a selected DataTable row in both themes. **Templates**: a list-and-detail template (table with a detail panel); the detail-row styles move from the preview CSS into the template. **Docs**: Field's default layout, an Arabic currency example in DESIGN.md, the npm `allowScripts` warning in the README, and how to hide the OpenUI devtools Inspect button. Design first: Opus makes comps for DateRangePicker and the list-and-detail template, and Moe approves them before build. Sol builds, one task at a time (D25). Templates keep the real names they show today (Moe, 2026-11-26). | Decided by Moe 2026-11-26 |
| D36 | Motion system | Borrow the motion patterns of UI Stacks (`nazmijavier/uistacks`, MIT) as ideas and rebuild them to our rules: no Motion library, no Tailwind, no copied code, tokens only. **CSS first**: popups use UI SDK's `data-starting-style` and `data-ending-style`; layout moves (reorder, sliding indicators) use one internal helper (View Transitions, with a FLIP fallback). The helper is not public API. **Recipes**: press (scale 0.97), icon swap (scale 0.5 to 1 with a fade, the control keeps its width), enter and exit, sliding indicator, reorder, drawn marks (stroke draw), rolling digits (Latin and Arabic-Indic), reveal once in view (charts), and content resolve (skeleton to content). **Reduced motion** replaces movement with a fade; it is read after hydration so server and client match. **Direction**: motion that travels follows the inline direction and mirrors in RTL. **Calm**: motion confirms an action or explains a change. Nothing decorative and nothing that loops, except loading and the squadmates (D33). **Tokens**: `ease-pop`, `duration-press` and `stagger` go into the design-system source first (Opus, a PR in `tensquads-design-system`, no deploy), then a `design:sync` PR. **Credits**: the README and the site footer name the projects we build on (UI SDK, Agent-UI, OpenUI, UI Stacks). Each component that takes a UI Stacks idea says so in its `X.md`. Milestone `dev/milestones/v0.5-motion/`. Design first; Sol builds one task at a time (D25). | Decided by Moe 2026-12-01 |
| D37 | Team board | People and squadmates in one live thread, with the work beside it. **tenchefs** (the fork of cookout) is the live backend and stays unchanged. tensquads-ui stays transport-agnostic: the template takes plain data (messages, members, agent runs) and emits actions. **New components**: Avatar and AvatarStack (with presence), Progress, Timeline and Toast (wrapping UI SDK), and AgentRun (an agent's steps and state: working, paused, done or failed, with an optional action such as Ship). Chat messages can name who invoked an agent ("Pisa via Moe") and carry an AgentRun. **Template** `templates/team-board/` with sample data on the site. **Connector**: `templates/team-board/tenchefs.ts` maps the tenchefs SDK (`@ai-hero/cookout/sdk`) to the template's data and actions. The SDK is a dev dependency of `apps/preview` only, never of `@tensquads/ui` (approved by Moe with this plan, 2026-12-01). The deployed site uses sample data; a live mode works only against a local board. Milestone `dev/milestones/v0.5-team-board/`, after v0.5-motion. | Decided by Moe 2026-12-01 |
| D38 | More components | Grow the library toward UI Stacks' range (D36), built our way. **Wrap UI SDK** where it ships the behavior (`dev/milestones/v0.6-sdk-wraps/`): Checkbox, Radio, Select, Combobox, Autocomplete, Slider, Rating; Textarea, NumberInput, PasswordInput, OtpInput, TimeInput, TokenInput, FileInput; Popover, HoverCard, Drawer, AlertDialog; Tabs, Accordion, Pagination, Tree, Breadcrumbs; Meter, Skeleton, Kbd, AlertBanner. **AI and app set** on `@ui-sdk/core` (`dev/milestones/v0.6-ai-chat/`): Citation, Feedback, Suggestions, StarterCards, BranchSwitcher; ApprovalCard gains risk, expiry and "Allow once" or "Always allow"; CodeBlock, CopyButton, CopyField, SplitButton, InlineEdit; RollingNumber, CurrencyInput (SAR, Arabic digits), PhoneInput (+966 default), StatusIcon. **Skip**: marketing blocks, confetti, audio player, leaderboard. **Every new component** follows §12, uses the D36 recipes, has an entry in the `/components` catalog under its group, and appears in `llms.txt`. The public API of each comes from its approved comp. | Decided by Moe 2026-12-01 |
| D39 | Parallel agents | Moe, 2026-12-01: run several agents at once wherever the work allows. Replaces the one-at-a-time rule in D25; the rest of D25 stands (no git worktrees outside the project folder). **How**: Opus creates one worktree per task under `.worktrees/<task>` (git-ignored) from the task's milestone branch, and starts each agent with `isolation: "shared"`, told to work only in its folder. Each builder runs `npm ci` there and uses its own `PREVIEW_PORT` for e2e so runs do not collide. Opus does not edit an agent's worktree while it runs, and deletes every worktree (and its local branch) as soon as its work is merged or dropped. **What runs in parallel**: tasks that touch different files and do not depend on each other, such as design comps for different milestones, or components in separate folders. Tasks that share files or wait on another task still run in order. Shared generated files (`llms.txt`, the README component table, the OpenUI registry, `catalog-groups.ts`) may conflict; the later PR rebuilds them after the earlier one merges. **Roles**: Claude Opus 5.5 is the only Claude agent: it orchestrates, writes the design briefs, reviews and merges. Every coding task, design comps included, goes to Gemini 4 Neon at thinking level medium (Moe, 2026-12-01); Sol finishes v0.5-motion task 003, which it started. Opus approves comps for review; Moe approves them for build. | Decided by Moe 2026-12-01 |
| D40 | Site redesign | Moe, 2026-12-01: the site's style should follow uistacks.dev, in our own look (tokens, fonts, squadmates, both locales). **Component pages**: a three-column docs layout (left: the catalog grouped like `catalog-groups.ts`, with counts and search; middle: content; right: "On this page" and an "Ask your agent" card that copies a prompt). A large preview stage under the title with Preview, Code and OpenUI tabs, English and Arabic, light and dark, and a phone-width toggle. Action row: Copy prompt, Copy code, Copy page (Markdown twin). The same sections on every page: when to use and when not to (naming the better component), props as a table, keyboard and accessibility as a table, motion (D36), and the agent prompt. **Docs source**: each `X.md` gets fixed section headings; the page and `llms.txt` are built from them. **Components index**: a grid of live preview cards with group tabs. **Home**: a centered hero with the install command, a wall of real components with squadmates, a stats strip (components, locales, themes, OpenUI-streamable count), "Browse by what you're building" with group tabs and live previews, and the Stream-to-screen demo kept. **Not copied**: promo banners, paid tiers, shadcn install. Milestone `dev/milestones/v0.5-site/`. Design first (Gemini builds the comps, Moe approves); Gemini builds (D39). Runs alongside the Team board; the docs-structure task waits for v0.5-motion task 004, which also edits `X.md`. | Decided by Moe 2026-12-01 |
| D41 | RunWaterfall for long background work | Moe, 2026-12-01: long jobs that run in the background (market research, building a website, a launch plan) show their progress in the style of UI Stacks' Trace waterfall, rebuilt our way (D36: idea only; it is a paid UI Stacks component and nothing is copied). **RunWaterfall**: a header (job title, state working, paused, done or failed, and summary tiles such as elapsed time, steps and outputs), one lane per squadmate on the job with its Squadmate, each step as a bar on a time axis in minutes or hours, nested steps that fold and unfold, running steps drawn dashed and growing, a "now" playhead while the job runs, and a selected step that opens a detail panel (what it took in, what it produced: sources, drafts, links or files). Keyboard: arrows move between steps, Right and Left unfold and fold, Enter selects, Escape closes the panel. Screen readers get each step's squadmate, state, start and length. RTL mirrors the time axis. Reduced motion stops the growth and the playhead and shows the current values. An OpenUI definition lets an agent stream a job's progress. **Where**: the Team board's live work pane shows a RunWaterfall for long jobs; AgentRun stays the compact card in chat messages. Added to `dev/milestones/v0.5-team-board/` as task 006 (comps) and task 007 (build), after task 002. Gemini builds; Moe approves the comps. | Decided by Moe 2026-12-01 |
| D42 | Agent operations views | Moe, 2026-12-01: add five components and canvas motion in the style of UI Stacks Pro's Live runs, Agent map, Task queue, Agent goal card, Bulk generation and Generation queue. They are paid UI Stacks components: idea only, nothing copied (D36). **LiveRuns**: runs happening now, newest first; new runs slide in, timers roll (internal RollingDigits), finished runs settle with a drawn check; filters All, Mine and Needs you with counts; a run that needs a person opens its ApprovalCard or confirmation (D31); the host supplies `now`. **TaskQueue**: running tasks with step and progress (pause, cancel), a queue reordered by drag or arrow keys, finished tasks where failed or canceled ones can retry; `concurrency` limits running tasks. **GoalCard**: one goal for a squadmate; a progress ring, sub-goals that tick off with drawn checks and easing bars, the next step with Run now and Skip, and blockers that fold away once resolved. **BulkGeneration**: one instruction applied to many rows (for example product descriptions in Arabic and English); a map of rows shows queued, running, done and failed; counts and SAR cost; pause, review, apply and undo; retry failed rows. **GenerationQueue**: a gallery of image, video and audio jobs, each tile in its live state (place in line, progress, done, failed), with a type filter, cancel, retry and open. **Canvas flow motion** (D30 builder): selecting a node highlights its whole path; dots travel along busy edges (calls per minute from the host); nodes waiting on a person show Needs you; `paused` and reduced motion stop the dots. Every piece: tokens only, colour for state only, RTL mirrors, keyboard and screen-reader behaviour as the comps specify, OpenUI definitions where an agent can stream the view, entries in the `/components` catalog, Credits lines naming UI Stacks. Milestone `dev/milestones/v0.7-agent-ops/`. Gemini builds the comps and the components (D39); Moe approves the comps. | Decided by Moe 2026-12-01 |
| D43 | Chart data colour | Moe, 2026-12-02: charts may use colour for data, not only for state. One data accent: the purple (discovery) scale. Blue stays for links, focus and running; green and red stay for success, danger and the direction of a change. The primary series uses `purple-500` in light and `purple-300` in dark; a comparison series (for example the previous week) uses a `purple-100` fill with a `purple-400` edge, `purple-a100` in dark. Sparklines and progress bars in charts use the same accent. Every data mark keeps at least 3:1 against its surface. Charts always show a legend when they have more than one series. Approved comp: `apps/preview/.impeccable/mocks/dashboard-colour/` (Option A). Milestone `dev/milestones/v0.8-site-polish/`. | Decided by Moe 2026-12-02 |
| D44 | Nodes app-mode header | Moe, 2026-12-02: the Nodes builder uses one full-width header row instead of the site header plus a builder toolbar. It holds a site menu button, the logo, the breadcrumb (Design system / Nodes / workflow), the Running or Paused badge, Pause, Guide, Tidy layout and one Search. On this page the builder owns ⌘K; its command palette also lists the site pages and Add a step. Add a step moves to the key A. The site palette does not bind ⌘K on builder pages. Navigation shows the active page with a soft fill; focus rings appear only on `:focus-visible`, site-wide. Approved comp: `apps/preview/.impeccable/mocks/nodes-header/` (Option A). | Decided by Moe 2026-12-02 |
| D45 | Templates and Chat pages | Moe, 2026-12-02: the Templates index shows a featured Team board card and a 3×2 grid of equal-height cards. Each card leads with a static miniature of the template layout; group tabs (Workspace, Data, Conversation) filter it. A template page follows the component page layout (D40). The Chat demo uses a full-width hero, a chat window that fits one 1440×900 screen with the composer pinned, and numbered pins tied to the "In this screen" guide. Approved comps: `apps/preview/.impeccable/mocks/site/templates-*` and `apps/preview/.impeccable/mocks/chat-page/`. | Decided by Moe 2026-12-02 |
| D46 | Review decisions, v0.5 to v0.7 | Opus, 2026-12-01 to 2026-12-02, made while reviewing the gate and Codex findings. **Credentials**: PasswordInput and OtpInput have no OpenUI definition, so secrets never pass through chat or model requests. **Streamed depth**: streamed Tree and RunWaterfall keep a documented depth limit and reject deeper data instead of dropping it; the React API takes any depth. **Plain elements**: Skeleton and Kbd are presentational and use semantic elements; the rule to build on `@ui-sdk/core` applies to behaviour. **Host acceptance**: a streamed action locks its element on press and commits only after the host accepts; veto or failure releases it (D23). **TaskQueue**: the queue locks while an action waits for acceptance, so the task list sent to the host and the one committed are the same and concurrency is never exceeded. **Catalog groups**: RollingNumber and StatusIcon are in Data; they display values. | Recorded by Opus 2026-12-02 |
| D14 | UI SDK compatibility | Track every UI SDK release: exact same-version pins of `@ui-sdk/core` + `@ui-sdk/react` on the newest release (`beta` tag until 1.0, then `latest`); daily update job pushes a verified update branch (Opus opens the PR) with release notes and a refreshed ui-sdk skill; wrap, do not fork; public-entry usage check; upgrade playbook in AGENTS.md (§14). Task 019, run right after task 005 | Locked by user 2026-11-17 ("always up to date") |

## 14. Staying current with UI SDK

UI SDK is in beta and releases often (seven betas from 12 to 17 November 2026). All `@ui-sdk/*` packages share one version (changesets `fixed`). tensquads-ui follows every release.

- **Version policy.** `@ui-sdk/core` and `@ui-sdk/react` are pinned exactly, always to the same version, as regular dependencies of `@tensquads/ui`. While UI SDK is in pre-release we track the `beta` dist-tag (its newest release). When 1.0 ships we track `latest`. Consumers get UI SDK through `@tensquads/ui`; a consumer that imports `@ui-sdk/*` directly uses the same version. `check` fails if the two packages differ or if the pack fixture installs two copies.
- **Daily update job.** A scheduled GitHub Action (`.github/workflows/ui-sdk-update.yml`) checks npm once a day. On a new release it: bumps both packages; refreshes `.agents/skills/ui-sdk/` from the matching `vercel-labs/ui` tag; runs `npm run verify`; pushes the signed commit `chore(deps): ui-sdk <version>` to the branch `bot/ui-sdk-update` and writes the PR body (upstream release notes for `@ui-sdk/core` and `@ui-sdk/react`, public entries added or removed, verify result) to the run summary. A red verify fails the run. GitHub Actions may not open PRs in this repo (Moe, 2026-11-18), so Opus opens the PR from that branch and CI gates it. Opus reviews and merges a green PR (D15); a red PR is fixed first. Nothing merges without a review. This bot PR is the one exception to "push through no-mistakes": CI is its gate.
- **Compatibility contract.** `scripts/check-ui-sdk-usage.mjs` lists every `@ui-sdk/*` import in `packages/ui/src` and fails if one is an `internal` path or is not a public entry in the installed `node_modules/@ui-sdk/react/docs/llms.txt` (or `@ui-sdk/core` docs). Each wrapped component has a test that the UI SDK props it forwards still type-check and still render the upstream `data-slot` parts.
- **Upgrade playbook** (in `AGENTS.md`): read the release notes; fix breaks in the smallest change; never pin back without an open question; regenerate screenshots only when the diff is explained in the PR; when UI SDK starts shipping a component we built from `@ui-sdk/core`, open a task to move to theirs.
- **Early warning.** Because we track the newest beta, there is no separate canary job. If upstream breaks us, the daily PR shows it within a day.
