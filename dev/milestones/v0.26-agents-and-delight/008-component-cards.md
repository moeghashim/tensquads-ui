---
id: 008
title: Component and template cards that respond
milestone: v0.26-agents-and-delight
category: site
priority: medium
files: ["apps/preview/src/routes/{components.index,templates.index}.tsx", "apps/preview/src/components/catalog-*.tsx", "apps/preview/src/styles/{components-index,templates}.css", "e2e/**"]
---

The second half of B9. It comes from task 005 so that two builders can work at the same time. The home page is task 005; do not change it here.

- [ ] Each card on `/components` and `/templates` shows its component or screen at a good size. No preview is cut in the middle of a word, a control or a face. No preview is a small thing in a large empty box.
- [ ] A card answers hover and keyboard focus with one small live response of its own preview: a squadmate acts, a chart shows its value, a switch moves, a progress bar fills. It uses what the component already does. It plays once and returns to rest. A component with nothing to show gets the standard card feedback of DESIGN.md §5 only.
- [ ] One card moves at a time. Nothing moves at rest. With touch, nothing plays by itself.
- [ ] The cards stay links. A preview takes no focus and no click, and assistive technology hears the name and the description, not the preview.
- [ ] Reduced motion: no response except the standard feedback.
- [ ] The page is not slower: the time to first content and the longest task at 4x CPU slowdown are the same as before or better. Layout shift is under 0.1. Previews outside the view cost nothing.
- [ ] Both languages, both themes, 390 and 1440 px, no horizontal overflow. axe passes.
- [ ] No new prop, export, token or dependency.
