---
id: 005
title: The local gate runs the browser tests of the change
milestone: v0.28-ci-once
category: ci
priority: high
files: ["scripts/gate-e2e.mjs", "scripts/gate-e2e.test.ts", "README.md"]
---

- [ ] `none` and `selected` plans run as today.
- [ ] For a `full` plan the gate does not run the full suite. It asks the selector about each changed file alone, keeps the files whose own plan is `selected`, and runs the plan for those files together. When that plan is `full` because it is too long, it runs the changed spec files and the smoke tests of the changed components and templates.
- [ ] It always adds a small fixed set for a `full` plan: the smoke tests of the home page, one component page and one template. The build and the shell are then proven to work before a push.
- [ ] The predicted time of the browser tests for a `full` plan is at most 2 minutes on the Mac. When the plan is longer, it drops smoke routes first and never a changed spec file. The log names what CI still has to run.
- [ ] No base, or no plan: the fixed set runs, and the log says so.
- [ ] The log says clearly that the full suite runs in CI.
- [ ] `.no-mistakes.yaml` does not change. `pnpm run verify` still runs the full suite for a person who wants it.
- [ ] Replay the rule on the changed files of pull requests 351 to 364 (`gh pr view <n> --json files`) and report, for each, the plan and its predicted time.
- [ ] README describes the new gate step.
