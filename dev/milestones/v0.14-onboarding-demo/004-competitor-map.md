---
id: 004
title: CompetitorMap
milestone: v0.14-onboarding-demo
category: library
priority: high
files: ["packages/ui/src/react/CompetitorMap/**", "packages/ui/src/styles/competitor-map.css", "packages/ui/src/styles/styles.css", "packages/ui/src/react/index.ts", "packages/ui/src/openui/**", "apps/preview/src/**", "README.md", "llms.txt", "e2e/**"]
---

Build `CompetitorMap` from PLAN.md D58. Each component follows PLAN.md §12 and AGENTS.md "Component completion": `X.tsx`, `X.openui.ts`, `X.test.tsx`, `X.md`, `X.fixture.en.txt`, `X.fixture.ar.txt`, a registry line, a component page under `/components/X`, and a line in `llms.txt` and the README table. The approved comp `apps/preview/.impeccable/mocks/onboarding-demo/` is the visual spec.

## Acceptance criteria
- [ ] It draws a stylised area as our own SVG (blocks and streets from tokens; no map tiles, no real map data), an area label ("Olaya District · 2 km"), a dashed radius, the owner's spot and numbered pins.
- [ ] Props: places (id, number, name, position on the stylised grid, and optional details), the owner's spot (position and label), the radius, and the selected place id (controlled, with `onSelectedChange`, or left to the map).
- [ ] Each pin is a button with an accessible name ("1, Griddle & Co."). Arrow keys move between pins in number order; Enter or Space selects. The selected pin shows the selected style. A host can pair the map with a list or table and keep both in sync through the selected id (the component page shows this).
- [ ] An optional details slot shows the selected place's card under the map, as in the comp.
- [ ] RTL mirrors the map labels and the details layout. At 390 px the map scales down and the page does not overflow.
- [ ] The OpenUI definition takes the places, the spot, the radius and the selected id.
- [ ] `pnpm run check` passes. Unit tests cover selection (controlled and uncontrolled), keyboard movement, accessible names and RTL. The smoke checks pass for `/components/CompetitorMap`.
