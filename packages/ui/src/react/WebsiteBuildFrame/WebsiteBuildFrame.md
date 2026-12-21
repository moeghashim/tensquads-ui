# WebsiteBuildFrame

`WebsiteBuildFrame` renders a browser frame that assembles a generated site section by section, with research-finding tags, expandable "why" notes attributed to the builder squadmate, controlled or uncontrolled device and frame-locale switches, and an optional side list of build steps.

| Prop | Type | Behaviour |
| --- | --- | --- |
| `address` | `string` | Site address shown in the browser bar, isolated left to right. |
| `sections` | `readonly WebsiteBuildSection[]` | Ordered sections with `id`, `tag`, optional `tagTone`, `title`, optional `stepLabel`, optional `body` or `children`, `why`, `state` (`"queued" \| "building" \| "done"`), and optional `variant` (`"hero" \| "default"`). |
| `status` | `"building" \| "ready"` | Sets the browser chrome status badge tone and default label. Defaults to `"building"`. |
| `statusLabel` | `string` | Optional override for the status badge text. |
| `agent` | `AgentSlug` | Builder squadmate shown in the step rail and inside open "why" notes. Defaults to `"angkor"`. |
| `device` / `defaultDevice` | `"desktop" \| "mobile"` | Controls or initializes the frame width (`"desktop"` fills the stage; `"mobile"` constrains to `25.5rem`). Defaults to `"desktop"`. |
| `onDeviceChange` | `(device: WebsiteBuildDevice) => void` | Fires when the user switches device preview. |
| `frameLocale` / `defaultFrameLocale` | `"en" \| "ar"` | Controls or initializes the `lang` and `dir` of the framed site content. Defaults to `locale`. |
| `onFrameLocaleChange` | `(locale: Locale) => void` | Fires when the user switches the framed site language. |
| `selectedSectionId` / `defaultSelectedSectionId` | `string \| null` | Controls or initializes which section's "why" note is open. Only one note opens at a time. |
| `onSelectedSectionChange` | `(sectionId: string \| null) => void` | Fires when a section's "why" note opens or closes. |
| `showSteps` | `boolean` | Shows or hides the side card of build steps mirroring `sections`. Defaults to `true`. |
| `showControls` | `boolean` | Shows or hides the built-in device and site-language `SegmentedControl` switches. Defaults to `true`. |
| `followBuild` | `boolean` | When a section changes to `building`, scrolls the frame's nearest scroll container so that the section starts near the top. Defaults to `false`. See "Follow the build". |
| `locale` | `"en" \| "ar"` | Locale for the outer chrome, step rail, and default labels. Defaults to `"en"`. |
| `labels` | `Partial<WebsiteBuildFrameLabels>` | Overrides for default control and status labels. |

```tsx
import { Button, WebsiteBuildFrame } from "@tensquads/ui/react";

<WebsiteBuildFrame
	address="nightgriddle.sa"
	status="building"
	sections={[
		{
			id: "hero",
			tag: "Open till 3 am — no one else is",
			tagTone: "discovery",
			title: "Crisp smash burgers in Olaya, hot until 3 am",
			stepLabel: "Hero & late-night promise",
			body: "Double-seared beef on toasted brioche, packed in vented boxes.",
			why: "Research found 0 of 6 Olaya competitors open after 01:00.",
			state: "done",
			variant: "hero",
			children: <Button>Order from interactive menu</Button>,
		},
		{
			id: "menu",
			tag: "Priced under the area average",
			tagTone: "success",
			title: "Four focused burgers, made to order",
			stepLabel: "Menu preview",
			why: "Classic Smash at SAR 34 sits under the SAR 38 area average.",
			state: "building",
		},
		{
			id: "location",
			tag: "Olaya · 18:00 – 03:00 daily",
			title: "Location & hours",
			why: "Highlights late-night hours and 12-minute counter pickup.",
			state: "queued",
		},
	]}
/>;
```

The host supplies each section's build state. Changing `status` updates the overall badge and builder portrait state; update `sections` separately to advance the build.

## Section states

| State | Outline | What shows |
| --- | --- | --- |
| `queued` | Dashed, quiet | The tag, dimmed. Still placeholders (`Skeleton`) for the title, the body and the content block. The visible title is hidden; the section trigger reads "title — Queued". |
| `building` | Dashed, info colour, info surface | The tag and the "Building" label. The placeholders pulse. The title resolves first, then the body, then the content block appears from the top down (see "Motion"). |
| `done` | Normal | The full content, with no placeholders. |

