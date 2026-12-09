---
id: 001
title: Sync the design-system follow-ups (sleep badge font, mascot rule)
milestone: v0.13-brand-followups
category: design-system
priority: high
files: ["design/**", "scripts/sync-design.mjs"]
---

Bring tensquads-design-system PR #15 (`8336595c6eb14eebfdc3f740d49a7e3b312bcd44`) into `design/` (PLAN.md D56, **Fonts**). That PR moves the sleep badge from Inter to IBM Plex Sans and corrects the mascot rule in the design-system README. This task is only the sync, in its own PR (AGENTS.md).

## Acceptance criteria
- [ ] `pnpm run design:sync -- 8336595c6eb14eebfdc3f740d49a7e3b312bcd44` syncs `design/`, and `pnpm run design:check` passes. `design/` is not edited by hand. The default commit in `scripts/sync-design.mjs` is the new SHA.
- [ ] The only changes in `design/` are `ATTRIBUTION.md` (the corrected mascot rule and build text), `MANIFEST.json`, the 13 `mascots/states/*-dropped.svg` files, the 13 `mascots/avatars/*-dropped.svg` files and `pages/squadmates-sidebar/sidebar.html`. In the SVG and HTML files, the only changed lines are the sleep badge `font-family`. The PR lists every changed file.
- [ ] `pnpm run check` passes.
