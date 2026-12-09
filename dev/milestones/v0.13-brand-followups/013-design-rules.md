---
id: 013
title: DESIGN.md keeps the Calm RecordTable rules
milestone: v0.13-brand-followups
category: docs
priority: high
files: ["DESIGN.md", ".no-mistakes.yaml"]
---

After task 010. DESIGN.md is the first file agents read for layouts and visual rules. The gate's document step removed the Calm RecordTable rules from DESIGN.md twice (tasks 009 and 010) and left only a link to the component reference. Agents that read only DESIGN.md then miss the rules. Put the rules back and stop the document step from removing them again.

## Acceptance criteria
- [ ] DESIGN.md has the "`RecordTable` rules (`PLAN.md` D54, Calm look)" list again, below the paragraph that links to the component reference. Use the text from commit 10e5cf74 (the first commit of PR #256, task 010), and correct any rule that no longer matches the code.
- [ ] The `document.instructions` in `.no-mistakes.yaml` say: keep the layout and visual rules in DESIGN.md even when a component doc repeats them; do not replace DESIGN.md rules with a link; add to them or correct them instead.
- [ ] `pnpm run check` passes.
