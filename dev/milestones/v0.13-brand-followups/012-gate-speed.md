---
id: 012
title: The gate runs the selected e2e specs
milestone: v0.13-brand-followups
category: tooling
priority: high
files: [".no-mistakes.yaml", "playwright.config.ts", "scripts/**", "package.json", "README.md"]
---

Build PLAN.md D60. CI (`.github/workflows/ci.yml`) and the selector rules in `scripts/e2e-select.mjs` do not change.

## Acceptance criteria
- [ ] A new script, `scripts/gate-e2e.mjs`, run by `pnpm run e2e:gate`, finds the base and runs the e2e plan for the branch's changes. Base: the local branch named `v<N>.<N>-…` or `main` whose merge base with `HEAD` is the nearest one (the fewest commits between that merge base and `HEAD`). The gate checkout has these local branches. The script prints the base it chose.
- [ ] The script asks `scripts/e2e-select.mjs` for the plan, the way the CI plan step does. In `selected` mode it runs only the planned spec files with `SMOKE_ROUTES`, `E2E_ROUTES` and `OPENUI_COMPONENTS` set from the plan, as CI does. In `none` mode it runs no e2e and exits 0. In `full` mode, or when it cannot find a base or a plan, it runs the full suite. It prints the mode and the spec list.
- [ ] The gate's `commands.test` in `.no-mistakes.yaml` installs, runs `pnpm run check:all`, then `pnpm run e2e:gate`. `pnpm run verify` does not change.
- [ ] `playwright.config.ts` uses `["html", { open: "never" }]`. A failed local run returns at once.
- [ ] The gate's `review.instructions` in `.no-mistakes.yaml` add: after you edit files, run `pnpm install --frozen-lockfile --prefer-offline`, then `node_modules/.bin/biome check --write` on the changed files, and `node scripts/build-llms.mjs` if a component `.md` file changed. Commit the result with the fix. If the install fails, say so in the fix summary. Keep the existing rules in those instructions.
- [ ] The stale `pr.base_branch: v0.3-workflow` in `.no-mistakes.yaml` becomes `main`, with a comment that each run passes `--base-branch`.
- [ ] Unit tests cover the base choice (nearest milestone branch, `main`, no base found) and the mode handling, with no network and no real Playwright run.
- [ ] README's commands section describes `pnpm run e2e:gate` in one or two sentences.
- [ ] `pnpm run check` passes.
