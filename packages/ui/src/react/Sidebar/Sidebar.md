# Sidebar

`Sidebar` is app navigation and has no OpenUI definition because navigation belongs to application chrome, not streamed content. Import `Sidebar`, `SidebarBrand`, `SidebarItem`, `SidebarSection`, `SidebarUser`, and `SidebarAgent` from `@tensquads/ui/react`.

```tsx
import { Sidebar, SidebarAgent, SidebarBrand, SidebarItem, SidebarSection, SidebarUser } from "@tensquads/ui/react";
import { Icon } from "@tensquads/ui/icons";

export function StoreSidebar() {
	return (
		<Sidebar label="Store navigation">
			<SidebarBrand icon={<Icon name="layout" />} title="Corner Cafe" subtitle="Operations" />
			<SidebarSection label="Workspace">
				<SidebarItem icon={<Icon name="chart" />} active>
					Overview
				</SidebarItem>
				<SidebarItem icon={<Icon name="approval" />} count={3}>
					Approvals
				</SidebarItem>
			</SidebarSection>
			<SidebarSection label="Squad">
				<SidebarAgent agent="zurich" state="running" name="Zurich" roleLabel="Finance" status="online" />
			</SidebarSection>
			<SidebarUser initials="OP" name="Operations team" userRole="Owner" />
		</Sidebar>
	);
}
```

Provide an accessible `label` and compose the navigation from the parts. `SidebarItem` accepts an icon node, optional `count`, and `active` props. Set `active` for the current page; it controls the selected style and `aria-current="page"`. Pass UI SDK's `render` prop to render a router link. Set `disabled` for unavailable items; they remain readable to assistive technology and are not focusable. `SidebarSection` labels a group. `SidebarUser` stays at the bottom when the sidebar has available height.

Use `SidebarAgent` for squad rows. Pass `roleLabel` for the agent role and `status` as `online` or `idle`. It renders a localized `Squadmate`, a status dot, and a screen-reader status label. Set `featured` and `meta` for the lead row; this replaces the role label with `meta` and omits the status dot and status label. `SidebarUser` takes `userRole` for the account role.

Below 960px, the phone bar shows a menu button and the title of a direct `SidebarBrand` child created in a client component. If the brand is absent, nested or created in a server component, the bar shows `label`.

The menu button opens a Dialog sheet from the inline start. The navigation fills the sheet. Dialog manages focus and returns it to the menu button when closed. Selecting an enabled item closes the sheet. Use `mobileLabel` to localize the menu button's accessible name; its default is "Open navigation".

On desktop, the sidebar takes its 248px width from `--ts-side-nav-width`. It uses the canvas background and Agent-UI spacing, typography, radius, status and surface tokens. Follow the [app shell guide](../../../../../DESIGN.md#3-app-shell) for the host content area and sidebar divider.

Motion recipes: Press (`--ts-duration-press`, `--ts-ease-pop`) on `SidebarItem` and the mobile menu button, and Enter and exit on the mobile navigation sheet (`--ts-duration-enter`, `--ts-ease-enter` on entry; `--ts-duration-exit`, `--ts-ease-exit` on exit). Sheet travel follows the inline direction and mirrors in RTL. Reduced motion replaces sheet travel with a fade and removes press scale. Motion recipes adapt ideas from UI Stacks.

## Props

`SidebarItem` also forwards the other UI SDK and native HTML props of its element, including `render` and `className`.

### Sidebar

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `children` | `ReactNode` | Yes | — | Navigation content, built from the other parts. |
| `label` | `string` | Yes | — | Accessible name of the navigation. |
| `mobileLabel` | `string` | No | `"Open navigation"` | Accessible name of the menu button below 960px. |
| `className` | `string` | No | — | Class name on the sidebar. |

### SidebarBrand

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `icon` | `ReactNode` | Yes | — | Brand mark. |
| `title` | `string` | Yes | — | Product name. |
| `subtitle` | `string` | Yes | — | Second line under the name. |

### SidebarSection

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `label` | `string` | Yes | — | Heading of the group. |
| `children` | `ReactNode` | Yes | — | Items of the group. |

### SidebarItem

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `children` | `ReactNode` | Yes | — | Item label. |
| `icon` | `ReactNode` | Yes | — | Icon before the label. |
| `active` | `boolean` | No | `false` | Marks the current page and sets `aria-current="page"`. |
| `count` | `string \| number` | No | — | Count at the inline end. |
| `disabled` | `boolean` | No | — | Makes the item unavailable. |
| `render` | `RenderProp<ButtonState>` | No | — | Replaces the element, for example with a router link. |

### SidebarUser

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `initials` | `string` | Yes | — | Letters in the avatar. |
| `name` | `string` | Yes | — | Account name. |
| `userRole` | `string` | Yes | — | Account role. |

### SidebarAgent

| Prop | Type | Required | Default | Meaning |
| --- | --- | --- | --- | --- |
| `agent` | `"petra" \| "pisa" \| "kyoto" \| "rio" \| "zurich" \| "giza" \| "machu" \| "angkor" \| "delphi" \| "sydney" \| "greenwich" \| "alexandria" \| "venice"` | Yes | — | Squadmate portrait. See [Squadmate](../Squadmate/Squadmate.md). |
| `state` | `"blocked" \| "checking" \| "done" \| "dropped" \| "escalated" \| "idle" \| "planning" \| "running" \| "sentback" \| "waiting"` | Yes | — | Portrait state. See [Squadmate](../Squadmate/Squadmate.md). |
| `name` | `string` | Yes | — | Squadmate name. |
| `roleLabel` | `string` | Yes | — | Role text under the name. |
| `status` | `"online" \| "idle"` | Yes | — | Status dot and its screen-reader label. |
| `locale` | `"en" \| "ar"` | No | `"en"` | Language of the built-in labels. |
| `featured` | `boolean` | No | `false` | Styles the lead row. |
| `meta` | `string` | No | — | With `featured`, replaces the role label and hides the status. |
