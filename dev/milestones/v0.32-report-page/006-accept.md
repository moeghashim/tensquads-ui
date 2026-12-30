---
id: 006
title: Accept, merge, release, deploy (orchestrator)
milestone: v0.32-report-page
category: acceptance
priority: high
files: ["dev/**", "PLAN.md"]
---

- [ ] Compare the page with the comp: both languages, both themes, 1440, 768 and 390 px, keyboard only and reduced motion.
- [ ] Read the PDF of the sample report and of a report with little data, page by page, in both languages.
- [ ] Give two real models the facts and quotes of four studies in both languages, two of them with facts missing. Each writes the words with `CompetitorReportWordsSchema`. Count the figures that are not in the facts, by hand and with `findUnsupportedFigures`. The target is 0.
- [ ] Ask two real models for a study in the chat: each shows `ReportCard` and does not repeat the report.
- [ ] Build a default Vite app from the package: charts keep their direction.
- [ ] Merge the milestone pull request, publish v0.32.0, install it from the real address and deploy the gallery (D79).
- [ ] Check the live site and record the result.
