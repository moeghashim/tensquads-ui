# LineChart

`LineChart` shows amounts over a long period, or one period against another. Use it for more than about 14 points, or for a comparison of two periods. For a few days or hours, use [BarChart](../BarChart/BarChart.md). For more than two amounts over time, use a table or two charts.

```tsx
import { LineChart, type LineChartSeries } from "@tensquads/ui/react";

const days = Array.from({ length: 31 }, (_, index) => String(index + 1));

// Sales by day. This month has 28 days so far. November has 30 days.
const series: LineChartSeries[] = [
	{
		key: "december",
		label: "This month",
		values: [
			900, 1000, 1170, 1760, 1650, 1110, 1000, 990, 1010, 1270, 1800, 1680, 1200, 1000,
			990, 1100, 1280, 1920, 1800, 1210, 1090, 990, 1100, 1380, 1960, 1840, 1310, 1100,
		],
	},
	{
		key: "november",
		label: "Last month",
		values: [
			960, 870, 760, 840, 1060, 1500, 1400, 1050, 880, 830, 840, 1080, 1600, 1430,
			1060, 960, 830, 930, 1170, 1630, 1530, 1070, 960, 910, 930, 1170, 1750, 1560,
			1160, 1040,
		],
	},
];

const format = new Intl.NumberFormat("en-US").format;

export function SalesAgainstLastMonth() {
	return <LineChart label="Sales by day in SAR" labels={days} series={series} highlight="25" formatValue={format} />;
}
```

## Data

- `labels` holds one label for each place on the time axis, oldest first. Time runs from the inline start: left to right in LTR layouts and right to left in RTL layouts. Set the layout direction with `dir` independently of `locale`.
- `series` holds one or two series. The first is the period in question: a solid line in the chart accent with a light fill. The second is the comparison: a dashed line, so the two differ without colour. A third series is not drawn, and a development build warns one time.
- A series can be shorter than `labels`: the line stops there, as for a month so far. Values past the last label are ignored.
- `null` is a missing value: a gap in the line, never a zero. A value with a gap on both sides shows as a dot.
- `highlight` marks one point on every line. Give its zero-based index or its label. A label selects the first exact match.

## Axes

The value axis starts at zero. It starts higher only when every value is above two thirds of the largest value, for example ratings, and then the chart has no fill. The ticks are round numbers, whole for whole data, three to five of them. With negative values the axis holds zero, and the rule at zero is stronger.

The chart never scrolls sideways. It measures every time label and uses the width of the widest one to decide how many fit. It always shows the first label and skips labels at even intervals when space is tight. With more than 14 points, it shows at most seven labels. With no values, the plot says "No data yet" or "لا توجد بيانات بعد".

## Reading a value

Move the pointer over the plot, or touch it. A rule, a dot on each line and a box show the label and the value of each series. A series with no value there says "No data" or "لا توجد بيانات". A vertical swipe on a phone still scrolls the page.

When at least one value is present, the plot is one tab stop with the role `slider`. Its value text gives the label and every value. Left and Right arrow keys follow the layout direction. Up and Down move forward and back. Home and End jump to the first and last labels. Page Up moves forward by about a tenth of the labels and Page Down moves back by the same amount. Escape hides the box. A text summary gives screen readers the first, last, lowest and highest value of each series.

Motion recipe: Reveal once in view (`--ts-duration-enter`, `--ts-ease-enter`). The lines draw from the inline start the first time the chart enters view. Reduced motion replaces this with a fade. A stream that adds values does not play it again.

## OpenUI

For long periods or comparisons between periods, `buildSystemPrompt` asks the model to draw the chart whenever daily or weekly values are available. If the prompt includes `StatTile`, it also asks the model to place the chart below any tiles showing totals.

Use `LineChart(labels, series, highlight?, label?, locale?)`. The schema allows one or two series. `key` is optional. If you omit `locale`, the chart uses the OpenUI locale or falls back to `"en"`. See [OpenUI chart captions](../Card/Card.md#openui-chart-captions) for how `label` interacts with card titles. Axis labels group thousands in both locales, as in 10,000 and ١٠٬٠٠٠.

```text
root = LineChart(["Mon", "Tue", "Wed"], [{label: "This week", values: [1510, 1820, 2240]}, {label: "Last week", values: [1400, 1650, 1900]}], "Wed", "Sales by day in SAR")
```

## Props

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `labels` | `readonly string[]` | Yes | — | One label for each place on the time axis, oldest first. |
| `series` | `readonly LineChartSeries[]` | Yes | — | One or two series. The second is the comparison. |
| `highlight` | `number \| string \| null` | No | — | The index or label of a point to mark on every line. |
| `label` | `string` | No | — | Accessible name. Defaults to `Chart` or `رسم بياني`. |
| `locale` | `"en" \| "ar"` | No | `"en"` | Generated copy and digits. |
| `formatValue` | `(value: number) => string` | No | — | Formats ticks, the box, the value text and the summary. React only. |

`LineChart` accepts the props (except `children`) and the `ref` of its root `<div>`.

### LineChartSeries

| Field | Type | Required | Meaning |
| --- | --- | --- | --- |
| `key` | `string` | Yes | Series key. Optional in OpenUI. |
| `label` | `string` | Yes | Name in the legend, the box and the summary. |
| `values` | `readonly (number \| null)[]` | Yes | Values in the order of `labels`. |