The "Building" label sits beside the tag when the section head is at least `22rem` wide, as in the comp. In a narrower section the label would need a row of its own, so it moves out of the flow onto the top border of the section at the inline end, on an opaque surface. The tag row then wraps as it does in the other states, and the word stays whole. The label keeps its place in the DOM and in the trigger's accessible name.

The content (`body` and `children`) of a section that is not `done` is inert: it cannot take focus, assistive technology does not read it, and pointer events do not reach it. The section trigger stays outside that content, so the "why" note opens in every state.

### Keep the frame size stable

Pass `body` and `children` from the first state on, even while the section is `queued`. The frame lays out the final content in every state, keeps it invisible, and draws the placeholders over it, so the frame does not change its block size when a section goes from `queued` to `building` to `done`.

A section with `body`, `children` or both shows placeholders only over that content. A host that cannot pass either one early gets default placeholders under the title: two text lines (`Skeleton` text, 65% wide) and a block of `4.5rem`. These default placeholders go away when the host passes content or the section is `done`, so the section then takes the size of that content.

## Follow the build

With `followBuild`, the frame scrolls its nearest scroll container (or the page) when a section changes to `building`, so that the section starts near the top. Like `scrollIntoView`, it keeps the section's `scroll-margin-block-start` (`var(--ts-space-4)`) and the container's `scroll-padding-block-start` clear, so a host with a sticky header sets `scroll-padding-block-start` on its scroll container. Only that one container scrolls. The rules:

- It never moves focus.
- It does not scroll while focus is inside a section of the frame, so a reader who works in a section is not pulled away.
- It does not scroll on mount, even for a section that is already `building`.
- It scrolls smoothly, and instantly under `prefers-reduced-motion: reduce` or `[data-ts-motion-reduced]`.
- If more than one section changes to `building` at once, it follows the first in order.

## Changed in v0.23

- Before v0.23, a `queued` section did not render its `body` and `children`. Now the frame renders them in every state, keeps them invisible and inert until the section is `done`, and draws placeholders over them. This keeps the frame size stable during the build.
- Host content now mounts while its section is `queued`, so data loading and effects in it start earlier than before.
- A test that checked that queued content is absent must now check that it is hidden or inert (for example `toBeHidden()` or the `inert` attribute on `[data-slot="website-build-frame-section-content"]`), not that the text is missing from the DOM.
- New prop `followBuild` and the build reveal (see "Section states", "Follow the build" and "Motion").

## Section labels (`stepLabel`, `title`, and `tag`)

- `title` is the visible section heading rendered inside the framed website.
- `tag` is the short research-finding pill shown above `title` inside the framed website and as the secondary line in the build steps list.
- `stepLabel` is an optional short label for the build steps list when `title` is a full-length marketing headline. For example, pair `title: "Crisp smash burgers in Olaya, hot until 3 am"` and `tag: "Open till 3 am — no one else is"` with `stepLabel: "Hero & late-night promise"`.
- When `stepLabel` is omitted, the step list falls back to `title`. The secondary tag line is omitted when `tag` is blank or matches the resolved step label after trimming leading and trailing whitespace. The comparison is case-sensitive; displayed text keeps its original whitespace.

Switching the frame locale changes its built-in labels, `lang`, and `dir`. It does not translate section content. Use `frameLocale` and `onFrameLocaleChange` to supply translated tags, titles, step labels, body, children, and why notes:

