---
id: 002
title: Access bar, sortable table and caution badge
milestone: v0.27-super-admin
category: component
priority: high
files: ["packages/ui/src/react/{AccessBar,DataTable,Badge}/**", "packages/ui/src/react/index.ts", "packages/ui/src/styles/**", "packages/ui/src/openui/**", "apps/preview/src/**", "llms.txt", "e2e/**"]
---

The super admin screens need three things that the library does not have. Everything else on them is composed from existing components.

## `AccessBar` (new component)
- [ ] A bar for a person who uses another person's account. It shows who is viewed, the mode, the time left, and the actions.
- [ ] Props: `store`, `owner`, `mode` (`"view" | "edit"`), `endsAt` (a `Date` or a number in milliseconds), `onRequestChanges`, `onLeave`, `onExpire`, `locale`, `children`. `children` is the workspace. The component draws the frame around it.
- [ ] View mode uses `--ts-primary-solid` with inverse text. Edit mode uses the warning tokens, at 4.5:1 text contrast or more, and the words "Changes are on". Colour is never the only sign.
- [ ] The bar stays in view while the page scrolls. It wraps on a phone and covers no content.
- [ ] A change of mode is announced once. The countdown is not announced each second; it is announced at five minutes and at one minute. `onExpire` fires once.
- [ ] The timer starts after mount and stops on unmount. No timer at module scope. The server render and the first client render agree.
- [ ] "Allow changes" and "Leave" are for the person only. A page agent cannot use them; follow the agent rules of the library for controls that need a person.
- [ ] No OpenUI definition: a model must never draw a permission bar. `AccessBar.md` says why, and says that the host's server must refuse writes in view mode.

## `DataTable`
- [ ] `DataTableColumn` gets `sortable?: boolean` and `pinned?: "end"`. `DataTableProps` gets `sort?: { key: string; direction: "asc" | "desc" } | null` and `onSortChange`. The host sorts the rows.
- [ ] A sortable header is a button with a visible sort arrow, a focus ring and `aria-sort` on its cell. Tables without these props render the same markup as today.
- [ ] A pinned column stays at the inline end on the card surface while the table scrolls, in both directions.
- [ ] In a narrow container the pinned column has a thin divider and never covers the last data column at the end of the scroll.
- [ ] A click or a key press on a control in a row does not also select the row.

## `Badge`
- [ ] `tone="caution"` uses the caution tokens, at 4.5:1 or more in both themes and on a selected row. The OpenUI schema accepts it too.

## Proof
- [ ] The §12 checklist for `AccessBar`, and updated docs, examples and tests for the other two.
- [ ] `pnpm run check` and the matching specs. Report each command and its exit code.
