# Card

Import `Card` and `CardProps` from `@tensquads/ui/react`. Card is a dashboard panel with one body. Its `title` and `subtitle` accept React nodes. It also accepts `count`, `actions`, `legend`, `footer`, and `flush`. The `inset` variant creates a nested item surface. Use `flush` when a table or other edge-to-edge content fills the body. Keep controls in the page header except for the table search and filters allowed by D24.

Card reserves the `title` prop for its visible heading. Use a string or a phrasing element such as `<span>` in the heading and subtitle. OpenUI takes strings for both.

When the body contains raised cards, tiles, or chat surfaces, it provides `--ts-canvas` ground behind them, including through layout wrappers. Ordinary bodies keep the Card fill, and inset children keep `--ts-surface-secondary`.

Legend entries use `{ label, value? }` and neutral token styling. The card does not add a chart or table; compose its body through children. Use `Card(title, subtitle?, count?, children, footer?, flush?, variant?, layout?)`. Its OpenUI arguments are `title`, `subtitle`, `count`, `children`, `footer`, `flush`, `variant`, and `layout`, in that order. OpenUI requires a non-empty title and a children array. Actions and legends use React composition. Set the final OpenUI `layout` argument to `"stat-grid"` to wrap the children in the [StatTile grid](../StatTile/StatTile.md). The default layout preserves an ordinary chart, table, or text body.

```tsx
import { Badge, Card } from "@tensquads/ui/react";

export function OrdersCard() {
	return (
		<Card
			title="Open orders"
			subtitle="Today"
			count={3}
			actions={<Badge tone="info">Live</Badge>}
			legend={[
				{ label: "Paid", value: "2" },
				{ label: "Waiting", value: "1" },
			]}
			footer="Updated 2 minutes ago"
		>
			<p>Orders #1042 and #1043 are packed.</p>
		</Card>
	);
}
```

In an OpenUI reply a card and what it holds are one surface: its body keeps the card fill, its stat tiles are inset areas, and a card inside it draws no second border. The `stat-grid` layout is a titled group: title and subtitle on the page, tiles below. Tiles share rows and fill them. Any other child takes a full row, on its own card surface when it has none. React cards and dashboards do not change.

## OpenUI chart captions

`BarChart` and `LineChart` show their `label` as a caption unless it matches the title of any enclosing `Card`. OpenUI trims leading and trailing whitespace from both strings before comparing them. The chart keeps its accessible name even when the caption is hidden.

## Props

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `title` | `ReactNode` | No | — | Visible heading. |
| `subtitle` | `ReactNode` | No | — | Second line of the heading. |
| `count` | `ReactNode` | No | — | Count beside the title. |
| `actions` | `ReactNode` | No | — | Controls at the end of the header. |
| `legend` | `CardLegendItem[]` | No | — | Legend entries in the header. |
| `footer` | `ReactNode` | No | — | Footer content. |
| `flush` | `boolean` | No | `false` | Edge-to-edge body, such as a table. |
| `variant` | `"default" \| "inset"` | No | `"default"` | `inset` is a nested item surface. |

Other `<div>` props, except `title`, go to the `<section>` root.

### CardLegendItem

| Field | Type | Required | Meaning |
| --- | --- | --- | --- |
| `label` | `string` | Yes | Entry name. |
| `value` | `string` | No | Value after the name. |
