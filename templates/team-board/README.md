# Team board

People and squadmates in one live thread, with presence in the header, inline `AgentRun` cards, an `@mention` composer, and a live work pane showing `RunWaterfall` jobs and run timelines.

Follows the [Team board layout](../../DESIGN.md#47-team-board) and the approved comps in `apps/preview/.impeccable/mocks/team-board/` and `apps/preview/.impeccable/mocks/run-waterfall/`.

## Install and style

```sh
npm install github:moeghashim/tensquads-ui#<commit-sha>
```

Copy [TeamBoard.tsx](./TeamBoard.tsx), [team-board.css](./team-board.css), and the [AppShell template](../app-shell/README.md). Keep the two template folders beside each other. Import both template styles after the library styles.

Follow the [consumer stylesheet setup](../../README.md#styles-locale-and-theme), then add the template styles:

```css
@import "../app-shell/app-shell.css";
@import "./team-board.css";
```

Set `lang` and `dir` on `<html>`. For Arabic, pass `locale="ar"` and set `lang="ar" dir="rtl"`. Set `data-theme="light"` or `data-theme="dark"` to choose a theme.

`TeamBoard.tsx` is a client file (`"use client"`). A Next.js App Router server page can render it directly.

## Connect your data and actions

The template takes plain data and emits actions. It knows nothing about a server or transport.

- Pass `members`, `messages`, `runs`, and `jobs` to replace the English and Arabic sample data.
- `AvatarStack` in the header shows a presence dot on every avatar with an overflow count.
- Squadmate messages use `ChatAssistantMessage` with `invokedBy` (for example `Pisa` with `via Moe`, or `بيزا` with `عبر مو`) and attach an `AgentRun` card.
- Bind `onPost`, `onReply`, `onReact`, `onMention`, `onRunAction`, `onJobAction`, and `onBoardRules` to send commands to your backend.
- At 1024 px and above, the live work pane sits beside the thread with `RunWaterfall` for long jobs, compact `AgentRun` cards for runs needing attention, and the selected run's `Timeline`.
- Below 1024 px, a `SegmentedControl` switches between `Thread` and `Live work`. Tapping a run's `Timeline` action opens its timeline in a bottom sheet.
- Built-in sample data displays action notices through an isolated `ToastRegion`. When any data is supplied, the host reports action outcomes. Ship has no Undo action.
- `onPost` receives the distinct member IDs selected through the mention menu in `mentions`. Typing a name without selecting it does not add an ID. Matching and highlighting use the supplied member names, including names with spaces.

Mentions are plain text: if two members share the exact same display name, editing the text can make them ambiguous; use a rich mention editor if your app needs that.

## Keyboard use

- Type `@` or activate the `@` button in the composer to open the library `Menu`. Use `ArrowDown` and `ArrowUp` to move between members, `Enter` to insert the mention, and `Escape` to close the menu. Selecting a member returns focus to the composer, with the caret after the inserted mention and space.
- `ChatLog` is focusable (`tabIndex={0}`) for keyboard scrolling.
- `RunWaterfall` supports arrow navigation, `ArrowRight` / `ArrowLeft` (mirrored in RTL) to unfold and fold nested steps, `Enter` or `Space` to open step details, and `Escape` to close them.
- `Timeline` supports arrow navigation between events. On phones, `Escape` closes the timeline bottom sheet and returns focus to the trigger.
