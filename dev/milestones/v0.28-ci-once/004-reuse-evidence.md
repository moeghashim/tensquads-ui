---
id: 004
title: Reuse a full result for the same tree
milestone: v0.28-ci-once
category: ci
priority: high
files: [".github/workflows/ci.yml", "scripts/ci-evidence.mjs", "scripts/ci-evidence.test.ts", "scripts/ci-workflow.test.ts", "README.md"]
---

A run proves a Git tree, not a commit. When all checks of a full plan have passed on a tree, a second run on the same tree tells us nothing new.

**Write.** The `verify` job of a run with a full plan writes an artifact named `ci-evidence-<tree SHA>` after all its own checks have passed. It holds the tree, the commit, the run ID and which of `git-install` and `check:next` really ran. Keep it for 90 days. A `selected` or `none` plan, and a run that reused evidence, write nothing.

**Read.** Each job looks for evidence before its setup. It computes the tree from its own checkout (`git rev-parse HEAD^{tree}`). Evidence is valid only when all of this is true:

- the artifact name and its content name this tree;
- the GitHub API says that the run is from `ci.yml` of this repository, that its head repository is this repository (never a fork), that it completed with `success`, and that the tree of its head commit is this tree.

- [ ] With valid evidence, `check`, `unit` and `e2e` end at once. `git-install` and `check:next` end at once only when the evidence says that they ran; otherwise they run.
- [ ] A push to `main` without evidence for its own tree looks at its first parents, at most ten. From the nearest one with valid evidence it asks `scripts/e2e-select.mjs` for the plan. Only the answer `none` is used: then no browser test runs. `selected` and `full` give the full suite. All other checks run.
- [ ] `verify` stays the one required check. It checks the evidence itself. It passes only when the needed jobs passed, and either the evidence is valid or the result of the plan is complete, as today. A run where some jobs saw the evidence and others did not must not pass with a missing test.
- [ ] No answer, an error, or a wrong answer from GitHub means that there is no evidence. Everything runs. An API call has a time limit.
- [ ] A run each week on `main` and each manual run (`workflow_dispatch`) ignore evidence and run everything. A push does not cancel the weekly run.
- [ ] The jobs that end at once on `main` no longer fill the caches that pull requests read. On a push to `main` one job makes sure that the caches for the packages, Chromium and the `.deb` files exist. It does not delay `verify` and does not count for it. A run still has at most 20 jobs.
- [ ] Permissions stay minimal: `contents: read` and `actions: read`. Values from GitHub go to scripts through the environment, never into the text of a script.
- [ ] Unit tests cover each rule above with a fake API: a fork, another workflow, a failed run, another tree, a missing artifact, a timeout, evidence with `git-install` skipped, and the parent rule.
