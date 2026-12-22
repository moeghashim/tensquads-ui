---
id: 006
title: Measure, protect main and close
milestone: v0.28-ci-once
category: docs
priority: high
files: ["AGENTS.md", "PLAN.md", "dev/**", "e2e/durations.json", "e2e/test-durations.json"]
---

- [x] Refresh both duration files from a full run with the fast scan.
- [x] Compare the test IDs, screenshot names and axe scans of a full run before and after. None is missing.
- [x] Measure a full pull request, the milestone pull request and the push to `main`. Record the runs here.
- [x] A forced fault in a browser test makes `verify` fail.
- [x] Update AGENTS.md: the gate step, the evidence rule, the caches and the weekly run.
- [x] Protect `main`: `verify` and DCO are required.
- [x] Close the milestone and delete the worktrees.
