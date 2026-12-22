# Pagination

Import `Pagination`, `PaginationList`, `PaginationItem`, `PaginationLink`, `PaginationPrevious`, `PaginationNext`, `PaginationFirst`, `PaginationLast`, `PaginationEllipsis`, `createPaginationController`, `paginationRange`, and the matching prop types from `@tensquads/ui/react`. Pagination wraps UI SDK's `@ui-sdk/react/pagination` parts and keeps their `data-slot`, `render` prop, `page`, `defaultPage`, `onPageChange(page, details)`, `pageCount`, `total`, `pageSize`, `getHref`, and forwarded props.

Name the root navigation landmark with `aria-label`. Provide accessible names on `PaginationPrevious` and `PaginationNext`. Both step controls render directional chevrons by default and mirror in RTL. Steps at the first or last page report `aria-disabled="true"` and stay focusable in button mode.

```tsx
import {
	Pagination,
	PaginationEllipsis,
	PaginationItem,
	PaginationLink,
	PaginationList,
	PaginationNext,
	PaginationPrevious,
} from "@tensquads/ui/react";

export function OrdersPagination() {
	return (
		<Pagination aria-label="Orders pagination" pageCount={12} defaultPage={3}>
			<PaginationList>
				{({ items }) => (
					<>
						<PaginationItem>
							<PaginationPrevious aria-label="Previous page" />
						</PaginationItem>
						{items.map((item) => (
							<PaginationItem key={item}>
								{typeof item === "number" ? <PaginationLink page={item} /> : <PaginationEllipsis />}
							</PaginationItem>
						))}
						<PaginationItem>
							<PaginationNext aria-label="Next page" />
						</PaginationItem>
					</>
				)}
			</PaginationList>
		</Pagination>
	);
}
```

Use `Pagination(label, pageCount, defaultPage?, previousLabel?, nextLabel?)`. The OpenUI definition accepts serializable `label`, `pageCount`, optional `defaultPage`, `previousLabel`, and `nextLabel` props.

Page numbers use tabular numerals. The active page pill slides between pages through the shared internal layout helper over `--ts-duration-basic` and `--ts-ease-move`, and enabled controls confirm presses with a `0.97` scale over `--ts-duration-press` and `--ts-ease-pop`. Reduced motion replaces pill sliding with a fade and disables press scaling.

Credits: sliding indicator and press recipe ideas from UI Stacks (MIT), rebuilt with Agent-UI tokens and UI SDK.

## Props

Every part also forwards the other UI SDK and native HTML props of its element, including `render` and `className`.

### Pagination

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `aria-label` | `string` | No | — | Name of the navigation landmark. Set it. |
| `page` | `number` | No | — | Controlled current page. |
| `defaultPage` | `number` | No | — | Initial page when uncontrolled. |
| `onPageChange` | `(page: number, details: ChangeDetails<PaginationPageChangeReason>) => void` | No | — | Called when the page changes. |
| `pageCount` | `number` | No | — | Number of pages. |
| `total` | `number` | No | — | Number of records, used with `pageSize` in place of `pageCount`. |
| `pageSize` | `number` | No | — | Records per page. |
| `siblings` | `number` | No | — | Page numbers on each side of the current page. |
| `boundaries` | `number` | No | — | Page numbers at the start and the end. |
| `getHref` | `(page: number) => string` | No | — | Renders page controls as links to these addresses. |
| `disabled` | `boolean` | No | — | Disables all controls. |
| `defaultValue` | `string \| number \| readonly string[]` | No | — | Native HTML attribute that the type also includes; it does not set the page. |
| `defaultChecked` | `boolean` | No | — | Native HTML attribute that the type also includes; it does not set the page. |

### PaginationLink

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `page` | `number` | Yes | — | Page that the link opens. |

`PaginationList`, `PaginationItem`, `PaginationPrevious`, `PaginationNext`, `PaginationFirst`, `PaginationLast` and `PaginationEllipsis` have no own props. `PaginationList` takes a function child that receives `items`.
