---
id: 005
title: Chat demo page
milestone: v0.8-site-polish
category: site
priority: high
files: ["apps/preview/**", "e2e/**", "llms.txt"]
---

Build the approved comp `apps/preview/.impeccable/mocks/chat-page/` (D45).

## Acceptance criteria
- [ ] A full-width hero with the language, theme and Replay controls and the "Scripted demo · no live model" note.
- [ ] The chat sits in a fixed-height window. The composer is pinned and the thread scrolls. At 1440×900 the reply, the plan and the approval actions are visible together.
- [ ] Numbered pins on the chat match a sticky "In this screen" guide. Hover or focus on either highlights the other. Each guide item links to its component page.
- [ ] At 390 px the guide becomes a chip row and the pins stay.
- [ ] Both locales and both themes; RTL mirrors; keyboard and focus behaviour as the comp shows; no overflow at 390 px; axe passes; tokens and logical properties only; D36 motion with reduced motion. `npm run verify` passes.
