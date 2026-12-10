# Distribution

Import `Distribution`, `DistributionProps`, and `DistributionPart` from `@tensquads/ui/react`. Pass parts with a label and non-negative count. Parts are sorted by count in descending order; when there are more than six, the first five remain and the rest are folded into `Other` (`أخرى` in Arabic). The stacked bar uses the stepped `--ts-chart-dist-*` data accent scale (`--ts-chart-dist-5` for the largest part, stepping down through `--ts-chart-dist-0` with `--ts-chart-comparison-edge` borders so every mark keeps at least 3:1 contrast), and the key shows a matching swatch, label, and bold count. Hover a segment to see its label and count in a native title. The whole and its parts are available in a screen-reader summary. Wrap it in `Card`. Pass `locale="ar"` to localize generated labels and screen-reader copy; the default is English. With `locale="ar"`, counts, segment titles, and the screen-reader total use Arabic-Indic digits. Use `Distribution(parts, label?, locale?)`. OpenUI accepts the same `locale` prop; when omitted, the adapter uses `OpenUILocaleContext`, then `"en"`.

- `parts` is required. Each part has a label and non-negative count.
- `label` sets the accessible name. `locale` selects generated English or Arabic copy.

Motion recipe: Reveal once in view (`--ts-duration-enter`, `--ts-ease-enter`, `--ts-stagger`). Segments grow along the inline direction and mirror in RTL the first time the chart enters view. Reduced motion replaces growth with a fade. Motion recipes adapt ideas from UI Stacks.
