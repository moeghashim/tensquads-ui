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

| Prop | Type | Behaviour |
| --- | --- | --- |
| `caption` | `string` | Visually hidden `<caption>` naming the table for assistive technology. |
| `startHour` | `number` | First hour column on the 24-hour clock (integer `0`–`23`). |
| `endHour` | `number` | Exclusive end hour (integer `0`–`24`). Values less than or equal to `startHour` cross midnight; equal endpoints show 24 columns. |
| `rows` | `readonly HoursGridRow[]` | Rows with `id`, `label`, and `spans` (`readonly HoursSpan[]`). `start` is a clock hour from `0` up to but excluding `24`; `end` accepts `0`–`24` (including fractional hours). Both `end: 0` and `end: 24` mean midnight at the end of the day (`{ start: 18, end: 24 }` is the same as `{ start: 18, end: 0 }`). Spans where `end <= start` cross midnight; equal endpoints (or `0` to `24`) cover 24 hours. |
| `highlightedRowId` | `string` | Optional row ID highlighted as the owner's plan using the strong tone (`--ts-primary-solid`). |
| `gap` | `HoursGridGap` | Optional host-supplied window (`{ start, end, label }`) with the same endpoint rules as row spans (`end` accepts `0` or `24` for midnight, and equal endpoints or `0` to `24` cover 24 hours). Marks hour headers, outlines closed cells in the window, and renders a visible success `Badge` with `label`. |
| `scrollToGap` | `boolean` | When `true` and the grid scrolls horizontally with a `gap`, scrolls the first gap column into view once on mount using the logical scroll direction without moving page scroll or stealing focus. Defaults to `true`. |
| `locale` | `"en" \| "ar"` | Formats hour headers with `Intl` (`en-US` or `ar-EG-u-nu-arab`) and localizes screen-reader cell states. Defaults to `"en"`. |

Each column samples coverage at its labelled hour. A span includes its start and excludes its end: `{ start: 11.5, end: 13 }` marks `11:00` closed and `12:00` open. Write midnight at the end of the day as either `end: 0` or `end: 24` (`{ start: 18, end: 24 }` and `{ start: 18, end: 0 }` produce the same coverage); `start: 24` is invalid. The grid does not draw partial-hour bars. The host chooses the gap and its label; the grid does not calculate uncovered hours. Open cells in the gap keep their open or highlighted fill.

## Keyboard and accessibility

- Renders a semantic HTML `<table>` with `<caption>`, `<th scope="col">` hour headers (announcing full hours such as `22:00` or `٢٢:٠٠`), and `<th scope="row">` row labels so screen readers announce cells as `"Griddle & Co., 22:00, open"`.
- The gap window is never communicated by colour alone: `gap.label` renders as a visible `Badge`, and empty gap cells announce `"closed, gap"` (`"مغلق، فجوة"` in Arabic).
- The scroll frame is keyboard focusable (`tabIndex={0}`) with a 2 px `--ts-ring` focus outline so keyboard users can scroll wide tables horizontally.
- In right-to-left (`dir="rtl"`), hour columns and row headers mirror automatically using logical CSS properties, and narrow viewports scroll inline inside the grid frame without overflowing the page.

## OpenUI

Use `HoursGrid(caption, startHour, endHour, rows, highlightedRowId?, gap?, locale?)` where each row has `{ id, label, spans: [{ start, end }] }` and `gap` has `{ start, end, label }`.

Pass `null` for an omitted `highlightedRowId` or `gap`. OpenUI requires at least one row. When `locale` is omitted, the adapter uses `OpenUILocaleContext`, then `"en"`. OpenUI uses the default scroll-to-gap behavior; `scrollToGap` is available only in React.
