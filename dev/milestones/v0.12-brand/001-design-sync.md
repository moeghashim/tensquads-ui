---
id: 001
title: Sync the brand v2 logo and portraits from the design system
milestone: v0.12-brand
category: design-system
priority: high
files: ["design/**", "scripts/sync-design.mjs", "scripts/design-check.mjs", "scripts/fixtures/**"]
---

Bring the design-system half of PLAN.md D55 into `design/`. The change is merged in tensquads-design-system first (the brand v2 PR). Use its merge commit. This task is only the sync, in its own PR (AGENTS.md); the site changes are task 002.

## Acceptance criteria
- [ ] `scripts/sync-design.mjs` also syncs the new public logo files (`app-icon.svg`, `app-icon-512.png`, `favicon-16.png`, `logo-mono.svg`, `logo-mono-reversed.svg`, `wordmark-mono.svg`, `wordmark-mono-reversed.svg`) and the portrait web copies (`mascots/portraits/web/*.webp`). It does not sync the PNG masters (`mascots/portraits/*.png`), the previews or `mascots/png`, `jpeg`, `cards`. Its default commit is the new SHA.
- [ ] `pnpm run design:sync -- <full SHA>` syncs `design/` at that commit, and `pnpm run design:check` passes. `design/` is not edited by hand.
- [ ] `design/mascots/svg/`, `design/mascots/states/` and `design/mascots/avatars/` are byte-identical to the last sync. `design/tokens.json` and `design/agent-ui/` do not change.
- [ ] The PR lists every changed and added file in `design/` with its size.
- [ ] `pnpm run check` passes. The site still builds; any route that breaks because a logo file changed shape is fixed in task 002, not here, unless the build fails.
