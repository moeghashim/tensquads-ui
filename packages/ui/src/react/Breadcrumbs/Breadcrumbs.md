# Breadcrumbs

Import `Breadcrumbs`, `BreadcrumbsList`, `BreadcrumbsItem`, `BreadcrumbsLink`, `BreadcrumbsPage`, `BreadcrumbsSeparator`, `BreadcrumbsEllipsis`, and the matching prop types from `@tensquads/ui/react`. UI SDK does not ship a breadcrumbs entry, so Breadcrumbs is built on `@ui-sdk/core` (`definePrimitive`) and `@ui-sdk/react/primitive` (`createParts`), keeping `data-slot`, `render` prop, and forwarded props on every part.

Breadcrumbs renders a `<nav>` landmark with an ordered `<ol>` list. `Breadcrumbs` defaults `aria-label` to `"Breadcrumb"` when neither `aria-label` nor `aria-labelledby` is provided. `BreadcrumbsPage` marks the active location with `aria-current="page"`. `BreadcrumbsSeparator` renders a hidden directional chevron that mirrors in RTL. Use `render` on `BreadcrumbsLink` to integrate with a client router.

```tsx
import {
	Breadcrumbs,
	BreadcrumbsItem,
	BreadcrumbsLink,
	BreadcrumbsList,
	BreadcrumbsPage,
	BreadcrumbsSeparator,
} from "@tensquads/ui/react";

export function OrderBreadcrumbs() {
	return (
		<Breadcrumbs aria-label="Breadcrumb">
			<BreadcrumbsList>
				<BreadcrumbsItem>
					<BreadcrumbsLink href="#workspace">Store workspace</BreadcrumbsLink>
				</BreadcrumbsItem>
				<BreadcrumbsSeparator />
				<BreadcrumbsItem>
					<BreadcrumbsLink href="#orders">Orders</BreadcrumbsLink>
				</BreadcrumbsItem>
				<BreadcrumbsSeparator />
				<BreadcrumbsItem>
					<BreadcrumbsPage>#1044</BreadcrumbsPage>
				</BreadcrumbsItem>
			</BreadcrumbsList>
		</Breadcrumbs>
	);
}
```

Use `Breadcrumbs(label?, items)`. The OpenUI definition accepts serializable `label` and `items` (`label`, optional `href`, optional `current`) props.

Links transition colour on hover over `--ts-duration-basic` and `--ts-ease-basic`, and show the 2px `--ts-ring` focus outline on keyboard focus. Layout uses logical properties and mirrors separators in RTL.

Credits: component ideas from UI Stacks (MIT), rebuilt with Agent-UI tokens and `@ui-sdk/core`.

## Props

None of the parts add props. `Breadcrumbs`, `BreadcrumbsList`, `BreadcrumbsItem`, `BreadcrumbsLink`, `BreadcrumbsPage`, `BreadcrumbsSeparator` and `BreadcrumbsEllipsis` take the native props of their element and `render`. `BreadcrumbsSeparator` and `BreadcrumbsEllipsis` use `children` to replace the default chevron or `…`.
