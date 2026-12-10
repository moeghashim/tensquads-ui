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

Rows use `surface`, `border-subtle`, and `radius-xl`. Panels animate `block-size` and `opacity` through `--accordion-panel-height` over `--ts-duration-enter` and `--ts-ease-enter` on entry and `--ts-duration-exit` and `--ts-ease-exit` on exit, while the chevron rotates 180 degrees. Reduced motion replaces height and rotation motion with a fade.

Credits: motion recipe and component ideas from UI Stacks (MIT), rebuilt with Agent-UI tokens and UI SDK.
