# Team board

People and squadmates in one live thread, with presence in the header, inline `AgentRun` cards, an `@mention` composer and a live work pane showing `RunWaterfall` jobs and run timelines.

## What it shows

A transport-agnostic collaborative workspace wrapped in `AppShell` where people and squadmates share one live thread beside a Live work pane containing a `RunWaterfall` timeline, attention `AgentRun` cards and a chronological `Timeline`. Follows the [Team board layout](../../DESIGN.md#47-team-board).

## Files

- `TeamBoard.tsx` — Renders `TeamBoard`, `TeamBoardProps`, plain-data types and `createTeamBoardSampleData`; client file (`"use client"`, can be rendered directly from a Next.js App Router server page).
- `team-board.css` — Split thread and live-work grid, message layout, `66ch` message measure, phone switcher and timeline bottom-sheet styles; stylesheet, not a client file.

## Copy it

Copy `templates/team-board/` and its sibling folder `templates/app-shell/` into your app, keeping both folders beside each other. `TeamBoard` renders `AppShell` internally; do not wrap it in another shell. Import both stylesheets after the library styles following the [consumer stylesheet setup](../../README.md#styles-locale-and-theme):

```css
@import "../app-shell/app-shell.css";
@import "./team-board.css";
```

## Data

Sample English and Arabic board data lives in `templates/team-board/TeamBoard.tsx` (`createTeamBoardSampleData`). `TeamBoard` is transport-agnostic and accepts plain data via `TeamBoardProps`:

- `locale`: `"en" | "ar"` (defaults to `"en"`).
- `links`: `AppShellProps["links"]` for workspace navigation routes.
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

## Layout

- Desktop (`>= 1024px`): two-column grid (`minmax(0, 1fr) minmax(20rem, 25rem)`) placing the thread beside the Live work pane; message prose caps at `66ch` (`templates/team-board/team-board.css`).
- Below `1024px`, `templates/team-board/team-board.css` uses a single-column grid (`minmax(0, 1fr)`), and `templates/team-board/TeamBoard.tsx` switches between Thread and Live work with a `SegmentedControl`; opening a run's Timeline shows a bottom-sheet `Dialog`. The separate viewport query at `<= 47.5rem` (`760px`) only reduces log padding to `--ts-space-4` (`templates/team-board/team-board.css`).

## Motion and reduced motion

Only the active running `Squadmate` animates (one performer at a time, PLAN.md D33). Buttons use `--ts-duration-press` (100 ms); the `@mention` `Menu` and mobile timeline `Dialog` enter with `--ts-duration-enter` (240 ms). Under `prefers-reduced-motion: reduce`, squadmates stay still, waterfall growth stops and transitions fade.

## Right to left

Set `lang="ar" dir="rtl"` on `<html>` and pass `locale="ar"`. The `Sidebar`, thread alignment, `RunWaterfall` time axis, directional icons and Arabic-Indic numbers mirror automatically.

## Accessibility

- `ChatLog` is keyboard-focusable (`tabIndex={0}`) for scrolling; sample notices announce through `ToastRegion`.
- Typing `@` or pressing the `@` button opens the library `Menu`: use ArrowDown/ArrowUp to move, Enter to insert and Escape to close; selecting a member returns focus to the composer after the inserted mention and space.
- `RunWaterfall` supports arrow navigation, ArrowRight/ArrowLeft (mirrored in RTL) to unfold and fold nested steps, Enter/Space to open step details and Escape to close them.
- `Timeline` supports arrow navigation; on phones, Escape closes the timeline bottom sheet and returns focus to the trigger.
