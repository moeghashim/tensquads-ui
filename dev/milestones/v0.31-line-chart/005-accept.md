---
id: 005
title: Accept, merge, release, deploy (orchestrator)
milestone: v0.31-line-chart
category: acceptance
priority: high
files: ["dev/**", "PLAN.md"]
---

- [x] Compare with the comp: both languages, both themes, 1440, 768 and 390 px, keyboard only and reduced motion.
- [x] Look at the new logo in the header, the footer, the favicon and the onboarding template.
- [x] Ask two real models five questions about long and short periods in both languages. Each picks the right chart, and each reply draws.
- [x] Merge the milestone pull request, publish v0.31.0, install it from the real address and deploy the gallery (D79).
- [x] Check the live site and record the result.

## Result of the check (2026-12-28)

- The chart, the logo page, the onboarding template and the admin dashboard were looked at in 12 combinations: English and Arabic, light and dark, 1440, 768 and 390 px, with reduced motion. No overflow and no page errors. The arrow keys, End and Escape work in both directions.
- Two real models answered questions about long and short periods. Each question ran with the store data of two months.

| "This month against last month": replies with a line chart | Claude Sonnet 5.6 | Claude Haiku 5.5 |
|---|---|---|
| Prompt of task 002 | 8 of 8 | 3 of 8, none in Arabic |
| Prompt of task 006 | 8 of 8 | 8 of 8 |

- Both models drew a line for the rating of 26 weeks. For the hours of one day they drew columns 6 times out of 8, and Haiku drew the ranking bars 2 times. For one week, Haiku drew columns 7 times out of 7. Sonnet drew columns 2 times out of 7 and a line of this week against the week before 5 times. Both answers are right.
- The first set of sample data had two different figures for the same week. Sonnet said so in its replies. The table uses the corrected data.

## Release (2026-12-28)

- Merged as #388 (`a3e88d42`). CI is green on `main`.
- Release v0.31.0, SHA-256 `20ce1fbc…d78d`. The file at the real address is the same. It installs with npm in 3 seconds and with pnpm in 2 seconds.
- The gallery is live as version `3a44baf2`. 355 addresses answer 200 in English and in Arabic dark, and 200 in a row.
- The 12 combinations of the check were repeated on the live site. No overflow and no page errors.
