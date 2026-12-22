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

## The OpenUI Inspect button

`@openuidev/react-lang` 1.1.1 adds its Inspect button in development as soon as its browser entry is imported. It has no public option for this. A development server can load that entry for an app that never renders OpenUI. So `@tensquads/ui/styles.css` hides the button. A production build has no Inspect button.

To turn it on, add this rule to your app's global stylesheet after the imports. Do not put the rule in a cascade layer.

```css
[data-openui-devtools-root] {
  display: block;
}
```

The selector matches the devtools root on `document.body`. The rule also controls an `<OpenUIDevtools />` that you mount yourself.
