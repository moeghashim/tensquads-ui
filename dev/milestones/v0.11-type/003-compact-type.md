---
id: 003
title: The Compact type scale on app screens
milestone: v0.11-type
category: design-system
priority: medium
files: ["packages/ui/src/styles/**", "packages/ui/src/react/PageHeader/**", "templates/**", "apps/preview/src/**", "DESIGN.md", "README.md", "llms.txt", "e2e/**"]
---

Apply the "Compact scale" part of PLAN.md D52. The comp `apps/preview/.impeccable/mocks/type/t1-k1.css` (after task 002 lands it) is the reference, with one change: keep today's StatTile value clamp (do not raise its minimum), so values never overflow narrow or Arabic tiles. Do this after task 001, which changes StatTile.

## Acceptance criteria
- [ ] PageHeader titles use `heading-lg` (24 / 28, 600). The `page-title` token is not changed and stays in use for the Nodes builder header.
- [ ] The PageHeader subtitle uses `text-sm` in the secondary colour; its meta row uses `text-xs`.
- [ ] Text in app screens and templates (Sidebar items, card bodies, lists, forms) is `text-sm`; meta text is `text-xs`. Card titles stay `text-sm` / 600. The site home hero and long-form docs text do not change.
- [ ] On `/dashboards/home`, `/dashboards/admin` and every template, an app screen uses three text sizes (24, 14 and 12), apart from the StatTile values, and the StatTile values are the largest text after the title.
- [ ] DESIGN.md (the type section and the layout tables) and the PageHeader docs say the same as D52.
- [ ] `pnpm run check` passes. The PageHeader spec and the smoke checks pass for `/dashboards/home`, `/dashboards/admin`, `/templates/app-shell`, `/templates/dashboard`, `/templates/list`, `/templates/settings`, `/templates/chat` and `/components/PageHeader`. CI passes in full, because shared styles change.
- [ ] The PR has screenshots of `/dashboards/home` and `/templates/settings`, en and ar, light, before and after.
