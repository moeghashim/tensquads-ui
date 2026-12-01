---
id: 005
title: Home page
milestone: v0.5-site
category: preview
priority: medium
files: ["apps/preview/**", "e2e/**", "llms.txt", "README.md"]
---

Moe approved the comps on 2026-12-01 (`apps/preview/.impeccable/mocks/site/`). Decisions: the hero version comes from the package version, not typed; the components index has no left sidebar (tabs and grid only); the home component wall keeps its framed container (no fade); the footer adds a Credits link. Starts after the comps are approved. Can run alongside tasks 002 and 004.

## Acceptance criteria
- [ ] Centered hero with the install command and its copy button.
- [ ] A wall of real, working components with squadmates; a stats strip (components, locales, themes, OpenUI-streamable count, computed, not typed); "Browse by what you're building" with group tabs and live previews; the Stream-to-screen demo kept.
- [ ] Both locales and themes, reduced motion respected, no overflow at 390 px, axe. `npm run verify` passes.
