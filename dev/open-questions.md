# Open questions

## Q1 — Choose the npm git dependency package shape

**Context**: PLAN.md §6 and Decisions log D13 leave open whether the package root re-exports the package in `packages/ui` or a built `dist` branch supplies the package root. This choice affects the initial scaffold and consumer install path.
**Options**:
  1. Use the repository root as a thin npm package. Its exports point to `packages/ui` build output, and its prepare step builds that output for a pinned Git dependency.
  2. Publish a built `dist` branch with package files at its root.
**Recommendation**: Use a root package entry that exposes the workspace package; it keeps source, docs, preview, and package in one reviewed commit and avoids maintaining a second distribution branch.
**Status**: answered
**Resolution** (Opus, 2026-11-17): Option 1. The repository root `package.json` is the installable package `@tensquads/ui`. Its `exports` map points at `packages/ui/dist/**` (JS, `.d.ts`, CSS). A `prepare` script builds `dist`, so `npm install github:moeghashim/tensquads-ui#<sha>` works with no second branch. `dist/` is git-ignored. Task 001 adds a check that runs `npm pack`, installs the tarball into a temporary fixture, and imports every subpath export. PLAN.md D13 updated.

## Q2 — Which fonts does the product load, and which face is used for Arabic UI text?

**Context**: `design/agent-ui/README.md` names Inter (Latin) and JetBrains Mono (code) as substitutes, but neither the package nor the preview app loads them. The tokens define no Arabic face. The website uses El Messiri only for the بنّاء wordmark. PR #5 loads Inter for screenshot tests only.
**Options**:
  1. `@tensquads/ui` ships `fonts.css` with self-hosted Inter, JetBrains Mono and one Arabic UI face (for example IBM Plex Sans Arabic or Noto Sans Arabic, both OFL), and consumers import it.
  2. Each consumer loads fonts itself; the package documents the families the tokens expect.
**Recommendation**: Option 1, so every surface renders the same and RTL screenshots match production.
**Status**: answered
**Resolution** (Opus, 2026-11-17): Option 1 with IBM Plex Sans Arabic, the face the tensquads website already loads next to Inter and JetBrains Mono. Recorded as PLAN.md D17; task 020 adds `fonts.css`.

## Q3 — Should consumers that only render UI install the Anthropic SDK?

**Context**: PR #13 adds `@anthropic-ai/sdk` 1.10.0 as a regular dependency of `@tensquads/ui`, and `@tensquads/ui/openui/server` re-exports the Anthropic provider. Browser-only consumers install the SDK, and every server consumer loads it even with another provider. The adapter is tested only with a fake client.
**Options**:
  1. Move the provider to its own subpath `@tensquads/ui/openui/server/anthropic` and make the SDK an optional peer dependency.
  2. Keep it as is.
**Recommendation**: Option 1 in v0.2, plus one live smoke test against the API when the tensquads app adopts the server helpers.
**Status**: answered
**Resolution** (Opus, 2026-11-20): Option 1. Recorded as PLAN.md D29; task `v0.2-server/001`. The live smoke test waits for the tensquads app adoption.

## Q4 — Fields the UI needs that the platform message contract lacks

