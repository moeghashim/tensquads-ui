Worker configuration validation

Executed python3 .worker-phase-probe/run.py; exit 0.
The harness invokes mise exec -- pnpm exec playwright test with the repository configuration imported by target.config.ts. Only test discovery, reporting, output location and the unrelated preview webServer are replaced for isolation. No production files are changed. The twelve synthetic tasks run in real Playwright worker processes, without browser fixtures. JSON reports retain normalized worker configuration, process IDs, worker indices, task results and retries.

Oracle: author intent requires CI=3, preserved local Playwright default, and explicit overrides. An independent config with no worker setting establishes the native local default of 5 on this host. README documents whitespace handling and rejection of non-positive or non-integer overrides.

CI default: unset, empty and whitespace overrides each launch 3 worker processes.
Local default: unset, empty and whitespace overrides each launch 5 worker processes, matching native Playwright.
Overrides: CI and local value 2 launch 2 workers; padded value 1 launches 1 worker.
Rejections: 0, -1, 1.5, abc and Infinity each exit 1 with the expected configuration error.
All accepted cases execute all 12 tasks with no retry.

The outer executor supplied a successful install && verify baseline. It was not rerun here. No screenshot is applicable to this runner-configuration change. This local synthetic workload validates scheduling, not CI runtime improvement on a 4-vCPU runner.
