# StageTrack

`StageTrack` shows an ordered sequence of stages with optional squadmate owners above a segmented progress rail and stage labels below. Stages before the active stage fill as done, the active stage highlights with its owner in motion, and later stages stay upcoming.

```tsx
import { StageTrack } from "@tensquads/ui/react";

export function ResearchStages() {
	return (
		<StageTrack
			stages={[
				{ id: "idea", label: "Idea", owner: "petra" },
				{ id: "market", label: "Market", owner: "machu" },
				{ id: "website", label: "Website", owner: "angkor" },
				{ id: "menu", label: "Menu", owner: "alexandria" },
				{ id: "launch", label: "Launch", owner: "rio" },
			]}
			activeStageId="market"
			title="Researching your market"
			ownerTag="Machu · Market researcher"
		/>
	);
}
```

## Props

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `stages` | `readonly StageTrackStage[]` | Yes | — | Ordered stages. |
| `activeStageId` | `string` | Yes | — | Current stage; earlier are done, later upcoming. |
| `title` | `string` | No | — | Heading of the current stage. |
| `ownerTag` | `string` | No | — | Owner label in an info `Badge`. |
| `activeState` | `"blocked" \| "checking" \| "done" \| "dropped" \| "escalated" \| "idle" \| "planning" \| "running" \| "sentback" \| "waiting"` | No | `"planning"` | State of the active `Squadmate`. See [Squadmate](../Squadmate/Squadmate.md). |
| `locale` | `"en" \| "ar"` | No | `"en"` | Stage and squadmate names. |

Native `section` props (except `title`) are also forwarded.

### StageTrackStage

| Field | Type | Required | Meaning |
| --- | --- | --- | --- |
| `id` | `string` | Yes | Unique id. |
| `label` | `string` | Yes | Stage name. |
| `owner` | `"petra" \| "pisa" \| "kyoto" \| "rio" \| "zurich" \| "giza" \| "machu" \| "angkor" \| "delphi" \| "sydney" \| "greenwich" \| "alexandria" \| "venice"` | No | Squadmate that owns the stage. |

## Accessibility and RTL

`StageTrack` renders a `<section>` containing an ordered list (`<ol>`). The active stage carries `aria-current="step"`, and each list item carries a localized accessible name with its state (for example `"Market, current"` in English and gender-neutral `"السوق، حاليًا"` in Arabic). Only the active stage's `Squadmate` animates (D33). Layout uses logical CSS properties so the stage order and header mirror automatically in RTL, and portraits shrink at phone widths to fit 390 px without horizontal overflow.

## OpenUI

Use `StageTrack(stages, activeStageId, title?, ownerTag?, activeState?)` where each stage has `id`, `label`, and optional `owner`. The adapter reads `OpenUILocaleContext` (defaulting to `"en"`).

## Motion

Segment widths follow `--ts-spring-smooth`. The active owner enters with `--ts-spring-snappy`. Reduced motion updates the fill immediately and fades the owner into place. The portrait follows Squadmate’s motion settings.
