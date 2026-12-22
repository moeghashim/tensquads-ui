# Accordion

Import `Accordion`, `AccordionItem`, `AccordionHeader`, `AccordionTrigger`, `AccordionPanel`, `createAccordionController`, and the matching prop types from `@tensquads/ui/react`. Accordion wraps UI SDK's `@ui-sdk/react/accordion` parts and keeps their `data-slot`, `render` prop, array `value` and `onValueChange(value, details)` shape, `multiple`, `collapsible`, `keepMounted`, `hiddenUntilFound`, and forwarded props.

Use Accordion for expandable sections such as shipping rules, FAQs, or grouped settings. Each `AccordionTrigger` sits inside `AccordionHeader` and includes a rotating chevron indicator. Tab moves between triggers, and Enter or Space toggles the panel. Disabled triggers stay in the tab order so assistive technologies can discover them.

```tsx
import { Accordion, AccordionHeader, AccordionItem, AccordionPanel, AccordionTrigger } from "@tensquads/ui/react";

export function ShippingPolicies() {
	return (
		<Accordion defaultValue={["delivery"]}>
			<AccordionItem value="delivery">
				<AccordionHeader>
					<AccordionTrigger>Same-day Riyadh delivery rules</AccordionTrigger>
				</AccordionHeader>
				<AccordionPanel>Orders placed before 17:00 ship the same day.</AccordionPanel>
			</AccordionItem>
			<AccordionItem value="refunds">
				<AccordionHeader>
					<AccordionTrigger>Refund approval threshold</AccordionTrigger>
				</AccordionHeader>
				<AccordionPanel>Refunds above SAR 500 wait for confirmation.</AccordionPanel>
			</AccordionItem>
		</Accordion>
	);
}
```

Use `Accordion(items, defaultValue?, multiple?, label?)`. The OpenUI definition accepts serializable `items` (`value`, `title`, `content`, and optional `disabled`), optional `defaultValue`, `multiple`, and an optional non-empty `label` for its accessible name. Without `label`, the name is "Sections" in English or "الأقسام" in Arabic; the adapter reads `OpenUILocaleContext` (defaulting to `"en"`).

## Props

### Accordion

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `value` | `T[]` | No | — | Open item values (controlled). |
| `defaultValue` | `T[]` | No | — | Open item values at first render (uncontrolled). |
| `onValueChange` | `(value: T[], details: ChangeDetails<AccordionValueChangeReason>) => void` | No | — | Called when the open items change. `details.cancel()` stops the change. |
| `multiple` | `boolean` | No | — | Lets more than one item stay open. |
| `collapsible` | `boolean` | No | — | Lets the open item close. |
| `disabled` | `boolean` | No | — | Disables all triggers. |
| `keepMounted` | `boolean` | No | — | Keeps closed panel content in the DOM. |
| `hiddenUntilFound` | `boolean` | No | — | Lets browser search find closed panel content and open it. |

### AccordionItem

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `value` | `string` | No | — | Value of the item. Use it in `value` and `defaultValue` of the root. |
| `disabled` | `boolean` | No | — | Disables the item. |
| `onOpenChange` | `(open: boolean, details: ChangeDetails<AccordionValueChangeReason>) => void` | No | — | Called when this item opens or closes. |

`AccordionHeader`, `AccordionTrigger` and `AccordionPanel` need no props. Other props of each part (`className`, `style`, `render`, `children` and native HTML props) are forwarded to UI SDK and the DOM element.

## Motion

Panels use `--accordion-panel-height` and `--ts-spring-smooth` to animate block size. The chevron turns with `--ts-spring-snappy`. Reduced motion fades the panel and switches the chevron immediately.

Credits: motion recipe and component ideas from UI Stacks (MIT), rebuilt with Agent-UI tokens and UI SDK.
