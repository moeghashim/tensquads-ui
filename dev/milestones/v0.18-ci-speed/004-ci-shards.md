---
id: 004
title: Run full e2e plans on more, balanced CI jobs
milestone: v0.18-ci-speed
category: ci
priority: high
files: [".github/workflows/ci.yml", "scripts/**", "README.md"]
---

D64 "Scheduling" and "Width". Runs after 003.

## Acceptance criteria
- [ ] `ci.yml` runs the e2e matrix at the chosen width (up to 14 jobs). Each job plans for itself with the 003 planner, checks the inventory digest and runs only its tests. `none` and `selected` plans behave as today; jobs above the planned count skip.
- [ ] `verify` requires every e2e job and runs the 003 union check on the downloaded JSON reports. A missing report, a collection error or an unexpected failure fails `verify`. `git-install` keeps its current condition, so a failure like run 48804497657 still fails CI.
- [ ] Screenshots and JSON reports upload from every job with unique artifact names. `e2e:durations` reads them.
- [ ] `scripts/ci-workflow.test.ts` and any workflow guards match the new matrix.
- [ ] Width chosen from evidence: report the PR's full-plan CI run (wall time, longest job, queue time per job). Start at 14. If jobs queue for more than 30 s or the wall time is worse than 8 jobs would give (`evidence/prototype-timings.md`), use 8 and say why.
- [ ] The README CI section describes the new shape.
- [ ] `pnpm run check` passes.
