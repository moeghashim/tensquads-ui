---
id: 005
title: Accept, merge, deploy (orchestrator)
milestone: v0.27-super-admin
category: acceptance
priority: high
files: ["dev/**", "PLAN.md"]
---

- [x] Go through each screen beside the comp: both languages, both themes, 1440, 728 and 390 px, keyboard only, and reduced motion.
- [x] Moe sees a preview address before the milestone is merged.
- [ ] Merge the milestone PR, deploy, check the live site, and record the result.
- [ ] Publish the release v0.27.0 with the packed file before the gallery is deployed (D79), and install from the real address.

Not in scope (Moe, 2026-12-22: "There is a separate thread for the working app. This is just to work on the UI"): any work in the `tensquads` app.

## Result

- Screens: 176 page states on a review build (stores, five table views, five store pages and the owner view; 1440, 1024, 728 and 390 px; both languages; both themes; reduced motion). No overflow, no console error, and "View as owner" in sight at every width.
- Flow at 1440 and 390 px: fix, restart, view as owner, allow changes with a reason, approve, leave. Focus goes to the right place each time.
- Keyboard only: every control is reached in the order of the page with a focus ring, and Enter on a row opens the store.
- Differences from the comp that stay: the sales chart shows "$2,000" and the month below the days, as `BarChart` does everywhere. The error of the dialog shows after a try to send. The owner page has a language button.
- Decided in the gates: totals do not convert currencies, so a host gives all amounts in one currency. A host that passes `visits` owns the access log. A failed `onLeave` at the end of the hour shows no message, because the host ends the visit by its own clock.
