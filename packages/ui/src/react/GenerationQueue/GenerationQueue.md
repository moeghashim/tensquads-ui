# GenerationQueue

A gallery of image, video and audio generation jobs in their live states, with a type filter and cancel, retry and open actions.

Pass `jobs` in newest-first order. Each job has a unique `id`, `type` (`"image"`, `"video"`, or `"audio"`), `prompt`, and `status` (`"queued"`, `"running"`, `"done"`, or `"failed"`). Optional fields supply `position` for queued jobs, `progress` (0–100) and `eta` (seconds or display text) for running jobs, `src` for a completed image or video poster, `seconds` for video or audio duration, `error` for failed jobs, and `meta` for an identifier such as a SKU. Video posters must use an image URL. Audio uses a static waveform and does not consume `src`.

For completed video jobs, pass `videoSrc` as a string or a readonly array of `VideoSource` objects with `src` and optional `type`. Use HTTP(S) or root-relative paths for playback. Keep the poster in `src`. Hover plays a muted inline preview that resets on pointer leave. Touch and reduced motion (`prefers-reduced-motion` or `data-ts-motion-reduced`) skip the preview. Open shows a VideoPlayer dialog unless you supply `onOpen`. Escape or Close returns focus to Open.

The host owns job updates. Callbacks request an action; they do not remove jobs, retry generation, or open media automatically. Update `jobs` after Cancel or Retry, and handle image opening in `onOpen`.

| Prop | Type | Behaviour |
| --- | --- | --- |
| `jobs` | `readonly GenerationJob[]` | Generation jobs in newest-first order. |
| `title` | `string` | Optional heading text. Defaults to `"Generation queue"` in English and `"طابور التوليد"` in Arabic. |
| `filter`, `defaultFilter` | `GenerationFilter` | Controlled or initial media filter (`"all"`, `"image"`, `"video"`, `"audio"`). |
| `onFilterChange` | `(filter: GenerationFilter) => void` | Called when the active media filter changes. |
| `onCancel` | `(job: GenerationJob) => void` | Called when Cancel is pressed on a queued or running tile. |
| `onRetry` | `(job: GenerationJob) => void` | Called when Retry is pressed on a failed tile. |
| `onOpen` | `(job: GenerationJob) => void` | Called when Open is pressed on a completed image or playable video tile. Overrides the video dialog. |
| `locale` | `"en" \| "ar"` | Formats counts, percentages, durations, and default labels for the locale. |
| `disabled` | `boolean` | Disables interactive tile actions. |
| `labels` | `Partial<GenerationQueueLabels>` | Optional overrides for default UI strings. |

Queued tiles show their place in line and a Cancel button. Running tiles use the info colour (`--ts-info-solid`, `--ts-info-surface`) for progress, percentage, time left, and a Cancel button; running images and videos resolve with the content-resolve recipe when they finish, video shows a four-frame filmstrip, and audio shows a calm waveform. Done tiles show the completed image thumbnail with an Open button, a video poster with duration, or a static audio waveform. Failed tiles show the error message on a danger surface with a Retry button and a Failed badge.

The type filter uses `SegmentedControl` (`role="radiogroup"` with `role="radio"` items and roving focus). Arrow keys move between All, Images, Video, and Audio, following the document direction in RTL. Every control has an accessible name. Tile action buttons link to their tile prompt through `aria-describedby`. Filter counts and the generating summary include all jobs, regardless of the active filter. A polite live region (`role="status"`) announces generating, queued, and failed counts when counts change, never on per-frame progress updates.

Under `prefers-reduced-motion: reduce`, progress bars update without transitions, spinning indicators pulse calmly, and completed images and videos fade in without blur. New tiles enter while existing tiles reorder in both grid axes. Retry swaps the failed tile icon back to its media icon. Reduced motion replaces tile movement and icon scaling with fades.

```tsx
import { GenerationQueue } from "@tensquads/ui/react";

export function StudioQueue() {
  return (
    <GenerationQueue
      title="Catalog studio queue"
      jobs={[
        { id: "g1", type: "image", prompt: "Ceramic kettle studio angle", status: "done", meta: "SKU-1042" },
        { id: "g2", type: "image", prompt: "Linen runner daylight flatlay", status: "running", progress: 64, eta: 12 },
        { id: "g3", type: "video", prompt: "Espresso cup turntable", status: "queued", position: 2 },
        { id: "g4", type: "image", prompt: "Brass grinder macro detail", status: "failed", error: "Model timed out" },
      ]}
      onCancel={(job) => console.log("cancel", job.id)}
      onRetry={(job) => console.log("retry", job.id)}
      onOpen={(job) => console.log("open", job.id)}
    />
  );
}
```

## OpenUI

Use `GenerationQueue(title?, jobs, defaultFilter?)`. The adapter reads `OpenUILocaleContext` (defaulting to `"en"`). Cancel, Retry, and Open emit chat actions (`"cancel"`, `"retry"`, `"open"`) with `{ id, type, status, prompt }` and lock that tile immediately while pending and after acceptance; a veto or failure unlocks it.

Credits: UI Stacks (MIT; idea only, no code copied).
