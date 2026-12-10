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

The host supplies each section's build state. `queued` shows a skeleton and hides the visible title, body, and children. `building` shows the title, supplied body and children, a building indicator, and a skeleton. `done` shows the supplied content without a skeleton. Changing `status` updates the overall badge and builder portrait state; update `sections` separately to advance the build.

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

Use `WebsiteBuildFrame(address, sections, device?, locale?, status?, agent?, showSteps?)`. Each section object takes `id`, `tag`, `title`, `why`, and `state`, plus optional `tagTone`, `stepLabel`, `body`, and `variant`.

OpenUI requires at least one section and accepts `body` as text only; React `body` and `children` accept React nodes. OpenUI `device` and `locale` set the initial device mode and framed site language (`defaultFrameLocale`), even when they arrive later in a stream; outer control labels read `OpenUILocaleContext` (defaulting to `"en"`). Updates to other arguments keep the reader's switches while the streamed `device` and `locale` stay unchanged. Supply section text in that locale; switching the language changes labels and direction without translating the stream's text.

## Motion

Frame width eases with `--ts-duration-enter` and `--ts-ease-move`. Sections and "why" notes enter with `--ts-duration-enter` and `--ts-ease-enter`, and building sections show a soft pulsing indicator dot. Under `prefers-reduced-motion: reduce` or `[data-ts-motion-reduced]`, transitions, movement, and pulse animations are disabled so sections appear without movement.
