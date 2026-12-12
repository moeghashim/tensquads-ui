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
- [ ] Opus deploys the milestone head to a preview version (not the main site) and gives Moe the link and the before and after screenshots of every changed page. Moe approves, or his changes become follow-up tasks in this milestone.
- [ ] A fresh agent gets only the gallery URL and the task "find the component to edit prices in a catalog, and build an edit-a-price screen in a new Next.js app". It finds RecordTable through task search or `/llms.txt`, follows the guided example and its Markdown twin, and builds the screen without reading `packages/ui/src` or `apps/preview/src` (D61). Any guess or source read is a gap to fix before close.
- [ ] The milestone PR into `main` has green CI and a clean Codex review on its head. Opus merges it, deploys the preview, and tells the website thread what changed in the templates it copies.
- [ ] `dev/milestones.json` marks v0.17-ux-upgrade done in the next plan PR.
