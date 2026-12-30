# DESIGN.md: how a tensquads screen looks

Read this before you build a screen. It tells you how a tensquads screen is put together. Each component page documents its API in `packages/ui/src/react/*/X.md`. Both `llms.txt` and `.agents/skills/tensquads-ui/SKILL.md` point to the component pages.

This guide is written from what is built. The sources are:

- Tokens: `design/tokens.json`, compiled to `packages/ui/src/tokens/tokens.css`. Every token name starts with `--ts-`.
- Reference screens: `design/screens/*.dc.html`. Screens other than Main, Home and SignIn load [Main.dc.html](/design/screens/Main.dc.html) with a start view.
- The built site: `apps/preview/src/routes/*.tsx`, `apps/preview/src/styles.css` and `apps/preview/src/styles/*.css`. Live at https://tensquads-ui-preview.moe-678.workers.dev.
- Library styles: `packages/ui/src/styles/*.css`.

Every value here is a `--ts-*` token, or a measured value with the file it came from. Measured values are marked "measured". If a token covers a value, use the token. Never copy the measured pixel number into your code when a token exists.

Add `locale=ar` to a live page's query string to see Arabic.

---

## 1. Start here

Do these five steps in order.

1. **Install and import the styles in this order.** Run `npm install https://github.com/moeghashim/tensquads-ui/releases/download/v0.32.0/tensquads-ui.tgz`. Set `lang`, `dir` and, if you want, `data-theme` on `<html>`.

   ```css
   @import "@tensquads/ui/layer.css";
   @import "@tensquads/ui/fonts.css";
   @import "@tensquads/ui/tokens.css";
   @import "@tensquads/ui/styles.css";
   @import "@tensquads/ui/base.css";
   ```

   See [consumer setup](https://github.com/moeghashim/tensquads-ui/blob/main/README.md#styles-locale-and-theme) for the stylesheet contract. Arabic pages use `lang="ar" dir="rtl"`. Without `data-theme`, the page follows the system theme.

2. **Pick the closest page layout and its reference screen.** Use the table in section 4. Open the reference screen file and the live page side by side. Copy the page layout and its styles from `templates/` or the [Templates preview](https://tensquads-ui-preview.moe-678.workers.dev/templates).

3. **Build only from library components and `--ts-*` tokens.** Import components from `@tensquads/ui/react`. Write your own CSS only for page layout (grid, gaps, padding). Use tokens for every value in that CSS. Use logical properties (`margin-inline-start`, `padding-block`, `inset-inline-end`).

4. **Check both locales and both themes.** Look at the screen in English (LTR) and Arabic (RTL), light and dark, at 1440 px and 390 px wide. There must be no horizontal scroll at 390 px (PLAN.md D20).

5. **Compare with the reference screen.** Put your screen next to the reference screen and the live page. Check the shell, the page title, the card grid, the gaps and the colour. For surfaces, follow sections 3 and 5: D51 intentionally replaces the synced reference screens' content panel and flat cards. Remove colour, shadows and borders beyond those rules.

---

## 2. Look and feel

tensquads is a quiet, neutral workspace. Grey surfaces carry the interface. Colour has a job or it is not there. Source: `design/agent-ui/README.md`, confirmed by the reference screens and the built site.

| Principle | Rule |
|---|---|
| Neutral surfaces carry the interface | Every surface is a grey: `--ts-canvas`, `--ts-panel`, `--ts-surface`, `--ts-surface-secondary`. Do not tint a surface with a hue. |
| Colour has defined roles | Use the status pairs (`--ts-success-*`, `--ts-danger-*`, `--ts-warning-*`, `--ts-caution-*`, `--ts-info-*`, `--ts-discovery-*`) for state. Use `--ts-tint-*` only for workflow node families. For chart data, follow `PLAN.md` D43. |
| The primary is near-black, never blue | The one primary action uses `--ts-primary-solid` with `--ts-text-inverse`. Blue is only for links (`--ts-link`) and the focus ring (`--ts-ring`). |
| One primary action per surface | One solid button per card, dialog or page header. Other actions are `soft`, `outline` or `ghost`. |
| Layers by lightness, not by lines | The ground and side navigation are `--ts-canvas`, separated by a 1 px `--ts-border-subtle` line. In-page cards and surfaces sit directly on the ground in `--ts-surface` with a 1 px `--ts-border-subtle` line and `--ts-shadow-100` (PLAN.md D51). Inset areas use `--ts-surface-secondary`. Borders are thin ink alphas (`--ts-border-subtle`, `--ts-border`), never solid grey lines. |
| Shadows are rings and small lifts | In-page cards and surfaces use a 1 px `--ts-border-subtle` line with `--ts-shadow-100` to lift off `--ts-canvas`. Floating surfaces (menus, dialogs, the toolbar, the chat launcher) use the stronger elevation tokens. Nothing glows. |
| Round where you hold it | Cards and panels `--ts-radius-2xl`. Inputs, rows and tiles `--ts-radius-md` to `--ts-radius-lg`. Pills, badges and header buttons `--ts-radius-full`. |
| Numbers are the headline | Dashboards open with big tabular numbers in StatTiles. Colour the delta, never the value. |
| Squadmates are the only illustration | The agents are drawn as squadmates. Do not add other illustrations, stock art or emoji. |
| Never colour alone | Every status colour also has a word (a Badge label, a delta text). |

---

## 3. App shell

A signed-in tensquads screen has two columns on the `--ts-canvas` ground: the side navigation (Sidebar) and the content area, separated by a 1 px `--ts-border-subtle` line. There is no top bar inside the app and no separate content panel fill (PLAN.md D51). The page title lives at the top of the content area.

Reference: [Main.dc.html](/design/screens/Main.dc.html) (every workspace view). Live: [/dashboards/home](https://tensquads-ui-preview.moe-678.workers.dev/dashboards/home), [/dashboards/admin](https://tensquads-ui-preview.moe-678.workers.dev/dashboards/admin). Built CSS: `packages/ui/src/styles/sidebar.css`, `apps/preview/src/styles.css` (`.dashboard-*`).

Template: [App shell](https://tensquads-ui-preview.moe-678.workers.dev/templates/app-shell)

### Layout

| Part | Value | Source |
|---|---|---|
| Ground | `--ts-canvas` | `sidebar.css`, `styles.css` `.dashboard-window` |
| Side navigation width | 248 px, from `--ts-side-nav-width` (the Sidebar component sets it) | `sidebar.css` `.ts-sidebar` |
| Side navigation padding | `--ts-space-3` | `sidebar.css` |
| Gap between navigation groups | `--ts-space-4` | `sidebar.css` |
| Side navigation divider | 1 px `--ts-border-subtle` on the inline-end edge (block-end below 960 px) | `app-shell.css`, `styles.css` |
| Content area fill | `--ts-canvas` (no content panel fill or corners; PLAN.md D51) | `app-shell.css`, `styles.css` `.dashboard-panel` |
| Content area padding | `--ts-space-8` above 60rem, `--ts-space-4` at 60rem and below | `app-shell.css`, `styles.css` |
| Content max width | None. The content area fills the space beside the navigation. For the template preview frame, see the [Site guide](https://github.com/moeghashim/tensquads-ui/blob/main/README.md#site). | `styles.css` |
| Mobile | Below 960 px the Sidebar becomes a 56 px bar (measured) with a block-end `--ts-border-subtle` divider and a menu button that opens a sheet. | `sidebar.css`, `app-shell.css`, `styles.css` |

The Sidebar takes its width from `--ts-side-nav-width` (248 px). It does not use `--ts-side-nav-collapsed`. Use the Sidebar component; do not set its width.

### Side navigation (Sidebar)

From top to bottom:

1. **SidebarBrand**: a 36 px (measured) `--ts-primary-solid` square with `--ts-radius-lg`, the workspace name in `--ts-text-sm-font-size` weight 600, and a subtitle in `--ts-text-xs-font-size` `--ts-text-secondary`.
2. **SidebarSection** groups. Section label: `--ts-text-xs-font-size`, weight 500, `--ts-text-secondary`, `--ts-space-6` above.
3. **SidebarItem** rows: 40 px tall (measured, `sidebar.css`), `--ts-space-3` gap, padding `--ts-space-2` / `--ts-space-3`, `--ts-radius-lg`, 16 px icon, label `--ts-text-sm-font-size` in `--ts-text-secondary`. Hover: `--ts-ghost-hover` and `--ts-text-emphasis`. Current page (`aria-current="page"`): `--ts-alpha-08` fill and `--ts-text-emphasis`. Items that are not ready yet are `disabled` (`--ts-text-tertiary`).
4. **SidebarAgent** rows for the squad: a squadmate (40 px featured, 28 px others), name in `--ts-text-sm-font-size` `--ts-text-emphasis`, role beside it in `--ts-text-xs-font-size` `--ts-text-secondary`, and an 8 px status dot (`--ts-success-solid` online, `--ts-gray-300` offline).
5. **SidebarUser** at the bottom: 32 px initials avatar (`--ts-surface-secondary`, `--ts-radius-full`) after a `--ts-border-subtle` rule.

### Header

- **Inside the app** there is no header bar. The PageHeader is the first thing in the content area.
- **Access bar** is the only bar above an app shell. It shows while a person uses the account of another person ([section 4.9](#49-super-admin)).
- **Workflow builder**: see section 4.6 for the shared site header and builder toolbar row.
- **Public pages** (sign in): a top row with the logo, 68 px tall (measured, [SignIn.dc.html](/design/screens/SignIn.dc.html)), padding 20 px / 32 px (measured; `--ts-space-5` / `--ts-space-8`). For multi-stage business onboarding flows, use the [Onboarding template](https://tensquads-ui-preview.moe-678.workers.dev/templates/onboarding).

### Gutters

| Gutter | Token |
|---|---|
| Site page frame | Full-width header and footer with `--ts-space-6` (24 px) inline gutters at 1024 px and above and `--ts-space-4` (16 px) below (`apps/preview/src/styles/site-layout.css`). Page content uses `DocsLayout` or full-width gutters with no centered max width. See the [Site guide](https://github.com/moeghashim/tensquads-ui/blob/main/README.md#site). |
| Space around the shell in the reference screens | `--ts-page-gutter` (8 px, measured in [Main.dc.html](/design/screens/Main.dc.html)) |
| Content area padding | `--ts-space-8` |
| Between page header and first row | `--ts-space-6` |
| Between rows and between cards | `--ts-space-4` |
| Inside a card | `--ts-space-5` |

For the Nodes header and canvas, see section 4.6.

### Ask bar or chat launcher

Use `AskBar` when the page is something to read, such as a report, and the owner may ask about it: a chat box floats at the bottom centre, and the host opens the chat with the question. Put it last in the content that scrolls; it leaves its own room there. Use `ChatLauncher` on a screen where the owner works, such as a dashboard, and only sometimes opens the chat. Do not use both on one page.

### Report page

A report that the owner reads is one column, at most `68rem` wide, with `AskBar` last. `CompetitorReport` is this page for a study of nearby places: the answer first, then what to do, then the facts, then what was not found and how the report was made. A part without enough facts is not drawn. It prints on A4 and always light. Template: `npx tensquads-ui add competitor-report`.

A chat shows a long report as `ReportCard`: one or two sentences, then the card, which opens the page. The host fills its title, date and text, and a model names the report by its id only. Do not repeat the report in the chat.

### Chat launcher

When present, the workspace ChatLauncher sits at the bottom inline-end corner: a `--ts-primary-solid` pill with a squadmate and a count badge. It opens the chat with the lead agent. Pass `showLauncher={false}` to `AppShell` to hide the launcher. Reference: [Main.dc.html](/design/screens/Main.dc.html) ("CHAT DOCK"). Live: [/dashboards/home](https://tensquads-ui-preview.moe-678.workers.dev/dashboards/home). Leave room for it: the home panel adds `--ts-control-md` + `--ts-space-6` of padding at the bottom (`styles.css` `.dashboard-panel--home`).

---

## 4. Page layouts

Each layout gives the grid, the component per region, the spacing and its links. Dashboard card grids collapse to one column at 60rem and below (`styles.css`).

### 4.1 Dashboard

Reference: [Main.dc.html](/design/screens/Main.dc.html) (Overview), [Accounts.dc.html](/design/screens/Accounts.dc.html). Live: [/dashboards/home](https://tensquads-ui-preview.moe-678.workers.dev/dashboards/home), [/dashboards/admin](https://tensquads-ui-preview.moe-678.workers.dev/dashboards/admin).
Template: [Dashboard](https://tensquads-ui-preview.moe-678.workers.dev/templates/dashboard)

```
| Sidebar | PageHeader (title, subtitle, meta badges)        |
|         | StatTile × up to 6  (ts-stat-grid)               |
|         | Card 3fr (BarChart)      | Card 2fr (list)       |
|         | Card full width (DataTable)                      |
```

| Region | Component | Spacing after it |
|---|---|---|
| Title row | `PageHeader` with `title` (`--ts-heading-lg-*`, 24/28, 600), `subtitle` (`--ts-text-sm-*` in `--ts-text-secondary`), and badges in `meta` (`--ts-text-xs-*`, for example `Demo data`, `4 of 5 squads online`) | `--ts-space-6` |
| Headline numbers | `StatTile` in a `div.ts-stat-grid`. The grid fits up to six columns and uses fewer when the viewport or container is narrow, or there are fewer tiles. See `packages/ui/src/react/StatTile/StatTile.md` for the responsive contract. | `--ts-space-4` |
| Trend and work queue | Two `Card`s in a 3:2 grid (`minmax(0, 3fr) minmax(0, 2fr)`, gap `--ts-space-4`). Left: `BarChart`. Right: `ApprovalCard` list or `Bars`. | `--ts-space-4` |
| Records | One full-width `Card` holding a `DataTable`, or an `EmptyState` when there are no rows | none |

Rules:

- Reading order is the hierarchy: headline numbers, then the trend, then the breakdowns, then the records (`design/agent-ui/components/Dashboard/README.md`).
- One question per Card. The subtitle names the metric and its window ("Daily revenue", "Last 14 days").
- Filters and the time range go in the PageHeader or the Card head, never in the card body.
- A 2:3 row (`minmax(0, 2fr) minmax(0, 3fr)`) is the other allowed split.

### 4.2 List and table

Reference: [Accounts.dc.html](/design/screens/Accounts.dc.html) (table), [Agents.dc.html](/design/screens/Agents.dc.html) (card grid). Live: [/dashboards/admin](https://tensquads-ui-preview.moe-678.workers.dev/dashboards/admin) (table), [/workflows](https://tensquads-ui-preview.moe-678.workers.dev/workflows) (card grid).
Template: [List and table](https://tensquads-ui-preview.moe-678.workers.dev/templates/list)

```
| Sidebar | PageHeader                                         |
|         | (optional) StatTile row                            |
|         | Card: title + count | search Input + Button (head) |
|         |       DataTable (flush)                            |
```

| Region | Component | Spacing |
|---|---|---|
| Title row | `PageHeader` | `--ts-space-6` after |
| Table | One `Card` with a `title` and `count`. Its head holds the tools: a search `Input` (12rem, measured, `templates/list/list.css` `.template-list__filters`) and at most one `Button`. Body: `DataTable`. | tools gap `--ts-space-1` |
| Empty | `EmptyState` inside the same Card | — |
| Card grid | `WorkflowCard` or squad cards in an `auto-fill` grid with a `20rem` minimum (`repeat(auto-fill, minmax(min(100%, 20rem), 1fr))`), gap `--ts-space-4` (`templates/workflows/workflows.css`) | — |

DataTable rules (`design/agent-ui/components/DataTable/README.md`): newest first; at most six columns; numbers right-aligned in tabular numerals; status as a `Badge` with a word; no zebra stripes; no vertical rules.

**Choosing between `DataTable` and `RecordTable`:**

- Use `DataTable` for read-only lists and reports (up to six columns, single-row selection, no inline editing).
- Use `RecordTable` for editable records, typed columns (`text`, `number`, `currency`, `url`, `person`, `tag`, `date`, `boolean`), multi-row selection, column filters, optional totals, and squadmate-driven `agent` columns. Template: [Products](https://tensquads-ui-preview.moe-678.workers.dev/templates/products).

`RecordTable` uses the Calm look (PLAN.md D54), with comfortable and compact densities. See the [component reference](https://tensquads-ui-preview.moe-678.workers.dev/components/RecordTable#props) for its visual rules, thumbnail, status and currency props, and unified Card head composition.

`RecordTable` rules (`PLAN.md` D54, Calm look):

- Two densities: `comfortable` (default, 56 px `--ts-space-14` rows, 40 px thumbnails, two-line first-column names) and `compact` (36 px rows, 24 px thumbnails, one-line names), switched in the Columns menu or controlled via `density`.
- Row hairlines in `--ts-border-subtle` only; no column lines. Soft `--ts-surface-secondary` header band with rounded inline ends, muted 14 px labels, and sort arrows on the sorted column and header hover.
- No semibold text inside the table. Only a tag column marked `status: true` uses a `Badge`; other tag columns are plain text, with warning and danger values in coloured text.
- Move repeating currency units to the header with `currencyInHeader: true` (`Price · SAR`, `السعر · ر.س.`) so cells show numbers only.
- Boolean cells show a muted check for yes and nothing for no at rest; the checkbox appears on row hover and on the active cell.
- No active-cell ring at rest; the 2 px `--ts-ring` box shows after clicking a cell or entering the grid by keyboard.
- Totals are quiet (no band) and off by default unless the host or person enables an aggregate.
- Sit the table in a raised `Card` with one rounded search-and-filter bar (`.ts-rt-head` / `.ts-rt-bar`) and a `--ts-space-3` gap above the header band. Place the page's primary action in the `PageHeader`, never flush against the table.
- Responsive bar and inset: at 640 px (40rem) and below, the search field takes its own row above the view picker, Filter and Columns, the pinned first column caps at 184 px beside the 40 px checkbox column, and the table runs to the card edges; above 640 px, the table keeps a `--ts-space-4` inline inset on both sides.

### 4.3 Detail

Reference: [AgentDetail.dc.html](/design/screens/AgentDetail.dc.html), [AgentImages.dc.html](/design/screens/AgentImages.dc.html). Live: [/dashboards/admin?view=images](https://tensquads-ui-preview.moe-678.workers.dev/dashboards/admin?view=images) (list with a selected item).
Templates: [List and detail](https://tensquads-ui-preview.moe-678.workers.dev/templates/list-detail) and [App shell for detail pages](https://tensquads-ui-preview.moe-678.workers.dev/templates/app-shell#detail-pages)

Use List and detail when selecting a table row should keep the list in view. At 1024 px and above, put the detail beside the table and make it sticky. Below 1024 px, open it as a bottom sheet.

```
| Sidebar | back link                                         |
|         | PageHeader with Squadmate                         |
|         | Card full width: summary + progress               |
|         | 4 small stats                                     |
|         | Card (main)              | Card (side)            |
|         | Card full width (history)                         |
```

| Region | Component | Spacing |
|---|---|---|
| Back link and title | A ghost `Button` back link, then `PageHeader`. On an agent detail, a `Squadmate` sits before the title. | `--ts-space-6` after |
| Summary | One full-width `Card` | `--ts-space-4` (built) |
| Key numbers | `StatTile` row in `ts-stat-grid` | `--ts-space-4` |
| Main and side | Two Cards, 3:2 (`dashboard-grid--3-2`). The side column is a stack of Cards with gap `--ts-space-4` (`styles.css` `.dashboard-stack`). | `--ts-space-4` |
| Facts | A `dl` grid: labels `--ts-text-secondary`, values `--ts-text-emphasis`, identifiers in `--ts-font-mono` (`templates/list-detail/list-detail.css` `.template-detail-rows`) | — |
| Actions | One solid `Button` and one `soft` Button, gap `--ts-space-2`, `--ts-space-4` above (`styles.css` `.dashboard-actions`) | — |

### 4.4 Settings and forms

Reference: [Rules.dc.html](/design/screens/Rules.dc.html) (in-app settings) and [SignIn.dc.html](/design/screens/SignIn.dc.html) (public sign-in form). See the live settings template below and the components at [/components/Form](https://tensquads-ui-preview.moe-678.workers.dev/components/Form), [/components/Field](https://tensquads-ui-preview.moe-678.workers.dev/components/Field), [/components/Switch](https://tensquads-ui-preview.moe-678.workers.dev/components/Switch).
Template: [Settings](https://tensquads-ui-preview.moe-678.workers.dev/templates/settings)

```
| Sidebar | PageHeader                                 |
|         | Card full width: list of rules             |
|         | Card (new rule form)  | Card (limits)      |
```

| Region | Component | Spacing |
|---|---|---|
| Title row | `PageHeader` | `--ts-space-6` after |
| Existing items | One Card with one row per item and a `Switch` or `Menu` per row | `--ts-space-4` |
| Edit form | A Card holding `Form` with `Field` rows: `Input`, `Switch`, `SegmentedControl` | `--ts-space-4` between cards |
| Save | One solid `Button` at the end of the form. Destructive actions use the `danger` variant and sit last. | — |

Public sign-in forms are not in the app shell. They use a single Card, 420 px wide (measured, [SignIn.dc.html](/design/screens/SignIn.dc.html)), centred under the logo row, padding 28 px / 32 px (measured). For multi-stage business onboarding flows, follow the [Onboarding template](https://tensquads-ui-preview.moe-678.workers.dev/templates/onboarding) (`templates/onboarding/`).

Form rules (`design/agent-ui/components/Input/README.md`, `Inspector/README.md`): inputs are soft (`--ts-input-bg` fill, no border at rest); focus adds `--ts-input-border-focus`; invalid adds `--ts-input-border-invalid`. Do not put a visible border and a fill together.

### 4.5 Chat

Reference: [Chat.dc.html](/design/screens/Chat.dc.html).
Template: [Chat](https://tensquads-ui-preview.moe-678.workers.dev/templates/chat). The layout below describes the reusable workspace template in `templates/chat/`. See the [annotated chat demo](https://tensquads-ui-preview.moe-678.workers.dev/chat) for the site layout.

```
| Sidebar | Chat surface (8fr)                   | Side panel (4fr)  |
|         |  header: Squadmate + name + action   |  hand-offs        |
|         |  ChatLog                             |                   |
|         |  suggestions + ChatComposer          |                   |
```

| Region | Component | Spacing |
|---|---|---|
| Surface | `Chat`, `--ts-surface` fill, `--ts-radius-3xl`, `--ts-border-subtle` border, `--ts-shadow-100` (`templates/chat/chat.css`) | grid gap `--ts-space-8` to the side panel |
| Header | `Squadmate` (36 px) with the agent name and role; one `soft` pill `Button` (`sm`) | padding-inline `--ts-space-5` |
| Log | `ChatLog`, padding `--ts-space-6`, gap `--ts-space-4` between turns | — |
| User turn | `ChatUserMessage`: `--ts-primary-solid` fill, `--ts-text-inverse`, max `min(85%, 36rem)` (measured, `chat.css`) | — |
| Agent turn | A 32 px `Squadmate`, then `ChatStep` rows and `ChatReply`. No bubble for the agent. | gap `--ts-space-3` |
| Working | `ChatWorking` with a 24 px squadmate in `planning` | — |
| Composer | Suggestion `Button`s (soft, pill, gap `--ts-space-2`), then `ChatComposer` | padding `--ts-space-3` / `--ts-space-6` / `--ts-space-5` |
| Side panel | Hand-offs (4fr) | — |

The library log and composer cap at 48rem (measured, `chat.css`). At 56.25rem and below the template side panel moves under the chat (measured, `templates/chat/chat.css`). The site's annotated `/chat` demo uses a compact fixed-height window with a scrolling thread and pinned composer.

### 4.6 Builder

Reference: the builder spec in `design/agent-ui/README.md` ("Layout of the builder") and `design/agent-ui/components/{Canvas,Palette,Inspector,Toolbar,MiniMap}/README.md`. There is no `.dc.html` builder screen. Live: [/nodes](https://tensquads-ui-preview.moe-678.workers.dev/nodes).
Templates: `templates/workflow-builder/` ([Workflow builder demo](https://tensquads-ui-preview.moe-678.workers.dev/nodes)) and `templates/workflows/` ([Workflows](https://tensquads-ui-preview.moe-678.workers.dev/workflows))

```
| site header: logo · nav (Nodes active) · Search · locale · theme                |
| builder bar: Nodes / workflow · status · Pause · Watch Petra build · Guide · Tidy |
| Palette |              Canvas (dot grid)       | PetraRunPanel | Inspector      |
|         |                                      |               |                |
|         |              Toolbar (bottom centre)                 |                |
```

| Region | Component | Value |
|---|---|---|
| Site header | Shared full-width header: Menu (below 1024 px), logo, navigation (`Nodes` current), Search, locale, theme. See [section 4.8](#48-gallery-site-shell) for the full shell specification. | height `--ts-space-16` (64 px), inline padding `--ts-space-6` (24 px at 1024 px and up, `--ts-space-4` below); site footer hidden (`site-layout.css`) |
| Toolbar row | Builder row under the header: breadcrumb (`Nodes / workflow`, title `--ts-text-sm-font-size` with `--ts-panel-title-font-weight`), status `Badge`, Pause/Resume, Watch Petra build (`Button` `size="sm"` `pill`, `variant="soft"` or `"solid"` when active, `<Icon name="play" size={14} />`), Guide and Tidy layout (`⌘⇧L`). Below 1024 px, the actions move into the Workflow actions overflow `Menu` (Watch Petra build first, then Pause/Resume, Guide checkbox, Tidy layout). | height `--ts-space-12` (48 px), inline padding `--ts-space-6` (`--ts-space-4` below 1024 px), `--ts-border-subtle` rule under it (`templates/workflow-builder/workflow-builder.css`) |
| Canvas | `Canvas` with `Node` (nodes with `branches` render branch ports inside `Node`) | fills the rest of the viewport; ground `--ts-canvas`, grid `--ts-dot-grid` |
| Palette | `Palette` in a floating panel | width `--ts-palette-width` + `--ts-space-4`; inline-start `--builder-panel-gutter` (24 px at 1024 px and up, 16 px below) aligned to the header gutters, top offset `--builder-panel-gap`; `--ts-panel`, `--ts-radius-2xl`, `--ts-shadow-overlay` |
| Inspector | `Inspector` | width `--ts-inspector-width`; inline-end `--builder-panel-gutter` (24 px at 1024 px and up, 16 px below) aligned to the header gutters, top and bottom `--builder-panel-gap` |
| Petra run log | `PetraRunPanel` (`aside.builder-petra-log`) showing Petra's `Squadmate`, `AgentRun` steps, Stop and Close; opens when Watch Petra build runs (closing the guide) | floats beside Inspector at `inset-block-start: var(--builder-panel-gap)`, `inset-inline-end: calc(var(--builder-inspector-width) + var(--builder-panel-gutter) + var(--ts-space-3))`, `inline-size: min(19rem, calc(100% - var(--builder-palette-width) - var(--builder-inspector-width) - 2 * var(--builder-panel-gutter) - var(--ts-space-6)))`, `max-block-size: calc(100% - 2 * var(--builder-panel-gap) - var(--ts-space-14))`, `padding: var(--ts-space-3)`, `--ts-panel`, `--ts-radius-2xl`, `--ts-shadow-overlay`; at `<= 71rem` `inset-block-start: calc(var(--builder-panel-gap) * 2 + var(--ts-control-md))`, `inset-inline-end: var(--builder-panel-gutter)` and `inline-size: min(20rem, calc(100% - 2 * var(--builder-panel-gutter)))`; at `<= 40rem` with `data-phone="true"` on `.builder-stage`, static at `order: 1`, `inline-size: auto`, `max-block-size: none`, `margin: var(--ts-space-3) var(--ts-space-4) 0` |
| Delete confirmation | `AlertDialog` with `AlertDialogBackdrop`, `AlertDialogContent`, `AlertDialogTitle`, `AlertDialogDescription` and `alert-dialog-actions` (`soft` Cancel `Button`, `danger` Confirm delete `Button` with `data-agent-confirm`) | opens when a scripted agent delete requests confirmation; Cancel or Escape cancels; backdrop clicks leave the confirmation open |
| Toolbar | `Toolbar` | bottom centre, 56 px minimum height (measured, `toolbar.css`), `--ts-toolbar-bg`, `--ts-shadow-toolbar` |
| MiniMap | `MiniMap` | bottom inline-end by default; the template uses inline-start (`templates/workflow-builder/WorkflowBuilder.tsx`) aligned to `--builder-panel-gutter`. The map appears only when the graph is larger than the view. |
| Commands | `BuilderSearch` | On builder pages, `⌘K` / `Ctrl+K` and the header Search button open the builder palette, which lists Add node, Jump to, Actions (including Add a step) and site search results. `A` focuses the Palette when not typing. |

When the canvas is shown, panels float over it without pushing it. Their inline gutter (`--builder-panel-gutter`) matches the header (`--ts-space-6` at 1024 px and up, `--ts-space-4` below), and their block offset (`--builder-panel-gap`) is `--ts-space-5`, reduced to `--ts-space-3` at 71rem and below, where the palette and inspector become sheets (measured, `templates/workflow-builder/workflow-builder.css`). Below 1024 px, the header Menu button opens the site-navigation drawer and the builder actions collapse into a Workflow actions `Menu`. On phones (`<= 40rem`), a vertical step list opens first. Graph view shows the canvas at the same breakpoint. See the [Workflow builder README](templates/workflow-builder/README.md) for the scripted Petra run, confirmation policy, shortcuts and responsive behaviour.

### 4.7 Team board

Reference: `apps/preview/.impeccable/mocks/team-board/` and `apps/preview/.impeccable/mocks/run-waterfall/`.
Template: [Team board](https://tensquads-ui-preview.moe-678.workers.dev/templates/team-board)

```
| Sidebar | PageHeader (title, AvatarStack with presence, action) |
|         | Thread (Chat, messages, AgentRun, @mention) | Live work (RunWaterfall, Timeline) |
```

| Region | Component | Spacing |
|---|---|---|
| Header | `PageHeader` with `AvatarStack` (presence dot on every avatar) and a `soft` `Button` | `--ts-space-6` after |
| Thread | `Chat` with `ChatLog`, `Avatar`, `ChatAssistantMessage` (`invokedBy` attribution and inline `AgentRun`), and `ChatComposer` with an `@mention` `Menu` | grid gap `--ts-space-4` to the live work pane |
| Live work pane | `Card` holding `RunWaterfall` for long background jobs and compact `AgentRun` cards for runs needing attention, plus a `Card` holding `Timeline` | `--ts-space-4` between cards |
| Notices | Isolated `ToastRegion`; see "Data" in `templates/team-board/README.md` | — |

At 1024 px and above, the thread and the live work pane sit side by side (`minmax(0, 1fr) minmax(20rem, 25rem)`). Below 1024 px, a `SegmentedControl` switches between `Thread` and `Live work`, and tapping a run's timeline action opens its `Timeline` in a bottom-sheet `Dialog`. Only one squadmate animates at a time (section 6).

### 4.8 Gallery site shell

The gallery shell (`apps/preview/src/components/site-shell.tsx`, `docs-layout.tsx`, `docs-nav.tsx`) is not a copyable template. Use this specification when rebuilding a gallery page's header, footer, site search, docs layout or route wiring.

#### Site header

Sticky full-width bar at `inset-block-start: 0` (`z-index: 30`), `block-size: var(--ts-space-16)` (64 px), `--ts-canvas` background and `1px solid var(--ts-border-subtle)` bottom border (`site-layout.css`). Inner grid is `1fr auto 1fr` (`auto 1fr` below 1024 px / `<= 63.9375rem`), `gap: var(--ts-space-4)` (`--ts-space-2` at `<= 79.9375rem`), inline padding `--ts-space-6` (24 px at 1024 px and up, `--ts-space-4` / 16 px below). Inside the header, `.sl-header__start` uses flex with `gap: var(--ts-space-2)` (`site-layout.css`), and `.site-nav` and `.site-controls` use flex with `gap: var(--ts-space-1)` (`design-system.css`).

| Part | Details |
|---|---|
| Skip link | `<a className="site-skip" href="#main">` — English `Skip to content`, Arabic `انتقل إلى المحتوى`. Positioned `absolute` (`z-index: 31`, `inset-block-start: var(--ts-space-2)`, `inset-inline-start: var(--site-gutter)`), hidden with `transform: translateY(-140%)`, revealed on `:focus` (`transform: none`); `padding: var(--ts-space-2)`, `--ts-surface` fill, `--ts-text-emphasis` text. |
| Brand link | `<Link to="/">` keeps the full query on the home page. From other pages it carries only the reader settings (`locale`, `dir`, `theme`). `aria-label` `Design system` (en) / `نظام التصميم` (ar). Renders `wordmark.light` (`design/logo/wordmark.svg`) and `wordmark.dark` (`design/logo/wordmark-dark.svg`, with class `theme-mark-dark`) (`alt=""`) inside `<bdi dir="ltr">` at `block-size: var(--ts-space-6)` (`--ts-space-5` at `<= 45rem`). The lockup is the doorway mark (an arch with a coral figure in it) and the word `tensquads`; the arch, the figure and the letters stand on one line (PLAN.md D85). Each image has `width="492"` and `height="112"`, so the browser reserves the width before the file loads. Below 360 px, only the mark shows: the same images at `block-size: var(--ts-space-5)`, `inline-size: calc(var(--ts-space-5) * 88 / 112)`, `object-fit: cover` and `object-position: left` in both directions; the link's accessible name does not change. Swap rule (`design-system.css`): `.theme-mark-dark` is hidden by default so `wordmark.light` shows; under `[data-theme="dark"]` or under `html:not([data-theme])` with `@media (prefers-color-scheme: dark)`, the first image (`wordmark.light`) is hidden (`display: none`) and `.theme-mark-dark` (`wordmark.dark`) shows (`display: block`). |
| Primary nav | `<nav aria-label="Primary navigation">` (`التنقل الرئيسي` in Arabic), `gap: var(--ts-space-1)`. Links in `--ts-text-sm-font-size`, `--ts-text-secondary`, padding `--ts-space-2` / `--ts-space-3` (`--ts-space-2` inline at `<= 79.9375rem`), `--ts-radius-md`; hover and `aria-current="page"` use `--ts-primary-soft` and `--ts-text-emphasis`; the current link has weight 500. Hidden below 1024 px. |
| Search button | `Button` `variant="ghost"` with its own inline search SVG (a rebuild may use the library `search` icon instead; `viewBox="0 0 24 24"`, `<circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 5 5" />`, `--ts-space-4`, `stroke-width: 1.6`), label `Search` / `بحث`, and `<kbd>⌘K</kbd>` (`padding-inline: var(--ts-space-1)`, `1px solid var(--ts-border-subtle)`, `--ts-radius-sm`, `--ts-text-secondary`, `--ts-text-xs-font-size`). At `<= 60rem` (960 px), the label and `<kbd>` are visually hidden and the button is square (`aspect-ratio: 1; padding-inline: 0`), showing only the icon. |
| Language button | `Button` `variant="ghost"` `size="sm"` with `lang={nextLocale}`. Shows the opposite language name (`العربية` on English pages, `English` on Arabic pages). Switches `locale` and sets `dir` (`rtl` for `ar`, `ltr` for `en`). |
| Theme control | `SegmentedControl` (`aria-label` `Theme` / `السمة`) with three icon items (`padding-inline: var(--ts-space-2)`, tightened to `--ts-space-1` at `<= 22.1875rem`): `light` (`Light` / `فاتحة`), `dark` (`Dark` / `داكنة`), `system` (`System` / `النظام`). Icons are inline SVGs (`viewBox="0 0 24 24"`, `--ts-space-4`, `fill: none`, `stroke: currentColor`, `stroke-width: 1.6`, round caps and joins) drawn by the gallery header. The library set has `sun`, `moon` and `search`, which a rebuild may use instead. The System glyph has no library equivalent. Keep these inline paths: Light `<path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19m0-14-1.5 1.5m-11 11L5 19m11-7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z" />`, Dark `<path d="M21 13a9 9 0 1 1-10-10 7.5 7.5 0 0 0 10 10Z" />`, System `<path d="M3 4h18v13H3zM8 21h8m-4-4v4" />`. |
| Menu button and drawer (`<= 63.9375rem`) | `Drawer` `side="start"`, `inline-size: min(100%, 20rem)`. Trigger is a `Button` `variant="ghost"` `size="sm"` (`aria-label` `Menu` / `القائمة`) with inline hamburger SVG (no library equivalent; `viewBox="0 0 24 24"`, `<path d="M4 7h16M4 12h16M4 17h16" />`, `--ts-icon-sm`, `stroke-width: 1.75`). Drawer head shows `DrawerTitle` (the active docs sidebar label on docs pages, or `Primary navigation` / `التنقل الرئيسي` on site pages) and a `soft` `sm` `DrawerClose` button (`Close` / `إغلاق`). Drawer body lists the primary nav links with padding `--ts-space-1-5` / `--ts-space-2-5`. Hover uses `--ts-ghost-hover` and `--ts-text-emphasis`; the current link uses `--ts-primary-soft`, `--ts-text-emphasis` and weight 600. On docs pages it adds a `--ts-border-subtle` bottom divider and portals the docs page's `sidebar` below it. Escape closes the drawer and returns focus to Menu. |

Primary navigation links in order:

| Path | English | Arabic | `aria-current="page"` |
|---|---|---|---|
| `/foundations` | Foundations | الأسس | Active route match |
| `/components` | Components | المكوّنات | Active route match |
| `/templates` | Templates | القوالب | Active route match |
| `/nodes` | Nodes | العُقَد | Set explicitly when `path === "/nodes"` or `path.startsWith("/nodes/")` |
| `/chat` | Chat | المحادثة | Active route match |
| `/get-started` | Get started | البدء | Active route match |

#### Site search

Outside builder pages, `⌘K` / `Ctrl+K` and the Search button open the site palette. An empty query shows these groups in order.

| Group (en / ar) | Items |
|---|---|
| `Pages` / `الصفحات` | Home / الرئيسية (`/`), Get started / البدء (`/get-started`), Foundations / الأسس (`/foundations`), Components / المكوّنات (`/components`), Templates / القوالب (`/templates`), Nodes / العُقَد (`/nodes`), Chat demo / عرض المحادثة (`/chat`), Admin dashboard / لوحة الإدارة (`/dashboards/admin`), Store owner dashboard / لوحة صاحب المتجر (`/dashboards/home`) |
| `Foundations` / `الأسس` | Design guide (`/foundations/guide`), then one item per foundation page in `foundationNames` (`/foundations/$name`) |
| `Design reference` / `مرجع التصميم` | One item per section in `referenceSections`, one per screen in `productScreens` (`/reference/screens/$id`), and one per design in `pageDesigns` (`/reference/pages/$id`) |
| `Components` / `المكوّنات` | Components in the task index (`/components/$name`) and any registered guided examples |
| `Templates` / `القوالب` | Templates in the task index and any registered stages |
| `Settings` / `الإعدادات` | Switch to Arabic / التبديل إلى العربية, Switch to English / التبديل إلى الإنجليزية, Theme: Light / السمة: فاتحة, Theme: Dark / السمة: داكنة, Theme: System / السمة: النظام |

Site search labels

| Key | English | Arabic |
|---|---|---|
| `title` | Search | البحث |
| `placeholder` | Search by name or task… | بحث باسم أو مهمة… |
| `closest` | Closest groups | مجموعات قريبة من بحثك |
| `clear` | Clear search | مسح البحث |
| `navigate` | navigate | تنقّل |
| `select` | select | اختيار |
| `close` | close | إغلاق |

Typing ranks matching names, task phrases and descriptions across the site groups. The palette announces the result count. The selected result has a preview beside the list on desktop and below it on phones. The footer shows ↑↓ to navigate, Enter to select and Esc to close.

When no results match, the palette offers the closest component groups and a Clear search button. Over the Components index, those links respect the selected component type.

On `/nodes` and its workflow routes, the builder owns the shortcut and the header Search button. The gallery renders the builder’s commands first and site results below them.

#### Site footer

Full-width on `--ts-canvas` with a `1px solid var(--ts-border-subtle)` top border, block padding `--ts-space-6`, inline padding `--ts-space-6` (`--ts-space-4` below 1024 px), `--ts-text-sm-font-size`, `--ts-text-secondary`. `.site-footer__inner` and `.site-footer nav` use flex wrap (`align-items: center`, `gap: var(--ts-space-3) var(--ts-space-6)`); `.site-footer__inner` sets `justify-content: space-between`, and footer links inherit colour with no underline at rest, underlining on `:hover` with `text-underline-offset: var(--ts-space-1)` (`design-system.css`). Hidden on builder pages (`/nodes` and `/nodes/*`) so the canvas fills the viewport (`site-shell--builder`, `block-size: 100dvh; min-block-size: 38rem`).

- Left copy: `tensquads · Design system` (en) / `tensquads · نظام التصميم` (ar).
- Navigation (`aria-label` `Project resources` / `موارد المشروع`), links in order:

| Target | English | Arabic |
|---|---|---|
| `https://github.com/moeghashim/tensquads-ui` | GitHub | GitHub |
| `/get-started` (with search) | Get started | البدء |
| `/llms.txt` | llms.txt | llms.txt |
| `/#credits` (with search) | Credits | شكر وتقدير |
| Current page's Markdown twin (`markdownHref`, when present) | View as Markdown | عرض بصيغة Markdown |

#### Docs layout

`DocsLayout` (`apps/preview/src/components/docs-layout.tsx`) uses two grid variants:

- **Article** (with right rail): `var(--ts-side-nav-width) minmax(0, 1fr) 15rem` (248 px sidebar, fluid main, 240 px right rail).
- **Index** (no right rail): `var(--ts-side-nav-width) minmax(0, 1fr)`.

Left sidebar (`.sl-sidebar`): sticky at `inset-block-start: var(--ts-space-16)`, `block-size: calc(100vh - var(--ts-space-16))`, `overflow-y: auto`, padding `--ts-space-5` / `--ts-space-4`, `gap: var(--ts-space-3)`, `border-inline-end: 1px solid var(--ts-border-subtle)`, `--ts-canvas` background. Hidden below 1024 px (portaled into the header drawer).

Main column (`.sl-main`, `id="main"`): inline padding `--ts-space-10` (40 px) at 1280 px and up, `--ts-space-8` (32 px) at 1024–1279 px (`<= 79.9375rem`), and `--ts-space-4` (16 px) below 1024 px (`<= 63.9375rem`); block padding `--ts-space-6` top / `--ts-space-12` bottom (`--ts-space-5` / `--ts-space-10` below 1024 px); gap `--ts-space-8` (`--ts-space-6` below 1024 px). Text blocks (`.sl-prose`) cap at `--ts-content-width` (760 px).

Right rail (`.sl-rail`, 15 rem / 240 px on article pages at 1280 px and up): holds `DocsOnThisPage` (`On this page` / `في هذه الصفحة`) and `DocsAskAgentCard` (`Ask your agent` / `اطلب من وكيلك`). The rail hides at `<= 79.9375rem` (1279 px). Component pages put section links in the More menu. Other article pages show `DocsTocDisclosure` inline under the page header.

`DocsPageHeader` (`docs-nav.tsx`, `docs-pages.css`): `h1` uses `--ts-page-title-*` in `--ts-text-emphasis`; lead uses `--ts-text-lg-font-size` / `--ts-text-lg-line-height` in `--ts-text-secondary` with `margin-block: var(--ts-space-3) 0`; bottom padding `--ts-space-6` with a `1px solid var(--ts-border-subtle)` bottom rule (`.docs-page-head`). On `/workflows` and index pages that pass only `title` and `lead`, it renders no breadcrumb and no actions.

`SiblingAreasSidebar` (`aria-label` `Documentation areas` / `أقسام التوثيق`) renders flat links in order; the active area receives `aria-current="page"` (`--ts-primary-soft` fill, `--ts-text-emphasis` text, weight 600):

| Path | English | Arabic | Active when |
|---|---|---|---|
| `/get-started` | Get started | البدء | `active === "get-started"` |
| `/foundations` | Foundations | الأسس | — |
| `/components` | Components | المكوّنات | — |
| `/templates` | Templates | القوالب | — |
| `/workflows` | Workflows | مسارات العمل | `active === "workflows"` |
| `/reference/screens` | Design reference | مرجع التصميم | — |

#### What the gallery passes to the templates

- **`/workflows`** (`apps/preview/src/routes/workflows.tsx`): wraps `Workflows` in `DocsLayout` (`mainClassName="docs-main docs-main--index workflow-list"`, `SiblingAreasSidebar` with `active="workflows"`) and `DocsPageHeader` (`title`, `lead`, no breadcrumb or actions). Passes `locale` and `getHref` pointing to `/nodes/$id` with only the reader settings. Does not pass `onAction`, so only Open is enabled in each `WorkflowCard` menu; Duplicate, Publish or Unpublish, and Delete render disabled. In `apps/preview/src/routes/__root.tsx`, `workflows.css` must be imported after `site-layout.css` (and the other shell stylesheets) so its `@layer tensquads` rules for `.workflow-list` (`padding-block: var(--ts-space-8)`) and `.workflow-list p` (`margin-block: var(--ts-space-1) var(--ts-space-6)`) override `.sl-main` block padding and `.docs-page-head__lead` margin:

  ```ts
  import "../styles/site-layout.css";
  import "../../../../templates/workflows/workflows.css";
  ```
- **`/nodes` and `/nodes/<id>`** (`apps/preview/src/components/nodes/builder.tsx`): `BuilderRoute` passes `key={`${id}-${locale}-${direction}`}`, `workflow`, `locale`, `dir`, `theme`, `onTheme`, `breadcrumbLabel` (`Nodes` / `العُقَد`), `renderBreadcrumbLink` (a `<Link to="/workflows" search={readerSearch(search)}>`), `commandPalette={BuilderSearch}`, and `searchEventName="tensquads:site-search"`.

#### Builder theme storage

`site-theme.ts` and `builder.tsx` persist the builder theme under `localStorage` key `tensquads.theme`.

- **Precedence on `/nodes` and `/nodes/<id>`**: (1) explicit URL `theme` parameter, (2) saved `light` or `dark` value in `localStorage` (`tensquads.theme`), (3) OS `prefers-color-scheme: dark`. Selecting `System` in the header or opening `?theme=system` removes `tensquads.theme` from `localStorage` and follows OS changes.
- **Other pages**: use the URL theme, or follow the OS when it is absent.
- **Saving from the builder**: `onTheme(next)` calls `themePreference.set(next)` first; if it returns `false` (for example when `next` equals the stored default while a URL override differs), it falls back to `createLocalStorage("tensquads.theme").set(next)`, then updates the URL `theme` parameter with `replace: true`.

#### Where the gallery pages live

The copyable source lives in `templates/workflow-builder/` and `templates/workflows/`. The gallery route files only wire those templates into the router and shell:

- `/nodes`: `apps/preview/src/routes/nodes.index.tsx` (renders `<BuilderRoute id="support" />`)
- `/nodes/<id>`: `apps/preview/src/routes/nodes.$id.tsx` (validates `isWorkflowId(id)` and renders `<BuilderRoute id={id} />`)
- `/workflows`: `apps/preview/src/routes/workflows.tsx`
- Builder route wrapper: `apps/preview/src/components/nodes/builder.tsx`

### 4.9 Super admin

Template: [Super admin](https://tensquads-ui-preview.moe-678.workers.dev/templates/super-admin)

```
| Sidebar | PageHeader                                         |
|         | StatTile × 5, equal                                |
|         | Card 3fr (needs you)     | Card 2fr (Bars)         |
|         | Card full width (DataTable, five views)            |
```

- Every total comes from the list of stores.
- "Sales" is money that a store earns. "Plan" and "Cost" belong to the platform. Each label says which.
- Each store has one health label. Stopped and Restarting share the highest priority, followed by Over cost, Trial ends, Healthy, Trial and Paused.
- One table answers five questions. Each view sets its own columns and initial sort instead of the usual newest-first order. Switching views keeps the search.
- The table card, not the window, decides the row density. Under 1000 px the rows are compact and the row action is an icon with its full name.
- "View as owner" opens the workspace of the owner under `AccessBar`. No plan or cost of the platform shows there.

---

## 5. Type, spacing, colour, radius, shadow, motion

### Type

One family: `--ts-font-sans` (IBM Plex Sans, then IBM Plex Sans Arabic for Arabic; PLAN.md D52). Code and identifiers: `--ts-font-mono`. Each type style has five tokens: `-font-family`, `-font-size`, `-line-height`, `-font-weight`, `-letter-spacing`. Use all five together. In this guide, a name that ends in `-*` (for example `--ts-text-sm-*`) means that set of five, or that colour family.

| Use | Token style | Size / weight |
|---|---|---|
| Page title (PageHeader) | `--ts-heading-lg-*` (`page-header.css`, PLAN.md D52) | 24/28, 600 |
| Site page titles | `--ts-page-title-*` | 36/40, 590 |
| Marketing or site hero only | `--ts-heading-2xl-*` to `--ts-heading-5xl-*` | 36–72, 600 |
| Section heading in a docs page | `--ts-heading-xs-*` or `--ts-panel-title-*` | 16/24, 600 |
| Card title | `--ts-text-sm-font-size`, weight 600 (`card.css`) | 14/20 |
| PageHeader subtitle, app screen and template text (Sidebar items, card bodies, lists, forms, chat) | `--ts-text-sm-*` (subtitle in `--ts-text-secondary`) | 14/20 |
| PageHeader meta row, card subtitle, legends, footers, meta text | `--ts-text-xs-*` in `--ts-text-secondary` | 12/18 |
| Long-form docs text | `--ts-text-md-*` | 16/24 |
| Stat value | See the [StatTile sizing contract](https://tensquads-ui-preview.moe-678.workers.dev/components/StatTile) | Responsive |
| Buttons | `--ts-button-sm-*`, `--ts-button-md-*`, `--ts-button-lg-*` | 500 |
| Badges | `--ts-badge-*` | 12, 600 |
| Form labels and values | `--ts-field-label-*`, `--ts-field-value-*`, `--ts-input-text-*` | — |
| Builder chrome | `--ts-node-title-*`, `--ts-node-meta-*`, `--ts-palette-item-*`, `--ts-palette-section-*`, `--ts-branch-label-*`, `--ts-panel-description-*` | — |
| Code | `--ts-code-*` | — |

Rules: app screens and templates use the Compact scale (PLAN.md D52) — three text sizes (24, 14 and 12), apart from StatTile values, which are the largest text after the title. The site home hero and long-form docs text keep their larger sizes. Text in the app is never smaller than `--ts-text-xs-font-size` (12 px). Numbers that line up (stats, tables, counts) use `font-variant-numeric: tabular-nums`. Keep prose under 75ch (built: `design-system.css` `.reference-prose`); the chat demo lead caps at 62ch (`chat-demo.css` `.chat-hero__lead`).

Touch screens (PLAN.md D57): inside `@media (pointer: coarse)`, every text-entry control uses `--ts-text-md-font-size` (16 px) and `--ts-text-md-line-height` (24 px) so iOS Safari does not zoom the page when a field receives focus. Desktop sizes stay unchanged; standard inputs keep `--ts-input-text-*` (14 px). Single-line fields may grow taller on touch (`block-size: auto; min-block-size: var(--ts-control-lg)`) so text is never clipped. `@tensquads/ui/styles.css` already ships this rule (`packages/ui/src/styles/touch-text-fields.css`, imported by `packages/ui/src/styles/styles.css`), so an app that imports `@tensquads/ui/styles.css` adds nothing for library components. Apply the same `@media (pointer: coarse)` font-size, line-height, and minimum-height rule only to custom text-entry controls that are not library components. Keep user zoom enabled in the viewport meta: do not set `maximum-scale` or `user-scalable=no`.

### Spacing

The grid is 4 px (`--ts-space-1`).

| Where | Token |
|---|---|
| Icon to label, tight inline groups | `--ts-space-1` |
| Buttons in a row, badges in a meta row | `--ts-space-2` |
| Items in a list, nav item gap, card head to body (inset) | `--ts-space-3` |
| Between cards and rows on a page | `--ts-space-4` |
| Card padding | `--ts-space-5` |
| Page header to first row; chat template log padding | `--ts-space-6` |
| Content area padding; gap from chat template to side panel | `--ts-space-8` |
| Top of a site page | `--ts-space-12` |
| Builder panel inset | See section 4.6. |
| Fixed control heights | `--ts-control-3xs` (22) to `--ts-control-3xl` (48). Buttons: `--ts-control-sm`, `--ts-control-md`, `--ts-control-lg`. |
| Icons | `--ts-icon-xs` (14) to `--ts-icon-2xl` (24). 16 px in buttons and nav. |
| Fixed panel widths | `--ts-palette-width`, `--ts-inspector-width`, `--ts-content-width` (MiniMap specimen maximum), `--ts-header-height` |

### Colour

| Use | Token |
|---|---|
| Page ground, side navigation, content area | `--ts-canvas` |
| Cards, StatTiles, in-page surfaces (GoalCard, LiveRuns, TaskQueue, BulkGeneration, WorkflowCard, RunWaterfall, chat surface), raised controls | `--ts-surface` with 1 px `--ts-border-subtle` and `--ts-shadow-100` |
| Floating panels (Dialog, Drawer, AlertDialog, Palette, Inspector, MiniMap) | `--ts-panel` with `--ts-panel-border` (exception: Team board phone timeline bottom-sheet `Dialog` uses `--ts-surface-elevated` per its approved comp) |
| Inset areas (Card `inset` variant, ApprovalCard, avatars, code, count pills) | `--ts-surface-secondary` |
| Menus, command palette | `--ts-surface-elevated` |
| Body text | `--ts-text` |
| Titles, names, values | `--ts-text-emphasis` |
| Subtitles, meta, secondary labels | `--ts-text-secondary` |
| Placeholders, section labels, ticks | `--ts-text-tertiary` |
| Text on a solid fill | `--ts-text-inverse` |
| Disabled | `--ts-text-disabled` |
| Hairlines: subtle, default, strong | `--ts-border-subtle`, `--ts-border`, `--ts-border-strong` |
| Primary action | `--ts-primary-solid` (hover `--ts-primary-solid-hover`) |
| Secondary action | `--ts-primary-soft` (hover `--ts-primary-soft-hover`) |
| Ghost hover and press | `--ts-ghost-hover`, `--ts-ghost-active` |
| Links | `--ts-link`, `--ts-link-hover` |
| Focus ring | `--ts-ring`, 2 px outline, 2 px offset; show only for `:focus-visible`. Exception (D71): a chat box (`ChatComposer`, the onboarding Petra boxes) draws no ring while its text field has focus; its edge takes `--ts-text` at the rest width. A button inside keeps its own ring. |
| Status badge or note | `--ts-success-surface` with `--ts-success-surface-text`; the same pair for `danger`, `warning`, `caution`, `info` and `discovery` |
| Status text on a page (deltas) | `--ts-success-text`, `--ts-danger-text` |
| Status dot or icon | `--ts-success-solid`, `--ts-danger-solid`, `--ts-warning-solid`, `--ts-info-solid` |
| Destructive button | `--ts-danger-solid` |
| Workflow node families only | `--ts-tint-agent`, `--ts-tint-logic`, `--ts-tint-end`, `--ts-tint-note`, `--ts-tint-tool`, `--ts-tint-data` |
| Chart series, sparklines and chart progress bars | `--ts-chart-accent` (hover `--ts-chart-accent-hover`) for the primary data series, `--ts-chart-comparison-fill` with `--ts-chart-comparison-edge` for comparison series, and `--ts-chart-dist-*` for stepped distribution parts (`PLAN.md` D43). See the component docs for [BarChart](https://tensquads-ui-preview.moe-678.workers.dev/components/BarChart), [LineChart](https://tensquads-ui-preview.moe-678.workers.dev/components/LineChart), [Bars](https://tensquads-ui-preview.moe-678.workers.dev/components/Bars), [Distribution](https://tensquads-ui-preview.moe-678.workers.dev/components/Distribution), [ScatterPlot](https://tensquads-ui-preview.moe-678.workers.dev/components/ScatterPlot) and [StatTile](https://tensquads-ui-preview.moe-678.workers.dev/components/StatTile). |
| Modal backdrop | `--ts-backdrop` |

Do not use the raw scales (`--ts-blue-*`, `--ts-gray-*`, `--ts-pink-*` and so on) for UI. The library uses them inside components. `--ts-pink-*` is unused; keep it unused.

Choose a chart by the question:

| The question | Chart |
|---|---|
| How did a few days or hours go (up to about 14 points)? | `BarChart` |
| How did a long period go? | `LineChart` with one series |
| Are we ahead of the last period? | `LineChart` with two series: the period asked about, then the comparison, dashed |
| Who is ahead, or which amount is larger? | `Bars` |
| What are the parts of a whole? | `Distribution` |

For more than two amounts over time, use a table or two charts.

### Radius

| Use | Token |
|---|---|
| Cards, StatTiles, nodes, floating panels | `--ts-radius-2xl` |
| Chat surface | `--ts-radius-3xl` |
| Inset cards | `--ts-radius-xl` |
| Buttons (not in a header), nav items, brand tile | `--ts-radius-lg` |
| Inputs, table rows, menus, tooltips | `--ts-radius-md` |
| Textareas | `--ts-radius-sm` |
| Keyboard hints | `--ts-radius-xs` |
| Badges, pills, chips, switches, avatars, header buttons, toolbar | `--ts-radius-full` |

### Shadow

| Use | Token |
|---|---|
| Cards, StatTiles, in-page surfaces, chat surface, segmented thumb | `--ts-shadow-100` |
| Inset areas inside a card (Card `inset`, ApprovalCard, code) | none |
| Hover lift on a clickable card (WorkflowCard), chat launcher | `--ts-shadow-300` |
| Command palette | `--ts-shadow-400` |
| Menus, tooltips, floating builder panels | `--ts-shadow-overlay` with `--ts-shadow-hairline` |
| Floating toolbar | `--ts-shadow-toolbar` |
| Nodes | `--ts-shadow-node`, selected `--ts-shadow-node-selected` |
| Switch thumb, ports | `--ts-shadow-switch-thumb`, `--ts-shadow-handle` |

### Motion

Use motion to confirm an action or explain a change. Use the recipes in
`packages/ui/src/styles/motion.css`. Play each example on the
[Motion page](https://tensquads-ui-preview.moe-678.workers.dev/foundations/motion).

| Recipe | Use it for | Avoid it for |
|---|---|---|
| Press | A control that confirms a press with a 0.97 scale. Use `--ts-duration-press` and `--ts-ease-pop`. | Hover, focus, or a disabled control. |
| Icon swap | A state change such as Copy to Copied. Keep the icon and label slots the same size. Grow from 0.5 to 1 with `--ts-duration-enter` and `--ts-ease-pop`. | Actions whose meaning changes without a text or accessible name update. |
| Enter and exit | A popup or panel tied to a trigger. Use the UI SDK starting and ending states with `--ts-duration-enter` and `--ts-ease-enter` on entry, then `--ts-duration-exit` and `--ts-ease-exit` on exit. | Static page sections or timed decoration. |
| Sliding indicator | A selection that moves between adjacent controls. Use the internal layout helper with `--ts-duration-enter` and `--ts-ease-move`. | Distant or unrelated controls. |
| Reorder | Existing rows that change position. Give each row a stable ID and use the same layout helper. | Large refreshes where the old and new rows have no useful correspondence. |
| Stage handoff | A step of work that passes from one squadmate to the next, as in `BuildStatus`. The old scene fades where it was (`--ts-duration-exit`) while the new one rises, so the card is never empty. The two portraits travel on a slight curve, rows glide and the card edge moves with them, and a new row shows when its portrait arrives. Bars start empty and never run backwards. Use the internal layout helper with `--ts-duration-spring-smooth`; end within 700 ms. In reduced motion, fade everything at its final place. | A change of progress, text or scene in the same stage, or a decorative loop. |
| Drawn marks | A result that has landed. Draw the stroke once with `--ts-ease-enter`. | Waiting, errors that need immediate reading, or repeating signals. |
| Rolling digits | A count or total that has updated. Roll only changed digits and stagger them from the end with `--ts-stagger` and `--ts-ease-move`. Read the full formatted value once. | IDs or values that change too often to read. |
| Reveal once in view | A chart the reader reaches for the first time. Grow bars from their baseline with `--ts-duration-enter`, `--ts-ease-enter` and `--ts-stagger`. | Repeated scroll passes or later data refreshes. |
| Content resolve | Content replacing a skeleton in the same space. Reveal its parts with `--ts-duration-enter`, `--ts-ease-enter` and `--ts-stagger`. | Already loaded content or skeletons that change the final layout. |

Use `--ts-duration-basic` and `--ts-ease-basic` for colour feedback and short fades.
Read the system motion preference after hydration. In reduced motion, keep the
pressed colour and replace travel, scale, drawing and blur with fades. Fade
resolved content as one block. Keep the meaning and final state in both modes.
Follow the inline direction for horizontal travel so it mirrors in RTL. Only
loading and the squadmate states in section 6 can loop.

---

## 6. Squadmates

Squadmates are the drawn agents. Petra (`petra`) is the lead. Each squad role has one character, for example Pisa (orders), Kyoto (support), Rio (marketing), Zurich (finance) and Giza (inventory). The full map is `AGENT_ROLE_TO_SLUG` in `@tensquads/ui/schemas`. Use the `Squadmate` component (`@tensquads/ui/squadmates` or `@tensquads/ui/react`). Do not draw agents yourself and do not use avatars or emoji for them.

### Where they appear

| Place | Size (built) | Source |
|---|---|---|
| Side navigation, featured agent | 40 px | `Sidebar.tsx` |
| Side navigation, squad rows | 28 px | `Sidebar.tsx` |
| Chat demo header | 32 px | `routes/chat.tsx` |
| Chat demo agent turn | 30 px; 24 px at phone widths | `routes/chat.tsx`, `chat-demo.css` |
| Chat demo step rows | 24 px | `routes/chat.tsx` |
| Chat "working" row | 24 px | `routes/chat.tsx` |
| Chat launcher, ApprovalCard meta | small, inside the component | `ChatLauncher`, `ApprovalCard` |
| Agent detail header, before the title | 48 px (measured) | [AgentDetail.dc.html](/design/screens/AgentDetail.dc.html) |
| Large showcase (foundations pages) | 64 px (default) and larger | `Squadmate.md` |

Below 64 px the portrait shows the bust crop inside a round `--ts-surface-secondary` tile. At 64 px and above it shows the whole mascot as a cut-out with no tile (`PLAN.md` D56, `Squadmate.md`). State badges sit on the portrait at every size.

### States

A squadmate shows its agent loop state. Use the state that matches the agent. Labels (PLAN.md D18):

| State | English | Arabic |
|---|---|---|
| `waiting` | Waiting | بانتظارك |
| `planning` | Planning | تخطيط |
| `running` | Running skill | قيد العمل |
| `checking` | Checking | قيد التحقق |
| `done` | Done | تم |
| `sentback` | Sent back | إعادة للتعديل |
| `blocked` | Blocked | معلّق |
| `escalated` | Escalated | بانتظار قرارك |
| `dropped` | Dropped | أُلغي |
| `idle` | Idle | في استراحة |

The accessible name is the character name and the state, for example `Petra, Planning` and `بترا، تخطيط`. Pass `locale` so the name is right.

The ten-state showcase grids keep at least two cards on the last row. They use container queries, not viewport breakpoints, with a `--ts-space-3` gap. The motion page uses two columns below a container width of 42rem, four from 42rem, and five from 52rem (`apps/preview/src/styles/mascot-motion.css`). The static state grids on the mascot foundations and reference pages use two columns below 30rem and five from 30rem (`apps/preview/src/styles/design-system.css`).

### Motion (D33, D56)

- Motion is off by default. Set `animated` to turn it on.
- Whole-portrait motion moves the portrait per state (bob, sway, lean, droop, hop) and animates the state badge. Part motion and blinks are retired (D56).
- **One performer at a time.** In a list, animate only the active or focused squadmate. All others stay still.
- Energy follows the state. Calm states loop over 3–7 s. Busy states loop every 0.5–1.6 s. Only Escalated is loud. Done plays once on entry.
- At 24 px and below, only the badge moves; the portrait stays still.
- Under `prefers-reduced-motion` or `[data-ts-motion-reduced]`, nothing moves; the portrait and badge still show the state.
- The approved comp `apps/preview/.impeccable/mocks/portrait-avatars/` is the spec (`PLAN.md` D56). Live: [/foundations/mascots/motion](https://tensquads-ui-preview.moe-678.workers.dev/foundations/mascots/motion).

---

## 7. Copy

### Voice

- Plain, short and direct. Talk to the owner as "you". Name the agent who did the work ("Petra", "Kyoto").
- Sentence case for every title, label, button and badge: `Needs your approval`, `Squads and their missions`.
- No exclamation marks. No emoji. No trailing period on labels and buttons.
- Buttons are verbs or the object they open: `Approve`, `Decline`, `Roll out`, `View changelog`. Never "Click here".
- A Card subtitle says what the number means and its window: `Daily revenue`, `Last 14 days`.
- An empty state names what will fill it and the action that fills it, in one sentence.
- Identifiers keep their code form: `task-1042`, `response_schema`.

### Arabic

- Every string has an Arabic version. Write it as Arabic, not as a word-for-word translation.
- Use gender-neutral nouns for agent states (D18). Use the table in section 6. Do not use verbs that mark gender.
- Agent names have fixed Arabic spellings (for example بترا). Do not transliterate them yourself; take them from the roster (`Squadmate.md`).
- Keep identifiers, codes and keyboard hints in Latin script and isolate them (`unicode-bidi: isolate`).

### Numbers and dates

- Format numbers, money, percentages and dates with `Intl` for the locale. Do not build number strings by hand.
- Use `ar-EG-u-nu-arab` for Arabic-Indic digits and `en-US` for English. The dashboard demos and template use these locales for metrics and counts. BarChart formats Arabic chart values by default. StatTile and Card display the text supplied by the caller.
- Put units in the display string: `1.08 s`, `42.5 h`, `$19.22`.
- For metric comparisons, follow the [StatTile delta and footnote guidance](https://tensquads-ui-preview.moe-678.workers.dev/components/StatTile). Colour the delta (`--ts-success-text` or `--ts-danger-text`), not the value.

#### Arabic currency

Format SAR with `Intl.NumberFormat`. On the repository's Node version, `Intl.NumberFormat("ar", { style: "currency", currency: "SAR" })` uses Latin digits. Use the site's `ar-EG-u-nu-arab` locale to display 1250.5 as `١٬٢٥٠٫٥٠ ر.س.`. Pass the entire formatted string to the table cell and the StatTile value to preserve the currency spacing and direction marks.

```tsx
import { DataTable, StatTile } from "@tensquads/ui/react";

const sar = new Intl.NumberFormat("ar-EG-u-nu-arab", {
  style: "currency",
  currency: "SAR",
});

export function OrderAmounts({ amount, total }: { amount: number; total: number }) {
  return (
    <>
      <StatTile label="إجمالي الطلبات" value={sar.format(total)} />
      <DataTable
        caption="الطلبات"
        columns={[{ key: "amount", label: "المبلغ", align: "end" }]}
        rows={[{ id: "order-1", cells: { amount: sar.format(amount) } }]}
      />
    </>
  );
}
```

---

## 8. Right to left

- Use logical properties only: `margin-inline-start`, `padding-inline`, `inset-inline-end`, `border-start-start-radius`, `text-align: start`. Never `left` or `right`. The one exception is a position that the browser or UI SDK measures or names as a physical side, such as `--active-tab-left` or `data-side="left"`.
- Never pick a side with `:dir()`. An app build can rewrite it into a list of languages.
- Set `dir="rtl"` and `lang="ar"` on `<html>`. Components need no direction provider.
- Set `dir` on any block whose direction differs from its surroundings. For transforms, use `var(--ts-dir)` to sign a horizontal offset or `var(--ts-mirror, none)` to mirror an element. Both values follow the nearest `dir`.

What mirrors:

| Mirrors | Example |
|---|---|
| The whole shell | Sidebar on the right, content on the left ([/dashboards/home?locale=ar](https://tensquads-ui-preview.moe-678.workers.dev/dashboards/home?locale=ar)) |
| Sidebar divider | Sits on the inline-end edge of the Sidebar |
| Grids and reading order | The 3:2 row puts the 3fr card on the right |
| Time axes and sparklines | Time runs right to left (`stat-tile.css` flips the sparkline) |
| Direction icons | Back arrows, chevrons, and toolbar icons marked `data-mirror`. Menu and select item icons use the `mirror` prop (`MenuItemIcon mirror`, `SelectItemIcon mirror`), which sets `data-mirror`. |
| Workflow graphs | Flow runs right to left; inputs on the inline start (D30) |
| Chat | The user's message sits on the inline end |
| Floating corners | The chat launcher moves to the bottom left |

What does not mirror:

| Does not mirror | Why |
|---|---|
| Squadmate drawings | They are characters, not arrows |
| Node text, numbers, code | Text stays upright and reads in its own direction |
| Keyboard hints (`⌘K`) | Kept LTR and isolated (`templates/workflow-builder/workflow-builder.css` `kbd`) |
| Logos | Brand artwork: the doorway mark and lockup in `design/logo/`; the favicon is a simpler drawing for 16 and 32 px |
| Play, check and other non-directional icons | No direction |

Arabic `kbd` hints use `--ts-font-sans`, because monospace fallbacks break Arabic letter joining (`templates/workflow-builder/workflow-builder.css`).

---

## 9. Don't

These mistakes make a screen look generic, not like tensquads.

| Don't | Do |
|---|---|
| Raw hex, rgb or pixel values that a token covers | Use the `--ts-*` token. The check fails on unknown `--ts-*` names. |
| Ad-hoc shadows on cards (`0 4px 12px ...`) | Cards use `--ts-shadow-100` with a 1 px `--ts-border-subtle` line. Use the tokens in section 5. |
| A blue primary button | `--ts-primary-solid` (near-black) |
| Extra accent colours, gradients, coloured card headers | Grey surfaces. Follow the [colour roles](https://tensquads-ui-preview.moe-678.workers.dev/foundations/colour). |
| A centred hero layout on an app screen | Start-aligned PageHeader, then the stat row and card grid |
| A top bar with a logo inside the app | Sidebar plus content area on `--ts-canvas` |
| Emoji or decorative illustrations | Import icons from `@tensquads/ui/icons`. Do not draw new icons. New glyphs come from a design-system change (PLAN.md D54). Where an approved comp uses a glyph the set does not have, the template keeps that glyph as a local `aria-hidden` SVG with `currentColor` and lists it in its README. |
| Small uppercase labels above titles | The title and one subtitle line |
| Wide paragraphs across the full panel | Keep prose under 75ch |
| Custom buttons, inputs, cards or tables | `Button`, `Input`, `Card`, `DataTable` from the library |
| Two solid buttons in one card or header | One solid; the rest soft, outline or ghost |
| Charts coloured per category | Follow the chart data colour rule in `PLAN.md` D43. |
| Colour as the only signal | A word next to every colour |
| Nested cards or two charts in one card | One question per card |
| `left`, `right`, `margin-left` | Logical properties |
| Squadmates all moving at once | One performer at a time |
| Exclamation marks, Title Case | Sentence case, calm voice |
