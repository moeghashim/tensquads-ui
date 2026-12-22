---
id: 003
title: Super admin template
milestone: v0.27-super-admin
category: template
priority: high
files: ["templates/super-admin/**", "apps/preview/src/template-catalog.ts", "apps/preview/src/**", "scripts/**", "packages/ui/src/cli/**", "e2e/**", "README.md", "DESIGN.md"]
---

Build `templates/super-admin/` from library components, as the comp shows. It must also work through `npx tensquads-ui add super-admin` (D76).

## Data in, actions out
- [x] One typed `StoreRecord` per store: identity, owner, plan, state, sales, orders, daily sales, cost by category, servers, error groups. Totals and health are pure functions with unit tests, in their own file.
- [x] Callbacks: `onRestartServer(storeId, server)`, `onOpenAsOwner(storeId)`, `onAllowChanges(storeId, reason)`, `onLeave(storeId)`. An async callback shows its busy state. A refused one shows an error in place, in plain words, and changes nothing.
- [x] The host passes the owner's workspace as a render prop. The sample uses the existing app shell and dashboard templates.
- [x] Money uses the currency of the record. Totals over stores use one currency that the host sets.

## Screens
- [x] Stores: five equal totals, "Needs you", "Cost this month", and "All stores" with five views. A view changes the columns and the first sort, and keeps the search. A row opens the store. Each row also has "View as owner".
- [x] One store: every state works. Stopped, over cost, trial, paused and healthy.
- [x] "Fix" and "See cost" move focus to the matching section of the store page.
- [x] After a restart, the store page, the totals, the "Needs you" list and the count in the sidebar agree.
- [x] View as owner: starts as view only. In view only the approval buttons are disabled and one line says why. "Allow changes" opens a `Dialog` with a required reason.
- [x] "Leave" returns to the store page, moves focus to its title, and the visit is in the access log. The end of the hour does the same and says so.
- [x] Loading, empty and failed states for the page and for each card. One failed card does not hide the others.

## Look
- [x] Compare each screen with `comp/shots/` at 1440, 728 and 390 px, both languages, both themes. Report each difference.
- [x] When the table card is narrower than 1000 px, the rows are compact: no kind and city line, and "View as owner" is an icon button with its full name and a tooltip. This follows the card width, not the window width.
- [x] Arabic uses the terms of the comp, and the library's words where it has them (متصل، غير متصل، مشرف المنصة). Small Arabic text has enough line height. Amounts, minus signs and the countdown keep their order.
- [x] No horizontal page scroll at 1440, 1024, 728 and 390 px. "View as owner" is in sight at every width.
- [x] DESIGN.md gets a short section for this layout, and one line on the access bar as the only bar above an app shell.

## Proof
- [x] An interaction spec in `en` and light: views, sort, search, restart, view as owner with and without changes, expiry, access log. The smoke specs cover Arabic and dark (D47).
- [x] The Vite and Next.js consumers build the template.
