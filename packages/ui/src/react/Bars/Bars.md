# Bars

Import `Bars`, `BarsProps`, and `BarsRow` from `@tensquads/ui/react`. Each row has a label, a non-negative numeric `value` used for scale, and a `display` string shown to the reader. The component sorts rows by value in descending order and shows up to eight. Fills scale to the largest value, including fractional values; an all-zero dataset has empty fills. All rows use the purple data accent (`--ts-purple-500` in light, `--ts-purple-300` in dark) by default; `tone="info"` remains available for explicit callers. Hover or focus on a bar track to see its label and value in a tooltip. The default `ranked` style shows horizontal magnitude bars. Use `style="progress"` for plan rows and pass a `caption` for the average or other context. Wrap the chart in `Card`.

- `rows` is required. Each row has a `label`, numeric `value`, and display string.
- `style` selects `ranked` or `progress`. `caption` adds supporting context.

Motion recipe: Reveal once in view (`--ts-duration-enter`, `--ts-ease-enter`, `--ts-stagger`). Fills grow along the inline direction and mirror in RTL the first time the chart enters view. Reduced motion replaces growth with a fade. Motion recipes adapt ideas from UI Stacks.