**Context**: D26 maps the platform's owner messages (`moeghashim/tensquads-platform-amp`, commit `c5eaad4`) to library components. The UI restates the contract and must not invent fields. These gaps are known; the platform decides them.
1. `approval_request` has no amount. It has only `limit` (millionths of a US dollar). The owner's reference cards show "$42" and "+$20/day". The card shows the limit, not the amount.
2. `approval_request` has no `bot` and no `taskId`. ApprovalCard accepts both as optional and shows them when present.
3. `action` is a tool id ("refund", "send_reply"). The owner app supplies localized labels through `actionLabels`. The contract has no human title.
4. `status.bot` is an id. It is not confirmed that bot ids are squadmate slugs (petra, pisa, kyoto, rio, zurich, giza). The view shows a squadmate only when the id matches one.
5. No message says that an approval was decided or a question was answered. The view locks a card locally after a decision; after a reload it cannot restore that state unless the host passes `decision`. An `approval_decided` message, or a decided field, would close this.
6. It is not stated whether `reply.text` and `evidence` are plain text or Markdown. The view treats them as plain text and links URLs.
**Answer** (platform commit `b09e197`, PR #19, 2026-11-20; D27):
1. `approval_request.amount` exists: millionths of a US dollar, null when the action has no amount. `limit` is unchanged.
2. `approval_request.bot` and `taskId` exist and are always present.
3. No title. `action` stays a tool id; the app passes `actionLabels`.
4. Bot ids are bot definition ids (for example `test-bot`), not squadmate names. The app passes a map from bot id to squadmate.
5. `approval_decided { approvalId, decision }` is sent once, when a decision is applied. `question_answered { questionId }` is sent when an answer is applied; it has no answer text.
6. `reply.text`, `result.summary` and `evidence` are plain text.
**Status**: answered — task `v0.2-platform/001`

## Q5 — Sidebar width and the unused `--ts-side-nav-width` token

**Context**: The Sidebar component is 248 px wide (`packages/ui/src/styles/sidebar.css`). The token `--ts-side-nav-width` is 210 px (`design/tokens.json`) and nothing uses it. The reference screen `design/screens/Main.dc.html` measures 237 px. Found while writing DESIGN.md (task v0.3-design-system/005); recorded in PR #101.
**Options**:
  1. The Sidebar uses `--ts-side-nav-width`, and the design system changes the token to the measured value.
  2. The Sidebar uses the token as it is (210 px).
  3. Keep 248 px and remove or rename the unused token in the design system.
**Recommendation**: Option 1. The width comes from one token, and the design-system source owns the value. That needs a design-system change, then a design sync.
**Status**: decided by Moe 2026-12-01 — option 1 at 248 px. The design system set `side-nav-width` to 248px (tensquads-design-system #11), #119 synced it, and the Sidebar reads the token.

## Q6 — Optional props and changed criteria during v0.17-ux-upgrade

**Context**: D63 allows a new optional prop only after Opus approves it as an open question. Three template props and three behavior decisions came up in the task gates (#299, #300, #302, #304).
1. `WorkflowBuilder.commandPalette?: typeof CommandPalette` (#299). The gallery passes its site palette so the Nodes page offers task search. The library `CommandPalette` is unchanged.
2. `TeamBoard.initialMobileTab?: "thread" | "work"` (#302, default `"thread"`). A stage link opens the matching pane on phones. It replaced an exported context.
3. `MenuKiosk.initialConfirmed?: boolean` (#302, default `false`). It follows `initialItems`. OnboardingDemo uses it so `?stage=launch` opens the receipt.
4. Task 004: `?stage=launch` opens the Launch receipt with its Publish action. It never shows the sample as published before the visitor selects Publish.
5. Task 006: on phones, the Nodes demo opens on the step list. The first Graph view entry is fitted to the screen.
6. Task 008: the root peer range for `react` and `react-dom` is `>=19.2.0 <20`, because DateRangePicker uses `useEffectEvent` (stable in React 19.2). The App Router needs Next.js 16 or newer. A fresh agent's Next.js 15 build failed without this note (D61).
**Status**: answered — Opus approved all six during the gates; Moe approved the milestone preview on 2026-12-12. Each prop is documented in its template README.

## Q7 — Public API and changed criteria during v0.23-build-status

**Context**: D70 approved `BuildStatus`, `SearchActivity`, `SiteBuildMap` and `followBuild` on `WebsiteBuildFrame`. The task gates (#326 to #331) needed more decisions. Fable made them as the orchestrator on 2026-12-21.

Public API:
1. `ActivityFeed.animated?: boolean` (#331, default `true`). It is also the last optional OpenUI argument: `ActivityFeed(heading, steps, squadmate?, subtitle?, animated?)`. With `false` the portrait keeps its state and name and does not move. The comp shows a still portrait in the research feed, and only one squadmate may move at a time (D33).
2. `SiteBuildMapLabels.next` (#327, default "Next" and "التالي"). Without a `status` prop the status line is: "All sections ready" when all are done; "Building · label" while one builds; "Next · label" when none builds and one is done; "Waiting to start" before the first.
3. The OpenUI schemas reject duplicate ids: `BuildStatus` stages, `SiteBuildMap` sections, and `SearchActivity` sources and findings. The `BuildStatus` schema also rejects more than one running stage.

Component behaviour:
4. `BuildStatus`: `progress` of 1 means the running stage is complete. It stays the current stage, its squadmate shows `done`, and nothing loops.
5. `SearchActivity`: the hub swells when a dot arrives. Each dot has a CSS twin at the hub with the same timing, so no clock is used. Only the first eight sources are drawn. The count uses `RollingDigits live="off"`, so the component has one live region. Below 280 px the decorative field scales down as one piece; the supported range stays 280 px to 360 px. The OpenUI adapter holds back the last finding while the stream is open, so a partial label is never shown or announced.
6. `WebsiteBuildFrame`: the "Building" label sits on the top border at the inline end at every width. Queued content stays in the DOM, hidden and inert. Building content is visible and inert. A late streamed `device` or `locale` applies with no remount.

Onboarding template (task 006 and task 008):
7. The rail folds into the status strip at 60rem (960 px) and below. The task file said 640 px. Between 641 px and 960 px the rail left too little width for the work view.
8. In the split, `WebsiteBuildFrame` gets `showSteps={false}`, so the page has one performer and one step list.
9. Petra introduces herself one time. The read-only log ends with no unanswered question. At three of three answers the title is "Petra has your brief".
10. The conversation is one list of turns (`InterviewState.turns`). Petra's stage lines are turns. The bar shows the last turn, and one unsent draft is shared by all stages.
11. Each market search has one record of two sources. The rail, the pills and the feed read that record. The live step labels show no totals before the count arrives.
12. The Menu stage shows no "Next" chip. After Publish, the work view says that the store is live.
13. The Idea line in "Done" shows only the answers that the owner gave. It shows the sample only when no answer exists.
14. Arabic uses "، " as the separator, never "·" next to Arabic-Indic digits (D63).
15. `StageTrack` left the template README and the catalog highlights. `BuildStatus` is the first highlight.

Declined gate findings:
16. Tasks 003 and 004: the preview keeps its "Next step" and "Reset" controls. The specs use them, because a test of the timed Play sequence needs a fixed wait (D49).
17. Task 006: the loading placeholders of the Market work view pulse for the 1.6 s before the report shows. A loading state may loop (D70).
18. Task 006: no compatibility code for the old `extraNotes` field of `initialInterviewState`. Template props are copied source, not package API.
19. Task 006: a half-finished interview that the owner resumes after a note at another stage keeps the note where it was typed.
20. Three low-impact findings stay open as small follow-ups. They are listed in `dev/milestones/v0.23-build-status/007-accept.md`.

**Status**: answered — Fable decided all of them during the gates. Moe was told about `ActivityFeed.animated` on 2026-12-21 and said "I will decide later". It stays until he decides.

## Q8 — Flaky Nodes test: a far command destination is not at its centre

**Context**: During the task 008 gate on 2026-12-21, `e2e/nodes-builder.spec.ts:118` ("Distant command destinations retain focus and visibility") failed one time. The destination node had focus and was selected, but for 5 s another element was at its centre point. 221 other tests passed. The second run of the unchanged tree passed (222 of 222). Task 008 does not touch the Nodes page. The machine was under load from the gate.
**Options**:
  1. Find the cause in how the Nodes canvas pans to a far node, and fix it there.
  2. Do nothing until it fails again.
**Recommendation**: Option 1 in a small task. D49 forbids a retry or a longer timeout, and the failure can be a real fault: the canvas may stop its pan before the node is clear of the panel.
**Status**: open

## Q9 — Decisions during v0.24-status-motion

**Context**: D73 approved the stage handoff and the travelling finding with no new public API. The task gates (#338 and #339) needed more decisions. Fable made them as the orchestrator on 2026-12-21. The public API did not change.

Stage handoff (`BuildStatus`, task 002):
1. The handoff plays only when one running stage gives way to a different running stage. Nothing plays on the first render, on a change to "every stage done", or when no stage runs. With no running stage the "Now" card shows a fallback stage, and a handoff from a fallback gave two elements the same layout key.
2. The "Done" and "Next" headings glide with their rows. The task said that rows glide. The heading and its rows are one block, and the "Now" card changes height at a handoff. A heading that jumps sits on a row edge while the rows move. The comp shows the headings in motion.
3. A stage change does not mount the scene or the footer again. State and announcements in the host's scene stay. The new scene still rises in, through CSS on the panel.
4. A second change during a handoff starts from where each portrait is at that moment, also for a portrait inside a row that moves.
5. A change of `data-ts-motion-reduced` on an ancestor during a handoff ends the travel. The component watches for it only while a handoff runs. The layout helper (`internal/motion/layout.ts`) did not change.
6. With reduced motion the fade ends at the final look of each element, forward and back. A queued portrait keeps its dim state through the fade.
7. The preview example has two buttons, "Previous stage" and "Next stage". They are disabled at the ends. It has no "all done" mode.

Travelling finding (onboarding template, task 003):
8. The template reads the `.ts-stat-tile__value` class for the place of the number, and falls back to the tile. `StatTile` has no `data-slot` for its number. The template already styles library classes.
9. A travel that is cancelled lands its number at once and removes the copy. This covers a stage change, the finished research, unmount, a change of the motion preference, a window resize and a scroll inside the template.
10. The copy takes its size from the chip and corrects for CSS zoom. It is appended to `.ob-shell` with `position: fixed`.
11. With reduced motion the template adds no fade of its own. `RollingDigits` already fades a new number.
12. After a number lands, the template sets the library variable `--motion-rolling-fade-animation` to `none` on that tile. Without it, a later change to reduced motion plays the fade of `RollingDigits` again. The variable is not documented API. A small library task can replace it.
13. The hook sets the `data-stat-edge` attribute on the tile itself, and removes it when the edge animation ends. The pop marker (`data-arrived`) is cleared when the pop ends, so a change of the motion preference does not play it again.
14. In the dark theme the template sets `--search-activity-success-text` on the copy, because the copy is outside `SearchActivity`.
15. The browser test "stat tiles reach done together" now allows a tile to land after its feed row: the landed count is at most the count of done rows, and all four land at the end. The new travel test records the page with a `MutationObserver`, with no fixed wait (D49).

Declined gate findings:
16. Task 002, gate review and Codex on #339: remove the layout keys from the headings. Declined; see item 2.
17. Task 003: do not read `.ts-stat-tile__value`. Declined; see item 8.
18. Task 003: remove the scale to 1.06 at the middle of the path. Declined. It is in the comp.

**Status**: answered — Fable decided all of them during the gates. D73 has a sentence for items 1, 2 and 8. Three small follow-ups are listed in `dev/milestones/v0.24-status-motion/004-accept.md`.

## Q10 — Decisions during v0.25-one-continuous-flow

**Context**: D75 asked for one continuous flow with no new public API. The task gates (#343, #344 and #346) needed more decisions. Claude Opus 5.6 made them as the orchestrator on 2026-12-21 and 2026-12-22. The public API did not change.

1. Task 003: one soft edge crosses the work view at a stage change. The first build showed the old and the new view together, half visible.
2. Task 003: in "Full page" the frame moves, and the rail and Petra's bar fade.
3. Task 003: the sliding highlight of the menu categories stays. The gate removed it to save time. Three quiet runs with it and three without show no difference.
4. Task 004: "Send" is quiet while the box is empty, and secondary while "Next" is the main action.

Declined gate findings:
5. Task 002: portraits can overlap for a moment when the owner skips a stage or reverses in the middle of a crossing. The task covers the two portraits of a normal change.
6. Task 004: the confirmation can play again when the owner turns reduced motion on and off after the work ends.

**Status**: answered — the orchestrator decided all of them during the gates.

## Q11 — Decisions during v0.28-ci-once

**Context**: D80 asked to test each change once. The task gates (#366 to #369) needed more decisions. Claude Opus 5.6 made them as the orchestrator on 2026-12-22. No check was dropped or weakened.

1. Task 005: two minutes is a target for the browser tests of the local gate, not a hard limit. A changed spec and the fixed set always run. A hard limit would stop each pull request that changes a long spec.
2. Task 005: when a spec changed, the gate sets no route filter and no OpenUI filter. A filter could skip the tests of that spec.
3. Task 003: the runner of parallel tasks keeps the output of tasks that passed (`--logs`). It is the only proof in the CI log of a cache hit or a miss.
4. Task 004: an API error or a timeout ends the search for evidence. The job then does its usual work.
5. Task 004: with valid evidence, `git-install` and `check:next` run when the evidence says that they did not run.

Declined gate findings:
6. Task 002: replace the import guard that reads source text with a dependency check. The guard fails in the safe direction.
7. Task 005: run changed smoke slices in the local gate. The slices hold no logic, and a change to one gives the full suite in CI.
8. Tasks 003 and 004: a larger YAML model for the tests of `ci.yml`. The real runs of the milestone proved the wiring.
9. Task 004: fail a pull request when only the lookup of `git-install` or `check:next` timed out. The path rule of today then decides, and on `main` both always run.

**Status**: answered — the orchestrator decided all of them during the gates.

## Q12 — Decisions during v0.29-area-map

**Context**: D81 asked for a map that an agent can fill in. The task gates (#373, #374 and #375) needed more decisions. Claude Opus 5.6 made them as the orchestrator on 2026-12-25.

1. Public API: `source` of `AreaMap` and of `AreaMapSourceProvider` also takes `null`. The map then draws the plain ground and asks no outside service. An app that must not contact another host needs this.
2. `findAreaGap` returns `null` when there is no place. A gap in an empty list says nothing.
3. The dev server of Vite 7 and older does not serve the worker file of MapLibre. The map then shows the plain ground. The squadmate portraits have the same limit. Builds and Vite 8 work.
4. An app that uses the library without a map still has the worker file in its build output. No page downloads it.
5. The hint for two fingers shows only when one finger starts sideways. A vertical scroll shows no hint.
6. The card in the catalog uses the plain ground, so the catalog page asks no map service.
7. After streets have been drawn, a network outage keeps them. A lost WebGL context gives the plain ground, because a browser drops the oldest context when a page has many maps.
8. Two sample districts have new names, because a real map needs real places: As Sulaymaniyah (was Cedar Quarter) and Hittin (was Palm Promenade).

Declined gate findings:
9. Task 002: give a direction to a place closer than one metre. It is on the spot.
10. Task 002: a camera case after the host removes a focused place on plain ground. The next focus corrects it.
11. Task 002: the view starts from the old area when the source and the spot change together, or inside a suspended transition. The host changes both by itself, and `null` still asks for nothing.
12. Task 002: a fit for two places on one longitude about 200 km apart. The map is for a few kilometres.

**Status**: answered — the orchestrator decided all of them during the gates.

## Q13 — v0.30 gate decisions

1. An app that wants the OpenUI Inspect tool mounts `<OpenUIDevtools />` itself. The tool no longer starts alone, because it could stop every click of a Next.js page in development.
2. The language button of the live chat is disabled before hydration too, for the same reason as the first questions.
3. The template sets one row for the composer. The server page of `ChatComposer` draws two rows and then one; the fix in the component is a follow-up.

Declined gate finding:
4. Task 006: a custom sample reply that starts with a line break and an indent shows its first visible text after about 200 ms. It is not a real case.

**Status**: answered — the orchestrator decided all of them during the gates.

## Q14 — v0.31 gate decisions

1. The plot of `LineChart` is a slider of its own, not the UI SDK slider. D84 records the exception.
2. A chart in an OpenUI card is an inset area of the one surface, as D83 decided. It does not get a card of its own.
3. The direction of the chart follows `dir` on an element, as DESIGN.md says. The chart does not watch for a change that is only in CSS.
4. The logo rule for the light and the dark picture covers every pair, because the admin dashboard showed two logos in dark mode.

Accepted limit:
5. An amount of about 20 characters can be wider than the reading box on a screen of 320 px.

**Status**: answered — the orchestrator decided all of them during the gates.
