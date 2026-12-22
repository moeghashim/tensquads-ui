---
id: 002
title: One fast axe scan for every browser test
milestone: v0.28-ci-once
category: tests
priority: high
files: ["e2e/helpers/**", "e2e/*.spec.ts", "scripts/*.test.ts"]
---

- [x] `e2e/helpers/axe.ts` exports one function that makes the `AxeBuilder` for a page, with `setLegacyMode()` and `resultTypes: ["violations"]`. Every spec and helper uses it. `include`, `exclude` and `withRules` in the specs stay as they are. Note that `options()` replaces the options and `withRules()` adds to them; keep both working.
- [x] A scan that could not read a same-origin frame must fail, not pass. In this mode the package ignores an injection error in a frame. Axe then reports `frame-tested` under `incomplete`. Frames that a spec excludes do not count.
- [x] A test fails when a file under `e2e/` other than the helper imports `@axe-core/playwright`.
- [x] A browser test puts faults into a page and into a same-origin frame (for example the frame of a template page), and proves that the helper reports them: an image without `alt`, a button without a name, text without contrast, a wrong ARIA value. It also proves that the helper and the default mode report the same rules and nodes on that page. It uses a page with no live demo.
- [x] No rule, page, state, width or screenshot is removed. The same test IDs run before and after, plus the new ones.
- [x] Report the time of the smoke specs with `--workers=2` before and after, on a quiet machine.
