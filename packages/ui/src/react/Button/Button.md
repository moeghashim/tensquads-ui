# Button

Import `Button` and the `ButtonProps` type from `@tensquads/ui/react`. It wraps UI SDK's `Button` from `@ui-sdk/react/button` and keeps its native button behavior, `data-slot`, `render` prop, and forwarded props.

`variant` accepts `solid`, `soft`, `outline`, `ghost`, or `danger` (default `solid`). `size` accepts `sm`, `md`, or `lg` (default `md`). `pill` makes the corners fully rounded. `iconOnly` sizes an icon-only button and requires an `aria-label`. Pass icons as React children.

The danger variant uses `gray-0` text in light mode and maps its component text property to `gray-1000` in explicit and system dark modes. Both tokens resolve to white in their respective themes, matching the white text specified for `danger-solid`.

All other props follow the UI SDK Button API. It supports native button props, pending async actions, focusable disabled state, and rendering a link through `render`. Use a clear text label unless the button contains only an icon.

Use `Button(label, variant?, size?, pill?, disabled?, action?)`. The OpenUI definition accepts a visible `label`, `variant`, `size`, `pill`, `disabled`, and optional `action: { type, params }`. Pressing an enabled action button emits an OpenUI `ActionEvent`; streaming and locked renderers disable it. The current form values and form name are included when the button is inside [Form](../Form/Form.md). Form provides its own submit button; action buttons inside its children keep their own actions. It does not accept arbitrary icon nodes because OpenUI props are serializable.

Motion recipes: Press (`--ts-duration-press`, `--ts-ease-pop`) and Icon swap (`--ts-duration-enter`, `--ts-ease-pop`) while pending. By default, pending buttons swap to a loading indicator while keeping their width. Function children or a function `render` prop own their pending presentation. Children with `data-show="pending"` replace the default indicator; pair them with `data-show="idle"` for idle content. Reduced motion removes press scale and swaps the default indicator with a fade and a pulse. Motion recipes adapt ideas from UI Stacks.

```tsx
import { Button } from "@tensquads/ui/react";

export function OrderActions() {
	return (
		<>
			<Button onClick={() => console.log("save")}>Save order</Button>
			<Button variant="soft" size="sm">
				Print label
			</Button>
			<Button variant="ghost" iconOnly aria-label="Close panel">
				<span aria-hidden="true">×</span>
			</Button>
		</>
	);
}
```

## Props

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `variant` | `"solid" \| "soft" \| "outline" \| "ghost" \| "danger"` | No | `"solid"` | Visual style. |
| `size` | `"sm" \| "md" \| "lg"` | No | `"md"` | Control height. |
| `pill` | `boolean` | No | `false` | Fully rounded corners. |
| `iconOnly` | `boolean` | No | `false` | Icon-only size. It requires `aria-label`, or the button throws. |
| `disabled` | `boolean` | No | `false` | Disables the button. |

The button also takes the UI SDK Button props (`render`, `onClick`, `focusableWhenDisabled`, `pendingAnnouncement`) and native `<button>` props.

## Submit once

Open `/components/Button?example=submit-once`. Press Submit twice before the first request finishes. The count increases from zero to one. Reset restores zero, even during a request.

Return the request promise from `onClick`. Button keeps focus and ignores extra presses while the promise is pending. Increment the count when the promise resolves. Show the count in a polite status region. In OpenUI, handle the submit action in the host.
