# StatTile

Import `StatTile`, `StatTileProps`, and `StatTileDelta` from `@tensquads/ui/react`. A tile shows one headline metric. `label` and `value` are required. Add an optional `glyph`, `unit`, `delta`, `foot`, and `series`. Delta tone is `positive`, `negative`, or `neutral`; green and red stay only for the direction of a change, and the consumer decides whether an increase is good. Keep `delta.text` short (for example `+12%`) and put the comparison period in `foot` (for example `vs last week`) so the delta never wraps. Use `delta: null` and a `foot` when there is no previous period. Pass `series: null` or omit it for a metric without a trend. The sparkline uses `--ts-chart-accent` with a subtle area wash and uses the consumer-provided metric label as its accessible name. A sparkline needs at least two points and reverses in RTL so time follows the reading direction.

```tsx
import { StatTile } from "@tensquads/ui/react";

export function RevenueTile() {
	return (
		<div className="ts-stat-grid">
			<StatTile
				label="Revenue"
				value="12,480"
				unit="SAR"
				delta={{ text: "+12%", tone: "positive" }}
				foot="vs last week"
				series={[8200, 9100, 8700, 10400, 12480]}
			/>
		</div>
	);
}
```

Wrap tiles in a container with `className="ts-stat-grid"`. Tiles in a row use CSS subgrid so their labels, values, and footers align across the row; labels take one line by default, grow only when a label in that row wraps, and clamp to two lines at most. Deltas stay on one line without wrapping. The sparkline sits beside the value when both fit. In narrow tiles, or when the value and unit leave too little room beside them, it moves below the value at the full available inline width and is 1.5rem tall. The grid fits up to six columns by default, three at viewport widths of 73.75rem or less, two at 47.5rem or less, and one at 21.1875rem or less (1180, 760, and 339px with the browser's default 16px font size). It uses fewer columns when the container is narrow or has fewer tiles. Columns fill the available width, with a minimum of 8rem unless the container itself is narrower. Values use tabular numerals and stay on one line. Their font size scales with the tile width and value length, from 1rem up to the heading-xl token size. Use `StatTile(label, value, glyph?, unit?, foot?, delta?, series?)`. The OpenUI definition accepts serializable numeric series and metric text. For an OpenUI tile grid inside a panel, use [Card](../Card/Card.md) with `layout: "stat-grid"`.

A test reads the figure from the accessibility tree, not from the element text, which also holds the digits of the roll: `await expect(tile).toMatchAriaSnapshot("- article: /SAR 40,310/")`.

Numeric values announce changes politely by default. In React, pass `aria-live="off"` to suppress the value's internal live region and leave the tile without an `aria-live` attribute. Use this when another component announces the same work, such as an `ActivityFeed` beside ticking headline tiles. This opt-out does not stop the rolling-digit animation. The OpenUI definition does not expose `aria-live`.

Motion recipes: Rolling digits (`--ts-ease-move`, `--ts-stagger`) on numeric `value` updates (Latin and Arabic-Indic digits) and Reveal once in view (`--ts-duration-enter`, `--ts-ease-enter`) on the sparkline along the inline direction. Reduced motion replaces rolling and growing with fades. Motion recipes adapt ideas from UI Stacks.

In a reply, the footer wraps to more lines, so that its number is not cut.

## Props

`StatTile` also forwards native `<article>` attributes, `className` and `style`. `aria-live="off"` turns off the value's live region.

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `label` | `string` | Yes | — | Name of the metric. |
| `value` | `string` | Yes | — | Formatted value. |
| `glyph` | `string` | No | — | Small symbol beside the label. |
| `unit` | `string` | No | — | Unit after the value. |
| `foot` | `string` | No | — | Line under the value, such as the comparison period. |
| `delta` | `StatTileDelta` | No | — | Change against the earlier period, or `null`. |
| `series` | `number[] \| null` | No | — | Trend for the sparkline; needs two points. |

### StatTileDelta

`StatTileDelta` is an object with these fields, or `null`.

| Field | Type | Required | Meaning |
| --- | --- | --- | --- |
| `text` | `string` | Yes | Short change text, such as `+12%`. |
| `tone` | `"positive" \| "negative" \| "neutral"` | Yes | Colour of the change. |
