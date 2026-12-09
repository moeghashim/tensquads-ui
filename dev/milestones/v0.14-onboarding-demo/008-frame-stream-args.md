---
id: 008
title: WebsiteBuildFrame applies device and locale that arrive late in an OpenUI stream
milestone: v0.14-onboarding-demo
category: component
priority: high
files: ["packages/ui/src/react/WebsiteBuildFrame/**", "llms.txt"]
---

After task 005. Codex found this on the v0.14 → main pull request (#261, P2). The OpenUI adapter passes the streamed `device` and `locale` arguments as `defaultDevice` and `defaultFrameLocale`. `WebsiteBuildFrame` reads them once in its `useState` initializers. When a stream sends `address` and `sections` first and the trailing `device` and `locale` later, the frame stays desktop and English. The `CompetitorMap` adapter already handles a late streamed initial value: it keys the element on that value, so a new value remounts the component with the new default.

## Acceptance criteria
- [ ] In `WebsiteBuildFrame.openui.ts`, a `device` or `locale` argument that arrives later in the stream takes effect: the completed stream `WebsiteBuildFrame(..., "mobile", "ar")` shows the mobile frame with right-to-left framed content.
- [ ] After the stream sets them, the reader can still switch device and frame locale. A later stream chunk that does not change `device` or `locale` does not reset the reader's choice.
- [ ] The adapter reads the page locale from `OpenUILocaleContext` for the control labels, as `CompetitorMap` does, if it does not already. The streamed `locale` argument sets only the framed site's language.
- [ ] A unit test streams the arguments in two chunks (sections first, then `"mobile", "ar"`) and asserts `data-device="mobile"` and `data-frame-locale="ar"`. A second test checks that a reader's switch survives a chunk that does not change `device` or `locale`.
- [ ] `pnpm run check` passes. The OpenUI round-trip fixtures for WebsiteBuildFrame still pass.
