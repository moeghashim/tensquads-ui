# CompetitorReport

Import `CompetitorReport` and the type `CompetitorReportProps` from `@tensquads/ui/react`. It is the page of a study of the places near a store. Your app fills the facts. A model writes the words. The page hides sections that lack enough data. Your app must check the model’s words before rendering the report.

```tsx
import { CompetitorReport } from "@tensquads/ui/react";
import type { CompetitorReportData } from "@tensquads/ui/schemas";

// The store, the places, the prices and the reviews are invented.
const report: CompetitorReportData = {
	id: "burgers-olaya",
	area: "Olaya",
	checkedAt: "2026-12-28",
	radiusKm: 2,
	currency: "SAR",
	priceItem: "Classic burger",
	hoursDay: "Thursday",
	reviewsRead: 420,
	owner: { name: "Your shop", lat: 24.6935, lng: 46.685, rating: 4.3, price: 36, hours: [{ start: 12, end: 0 }] },
	places: [
		{ id: "griddle", name: "Griddle & Co.", lat: 24.6953, lng: 46.6816, rating: 4.6, price: 41, hours: [{ start: 12, end: 1 }] },
		{ id: "olaya", name: "Olaya Smash House", lat: 24.6997, lng: 46.6864, rating: 4.4, price: 38, hours: [{ start: 13, end: 0.5 }] },
		{ id: "stack", name: "Stack & Bun", lat: 24.6883, lng: 46.6758, rating: 4.2, price: 32, hours: [{ start: 11.5, end: 0 }] },
	],
	complaints: [
		{ label: "Slow delivery", count: 48 },
		{ label: "Soggy buns", count: 31 },
	],
	praise: [
		{ label: "Crispy edges", count: 90 },
		{ label: "Soft bun", count: 62 },
	],
	sources: [
		{ id: "reviews", title: "Public reviews", url: "https://example.com/reviews", quote: "We waited a long time." },
	],
	title: "Burger places near you",
	summary: "Your price is in the middle. Guests near you complain about slow delivery.",
	actions: [
		{
			id: "delivery",
			title: "Win on delivery",
			finding: "48 reviews mention slow delivery.",
			metric: { value: "48", label: "reviews about slow delivery" },
			actionLabel: "Ask for a delivery plan",
			sourceIds: ["reviews"],
		},
	],
	findings: [],
	gaps: ["Delivery fees: no place publishes them."],
};

export function ReportPage({ openChat, back }: { openChat: (question?: string) => void; back: () => void }) {
	return (
		<main>
			<CompetitorReport report={report} onBack={back} onAsk={openChat} />
		</main>
	);
}
```

With little data, only the parts that have facts show. This report has no place, so it has no map, chart, hours or table.

```tsx
import { CompetitorReport } from "@tensquads/ui/react";
import type { CompetitorReportData } from "@tensquads/ui/schemas";

const report: CompetitorReportData = {
	id: "bakeries-olaya",
	checkedAt: "2026-12-28",
	places: [],
	sources: [],
	title: "Bakeries near you",
	summary: "Machu could not find a bakery near you.",
	actions: [],
	findings: [],
	gaps: ["No public listing shows a bakery in this area."],
};

export function ReportPage() {
	return (
		<main>
			<CompetitorReport report={report} />
		</main>
	);
}
```

The `competitor-report` template adds a chat, the report card and the way back: `npx tensquads-ui add competitor-report`.

`CompetitorReport` has no OpenUI definition. It is a whole page from the facts of your app, not part of a reply.

## Props

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `report` | `CompetitorReportData` | Yes | — | The facts and the words. |
| `locale` | `"en" \| "ar"` | No | `"en"` | Language of the page copy, digits, dates and direction. |
| `onBack` | `() => void` | No | — | Draws **Back to chat**. |
| `onAsk` | `(question: string) => void` | No | — | Draws the `AskBar` and receives the question. |
| `onAction` | `(actionId: string) => void \| boolean \| Promise<void \| boolean>` | No | — | Shows a button for each action with an `actionLabel`. Return `false`, or a promise of `false`, when it fails. |
| `appliedActionIds` | `readonly string[]` | No | — | The actions that are applied. Without it, the cards keep their own state. |
| `onCheckAgain` | `() => void` | No | — | Draws **Check again**. |
| `onPrint` | `() => void` | No | Browser print | What **Save as PDF** does. That button always shows. |
| `actions` | `ReactNode` | No | — | More actions in the header. |

The page forwards the other `div` props except `children`. A control without its handler is not drawn.

## Data

`CompetitorReportSchema` and `CompetitorReportData` come from `@tensquads/ui/schemas`, which is safe on a server. A wrong report fails with a path: a repeated id of a place, source or action, a `sourceIds` entry without a source, a latitude without a longitude, a rating outside 0 to 5, or a price without `currency`.

The facts:

