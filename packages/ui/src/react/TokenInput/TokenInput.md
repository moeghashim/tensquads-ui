# TokenInput

Import `TokenInput`, `TokenInputEditor`, `TokenInputToken`, `TokenInputTokenRemove`, `createTokenInputController`, `defaultCodec`, `fromText`, `toLabel`, and `toText` from `@tensquads/ui/react`. They wrap `@ui-sdk/react/token-input` and preserve all UI SDK part names, slots, `render` props, `value` and `onValueChange(value, details)` shape, and forwarded props.

`TokenInput` mixes editable text with removable token pills inside a soft input container. Backspace removes or selects tokens according to `tokenDeletion`, and each token's remove button deletes it directly.

```tsx
import {
	Field,
	FieldLabel,
	TokenInput,
	TokenInputEditor,
	TokenInputToken,
	TokenInputTokenRemove,
} from "@tensquads/ui/react";

export function ShippingZones() {
	return (
		<Field name="zones">
			<FieldLabel>Allowed shipping zones</FieldLabel>
			<TokenInput
				defaultValue={[
					{ type: "tag", value: "riyadh", label: "Riyadh" },
					{ type: "tag", value: "jeddah", label: "Jeddah" },
				]}
				renderToken={(token) => (
					<TokenInputToken>
						{token.label}
						<TokenInputTokenRemove />
					</TokenInputToken>
				)}
			>
				<TokenInputEditor placeholder="Add a zone" />
			</TokenInput>
		</Field>
	);
}
```

## Props

Every part also forwards the other UI SDK and native HTML props of its element, including `render` and `className`.

### TokenInput

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `value` | `TokenInputValue` | No | — | Controlled text and tokens. |
| `defaultValue` | `TokenInputValue` | No | — | Initial content when uncontrolled. |
| `onValueChange` | `(value: TokenInputValue, details: TokenInputValueChangeDetails) => void` | No | — | Called when the content changes. |
| `renderToken` | `(token: Token) => ReactNode` | No | — | Renders each token. |
| `submitShortcut` | `"enter" \| "mod+enter"` | No | — | Keys that submit the form. |
| `tokenDeletion` | `"whole" \| "select" \| "revert"` | No | — | How Backspace treats a token. |
| `copy` | `"codec" \| "label"` | No | — | Text that copying a token gives. |
| `codec` | `TokenCodec` | No | — | Turns tokens into text and back. |
| `getTokenDescription` | `(token: Token) => string` | No | — | Screen-reader description of a token. |
| `history` | `UndoStackOptions` | No | — | Undo stack settings. |
| `disabled` | `boolean` | No | — | Disables the input. |
| `readOnly` | `boolean` | No | — | Keeps focus and blocks changes. |
| `required` | `boolean` | No | — | Marks the field as required. |

### TokenInputEditor

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `placeholder` | `string` | No | — | Text shown while empty. |

`TokenInputToken` and `TokenInputTokenRemove` have no own props. `TokenInputValue` is an array of text strings and `Token` objects.

### Token

| Field | Type | Required | Meaning |
| --- | --- | --- | --- |
| `type` | `string` | Yes | Kind of token, such as `"tag"`. |
| `value` | `string` | Yes | Id that the token stands for. |
| `label` | `string` | Yes | Text that it shows. |
| `id` | `string` | No | Stable identity; generated when missing. |
| `status` | `"pending" \| "unresolved"` | No | Loading or needs the user. |
| `data` | `Record<string, unknown>` | No | Data for rendering; never serialized. |

## Motion

Tokens enter with scale `0.92` to `1` and fade (`--ts-duration-enter`, `--ts-ease-enter`), and exit with a fade (`--ts-duration-exit`, `--ts-ease-exit`). Reduced motion replaces scale with a fade.

## OpenUI

The OpenUI definition accepts `TokenInput(label, tokens?, placeholder?, disabled?, readOnly?, name?)`. Pass up to 20 non-empty strings in `tokens` to pre-populate removable tag pills. Invalid props render no control and register no form default. See [Form](../Form/Form.md) for field names, submitted value types, streaming, and locking.

Credits: Motion and composition ideas inspired by UI Stacks (MIT), rebuilt with UI SDK and Agent-UI tokens.
