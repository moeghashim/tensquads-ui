# v0.15-agent-followable

PLAN.md D61. Goal: an agent that is pointed at this repository, or at the gallery's `/llms.txt`, can rebuild any part of the UI exactly. It does not guess, and it does not read `packages/ui/src` or `apps/preview/src` to learn how to build a part.

## Shared rules for every task

- Read AGENTS.md, PLAN.md (D31, D39, D49, D56, D58, D59, D61 in full) and this README before the task file.
- The gap reports that define this milestone are summarised in each task. Fix the cause, not only the line that a report names. Line numbers in the reports are from main at `bd2369b0` and can move.
- Branch `feat/v0.15-agent-followable-NNN-slug` from `v0.15-agent-followable`. Base the PR on `v0.15-agent-followable`.
- Work only in the worktree that Opus gives you (D39). Run `pnpm install --frozen-lockfile` there and use your own `PREVIEW_PORT`.
- Push only through `no-mistakes`. Sign off every commit.
- Every new or changed doc uses Simplified Technical English and states facts an agent can act on: names, props, values, file paths and import lines.
- A doc never points a consumer at `apps/preview/src` or `packages/ui/src` as the place to learn an API. Put the example in the doc.
- No new runtime dependency unless the task names it. A task that names a new dev dependency may add only that one.
- Arabic copy is natural MSA and gender-neutral (D18). Numbers, dates and currency use `Intl` in both locales.
- Tokens only. Logical properties only. Icons only from `@tensquads/ui/icons` once task 002 merges. A glyph the set does not have follows D54: where an approved comp uses it, the template keeps it as a local `aria-hidden` SVG and lists it in its README. New library glyphs come only from a design-system change.
- Run the matching Playwright specs and smoke routes for what you change (AGENTS.md "Commands"). Report each command and its exit code.
- No `toHaveScreenshot`, no retries, no raised timeouts, no fixed sleeps (D20, D49).

## Order

1. In parallel: 002, 005, 006, 009, 010, 012, 016.
2. After 002: 003, 004, 007, 011.
3. After 004 to 007: 008. After 011 and 012: 013. After 002, 003 and 012: 014.
4. 015 (Opus) closes the milestone.
