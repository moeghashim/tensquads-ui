---
id: 002
title: Spring tokens in design system and design:sync
milestone: v0.19-motion-craft
category: tokens
priority: high
files: ["design/**", "packages/ui/src/tokens/**"]
---

Add the four D65 spring curves and settle durations to `tensquads-design-system` (`agent-ui/tokens.json`, `agent-ui/tokens.css`, rebuilt `index.html`), then sync them into `tensquads-ui` with `pnpm run design:sync -- <commit>` and `pnpm run tokens`.

## Tokens
- `spring-snappy` (`k=480, d=34, m=1`) + `duration-spring-snappy` (`428ms`)
- `spring-smooth` (`k=300, d=30, m=1`) + `duration-spring-smooth` (`544ms`)
- `spring-bouncy` (`k=380, d=20, m=1`) + `duration-spring-bouncy` (`716ms`)
- `spring-gentle` (`k=180, d=24, m=1`) + `duration-spring-gentle` (`636ms`)

## Acceptance criteria
- [ ] PR merged in `tensquads-design-system` with the 8 tokens and updated `tokens.css` / `index.html`.
- [ ] `pnpm run design:sync -- <full-sha>` and `pnpm run tokens` committed on its own PR against `v0.19-motion-craft`.
- [ ] `pnpm run check` passes (`design:check` and `tokens:check` green).
