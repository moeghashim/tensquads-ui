---
id: 015
title: Fresh-agent proof
milestone: v0.15-agent-followable
category: review
priority: high
files: []
---

Opus runs this after every other task merges to `v0.15-agent-followable`. It is not a builder task. PLAN.md D61, "Proof".

## Acceptance criteria
- [ ] Opus runs the three fresh-agent tests from 2026-12-09 again, with the same briefs, as fresh Gemini 4 Neon agents through `delegate_task` (Opus is the only Claude agent; the 2026-12-09 tests ran as Claude subagents by mistake), on the milestone branch and its preview deploy: the onboarding Research stage, the Nodes builder and Workflows pages, and a new Next.js app. Each agent gets only the project and its target.
- [ ] A fresh Gemini builder, given only the project path and the target, builds a Next.js App Router app outside the repository from the docs alone. The app has the Dashboard and Products templates in English and Arabic, light and dark, with portraits, plus a streamed chat route with `StageTrack`, `WebsiteBuildFrame` and `ApprovalCard`. It must build and render.
- [ ] A fourth test, also on Gemini, picks a part that the first three did not cover (for example the Team board work pane or the Chat template's form action) and runs the same brief.
- [ ] The milestone closes only when every report has no BLOCKS and no VISIBLE gaps. Each finding becomes a fix task in this milestone, and the test runs again after the fix merges.
- [ ] Opus records the final reports in the milestone-to-main PR body.
