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

Horizontal tabs wrap onto additional rows when needed. The active underline stays beneath the selected tab, including on wrapped rows. It slides between tab positions over `--ts-duration-basic` and `--ts-ease-move`, using `TabsIndicator` variables or the shared internal layout helper when `TabsIndicator` is omitted. Vertical tabs place the indicator at the inline end and move it along the block axis. Panels fade with `--ts-duration-basic` and `--ts-ease-basic`. Reduced motion replaces indicator travel with a fade or instant switch. Layout uses logical CSS properties and mirrors cleanly in RTL.

Credits: sliding indicator and component ideas from UI Stacks (MIT), rebuilt with Agent-UI tokens and UI SDK.
