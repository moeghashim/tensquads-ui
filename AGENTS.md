# Repository instructions

## What this repository is

tensquads-ui is the shared React UI library for tensquads and بنّاء. It provides token-based components for hand-built screens and OpenUI streams, with behavior from UI SDK and visuals from the synced Agent-UI design system. Each component has one React implementation and, where applicable, one OpenUI definition.

## Source of truth

Use this order when sources disagree:

1. The Decisions log in `PLAN.md`.
2. The task file for the work.
3. Files under `design/`, which are synced reference files. Never edit them by hand. Only `pnpm run design:sync` writes `design/`.

`PLAN.md` defines architecture and shared rules. The task file defines the approved scope. Stop and record an open question when the task and Decisions log conflict.

## Read order and session receipt

At the start of every session, read:

1. `AGENTS.md`.
2. `PLAN.md`, including its full Decisions log and any relevant sections.
3. The assigned task file.
4. `README.md`, `.agents/skills/ui-sdk/SKILL.md`, and `.agents/skills/tensquads-ui/SKILL.md` before component work.
5. The files named by the task.

Before changing code, send a receipt listing the files read and the output of `pnpm run check`. State any conflicts or questions. If a decision is required, stop and wait for the owner.

## Workflow

- Work on one task, one branch, and one pull request. Name the branch `feat/<milestone>-NNN-slug`, using hyphens. Git cannot create a task branch nested under a milestone branch with the same prefix.
- If the orchestrator gives you a worktree under `.worktrees/`, work only in that folder (PLAN.md D39). Run `pnpm install --frozen-lockfile` there, and set a `PREVIEW_PORT` of your own (for example `PREVIEW_PORT=5180 pnpm run verify`) so your e2e run does not collide with another agent's.
- Start every run with `no-mistakes axi run --base-branch <milestone branch> --intent "<one line>"` and drive it to an `outcome:` before pushing.
- Set the PR base to the milestone branch when opening it. Do not open it against `main`; that makes the pull request include the full milestone history.
- Use Conventional Commit messages and sign off every commit with the required DCO identity. Do not amend or rewrite commits during a run. A rewrite can strand the branch in the gate.
- Push only through `no-mistakes`. If a commit is unsigned, stop and report its SHA. If a branch is stranded, stop and report it. Never force-push.
- Handle `ask-user` findings by accepting fixes that bring the change into line with `PLAN.md`; reject out-of-scope findings with a reason. Stop if a finding conflicts with the Decisions log.
- The orchestrator reviews and merges after its sign-off and green checks (PLAN.md D15). PLAN.md §11 names the current orchestrator and builder models. Do not merge your own PR.
- Report evidence for completion, including commands and exit codes, CI status, and gate status.

### Sign-off rule for merges

GitHub may author a squash merge as `Moes`. No app checks the sign-off (PLAN.md D82), so the orchestrator makes sure that its name and email match the author exactly. For that merge, use `gh pr merge --squash --author-email mohanadgh@gmail.com` and include `Signed-off-by: Moes <mohanadgh@gmail.com>` in the squash body. Alternatively, merge locally with author `Moe Ghashim`. The orchestrator owns the merge.

### Decide or escalate

| Decide in the task | Escalate in `dev/open-questions.md` |
|---|---|
| File and function names | New dependencies |
| Internal types | Public API changes |
| Test structure | Token values missing from `design/tokens.json` |
|  | Conflicts with the Decisions log |
|  | Work across milestone boundaries |

Do not resolve escalations by guessing. Keep work within the assigned task.

## Protected files and boundaries

Do not edit `PLAN.md`, `AGENTS.md`, `dev/**`, or `design/**` as part of routine implementation. Task and plan files define scope; report a gap instead. Design files are generated from the design-system source and only `pnpm run design:sync` writes them.

- Import UI SDK only from its public per-component entries. Never import `internal/*`.
- Wrap UI SDK components; do not fork or copy their source. Keep their part names, slots, `render` prop, value-change shape, and forwarded props. Use `@ui-sdk/core` primitives for behaviors it does not provide.
- Import `@anthropic-ai/sdk` only in `providers/anthropic.ts`.
- Do not use randomness or timers at module scope.
- Use Agent-UI tokens only. Use logical CSS properties for direction support.
- Keep public API and module boundaries in line with PLAN.md §§7–8.

## UI SDK updates

Follow PLAN.md §14. Keep `@ui-sdk/core` and `@ui-sdk/react` on the same exact newest version: use the `beta` tag before 1.0 and `latest` after 1.0. The daily update job refreshes both packages and the installed UI SDK skill, runs `pnpm run verify`, and pushes the branch `bot/ui-sdk-update` with the PR body in the run summary. GitHub Actions may not open PRs here; the orchestrator opens the PR from that branch. Only the bot rewrites `bot/ui-sdk-update`: it regenerates the branch when the base or the release changes and leaves it alone otherwise. Review upstream release notes, fix breaks in the smallest change, and never pin back without an open question. If UI SDK adds a component we built from core primitives, open a task to replace the local implementation. The bot's CI gate is the exception to pushing through `no-mistakes`.

## Component completion

Use the checklist in PLAN.md §12. Each component has `X.tsx`, `X.test.tsx`, and `X.md`. A component with an OpenUI definition also has the server-safe `X.openui.schema.ts` and the client `X.openui.ts` (PLAN.md §8). If it has no OpenUI definition, explain why in `X.md`. Add English and Arabic fixture files (`X.fixture.en.txt` and `X.fixture.ar.txt`). With an OpenUI definition, also add a line in `packages/ui/src/openui/registry.ts` and a line in `packages/ui/src/openui/server/registry.ts`. Check keyboard and focus behavior, documented states, preview coverage in both directions and themes, screenshots attached to CI for review (no baselines, PLAN.md D20), mobile overflow, accessibility, token-only styles, round-trip fixtures, and `llms.txt`. `pnpm run verify` must pass in CI.

