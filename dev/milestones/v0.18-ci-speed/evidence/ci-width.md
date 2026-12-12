# Task 004 width decision (Opus, 2026-12-12)

Commit 03c15ea3 (PR #313), full plan, 14 e2e jobs.

| Run | Event | Wall | Max queue | e2e jobs (min–max) | Result |
|---|---|---:|---:|---:|---|
| 49023566506 | pull_request | 673 s | 3 s | 145–657 s | success |
| 49024944137 | workflow_dispatch | 215 s | 3 s | 143–198 s | success |

Run 49023566506: shard 6 landed on a slow runner (Initialize containers 332 s against 21–36 s on the others; pnpm install 165 s against 7–15 s). Its Playwright step (120 s) matched the other shards. Without shard 6 the run ends at about 213 s.

Per-job setup on normal runners: container 21–40 s, install 7–15 s, full planning 4–8 s, preview build 8–13 s, Playwright 73–120 s.

Rule (task 004): use 8 jobs if queueing exceeds 30 s or the wall time is worse than the 8-job projection (263 s, prototype-timings.md). Queueing is 3 s. The clean run (215 s) beats 263 s. The slow run was a runner outlier unrelated to width. Decision: keep 14.

Against the baseline: task PR 506 s, main push 485 s. 215 s is 56–58 % less. Container start is now the largest fixed cost per job; task 006 targets it.
