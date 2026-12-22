# Super admin

The admin of a platform: every store, what it costs and what needs you.

## What it shows

Totals over all stores, a list of the stores that need the admin, the cost of the month and one table of stores with five views.

## Files

- `SuperAdmin.tsx` — `"use client"`. The screens and their state.
- `StoresScreen.tsx` — The list of stores.
- `StorePage.tsx` — One store, with the restart of a server.
- `OwnerView.tsx` — The access bar and the reason for changes.
- `OwnerWorkspace.tsx` — A sample of what the owner sees.
- `AccessLog.tsx` — Every visit.
- `parts.tsx` — Tiles, the health word and the card states.
- `derive.ts` — Totals, health and sorting, as pure functions.
- `format.ts` — Amounts, dates and plurals in both languages.
- `copy.ts` — Both languages.
- `types.ts` — The data contract.
- `data.ts` — Fictional sample data.
- `super-admin.css` — Layout.

## Copy it

Copy this folder. Also copy each sibling folder it uses, `templates/app-shell/` and `templates/dashboard/`, beside it. After library styles add

```css
@import "./super-admin.css";
@import "../app-shell/app-shell.css";
@import "../dashboard/dashboard.css";
```

The page:

```tsx
import { SuperAdmin } from "./SuperAdmin";

export default function Page() {
	return <SuperAdmin locale="en" />;
}
```

## Data

Change `stores`, not the screens. `types.ts` types each `StoreRecord`. Totals and health come from the list.

With your own `stores`, also pass `now` and `currency`. Supply every amount across all stores in that currency. Totals and comparisons use the amounts as given, without conversion. Without `now`, the screens read the date of the sample.

If you pass `visits`, the access log and store history show only the visits you supply. Add each completed visit in `onLeave` and pass the updated list, newest first. If you omit `visits`, the template keeps visits for this session and includes sample history only when you use the sample stores.

| Callback | When | Refused |
| --- | --- | --- |
| `onRestartServer(storeId, server)` | A person restarts a server. | The server stays stopped. |
| `onOpenAsOwner(storeId)` | A person opens the owner view. | The view does not open. |
| `onAllowChanges(storeId, reason)` | A person gives a reason for changes. | The view stays view only. |
| `onLeave(storeId)` | A person leaves, or the hour ends. | The person stays, except at the end of the hour. |

Return a promise to show the busy state. Reject it to refuse.

### View as owner

A visit starts as view only and ends after one hour. Supply `renderWorkspace(store, context)` to replace the sample workspace. Use `context.mode` to disable editing controls in `"view"` mode and enable them in `"edit"` mode. The context also provides `locale`, `onLocaleChange`, `headingLevel` and `embedded`.

The access bar only shows the mode. Your server must refuse every write while the mode is view only, and must put each change on record under the name of the admin.

A restart touches only one server of one store.

When your page already has the `main` landmark, set `embedded`.

### Your own views

`views` adds items to the sidebar, below "Access log". Supply `id`, `label` and `content` for each view. The `icon` and `count` are optional. You hold which view is open in `view`. `onViewChange` gives the new id, or `undefined` when a person goes back to the stores or the access log.

## Components used

`Sidebar`, `PageHeader`, `StatTile`, `Card`, `AlertBanner`, `BarChart`, `Bars`, `DataTable`, `SegmentedControl`, `Input`, `Badge`, `Button`, `Tooltip`, `EmptyState`, `Skeleton`, `AccessBar`, `ApprovalCard`, `Dialog`, `Field`.

## Layout

The totals are five equal tiles. When the table card is narrower than 1000 px, its rows are compact and View as owner is an icon.

## Motion and reduced motion

Numbers roll and bars grow once. Reduced motion stops both.

## Right to left

Amounts and times keep their order in Arabic.

## Accessibility

One table with sortable headers. Each icon button has its full name.
