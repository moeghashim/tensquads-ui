---
id: 004
title: Onboarding — design details
milestone: v0.25-one-continuous-flow
category: template
priority: medium
files: ["templates/onboarding/**", "e2e/onboarding.spec.ts"]
---

Fixes A9 and A10. Starts after 003.

- [ ] The competitor table shows every column in full from 1440 px up in English and Arabic, with no scroll. Below that it shows that it scrolls, or it drops to fewer columns. The hours are never cut in the middle of a time.
- [ ] Each of the three loading cards has its own title, or one card holds the three. The loading state has the shape of the report that comes.
- [ ] The Petra bar has one clear next step: "Next · Website" looks like the main action when the work of the stage is done, and quiet while the work runs.
- [ ] When the stage work ends, the change is easy to see in the work view as well as in the panel: one short, calm confirmation that plays once.
- [ ] Buttons, pills, stat tiles and rows that the owner can press have the press and hover feedback of DESIGN.md §5.
- [ ] No text is cut at 390, 1024, 1100 and 1440 px in both languages, apart from text that has an ellipsis and a full accessible name.
