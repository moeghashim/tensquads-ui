# App shell

Lay out a signed-in workspace with side navigation, a page heading and a content area on the `--ts-canvas` ground.

## What it shows

A two-column signed-in workspace frame with a persistent `Sidebar` (brand, workspace navigation, squad list and signed-in user footer), a main content region on `--ts-canvas` and, with `onAsk`, a floating `AskBar`. Follows [Main workspace screen](../../design/screens/Main.dc.html) and the [app shell](../../DESIGN.md#3-app-shell).

## Files

- `AppShell.tsx` — A client component that renders the workspace layout. A server page can pass server components as `children`.
- `app-shell.css` — Layout grid, responsive sidebar breakpoints and ask bar position; stylesheet, not a client file.

## Copy it

Copy `templates/app-shell/` into your app. Import `app-shell.css` after the library styles in your global stylesheet following the [consumer stylesheet setup](../../README.md#styles-locale-and-theme):

```css
@import "./app-shell.css";
```

The page:

```tsx
import { AppShell } from "./AppShell";

export default function Page() {
	return <AppShell locale="en" />;
}
```

`AppShell` creates `SidebarBrand` on the client so the phone bar shows the brand title. See [Sidebar](../../packages/ui/src/react/Sidebar/Sidebar.md) for the title fallback.

Pass `links` for destinations your app provides.

## Data

Sample copy and squad defaults live in `templates/app-shell/AppShell.tsx` (`appShellCopy` and the default squad list). Pass `AppShellProps` to replace them:

- `locale`: `"en" | "ar"` (defaults to `"en"`).
- `copy`: workspace labels, brand, owner and navigation labels (import `appShellCopy` from `AppShell.tsx` in a client component to extend defaults). The brand mark shows `copy.brandMark`. Without it, the mark is the first character of `copy.brand`.
- `links`: `Partial<Record<Destination, string>>` mapping `overview`, `board`, `products`, `orders`, `accounts`, `rules` and `chat` to app routes. A destination appears only when its link is set or when it is `current`.
- `current`: active destination key.
- `squad`: `readonly Omit<SidebarAgentProps, "locale">[]` replacing the sample squad list. The first entry below is the lead. It sets `featured` and `meta`, which shows in place of `roleLabel`.
- `onAsk`: `(question: string) => void`. The shell then draws `AskBar` last in the panel, except when `current === "chat"`. Open your chat with the question and send it one time. Do not put the question in the URL: keep it in `sessionStorage` and remove it after one read.
- `embedded`: boolean (defaults to `false`; set it when the page around the shell already has the `main` landmark).
- `children`: page content rendered in the content panel.

A squad list with the lead and one member:

```ts
const squad = [
	{ agent: "petra", name: "Petra", roleLabel: "Squad lead", meta: "Squad lead", state: "idle", status: "online", featured: true },
	{ agent: "pisa", name: "Pisa", roleLabel: "Orders", state: "planning", status: "online" },
] as const;
```

For detail pages, follow the [detail layout](../../DESIGN.md#43-detail): place a ghost back link and `PageHeader` at the top of `children`, then a summary `Card`, four `StatTile` cards, a 3:2 row of `Card` panels and a full-width history `Card`.

## Components used

- `Sidebar`, `SidebarBrand`, `SidebarSection`, `SidebarItem`, `SidebarAgent`, `SidebarUser` — workspace navigation, squad list and signed-in account footer.
- `Icon` (`@tensquads/ui/icons`) — 16 px navigation icons for each destination.
- `PageHeader` — default workspace heading and subtitle when `children` is omitted.
- `Card` — default raised content surface when `children` is omitted.
- `AskBar` — with `onAsk`, a chat box that floats at the bottom of the content panel.

## Layout

- `AskBar` centres in the content panel at `>= 960px`, beside the `Sidebar`, and in the window below that. The shell fills the window; the position counts on it.
- Desktop (`>= 960px`): a flex row in `templates/app-shell/app-shell.css` places the `Sidebar` beside the fluid `--ts-canvas` content area. `packages/ui/src/styles/sidebar.css` sets its width to `--ts-side-nav-width` (`248px` in `packages/ui/src/tokens/tokens.css`). The template adds a `1px` `--ts-border-subtle` inline-end divider and `--ts-space-8` content padding.
- At viewport widths `<= 60rem` (`960px` at a 16px root), `templates/app-shell/app-shell.css` tightens content padding to `--ts-space-4`.
- At viewport widths `<= 959px`, `packages/ui/src/styles/sidebar.css` hides the desktop sidebar and shows a top bar with `min-block-size: 56px` and a menu button that opens a sheet. `templates/app-shell/app-shell.css` switches the outer layout to block and moves the divider to the block end. At `<= 47.5rem` (`760px`), it removes the outer page gutter.

## Motion and reduced motion

Navigation items and the Send button of `AskBar` use the press recipe (`--ts-duration-press`, 100 ms). The mobile navigation sheet enters with `--ts-duration-enter` (240 ms) from the inline-start edge. Under `prefers-reduced-motion: reduce`, press scaling stops and the mobile sheet fades in without sliding.

## Right to left

Set `lang="ar" dir="rtl"` on `<html>` and pass `locale="ar"`. The `Sidebar`, divider edge, padding and `AskBar` position mirror automatically through logical CSS properties.

## Accessibility

- By default, `copy.workspace` labels the `<aside>` and `<main id="main">` provides the skip-link target.
- With `embedded`, both wrappers are `div` elements. Give the host page’s main landmark `id="main"` for links to `#main`.
- `<Sidebar>` uses `copy.nav` for the navigation landmark and `copy.open` for the mobile drawer trigger.
- The active `SidebarItem` sets `aria-current="page"`. A destination without a link is not shown, except the current one, which links to `#main`.
- Navigation icons are decorative (`aria-hidden="true"`).
- Keyboard users navigate sidebar links with Tab and close the mobile sheet with Escape, returning focus to the menu button.
