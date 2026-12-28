# BarChart

Use `BarChart` for a change over a few days or hours, up to about 14 points. For a longer period, or this period against the last, use [LineChart](../LineChart/LineChart.md).

Import `BarChart`, `BarChartProps`, `BarChartPoint`, `BarChartSegment`, and `BarChartKey` from `@tensquads/ui/react`. Pass ordered points with a date label and either a numeric `value` or an array of `{ key, value }` segments. Pass `keys` to name series and select `strong` (primary chart data accent: `--ts-chart-accent`), `subtle` or `muted` (comparison tint and edge: `--ts-chart-comparison-fill` with `--ts-chart-comparison-edge`), or `success` and `danger` (reserved for the direction of a change). When `keys` has more than one series, the chart renders a legend with matching swatches. Set `highlight` to an inclusive `[startIndex, endIndex]` range. In React, without a range, the last column uses the primary accent and earlier columns use the comparison style. A matching key's tone takes precedence over the highlight. Bars scale from a zero baseline; zero-valued segments have no visible mark. For integer data, the value axis rounds up to a nice maximum and shows three whole-number tick labels. For example, a largest value of 3 uses ticks at 0, 2, and 4. Fractional data uses the largest point total, with a minimum axis maximum of 1, and can show fractional ticks. Pass `formatValue` to format axis ticks, accessible column names, tooltip values, and the text summary, for example with a currency formatter. `formatValue` is a React-only callback and is not available in OpenUI streams. Hover or focus on a column to see its label, total, and stacked-series values in a tooltip. The chart includes a text summary, and its columns share one tab stop. Left and Right arrow keys move focus in the inherited layout direction. Points follow caller order from the inline start; pass the oldest point first for a time series. Date labels adapt to the measured plot width and never drop day labels. When full labels fit, every label shows. When space is limited, month-and-day labels switch to day numbers with a month caption shown once below the plot. If labels still do not fit, the plot takes a minimum inline size from the measured label widths and gaps and scrolls horizontally inside a keyboard-focusable region while the value axis stays visible. A chart that scrolls starts at the newest point, which is the last one, at the inline end. It stays there when the chart or the data changes size, until the reader scrolls away. Each label is centred under its column. Each column keeps its aligned date slot, full accessible name, and tooltip. Wrap it in `Card`; put the metric and time window in the Card subtitle. Pass `locale="ar"` to localize generated labels and screen-reader copy and format chart values with Arabic-Indic digits; the default is English. Use `BarChart(points, keys?, highlight?, label?, locale?)`. OpenUI accepts the same `locale` prop; when omitted, the adapter uses `OpenUILocaleContext`, then `"en"`.

- `points` is required. Each point has a `label` and either a `value` or `segments`.
- `keys` names series, sets their tone, and shows a legend when more than one series is present. `highlight` selects an inclusive index range.
- `label` sets the chart's accessible name. `locale` selects generated English or Arabic copy.

Motion recipe: Reveal once in view (`--ts-duration-enter`, `--ts-ease-enter`, `--ts-stagger`). Bars grow from their baseline the first time the chart enters view. Reduced motion replaces growth with a fade. Motion recipes adapt ideas from UI Stacks.

```tsx
import { BarChart, type BarChartKey, type BarChartPoint, Card } from "@tensquads/ui/react";

const points: BarChartPoint[] = [
	{ label: "Mar 1", segments: [{ key: "store", value: 18 }, { key: "online", value: 12 }] },
	{ label: "Mar 2", segments: [{ key: "store", value: 21 }, { key: "online", value: 15 }] },
	{ label: "Mar 3", segments: [{ key: "store", value: 24 }, { key: "online", value: 19 }] },
];

const keys: BarChartKey[] = [
	{ key: "store", label: "Store", tone: "strong" },
	{ key: "online", label: "Online", tone: "subtle" },
];

export function OrdersByDay() {
	return (
		<Card title="Orders" subtitle="Last three days">
			<BarChart label="Orders by day" points={points} keys={keys} />
		</Card>
	);
}
```

## OpenUI

In OpenUI, `highlight` takes an inclusive zero-based index range, one zero-based index, or a point label. A label selects the first exact match. With no highlight or no match, no bar is highlighted. The chart shows `label` as a caption and announces it once. In a `Card` with the same title, the caption hides and the chart keeps the name. Axis labels group thousands in both locales, as in 10,000 and ١٠٬٠٠٠.

## Props

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `points` | `BarChartPoint[]` | Yes | — | Ordered columns, oldest first for a time series. |
| `keys` | `BarChartKey[]` | No | `[]` | Series names and tones. More than one key shows a legend. |
| `highlight` | `[number, number] \| null` | No | — | Inclusive start and end index of the highlighted range. Without it the last column is highlighted. |
| `label` | `string` | No | — | Accessible name. Defaults to `Chart` or `رسم بياني`. |
| `locale` | `"en" \| "ar"` | No | `"en"` | Generated copy and digits. |
| `formatValue` | `(value: number) => string` | No | — | Formats ticks, names, tooltips and the summary. React only. |

### BarChartPoint

| Field | Type | Required | Meaning |
| --- | --- | --- | --- |
| `label` | `string` | Yes | Date or category label. |
| `value` | `number` | No | Column value. Give `value` or `segments`. |
| `segments` | `BarChartSegment[]` | No | Stacked parts. |

### BarChartSegment

| Field | Type | Required | Meaning |
| --- | --- | --- | --- |
| `key` | `string` | Yes | Series key. |
| `value` | `number` | Yes | Value of the part. |

### BarChartKey

| Field | Type | Required | Meaning |
| --- | --- | --- | --- |
| `key` | `string` | Yes | Series key. |
| `label` | `string` | Yes | Legend and tooltip name. |
| `tone` | `"muted" \| "subtle" \| "strong" \| "success" \| "danger"` | Yes | Colour role. |
