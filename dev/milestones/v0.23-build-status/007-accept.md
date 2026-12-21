---
id: 007
title: Accept the build status milestone
milestone: v0.23-build-status
category: acceptance
priority: high
files: ["PLAN.md", "dev/**"]
---

The orchestrator runs this after 002–006 merge into `v0.23-build-status`.

## Acceptance criteria
- [x] The orchestrator compares the built template with the comp at the Market and Website stages, in English and Arabic, light and dark, at 1440 px and 390 px, and with reduced motion. Differences are fixed or recorded here.
- [x] The rail has no text box at any stage, and the page has one place to talk to Petra.
- [x] The milestone PR into `main` has green CI and a clean Codex review on its head. The orchestrator merges it.
- [x] The preview is deployed from `main` and Moe reviews `/templates/onboarding?stage=market` and `?stage=website` there.
- [x] A handoff note for the website thread lists what to adopt: `BuildStatus`, `SearchActivity`, `SiteBuildMap`, `WebsiteBuildFrame` `followBuild`, the Petra bar, and "Start over" in the top bar beside "Exit". The orchestrator sends it only when Moe asks.
- [x] `dev/milestones.json` marks v0.23-build-status done, and the PLAN.md row gets its date.

## Outcome (recorded by Fable on 2026-12-21)
- Task PRs merged into `v0.23-build-status`: #326 (002 `BuildStatus`), #327 (004 `SiteBuildMap`), #328 (003 `SearchActivity`), #329 (005 `WebsiteBuildFrame`), #330 (006 template) and #331 (008 still feed portrait). Each passed the `no-mistakes` gate and 22 of 22 GitHub checks on its head. Codex completed on each head.
- Task 008 was added on 2026-12-21. Task 006 could not keep the feed portrait still, because `ActivityFeed` had no way to stop its squadmate. Task 008 added `animated` and put the portrait back.
- Milestone PR #332 merged to `main` as 7988044b with green CI and a clean Codex review on its head.
- The decisions from the task gates are in `dev/open-questions.md` Q7. One flaky test outside this milestone is in Q8.
- The five "stronger" ideas of D70 are not built. Moe has not chosen one.
- Deploy: the gallery moved to the 10claws Cloudflare account on 2026-12-21 (D72). It is at https://tensquads-ui-preview.moe-678.workers.dev. The first deploy there was `main` d6ba1961 (Cloudflare version f3e59f41).
- Moe's review on 2026-12-21 gave two follow-up tasks. Both went to `main` as task PRs with 22 of 22 checks and a clean Codex review: #334 (010, the gallery address in the repository, D72) and #335 (009, chat boxes show focus with a dark edge, D71).
- The gallery was deployed again from `main` bf2feed8 (Cloudflare version c28f7594). On the live site the chat boxes show no ring and an edge in `--ts-text`, in light and dark.
- Moe reviewed the gallery and said "Go ahead" on 2026-12-21. The milestone is done.
- Still Moe's to decide: `ActivityFeed.animated` ("I will decide later", 2026-12-21) and the five "stronger" ideas.

## Acceptance check (2026-12-21)
The check ran on the production build of the preview at the last task head (c2284a1d, the same tree as the milestone head).

- Market (a live run from the interview) and Website (a live build), at 5.6 s and 13.9 s, in English and Arabic, light and dark, at 1440 px and 390 px. In each of these 32 states: the rail has 0 controls, the page has exactly one text box for Petra, the page has no horizontal overflow, and no squadmate outside the "Now" card loops. The research feed shows its portrait at the Market stage.
- Reduced motion, Market and Website, English and Arabic: nothing loops, the rail shows the finished state, and the report and the site show at once.
- All five stages at 1440 px and at 390 px with the status drawer open: the rail is present, it has 0 controls, and the page has one text box for Petra.
- The orchestrator compared the screenshots with `comp/market-05s.jpg`, `comp/market-done.jpg`, `comp/website-05s.jpg` and `comp/website-done.jpg`. The panel matches the comp: heading and step, stage meter, "Now" card with the scene, "Done" and "Next" lists.

