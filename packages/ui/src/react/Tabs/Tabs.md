# Tabs

Import `Tabs`, `TabsList`, `TabsTab`, `TabsTabIcon`, `TabsIndicator`, `TabsPanel`, `createTabsController`, and the matching prop types from `@tensquads/ui/react`. Tabs wraps UI SDK's `@ui-sdk/react/tabs` parts and preserves their `data-slot`, `render` prop, `value` and `onValueChange(value, details)` contract, orientation, activation mode, and forwarded props.

Tabs uses the underline style only. Use `SegmentedControl` when you need a pill switcher. Give `TabsList` an `aria-label` so screen readers name the tab list. Arrow keys move between tabs, Home and End jump to the first and last tab, and disabled tabs remain discoverable without selecting.

```tsx
import { Tabs, TabsIndicator, TabsList, TabsPanel, TabsTab } from "@tensquads/ui/react";

export function CatalogTabs() {
	return (
		<Tabs defaultValue="overview">
			<TabsList aria-label="Catalog sections">
				<TabsTab value="overview">Overview</TabsTab>
				<TabsTab value="fulfillment">Fulfillment</TabsTab>
				<TabsTab value="returns">Returns</TabsTab>
				<TabsTab value="audit" disabled>
					Audit log
				</TabsTab>
				<TabsIndicator />
			</TabsList>
			<TabsPanel value="overview">24 active SKUs in Tableware.</TabsPanel>
			<TabsPanel value="fulfillment">Orders before 17:00 ship same day.</TabsPanel>
			<TabsPanel value="returns">Unused items return within 30 days.</TabsPanel>
		</Tabs>
	);
}
```

Use `Tabs(label, items, defaultValue?)`. The OpenUI definition accepts serializable `label`, `items` (`value`, `label`, `content`, and optional `disabled`), and optional `defaultValue` props.

## Props

Every part also forwards the other UI SDK and native HTML props of its element, including `render` and `className`.

### Tabs

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `value` | `T \| null` | No | — | Controlled selected tab. |
| `defaultValue` | `T \| null` | No | — | Initial tab when uncontrolled. |
| `onValueChange` | `(value: T \| null, details: ChangeDetails<TabsValueChangeReason>) => void` | No | — | Called when the tab changes. |
| `orientation` | `TabsOrientation` | No | — | Layout and arrow key direction. |
| `activation` | `"automatic" \| "manual"` | No | — | Whether focus selects a tab. |
| `loop` | `boolean` | No | — | Arrow keys wrap at the ends. |
| `hiddenUntilFound` | `boolean` | No | — | Lets find-in-page open hidden panels. |
| `defaultChecked` | `boolean` | No | — | Native HTML attribute that the type also includes. |

`T` is the string type of the tab values. `TabsList` has no own props; give it an `aria-label`.

### TabsTab

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `value` | `string` | Yes | — | Value of the tab, matching its panel. |
| `disabled` | `boolean` | No | — | Prevents selection. |

### TabsPanel

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `value` | `string` | Yes | — | Value of the tab that shows this panel. |
| `keepMounted` | `boolean` | No | — | Keeps the panel in the DOM while hidden. |
| `hiddenUntilFound` | `boolean` | No | — | Lets find-in-page open this panel. |

### TabsIndicator

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `followHover` | `boolean` | No | — | Lets the indicator follow the hovered tab. |

### TabsTabIcon

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `mirror` | `boolean` | No | — | Mirrors a directional icon in RTL. |

## Motion

The underline follows the selected tab across wrapped rows. The indicator changes size and position with `--ts-spring-snappy`. Vertical tabs move the indicator along the block axis at inline end. Panels fade. Reduced motion switches the indicator immediately or fades it into place.

Credits: sliding indicator and component ideas from UI Stacks (MIT), rebuilt with Agent-UI tokens and UI SDK.
