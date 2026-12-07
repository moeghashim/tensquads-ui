---
id: 003
title: RecordTable editing and the selection bar
milestone: v0.12-record-table
category: component
priority: high
files: ["packages/ui/src/react/RecordTable/**", "packages/ui/src/styles/record-table.css", "apps/preview/src/**", "e2e/**", "llms.txt"]
---

Add editing to `RecordTable` (PLAN.md D54), after task 002. Adapt Signalt's `parts.tsx`, `option-picker.tsx`, `cells.tsx` and `drag-select.ts`. The comp states `editing` and `selection` are the visual spec.

## Public API
- `RecordColumn<T>` gains `editable` and `inputType` (`text`, `email`, `tel`, `url`, `numeric`, `decimal`).
- `onCellCommit(rowId, columnId, value)`; `cellStatus` (key `rowId:columnId`, value `saving` or `saved`).
- `selectionBar(target)`: content for the bar that shows while rows are selected (target has `rowIds`). The bar shows the count and a Clear button.

## Acceptance criteria
- [ ] Click, Enter or F2 on an editable cell starts an edit. Typing a character starts an edit with that character. Enter commits and moves down, Tab commits and moves to the inline end, Shift+Tab to the inline start, and Escape cancels and keeps the old value. A click outside commits.
- [ ] Text, number, currency, url and date cells edit in an Input with the right `type` and `inputmode` (decimal for numbers and prices). The editor shows the raw number, not the formatted string. An invalid number does not commit and shows the Field error style.
- [ ] Tag and person cells open a searchable picker (our Combobox) with the option tones; the current value is checked. Boolean cells toggle with Space or a click and commit at once.
- [ ] `cellStatus` shows the saving dot after 150 ms and the saved check as a drawn mark (D36) that fades out. Reduced motion shows the check and fades it, with no draw.
- [ ] Drag to select: pressing on a row's checkbox and dragging over other rows selects them; Shift+arrows on the checkbox column extend the selection.
- [ ] The selection bar enters and exits with the D36 enter and exit recipe. Its Delete action keeps `data-agent-confirm` with the number of rows (D31).
- [ ] The component page shows an editable example with save marks. `RecordTable.md` documents editing, the keyboard table and the selection bar.
- [ ] `pnpm run check` passes. `e2e/record-table.spec.ts` covers editing by keyboard and pointer, Escape, the tag picker, the save marks and the selection bar. The smoke checks for `/components/RecordTable` pass.
