---
id: 003
title: The report data, the page and the PDF
milestone: v0.32-report-page
category: component
priority: high
files: ["packages/ui/src/schemas/**", "packages/ui/src/react/CompetitorReport/**", "packages/ui/src/react/index.ts", "packages/ui/src/styles/**", "packages/ui/src/cli/**", "templates/competitor-report/**", "apps/preview/**", "scripts/**", "README.md", "DESIGN.md", "llms.txt", ".agents/skills/tensquads-ui/**", "e2e/**"]
---

Needs 002.

## Data (`@tensquads/ui/schemas`)
- [ ] `CompetitorReportSchema`, server-safe, and its type `CompetitorReportData`.
  - Facts: `id`, `area?`, `checkedAt` (ISO date), `radiusKm?`, `currency?`, `priceItem?` (what the price is for, "Classic burger"), `hoursDay?`, `reviewsRead?`; `owner?` with `name`, `lat?`, `lng?`, `rating?`, `price?`, `hours?`; `places` (0 to 20) with `id`, `name`, `lat?`, `lng?`, `rating?`, `reviewCount?`, `price?`, `priceLevel?` (1 to 4), `hours?` (spans as in `HoursGrid`), `note?`, `sourceIds?`; `complaints?` and `praise?` as `{ label, count }`; `sources` with `id`, `title`, `url?` (http or https), `quote?`.
  - Words: `title`, `summary`, `actions` (0 to 3: `id`, `title`, `finding`, `metric?`, `actionLabel?`, `sourceIds?`), `findings` (0 to 6: `text`, `sourceIds?`), `gaps` (0 to 5 texts).
- [ ] `CompetitorReportWordsSchema`: only the words, with a description for each field, so that a host can give it to a model as an output format.
- [ ] Wrong data fails with a clear path: a repeated place id, a `sourceIds` entry that does not exist, a latitude without a longitude, a rating outside 0 to 5, a price without a currency.
- [ ] `findUnsupportedFigures(report)`: each number in the words that is not in the facts, with the field it is in. It reads Latin and Arabic digits, separators, times and percent. It accepts numbers in quotes of the sources, the number of places, and the lowest, highest and average price and rating. The document says what it cannot see: a right number in a wrong sentence.

## Page: `CompetitorReport`
- [ ] Props: `report`, `locale?`, `onBack?`, `onAsk?`, `onAction?(actionId)` (may return a promise or `false`, as in `InsightCard`), `appliedActionIds?`, `onCheckAgain?`, `onPrint?` (default: the print view of the browser), `actions?` for more header buttons. A control without its handler is not drawn; "Save as PDF" always is.
- [ ] The order and the look of the comp: header, summary, "What to do", map, price against rating, complaints and praise, opening hours, all places, "What Machu could not find", "How Machu made this" with the sources. Findings that are not actions show as a list after "What to do", each with its source numbers.
- [ ] A part is drawn only with enough facts: the map needs the owner's place and one place with coordinates; the chart needs three places with a price and a rating; hours need two places; the bars need two rows; a table column needs one value. An empty cell says "Not found" / "غير متوفر". The page has no hole when a part is missing: two half cards become one full card.
- [ ] The page computes only from facts: the number of places, distances, the gap on the map, and the hours in which every place with known hours is closed. It says "of the N places with known hours" when some are unknown. No other sentence is written by the page.
- [ ] The map, the chart and the table select the same place. The number of a pin is in the table too, so the table is the key of the map.
- [ ] A long report, a report with one place, one with only words, and one with no places draw well. A source link opens safely. Text from a model is text, never HTML.
- [ ] Built from the components of the library. Correct a fault in a component there, not here.
- [ ] Headings are in order, and each part is a named region.

## PDF
- [ ] A4 with margins, always light, also from a dark page. The browser title is the report title, so the file gets that name.
- [ ] Correct the faults of the first draft (`comp/pdf-draft-en.png`): the first page is half empty; the last table column is cut; the map shows its buttons; a row looks selected; a grey area fills the last page; one small card has a page of its own.
- [ ] Nothing interactive prints. A source prints with its address. A card and a table row do not break over two pages; the table head repeats.
- [ ] The map prints with streets when they are loaded, else with the plain ground. The credit of the map data prints. A map that was never scrolled to still prints.
- [ ] English and Arabic. At most 4 pages for the sample report.

## Template
- [ ] `competitor-report`: a chat with the answer of Petra and the report card, the page, and the ask bar that goes back to the chat with the question. `npx tensquads-ui add competitor-report` works. Until task 004 the card in the chat is a `Card` with a `Button`.
- [ ] The §12 checklist, component page with a complete example, one example with little data, home card, task index, `llms.txt`, `start.md`.

## Proof
- [ ] Unit tests for the schema, each rule "drawn only with enough facts", `findUnsupportedFigures` in both languages, and the text of the page.
- [ ] One interaction spec in `en` and light: select in the table and see it on the map, an action, a question, back. A print check with `page.pdf()` or print media: number of pages, no cut text, no control. axe through `axeBuilder`.
- [ ] `pnpm run check`, `pnpm run check:next`, the matching specs and smoke routes. Report each command and its exit code. Give the PDFs in both languages.
