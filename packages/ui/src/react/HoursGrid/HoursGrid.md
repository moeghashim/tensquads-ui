# HoursGrid

An hours-by-row coverage table with open spans, an optional highlighted plan row, and a marked gap window.

## When to use

- Use `HoursGrid` to compare opening hours, shift coverage, or availability across rows and highlight an uncovered time gap.
- Use [DataTable](../DataTable/DataTable.md) for general tabular records with text or numeric columns.
- Use [RunWaterfall](../RunWaterfall/RunWaterfall.md) for nested background job timelines with live playheads and step inspection.

```tsx
import { Card, HoursGrid } from "@tensquads/ui/react";

export function OpeningHoursCard() {
	return (
		<Card
			title="When they are open"
			subtitle="Hourly coverage from 11:00 to 03:00"
		>
			<HoursGrid
				caption="Competitor opening hours"
				startHour={11}
				endHour={3}
				rows={[
					{ id: "griddle", label: "Griddle & Co.", spans: [{ start: 12, end: 1 }] },
					{ id: "olaya-smash", label: "Olaya Smash House", spans: [{ start: 13, end: 0.5 }] },
					{ id: "stack-bun", label: "Stack & Bun", spans: [{ start: 11.5, end: 0 }] },
					{ id: "your-spot", label: "Your spot", spans: [{ start: 18, end: 3 }] },
				]}
				highlightedRowId="your-spot"
				gap={{ start: 1, end: 3, label: "0 open after 01:00" }}
				locale="en"
			/>
		</Card>
	);
}
```

Each column samples coverage at its labelled hour. A span includes its start and excludes its end: `{ start: 11.5, end: 13 }` marks `11:00` closed and `12:00` open. Write midnight at the end of the day as either `end: 0` or `end: 24` (`{ start: 18, end: 24 }` and `{ start: 18, end: 0 }` produce the same coverage); `start: 24` is invalid. The grid does not draw partial-hour bars. The host chooses the gap and its label; the grid does not calculate uncovered hours. Open cells in the gap keep their open or highlighted fill.

## Props

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `caption` | `string` | Yes | — | Visually hidden `<caption>` that names the table. |
| `startHour` | `number` | Yes | — | First hour column, integer 0 to 23. |
| `endHour` | `number` | Yes | — | Exclusive end hour, integer 0 to 24. A value at or below `startHour` crosses midnight; equal values show 24 columns. |
| `rows` | `readonly HoursGridRow[]` | Yes | — | Rows of the table. |
| `highlightedRowId` | `string` | No | — | Row highlighted as the owner's plan with `--ts-primary-solid`. |
| `gap` | `HoursGridGap` | No | — | Marked window; marks headers, outlines closed cells and shows a success `Badge`. |
| `scrollToGap` | `boolean` | No | `true` | With horizontal scroll and a `gap`, scrolls the first gap column into view once on mount. |
| `locale` | `"en" \| "ar"` | No | `"en"` | Formats hour headers and localizes screen-reader cell states. |

Native `div` props (except `children`) are also forwarded.

### HoursGridRow

| Field | Type | Required | Meaning |
| --- | --- | --- | --- |
| `id` | `string` | Yes | Unique row id. |
| `label` | `string` | Yes | Row header text. |
| `spans` | `readonly HoursSpan[]` | Yes | Open spans. |

### HoursSpan

| Field | Type | Required | Meaning |
| --- | --- | --- | --- |
| `start` | `number` | Yes | Clock hour from 0 up to but excluding 24. |
| `end` | `number` | Yes | Clock hour from 0 to 24. `0` and `24` both mean midnight at the end of the day. `end <= start` crosses midnight; equal values or `0` to `24` cover 24 hours. |

### HoursGridGap

| Field | Type | Required | Meaning |
| --- | --- | --- | --- |
| `start` | `number` | Yes | Same rules as `HoursSpan.start`. |
| `end` | `number` | Yes | Same rules as `HoursSpan.end`. |
| `label` | `string` | Yes | Badge text of the window. |

## Keyboard and accessibility

- Renders a semantic HTML `<table>` with `<caption>`, `<th scope="col">` hour headers (announcing full hours such as `22:00` or `٢٢:٠٠`), and `<th scope="row">` row labels so screen readers announce cells as `"Griddle & Co., 22:00, open"`.
- The gap window is never communicated by colour alone: `gap.label` renders as a visible `Badge`, and empty gap cells announce `"closed, gap"` (`"مغلق، فجوة"` in Arabic).
- The scroll frame is keyboard focusable (`tabIndex={0}`) with a 2 px `--ts-ring` focus outline so keyboard users can scroll wide tables horizontally.
- In right-to-left (`dir="rtl"`), hour columns and row headers mirror automatically using logical CSS properties, and narrow viewports scroll inline inside the grid frame without overflowing the page.

## OpenUI

Use `HoursGrid(caption, startHour, endHour, rows, highlightedRowId?, gap?, locale?)` where each row has `{ id, label, spans: [{ start, end }] }` and `gap` has `{ start, end, label }`.

Pass `null` for an omitted `highlightedRowId` or `gap`. OpenUI requires at least one row. When `locale` is omitted, the adapter uses `OpenUILocaleContext`, then `"en"`. OpenUI uses the default scroll-to-gap behavior; `scrollToGap` is available only in React.
