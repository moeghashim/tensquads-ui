---
id: 003
title: Schedule full e2e runs by test, not by spec file
milestone: v0.18-ci-speed
category: ci
priority: high
files: ["scripts/**", "e2e/test-durations.json", "package.json"]
---

D64 "Scheduling". The phase 1 prototype (`evidence/prototype.diff`, `evidence/prototype-timings.md`) split the 881 tests into 14 balanced shards with every ID once. This task builds the planner and its proofs. It does not change `ci.yml` (task 004 wires it).

## Acceptance criteria
- [ ] A planner in `scripts/e2e-shards.mjs` takes the Playwright test inventory (`playwright test --list --reporter=json` on the current checkout, with the same filters as the run) and a shard count, and assigns individual tests longest first by measured times. Unknown tests get the median time. The plan is deterministic.
- [ ] Each shard gets an exact, checked list of test IDs, and the planner proves before the run that every inventory ID appears exactly once. It falls back to the current file schedule for structures it cannot split safely (serial groups, duplicate titles or IDs, ambiguous filters, more than one project, command lines that are too long). All jobs reach the same plan; a job that sees a different inventory digest fails.
- [ ] A post-run check compares the union of the shard JSON reports with the inventory (missing, extra or duplicated IDs fail; planned skips count).
- [ ] Test weights live in a new `e2e/test-durations.json`, built by `pnpm run e2e:durations` from CI JSON reports of full runs. The D49 selector keeps reading `e2e/durations.json` and its frozen fixture; its plans do not change.
- [ ] Only `full` plans use test scheduling. `none` and `selected` plans keep their current file schedule and shard count.
- [ ] Unit tests cover: complete coverage for full, selected, unknown and empty inputs; the fallbacks; determinism; and a replay of failed run 48969643308 that shows the failing overlays, dialog and run-waterfall tests are still scheduled.
- [ ] `pnpm run check` passes.
