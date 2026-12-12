---
id: 006
title: Try a native runner with cached browsers for e2e jobs
milestone: v0.18-ci-speed
category: ci
priority: medium
files: [".github/workflows/ci.yml", "scripts/**"]
---

D64 "Runner setup". Runs after 004. The Playwright container costs 27–40 s per e2e job (`evidence/baseline.md`).

## Acceptance criteria
- [ ] The e2e jobs run on `ubuntu-24.04` with the exact pinned Playwright Chromium, its system libraries and the fonts the container has. The browser cache key covers the OS image, architecture, lockfile, Playwright version and browser revision. A cache miss installs the browsers; the job still passes.
- [ ] Side-by-side proof on the same commit (container against native): the same tests pass, the same screenshot names exist, axe finds the same results, and Arabic text and fonts render the same in the screenshots.
- [ ] Adopt the native runner only if it saves time per e2e job on both a cache hit and the median run. Otherwise keep the container and report the numbers.
- [ ] The unit test that keeps the Playwright version equal still guards the pin.
- [ ] `pnpm run check` passes.
