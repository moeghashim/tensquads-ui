---
id: 003
title: Prove the new setup with a fresh agent and close the milestone
milestone: v0.16-ui-sdk-layer
category: acceptance
priority: high
files: ["dev/**"]
---

Opus runs this after 002 merges into `v0.16-ui-sdk-layer` (PLAN.md D61, "Proof").

## Acceptance criteria
- [ ] A fresh agent gets only the repository path at the milestone head and the request "set up a new Next.js app with @tensquads/ui". It must follow the README and import `@tensquads/ui/layer.css` first without reading `packages/ui/src` or `apps/preview/src`. Its app builds, and a closed Accordion panel stays hidden with JavaScript off. Any guess or source read is a gap to fix before close.
- [ ] The milestone PR into `main` has green CI and a clean Codex review on its head. Opus merges it, deploys the preview, and tells the website thread what to change (one line in its global stylesheet).
- [ ] `dev/milestones.json` marks v0.16-ui-sdk-layer done in the next plan PR.
