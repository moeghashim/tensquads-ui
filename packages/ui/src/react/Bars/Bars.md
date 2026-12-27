# Bars

Import `Bars`, `BarsProps`, `BarsRow`, and `BarsTarget` from `@tensquads/ui/react`. Each row has a label, a non-negative numeric `value` used for scale, and a `display` string shown to the reader. The component sorts rows by value in descending order and shows up to eight; a highlighted row stays in its sorted place. Fills scale to the largest value (including `target.value` when higher), including fractional values; an all-zero dataset has empty fills. Rows without `highlight` use `--ts-chart-accent` by default; `tone="info"` remains available for explicit callers. Hover or focus on a bar track to see its label and value in a tooltip. The default `ranked` style shows horizontal magnitude bars. Use `style="progress"` for plan rows and pass a `caption` for the average or other context. Wrap the chart in `Card`.

```tsx
import { Bars, Card } from "@tensquads/ui/react";

export function ComparablePricesCard() {
	return (
		<Card title="Comparable prices" subtitle="Signature classic burger in SAR">
			<Bars
				rows={[
					{ label: "Copper Grill", value: 44, display: "SAR 44" },
					{ label: "Griddle & Co.", value: 39, display: "SAR 39" },
					{ label: "Your plan", value: 34, display: "SAR 34", highlight: true },
					{ label: "Stack & Bun", value: 31, display: "SAR 31" },
				]}
				highlightLabel="You"
				target={{ value: 34, label: "Target price (SAR 34)" }}
			/>
		</Card>
	);
}
```

- `rows` is required. Each row has `label`, numeric `value`, `display`, optional `tone` (`"default" | "info"`), and optional `highlight` (`true` marks the owner's row with `--ts-primary-solid` and a text label, never colour alone). Highlighting takes precedence over `tone`.
- `style` selects `ranked` or `progress`. `caption` adds supporting context.
- `highlightLabel` overrides the text label shown on a highlighted row and in the legend. When omitted, it defaults to `"You"` in English or `"أنت"` in Arabic from `locale` or the page `lang`.
- `target` (`{ value, label }`) draws a `--ts-success-solid` marker line across every track at `value` and adds `label` to the legend. The marker uses `inset-inline-start` so it mirrors in right-to-left layouts.
- A legend renders only when at least one of the eight visible rows uses `highlight` or when `target` is set. It contains the highlight label and target label when present; ordinary rows have no legend entry.
- `locale` (`"en" | "ar"`) sets the default highlight label when `highlightLabel` is omitted.

In a reply, a `highlightLabel` that repeats the name of a highlighted row shows no badge and no legend.

## Props

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `rows` | `BarsRow[]` | Yes | — | Rows. The chart sorts them by value and shows up to eight. |
| `style` | `"ranked" \| "progress"` | No | `"ranked"` | Horizontal magnitude bars or plan rows. |
| `caption` | `string` | No | — | Context under the chart. |
| `target` | `BarsTarget` | No | — | Marker line across every track. |
| `highlightLabel` | `string` | No | — | Text on a highlighted row. Defaults to `You` or `أنت`. |
| `locale` | `"en" \| "ar"` | No | — | Sets the default highlight label. Without it the page `lang` decides. |

### BarsRow

| Field | Type | Required | Meaning |
| --- | --- | --- | --- |
| `label` | `string` | Yes | Row name. |
| `value` | `number` | Yes | Non-negative value for the scale. |
| `display` | `string` | Yes | Text shown to the reader. |
| `tone` | `"default" \| "info"` | No | Fill tone. |
| `highlight` | `boolean` | No | Marks the owner's row. It takes precedence over `tone`. |

### BarsTarget

| Field | Type | Required | Meaning |
| --- | --- | --- | --- |
| `value` | `number` | Yes | Position of the marker on the scale. |
| `label` | `string` | Yes | Legend text of the marker. |

## OpenUI

Use `Bars(rows, style?, caption?, target?, highlightLabel?, locale?)`. Pass `null` for omitted optional arguments before a later argument. Omit trailing optional arguments or pass `null`. When `locale` is omitted or `null`, the adapter uses `OpenUILocaleContext`, then `"en"`. A highlighted row has a badge, and the legend names it, only when the stream gives `highlightLabel`. The React component keeps its `You` / `أنت` default.

Motion recipe: Reveal once in view (`--ts-duration-enter`, `--ts-ease-enter`, `--ts-stagger`). Fills grow along the inline direction and mirror in RTL the first time the chart enters view. Reduced motion replaces growth with a fade. Motion recipes adapt ideas from UI Stacks.
