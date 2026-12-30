---
id: 006
title: Accept, merge, release, deploy (orchestrator)
milestone: v0.32-report-page
category: acceptance
priority: high
files: ["dev/**", "PLAN.md"]
---

- [x] Compare the page with the comp: both languages, both themes, 1440, 768 and 390 px, keyboard only and reduced motion.
- [x] Read the PDF of the sample report and of a report with little data, page by page, in both languages.
- [x] Give two real models the facts and quotes of four studies in both languages, two of them with facts missing. Each writes the words with `CompetitorReportWordsSchema`. Count the figures that are not in the facts, by hand and with `findUnsupportedFigures`. The target is 0.
- [x] Ask two real models for a study in the chat: each shows `ReportCard` and does not repeat the report.
- [x] Build a default Vite app from the package: charts keep their direction.
- [x] Merge the milestone pull request, publish v0.32.0, install it from the real address and deploy the gallery (D79).
- [x] Check the live site and record the result.

## Result of the check (2026-12-30)

| Check | Result |
|---|---|
| The page and the chat of the template: English and Arabic, light and dark, 1440, 768 and 390 px | 12 combinations. No overflow and no page errors. The page follows the comp |
| Keyboard only | The report opens from the card with Tab and Enter. **Back to chat** puts the focus back on the card |
| Reduced motion | Checked at 768 px. All parts show at once |
| PDF of the sample report | 3 pages in each language, light from a dark page, with streets, filled bars and the address of each source |
| PDF of a report with little data | 2 pages in each language. It has no map, chart or hours, because the facts have none. An unknown value says "Not found" |
| Words of a report: two models (Claude Sonnet 5.6, GPT-6 Luna), four studies, two languages | 16 of 16 are valid. 0 figures that are not in the facts, by hand and with `findUnsupportedFigures`. No false alarm |
| "Show me the study" in the chat, two models, two languages | 4 of 4 show `ReportCard` and do not repeat the report. A thank-you gets no card |
| A default Vite app from the package: an Arabic page, and an English report inside an Arabic page | The values of the price chart run from the right in Arabic and from the left in English. No page errors |

- A first round gave one invalid report (ids of places in `sourceIds`) and two reports with hours without minutes, which the function lists. The descriptions of the schema now say how to write both. The table shows the second round.
- **Known limit**: a right figure can stand in a wrong sentence. GPT-6 Luna wrote in one report that the price of a place is missing although the facts have it, and in one chat reply that the shop is open later than most places. No function finds this. CompetitorReport.md says so.
- Not checked: a real print dialog, Safari, Firefox, a real phone and a screen reader.

## Release (2026-12-30)

- Merged as #395 (`eae2a014`). CI is green on `main`.
- The first CI run of #395 failed in one unit test. `AreaMap` said "ready" before it listened for print. #396 fixes the component, and the test now prints at that moment.
- Release v0.32.0, SHA-256 `d308c6a5…c9b6`. The file at the real address is the same. It installs with npm in 3 seconds and with pnpm in 2 seconds.
- The gallery is live as version `ee989747`. 347 addresses answer 200, and 158 pages answer 200 in Arabic dark. A check in the first minute after the deploy got some 404 answers for new files; they were gone in the next check.
- The 12 combinations of the check were repeated on the live site. No overflow and no page errors. A question in the ask bar opens the chat with the question, in both languages.
