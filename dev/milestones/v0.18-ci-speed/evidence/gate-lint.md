# Task 005 · Gate lint receipt

PR #310. GPT-6.3 Astra built it. Opus made the scope decisions below on 2026-12-12.

## How it works

- The gate test step runs `node scripts/gate-check.mjs test`. It runs `pnpm run check:all`. When that passes and the tree did not change during the run, it writes a receipt to `$TMPDIR/tensquads-gate-<uid>/<sha256 of the checkout path>`. The receipt is outside the checkout.
- The gate lint step runs `node scripts/gate-check.mjs lint`. When the tree still matches the receipt, it runs `pnpm run check:next` only. Otherwise it runs the full `pnpm run check`.
- The snapshot runs Git without system, global or user settings. It writes a tree with its own object folder. The key holds the tree, the lockfile, the tool versions and the names of the folders directly under `templates/`.

## When it declines reuse

The lint step runs the full `check` in these cases:

- Any Git content conversion: `core.autocrlf`, `core.eol`, `core.attributesFile`, `core.excludesFile`, `info/attributes`, or a `.gitattributes` file anywhere.
- A non-comment line in `info/exclude`. The main repository has `.review/` there, so builder worktrees decline. The gate checkout does not.
- Ignored paths under `design/` or `templates/`.
- Ignored CSS, JS or TS files under `packages/ui/src`. Ignored images, such as the generated portraits, do not count.
- A path that differs only in case.

## Opus decisions

- Codex P2 on #310 reproduced an ignored CSS file that changed the package output. Opus first scoped this out, then reversed: ignored CSS, JS and TS under `packages/ui/src` now decline reuse.
- Unstaged deletions keep the fast path. The snapshot records them.
- no-mistakes reads `.no-mistakes.yaml` from `main`, not from the branch or the base branch. The 008 gate on base `v0.18-ci-speed` still ran `pnpm run check:all` in lint. The receipt took effect only after #315 merged.

## Builder measurements

Assigned worktree, `mise exec --`, `CI=true`, `VITEST_MAX_WORKERS=3`. Machine load varied across trials.

| Command | Exit | Wall seconds |
|---|---:|---:|
| `pnpm install --frozen-lockfile && pnpm run check` (lint before) | 0 | 84.08 |
| `pnpm install --frozen-lockfile && node scripts/gate-check.mjs lint` (lint after, receipt hit) | 0 | 19.96 |
| `pnpm exec vitest run --maxWorkers=3 scripts/gate-check.test.ts` | 0 | 5.06 |
| `pnpm run check` (final) | 0 | 73.74 |

The test step wrapper adds about 0.3 s to `check:all`. Opus measured +0.5 to 0.9 s for the test step and +0.25 s for the lint step in a gate checkout.
