# v0.18 results (task 007)

Opus measured these on 2026-12-12. Wall time spans GitHub run creation to the last update, including queueing and `verify`, as in `baseline.md`.

## CI wall time

| Change | Baseline run | Before | After run | After | Cut |
|---|---|---:|---|---:|---:|
| Full-plan task PR | 48996337429 | 506 s | 49030379851 (#314) | 209 s | 59% |
| Milestone PR into `main` | 49000639378 | 412 s | 49031334969 (#315) | 217 s | 47% |
| Push to `main` | 49001552461 | 485 s | 49031739245 (b24461f4) | 222 s | 54% |
| Selected-plan PR | none | — | 49018822306 (#311, before 006) | 126 s | — |
| Docs-only PR | 49002027236 | 80 s | 49032549005 (#316) | 90 s | none |

- The e2e jobs are the critical path. On the push to `main` they took 141–200 s each (median 166 s), against 307–476 s before.
- `unit (3/3)` (58–83 s) and `git-install` (60–65 s) now run in parallel with e2e and are not on the critical path.
- Selected plans keep the D49 file schedule on up to four jobs. They changed only by the native runner. No selected-plan PR ran after task 006, so the 126 s figure is from the container setup. The next component PR gives the figure on the final setup.
- Run 49023566506 (task 004) took 673 s because one job got a slow runner (container start 332 s, install 165 s). Width does not cause this, and the native runner removes the container start. See `ci-width.md`.
- On the docs-only PR, `unit (3/3)` (78 s, 73 s before) is the critical path. D64 did not change it. The skipped e2e jobs now take 6–17 s each, against 31–38 s with the container. The 10 s difference is runner variation in `unit (3/3)` and `verify`.
- A preview deploy took 15 s end to end (frozen install and `pnpm run deploy:preview`), as before. D64 did not target it.

## Every check still runs

Main push 49031739245 on b24461f4, compared with the same-commit runner trial on 2360b224 (`runner-trial.md`):

- 881 tests ran, each exactly once, all passed. The test IDs (file and title) equal the trial's. The baseline runs also had 881 tests from 90 files.
- 1,152 screenshot names, equal to the trial's.
- 144 route smoke tests with four axe assertions each: 576 assertions passed.
- The job list keeps every baseline job: `check`, `check:next`, `unit` 1–3, `git-install`, `e2e` and `verify`. Only the e2e width changed, from 4 to 14 for full plans. 22 checks in all.
- `verify` checked that the 14 manifests name the same commit and that the union of the job reports equals the inventory.

## Local gate

| Step | Baseline | After | Run |
|---|---:|---:|---|
| Gate test, docs-only plan | about 40 s | 84 s step, of which install 3.2 s, root Vitest 29.2 s, preview Vitest 7.6 s, `e2e:gate` mode none | 01M9P4PRJ0ED9E1GDRCDPM4MFE |
| Gate lint | 37 s | 13.6 s | 01M9P4PRJ0ED9E1GDRCDPM4MFE |

- The lint step found the receipt from the test step (`[gate] Matching check:all receipt`) and ran only `check:next`. The lint step is 63% shorter.
- The test step time includes the gate agent's live-evidence review, which the baseline command time does not. Its commands are the same as before, plus about 0.5–0.9 s for the receipt.
- A full-plan gate still runs the selected browser tests locally, as Moe chose. Its browser stage does not change. The lint step saves the same time there.

## Not reached

The goal of an 80% cut was not reached. The D64 plan targeted about 60% on free runners. The result is 47–59% for full plans. The floor is one e2e job: about 60–70 s of setup and 80–120 s of Playwright. More width would add runners but not cut the setup. A further cut needs paid larger runners, fewer browser checks, or one shared preview build, which D64 did not adopt.

## Task notes

- 003 (#309): the planner lists the tests with Playwright on the current checkout, assigns them longest first, and checks its filter with a second listing. It falls back to file scheduling for non-parallel suites, more than one project or an ambiguous filter. The weights come from main run 49001552461.
- 004 (#313): 14 jobs. See `ci-width.md`.
- 005 (#310): the gate lint receipt. See `gate-lint.md`.
- 006 (#314): native `ubuntu-24.04` with a cached pinned Chromium. See `runner-trial.md`.
- 002 (#312) and 008 (#311) fixed three flakes that the faster runs found. The 006 gate added a hydration wait after reload in `e2e/preview.spec.ts` and `e2e/motion-recipes.spec.ts`.
