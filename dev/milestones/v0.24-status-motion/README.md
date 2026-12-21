# v0.24-status-motion

PLAN.md D73. Goal: two motions that make the build status of the onboarding template easier to follow.

1. **Stage handoff** (library, `BuildStatus`): when one stage ends and the next starts, the owner sees who hands the work to whom. The squadmate that finished travels from the "Now" card to its "Done" row. The squadmate that starts travels from its "Next" row into the "Now" card.
2. **Travelling finding** (template, `templates/onboarding`): at the Market stage, a finding travels from the panel to the number it fills in the work view, and that number pops. This ties the two sides of the screen together.

Moe chose these two on 2026-12-21: "Add 2 and 3 for now". They were ideas 2 and 3 of the five "stronger" ideas of D70. The other three stay not approved.

The recordings in `comp/` are the spec for the motion. They were drawn on the real template (main bf2feed8). Moe reviews the motion on the preview at acceptance (task 004).

## Shared rules for every task

- Read AGENTS.md, PLAN.md (§7, §8, §11, §12, D15, D20, D33, D36, D39, D47, D49, D63, D69, D70 and D73 in full), DESIGN.md (§5 Motion, §6 Squadmates, §8, §9), this README, the task file and `comp/README.md`. Play the three recordings in `comp/` and look at the two step sheets.
- The builder is Claude Opus 5.5 at medium effort (D69). Work only in the worktree that the orchestrator gives you (D39), on the branch the orchestrator names. Run `pnpm install --frozen-lockfile` there and use the `PREVIEW_PORT` in your brief.
- Do not push and do not run `no-mistakes`. The orchestrator runs the gate. Sign off every commit. Do not amend or rebase.
- Never edit PLAN.md, AGENTS.md, `dev/**`, `design/**`, `.claude/**` or `.agents/skills/ui-sdk/**`.
- **No new public API** (D73). No new prop, export, token or dependency. Report `BLOCKED` with the question if a criterion needs one.
- The comp is the spec for what moves, from where to where, and in which order. Use the motion tokens in `comp/README.md`. Do not copy the code of `comp/mock.js`: it clones nodes with inline styles and uses timers.
- Motion rules (D36, DESIGN.md §5): each motion plays once and explains a change. Nothing loops. With reduced motion nothing travels and nothing scales; the change fades. Read the motion preference after hydration. Travel follows the real positions of the elements, so it mirrors in RTL with no extra code.
- Progress, counts and values move on host events. No timer inside a component moves them. Waiting for the end event of an animation is allowed. A fixed sleep is not.
- A copy that travels is decoration: hide it from assistive technology, take it out of the tab order, give it no pointer events, and remove it when the motion ends or is cancelled. The live regions do not change.
- Tests follow D47 and D49: assert roles, names, ARIA and `data-*` state. No computed colours or pixel sizes, no retries, raised timeouts, fixed sleeps or disabled axe rules. No pixel baselines (D20). Interaction specs run once in `en` and light.
- Not in scope (D70 "Not approved yet"): real source names, a 3D squadmate in the "Now" card, and richer work-view effects. Also not in scope: any change to `SearchActivity`, `SiteBuildMap`, `WebsiteBuildFrame`, `StatTile` or `ActivityFeed`.

## Order

1. 002 (`BuildStatus` handoff) and 003 (travelling finding in the template) are independent. They change different files and run at the same time, each in its own worktree. At most two builders run while a gate test step runs.
2. Each task opens one PR against `v0.24-status-motion`.
3. 004 (orchestrator) accepts the milestone, merges it to `main` and deploys the preview to https://tensquads-ui-preview.moe-678.workers.dev (D72).
