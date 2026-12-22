---
id: 005
title: Home page — your whole team, on one screen
milestone: v0.26-agents-and-delight
category: site
priority: high
files: ["apps/preview/src/routes/index.tsx", "apps/preview/src/components/home-*.tsx", "apps/preview/src/copy/home.ts", "apps/preview/src/styles/home*.css", "apps/preview/scripts/site-markdown.ts", "e2e/{home-stage,preview,page-width}.spec.ts"]
---

Fixes B9 for the home page. Moe saw two moving comps on 2026-12-22 and chose B: one product screen that the visitor can change. The comp is commit 466ce36a (branch `comp/v0.26-005-b`, never merged). It is the spec for the look. The list below is what the comp does not do yet.

## The first screen
- [ ] The headline is "Your whole team, on one screen" / "فريقك كله على شاشة واحدة". There are two ways in: "Explore components" and "Give it to your agent". The second goes to Get started, where the prompt is.
- [ ] A finished product screen of a café, made of real library components, fills the rest of the first view at 1440 by 900. The visitor changes the starting point (dashboard, chat, website, menu), the language and the theme. The change applies to the screen only, not to the site.
- [ ] A soft edge crosses the screen at each change, in the reading direction, as in the onboarding (D75). The old screen is complete in front of the edge and the new one behind it. There is no empty moment.
- [ ] It plays one tour, about 9 seconds, when at least a third of it is in view. Then it returns to the start and rests. Any press or key inside the first screen stops the tour. The button says "Stop the tour" while it plays and "Play the tour" when it rests.
- [ ] The install command, the version and the number of components stay on the page, in one quiet row under the screen.
- [ ] The rest of the page keeps its order: wall, numbers, browse, stream demo, credits.

## What the comp gets wrong
- [ ] No large empty area. The dashboard has a second card under the refund, for example "Top drinks today" with `Bars`. The columns end on one line. The chat, website and menu screens fill their area with real content too.
- [ ] No raw id: "task-1042" does not show. The refund shows its amount and the order number, in riyals or with no currency that contradicts the page.
- [ ] Every control does something. "Approve" and "Decline" show their real result, and Petra answers with one line. A message to Petra opens the chat with the message and one fixed answer that says that this is a demo. "Publish" shows a real result. "Unpublish" takes it back, so that a visitor can play the demo again (orchestrator decision, 2026-12-22). The switches work. "Demo data" is visible in every screen.
- [ ] Only Petra talks to the owner. The other squadmates show their work.
- [ ] At 390 px the screen is designed for a phone: no cut card, no cut website preview, no text cut in the middle, targets of at least 44 px. The columns of the sales chart are marks, not controls: they stay narrower than 44 px at 390 px, so that all seven days are in view without a scroll and today is not hidden (orchestrator decision, 2026-12-22). Content that is taller than the screen scrolls or is left out; it is never sliced at the edge.
- [ ] After a change from the menu of the screen, focus stays on the item that the visitor pressed.
- [ ] Arabic inside an English page, and the reverse, is a true mirror: switches, arrows, chart, portraits.

## Quality
- [ ] Reduced motion: no tour, no crossing. The finished screen shows, and each change applies at once.
- [ ] The script of the v0.25 audit rules: no layout work at rest, no task over 60 ms at 4x CPU slowdown in the tour, layout shift under 0.1. The first content shows no later than before this task. Images load only when they are needed, or at low priority after the first content.
- [ ] The server renders the finished dashboard in the page language and theme. Nothing jumps at hydration.
- [ ] axe passes. The headings of the screen do not break the outline of the page. A screen reader is not told about the tour.
- [ ] The copy lives in `copy/home.ts` in both languages. The Markdown twin of the home page tells the same story.
- [ ] One browser spec covers: the three controls, focus, Approve, a message to Petra, stop the tour, and reduced motion. In `en` and light (D47), plus one short test for the mirror.
