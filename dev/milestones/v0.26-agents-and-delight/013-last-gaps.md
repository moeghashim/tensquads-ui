---
id: 013
title: What the third agent test still showed
milestone: v0.26-agents-and-delight
category: ui
priority: medium
files: ["apps/preview/scripts/start.md", "packages/ui/src/cli/**", "packages/ui/src/react/ApprovalCard/**", "templates/owner-home/**", "**/*.fixture.ar.txt", "apps/preview/src/**"]
---

Two fresh agents built the coffee shop screen from the link on 2026-12-22 (Claude Sonnet 5.6 and GPT Astra 6.3). Both worked at the first try in about 95 seconds, with no wrong prop, no failed command and no file from `node_modules`. Both read three to five component pages that `owner-home` made unnecessary (22 to 28 KB), because the start page does not say what a template contains.

- [x] The start page says near the top, before the hand-made example, what `owner-home` contains and that this command is enough for such a screen. It lists the other templates with what each contains in a few words, or says which command does. The page is still 5 KB or less.
- [x] The start page and the text that `add` prints agree: a template brings its own page padding, and a template that sets `lang` and `dir` from its `locale` prop needs only that prop.
- [x] The README of `owner-home` shows a short example with own data: one language, the fields to change. Agents do not need to read `OwnerHome.tsx`.
- [x] `owner-home` can show a rating: a number with a unit.
- [x] `ApprovalCard`: after a decline or an expiry the squadmate has no green check. Only an approval shows it. The text and the buttons do not change.
- [x] D63 for sample data: no "·" next to an Arabic-Indic digit in Arabic samples, fixtures and page copy. "، " replaces it. English does not change.
- [x] The Arabic Get started page shows "REACT 19.2+" with the plus sign at the right place.
- [x] No new export, prop of the package, token or dependency.
