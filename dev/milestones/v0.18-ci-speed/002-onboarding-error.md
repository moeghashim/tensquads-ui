---
id: 002
title: Fix the onboarding preview error found in the phase 1 full run
milestone: v0.18-ci-speed
category: fix
priority: high
files: ["apps/preview/src/**", "templates/onboarding/**", "e2e/templates.spec.ts"]
---

A full local `pnpm run e2e` at `1680ff00` on a loaded machine failed one test: `e2e/templates.spec.ts` "native, Fit and 390px keep interview answers, selected gaps and the running receipt". After the test selected `OnboardingDemo.tsx`, the page showed the router error boundary ("Something went wrong!"). CI passed the same test. See `evidence/baseline.md`. A green, repeatable full run is the baseline for this milestone.

## Acceptance criteria
- [ ] The cause is found from the real page error (console, page errors, router error details), and written in the PR.
- [ ] The cause is fixed in the product code. The test keeps its assertions. No retry, raised timeout, fixed sleep or weaker wait (D49).
- [ ] Proof under load: the test passes 30 times in a row with `--repeat-each=30 --workers=5` while a second Playwright run uses the machine, and the full local `pnpm run e2e` passes.
- [ ] `pnpm run check` passes.
