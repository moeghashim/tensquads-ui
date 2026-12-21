---
id: 005
title: WebsiteBuildFrame build reveal and follow
milestone: v0.23-build-status
category: component
priority: high
files: ["packages/ui/src/react/WebsiteBuildFrame/**", "packages/ui/src/styles/website-build-frame.css", "apps/preview/src/**", "e2e/**", "llms.txt"]
---

D70 "Work view". Today a section of `WebsiteBuildFrame` fades in as one block, and a waiting section shows little. The comp (`website-full.mp4`, `website-02s.jpg`, `website-05s.jpg`, `website-08s.jpg`, `comp/README.md` "Work view") shows what is coming, builds the section in work from the top down, and follows the work.

## Public API change (fixed by D70)

- New prop `followBuild?: boolean`, default `false`. The OpenUI definition gets the same optional argument.
- No other prop changes. Existing props, slots, labels and OpenUI arguments keep their behaviour.

## Acceptance criteria
- [ ] Queued section: a dashed outline, the tag dimmed, and placeholders (`Skeleton`) for the title, the body and the content block. The placeholders do not pulse.
- [ ] Building section: the info outline and the existing "Building" label. The placeholders pulse. The title resolves first, then the body, then the content block appears from the top down. Times and easing follow `comp/README.md` "Work view" and the "Content resolve" recipe in DESIGN.md §5.
- [ ] Done section: the normal outline and the full content, as today.
- [ ] The frame does not change its block size when a section goes from queued to building to done, for sections whose host passes `children` or `body` in every state. `WebsiteBuildFrame.md` tells hosts to pass the content early and states the default placeholder size for hosts that cannot.
- [ ] Content of a section that is not done is inert: it cannot take focus, it is hidden from assistive technology, and pointer events do not reach it.
- [ ] `followBuild`: when a section changes to `building`, the frame scrolls its nearest scroll container so that the section starts near the top. It never moves focus. It does not scroll while focus is inside a section of the frame. It does not scroll on mount for a section that is already building. With reduced motion the scroll is instant.
- [ ] Sections that are done on mount show their final state with no animation. Changing `selectedSectionId`, the device or the frame language does not replay the build animation.
- [ ] Reduced motion: no top-down reveal and no pulse; the content fades in as one block.
- [ ] The existing unit tests, the OpenUI round-trip fixtures and the specs that use the frame pass. New unit tests cover the three states, the inert rule, `followBuild` (including the focus rule and the mount rule) and reduced motion.
- [ ] `WebsiteBuildFrame.md` documents the three section states, `followBuild`, motion and reduced motion. The preview page gets a "Play" control that steps through the sections.
- [ ] `pnpm run check`, the component docs spec for the frame, the onboarding spec and the smoke routes for the pages that show the frame pass.
