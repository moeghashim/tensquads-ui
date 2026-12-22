# Team board

People and squadmates in one live thread, with presence in the header, inline `AgentRun` cards, an `@mention` composer and a live work pane showing `RunWaterfall` jobs and run timelines.

## What it shows

Stage guides: [Thread](#thread), [Live work](#live-work).

A transport-agnostic collaborative workspace wrapped in `AppShell` where people and squadmates share one live thread beside a Live work pane containing a `RunWaterfall` timeline, attention `AgentRun` cards and a chronological `Timeline`. Follows the [Team board layout](../../DESIGN.md#47-team-board).

### Thread

- Files: `TeamBoard.tsx` in `templates/team-board/` and `../app-shell/AppShell.tsx`. Copy both folders side by side.
- Data: Use `createTeamBoardSampleData(locale)` for members, messages, runs and jobs. Link mentions to member IDs and inline cards to run IDs.
- Styles: Load `../app-shell/app-shell.css` then `team-board.css` after the library styles.
- Public imports: Use `Chat`, `ChatLog`, `ChatAssistantMessage`, `ChatComposer`, `Avatar`, `AgentRun`, `Menu` and `ToastRegion` from `@tensquads/ui/react`, `Icon` from `@tensquads/ui/icons` and `Locale` from `@tensquads/ui/schemas`.
- State: Render `TeamBoard`. The phone tab starts on `thread`. Keep the draft, reply target, mention ranges and selected member IDs together. Connect `onPost` and `onReply` to the host for real messages.
- Checks: At 390 px choose a mention with the arrow keys and Enter. Continue typing and send. Check the message and the run action notice. Switch to Live work and back.

### Live work

- Files: `TeamBoard.tsx` in `templates/team-board/` and `../app-shell/AppShell.tsx`. Copy both folders side by side.
- Data: Use jobs, runs and messages from `createTeamBoardSampleData(locale)`. Exclude inline runs from the attention list. Keep the job’s step IDs stable.
- Styles: Load `../app-shell/app-shell.css` then `team-board.css` after the library styles. Keep the timeline sheet inside the phone viewport.
- Public imports: Use `RunWaterfall`, `AgentRun`, `Timeline`, `SegmentedControl`, `Dialog` and their parts from `@tensquads/ui/react`, `Icon` from `@tensquads/ui/icons` and `Locale` from `@tensquads/ui/schemas`.
- State: Render `<TeamBoard initialMobileTab="work" />` from the template to open Live work on phones. Desktop shows both panes. Keep the selected run ID and sheet state local. Route step actions through `onJobAction`.
- Checks: At 390 px check that the waterfall opens first. Select a step with Enter. Open a run timeline and press Escape to restore focus to its trigger. Check both panes at desktop width.

## Files

- `TeamBoard.tsx` — Renders `TeamBoard`, `TeamBoardProps`, plain-data types and `createTeamBoardSampleData`; client file (`"use client"`, can be rendered directly from a Next.js App Router server page).
- `team-board.css` — Split thread and live-work grid, message layout, `66ch` message measure, phone switcher and timeline bottom-sheet styles; stylesheet, not a client file.

## Copy it

Copy `templates/team-board/` and its sibling folder `templates/app-shell/` into your app, keeping both folders beside each other. `TeamBoard` renders `AppShell` internally; do not wrap it in another shell. Import both stylesheets after the library styles following the [consumer stylesheet setup](../../README.md#styles-locale-and-theme):

```css
@import "../app-shell/app-shell.css";
@import "./team-board.css";
```

The page:

```tsx
import { TeamBoard } from "./TeamBoard";

export default function Page() {
	return <TeamBoard locale="en" />;
}
```

## Data

Sample English and Arabic board data lives in `templates/team-board/TeamBoard.tsx` (`createTeamBoardSampleData`). `TeamBoard` is transport-agnostic and accepts plain data via `TeamBoardProps`:

- `locale`: `"en" | "ar"` (defaults to `"en"`).
- `links`: `AppShellProps["links"]` for workspace navigation routes.
- `title`: `string` (optional; defaults to `"Team board"` in English and `"لوحة الفريق"` in Arabic).
- `subtitle`: `string` (optional; defaults to `"Order fulfillment and background jobs in one thread."` in English and `"تنفيذ الطلبات ومهام الخلفية في محادثة واحدة."` in Arabic).
- `threadTitle`: `string` (optional; defaults to `"Order fulfillment"` in English and `"تنفيذ الطلبات"` in Arabic).
- Optional `initialMobileTab` selects the first phone tab. It defaults to `"thread"`. The gallery uses `"work"` for Live work. People can switch tabs at any time.
- `members`: `readonly TeamBoardMember[]` (people and squadmates with presence status).
- `messages`: `readonly TeamBoardMessage[]` (messages with optional `invokedBy`, reactions and inline `AgentRun`).
- `runs`: `readonly TeamBoardRun[]` (attention runs with timeline events).
- `jobs`: `readonly TeamBoardJob[]` (multi-lane `RunWaterfall` jobs).
- Action callbacks: `onPost`, `onReply`, `onReact`, `onMention`, `onRunAction`, `onJobAction` and `onBoardRules`.

When sample data is used, action notices appear in an isolated `ToastRegion`; when host data is supplied, the host reports outcomes. `onPost` receives distinct member IDs chosen from the mention menu in `mentions`.

## Components used

- `Sidebar` (via `AppShell`) — workspace navigation and online squad list.
- `PageHeader` — board title, subtitle, `AvatarStack` presence summary and Board rules action.
- `Avatar`, `AvatarStack` — person and squadmate avatars with live presence dots and overflow count.
- `Chat` — shared message stream with `@mention` composer and `ChatAssistantMessage` `invokedBy` labels.
- `AgentRun` — inline step-by-step run cards in messages and the attention queue.
- `RunWaterfall` — multi-lane timeline for long background jobs with playhead and step details.
- `Timeline` — chronological event log for the selected run.
- `SegmentedControl`, `Dialog` — phone switcher between Thread and Live work, and bottom-sheet `Dialog` for run timelines.
- `Card`, `Badge`, `Button`, `Menu`, `Toast` — structured panels, state badges, actions, `@mention` picker and sample notices.
- `Icon` (`@tensquads/ui/icons`) — `close` glyph (`14px`) for dismissing the reply bar and phone timeline sheet.

### Hand-built local glyphs

`BoardIcon` in `TeamBoard.tsx` draws four `aria-hidden="true"` inline SVGs on a `viewBox="0 0 16 16"` grid with `fill="none"`, `stroke="currentColor"`, `strokeWidth="1.6"`, and `strokeLinecap="round"` (plus `strokeLinejoin="round"` on `at`, `reply`, and `timeline`). Each glyph below comes from the approved Team board comp and has no library equivalent yet:

- `sliders` — three horizontal slider rails with filled `currentColor` knobs (Board rules button).
- `at` — `@` symbol (composer mention button).
- `reply` — curved reply arrow (message Reply button).
- `timeline` — vertical rail with three horizontal event bars (Timeline trigger on messages and runs).

## Layout

- Desktop (`>= 1024px`): two-column grid (`minmax(0, 1fr) minmax(20rem, 25rem)`) placing the thread beside the Live work pane; message prose caps at `66ch` (`templates/team-board/team-board.css`).
- Below `1024px`, `templates/team-board/team-board.css` uses a single-column grid (`minmax(0, 1fr)`), and `templates/team-board/TeamBoard.tsx` switches between Thread and Live work with a `SegmentedControl`; opening a run's Timeline shows a bottom-sheet `Dialog`. The phone timeline sheet (`.template-board__sheet`) intentionally sets `background: var(--ts-surface-elevated)` instead of `Dialog`'s default `--ts-panel`, matching the approved Team board comp so the sheet lifts above the page surface. The separate viewport query at `<= 47.5rem` (`760px`) only reduces log padding to `--ts-space-4` (`templates/team-board/team-board.css`).

## Motion and reduced motion

Only the active running `Squadmate` animates (one performer at a time, PLAN.md D33). Buttons use `--ts-duration-press` (100 ms); the `@mention` `Menu` and mobile timeline `Dialog` enter with `--ts-duration-enter` (240 ms). Under `prefers-reduced-motion: reduce`, squadmates stay still, waterfall growth stops and transitions fade.

## Right to left

Set `lang="ar" dir="rtl"` on `<html>` and pass `locale="ar"`. The `Sidebar`, thread alignment, `RunWaterfall` time axis, directional icons and Arabic-Indic numbers mirror automatically.

## Accessibility

- `ChatLog` is keyboard-focusable (`tabIndex={0}`) for scrolling; sample notices announce through `ToastRegion`.
- Typing `@` or pressing the `@` button opens the library `Menu`: use ArrowDown/ArrowUp to move, Enter to insert and Escape to close; selecting a member returns focus to the composer after the inserted mention and space.
- `RunWaterfall` supports arrow navigation, ArrowRight/ArrowLeft (mirrored in RTL) to unfold and fold nested steps, Enter/Space to open step details and Escape to close them.
- `Timeline` supports arrow navigation; on phones, Escape closes the timeline bottom sheet and returns focus to the trigger.
