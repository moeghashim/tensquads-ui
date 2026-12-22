# WebsiteBuildFrame

`WebsiteBuildFrame` renders a browser frame that assembles a generated site section by section, with research-finding tags, expandable "why" notes attributed to the builder squadmate, controlled or uncontrolled device and frame-locale switches, and an optional side list of build steps.

```tsx
import { Button, WebsiteBuildFrame } from "@tensquads/ui/react";

export function SitePreview() {
	return (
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
		/>
	);
}
```

The host supplies each section's build state. Changing `status` updates the overall badge and builder portrait state; update `sections` separately to advance the build.

## Props

`WebsiteBuildFrame` also forwards native `<div>` attributes and `className`, except `children`.

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `address` | `string` | Yes | — | Site address in the browser bar, isolated left to right. |
| `sections` | `readonly WebsiteBuildSection[]` | Yes | — | Ordered sections of the site. |
| `status` | `"building" \| "ready"` | No | `"building"` | Tone and label of the status badge. |
| `statusLabel` | `string` | No | — | Replaces the badge text. |
| `agent` | `"petra" \| "pisa" \| "kyoto" \| "rio" \| "zurich" \| "giza" \| "machu" \| "angkor" \| "delphi" \| "sydney" \| "greenwich" \| "alexandria" \| "venice"` | No | `"angkor"` | Builder squadmate in the step rail and "why" notes. |
| `device` | `"desktop" \| "mobile"` | No | — | Controlled frame width. |
| `defaultDevice` | `"desktop" \| "mobile"` | No | `"desktop"` | Initial frame width; mobile is `25.5rem`. |
| `onDeviceChange` | `(device: "desktop" \| "mobile") => void` | No | — | Called when the user switches device. |
| `frameLocale` | `"en" \| "ar"` | No | — | Controlled `lang` and `dir` of the framed site. |
| `defaultFrameLocale` | `"en" \| "ar"` | No | — | Initial site language; default is `locale`. |
| `onFrameLocaleChange` | `(locale: "en" \| "ar") => void` | No | — | Called when the user switches the site language. |
| `selectedSectionId` | `string \| null` | No | — | Controlled section whose "why" note is open. |
| `defaultSelectedSectionId` | `string \| null` | No | `null` | Initially open note. |
| `onSelectedSectionChange` | `(sectionId: string \| null) => void` | No | — | Called when a note opens or closes. |
| `showSteps` | `boolean` | No | `true` | Shows the list of build steps. |
| `showControls` | `boolean` | No | `true` | Shows the device and site language switches. |
| `followBuild` | `boolean` | No | `false` | Scrolls to a section when it starts building; see "Follow the build". |
| `locale` | `"en" \| "ar"` | No | `"en"` | Language of the chrome, step list and default labels. |
| `labels` | `Partial<WebsiteBuildFrameLabels>` | No | — | Replaces default labels. |

### WebsiteBuildSection

| Field | Type | Required | Meaning |
| --- | --- | --- | --- |
| `id` | `string` | Yes | Unique id. |
| `tag` | `string` | Yes | Short research finding. |
| `tagTone` | `"default" \| "discovery" \| "info" \| "success" \| "warning"` | No | Colour of the tag. |
| `title` | `string` | Yes | Heading inside the site. |
| `stepLabel` | `string` | No | Short name in the step list. |
| `body` | `ReactNode` | No | Text of the section. |
| `children` | `ReactNode` | No | Content block of the section. |
| `why` | `string` | Yes | Note that explains the choice. |
| `state` | `"queued" \| "building" \| "done"` | Yes | Build state. |
| `variant` | `"hero" \| "default"` | No | Section layout. |

### WebsiteBuildFrameLabels

`labels` takes any part of these fields.

| Field | Type | Required | Meaning |
| --- | --- | --- | --- |
| `addressLabel` | `string` | Yes | Name of the address bar. |
| `deviceLabel` | `string` | Yes | Name of the device switch. |
| `desktop` | `string` | Yes | Desktop option. |
| `mobile` | `string` | Yes | Mobile option. |
| `localeLabel` | `string` | Yes | Name of the language switch. |
| `english` | `string` | Yes | English option. |
| `arabic` | `string` | Yes | Arabic option. |
| `building` | `string` | Yes | Building badge. |
| `ready` | `string` | Yes | Ready badge. |
| `buildStepsTitle` | `string` | Yes | Heading of the step card. |
| `buildStepsListLabel` | `string` | Yes | Name of the step list. |
| `whyTitle` | `(builderName: string) => string` | Yes | Heading of a "why" note. |
| `sectionStateQueued` | `string` | Yes | Queued state name. |
| `sectionStateBuilding` | `string` | Yes | Building state name. |
| `sectionStateDone` | `string` | Yes | Done state name. |

