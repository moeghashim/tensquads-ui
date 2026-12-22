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

## Results (22 December 2026)

| | Before | Target | Measured |
|---|---:|---:|---:|
| Full plan on a pull request | 237 s median, 902 s longest | about 150 s, no stall | 206 to 252 s, no stall |
| Same tree again | the same time | about 25 s | 34 s |
| Push to `main` with a tested tree | 404 s (v0.27) | about 25 s | 39 s to the end of `verify` |
| Test step of the local gate | 678 s | browser tests at most 2 minutes | 165 to 282 s for the whole step |

- The target of 150 s is not met. The browser package step no longer stalls, but a job still needs about 60 s for its setup, and equal shards differ by 35 s because the runners differ.
- Full runs with the old setup in this milestone: 610 s (#366) and 902 s (#367), with 434 s and 698 s in the browser package step. With the new setup: 224 s with an empty cache and 216 s with a full one (run 51188430018, #368), 236 s (#369), 206 s (#371) and 252 s (#370, run 51195708424, with about 30 s in the queue behind a cancelled run).
- With a full cache the browser packages, the preview build and the plan take 13 to 18 s together. With an empty cache they take 16 to 27 s.
- Tests: 1,015 on `main` before (run 51157043713), 1,018 after (run 51188430018). None is missing, and all passed. The three new ones test the axe helper. Both runs have 1,214 attachments with the same names.
- Test time of these two runs: 3,168 s before and 2,702 s after. The smoke tests: 1,625 s and 1,133 s.
- Evidence: PR #369 wrote the first one. The milestone PR #370 had the same tree and ended in 34 s (run 51193770015).
- Push to `main`: run 51196710500 on commit 8ed1b573. All test jobs used the evidence of #370. `verify` ended after 39 s. The `cache` job runs after `verify` and nothing waits for it. It ended after 193 s, because the first package mirror stalled and the script changed to the second one after 90 s.
- `main` is protected since 22 December 2026, for administrators too: `verify` and DCO must pass, and force pushes and deletion are off. A documentation change also needs a pull request.
- Forced fault: a text without contrast on the home page (run 51193954271, manual). One smoke test failed with `color-contrast`, `verify` failed, and the run wrote no evidence.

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
