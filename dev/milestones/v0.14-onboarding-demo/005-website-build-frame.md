---
id: 005
title: WebsiteBuildFrame
milestone: v0.14-onboarding-demo
category: library
priority: high
files: ["packages/ui/src/react/WebsiteBuildFrame/**", "packages/ui/src/styles/website-build-frame.css", "packages/ui/src/styles/styles.css", "packages/ui/src/react/index.ts", "packages/ui/src/openui/**", "apps/preview/src/**", "README.md", "llms.txt", "e2e/**"]
---

Build `WebsiteBuildFrame` from PLAN.md D58. Each component follows PLAN.md §12 and AGENTS.md "Component completion": `X.tsx`, `X.openui.ts`, `X.test.tsx`, `X.md`, `X.fixture.en.txt`, `X.fixture.ar.txt`, a registry line, a component page under `/components/X`, and a line in `llms.txt` and the README table. The approved comp `apps/preview/.impeccable/mocks/onboarding-demo/` is the visual spec.

## Acceptance criteria
- [ ] A browser frame (dots, an address field, a status badge such as Building or Ready) that holds the site sections. The device (`desktop` or `mobile`) and the frame's own locale are controlled or left to the frame; the frame width follows the device.
- [ ] Props: sections (id, a tag that names the research finding, title, body or children, a "why" note, and a build state: queued, building, done). Queued sections show a skeleton; the building section shows a calm building state; done sections show content.
- [ ] Clicking a section, or Enter on it, opens its "why" note (one at a time) with the builder squadmate's portrait, as in the comp. The open section shows the selected outline.
- [ ] An optional side list of build steps with their states mirrors the sections.
- [ ] The frame content uses `dir` and `lang` of the frame locale, so an Arabic site mirrors inside an English page.
- [ ] Under `prefers-reduced-motion` sections appear without movement.
- [ ] The OpenUI definition takes the sections, device, locale and status.
- [ ] `pnpm run check` passes. Unit tests cover build states, the why note (pointer and keyboard), device and locale switching, and RTL. The smoke checks pass for `/components/WebsiteBuildFrame`.
