---
id: 004
title: ReportCard, the way from the chat to the page
milestone: v0.32-report-page
category: component
priority: high
files: ["packages/ui/src/react/ReportCard/**", "packages/ui/src/react/index.ts", "packages/ui/src/openui/**", "packages/ui/src/styles/**", "templates/competitor-report/**", "apps/preview/**", "scripts/**", "README.md", "DESIGN.md", "llms.txt", ".agents/skills/tensquads-ui/**", "e2e/**"]
---

Needs 003.

- [ ] React: `title`, `description?`, `date?`, `squadmate?` (default `machu`), `actionLabel?` (default "Open full report" / "افتح التقرير الكامل"), `onOpen` or `href`, `locale?`. One control in the card; its name includes the title of the report.
- [ ] `ReportDataProvider` with `reports` (`id`, `title`, `description?`, `date?`, `squadmate?`) and `onOpen(id)`. It works like `AreaMapDataProvider`.
- [ ] OpenUI: `ReportCard(reportId)`. The title, the date and the text come from the host. An id that the host does not know draws nothing while streaming, and one short line after it. The model never writes the title, a figure or an address.
- [ ] Opening a report is not an answer of the owner: it sends no turn, and it works in an old reply and in a locked reply.
- [ ] The prompt: `ReportCard` has a row in the choice table only when it is in `components`. The row says to answer in one or two sentences and then show the card. The chat prompt grows by less than 400 characters.
- [ ] The template uses it. The §12 checklist, fixtures in both languages, component page, task index, `llms.txt`.
- [ ] Unit tests: known id, unknown id, half a program, locked reply, keyboard, both languages.
- [ ] `pnpm run check`, `pnpm run check:next`, the matching specs and smoke routes. Report each command and its exit code.
