---
id: 007
title: Measure the result and close the milestone
milestone: v0.18-ci-speed
category: acceptance
priority: high
files: ["PLAN.md", "dev/**"]
---

Opus runs this after 002–006 merge into `v0.18-ci-speed`.

## Acceptance criteria
- [ ] Measured wall-clock times against the baseline: a full-plan task PR, the milestone PR into `main` and the push to `main`, a selected-plan PR and a docs-only PR, and the gate test and lint steps. Record them in D64.
- [ ] Every check still runs: compare the test inventory, screenshot names and job list with the baseline runs.
- [ ] The milestone PR into `main` has green CI and a clean Codex review on its head. Opus merges it. `dev/milestones.json` marks v0.18-ci-speed done in the next plan PR.
