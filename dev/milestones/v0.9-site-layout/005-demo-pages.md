---
id: 005
title: Dashboards, Chat and Home on the full-width shell
milestone: v0.9-site-layout
category: site
priority: high
files: ["apps/preview/**", "e2e/**", "llms.txt", "README.md"]
---

Move the demo pages and the home page to the full-width shell (task 002). The comp `site-layout/dashboard-home-*` is the spec for the dashboards. Chat and Home follow the same D50 rules.

## Acceptance criteria
- [ ] Dashboards (home and admin):
  - no site sidebar;
  - a compact intro row (title, one-line lede, actions);
  - the demo frame fills the width inside the 24 px gutters, about 1392 px at 1440 px.
- [ ] Chat keeps its D45 layout (the full-width hero, the chat window that fits one 1440 × 900 screen with the composer pinned, and the numbered pins), now inside the full-width gutters.
- [ ] Home uses the same gutters. Its sections span the full width, and text keeps a readable measure.
- [ ] Both locales and both themes; RTL mirrors; keyboard use of every control; no overflow at 390 px; axe passes; tokens and logical properties only; D36 motion with reduced motion. `pnpm run verify` passes.
