---
id: 003
title: Guided examples on component pages
milestone: v0.17-ux-upgrade
category: site
priority: high
files: ["apps/preview/src/**", "packages/ui/src/react/RecordTable/RecordTable.md", "packages/ui/src/react/Button/Button.md", "packages/ui/src/react/AgentRun/AgentRun.md", "llms.txt", "e2e/**", "scripts/e2e-select.test.ts"]
---

PLAN.md D63 upgrade 2, which amends D40. Comp: `apps/preview/.impeccable/mocks/ux-upgrade/edit/`. Evidence: `screenshots/before/components-RecordTable-390-en-light.png`, `components-Button-390-en-light.png`, `components-AgentRun-390-en-light.png`. Starts after 002 merges; uses its index.

## Acceptance criteria

### Guided example
- [ ] A component page can show guided examples at the top of the preview stage. Each has a title, a one-line instruction, Reset, a visible result, and a polite announcement of the result. Reset restores the start state and keeps focus on Reset.
- [ ] `?example=<id>` opens that example. The Preview, Code and OpenUI tabs and the copied prompt follow the selected example. "Next example" moves to the next one.
- [ ] The full example that the page shows today stays on the page.
- [ ] Each guided example is added to the 002 index with its ID and task phrases.

### The first three
- [ ] RecordTable "Edit a price" (`edit-price`): start with two columns on phones. Enter saves the cell locally and moves down. A saved mark appears and is announced. A failed save keeps the draft and offers Retry; give the example a way to show the failure (for example a row that fails on first save), using RecordTable's public API only.
- [ ] Button "Submit once" (`submit-once`): pressing twice during the pending state submits once. The result shows the count.
- [ ] AgentRun "Finish a step" (`finish-step`): the run starts before the last step and the reader completes it.
- [ ] Use only the public library API. If an example needs a prop the library does not have, stop and report it.

### Action row (amends D40)
- [ ] The action row keeps Copy code and Copy page. Copy prompt moves to the "Ask your agent" rail on desktop and into More on phones. Every component page follows this rule.

### Docs
- [ ] Each of the three component docs (`X.md`) gets a section for its guided example, with the example ID as its heading anchor, so the Markdown twin shows the same steps (D61). Rebuild `llms.txt`.

### Tests
- [ ] One e2e spec (en light) covers each example: the result, the announcement, Reset, `?example=` entry, and the RecordTable failure and Retry.
- [ ] `e2e/component-docs.spec.ts` with `E2E_ROUTES` for the three pages, the specs of the three components, and the smoke specs for the three routes pass.