```tsx
import { Button, WebsiteBuildFrame, type WebsiteBuildSection } from "@tensquads/ui/react";
import type { Locale } from "@tensquads/ui/schemas";
import { useState } from "react";

function sectionsFor(frameLocale: Locale): WebsiteBuildSection[] {
  return frameLocale === "ar"
    ? [
        {
          id: "hero",
          tag: "مفتوح حتى ٣ فجراً — بلا منافس",
          tagTone: "discovery",
          title: "برجر سماش مقرمش في العليا، ساخن حتى ٣ فجراً",
          stepLabel: "الواجهة ووعد آخر الليل",
          body: "شريحتا لحم محمّرتان على خبز بريوش محمّص، في علب مهوّاة.",
          why: "أظهر البحث أن ٠ من ٦ منافسين في العليا يفتحون بعد ٠١:٠٠.",
          state: "done",
          variant: "hero",
          children: <Button size="sm">اطلب من القائمة التفاعلية</Button>,
        },
      ]
    : [
        {
          id: "hero",
          tag: "Open till 3 am — no one else is",
          tagTone: "discovery",
          title: "Crisp smash burgers in Olaya, hot until 3 am",
          stepLabel: "Hero & late-night promise",
          body: "Double-seared beef on toasted brioche, packed in vented boxes.",
          why: "Research found 0 of 6 Olaya competitors open after 01:00.",
          state: "done",
          variant: "hero",
          children: <Button size="sm">Order from interactive menu</Button>,
        },
      ];
}

export function LocalizedSitePreview({ locale }: { locale: Locale }) {
  const [frameLocale, setFrameLocale] = useState<Locale>(locale);
  return (
    <WebsiteBuildFrame
      address="nightgriddle.sa"
      locale={locale}
      frameLocale={frameLocale}
      onFrameLocaleChange={setFrameLocale}
      sections={sectionsFor(frameLocale)}
    />
  );
}
```

## Accessibility and RTL

Device and site-language switches use `SegmentedControl` with localized accessible names. Section "why" notes use UI SDK's single-open collapsible `Accordion`: each section exposes a button trigger (`data-slot="accordion-trigger"`) with `aria-expanded` and `aria-controls` for its panel. Click the section surface, or press `Enter` or `Space` on its trigger or side-list button, to toggle the note. `Escape` from a section or side-list button closes the note and returns focus to the opening button. Clicking nested interactive controls inside `body` or `children` (native controls, ARIA widget roles, editable elements, or focusable elements with non-negative `tabindex`) does not toggle the note. Labels associated with controls, through nesting or `htmlFor`, activate their controls without toggling the note. The framed site content applies `lang` and `dir` from the active frame locale, so an Arabic site mirrors right to left inside an English page.

## OpenUI

Use `WebsiteBuildFrame(address, sections, device?, locale?, status?, agent?, showSteps?, followBuild?)`. `followBuild` defaults to `false`. Each section object takes `id`, `tag`, `title`, `why`, and `state`, plus optional `tagTone`, `stepLabel`, `body`, and `variant`.

OpenUI requires at least one section and accepts `body` as text only; React `body` and `children` accept React nodes. OpenUI `device` and `locale` set the initial device mode and framed site language (`defaultFrameLocale`), even when they arrive later in a stream; outer control labels read `OpenUILocaleContext` (defaulting to `"en"`). Updates to other arguments keep the reader's switches while the streamed `device` and `locale` stay unchanged. Supply section text in that locale; switching the language changes labels and direction without translating the stream's text.

## Motion

The build reveal follows the approved comp (PLAN.md D70, "Work view") and the "Content resolve" recipe in DESIGN.md §5. Times count from the moment a section changes to `building`:

| Time | What happens | Duration and easing |
| --- | --- | --- |
| 0 s | The outline takes the info colour and the "Building" label shows. The placeholders pulse. | `--ts-duration-basic`, `--ts-ease-basic` |
| 0.9 s | The title placeholder fades out and the title rises in. | `--ts-duration-enter`, `--ts-ease-enter` |
| 1.25 s | The body placeholder fades out and the body rises in. | `--ts-duration-enter`, `--ts-ease-enter` |
| 1.45 s | The content block appears from the top down. Its placeholder fades out at the end. | 1.2 s, `--ts-ease-move` |

A section that is `building` on mount plays the reveal once. Only the loading state loops: building placeholders and the building dot pulse; queued placeholders stay still. Sections that are `done` on mount never animate and show their final state, and a section that goes straight to `done` shows its content at once. Changing `selectedSectionId`, the device or the frame language does not replay the reveal. Frame width eases with `--ts-duration-enter` and `--ts-ease-move`, and "why" notes enter with `--ts-duration-enter` and `--ts-ease-enter`.

Under `prefers-reduced-motion: reduce` or `[data-ts-motion-reduced]` there is no top-down reveal, no rise and no pulse. When a section starts building, its placeholders hide and its title, body and content fade in as one block (`--ts-duration-enter`). `followBuild` scrolls instantly. Every state stays readable from its outline, its label and its accessible name.
