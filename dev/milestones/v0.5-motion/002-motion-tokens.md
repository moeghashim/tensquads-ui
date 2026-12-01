---
id: 002
title: Motion tokens in the design system
milestone: v0.5-motion
category: design
priority: high
owner: Opus
files: ["design/**", "packages/ui/src/tokens/**"]
---

Opus owns this task. Tokens come only from the design-system source (AGENTS.md). Starts after the comps are approved.

## Acceptance criteria
- [ ] A PR in `moeghashim/tensquads-design-system` adds `ease-pop`, `duration-press` and `stagger` to `agent-ui/tokens.json` with their usage notes, and rebuilds `tokens.css`. No deploy of 10squads.com/design.
- [ ] A separate PR here runs `npm run design:sync -- <full commit SHA>` and `npm run tokens`. `npm run check` passes.