## Commands

- `pnpm run check` runs Biome, type checking, design and generated-file checks, unit tests, and package checks.
- `pnpm run verify` runs `check`, the preview checks, then end-to-end tests. `apps/preview` is a package of the root pnpm workspace, so one `pnpm install --frozen-lockfile` installs everything (PLAN.md D47, D48). Use pnpm for every repository command; do not add `package-lock.json`.
- Before you push a change to a page or component, run its matching Playwright spec locally, for example `pnpm exec playwright test e2e/chat-demo.spec.ts`. Also run the smoke checks for the routes you changed, for example `SMOKE_ROUTES='["/components/Timeline"]' pnpm exec playwright test e2e/locale-theme-smoke-1.spec.ts`. To run a route crawl spec for some routes only, set `E2E_ROUTES` the same way, for example `E2E_ROUTES='["/components/Timeline"]' pnpm exec playwright test e2e/component-docs.spec.ts`. Report each command and its exit code.
- Fix flaky tests at the root cause. Do not add retries, raise timeouts, add fixed sleeps or disable an axe rule to make a test pass (PLAN.md D49). Wait for the observable state instead: a role, an ARIA or `data-*` attribute, or settled animations.
- Assert state in Playwright through roles, accessible names, ARIA attributes (`aria-pressed`, `aria-selected`, `aria-expanded`, `aria-current`), `data-*` state attributes, focus and visibility. Do not assert computed CSS such as pixel widths, outlines, colours or shadows to stand in for state; routine visual polish breaks those checks. The exceptions are layout invariants (`direction`, overflow, visibility) and the focus-ring spec, which tests the §12 focus-ring rule. Interaction specs run once in `en` and light. Do not loop an interaction spec over locales or themes; the locale and theme smoke specs (`e2e/locale-theme-smoke-*.spec.ts`) cover `ar`, RTL and dark (PLAN.md D47). Add a separate `ar` or RTL test only for behavior that exists only in RTL, such as logical edges or negative `scrollLeft`.
- `pnpm run e2e` runs Playwright behavior, accessibility, focus-ring, overflow, RTL and OpenUI round-trip checks. It also takes full-page screenshots and attaches them to the run; CI uploads them from each Playwright shard as artifacts named in `.github/workflows/ci.yml`. CI runs the full suite for shared code on 14 e2e jobs. It runs once for each Git tree (PLAN.md D80): a push to `main` reuses the passed full run of the same tree. A full plan assigns single tests, longest first by `e2e/test-durations.json`, and `verify` checks that every test ran exactly once. On pull requests a selected plan runs only the specs and routes that the changed files can reach, as whole spec files on up to four jobs, weighted by `e2e/durations.json` (PLAN.md D49, D64). Refresh both weight files with `pnpm run e2e:durations` when specs change a lot; README "Browser verification" has the commands. The e2e jobs run on a native `ubuntu-24.04` runner with the pinned Chromium and its Ubuntu packages from a cache. Selector tests use a frozen durations fixture, so never edit their expected plans to match a durations refresh. There are no pixel comparisons and no committed baselines (PLAN.md D20). Never add `toHaveScreenshot`.
- Scan with `axeBuilder` from `e2e/helpers/axe.ts` in every browser test. A unit test fails when another file imports the axe package.
- CI reuses a result only with valid evidence: the artifact `ci-evidence-<tree SHA>` from a complete, passed run of `ci.yml` in this repository. A fork gives no evidence. Any doubt or API error means that everything runs. The weekly run on `main` and manual runs ignore evidence. To run everything again on a branch, start the CI workflow by hand. `verify` is required on `main`. README "One result for each Git tree" has the rules.
- The gate test step runs `check:all` and `e2e:gate`, and writes a receipt outside the checkout. For a full plan `e2e:gate` runs a part of the browser tests, with a target of two minutes; the full suite runs in CI only (PLAN.md D80). So green CI on the head commit is required before each merge. The gate lint step runs only `check:next` when the tree still matches that receipt, and the full `check` otherwise (PLAN.md D64). no-mistakes reads `.no-mistakes.yaml` from `main`, so a change to it takes effect only after it merges to `main`.
- `pnpm run docs` rebuilds `llms.txt` from component docs.
- `pnpm run tokens` rebuilds token CSS and TypeScript from `design/tokens.json`.
- `pnpm run icons` rebuilds `packages/ui/src/icons/icons.ts` from `design/agent-ui/components/bundle.js`; `pnpm run icons:check` checks for drift and runs in `pnpm run check`. Never edit `icons.ts` by hand.
- `pnpm run design:check` verifies synced design files against their manifest.
- `pnpm run design:sync -- <commit>` syncs design files at the specified commit and updates the manifest. Use a full commit SHA. This change needs its own PR.
- `pnpm run ui-sdk:update` checks for a newer UI SDK release and prepares the package and skill update.

## Pull request

Write in Simplified Technical English: short, direct sentences and one idea per sentence. Use this body:

```markdown
## Task
<task id> — <task title>

## Linked
<issue or task link>

## Acceptance criteria
- [x] <criterion and evidence>

## Files touched
- <path>

## Tests
- `<command>` — exit <code>
- CI: <status>

## Decisions
- <decision or none>

Implemented by <builder model>; reviewed by <orchestrator model>.
```
