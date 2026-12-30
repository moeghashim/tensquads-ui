# Competitor report

The study of the places near a store: a chat with the report card, the report page, and the way back to the chat.

## What it shows

Petra answers in a chat and shows a card with the title and the summary of the report. **Open full report** shows `CompetitorReport`: the summary, what to do, the map, price against rating, complaints and praise, opening hours, all places, what was not found, and the sources. A question in the ask bar goes back to the chat with that question. **Save as PDF** prints the page on A4.

The data is invented: the store, the places, the prices and the reviews do not exist.

## Files

- `CompetitorReportPage.tsx` — `"use client"`. The two views and what moves between them.
- `data.ts` — `sampleReport("en" | "ar")`, the invented report in English and Arabic.
- `competitor-report.css` — Layout of the chat and the card.

## Copy it

Copy this folder. After library styles add

```css
@import "./competitor-report.css";
```

The page:

```tsx
import { CompetitorReportPage } from "./CompetitorReportPage";

export default function Page() {
	return <CompetitorReportPage locale="en" />;
}
```

## Data

Pass your own `report`. Do not change `CompetitorReportPage.tsx` for new data.

```tsx
import type { CompetitorReportData } from "@tensquads/ui/schemas";
import { CompetitorReportPage } from "./CompetitorReportPage";
import { sampleReport } from "./data";

// Your host fills the facts. The model writes the words.
const report: CompetitorReportData = { ...sampleReport("en"), title: "Burger places near Cedar Bakery" };

export default function Page() {
	return <CompetitorReportPage locale="en" report={report} />;
}
```

- The **facts** come from your own data: `id`, `area`, `checkedAt` (`"2026-12-28"`), `radiusKm`, `currency`, `priceItem`, `hoursDay`, `reviewsRead`, `owner`, `places`, `complaints`, `praise` and `sources`.
- The **words** come from a model: `title`, `summary`, `actions` (0 to 3), `findings` and `gaps`. Give the model `CompetitorReportWordsSchema` for its structured output.
- Check the result with `CompetitorReportSchema`. Then run `findUnsupportedFigures(report)` and do not show a report that lists a figure. It cannot see a right number in a wrong sentence.
- Leave out a fact that you do not have. Never fill it with a guess. A part without enough facts is not drawn.

`id`, `checkedAt`, `title`, `summary` and `places[].id` and `places[].name` are needed. `sources`, `places`, `actions`, `findings` and `gaps` are lists and can be empty. See `npx tensquads-ui docs CompetitorReport` for every field.

`CompetitorReportPage` keeps the sent questions and the applied actions in memory. In your app, send the question to your agent in `onAsk`, start the work in `onAction` and return `false` when it fails, and keep `appliedActionIds` on your server.

`onCheckAgain` of `CompetitorReport` draws **Check again**. Pass it in `CompetitorReportPage.tsx`.

Until the library has its own report card, the card in the chat is a `Card` with a `Button`.

## Components used

`Chat`, a plain HTML `<header>`, `ChatLog`, `ChatUserMessage`, `ChatAssistantMessage`, `ChatReply`, `ChatComposer`, `Squadmate`, `Card`, `Button`, `CompetitorReport`.

## Layout

The chat takes the whole height, and only its log scrolls. The report is one column of at most `68rem`. Above `48rem`, price against rating sits beside complaints and praise. At `48rem` or less, everything is one column and Machu's face is hidden. The ask bar floats at the bottom.

## Motion and reduced motion

The page adds no motion of its own. The components follow `prefers-reduced-motion`.

## Right to left

Set `lang="ar" dir="rtl"` on `<html>` and pass `locale="ar"`. The report sets its own direction, digits and dates. Names, prices and times in the other script stay in their order.

## Accessibility

Each view has one `main` and one `h1`. Opening the report moves the focus to it. **Back to chat** moves the focus to **Open full report**, and a question moves it to the composer. Each part of the report is a named region.