| Field | Type | Meaning |
| --- | --- | --- |
| `id` | `string` | Required. |
| `checkedAt` | `string` | Required. The day, as `"2026-12-28"`. The page shows the date and never "today" or "2 days ago". |
| `area` | `string` | The name of the area. |
| `radiusKm` | `number` | Positive search radius in kilometres. The page ignores it if any known distance exceeds it. |
| `currency` | `string` | Three uppercase letters, such as `"SAR"`. Needed for a price. |
| `priceItem` | `string` | What the prices are for. |
| `hoursDay` | `string` | The day of the opening hours, as you write it. |
| `reviewsRead` | `number` | How many reviews were read. |
| `owner` | `{ name, lat?, lng?, rating?, price?, hours? }` | The store of the owner. |
| `places` | array, up to 20 | Required. Use `[]` for no places. `{ id, name, lat?, lng?, rating?, reviewCount?, price?, priceLevel?, hours?, note?, sourceIds? }`. `priceLevel` is 1 to 4. |
| `complaints`, `praise` | `{ label, count }[]` | What guests say, with the number of mentions. |
| `sources` | `{ id, title, url?, quote? }[]` | Required, can be empty. `url` is `http` or `https`. |

`hours` is a list of `{ start, end }` in hours of the day: `12.5` is 12:30. An earlier end means the span crosses midnight. Equal start and end times mean open all day. `[]` means closed that day. Leave `hours` out when you do not know them.

The words, which `CompetitorReportWordsSchema` describes for a model:

| Field | Type | Meaning |
| --- | --- | --- |
| `title` | `string` | Also the title of the PDF. |
| `summary` | `string` | One to three sentences. |
| `actions` | up to 3 | `{ id, title, finding, metric?: { value, label }, actionLabel?, sourceIds? }`. |
| `findings` | up to 6 | `{ text, sourceIds? }`. They show under **Also found**. |
| `gaps` | `string[]`, up to 5 | They show under **What Machu could not find**. |

For every `sourceIds` field, use IDs from `sources`, never IDs of places. The page shows source numbers only at the findings under **Also found**. The schema accepts `sourceIds` of an action and of a place, and checks them, but the page does not show them. Each source still shows under **How Machu made this**.

## When a part is drawn

| Part | Needs |
| --- | --- |
| What to do | At least one action. |
| Also found | At least one finding. |
| Map | The coordinates of the owner and of one place. |
| Price against rating | Three places with a price and a rating, and `currency`. |
| Complaints, praise | Two rows each. |
| Opening hours | Two places with `hours`. |
| All places | One place. A column shows when one place has its value; an empty cell says **Not found**. |
| What Machu could not find | One gap. |
| How Machu made this | Always. |

The page computes only from the facts: the number of places, their distances, the direction with no place, and the hours when all places with known hours are closed. It looks for a gap only when there are at least two places and all have coordinates. It writes no other sentence about the data.

## Check the words

`findUnsupportedFigures(report)` from `@tensquads/ui/schemas` returns `{ field, figure }[]`: each number in the words that is not in the facts. It reads Latin and Arabic digits, separators, percent and times. Write times with minutes, such as `21:00`, or as `9 pm`. A bare hour is read as a plain number. An hour with am or pm is a time, also without minutes: `11 pm`, `1 a.m.`, `١ صباحًا`, `١١:٣٠ م`. A time is supported when it is a start or an end of hours in the facts, or is written in a fact text. The day and the month of `checkedAt` are accepted only inside a written date: with the name of the month in English or Arabic, such as `28 December` or `٢٨ ديسمبر`, or in digits with the year, such as `2026-12-28` or `28/12/2026`. The year is also accepted alone. `priceLevel` is not accepted as a number, because the page shows it as signs. It accepts the numbers in the quotes of the sources, the number of places, and the lowest, highest and average price and rating. Distances that the page computes are not accepted.

A percentage needs a matching percentage in the fact text. A count alone cannot support it. Averages use only places with a known value and exclude the owner. Write a non-integer average rating with at least one decimal place.

The checker may flag `28` in “Checked on December 28 in Olaya” because a month-first date needs the matching year, the end of the text, or punctuation followed by a space or the end of the text.

It cannot see a number that is written as a word, and it cannot see a right number in a wrong sentence. It does not replace a person who reads the report.

## Behavior

- The map, the price chart and the table select the same place. The first place starts selected. A view clears its selection if it lacks the data to show that place. Changing `report.id` resets the selection and locally applied actions.
- The source links open in a new tab without access to your page. The words of a model are text, never HTML.
- Names, prices and times in the other script keep their order.
- Each part is a named region, and the headings are in order.

## Print

**Save as PDF** prints the page on A4 with 14mm margins. The page is always light, also from a dark page, and the title of the report names the file. Buttons, the ask bar, the map controls and the selection do not print. Each source with a URL prints its address. The browser tries to keep cards and table rows together. The sources section can span pages. The table header repeats on each page of the table. The map prints with its streets when they have loaded, and on plain ground when they have not. Its credit prints in both cases.

While the page is mounted, it adds an `@page` rule for A4. Do not mount it on a page that you print at another size.

## Motion

The page adds no motion of its own. Its components follow `prefers-reduced-motion`.
