# Citation

An inline numbered source pill that opens a popover with source details. Pair it with `CitationList` under a reply to list all referenced records.

`CitationList` accepts `sources` (`CitationSource[]`), optional `activeIndex`, `locale`, `label`, and `onSelect`.

```tsx
import { Citation, CitationList, type CitationSource } from "@tensquads/ui/react";

const sources: CitationSource[] = [
	{ index: 1, title: "Order #1043 return note", domain: "orders/1043 · Kyoto", href: "#order-1043" },
];

export function RefundNote() {
	return (
		<>
			<p>
				Refunds rose after two late shipments
				<Citation
					index={1}
					title="Order #1043 return note"
					domain="orders/1043 · Kyoto"
					excerpt="Customer reported two cracked stoneware mugs on delivery."
					href="#order-1043"
				/>
				.
			</p>
			<CitationList sources={sources} />
		</>
	);
}
```

## Props

### Citation

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `index` | `number` | Yes | — | Source number from 1, in Latin or Arabic-Indic digits. |
| `title` | `string` | Yes | — | Heading of the popover. |
| `domain` | `string` | No | — | Short path or domain, kept left to right. |
| `excerpt` | `string` | No | — | Text under the title. |
| `href` | `string` | No | — | Safe link: `http:`, `https:`, `mailto:`, `/` or `#`. |
| `linkLabel` | `string` | No | — | Link text. Defaults to `Open record` or `فتح السجل`. |
| `locale` | `"en" \| "ar"` | No | `"en"` | Digits and default labels. |
| `side` | `"top" \| "bottom" \| "left" \| "right" \| "start" \| "end" \| "inline-start" \| "inline-end"` | No | `"bottom"` | Popover side. |
| `align` | `"start" \| "center" \| "end"` | No | `"start"` | Popover alignment. |
| `sideOffset` | `number` | No | `6` | Gap from the pill. |
| `open` | `boolean` | No | — | Popover state (controlled). |
| `defaultOpen` | `boolean` | No | `false` | Popover state at first render. |
| `onOpenChange` | `(open: boolean, details: ChangeDetails<PopoverOpenChangeReason>) => void` | No | — | Called when the popover opens or closes. |
| `className` | `string` | No | — | Extra class on the pill. |
| `aria-label` | `string` | No | — | Name of the pill. Defaults to `Source {n}` or `المصدر {n}`. |

### CitationList

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `sources` | `readonly CitationSource[]` | Yes | — | Sources to list. |
| `activeIndex` | `number` | No | — | `index` of the highlighted source. |
| `locale` | `"en" \| "ar"` | No | `"en"` | Digits and default label. |
| `label` | `string` | No | — | Name of the list. Defaults to `Sources` or `المصادر`. |
| `onSelect` | `(source: CitationSource) => void` | No | — | Called on press. With it, items are buttons, not links. |

Other `<section>` props are forwarded.

### CitationSource

| Field | Type | Required | Meaning |
| --- | --- | --- | --- |
| `index` | `number` | Yes | Source number. |
| `title` | `string` | Yes | Source title. |
| `domain` | `string` | No | Short path or domain. |
| `excerpt` | `string` | No | Supporting text. |
| `href` | `string` | No | Safe destination. |
| `linkLabel` | `string` | No | Link text. |

## Keyboard and motion

Press Enter or Space on the numbered pill to open the popover. Press Escape or click outside to close it and return focus to the pill. The pill uses the D36 press recipe and the popover uses the D36 enter and exit recipe (`--ts-duration-enter`, `--ts-duration-exit`); reduced motion fades without scaling or movement.

## OpenUI

Use `Citation(index, title, domain?, excerpt?, href?, linkLabel?)`. The adapter reads `OpenUILocaleContext` (defaulting to `"en"`).

## Credits

Takes the inline citation pill and source popover idea from UI Stacks (MIT), rebuilt on UI SDK `Popover` and Agent-UI tokens.
