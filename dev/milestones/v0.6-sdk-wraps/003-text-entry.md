---
id: 003
title: Textarea, NumberInput, PasswordInput, OtpInput, TimeInput, TokenInput and FileInput
milestone: v0.6-sdk-wraps
category: component
priority: high
files: ["packages/ui/src/react/**", "packages/ui/src/styles/**", "packages/ui/src/openui/**", "packages/ui/src/index.ts", "apps/preview/**", "e2e/**", "llms.txt"]
---

Moe approved the comps on 2026-12-01 (`apps/preview/.impeccable/mocks/sdk-wraps/`). Decisions: Rating stars are neutral (no yellow); Tabs has the underline style only (SegmentedControl covers the pill look); Drawer opens from the inline end by default, becomes a bottom sheet on phones, and takes an optional `side` (`inline-end`, `inline-start`, `bottom`); AlertBanner has tones info, success, warning and danger with a title, description, optional action and optional dismiss; Meter colours follow `low`, `high` and `optimum` with an optional `tone` override; a destructive AlertDialog opens with focus on the safe action. Starts after the comps are approved. One task at a time (D25). Wrap UI SDK from its public per-component entries where it ships the behavior; build the rest on `@ui-sdk/core`.

## Acceptance criteria
- [ ] Textarea, NumberInput, PasswordInput, OtpInput, TimeInput, TokenInput and FileInput, styled from tokens to the approved comp. The catalog group is `forms` unless the comp says otherwise.
- [ ] Each new component meets PLAN.md §12: `X.tsx`, `X.openui.ts` (or a reason in `X.md`), `X.test.tsx`, `X.md`, English and Arabic fixtures, a registry line, an entry in `apps/preview/src/catalog-groups.ts` so it shows in the `/components` catalog, a preview page in both directions and themes, the D36 motion recipes with reduced motion, e2e for keyboard, RTL, overflow at 390 px and axe, and `llms.txt`. Where a component takes a UI Stacks idea, its `X.md` ends with a Credits line naming UI Stacks (MIT).
