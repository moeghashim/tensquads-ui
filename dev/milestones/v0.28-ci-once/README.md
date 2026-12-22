# v0.28-ci-once

PLAN.md D80. Goal: about 80% less waiting for tests from the first local run to `main`, with no check dropped or weakened.

## Measured before (21 and 22 December 2026)

| | Minutes |
|---|---:|
| CI wall time, 62 runs | 282 |
| Browser tests in the local gate, 48 runs | 323 |

- 48 full CI runs passed: median 237 s, mean 308 s, longest 698 s. Without the browser package step: median 216 s, longest 326 s.
- `Install Chromium libraries, fonts and any missing browsers` takes 15 s (median). In 13 of the 48 runs one or two jobs waited up to 510 s in it. Run 51131068603, job `e2e (12/14)`: 22.7 MB of fonts at 45 kB/s. The browser itself was in the cache.
- All 30 pushes to `main` since 11 December had the same Git tree as a pull request run that had passed.
- A full run is 999 tests and 2,915 s of test time. The locale and theme smoke tests are 1,504 s of it.
- The default mode of `@axe-core/playwright` copies all results into a blank page. On `/components/RecordTable` the scan takes 2,700 ms; `axe.run` in the page takes 330 ms.
- With `setLegacyMode()` and `resultTypes: ["violations"]`, 120 page states took 153 ms per scan instead of 609 ms. The full local suite took 6.0 minutes instead of 7.4. With 1,497 rule violations put into 120 page states, both modes reported the same nodes on 119. The other is the live demo on `/chat`; there the default mode also changes its own answer (6, 6, 12).

## Targets

| | Before | Target |
|---|---:|---:|
| Full plan on a pull request | 259 s median on 22 December, 698 s longest | about 150 s, no stall |
| Push to `main` with a tested tree | 203 to 698 s | about 25 s |
| Browser tests in the gate for a full plan | 7.5 minutes | at most 2 minutes |

## Shared rules for every task

- Read AGENTS.md, PLAN.md (D14, D15, D20, D39, D47, D48, D49, D60, D64, D74, D78 and D80 in full), this README and the task file. D80 wins over older text in AGENTS.md; the orchestrator updates AGENTS.md in task 006.
- The builder is Claude Sonnet 5.6 at medium effort (D74). Work only in the worktree that the orchestrator gives you (D39).
- Do not push and do not run `no-mistakes`. Sign off every commit. Do not amend or rebase.
- Never edit PLAN.md, AGENTS.md, `dev/**`, `design/**`, `.claude/**` or `.agents/skills/ui-sdk/**`.
- No check is dropped or weakened. No retry of a test, raised timeout, fixed sleep or disabled axe rule (D49). No pixel baselines (D20). The rules in `scripts/e2e-select.mjs` do not change.
- When something is uncertain (no evidence, no cache, no answer from GitHub), the check runs.
- No new dependency, secret, paid runner or service. Stop and report `BLOCKED` when a criterion seems to need one.
- Report commands with their exit codes, and times before and after.

## Order

002, 003 and 005 run at the same time; they touch different files. 004 follows 003, because both change `ci.yml`. 006 (orchestrator) measures, updates AGENTS.md, protects `main` and closes the milestone.
