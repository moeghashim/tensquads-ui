# Citation

An inline numbered source pill that opens a popover with source details. Pair it with `CitationList` under a reply to list all referenced records.

| Prop | Type | Behaviour |
| --- | --- | --- |
| `index` | `number` | 1-based source number. Formats in Latin digits for English and Arabic-Indic digits for Arabic. |
| `title` | `string` | Source title shown in the popover heading. |
| `domain` | `string` | Optional short source path or domain, kept LTR and isolated. |
| `excerpt` | `string` | Optional supporting excerpt shown below the title. |
| `href` | `string` | Optional safe destination URL (`http:`, `https:`, `mailto:`, `/`, `#`). |
| `linkLabel` | `string` | Link text. Defaults to `Open record` in English and `فتح السجل` in Arabic. |
| `locale` | `"en" \| "ar"` | Controls digit formatting and default labels. Defaults to `"en"`. |
| `side`, `align`, `sideOffset` | Popover placement | Forwarded to UI SDK `PopoverContent`. Defaults to `side="bottom"`, `align="start"`. |
| `open`, `defaultOpen`, `onOpenChange` | Controlled or uncontrolled | Forwarded to UI SDK `Popover`. |

`CitationList` accepts `sources` (`CitationSource[]`), optional `activeIndex`, `locale`, `label`, and `onSelect`.

## Keyboard and motion

Press Enter or Space on the numbered pill to open the popover. Press Escape or click outside to close it and return focus to the pill. The pill uses the D36 press recipe and the popover uses the D36 enter and exit recipe (`--ts-duration-enter`, `--ts-duration-exit`); reduced motion fades without scaling or movement.

```tsx
import { Citation, CitationList } from "@tensquads/ui/react";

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
```

## OpenUI

Use `Citation(index, title, domain?, excerpt?, href?, linkLabel?)`. The adapter reads `OpenUILocaleContext` (defaulting to `"en"`).

## Credits

Takes the inline citation pill and source popover idea from UI Stacks (MIT), rebuilt on UI SDK `Popover` and Agent-UI tokens.
