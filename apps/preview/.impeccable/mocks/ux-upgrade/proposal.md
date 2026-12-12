> Proposal by GPT-6.3 Astra, 2026-12-12. Moe approved option A the same day: upgrades 1, 2 and 4–8 as written, and upgrade 3 reworked as PLAN.md D63 (Home) describes. PLAN.md D63 is the contract; this file is the design rationale. Comps open from the repository root after `pnpm run build` (they link `packages/ui/dist`).

# From a store task to working code

## The idea

An owner can answer Petra’s refund request on the first screen. A developer can open the component behind it and try another state. A coding agent can follow the same link to the exact example, its source and its constraints. Keep the existing URLs, catalog and Markdown twins. Give each task a stable example ID in both languages. The goal is simple. Someone who knows only “edit prices” should reach an editable price without learning the name RecordTable.

## Upgrades by impact

Evidence links open live-site captures. Comps show proposed states. All changes belong to the gallery unless stated. Use existing CSS motion tokens. Replace movement with a fade for reduced motion. Mirror directional movement in Arabic. Keep focus on the initiating control unless a new view opens.

### 1. Find by task · L · No consumer risk

Search for a job in English or Arabic. [“Edit prices”](screenshots/before/edit-prices.png) returns no matches. [RecordTable](screenshots/before/search.png) opens correctly with ⌘K, the name and Enter.

Keep exact names first. Add reviewed bilingual phrases such as “تعديل الأسعار” to the site index. Show the closest alternatives with reasons. Arrow keys update a preview beside the results. On phones put it below the list. Enter opens the page. “Try editing” opens the example. Escape restores the query origin and focus. With no matches, offer group links and clear filters. Reuse these results in the Components drawer and the site section of the Nodes palette. Keep builder commands first. [Comp](find/index.html)

### 2. Try one change · L · No consumer risk · **Needs decision (D40)**

Teach a behavior with a small, reversible task. [RecordTable](screenshots/before/components-RecordTable-390-en-light.png) opens a wide catalog. [Button](screenshots/before/components-Button-390-en-light.png) repeats “Continue” and [AgentRun](screenshots/before/components-AgentRun-390-en-light.png) starts midway through a job.

Add “Edit a price”, “Submit once” and “Finish a step” to those pages. Start with two columns on phones. Enter saves locally and moves down. Show a save mark and announce the result. A failed save keeps the draft and offers Retry. Reset restores the fixture. Keep the full example available. Preview, Code, OpenUI and the copied prompt follow the example ID. Move Copy prompt into More on phones and the agent rail on desktop. Retain the section links in More. [Comp](edit/index.html)

### 3. Put Petra’s decision first · M · No consumer risk · **Needs decision (D40)**

Give the visitor a real choice. [Home](screenshots/before/home-390-en-light.png) puts an install command ahead of Petra. Her message and the controls for the same refund live in separate cards.

Replace the centered introduction and component wall with one ApprovalCard beside the introduction. Stack them on phones. Label it “Interactive demo”. Approve and Decline resolve only the sample. Fade in the receipt with Undo and “See how it works”. Follow with three equal task links. Keep Foundations, Components and Stream to screen. Move installation to Get started. Not approved as drawn. PLAN.md D63 (Home) gives the approved rework; the comp is not kept.

### 4. Open a single stage · L · Low risk to template copiers · **Needs decision (D50)**

Share a specific moment in a template. [Onboarding](screenshots/before/templates-onboarding-1440-en-light.png) scales the interview into a small area. [Team board](screenshots/before/templates-team-board-390-en-light.png) pushes the thread below multiple tool rows.

Add a native-width stage view ahead of Fit for supported links. Keep Fit, 390px and Expand under View. Select Market to load Machu’s completed sample report. “Use on website” carries the hours into Angkor’s draft. Announce the new stage and move focus to its heading. Leave the full interview intact. Offer Thread and Live work for Team board. Restore the selected stage on Back. [Comp](market/index.html)

### 5. Copy the selected part · M · No consumer risk

Give agents a complete starting point. [Onboarding](screenshots/before/templates-onboarding-390-en-light.png) offers source, styles, page and GitHub before the visitor sees a stage.

Add “Copy stage guide” beside the active filename. Derive the list of files, data, styles, public imports, state and verification steps from the template README. Link the same section in Markdown. Keep whole-template actions under More. Confirm the copy once. If clipboard access fails, select the text for manual copy. Test the guide against the file list.

### 6. Start with a working screen · M · No consumer risk

Let people check setup before reading the full guide. [Get started](screenshots/before/get-started-390-en-light.png) opens with a placeholder SHA. [Foundations](screenshots/before/foundations-1440-en-light.png) lists topics without showing the result.

Offer “New app” and “Existing app”. Use the published build revision in the pinned command. Show a Button with its focus ring beside the stylesheet order and locale setup. Link each rule to its Foundation. Reveal the equivalent agent instructions on demand. Keep the revision explicit if build metadata is missing.

### 7. Navigate by outcome · S · No consumer risk

Expose useful destinations inside templates. [Templates](screenshots/before/templates-390-en-light.png) spends the first phone screen on Team board. [Components](screenshots/before/components-390-en-light.png) begins with Actions.

Add “Jump to a task” to each index drawer. Link to named examples such as “Research a market”. Show the matching group and selected item on return. Keep existing grids and filters. Announce the match count without moving focus.

### 8. Explain the current step · M · Low risk to template copiers

Keep the demo visible while teaching it. [Nodes](screenshots/before/nodes-390-en-light.png) opens a six-part guide above a mostly empty canvas. [Chat](screenshots/before/chat-390-en-light.png) shows two Replay controls. [Dashboard](screenshots/before/dashboards-home-390-en-light.png) introduces implementation details before the store.

Fit the graph on first entry. Offer one “Show next step” hint anchored to the selected node. Keep Guide available. Use one Replay in Chat and let its numbered guide follow the active reply. Put dashboard implementation notes behind “How it works”. Keep the approval restriction visible. Dismiss hints with Escape and restore focus.

## Not doing

Keep search local and deterministic. The failed query needs vocabulary, not a live model. Avoid automatic tours that interrupt reading. Keep every public React API, token, font, portrait, logo and page background. Do not persist demo decisions or expose user input in URLs.

## Build plan

After approval, use five independently reviewable pull requests.

1. Add bilingual task IDs, search and index links (1, 7). Test exact names, aliases, keyboard return and empty results.
2. Build the three guided component examples (2) against those IDs.
3. Add template stages and their Markdown guides (4, 5). Verify direct entry and Back.
4. Connect Home and Get started (3, 6). Check both installation paths.
5. Simplify the three demo guides (8). Check focus and canvas fit.

PR 5 can run alongside PR 1. PRs 2 and 3 can run together after PR 1. Finish PR 4 when its example links resolve. For each PR, run the affected interaction specs and locale and theme smoke checks. Review screenshots without baselines.
