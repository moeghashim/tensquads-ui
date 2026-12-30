# ReportCard

Import `ReportCard`, `ReportDataProvider` and the types `ReportCardProps`, `ReportDataProviderProps` and `ReportSummary` from `@tensquads/ui/react`. It is a card in a chat that opens a full report of your app, such as [CompetitorReport](../CompetitorReport/CompetitorReport.md). It shows the title, a short text, the squadmate who made the report and the date.

```tsx
import { ReportCard } from "@tensquads/ui/react";

export function StudyCard({ open }: { open: () => void }) {
	return (
		<ReportCard
			title="Burger places near you"
			description="Your price is right. Your biggest chance is late at night."
			date="2026-12-28"
			onOpen={open}
		/>
	);
}
```

## Behavior

- The card has one control. Its accessible name is the label and the title of the report, for example `Open full report: Burger places near you`.
- With `onOpen` the control is a button. With `href` it is a link, and `onOpen` is not used. Give one of the two; without both the card has no control.
- The face is decoration. A screen reader hears the name of the squadmate in the text.
- `date` as `"2026-12-28"` shows as a day in the language of the card. Other text shows as written.
- The card sets its direction from `locale`. In Arabic the digits are Arabic-Indic.

## In a chat

The model gives only the id of a report. The title, the date and the text come from your app, so a model cannot write a wrong title or figure.

```tsx
import { ChatReply, ReportDataProvider, type ReportSummary } from "@tensquads/ui/react";

const reports: ReportSummary[] = [
	{ id: "olaya-burgers", title: "Burger places near you", description: "Your price is right.", date: "2026-12-28" },
];

export function Answer({ reply, open }: { reply: string; open: (id: string) => void }) {
	return (
		<ReportDataProvider reports={reports} onOpen={open}>
			<ChatReply reply={reply} />
		</ReportDataProvider>
	);
}
```

The OpenUI call is `ReportCard(reportId)`:

```text
root = ReportCard("olaya-burgers")
```

- To let a model use it, put `"ReportCard"` in `components` of `buildSystemPrompt` or `createChatHandler`, and list the ids in your instructions. The chat set of components does not include it.
- An id that the app does not have draws nothing while the reply streams. After the reply, one line says that the report is not available. The same line shows without a `ReportDataProvider`.
- Opening a report is not an answer of the owner. It sends no turn and calls no `onAction`. It works in an old reply and in a locked reply.

## Props

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `title` | `string` | Yes | — | Title of the report. |
| `description` | `string` | No | — | One or two sentences. |
| `date` | `string` | No | — | Day of the report, `"2026-12-28"`. |
| `squadmate` | `AgentSlug` | No | `"machu"` | Who made the report. |
| `actionLabel` | `string` | No | `Open full report` or `افتح التقرير الكامل` | Visible label of the control. |
| `href` | `string` | No | — | Makes the control a link. |
| `onOpen` | `() => void` | No | — | Makes the control a button. |
| `locale` | `"en" \| "ar"` | No | `"en"` | Language and direction of the card. |
| `className` | `string` | No | — | Extra class on the card. |

`AgentSlug` (from `@tensquads/ui/schemas`) is one of `petra`, `pisa`, `kyoto`, `rio`, `zurich`, `giza`, `machu`, `angkor`, `delphi`, `sydney`, `greenwich`, `alexandria` or `venice`.

### ReportDataProvider

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `reports` | `readonly ReportSummary[]` | Yes | — | The reports that the stream can name by id. |
| `onOpen` | `(id: string) => void` | Yes | — | Opens the report with this id. |
| `children` | `ReactNode` | No | — | The chat or the renderer. |

### ReportSummary

| Field | Type | Required | Meaning |
| --- | --- | --- | --- |
| `id` | `string` | Yes | The id that the model writes. |
| `title` | `string` | Yes | Title of the report. |
| `description` | `string` | No | One or two sentences. |
| `date` | `string` | No | Day of the report, `"2026-12-28"`. |
| `squadmate` | `AgentSlug` | No | Who made the report. Default `"machu"`. |
