# ScatterPlot

A responsive scatter plot with HTML axis titles and tick labels, keyboard-selectable points in the chart data accent (`--ts-chart-accent`), and an optional highlighted owner position.

```tsx
import { ScatterPlot } from "@tensquads/ui/react";

export function PriceAgainstRating() {
	return (
		<ScatterPlot
			xLabel="Price (SAR)"
			yLabel="Rating"
			xDomain={[28, 52]}
			yDomain={[3.6, 5.0]}
			formatX={(value) => `SAR ${value}`}
			formatY={(value) => value.toFixed(1)}
			highlight={{ x: 34, y: 4.65, label: "Your spot" }}
			points={[
				{ id: "stack-bun", label: "Stack & Bun", x: 32, y: 4.2, detail: "Budget single burger" },
				{ id: "olaya-smash", label: "Olaya Smash House", x: 38, y: 4.4, detail: "Mid-tier double smash" },
				{ id: "griddle", label: "Griddle & Co.", x: 41, y: 4.6, detail: "412 reviews · closes 01:00" },
				{ id: "copper-grill", label: "Copper Grill", x: 48, y: 4.7, detail: "Premium wagyu brioche" },
			]}
		/>
	);
}
```

## Props

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `points` | `readonly ScatterPlotPoint[]` | Yes | — | Points, ordered by `x` for keyboard navigation. |
| `xLabel` | `string` | Yes | — | Horizontal axis title, HTML text at 12 px. |
| `yLabel` | `string` | Yes | — | Vertical axis title, HTML text at 12 px. |
| `xDomain` | `readonly [number, number]` | No | — | `[min, max]` of the horizontal axis. Default is the data range, with `highlight.x` and padding. |
| `yDomain` | `readonly [number, number]` | No | — | `[min, max]` of the vertical axis. Default is the data range, with `highlight.y` and padding. |
| `formatX` | `(value: number) => string` | No | — | Formats x ticks, point names and readouts. Default is `Intl.NumberFormat`. React only. |
| `formatY` | `(value: number) => string` | No | — | Formats y ticks, point names and readouts. Default is `Intl.NumberFormat`. React only. |
| `highlight` | `ScatterPlotHighlight \| null` | No | — | Owner position: a `--ts-primary-solid` dot with a dashed ring and label. |
| `selectedId` | `string \| null` | No | — | Controlled selected point; `null` for none. |
| `defaultSelectedId` | `string \| null` | No | `null` | Initial selected point when uncontrolled. |
| `onSelectedChange` | `(id: string \| null) => void` | No | — | Called on selection by pointer or keyboard. |
| `label` | `string` | No | — | Name of the plot region. Default "{yLabel} by {xLabel}" or "{yLabel} مقابل {xLabel}". |
| `locale` | `"en" \| "ar"` | No | `"en"` | Default number formatting (`en-US` or `ar-EG-u-nu-arab`, two fraction digits at most) and names. Pass `"ar"` on Arabic React pages. |

Native `div` props are also forwarded.

### ScatterPlotPoint

| Field | Type | Required | Meaning |
| --- | --- | --- | --- |
| `id` | `string` | Yes | Unique id. |
| `label` | `string` | Yes | Point name. |
| `x` | `number` | Yes | Horizontal value. |
| `y` | `number` | Yes | Vertical value. |
| `detail` | `string` | No | Extra readout text. |

### ScatterPlotHighlight

| Field | Type | Required | Meaning |
| --- | --- | --- | --- |
| `x` | `number` | Yes | Horizontal value. |
| `y` | `number` | Yes | Vertical value. |
| `label` | `string` | Yes | Marker label. |

## Axis ranges

Automatic domains and tick spacing follow the data scale, including small values such as `1e-12` and narrow ranges such as `1e12` to `1e12 + 1`. When all values on an axis are equal and nonzero, the domain adds 10% of the absolute value on each side. All-zero values use `[-1, 1]`.

Tick positions use numeric values before label formatting. For small values, pass React `formatX` or `formatY` callbacks such as `(value) => value.toExponential(2)` so the default two-fractional-digit formatting does not show distinct ticks as zero. OpenUI uses the default locale formatting.

## Tokens

- Data points use `--ts-chart-accent`, following the [DESIGN.md chart colour rule](../../../../../DESIGN.md#colour), and `--ts-scatter-point-bg` for their surface tint. Hover uses `--ts-chart-accent-hover`; selected points use `--ts-chart-accent` with a `--ts-surface` inner border. Both explicit themes and the system preference are supported.
- The highlighted owner marker uses `--ts-primary-solid` with a `--ts-surface` inner border and dashed `--ts-primary-solid` ring.
- Axis titles and tick labels are HTML elements set at `--ts-text-xs-font-size` (12 px), so they never scale below 12 px at narrow widths.

## Keyboard and accessibility

- The chart renders as a named `region`. When `highlight` is set, a visually hidden description announces its label and formatted coordinates via `aria-describedby`.
- When `points` is empty (`[]`), the React component still renders the chart `region` (with its accessible name from `label` or `"{yLabel} by {xLabel}"` / `"{yLabel} مقابل {xLabel}"`), axis titles, gridlines, and ticks, with no point buttons and no detail readout. If `highlight` is set, the highlight marker and its `aria-describedby` summary still render and determine the automatic domain; if both `points` is empty and `highlight` is omitted without explicit domains, both axes default to `[0, 10]`. OpenUI rejects an empty `points` array (`min(1)`).
- Each point is a 24 px by 24 px `button` with an accessible name combining its label and formatted coordinates (for example `"Griddle & Co., Rating 4.6, Price (SAR) SAR 41"`) and `aria-pressed`.
- Points share one roving tab stop (`createRovingFocus` from `@ui-sdk/core`). `ArrowRight` and `ArrowDown` move to the next point in ascending `x` order (`ArrowLeft` in RTL); `ArrowLeft` and `ArrowUp` move to the previous point (`ArrowRight` in RTL); `Home` and `End` jump to the first and last points.
- `Enter` or `Space` selects the focused point. Moving focus with arrow keys does not change selection.
- In RTL (`dir="rtl"`), the horizontal axis runs from the inline start so points, ticks, and the highlight mirror automatically with logical CSS properties.

## OpenUI

Use `ScatterPlot(points, xLabel, yLabel, xDomain?, yDomain?, highlight?, selectedId?, label?)`. The `points` array must contain at least one point. `formatX` and `formatY` are React-only callbacks; the adapter reads `OpenUILocaleContext` (defaulting to `"en"`) and formats values with `Intl.NumberFormat`.

OpenUI `selectedId` sets the initial selection. People can select another point locally. Changing the streamed `selectedId` remounts the chart with that selection. Use the React `selectedId` and `onSelectedChange` props when the host must control selection.

## Motion

Points use a subtle hover scale (`--ts-duration-basic`, `--ts-ease-pop`) and press scale (`0.97`). Under `prefers-reduced-motion: reduce`, scale transitions are removed and only colour transitions remain.
