# Sidebar

`Sidebar` is app navigation and has no OpenUI definition because navigation belongs to application chrome, not streamed content. Import `Sidebar`, `SidebarBrand`, `SidebarItem`, `SidebarSection`, `SidebarUser`, and `SidebarAgent` from `@tensquads/ui/react`.

Provide an accessible `label` and compose the navigation from the parts. `SidebarItem` accepts an icon node, optional `count`, and `active` props. Set `active` for the current page; it controls the selected style and `aria-current="page"`. Pass UI SDK's `render` prop to render a router link. Set `disabled` for unavailable items; they remain readable to assistive technology and are not focusable. `SidebarSection` labels a group. `SidebarUser` stays at the bottom when the sidebar has available height.

Use `SidebarAgent` for squad rows. Pass `roleLabel` for the agent role and `status` as `online` or `idle`. It renders a localized `Squadmate`, a status dot, and a screen-reader status label. Set `featured` and `meta` for the lead row; this replaces the role label with `meta` and omits the status dot and status label. `SidebarUser` takes `userRole` for the account role.

Below 960px, the phone bar shows a menu button and the title of a direct `SidebarBrand` child created in a client component. If the brand is absent, nested or created in a server component, the bar shows `label`.

The menu button opens a Dialog sheet from the inline start. The navigation fills the sheet. Dialog manages focus and returns it to the menu button when closed. Selecting an enabled item closes the sheet. Use `mobileLabel` to localize the menu button's accessible name; its default is "Open navigation".

On desktop, the sidebar takes its 248px width from `--ts-side-nav-width`. It uses the canvas background and Agent-UI spacing, typography, radius, status and surface tokens. Follow the [app shell guide](../../../../../DESIGN.md#3-app-shell) for the host content area and sidebar divider.

Motion recipes: Press (`--ts-duration-press`, `--ts-ease-pop`) on `SidebarItem` and the mobile menu button, and Enter and exit on the mobile navigation sheet (`--ts-duration-enter`, `--ts-ease-enter` on entry; `--ts-duration-exit`, `--ts-ease-exit` on exit). Sheet travel follows the inline direction and mirrors in RTL. Reduced motion replaces sheet travel with a fade and removes press scale. Motion recipes adapt ideas from UI Stacks.
