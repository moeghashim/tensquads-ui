---
id: 006
title: Nodes builder under the shared site header
milestone: v0.9-site-layout
category: site
priority: high
files: ["apps/preview/**", "e2e/**", "llms.txt", "README.md"]
---

Starts after Moe approves the Nodes comp from task 001. Replace the D44 app-mode header with the shared site header and a builder toolbar row (D50).

## Acceptance criteria
- [ ] Builder pages show the shared site header. A toolbar row under it holds the breadcrumb (Nodes / workflow), the Running or Paused badge, Pause, Guide and Tidy layout.
- [ ] The palette, canvas and inspector align with the header's gutters. The canvas fills the rest of the viewport.
- [ ] On builder pages, ⌘K and the header Search open the builder palette, which lists the site pages and Add a step. Add a step keeps the key A, ignored while typing.
- [ ] At 390 px the builder actions collapse into a menu.
- [ ] Both locales and both themes; RTL mirrors; keyboard and focus behaviour; no overflow at 390 px; axe passes; tokens and logical properties only; D36 motion with reduced motion. `pnpm run verify` passes.
