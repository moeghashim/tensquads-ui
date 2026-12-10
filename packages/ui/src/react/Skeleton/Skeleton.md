# Skeleton

Import `Skeleton`, `SkeletonResolve`, and their prop types from `@tensquads/ui/react`. Skeleton renders loading placeholders and pairs with `SkeletonResolve` for the D36 content-resolve cross-fade into live content.

Skeleton uses plain semantic elements because it is presentational and has no interaction behavior for UI SDK to provide.

| Prop | Type | Behaviour |
| --- | --- | --- |
| `variant` | `"text" \| "title" \| "circle" \| "rect"` | Shape of the placeholder. Defaults to `"text"`. |
| `lines` | `number` | Number of stacked lines when `variant` is `"text"`. With multiple lines, all but the final line fill the group; the final line uses 74% of the group width. |
| `width`, `height` | `string \| number` | Optional inline-size and block-size overrides. Numeric values use pixels. For multiple text lines, `width` sizes the group once and `height` sizes each line. |
| `label` | `string` | Exposes `role="status"` and `aria-busy="true"` with this accessible name; omitted placeholders stay `aria-hidden="true"`. |

`SkeletonResolve` accepts `loading` (`boolean`), `fallback` (`ReactNode`), optional `label` (`string`), and `children` (`ReactNode`).

```tsx
import { Skeleton, SkeletonResolve } from "@tensquads/ui/react";

export function OrderCard({ loading }: { loading: boolean }) {
	return (
		<SkeletonResolve
			loading={loading}
			label="Loading order"
			fallback={<Skeleton variant="text" lines={2} />}
		>
			<div>Order #1044 · Yousef Nasser</div>
		</SkeletonResolve>
	);
}
```

Placeholders pulse subtly in opacity while loading and pause under `prefers-reduced-motion`. `SkeletonResolve` resolves from skeleton to live content over `--ts-duration-enter` and `--ts-ease-enter`, replacing blur movement with a simple fade under reduced motion.

## OpenUI

Use `Skeleton(variant?, lines?, width?, height?, label?)`.

Credits: Content-resolve transition idea from UI Stacks (MIT), rebuilt with Agent-UI tokens.
