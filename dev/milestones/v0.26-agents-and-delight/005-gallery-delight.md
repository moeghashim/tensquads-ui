---
id: 005
title: A gallery that people want to explore
milestone: v0.26-agents-and-delight
category: site
priority: high
files: ["apps/preview/src/routes/{index,components.index,templates.index}.tsx", "apps/preview/src/components/**", "apps/preview/src/copy/**", "apps/preview/src/styles/**", "apps/preview/src/styles.css", "e2e/**"]
---

Fixes B9. The orchestrator makes a moving comp first and Moe sees it before the build (design feedback rule: real UI, real colours, motion as motion).

- [ ] The first screen of the home page shows the product at work: the squad builds something small, live, from real library components. It plays once, then rests. A visitor can play it again or take over.
- [ ] The squad is present and friendly, with the approved portraits and motion only (D33, D56).
- [ ] The first screen gives two clear ways in: explore, and give it to your agent.
- [ ] Component cards show each component at a good size, with a small live response on hover and focus.
- [ ] The home page keeps the speed targets of v0.25: no layout work at rest, no long task over 60 ms at 4x throttle, layout shift under 0.1. It shows its first content no later than today.
- [ ] 390 px: nothing wider than the page margins. Both languages, both themes. Reduced motion shows the finished picture.
