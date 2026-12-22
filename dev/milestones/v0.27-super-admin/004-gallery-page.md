---
id: 004
title: The gallery's admin dashboard shows the new design
milestone: v0.27-super-admin
category: site
priority: medium
files: ["apps/preview/src/routes/dashboards.admin.tsx", "apps/preview/src/routes/-dashboards.shared.tsx", "apps/preview/src/dashboard-copy.ts", "apps/preview/src/copy/**", "apps/preview/src/fixtures/**", "apps/preview/src/styles/**", "e2e/**", "README.md"]
---

- [x] `/dashboards/admin` renders the template of task 003. The address does not change.
- [x] The Squad images view stays at `?view=images`, as a third item in the sidebar. Its design does not change.
- [x] The "Coming next" items go away: usage and billing, and platform health, are now real. "Admin users" has no design, so it is not shown.
- [x] Remove the copy, fixtures and styles that nothing uses any more.
- [x] The Templates page and the site search list "Super admin".
- [x] `e2e/dashboard-demos.spec.ts` covers the new page and still covers Squad images.
