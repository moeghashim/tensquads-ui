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
</Field>;
```

## Motion

Tokens enter with scale `0.92` to `1` and fade (`--ts-duration-enter`, `--ts-ease-enter`), and exit with a fade (`--ts-duration-exit`, `--ts-ease-exit`). Reduced motion replaces scale with a fade.

## OpenUI

The OpenUI definition accepts `TokenInput(label, tokens?, placeholder?, disabled?, readOnly?, name?)`. Pass up to 20 non-empty strings in `tokens` to pre-populate removable tag pills. Invalid props render no control and register no form default. See [Form](../Form/Form.md) for field names, submitted value types, streaming, and locking.

Credits: Motion and composition ideas inspired by UI Stacks (MIT), rebuilt with UI SDK and Agent-UI tokens.
