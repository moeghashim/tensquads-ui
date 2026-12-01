---
id: 005
title: RollingNumber, CurrencyInput, PhoneInput and StatusIcon
milestone: v0.6-ai-chat
category: component
priority: medium
files: ["packages/ui/src/react/**", "packages/ui/src/styles/**", "packages/ui/src/openui/**", "packages/ui/src/index.ts", "apps/preview/**", "e2e/**", "llms.txt"]
---

Starts after the comps are approved. One task at a time (D25).

## Acceptance criteria
- [ ] RollingNumber, CurrencyInput, PhoneInput and StatusIcon, built to the approved comp. Catalog group `forms`.
- [ ] CurrencyInput defaults to SAR and formats with the locale (Arabic-Indic digits in Arabic). PhoneInput defaults to +966 and keeps the number left to right inside RTL text. RollingNumber makes the D36 rolling-digits part public.
- [ ] Each new component meets PLAN.md §12: `X.tsx`, `X.openui.ts` (or a reason in `X.md`), `X.test.tsx`, `X.md`, English and Arabic fixtures, a registry line, an entry in `apps/preview/src/catalog-groups.ts` so it shows in the `/components` catalog, a preview page in both directions and themes, the D36 motion recipes with reduced motion, e2e for keyboard, RTL, overflow at 390 px and axe, and `llms.txt`. Where a component takes a UI Stacks idea, its `X.md` ends with a Credits line naming UI Stacks (MIT).
