# v0.25-one-continuous-flow

PLAN.md D75. Goal: the onboarding flow and its build status panel feel like one continuous surface that never cuts, never goes blank and never drops a frame. Moe, 2026-12-21: "go back to the recent changes and look how you can make anything related to UI, better ... transition, design, little enhancement, make the performance, and the animation", then "10x. Better not the next better".

## What the audit found (main 297f307c, production build, 1440 px, 4x CPU throttle)

| # | Finding | Evidence |
|---|---|---|
| A1 | The page does layout about 60 times a second for as long as work runs | 63 layouts/s in the live Market run, 61 in the website build. The loops move `inset-inline-start` and the fills move `inline-size` |
| A2 | Every stage change is a hard cut in the work view | One frame shows the old stage, the next frame the new one |
| A3 | The research report replaces the live view in one frame | Layout shift 0.097, one 83 ms frame |
| A4 | "Full page" and "Back to split" cut | Layout shift 0.44 |
| A5 | The "Now" card is empty for about 500 ms in a handoff | The old scene goes at once; the new one waits for the portrait |
| A6 | The "Next" heading crosses an empty green row in a handoff; the "Now" card changes height in one frame | Frames of the Idea to Market and Market to Website changes |
| A7 | The progress bar runs backwards from 100% at each new stage | Same frames |
| A8 | Market to Website has a 118 ms long task | Long task record |
| A9 | The competitor table is cut at its inline end at 1440 px in English | Scroll width 527 px in 483 px: the hours column is cut |
| A10 | Three loading cards have the same title | "The gaps you can own", three times |

## Targets (same script, same machine, same throttle)

| Measure | Before | Target |
|---|---|---|
| Layouts per second, live Market run and website build | 61 to 63 | 6 or fewer |
| Long tasks over 50 ms at a stage change | 55, 76, 118, 51 ms | none over 60 ms |
| Time the "Now" card shows no scene in a handoff | about 500 ms | under 100 ms |
| Layout shift, whole flow | 0.63 | under 0.1 |
| Hard cuts between stages, report and full page | 7 | 0 |

## Shared rules for every task

- Read AGENTS.md, PLAN.md (§7, §8, §11, §12, D15, D20, D33, D36, D39, D47, D49, D63, D65, D70, D73, D74 and D75 in full), DESIGN.md §5 and §6, this README and the task file.
- The builder is Claude Sonnet 5.6 at medium effort (D74). Work only in the worktree that the orchestrator gives you (D39).
- Do not push and do not run `no-mistakes`. The orchestrator runs the gate. Sign off every commit. Do not amend or rebase.
- Never edit PLAN.md, AGENTS.md, `dev/**`, `design/**`, `.claude/**` or `.agents/skills/ui-sdk/**`.
- No new prop, export, token or dependency. Report `BLOCKED` with the question if a criterion needs one.
- Motion explains a change and plays once (D36). Only loading and squadmate states loop. Tokens only. Travel follows the inline direction and mirrors in RTL. With reduced motion nothing travels or scales; the change fades. Animate only `transform`, `translate`, `scale`, `opacity` and `clip-path` in anything that loops or lasts longer than one change.
- Motion never blocks the owner. A click, a key or a second change during a motion works at once.
- Tests follow D47 and D49. No pixel baselines (D20).
- Not in scope: ideas 1, 4 and 5 of D70, and `ActivityFeed.animated`.

## Order

002 (library) and 003 (template) change different files and run at the same time. 004 starts from 003. 005 (orchestrator) accepts, merges and deploys.
