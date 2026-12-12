---
id: 005
title: Skip the duplicate checks in the gate's lint step when nothing changed
milestone: v0.18-ci-speed
category: ci
priority: medium
files: [".no-mistakes.yaml", "scripts/**", "package.json"]
---

D64 "Gate lint". Today the gate's test step runs `check:all` and its lint step runs `pnpm run check` again on the same tree (about 37 s; only `check:next` is new).

## Acceptance criteria
- [ ] After `check:all` passes, the test command writes a receipt outside the checkout (for example under the OS temp folder). The key covers the exact working tree (tracked and untracked files, for example from `git add -A` into a temporary index and `git write-tree`), `pnpm-lock.yaml`, the Node and pnpm versions and the command.
- [ ] The lint command runs only `check:next` when a valid receipt for the same key exists, and the full `pnpm run check` otherwise (no receipt, a different tree after a review or document fix, a different tool version, or any doubt). A receipt is never read from the branch itself.
- [ ] Tests cover: same tree (fast path), changed tracked file, new untracked file, changed lockfile, missing receipt.
- [ ] Report the lint step time before and after on a fresh checkout. The test step does not get slower by more than 1 s.
- [ ] `pnpm run check` passes.
