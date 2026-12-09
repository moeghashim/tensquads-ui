---
id: 014
title: The RecordTable density picker uses SegmentedControl
milestone: v0.13-brand-followups
category: component
priority: high
files: ["packages/ui/src/react/RecordTable/**", "packages/ui/src/styles/record-table.css", "e2e/record-table.spec.ts", "llms.txt"]
---

After task 009. Codex found this on the v0.13 → main pull request (#259, P1). The Row density picker in the Columns panel is two independent `aria-pressed` toggle buttons. Both buttons are tab stops, and the arrow keys do not change the density. It is an exclusive choice, and the library already has `SegmentedControl`, which wraps UI SDK and gives radio semantics, one tab stop and arrow keys that follow the direction. AGENTS.md says to wrap UI SDK components and not hand-roll their behavior.

## Acceptance criteria
- [ ] The Row density picker in `columns-panel.tsx` uses the library's `SegmentedControl` and `SegmentedControlItem` (with the indicator if the control uses one elsewhere) with the values `comfortable` and `compact`. It keeps the accessible name "Row density" / "كثافة الصفوف" and the labels Comfortable / مريح and Compact / مضغوط. The controlled, uncontrolled and context paths of `density` keep working, and `onDensityChange` still fires once per change.
- [ ] The picker has one tab stop. The arrow keys change the density, mirrored in RTL.
- [ ] The hand-rolled `.ts-rt-density-seg` styles are removed or reduced to layout only. The picker looks like the other segmented controls, with tokens only.
- [ ] Unit tests and `e2e/record-table.spec.ts` assert the radio roles and `aria-checked` (or the state attribute SegmentedControl exposes) instead of `aria-pressed`, and cover arrow-key selection.
- [ ] `RecordTable.md` says the density picker is a SegmentedControl if it describes the picker. `llms.txt` is rebuilt if a `.md` changed.
- [ ] `pnpm run check` passes. The record-table and products e2e specs and their smoke checks pass.
