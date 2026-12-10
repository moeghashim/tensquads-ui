---
id: 007
title: InsightCard, and Bars with a highlighted row and a target marker
milestone: v0.15-agent-followable
category: library
priority: high
files: ["packages/ui/src/react/InsightCard/**", "packages/ui/src/react/Bars/**", "packages/ui/src/styles/**", "packages/ui/src/react/index.ts", "packages/ui/src/openui/**", "apps/preview/src/**", "README.md", "llms.txt", "e2e/**"]
---

After task 002. PLAN.md D61, "Promoted parts". The onboarding Research stage builds three more parts by hand in `templates/onboarding/ResearchStage.tsx`:
- the gap cards with "Use this" (about lines 628 to 665);
- the praise and complaint theme bars (about lines 580 to 621);
- the comparable-prices list (about lines 511 to 551): a black bar for the owner, purple bars for competitors, a green target line and a three-item legend.

The template README and the site call that list a `BarChart`, but it is not one. Follow PLAN.md §12 and AGENTS.md "Component completion". The approved comp `apps/preview/.impeccable/mocks/onboarding-demo/` is the visual spec. Task 008 moves the template onto these.

## Acceptance criteria

### InsightCard
- [ ] Props: `title`, `finding` (the evidence sentence), optional `metric` (value and label), optional `squadmate` (who found it), and an optional action: `actionLabel`, `appliedLabel`, `applied` (controlled) or `defaultApplied`, and `onAppliedChange`.
- [ ] The action is a toggle button with `aria-pressed`. Its visible label and its accessible name stay the same when it is pressed, so the name always contains the visible text (WCAG 2.5.3). A status badge (`appliedLabel`, default "Used" / "مُعتمد") in the card foot shows the applied state. The change is not announced twice. (Opus review, 2026-12-09: a visible label that changes on press, with a fixed name, breaks WCAG 2.5.3.)
- [ ] Facts are neutral text. Green is only for the direction of a change (DESIGN.md, StatTile.md).
- [ ] The OpenUI definition takes all props except callbacks. A streamed "Use this" sends an action turn, like `ApprovalCard`.

### Bars
- [ ] `BarsRow` gains an optional `highlight: true`. A highlighted row uses the owner treatment from the comp, in tokens, with a text label ("You"/"أنت" from the page locale or from a `highlightLabel` prop), not colour alone.
- [ ] `Bars` gains an optional `target` (value and label). It draws a marker line across the tracks, with its label in the legend.
- [ ] A legend shows only when `highlight` or `target` is used. Existing `Bars` output does not change without the new props, and the existing tests still pass.
- [ ] `ranked` sorting keeps a highlighted row in its sorted place.
- [ ] `Bars.md` documents both props with an example. The OpenUI definition accepts them.

### General
- [ ] Right to left and 390 px: no overflow; the target marker mirrors.
- [ ] `pnpm run check` passes. Unit tests cover the toggle, the names, highlight, target and RTL. The smoke checks pass for `/components/InsightCard` and `/components/Bars`.
