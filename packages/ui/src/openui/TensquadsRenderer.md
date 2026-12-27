# TensquadsRenderer

Import `TensquadsRenderer` from `@tensquads/ui/openui`. Pass OpenUI Lang text as `stream` and set `locale` to `en` or `ar` to select the component library. Use `onError` to receive parse and render errors. `onError` also receives an empty array (`[]`) on a clean render or when errors clear, so a host can reset its error state; check `errors.length > 0` before logging.

```tsx
import { TensquadsRenderer } from "@tensquads/ui/openui";

<TensquadsRenderer
  stream={stream}
  locale="en"
  onError={(errors) => {
    if (errors.length > 0) console.error(errors);
  }}
/>;
```

Pass the chat's active locale to the renderer. It provides `OpenUILocaleContext` to the OpenUI adapters. Where a component supports locale fallback, an explicit component `locale` wins; otherwise the adapter uses the renderer's locale, which defaults to `"en"`. See each component's OpenUI section for its locale support. This selects built-in labels, accessible names, and number formatting; supply translated stream text yourself.

## Streaming and incomplete programs

Pass the full accumulated program with `isStreaming={true}` while text arrives. The renderer shows completed statements, adds whole list items and waits for a field call to close before showing the control. Set `isStreaming={false}` when the stream ends. With the flag omitted or false, the renderer keeps unfinished text.

Write positional arguments in signature order and use `null` for skipped optional arguments. If a call has a type error, the renderer can insert missing `null` arguments only when the schema proves a single placement with the fewest insertions. For example, `Card("Setup", [form])` becomes `Card("Setup", null, null, [form])`. Names resolve to their values. Valid and ambiguous calls stay as written. Repair preserves values and their order. An empty string counts as absent for an optional text argument.

The renderer blocks all actions in a program while it streams or if it detects an unfinished expression, an undefined name, a dropped value or a rejected component. Affected action controls show a short explanation after streaming ends. Other programs in the reply remain independent.

If a required list refers to an undefined name or contains only undefined names, the finished program renders nothing and `onError` receives the missing names. This prevents a misleading empty state. A list with some defined items can still show them.

## The OpenUI Inspect button

`@openuidev/react-lang` 1.1.1 adds its Inspect button in development as soon as its browser entry is imported. It has no public option for this. A development server can load that entry for an app that never renders OpenUI. So `@tensquads/ui/styles.css` hides the button. A production build has no Inspect button.

To turn it on, add this rule to your app's global stylesheet after the imports. Do not put the rule in a cascade layer.

```css
[data-openui-devtools-root] {
  display: block;
}
```

The selector matches the devtools root on `document.body`. The rule also controls an `<OpenUIDevtools />` that you mount yourself.
