---
id: 002
title: Find by task, and jump to a task from the index pages
milestone: v0.17-ux-upgrade
category: site
priority: high
files: ["apps/preview/src/**", "scripts/build-llms.mjs", "llms.txt", "e2e/**", "scripts/e2e-select.test.ts"]
---

PLAN.md D63 upgrades 1 and 7. Comp: `apps/preview/.impeccable/mocks/ux-upgrade/find/`. Evidence: `screenshots/before/edit-prices.png` (the query "edit prices" returns "No matches") and `screenshots/before/search.png`.

## Acceptance criteria

### The index
- [ ] One gallery module holds the task index. Each entry has a kind (component, template, template stage or page), a route, a stable example ID where it applies (README "URL and ID contract"), and reviewed task phrases in English and Arabic.
- [ ] Every component page and every template has an entry. Each has at least two task phrases per language that a store owner or developer would type, for example "edit prices" and "تعديل الأسعار" for RecordTable. Stages and guided examples are added by 003 and 004.
- [ ] A unit test fails if a component or template in the catalog has no entry, or if an entry has no phrase in one language.

### Search
- [ ] ⌘K search and the Components sidebar filter use the index. Exact names rank first, then task phrases, then descriptions. Matching ignores case, Arabic diacritics and the difference between أ, إ, آ and ا.
- [ ] "edit prices" and "تعديل الأسعار" rank RecordTable first and show other relevant components (for example CurrencyInput, InlineEdit and DataTable) with a one-line reason each.
- [ ] The selected result shows a preview next to the list on desktop and under the list on phones. Arrow keys change the selection and the preview. Enter opens the page. "Try it" opens `?example=<id>` when the entry has a guided example.
- [ ] With no match, the palette offers the closest groups and a way to clear the query. It never shows a bare "No matches".
- [ ] Escape closes the palette and returns focus to the control that opened it. A polite status reports the result count without moving focus.
- [ ] The Nodes builder keeps its own commands first (D44), with site results under them.
- [ ] Search stays local and deterministic: no model and no network call.

### Jump to a task
- [ ] The Components and Templates index drawers or sidebars get a "Jump to a task" list that links to named examples and stages from the index. Returning to the index shows the matching group and item.

### Docs
- [ ] Each component's Markdown twin lists its task phrases, so an agent can search by task too. Rebuild `llms.txt` if it changes.

### Tests
- [ ] Unit tests for ranking: exact names, phrases in both languages, normalisation, and no-match groups.
- [ ] An e2e spec (en light) for the keyboard path: open with ⌘K, type "edit prices", move with arrows, open with Enter, return focus with Escape. One more test for the no-match state.
- [ ] `e2e/command-palette.spec.ts`, the new spec, and the smoke specs for `/`, `/components` and `/templates` pass.
