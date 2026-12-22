# InsightCard

A research finding card with title, evidence sentence, optional neutral metric, optional squadmate attribution, and an optional toggle action.

## When to use

- Use `InsightCard` to present an actionable market or operational finding with supporting evidence and an optional toggle button such as "Use this".
- Use [StatTile](../StatTile/StatTile.md) for a headline KPI with a directional delta and trend sparkline.
- Use [ApprovalCard](../ApprovalCard/ApprovalCard.md) when an agent needs an explicit approve or deny decision before acting.

```tsx
import { InsightCard } from "@tensquads/ui/react";

export function LateNightGap() {
	return (
		<InsightCard
			title="No late-night smash burgers within 2 km"
			finding="Every competitor in Olaya closes by 01:00. Opening till 03:00 captures the post-midnight pickup and delivery window."
			metric={{ value: "01:00 – 03:00", label: "0 competitors open" }}
			squadmate="machu"
			actionLabel="Use this"
			appliedLabel="Used"
			defaultApplied={false}
			onAppliedChange={(applied) => console.log("Applied:", applied)}
		/>
	);
}
```

## Props

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `title` | `string` | Yes | — | Short heading of the insight. |
| `finding` | `string` | Yes | — | Evidence sentence in neutral secondary text. |
| `metric` | `InsightCardMetric` | No | — | Neutral fact with tabular numerals. |
| `squadmate` | `"petra" \| "pisa" \| "kyoto" \| "rio" \| "zurich" \| "giza" \| "machu" \| "angkor" \| "delphi" \| "sydney" \| "greenwich" \| "alexandria" \| "venice"` | No | — | Squadmate who produced the finding. See [Squadmate](../Squadmate/Squadmate.md). |
| `actionLabel` | `string` | No | — | Label of the toggle button. It is also its accessible name. |
| `appliedLabel` | `string` | No | `"Used"` | Badge text when applied ("مُعتمد" in Arabic). |
| `applied` | `boolean` | No | — | Controlled pressed state. The host updates it to commit a change. |
| `defaultApplied` | `boolean` | No | `false` | Initial pressed state when uncontrolled. |
| `onAppliedChange` | `(applied: boolean) => void \| boolean \| Promise<void \| boolean>` | No | — | Called on press. `false` or a rejection stops an uncontrolled toggle; the button is disabled while pending. |
| `disabled` | `boolean` | No | `false` | Disables the toggle button. |
| `locale` | `"en" \| "ar"` | No | `"en"` | Language of squadmate attribution and default `appliedLabel`. |
| `className` | `string` | No | — | Class name on the root `<article>`. |

### InsightCardMetric

| Field | Type | Required | Meaning |
| --- | --- | --- | --- |
| `value` | `string` | Yes | Fact value. |
| `label` | `string` | Yes | Fact label. |

## Keyboard and accessibility

- Renders a semantic `<article>` (`data-slot="insight-card"`) with `data-applied="true"` or `"false"`.
- The optional action is a UI SDK `Toggle` whose visible text and accessible name are always `actionLabel`, with `aria-pressed` reporting its state. When applied, `appliedLabel` renders outside the button as a visible `Badge` (`tone="success"`, `data-slot="insight-card-applied"`) with no live region so screen readers announce the state change once.
- Facts (`metric.value`, `metric.label`, `finding`) use neutral text tokens. The applied border and status badge use success tokens.
- Keyboard users reach the toggle button with `Tab` and toggle it with `Enter` or `Space`. Focus rings follow the 2 px `--ts-ring` rule.
- In `agent.snapshot()`, the action is a `toggle` labelled by `actionLabel`, with a boolean `pressed` state. Agents use `setPressed(true)` or `setPressed(false)` to apply or clear it. The action requires no confirmation and uses the same `onAppliedChange` acceptance, veto, and pending behavior as a user press.

## OpenUI

Use `InsightCard(title, finding, metric?, squadmate?, actionLabel?, appliedLabel?, applied?, defaultApplied?, locale?)`. Pass `null` for any omitted optional argument. When `locale` is omitted or `null`, the adapter uses `OpenUILocaleContext`, then `"en"`. The action is disabled while the stream is in progress. When a reader presses the streamed toggle action, it emits an `InsightCardAction` action turn with `{ title, applied }` and respects host acceptance or veto. Omit `applied` or pass `null` to let the card commit accepted toggles locally; a supplied boolean keeps the state controlled by the stream.
