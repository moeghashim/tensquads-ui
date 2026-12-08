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

## Accessibility and RTL

The frame is a group named by `labels.frameLabel`, defaulting to "Website build preview" in English and "معاينة بناء الموقع" in Arabic. A host `aria-label` or `aria-labelledby` overrides the default name.

Device and site-language switches use `SegmentedControl` with localized accessible names. Each section exposes a button trigger with `aria-expanded` and `aria-controls` for its "why" note; clicking the section surface or pressing `Enter` or `Space` toggles the note, and `Escape` closes it. Clicking nested interactive elements such as links or buttons inside `children` does not toggle the note. The framed site content applies `lang` and `dir` from the active frame locale, so an Arabic site mirrors right to left inside an English page.

## OpenUI

Use `WebsiteBuildFrame(address, sections, device, locale, status, agent, showSteps)`. Each section object takes `id`, `tag`, `title`, `why`, and `state`, plus optional `tagTone`, `stepLabel`, `body`, and `variant`.

## Motion

Frame width eases with `--ts-duration-enter` and `--ts-ease-move`. Sections and "why" notes enter with `--ts-duration-enter` and `--ts-ease-enter`, and building sections show a soft pulsing indicator dot. Under `prefers-reduced-motion: reduce` or `[data-ts-motion-reduced]`, transitions, movement, and pulse animations are disabled so sections appear without movement.
