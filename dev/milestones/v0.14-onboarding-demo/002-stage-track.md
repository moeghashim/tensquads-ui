---
id: 002
title: StageTrack
milestone: v0.14-onboarding-demo
category: library
priority: high
files: ["packages/ui/src/react/StageTrack/**", "packages/ui/src/styles/stage-track.css", "packages/ui/src/styles/styles.css", "packages/ui/src/react/index.ts", "packages/ui/src/openui/**", "apps/preview/src/**", "README.md", "llms.txt", "e2e/**"]
---

Build `StageTrack` from PLAN.md D58. The name is `StageTrack` because `ProgressTrack` is already exported: it is the track part of `Progress` (UI SDK). Do not change `Progress`. Each component follows PLAN.md §12 and AGENTS.md "Component completion": `X.tsx`, `X.openui.ts`, `X.test.tsx`, `X.md`, `X.fixture.en.txt`, `X.fixture.ar.txt`, a registry line, a component page under `/components/X`, and a line in `llms.txt` and the README table. The approved comp `apps/preview/.impeccable/mocks/onboarding-demo/` is the visual spec.

## Acceptance criteria
- [ ] Props: an ordered list of stages (id, label, optional owner squadmate), the active stage id (controlled), a title, and an optional owner tag. Stages before the active one are done, the active one is current, later ones are upcoming.
- [ ] An optional owner tag uses our `Badge` with `tone="info"` (no new Badge tone).
- [ ] Each stage shows its owner's Squadmate (v2 portrait, D56) above a track segment and the label under it. Done segments fill. The active owner shows its state badge and moves (D36 motion tokens). Under `prefers-reduced-motion` it fades only.
- [ ] It is a list with `aria-current="step"` on the active stage; each stage has an accessible name with its state ("Market, current"; Arabic gender-neutral, D18).
- [ ] RTL mirrors the order. At 390 px the track fits without page overflow (labels may wrap or the owner portraits shrink as in the comp).
- [ ] The OpenUI definition takes the stages and the active stage.
- [ ] `pnpm run check` passes. Unit tests cover the stage states, the accessible names, RTL and reduced motion. The smoke checks pass for `/components/StageTrack`.
