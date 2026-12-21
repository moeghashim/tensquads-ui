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
- [x] Measured wall-clock times against the baseline: a full-plan task PR, the milestone PR into `main` and the push to `main`, a selected-plan PR and a docs-only PR, and the gate test and lint steps. Record them in D64.
- [x] Every check still runs: compare the test inventory, screenshot names and job list with the baseline runs.
- [x] The milestone PR into `main` has green CI and a clean Codex review on its head. Opus merges it. `dev/milestones.json` marks v0.18-ci-speed done in the next plan PR.

## Outcome (2026-12-12)
- Milestone PR #315 merged to `main` (b24461f4) with green CI and a Codex review without findings on its head. Opus deployed the preview from `main`.
- CI wall time for full plans fell 47–59%: task PR 209 s, milestone PR 217 s, push to `main` 222 s. See `evidence/results.md` and the Result in D64.
- A docs-only PR took 90 s (80 s before). Its critical path is `unit (3/3)`, which D64 did not change. The gate lint step took 13.6 s (37 s before) on the receipt. No selected-plan PR ran on the final setup; the next component PR gives that figure.
- The push to `main` ran the same 881 tests, 1,152 screenshot names and 576 axe assertions as the runner trial.
- Task 008 (#311) was added during the milestone. It fixed two flaky tests found in v0.18 CI.
- The goal of an 80% cut was not reached. The floor is one e2e job of about 3 minutes.

## Follow-up (recorded by Fable on 2026-12-21)
- Task 006 moved the e2e jobs to the native runner. Each job then runs `playwright install --with-deps chromium`, which runs `apt-get update` against every package source on the runner image.
- From 2026-12-12 to 2026-12-21 that step ran 294 times in 21 CI runs and failed 3 times (1.0%). Two failures were a 403 from `packages.microsoft.com`. One was an `apt-get` input/output error on the runner.
- Each failure needed a rerun of the whole job. The milestone PRs #317 and #318 passed only at the second attempt for this reason.
- PR #322 turns off the package sources that are not Ubuntu's before the install. It adds no retry. It does not cover a runner fault.

