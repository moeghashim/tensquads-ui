# Squadmate

Import `Squadmate` and the `SquadmateProps` type from `@tensquads/ui/squadmates` or `@tensquads/ui/react`. The component renders an accessible v2 portrait image of a tensquads agent in an Agent loop state with optional whole-portrait motion (PLAN.md D56). It accepts an `agent` slug, an `AgentState`, a square pixel `size` (default `64`), a `locale` for the accessible name (default `en`), and `animated` (default `false`). The image is not interactive and is not in the tab order.

`Squadmate` renders an `<img>` with `width`, `height`, and a 1× and 2× `srcSet` from the synced WebP portrait crops shipped in `@tensquads/ui`:

- Below 64 px: the bust crop (`64` and `128` px WebP), clipped to a round tile in `--ts-surface-secondary` with a subtle hairline ring.
- At 64 px and up: the full mascot cut-out (`160` and `320` px WebP) with no tile.

The state badge sits on the portrait for states that carry one (`planning`, `done`, `blocked`, `escalated`, and `dropped`), using the library's status tokens and the same shapes at every size.

## Motion

Above 24 px, an animated portrait gives a short spring impulse when its state changes. At 64 px and above, pointer movement tilts the animated portrait with a smooth spring on non-touch devices.

Set `animated` to play whole-portrait motion for the current state. Import `@tensquads/ui/styles.css` for the layout, badge, and motion styles. Changing `state` restarts the motion immediately. The host owns crossfades between states and pausing motion off-screen or in hidden tabs. `done` plays once on entry. `sentback` droops once, then loops a quiet sigh.

In a list, animate only the active or focused squadmate (PLAN.md D33). At 24 px and below, only the state badge moves while the portrait stays still. With `prefers-reduced-motion: reduce` or `[data-ts-motion-reduced]`, the portrait and badge show the state and all motion stops. See the [Mascot motion guide](https://tensquads-ui-preview.mohanadgh.workers.dev/foundations/mascots/motion) for examples and timings.

The component takes a character slug such as `petra`. The roster APIs in `@tensquads/ui/squadmates` use role IDs such as `master`. Use `AGENT_ROLE_TO_SLUG` and `AGENT_SLUG_TO_ROLE` from `@tensquads/ui/schemas` to convert between them. That entry also exports `AgentRoleSchema`, `AgentSlugSchema`, and `AgentStateSchema` with their inferred types.

`SQUADMATES` contains the roster. `AGENT_LOOP_STATES` contains the loop states; `SquadmateDrawState` also includes `idle`.

Use `characterName(imageId)` and `shownRoleTag(imageId)` from `@tensquads/ui/squadmates` when working with role IDs (such as `"market"` or `"master"`):

- `characterName(imageId)` returns the English character name (for example `"Machu"`) or `null` for an unknown role ID.
- `shownRoleTag(imageId)` returns the public English role tag to show next to the character name (for example `"Market researcher"`), or `null` for `"master"` (Petra's internal `"Master"` tag is never shown on screens) and unknown IDs. Pair `shownRoleTag` with `characterName` (or `squadmateCharacterName`) whenever a screen displays a squadmate's role; supply your own lead label when `shownRoleTag` returns `null` for Petra, and provide localized role strings for Arabic screens.

**Deprecated exports:** `squadmateMarkup(imageId, state, size)`, `SQUADMATE_PARTS`, and `SQUADMATE_CSS` remain exported from `@tensquads/ui/squadmates` for compatibility and are marked `@deprecated`. The library no longer uses them. `squadmateMarkup` still throws `UnknownSquadmateError` for an unknown role ID and `UnknownSquadmateStateError` for an unknown state.

The image name contains the localized character name and state. For example, English `Petra, Planning` and Arabic `بترا، تخطيط`.

Use `squadmateCharacterName(agent, locale?)` from `@tensquads/ui/react` to get the localized character name for an `AgentSlug` (`locale` defaults to `"en"`):

```tsx
import { squadmateCharacterName } from "@tensquads/ui/react";

const labelEn = squadmateCharacterName("machu", "en"); // "Machu"
const labelAr = squadmateCharacterName("machu", "ar"); // "ماتشو"
```

Arabic names follow the website copy in `tensquads-website/src/components/home/copy.ar.ts`. English names follow its `copy.en.ts` entries and match the roster. Arabic state labels follow PLAN.md D18.

OpenUI is useful when an agent needs to include an identified squadmate image in a generated response. The definition exposes the same props and validates them with shared schemas.

Use `Squadmate(agent, state, size?, locale?, animated?)`. When `locale` is omitted, the adapter uses `OpenUILocaleContext`, then `"en"`.

## Server rendering

Client-only Vite and webpack 5 hosts need no setup. Server-rendered hosts should serve the portrait crops from a public path and wrap the application in `SquadmatePortraits` (PLAN.md D59):

1. Run the `tensquads-ui` CLI to copy all shipped WebP portrait crops into your public folder:

```sh
npx tensquads-ui copy-portraits public/squadmates/portraits
```

The crops live in `node_modules/@tensquads/ui/packages/ui/dist/squadmates/portraits/` (also exported as `@tensquads/ui/squadmates/portraits/*`). Run `tensquads-ui copy-portraits public/squadmates/portraits` again after every `@tensquads/ui` upgrade, for example from a `postinstall` or `predev` script in `package.json`.

2. Wrap the app in `SquadmatePortraits` from `@tensquads/ui/squadmates` or `@tensquads/ui/react`:

```tsx
import { SquadmatePortraits } from "@tensquads/ui/squadmates";

export function App({ children }: { children: React.ReactNode }) {
  return <SquadmatePortraits baseUrl="/squadmates/portraits">{children}</SquadmatePortraits>;
}
```

Use the same `baseUrl` on the server and during browser hydration. Inside `SquadmatePortraits`, every `Squadmate` (including ones rendered by `Avatar`, `Sidebar`, `TaskQueue`, and OpenUI streams) builds `<baseUrl>/<agent>-<crop>-<size>.webp`, so the server and browser render the same `src` and `srcSet` with no hydration mismatch. Trailing slashes on `baseUrl` are normalized.
