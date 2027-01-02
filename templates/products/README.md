# Products

Edit a product catalog in one grid with typed columns, inline editing, filters, selection actions and a squadmate-driven description column.

## What it shows

A Calm-styled editable product catalog wrapped in `AppShell` using `RecordTable`, with an All/Live/Draft/Out of stock view picker, search, Filter and Columns controls in one rounded bar, inline cell editing, bulk selection actions and an Alexandria agent column for filling Arabic descriptions. Follows [RecordTable](../../packages/ui/src/react/RecordTable/RecordTable.md) and the [list layout](../../DESIGN.md#42-list-and-table).

## Files

- `Products.tsx` — Renders `Products`, `Product`, `ProductsProps`, `createInitialProducts` (40 sample products) and scripted agent-column handlers; client file (`"use client"`, can be rendered directly from a Next.js App Router server page).
- `products.css` — Catalog card header, view picker count alignment and responsive bar spacing; stylesheet, not a client file.

## Copy it

Copy `templates/products/` and its sibling folder `templates/app-shell/` into your app, keeping both folders beside each other. `Products` renders `AppShell` internally; do not wrap it in another shell. Import both stylesheets after the library styles following the [consumer stylesheet setup](../../README.md#styles-locale-and-theme):

```css
@import "../app-shell/app-shell.css";
@import "./products.css";
```

One app-wide UI SDK agent bridge (`createAgent` and `registerTools` from `@ui-sdk/react/agent`) covers the Products screen automatically; there is no per-template agent setup or `agent.ts` file to add. Follow [Agent-ready screens](../../README.md#agent-ready-screens) to mount that bridge once in your app. This browser bridge is separate from the scripted Alexandria agent column below, which represents product catalog data rather than the UI SDK bridge.

The page:

```tsx
import { Products } from "./Products";

export default function Page() {
	return <Products locale="en" />;
}
```

## Data

Sample catalog records (40 products) live in `templates/products/Products.tsx` (`createInitialProducts`). Pass `ProductsProps` to wire live data:

- `locale`: `"en" | "ar"` (defaults to `"en"`).
- `links`: `AppShellProps["links"]` for workspace navigation routes.
- `onAsk`: `(question: string) => void`. The page then draws the [ask bar](../app-shell/README.md#data). Open your chat with the question and send it one time. Do not put the question in the URL: keep it in `sessionStorage` and remove it after one read.
- `initialProducts`: `Product[]` (mutable array). Each `Product` has:
  - `id`: `string`
  - `sku`: `string`
  - `name`: `Record<Locale, string>` (`{ en: string; ar: string }`)
  - `price`: `number` (SAR)
  - `stock`: `number`
  - `status`: `ProductStatus` (`"live" | "draft" | "oos"`)
  - `category`: `ProductCategory` (`"perfume" | "clothing" | "dates" | "coffee"`)
  - `updated`: `string` (ISO date string such as `"2026-12-04"`)
  - `featured`: `boolean`
  - `description`: `string`
  - `draftDescription`: `string`
  - `descState`: `AgentCellState` (`"queued" | "running" | "done" | "failed"`)

Replace local state mutations in `handleCellCommit` (`onCellCommit`) with server mutations, and replace `startAgentRun`, `pauseAgentRun` and `handleCellRetry` with your catalog agent API following the [agent column contract](../../packages/ui/src/react/RecordTable/RecordTable.md#agent-column). Add product and Duplicate allocate `p-<number>` IDs above the highest initial ID; use backend IDs when persisting.

## Components used

- `Sidebar` (via `AppShell`) — workspace navigation and squad list.
- `PageHeader` — Products heading, subtitle, Demo data badge and Add product primary action.
- `Card` — raised catalog card holding the search-and-filter bar and `RecordTable`.
- `Input` — search box matching product name, SKU (even when hidden) or description.
- `Menu`, `MenuRadioGroup` — All, Live, Draft and Out of stock view picker.
- `RecordTable` — Calm editable grid with comfortable/compact density, thumbnails, hidden SKU column, currency in header, status badges, opt-in totals and an agent column.
- `Squadmate` — Alexandria portrait in the agent column header and selection bar.
- `Icon` (`@tensquads/ui/icons`) — `plus`, `updown` and `search` glyphs.
- `Button`, `Badge`, `EmptyState` — Add product, selection bar actions, Demo data and status tags, and Clear filters recovery.

## Layout

- Desktop (`>= 960px`): `AppShell` sidebar (`248px`) beside the catalog card; Add product sits in `PageHeader`, and the `Card` head holds one single-row search-and-filter bar above the pinned grid.
- Tablet and phone (`<= 959px`): `AppShell` collapses to a top bar with `min-block-size: 56px` (`packages/ui/src/styles/sidebar.css` and `templates/app-shell/app-shell.css`). The search-and-filter bar stays on one row above `40rem` (`640px` at a 16px root); at `<= 40rem`, search takes its own row above the view picker, Filter and Columns (`packages/ui/src/styles/record-table.css`). The grid scrolls horizontally inside the card with zero page overflow.

## Motion and reduced motion

Saved cell marks draw in (`--ts-duration-enter`, 240 ms); selection bar and popovers enter and exit smoothly; reordered columns glide along the inline axis. Under `prefers-reduced-motion: reduce`, the scripted agent run resolves directly to its end states without skeleton shimmer and transitions fade.

## Right to left

Set `lang="ar" dir="rtl"` on `<html>` and pass `locale="ar"`. The pinned first column, arrow-key navigation, column reordering, SAR formatting (Arabic-Indic digits) and agent states mirror automatically.

## Accessibility

- The grid, search field, view picker, filter controls, row menu and selection bar each have localized accessible names.
- Bulk status, bulk price, and delete actions carry localized `data-agent-confirm` text with the affected row count. Agent bridges require human confirmation under the [host approval policy](../../README.md#actions-that-need-a-person):
  - **Set status** in the selection bar: bulk-publishes selected products to `"live"`.
  - **Change price** in the selection bar: bulk-adds SAR 10 to the price of selected products.
  - **Delete** in the selection bar and row menu: deletes selected products from the catalog.
- Inline price edits follow [RecordTable’s currency-edit confirmation contract](../../packages/ui/src/react/RecordTable/RecordTable.md#inline-editing-and-save-marks).
- Keyboard: arrow keys move between cells; Enter, F2 or typing edits inline; Enter commits and moves down; Tab commits and moves inline-end; Escape cancels; Shift+F10 opens the row menu.
