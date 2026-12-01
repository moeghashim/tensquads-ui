# Avatar

Import `Avatar`, `AvatarImage`, `AvatarFallback`, and their prop types from `@tensquads/ui/react`. Avatar wraps UI SDK's Avatar parts (`@ui-sdk/react/avatar`) to show a person's photo, a library `Squadmate`, or fallback initials, with an optional presence indicator.

| Prop | Type | Behaviour |
| --- | --- | --- |
| `src` | `string` | Image URL rendered in `AvatarImage`. Falls back to `initials` while loading or on error. |
| `alt` | `string` | Accessible name for the photo or initials fallback. A squadmate uses its localized library name. |
| `initials` | `string` | Short initials shown when no image or squadmate is active. |
| `squadmate` | `AgentSlug` | Renders the library `Squadmate` inside the avatar frame. |
| `state` | `AgentState` | Agent loop state when `squadmate` is set. Defaults to `"idle"`. |
| `size` | `"sm" \| "md" \| "lg"` | Sets the diameter to 24 px, 32 px (default), or 40 px. |
| `presence` | `"online" \| "away" \| "offline"` | Renders a status dot and a localized visually hidden label for screen readers. |
| `presenceLabel` | `string` | Overrides the default screen-reader presence label. |
| `locale` | `"en" \| "ar"` | Localizes the `Squadmate` name and default presence label. Defaults to `"en"`. |

Compose `AvatarImage` and `AvatarFallback` directly as children when you need UI SDK's `delay`, `render`, or custom fallback content. All UI SDK props including `onLoadingStatusChange` and `render` are forwarded.

When `presence` appears or changes, the dot uses the D36 icon-swap pop (`--ts-duration-basic` and `--ts-ease-pop`). Under `prefers-reduced-motion`, it fades without scaling.

## OpenUI

Use `Avatar(alt, src, initials, squadmate, state, size, presence)`. The renderer supplies the locale.
