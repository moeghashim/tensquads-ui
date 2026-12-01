---
id: 006
title: Home and components index polish
milestone: v0.5-site
category: preview
priority: medium
files: ["apps/preview/**", "e2e/**", "llms.txt", "README.md"]
---

Opus review findings on #132 (home) and #134 (components index), 2026-12-01. Fixes within the approved comps; no new design.

## Acceptance criteria
- [ ] Home wall, "Order mix" (Distribution): numbers use Arabic-Indic digits on the Arabic page.
- [ ] Home wall ApprovalCard sample: amounts in SAR (not USD) in both locales, so Arabic does not show "$US".
- [ ] Home "Browse by what you're building": the Chat and OwnerMessageView previews show a real conversation turn and a real owner update, not a single line.
- [ ] Components index: every preview card renders at the same scale in both locales and themes (the English light run showed specimens shrunk to about half size); the scale must not depend on when fonts or layout settle.
- [ ] Components index: the Dialog card shows a visible preview (e.g. the open dialog in place), and the Tooltip card shows a trigger with its tooltip visible.
- [ ] No leftover made-up names in previews (e.g. "Northstar" in the Input and Field samples); use neutral copy or names already used on the site.
- [ ] Both locales and themes, no overflow at 390 px, axe. `npm run verify` passes.
