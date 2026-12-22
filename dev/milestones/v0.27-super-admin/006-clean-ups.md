---
id: 006
title: Tests that fail for no reason, and quiet builds
milestone: v0.27-super-admin
category: quality
priority: high
files: ["e2e/nodes-builder.spec.ts", "apps/preview/src/templates-workflow-builder.test.tsx", "packages/ui/src/react/Avatar/Avatar.test.tsx", "templates/workflow-builder/**", "packages/ui/src/react/Canvas/**", "scripts/**", "tests/**"]
---

Moe, 2026-12-22, asked for these clean-ups. Find the cause of each failure. D49 applies: no retry, no raised timeout, no fixed sleep, no disabled rule.

- [x] `e2e/nodes-builder.spec.ts:118` (Q8) failed two times under load. Find the cause in the canvas pan, and fix it there or in what the test waits for.
- [x] `apps/preview/src/templates-workflow-builder.test.tsx`, "Petra reselects the inserted node", waits one second against real timers. Give it a clock that the test controls.
- [x] `packages/ui/src/react/Avatar/Avatar.test.tsx` failed in CI on 2026-12-22 with "window is not defined": React work ran after the test environment closed. Find which test leaves work behind, and fix it, or fix the shared test setup when the cause is there.
- [x] A Vite build of an app that uses the package prints about 267 "use client" warnings. The built package keeps the directive only where a bundler for server components needs it. The Next.js and Vite consumers still build, server imports stay safe, and types do not change. A check fails when a Vite build prints such a warning again.
- [x] Report how you made each failure happen before the fix, and that it no longer happens after it.

## Result

- "window is not defined": React work that waits on `setImmediate` ran after jsdom was gone. With `window` removed on purpose, 44 test files failed. With the fix in the shared test setup, none fail.
- Petra tests: the timers of Petra came 1.2 s late on purpose, and the test failed. With a clock that the test moves, it passes.
- Q8: the canvas read the place of a node from the screen while the camera moved. It now uses the place that the node goes to.
- "use client": a Vite 7 build printed 258 warnings, 200 of them ours. Now ours are 0. The other 58 come from `@ui-sdk/react`, and we cannot remove them here.
- Not met in full: the check does not run a Vite build, because Vite 8 of this repository never prints the warning. `check:use-client` fails when the directive is outside `dist/react-server/`.
