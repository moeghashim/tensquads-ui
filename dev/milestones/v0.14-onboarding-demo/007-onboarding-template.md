---
id: 007
title: The onboarding demo template
milestone: v0.14-onboarding-demo
category: site
priority: high
files: ["templates/onboarding/**", "apps/preview/src/**", "e2e/**", "README.md", "llms.txt"]
---

After tasks 002 to 006. Build `templates/onboarding/` and `/templates/onboarding` from PLAN.md D58 with the four new components and the kiosk. The comp is the visual spec.

## Acceptance criteria
- [ ] Interview: Petra centred at the top with her name and a chevron that opens the squad panel (running and scheduled tasks). 3–4 questions with quick replies and the composer. The answer mapping and the honest "which is closest" fallback work as D58 says. While the squad works, the composer reads "Message Petra without interrupting…".
- [ ] The ProgressTrack stays visible and moves through Idea, Market, Website, Menu and Launch.
- [ ] Research: the live feed with ticking counts, then the explorable result: headline numbers, CompetitorMap synced with the competitor table and card, comparable prices (BarChart), price against rating (template SVG scatter with the owner's spot), HoursGrid with the gap, praise and complaint themes, and gap cards with "Use this". Filters (price level, open now) change the map, the table and the charts. Each path (Burgers, Café, Cantina) has its own invented district, competitors, reviews and numbers.
- [ ] Website: WebsiteBuildFrame builds the site; each section's note names the research finding it uses; the gap cards the owner applied show up in the site. Device and locale switch.
- [ ] Menu: the kiosk for the chosen path, then checkout.
- [ ] Every screen shows "Demo data". No network calls. Reduced motion skips the ticking and the streaming but keeps every step reachable.
- [ ] The Templates index lists it in the Conversation group with a miniature. English and Arabic, light and dark.
- [ ] `e2e/onboarding.spec.ts` (en, light) walks the Burgers path end to end, the fallback path to Café, selecting a competitor from the map and from the table, applying a gap card, opening a section's "why", and checkout. The smoke checks pass for `/templates/onboarding`.
