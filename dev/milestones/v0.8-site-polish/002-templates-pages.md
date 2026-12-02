---
id: 002
title: Templates index and template page
milestone: v0.8-site-polish
category: site
priority: high
files: ["apps/preview/**", "e2e/**", "llms.txt"]
---

Build the approved comps `apps/preview/.impeccable/mocks/site/templates-index*` and `templates-page*` (D45).

## Acceptance criteria
- [ ] The Templates index shows a featured Team board card, then a 3×2 grid of equal-height cards. Each card leads with a static, token-only miniature of its template, then the title, group, a two-line description and the main components. Titles never change column widths.
- [ ] Group tabs (All, Workspace, Data, Conversation) filter the cards and keep the choice in the URL, like the components index.
- [ ] A template page follows the component page layout (D40): breadcrumb, title, description, copy actions, live preview with Preview, Code and Components used, an "On this page" list.
- [ ] Both locales and both themes; RTL mirrors; keyboard and focus behaviour as the comp shows; no overflow at 390 px; axe passes; tokens and logical properties only; D36 motion with reduced motion. `npm run verify` passes.
