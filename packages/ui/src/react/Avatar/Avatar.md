# Avatar

Import `Avatar`, `AvatarImage`, `AvatarFallback`, and their prop types from `@tensquads/ui/react`. Avatar wraps UI SDK's Avatar parts (`@ui-sdk/react/avatar`) to show a person's photo, a library `Squadmate`, or fallback initials, with an optional presence indicator.

With the convenience props and no custom children or `render`, a named Avatar defaults to one `img` root for screen readers and agent snapshots. An explicit `role` is preserved. The name uses a non-empty `aria-label`; otherwise a squadmate uses its localized name and state, and other avatars use `alt` or finally `initials`. For an `img` root, presence is appended to that name, including a custom `presenceLabel`. An `aria-hidden` avatar stays hidden.

Compose `AvatarImage` and `AvatarFallback` directly as children when you need UI SDK's `delay`, `render`, or custom fallback content. All UI SDK props including `onLoadingStatusChange` and `render` are forwarded.

When `presence` appears or changes, the dot uses the D36 icon-swap pop (`--ts-duration-basic` and `--ts-ease-pop`). Under `prefers-reduced-motion`, it fades without scaling.

```tsx
import { Avatar } from "@tensquads/ui/react";

export function TeamMember() {
	return (
		<>
			<Avatar alt="Store manager" initials="SM" presence="online" />
			<Avatar squadmate="kyoto" state="running" size="lg" />
		</>
	);
}
```

## Props

### Avatar

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `src` | `string` | No | — | Photo URL. `initials` show while it loads or after an error. |
| `alt` | `string` | No | — | Accessible name of the photo or initials. A squadmate uses its localized library name. |
| `initials` | `string` | No | — | Short initials when there is no image or squadmate. |
| `squadmate` | `AgentSlug` | No | — | Draws the library `Squadmate` in the frame. |
| `state` | `AgentState` | No | `"idle"` | Agent loop state when `squadmate` is set. |
| `size` | `"sm" \| "md" \| "lg"` | No | `"md"` | Diameter of 24 px, 32 px or 40 px. |
| `presence` | `"online" \| "away" \| "offline"` | No | — | Status dot with a localized screen-reader label. |
| `presenceLabel` | `string` | No | — | Overrides the presence label. |
| `locale` | `"en" \| "ar"` | No | `"en"` | Language of the squadmate name and presence label. |

`AgentSlug` (from `@tensquads/ui/schemas`) is one of `petra`, `pisa`, `kyoto`, `rio`, `zurich`, `giza`, `machu`, `angkor`, `delphi`, `sydney`, `greenwich`, `alexandria` or `venice`.

`AgentState` (from `@tensquads/ui/schemas`) is one of `blocked`, `checking`, `done`, `dropped`, `escalated`, `idle`, `planning`, `running`, `sentback` or `waiting`.

### AvatarFallback

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `delay` | `number` | No | — | Milliseconds before the fallback shows. |

`AvatarImage` takes native `<img>` props such as `src` and `alt`. Other props of each part (`className`, `style`, `render`, `children` and native HTML props) are forwarded to UI SDK and the DOM element.

## OpenUI

Use `Avatar(alt?, src?, initials?, squadmate?, state?, size?, presence?)`. The adapter reads `OpenUILocaleContext` (defaulting to `"en"`).
