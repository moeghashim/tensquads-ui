---
id: 007
title: Review with Moe, prove it with a fresh agent, and close the milestone
milestone: v0.17-ux-upgrade
category: acceptance
priority: high
files: ["dev/**"]
---

Opus runs this after 002–006 merge into `v0.17-ux-upgrade`.

## Acceptance criteria
- [x] Opus deploys the milestone head to a preview version (not the main site) and gives Moe the link and the before and after screenshots of every changed page. Moe approves, or his changes become follow-up tasks in this milestone.
- [x] A fresh agent gets only the gallery URL and the task "find the component to edit prices in a catalog, and build an edit-a-price screen in a new Next.js app". It finds RecordTable through task search or `/llms.txt`, follows the guided example and its Markdown twin, and builds the screen without reading `packages/ui/src` or `apps/preview/src` (D61). Any guess or source read is a gap to fix before close.
- [x] The milestone PR into `main` has green CI and a clean Codex review on its head. Opus merges it, deploys the preview, and tells the website thread what changed in the templates it copies.
- [x] `dev/milestones.json` marks v0.17-ux-upgrade done in the next plan PR.

## Outcome (2026-12-12)
- Preview version: https://v017-ux-tensquads-ui-preview.mohanadgh.workers.dev, with before and after screenshots of 11 changed pages. Moe approved on 2026-12-12.
- Fresh agent: round 1 found two setup gaps (pnpm 10 install, React 19.2 and Next.js 16 minimums), fixed in task 008 (#304). Round 2 had no blocking or visible gaps and no source reads; its two doc notes were fixed in task 009 (#305).
- Task 008 also fixed the items that the 002–006 gates deferred.
- Milestone PR #306 merged to main (1eb5a962) with green CI and a clean Codex review, and the gallery was deployed. The website thread was told what changed.
- Decisions are recorded in `dev/open-questions.md` Q6.
