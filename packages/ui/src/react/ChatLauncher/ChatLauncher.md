# ChatLauncher

Import `ChatLauncher` from `@tensquads/ui/react`. It is a floating button for opening the assistant chat. The host supplies `onClick` and controls navigation. `label`, `waiting`, and `locale` set its localized label and optional waiting count. The accessible name includes the count. Use `ChatLauncher(label?, waiting?, locale?)`. The OpenUI definition accepts `label`, `waiting`, and `locale`; when `locale` is omitted, the adapter uses `OpenUILocaleContext`, then `"en"`. Host navigation remains a React callback.

Motion recipes: Press (`--ts-duration-press`, `--ts-ease-pop`) and Enter and exit (`--ts-duration-enter`, `--ts-ease-enter` on entry; `--ts-duration-exit`, `--ts-ease-exit` on exit). Reduced motion replaces movement and scale with fades. Motion recipes adapt ideas from UI Stacks.
