---
id: 005
title: The agent column and the Products template
milestone: v0.12-record-table
category: template
priority: medium
files: ["packages/ui/src/react/RecordTable/**", "packages/ui/src/styles/record-table.css", "templates/products/**", "apps/preview/src/**", "e2e/**", "DESIGN.md", "README.md", "llms.txt"]
---

Add the `agent` column type to `RecordTable` and the Products template (PLAN.md D54), after task 004. The comp state `agent-column` and the `default` comps are the visual spec.

## Public API
- `type: "agent"` with `squadmate` (a squadmate slug for the header; the host chooses it), `agentState(row)` (`queued`, `running`, `done` or `failed`), `running`, `onRun`, `onPause` and `onCellRetry(rowId, columnId)`.

## Acceptance criteria
- [ ] Agent cells show done (the text, truncated with its full text in `title`), running (a skeleton line and the running state in blue), queued (clock and "Queued") and failed (the danger text and a Retry button). States are announced in words, not only by colour.
- [ ] The agent column header shows the squadmate's avatar, the column name, the coverage ("28 of 40", from the rows that have a value) and Run, or Pause while `running`. The table never starts or stops work by itself; it only calls the host.
- [ ] `templates/products/` builds the comp's Products screen from the library only: the app shell, a PageHeader, a Card with search, Filter, Columns and Add product in its head, and a RecordTable with the eight comp columns over 40 demo products in English and Arabic (SAR prices, Arabic-Indic digits in Arabic). Edits, filters, column changes and selection work in the browser on demo data. "Ask Alexandria to write descriptions" runs a scripted fill of the agent column (no model, no API key, D21) with timers that start only after a user action.
- [ ] The template is in the Data group of the Templates index with a miniature, it has a template page (D45, D50) and a Markdown twin, and `llms.txt` lists it.
- [ ] DESIGN.md says when to use RecordTable and when to use DataTable, in the tables section.
- [ ] `pnpm run check` passes. `e2e/templates.spec.ts` (or a new products spec) covers editing a price, filtering, the selection bar and the scripted agent run. The smoke checks for `/templates/products` and `/components/RecordTable` pass.
- [ ] The PR has screenshots of `/templates/products` in en and ar, light and dark, at 1440 and 390 px.