## Section states

| State | Outline | What shows |
| --- | --- | --- |
| `queued` | Dashed, quiet | The tag, dimmed. Still placeholders (`Skeleton`) for the title, the body and the content block. The title is visually hidden. The trigger’s accessible name includes the tag followed by "title — Queued". |
| `building` | Dashed, info colour, info surface | The tag and the "Building" label. The placeholders pulse. The title resolves first, then the body, then the content block appears from the top down (see "Motion"). |
| `done` | Normal | The full content, with no placeholders. |

The "Building" label sits on the top border at the inline end of the section at every width. It stays in the trigger's accessible name and takes no space in the tag row, even when a long tag wraps.

The content (`body` and `children`) of a section that is not `done` is inert: it cannot take focus, assistive technology does not read it, and pointer events do not reach it. The section trigger stays outside that content, so the "why" note opens in every state.

### Keep the frame size stable

Pass the same `body` and `children` from the first state on. The frame reserves their space while they are hidden in `queued` and reveals them under the fading placeholders in `building`. With unchanged content and width, the section keeps its block size through `done`.

A section with `body`, `children` or both shows placeholders only over that content. A host that cannot pass either one early gets default placeholders under the title: two text lines (`Skeleton` text, 65% wide) and a block of `4.5rem`. These default placeholders go away when the host passes content or the section is `done`, so the section then takes the size of that content.

## Follow the build

With `followBuild`, the frame scrolls its nearest scroll container (or the page) when a section changes to `building`, so that the section starts near the top. Like `scrollIntoView`, it keeps the section's `scroll-margin-block-start` (`var(--ts-space-4)`) and the container's `scroll-padding-block-start` clear, so a host with a sticky header sets `scroll-padding-block-start` on its scroll container. Only that one container scrolls. The rules:

- It never moves focus.
- It does not scroll while focus is inside a section of the frame, so a reader who works in a section is not pulled away.
- It does not scroll on mount, even for a section that is already `building`.
- It scrolls smoothly, and instantly under `prefers-reduced-motion: reduce` or `[data-ts-motion-reduced]`.
- If more than one section changes to `building` at once, it follows the first in order.

## Changed in v0.23

- Before v0.23, a `queued` section did not render its `body` and `children`. Now both stay in the DOM. They are hidden in `queued` and become visible during the `building` reveal. In both states they are inert and hidden from assistive technology. In `done` they are visible and interactive.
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

OpenUI requires at least one section and accepts `body` as text only; React `body` and `children` accept React nodes. OpenUI `device` and `locale` set the initial device mode and framed site language, even when they arrive later in a stream; outer control labels read `OpenUILocaleContext` (defaulting to `"en"`). Updates to other arguments keep the reader's switches while the streamed `device` and `locale` stay unchanged. Supply section text in that locale; switching the language changes labels and direction without translating the stream's text.

## Motion

The build reveal follows the approved comp (PLAN.md D70, "Work view") and the "Content resolve" recipe in DESIGN.md §5. Times count from the moment a section changes to `building`:

| Time | What happens | Duration and easing |
| --- | --- | --- |
| 0 s | The outline takes the info colour and the "Building" label shows. The placeholders pulse. | `--ts-duration-basic`, `--ts-ease-basic` |
| 0.9 s | The title placeholder fades out and the title rises in. | `--ts-duration-enter`, `--ts-ease-enter` |
| 1.25 s | The body placeholder fades out and the body rises in. | `--ts-duration-enter`, `--ts-ease-enter` |
| 1.45 s | The content block appears from the top down. Its placeholder fades out at the end. | 1.2 s, `--ts-ease-move` |

A section that is `building` on mount plays the reveal once. Only the loading state loops: building placeholders and the building dot pulse; queued placeholders stay still. Sections that are `done` on mount never animate and show their final state, and a section that goes straight to `done` shows its content at once. Changing `selectedSectionId`, the device or the frame language does not replay the reveal. Frame width eases with `--ts-duration-enter` and `--ts-ease-move`, and "why" notes enter with `--ts-duration-enter` and `--ts-ease-enter`.

Under `prefers-reduced-motion: reduce` or `[data-ts-motion-reduced]` there is no top-down reveal, no rise and no pulse. When a section starts building, the placeholders over supplied content disappear. The title and supplied content fade in together (`--ts-duration-enter`). If neither `body` nor `children` is available, the default placeholders stay visible as described in "Keep the frame size stable". `followBuild` scrolls instantly. Every state stays readable from its outline, its label and its accessible name.
