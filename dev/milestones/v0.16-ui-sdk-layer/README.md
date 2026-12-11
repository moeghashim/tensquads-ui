# v0.16-ui-sdk-layer

PLAN.md D62. Goal: apps load UI SDK's pre-hydration rules through one new entry, `@tensquads/ui/layer.css`. Then closed content stays hidden in server-rendered markup before the page hydrates, and the layer order `ui-sdk, tensquads` comes from the library and not from a line that each app types.

## Shared rules for every task

- Read AGENTS.md, PLAN.md (§6, §14, D11, D14, D39, D49, D61 and D62 in full) and this README before the task file.
- Branch `feat/v0.16-ui-sdk-layer-NNN-slug` from `v0.16-ui-sdk-layer`. Base the PR on `v0.16-ui-sdk-layer`.
- Work only in the worktree that Opus gives you (D39). Run `pnpm install --frozen-lockfile` there and use your own `PREVIEW_PORT`.
- Push only through `no-mistakes`. Sign off every commit.
- Never edit `.agents/skills/ui-sdk/`: the UI SDK update bot owns it (§14).
- Never copy the contents of `@ui-sdk/core/layer.css` into this repository. Import it.
- Docs use Simplified Technical English and give the exact import lines.
- Tokens only. Logical properties only.
- Run the matching Playwright specs and smoke routes for what you change (AGENTS.md "Commands"). Report each command and its exit code.
- No `toHaveScreenshot`, no retries, no raised timeouts, no fixed sleeps (D20, D49).

## Order

1. 002 (builder).
2. 003 (Opus) closes the milestone: one fresh-agent consumer setup test (D61), then the milestone PR to `main`.
