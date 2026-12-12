---
id: 008
title: Fix two flaky tests found in v0.18 CI
milestone: v0.18-ci-speed
category: ci
priority: high
files: ["scripts/**", "templates/workflow-builder/**", "e2e/nodes-builder.spec.ts"]
---

Opus added this task during the milestone. The CI runs of tasks 003 and 005 found two flaky tests. PR #311.

## Acceptance criteria
- [x] Unit flake. Run 49013118025 (unit 2/3): `scripts/e2e-test-scheduler.test.ts` timed out at 5,000 ms because it started real Playwright processes. The test now uses in-memory suite and report objects. It still proves the project override, explicit tags, grep titles and the private API fallback. Live discovery stays covered in CI, because every full e2e job lists its tests and checks its IDs. No timeout was raised. The file passed 20 runs in a row on a busy machine.
- [x] Guide flake. Run 49014065413 (e2e 4/4) failed at `e2e/nodes-builder.spec.ts:799`: after Escape, "Hide guide" stayed visible. Cause: the `dismissGuide` Escape handler in `templates/workflow-builder/WorkflowBuilder.tsx` returned early while the closing "Workflow actions" menu still matched `:popover-open`. A person who pressed Escape right after choosing Guide could hit it. The selector now skips a closing popover (`[data-closed][inert]`). Before the fix 1 of 40 repeats failed; after it 40 of 40 passed (`--repeat-each=40 --workers=5`).
- [x] `pnpm run check` passes.

## Out of scope
Anything else. Report new problems instead of fixing them.
