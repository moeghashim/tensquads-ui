---
id: 010
title: A template for the first screen that an owner needs
milestone: v0.26-agents-and-delight
category: templates
priority: high
files: ["templates/{owner-home,dashboard}/**", "apps/preview/src/**", "e2e/**", "scripts/**"]
---

Both fresh agents of 2026-12-22 wrote the same thing by hand, because no template has it: headline numbers, one chart, what the squad does now with progress, and one decision for the owner. Both named this as the help that would have saved the most.

- [x] A new template `owner-home`. One screen: page header with one main action and the language and theme controls, four headline numbers, a seven-day chart, one decision with approve and decline, and the squad's tasks with one that runs and shows its progress and squadmate.
- [x] All data and all text come in as props with typed shapes. The sample data is in its own file. A person can change the business without a change to the screen's code. English and Arabic are both complete, and all the content changes with the language, also the tasks.
- [x] `npx tensquads-ui add owner-home` writes files that pass type check and build in a new Vite app and in a new Next.js app with no edit. The printed note is enough to show the screen.
- [x] The controls work in the template: approve, decline, pause and resume, language, theme.
- [x] It looks as good as the best page of the gallery, at 1440, 768 and 390 px, in both languages and themes. On a phone the decision comes before the chart. No empty areas, no raw identifiers.
- [x] The whole template, as Markdown, is 15 KB or less. It is the first template in the list, on the start page table and in the prompt.
- [x] The `dashboard` template takes its headline numbers and chart points as props. The present figures are the sample data. The Revenue tile shows its text "This week" whole at each width.
- [x] Gallery page, card preview, Markdown twin, JSON catalog, tests and axe as for the other templates.
- [x] No new component, export, prop of the package, token or dependency.

Orchestrator decisions, 2026-12-22:

- Petra is the only squadmate that talks to the owner. The lead of `owner-home` is not a prop.
- The "Work by squad" figures of `dashboard` stay sample data in this task. A headline number that the host passes can differ from them. Breakdown data is a later task.
- A change of less than half a percent shows "0%" with the tone of its sign. This is accepted for sample templates.
- `owner-home` keeps its own queue. A host with live tasks passes them to `TaskQueue`; the README says how.
- The Revenue tile of `dashboard` says "vs last week" in place of "This week". A change of "+12%" needs its comparison.
- The Markdown page of `owner-home` may be 16 KB (changed in task 013). A cut to 15 KB removed facts that a reader needs.
