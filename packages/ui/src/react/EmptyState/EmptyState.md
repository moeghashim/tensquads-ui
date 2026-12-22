# EmptyState

Import `EmptyState` from `@tensquads/ui/react`. Provide a short `title`, one sentence `description`, and optionally one action element. Use it in place of content when there are no records or when filtering returns no matches. The host chooses the action that will produce data.

Use `EmptyState(title, description)`. OpenUI accepts only `title` and `description`. Use React when the empty state needs an `action`, such as a button that clears the host's search and filters.

```tsx
import { Button, EmptyState } from "@tensquads/ui/react";

export function NoOrders() {
	return (
		<EmptyState
			title="No matching orders"
			description="Clear the search to see all orders."
			action={<Button variant="soft">Clear search</Button>}
		/>
	);
}
```

## Props

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `title` | `string` | Yes | — | Short heading. |
| `description` | `string` | Yes | — | One sentence. |
| `action` | `ReactNode` | No | — | One action element. |
| `className` | `string` | No | — | Extra class. |
