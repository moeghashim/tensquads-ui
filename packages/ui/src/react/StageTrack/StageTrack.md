# StageTrack

`StageTrack` shows an ordered sequence of stages with optional squadmate owners above a segmented progress rail and stage labels below. Stages before the active stage fill as done, the active stage highlights with its owner in motion, and later stages stay upcoming.

| Prop | Type | Behaviour |
| --- | --- | --- |
| `stages` | `readonly StageTrackStage[]` | Ordered list of stages with `id`, `label`, and optional `owner` (`AgentSlug`). |
| `activeStageId` | `string` | Controlled identifier of the current stage. Earlier stages are `"done"`, the match is `"current"`, and later stages are `"upcoming"`. |
| `title` | `string` | Optional heading for the current stage shown at the inline start of the header row. |
| `ownerTag` | `string` | Optional owner label rendered inside `Badge` with `tone="info"` at the inline end of the header row. |
| `activeState` | `AgentState` | Loop state passed to the active stage's `Squadmate`. Defaults to `"planning"`. |
| `locale` | `"en" \| "ar"` | Locale for stage accessible names and squadmate names. Defaults to `"en"`. |

```tsx
import { StageTrack } from "@tensquads/ui/react";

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
/>;
```

## Accessibility and RTL

`StageTrack` renders a `<section>` containing an ordered list (`<ol>`). The active stage carries `aria-current="step"`, and each list item carries a localized accessible name with its state (for example `"Market, current"` in English and gender-neutral `"السوق، حاليًا"` in Arabic). Only the active stage's `Squadmate` animates (D33). Layout uses logical CSS properties so the stage order and header mirror automatically in RTL, and portraits shrink at phone widths to fit 390 px without horizontal overflow.

## OpenUI

Use `StageTrack(stages, activeStageId, title?, ownerTag?, activeState?)` where each stage has `id`, `label`, and optional `owner`. The adapter reads `OpenUILocaleContext` (defaulting to `"en"`).

## Motion

Segment fills transition inline size over `--ts-duration-enter` and `--ts-ease-move`, and the active owner enters with `--ts-duration-enter` and `--ts-ease-pop` while its `Squadmate` animates. The owner wrapper and rail honour both `prefers-reduced-motion` and `[data-ts-motion-reduced]`: movement is replaced with a fade over `--ts-duration-basic` and `--ts-ease-basic`. The active owner's portrait follows Squadmate's own motion rules (D56).
