# v0.23-build-status

PLAN.md D70. Goal: the inline-end rail of the onboarding template becomes a read-only **Build status** panel that shows what is being built and how far it is, with a live work scene for the Market and Website stages. The owner talks to Petra in one place, on the inline-start side. Moe approved the recorded comp in `comp/` on 2026-12-21.

## What the owner sees

- Inline-end rail: heading and "Step n of m", a stage meter, a "Now" card (working squadmate, title, status line, progress, one work scene), then "Done" and "Next" lists. No text box. No buttons.
- Market: the scene shows the web search (the query, sources that go from waiting to reading to done, findings). The research feed and the stat tiles in the work view fill in from the same events.
- Website: the scene is a small map of the page that fills section by section. The real preview builds the same section and scrolls to it.
- Petra: her chat is the workspace at the Idea stage. From Market on, a Petra bar is docked under the work view.

## Shared rules for every task

- Read AGENTS.md, PLAN.md (§7, §8, §11, §12, D14, D15, D18, D20, D33, D39, D47, D49, D56, D58, D65, D68 and D70 in full), DESIGN.md (§5 Motion, §6 Squadmates, §8, §9), this README, the task file and `comp/README.md`. Look at the stills in `comp/`, and read `comp/mock.mjs` for exact sizes and times.
- The builder is Claude Opus 5.5 at medium effort (D69). Work only in the worktree that the orchestrator gives you (D39), on the branch the orchestrator names. Run `pnpm install --frozen-lockfile` there and use the `PREVIEW_PORT` in your brief.
- Do not push and do not run `no-mistakes`. The orchestrator runs the gate. Sign off every commit. Do not amend or rebase.
- Never edit PLAN.md, AGENTS.md, `dev/**`, `design/**`, `.claude/**` or `.agents/skills/ui-sdk/**`.
- The comp is the spec for look and motion. The public names and props in the task file are fixed (D70). Decide file names, internal types and test structure yourself. Report `BLOCKED` with the question if a criterion needs a new dependency, a token that `design/tokens.json` does not have, or another public API.
- Use Agent-UI tokens only, logical CSS properties, icons from `@tensquads/ui/icons`, and `Squadmate` for every agent. Do not draw new icons.
- Motion: follow DESIGN.md §5. Only loading states and the squadmate states may loop. One performer at a time (D33). Progress moves on host events, never on a timer inside a component. Give every animation the reduced-motion path in `comp/README.md`. Use the motion tokens; do not copy the frame-by-frame code of `comp/mock.mjs`.
- Each new component follows the PLAN.md §12 checklist, with an OpenUI definition, English and Arabic fixtures and both registry lines. The registries, the package index and `llms.txt` are shared by the component tasks: add your own lines only and do not reorder others.
- Tests follow D47 and D49: assert roles, names, ARIA and `data-*` state. No computed colours or pixel sizes, no retries, raised timeouts, fixed sleeps or disabled axe rules. No pixel baselines (D20).
- Not in scope (D70 "Not approved yet"): stage handoff animation, a finding that travels across the screen, real source names, a 3D squadmate in the Now card, and richer work-view effects.

## Order

1. 002 (`BuildStatus`), 003 (`SearchActivity`), 004 (`SiteBuildMap`) and 005 (`WebsiteBuildFrame`) are independent. At most three builders run at a time, and at most two while a gate test step runs.
2. 006 (template) starts after 002–005 merge into `v0.23-build-status`.
3. 008 (`ActivityFeed` still squadmate, feed portrait, brief summary) starts after 006 merges. It was added on 2026-12-21 from the review of task 006.
4. 007 (orchestrator) accepts the milestone, merges it to `main` and deploys the preview.
5. 009 (chat box focus, D71) and 010 (gallery address, D72) were added on 2026-12-21 from Moe's review of the preview. They are independent and go to `main` as task PRs, because the milestone branch has merged.
