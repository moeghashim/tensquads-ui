# SegmentedControl

Import `SegmentedControl`, `SegmentedControlItem` and `SegmentedControlIndicator` from `@tensquads/ui/react`. They wrap UI SDK's public segmented-control parts from `@ui-sdk/react/segmented-control` and preserve their slots, render props, value callbacks and forwarded props.

Set a visible external label or `aria-label`. Put the indicator and two to four items inside the root. Each item needs a stable `value`. Use `defaultValue` or controlled `value` with `onValueChange(value, details)`. Use this for exclusive modes, not actions.

UI SDK provides radio-group semantics, one tab stop, focus management, and arrow-key selection, skipping disabled items and wrapping by default. Left and right follow the page direction: in RTL, the physical arrow navigation reverses. Space selects the focused item; Enter submits its form.

Use `SegmentedControl(label, options, value?, disabled?, name?)`. The OpenUI definition accepts `label`, two to four distinct text `options`, an optional initial `value` from those options, `disabled`, and an optional `name` as its last positional prop. See [Form](../Form/Form.md) for naming and submission behavior. Streaming and locked renderers disable interaction. Its schema rejects duplicate options and values outside the option set. During streaming, each option keeps its identity as its text grows. Duplicate labels keep their item nodes. Only one copy is selectable: the focused copy, then the user-selected copy, then the first copy. Other copies are disabled until their text becomes distinct. An unmatched initial value is deferred, with the first available option selected until it matches. A user selection takes precedence over the initial value. Consumers can provide icon content through React children and must give icon-only items accessible names.

Motion recipe: Sliding indicator (`--ts-duration-enter`, `--ts-ease-move`) via the internal layout helper's synchronous FLIP path on selection changes. Indicator travel follows the inline direction and mirrors in RTL. Form resets do not animate. Reduced motion replaces travel with a fade. Motion recipes adapt ideas from UI Stacks.
