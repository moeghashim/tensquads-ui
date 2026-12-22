---
id: 012
title: The settle helper knows about parts of a page that are not rendered
milestone: v0.26-agents-and-delight
category: tests
priority: high
files: ["e2e/helpers/preview.ts", "e2e/preview-settle.spec.ts", "e2e/find-by-task.spec.ts", "e2e/home-stage.spec.ts"]
---

The home page skips previews that are out of view (`content-visibility: auto`, task 005). The browser holds the animations in a skipped part: they stay `running` and never finish. `waitForAnimationsToSettle` waits for all finite animations of the document, so it can wait without end. CI showed this one time on PR #352. That PR limited the wait in single tests.

- [ ] `waitForAnimationsToSettle` does not wait for an animation whose target is in skipped content. It still waits for each finite animation in rendered content. An element that becomes skipped during the wait does not block it.
- [ ] `e2e/preview-settle.spec.ts` proves both: a page with a skipped, held animation settles, and a page with a rendered finite animation still waits. The first test fails with the old helper.
- [ ] `find-by-task.spec.ts` uses the shared helper again. Local waits in `home-stage.spec.ts` that exist only for this reason use it too.
- [ ] No retry, longer timeout, fixed sleep or disabled axe rule (D49). No change to product code.
