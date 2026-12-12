# v0.18-ci-speed

PLAN.md D64. Goal: cut the wall-clock time of CI and of the local gate as far as the free GitHub runners allow (target about 60% for CI), with no check dropped or weakened. Moe chose this plan on 2026-12-12 after the phase 1 measurement in `evidence/`.

## Shared rules for every task

- Read AGENTS.md, PLAN.md (§11, D14, D15, D20, D39, D47, D48, D49, D60 and D64 in full), this README, the task file, and `evidence/proposal.md`, `evidence/baseline.md` and `evidence/prototype-timings.md`.
- The builder is GPT-6.3 Astra (D64). Work only in the worktree that Opus gives you (D39), on the branch Opus names. Run `pnpm install --frozen-lockfile` there and use the `PREVIEW_PORT` in your brief.
- Do not push and do not run `no-mistakes`. Opus runs the gate. Sign off every commit. Do not amend or rebase.
- Never edit PLAN.md, AGENTS.md, `dev/**`, `design/**`, `.claude/**` or `.agents/skills/ui-sdk/**`.
- Quality may not drop (D64 "Kept"). Every check that runs today still guards the same changes. No retries, raised timeouts, fixed sleeps or disabled axe rules (D49). No pixel baselines (D20). The D49 selector policy does not change. Caches are keyed on every input and never stand in for a check.
- No new dependency, secret, paid runner or external service. Stop and report `BLOCKED` if a criterion seems to need one.
- Evidence: report wall-clock times before and after, with the commands, exit codes and (for CI) run IDs. Put logs in the scratchpad folder your brief names, not in the repository.

## Order

1. 002 (onboarding error), 003 (test scheduler) and 005 (gate lint) run in parallel. They touch different files.
2. 004 (CI shards) runs after 003 merges.
3. 006 (runner setup) runs after 004 merges.
4. 008 (CI flakes) was added during the milestone. It fixed two flaky tests that the faster CI runs found. It ran in parallel with 004.
5. 007 (Opus) measures the result and closes the milestone.
