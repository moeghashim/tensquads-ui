# Skeleton

Import `Skeleton`, `SkeletonResolve`, and their prop types from `@tensquads/ui/react`. Skeleton renders loading placeholders and pairs with `SkeletonResolve` for the D36 content-resolve cross-fade into live content.

Skeleton uses plain semantic elements because it is presentational and has no interaction behavior for UI SDK to provide.

```tsx
import { Skeleton, SkeletonResolve } from "@tensquads/ui/react";

export function OrderCard({ loading }: { loading: boolean }) {
	return (
		<SkeletonResolve
			loading={loading}
			label="Loading order"
			fallback={<Skeleton variant="text" lines={2} />}
		>
			<div>Order #1044 · home delivery</div>
		</SkeletonResolve>
	);
}
```

Placeholders pulse subtly in opacity while loading and pause under `prefers-reduced-motion`. `SkeletonResolve` resolves from skeleton to live content over `--ts-duration-enter` and `--ts-ease-enter`, replacing blur movement with a simple fade under reduced motion.

## Props

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `variant` | `"text" \| "title" \| "circle" \| "rect"` | No | `"text"` | Shape (`"text" \| "title" \| "circle" \| "rect"`). |
| `lines` | `number` | No | `1` | Stacked lines for `"text"`; the last line is 74% wide. |
| `width` | `string \| number` | No | — | Inline size; numbers are pixels. For several lines it sizes the group. |
| `height` | `string \| number` | No | — | Block size; numbers are pixels. For several lines it sizes each line. |
| `label` | `string` | No | — | Exposes `role="status"` and `aria-busy` with this name; otherwise `aria-hidden`. |

Native `span` props are also forwarded.

### SkeletonResolve

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `loading` | `boolean` | Yes | — | Shows the fallback while `true`. |
| `fallback` | `ReactNode` | Yes | — | Placeholder content. |
| `children` | `ReactNode` | Yes | — | Live content. |
| `label` | `string` | No | — | Status text while loading. |

`SkeletonResolve` also forwards native `div` props.

## OpenUI

Use `Skeleton(variant?, lines?, width?, height?, label?)`.

Credits: Content-resolve transition idea from UI Stacks (MIT), rebuilt with Agent-UI tokens.
