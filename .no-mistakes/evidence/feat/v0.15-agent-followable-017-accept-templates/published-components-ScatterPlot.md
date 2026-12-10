# ScatterPlot

A responsive scatter plot with HTML axis titles and tick labels, keyboard-selectable points in the chart data accent (`--ts-chart-accent`), and an optional highlighted owner position.

| Prop | Type | Behaviour |
| --- | --- | --- |
| `points` | `readonly ScatterPlotPoint[]` | Data points plotted on the x and y axes. Each point has `id`, `label`, `x`, `y`, and optional `detail`. Points are ordered by `x` for keyboard navigation. |
| `xLabel` | `string` | Title for the horizontal axis, rendered as HTML text at `--ts-text-xs-font-size` (12 px). |
| `yLabel` | `string` | Title for the vertical axis, rendered as HTML text at `--ts-text-xs-font-size` (12 px). |
| `xDomain` | `readonly [number, number]` | Optional `[min, max]` range for the horizontal axis. Defaults to the data range (including `highlight.x`) with padding. |
| `yDomain` | `readonly [number, number]` | Optional `[min, max]` range for the vertical axis. Defaults to the data range (including `highlight.y`) with padding. |
| `formatX` | `(value: number) => string` | Formats horizontal tick labels, accessible point names, and selected point readouts. Defaults to `Intl.NumberFormat` in the active `locale`. React-only callback. |
| `formatY` | `(value: number) => string` | Formats vertical tick labels, accessible point names, and selected point readouts. Defaults to `Intl.NumberFormat` in the active `locale`. React-only callback. |
| `highlight` | `ScatterPlotHighlight \| null` | Optional highlighted owner position with `x`, `y`, and `label`. Drawn as a `--ts-primary-solid` dot with a dashed ring and HTML label. |
| `selectedId` | `string \| null` | Controlled selected point id. Pass `null` for no selection. |
| `defaultSelectedId` | `string \| null` | Initial selected point id when uncontrolled. Defaults to `null`. |
| `onSelectedChange` | `(id: string \| null) => void` | Called when a point is selected by pointer or keyboard. |
| `label` | `string` | Accessible name for the scatter plot `region`. Defaults to `"{yLabel} by {xLabel}"` in English or `"{yLabel} مقابل {xLabel}"` in Arabic. |
| `locale` | `"en" \| "ar"` | Locale for default `Intl.NumberFormat` tick and value formatting, accessible point names, and default region label. Uses `en-US` or `ar-EG-u-nu-arab`, with at most two fractional digits. Defaults to `"en"`; pass `"ar"` explicitly on Arabic React pages. |

```tsx
import { ScatterPlot } from "@tensquads/ui/react";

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
/>;
```

## Axis ranges

Automatic domains and tick spacing follow the data scale, including small values such as `1e-12` and narrow ranges such as `1e12` to `1e12 + 1`. When all values on an axis are equal and nonzero, the domain adds 10% of the absolute value on each side. All-zero values use `[-1, 1]`.

Tick positions use numeric values before label formatting. For small values, pass React `formatX` or `formatY` callbacks such as `(value) => value.toExponential(2)` so the default two-fractional-digit formatting does not show distinct ticks as zero. OpenUI uses the default locale formatting.

## Tokens

- Data points use `--ts-chart-accent`, following the [DESIGN.md chart colour rule](https://github.com/moeghashim/tensquads-ui/blob/main/DESIGN.md#colour), and `--ts-scatter-point-bg` for their surface tint. Hover uses `--ts-chart-accent-hover`; selected points use `--ts-chart-accent` with a `--ts-surface` inner border. Both explicit themes and the system preference are supported.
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

Use `ScatterPlot(points, xLabel, yLabel, xDomain, yDomain, highlight, selectedId, label)`. The `points` array must contain at least one point. `formatX` and `formatY` are React-only callbacks; OpenUI streams format values with `Intl.NumberFormat` in the active locale.

OpenUI `selectedId` sets the initial selection. People can select another point locally. Changing the streamed `selectedId` remounts the chart with that selection. Use the React `selectedId` and `onSelectedChange` props when the host must control selection.

## Motion

Points use a subtle hover scale (`--ts-duration-basic`, `--ts-ease-pop`) and press scale (`0.97`). Under `prefers-reduced-motion: reduce`, scale transitions are removed and only colour transitions remain.
