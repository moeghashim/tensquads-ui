# Squadmate

Import `Squadmate` and the `SquadmateProps` type from `@tensquads/ui/squadmates` or `@tensquads/ui/react`. The component renders an accessible v2 portrait image of a tensquads agent in an Agent loop state with optional CSS motion or a lazy-loaded 3D rig at 64 px and above. It accepts an `agent` slug, an `AgentState`, a square pixel `size` (default `64`), a `locale` for the accessible name (default `en`), and `animated` (default `false`). The image stays out of the tab order. Provide buttons for any essential stage actions.

```tsx
import { Squadmate } from "@tensquads/ui/react";

export function LeadPortrait() {
	return <Squadmate agent="petra" state="planning" size={96} locale="en" />;
}
```

`Squadmate` renders an `<img>` with `width`, `height`, and a 1× and 2× `srcSet` from the synced WebP portrait crops shipped in `@tensquads/ui`:

- Below 64 px: the bust crop (`64` and `128` px WebP), clipped to a round tile in `--ts-surface-secondary` with a subtle hairline ring.
- At 64 px and up: the full mascot cut-out (`160` and `320` px WebP) with no tile.

The state badge sits on the portrait for states that carry one (`planning`, `done`, `blocked`, `escalated`, and `dropped`), using the library's status tokens and the same shapes at every size.

## Props

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `agent` | `"petra" \| "pisa" \| "kyoto" \| "rio" \| "zurich" \| "giza" \| "machu" \| "angkor" \| "delphi" \| "sydney" \| "greenwich" \| "alexandria" \| "venice"` | Yes | — | Which squadmate. |
| `state` | `"blocked" \| "checking" \| "done" \| "dropped" \| "escalated" \| "idle" \| "planning" \| "running" \| "sentback" \| "waiting"` | Yes | — | Loop state; sets the badge and accessible name. |
| `size` | `number` | No | `64` | Square size in pixels. |
| `locale` | `"en" \| "ar"` | No | `"en"` | Language of the accessible name. |
| `animated` | `boolean` | No | `false` | Turns on CSS motion or the 3D rig at 64 px and above. |
| `action` | `"walk" \| "run" \| "jump" \| "wave"` | No | — | `"walk" \| "run" \| "jump" \| "wave"` on the 3D stage. |
| `interactive` | `boolean` | No | `false` | Cursor tracking and click-to-walk. |
| `showSkeleton` | `boolean` | No | `false` | Shows the rig. |
| `speed` | `number` | No | `1` | Playback speed; `0` pauses. |
| `blendDuration` | `number` | No | `0.24` | Crossfade between rig animations, in seconds. |

`AgentSlug` is `"alexandria" | "angkor" | "delphi" | "giza" | "greenwich" | "kyoto" | "machu" | "petra" | "pisa" | "rio" | "sydney" | "venice" | "zurich"`. `AgentState` is `"blocked" | "checking" | "done" | "dropped" | "escalated" | "idle" | "planning" | "running" | "sentback" | "waiting"`.

### SquadmateModels

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `children` | `ReactNode` | Yes | — | Scene that uses the models. |
| `baseUrl` | `string` | No | — | Folder of `<slug>.glb` files. Without it the built-in rigs are used. |

### SquadmatePortraits

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `baseUrl` | `string` | Yes | — | Public folder of the portrait crops. |
| `children` | `ReactNode` | Yes | — | App that uses them. |

## Motion

Import `@tensquads/ui/styles.css` for layout, badges and motion. With `animated` off, every size shows the WebP portrait. With `animated` on, the size selects the renderer.

- Below 64 px, CSS moves the WebP bust. At 24 px and below, only the badge moves.
- At 64 px and above, the browser lazy-loads Three.js and fades from the full WebP portrait to a 3D clay rig after its first frame. All instances share one WebGL context. Each scene draws to its own canvas and blends between states as `state` changes.

Server rendering always produces the WebP portrait. The portrait remains visible if WebGL 2 is unavailable or the scene fails to load. With `prefers-reduced-motion: reduce` or a `[data-ts-motion-reduced]` ancestor, the scene stays off and the portrait and badge stay still.

Animate only the active or focused squadmate in a list. Try the [interactive 3D stage](https://tensquads-ui-preview.moe-678.workers.dev/foundations/mascots/motion) to compare actions and states.

## 3D stage controls

These optional React props affect the 3D scene. The accessible name and badge still follow `state`.

- `action` selects `"walk"`, `"run"`, `"jump"` or `"wave"`. Clear it to follow the agent state again.
- `interactive` enables cursor tracking and click-to-walk on the ground plane. It defaults to `false`.
- `showSkeleton` displays the rig for inspection. It defaults to `false`.
- `speed` multiplies playback speed. Use `1` for normal speed (the default), `0.5` for half speed or `0` to pause.
- `blendDuration` sets the crossfade in seconds. It defaults to `0.24`.

## Custom models

Wrap the scene in `SquadmateModels` and serve a binary glTF file at `<baseUrl>/<slug>.glb` for each mascot you want to replace. This example requests `/squadmates/models/petra.glb`.

Each of the 13 mascots has a built-in procedural clay rig. It appears while the file loads and stays in use if the file is missing or invalid. Omit the provider to use the built-in rigs without requesting model files. Configure WebP URLs separately with `SquadmatePortraits`.

## Names and OpenUI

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

export const labelEn = squadmateCharacterName("machu", "en"); // "Machu"
export const labelAr = squadmateCharacterName("machu", "ar"); // "ماتشو"
```

Arabic names follow the website copy in `tensquads-website/src/components/home/copy.ar.ts`. English names follow its `copy.en.ts` entries and match the roster. Arabic state labels follow PLAN.md D18.

OpenUI is useful when an agent needs to include an identified squadmate image in a generated response. The OpenUI definition validates the portrait props with shared schemas. Stage controls are React-only.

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
