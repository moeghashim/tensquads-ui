---
id: 003
title: Component page layout
milestone: v0.5-site
category: preview
priority: high
files: ["apps/preview/**", "e2e/**", "llms.txt", "README.md"]
---

Starts after task 002. The approved comp is the spec.

## Acceptance criteria
- [ ] Three columns at 1280 px and up: catalog sidebar (groups, counts, search), content, and "On this page" with the "Ask your agent" card. Below that the sidebars collapse (catalog into a menu, the page list hidden).
- [ ] Preview stage: Preview, Code and OpenUI tabs; English and Arabic; light and dark; phone width. The stage renders the real component.
- [ ] Action row: Copy prompt, Copy code, Copy page (the Markdown twin). Icon-swap motion on copy (D36).
- [ ] Both locales and themes, keyboard use of every control, no overflow at 390 px, axe. `npm run verify` passes.