## Differences from the comp (accepted)
The comp was drawn on the website page `tensquads.com/interview`. The template has its own work view and data, so these differences stay.

1. Work view. The template keeps its v0.22 work view: a stage heading, four stat tiles, then the feed beside the map. The comp shows the website's layout. The Petra bar and the rail are as in the comp.
2. Data. The template uses its own sample (a burger place in Olaya District, `nightgriddle.sa`). The comp uses the website's café sample. The website sections come from the template data (Hero, Story, Menu, Location).
3. "Done" and "Next" rows use the stage names ("Idea", "Market") with one result line. The comp says "Business brief" and "Market report".
4. Stat tiles show "—" until their value arrives. The comp shows a placeholder bar.
5. Sources. Each search reads two sources, and the eight pills are Maps, Listings, Reviews, Blogs, Menus, Delivery, Websites and Social. The comp has Trends and News. Real source names are a D70 idea that is not approved.
6. Market end. The work view changes to the report 1.6 s after the research ends. Its loading placeholders pulse during that time. The rail does not loop.
7. Website. The "Building" label sits on the top border of the section at the inline end. The section shows its insight tag, not a section-name chip.
8. Petra bar. It also has the control that opens the conversation, and Petra's portrait opens the squad popover.
9. Top bar. The template shows the "Demo data" badge where the comp shows "Exit". "Start over" is in the template; the website adds it beside "Exit".
10. Menu stage. The Petra bar shows no "Next" chip there, because the menu has its own order flow.
11. Width. The rail folds into the status strip at 960 px and below. The comp shows only 1440 px. The task file said 640 px; see Q7.

## Small follow-ups (not built)
- `SearchActivity`: a visitor who changes the motion preference after a search ends sees the one-time animations again (task 003, finding R15).
- `WebsiteBuildFrame`: a section with `body={0}` or `children={0}` counts as empty (task 005, finding WBF-09).
- The `WebsiteBuildFrame` preview example keeps a separate `SECTION_COUNT` (task 005, finding WBF-10). Preview only.
- Onboarding template, Market stage: while the research runs, three loading cards show the same title ("The gaps you can own"). This is the v0.22 behaviour.

## Handoff note for the website thread (not sent)
Send this only when Moe asks.

- Pin `@tensquads/ui` to `main` bf2feed8 or later.
- Right side of `/interview`: replace Petra's chat with `BuildStatus`. It has no text box and no button. Give it the five stages, the title, the status line and `progress` from the page state.
- Market scene: put `SearchActivity` inside `BuildStatus`. Send the query, the sources and the findings from the same events that fill the research feed.
- Website scene: put `SiteBuildMap` inside `BuildStatus`. Give the map and `WebsiteBuildFrame` the same build step.
- `WebsiteBuildFrame`: set `followBuild`, and set `showSteps={false}` when it stands beside a `BuildStatus` rail. Queued sections now keep their content in the DOM, hidden and inert. A test that expected the text to be absent must check `hidden` or `inert`.
- `ActivityFeed`: set `animated={false}` on the research feed, so only the squadmate in the "Now" card moves.
- One place to talk to Petra: the chat is the work view at the Idea stage. From Market on, a Petra bar is docked under the work view. `templates/onboarding/PetraBar.tsx` and `BuildRail.tsx` are the reference; copy them as template source.
- Top bar: add "Start over" beside "Exit".
- Phone width: the rail folds into a one-line status strip that opens the panel in a `Drawer`.
- In Arabic, do not put "·" next to Arabic-Indic digits (D63). The template uses "، ".
- Chat boxes (D71): the library `Chat` box now shows focus with a dark edge and no blue ring. A chat box with its own styles, such as "Ask Petra" on the website, follows `.ob-composer` in `templates/onboarding/onboarding.css`.
- The gallery address is now https://tensquads-ui-preview.moe-678.workers.dev (D72). Change any link to the old address.
