---
id: 005
title: Accept the continuous flow milestone
milestone: v0.25-one-continuous-flow
category: acceptance
priority: high
files: ["PLAN.md", "dev/**"]
---

- [x] The audit script ran on the milestone head. The table with before and after is recorded here. One target is not met, see "Not met".
- [x] Frame by frame check of every stage change, the report and the full page: English light, Arabic dark, reduced motion, 390 px. No cut, no empty card, no overlap.
- [x] Public API unchanged. CI green and Codex completed on the milestone PR head.
- [x] Merged to `main`, deployed and checked live.
- [x] Moe has seen it. On 2026-12-22 the orchestrator sent the live link with videos before and after, and asked "are you happy with it? If yes, I'll close this milestone and the squadmate motion one before it". Moe: "Yes".

## Outcome (recorded by Claude Opus 5.6 on 2026-12-22)
- Task PRs merged into `v0.25-one-continuous-flow`: #343 (002), #344 (003) and #346 (004). Each passed the `no-mistakes` gate and the GitHub checks, and Codex completed on each head.
- Milestone PR #347 merged to `main` as f8542e5a, with 22 of 22 checks and a clean Codex review.
- The gallery was deployed from `main` f8542e5a (Cloudflare version 21b08b31).
- Closed on 2026-12-22, together with v0.24-status-motion.

## Measured result
Production build, 1440 px, 4x CPU slowdown, the script of the audit. "After" is three runs with a machine load of 4 to 8.

| Measure | Before | After | Target | Met |
|---|---|---|---|---|
| Layouts per second, live Market run | 63 | 5 | 6 or fewer | yes |
| Layouts per second, website build | 61 | 4 | 6 or fewer | yes |
| Longest task, Idea to Market | 55 ms | none over 50 ms | none over 60 ms | yes |
| Longest task, the report opens | 76 ms | 57 ms in one run, none over 50 ms in two | none over 60 ms | yes |
| Longest task, Market to Website | 118 ms | none over 50 ms | none over 60 ms | yes |
| Longest task, Website to Menu | 51 ms | none over 50 ms | none over 60 ms | yes |
| Layout shift, whole flow without "Full page" | 0.19 | 0.08 | under 0.1 for the whole flow | see below |
| Layout shift, "Full page" open and close | 0.44 | 0.44 | under 0.1 for the whole flow | no |
| Hard cuts | 7 | 0 | 0 | yes |

## Not met
- Layout shift for the whole flow is 0.52, not under 0.1. "Full page" makes almost all of it. The browser counts the change of the layout under the transition. The owner sees the frame move.
- The slowest single frame at the 4x slowdown is not better everywhere. Idea to Market went from 33 ms to 50 to 67 ms, Website to Menu from 33 ms to 50 to 67 ms, and the report from 83 ms to 100 ms. Market to Website went from 100 ms to 67 ms. The browser makes the picture of the page in that frame. D75 has no target for it.

## Acceptance check
- Recordings of the production build in English light, Arabic dark, reduced motion and at 390 px. The orchestrator looked at the frames of each stage change.
- The live site after the deploy, in English light and Arabic dark: the four findings travel and land, the stage changes forward and back, no copy and no handoff attribute stays, no horizontal overflow and no console error.

## Gate decisions
`dev/open-questions.md` Q10.
