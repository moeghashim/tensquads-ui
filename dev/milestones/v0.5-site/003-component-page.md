---
id: 003
title: Component page layout
milestone: v0.5-site
category: preview
priority: high
files: ["apps/preview/**", "e2e/**", "llms.txt", "README.md"]
---

Moe approved the comps on 2026-12-01 (`apps/preview/.impeccable/mocks/site/`). Decisions: the hero version comes from the package version, not typed; the components index has no left sidebar (tabs and grid only); the home component wall keeps its framed container (no fade); the footer adds a Credits link. Starts after task 002. The approved comp is the spec.

## Acceptance criteria
- [ ] Three columns at 1280 px and up: catalog sidebar (groups, counts, search), content, and "On this page" with the "Ask your agent" card. Below that the sidebars collapse (catalog into a menu, the page list hidden).
- [ ] Preview stage: Preview, Code and OpenUI tabs; English and Arabic; light and dark; phone width. The stage renders the real component.
- [ ] Action row: Copy prompt, Copy code, Copy page (the Markdown twin). Icon-swap motion on copy (D36).
- [ ] Both locales and themes, keyboard use of every control, no overflow at 390 px, axe. `npm run verify` passes.
