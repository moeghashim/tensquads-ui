# هيكل التطبيق

أنشئ مساحة عمل بقائمة جانبية ومنطقة محتوى على أرضية الصفحة.

## متى تستخدمه

الحالات التي صُمّم لها قالب هيكل التطبيق، ومتى يناسب قالب آخر.

### استخدمه عندما

- عند بدء أي شاشة مساحة عمل مسجّلة تحتاج إلى تنقّل ثابت وحالة الفريق.
- لتغليف لوحة المؤشرات أو القوائم أو الإعدادات أو صفحة تفاصيل داخل إطار موحّد.

### متى لا تستخدمه

- لمحرر سير العمل بملء الشاشة، استخدم تخطيط منشئ العقد بدلًا منه.
- لصفحات التوثيق العامة، استخدم هيكل الموقع بدلًا منه.

## المكوّنات المستخدمة

- `Sidebar`, `SidebarBrand`, `SidebarSection`, `SidebarItem`, `SidebarAgent`, `SidebarUser` — workspace navigation, squad list and signed-in account footer.
- `Icon` (`@tensquads/ui/icons`) — 16 px navigation icons for each destination.
- `PageHeader` — default workspace heading and subtitle when `children` is omitted.
- `Card` — default raised content surface when `children` is omitted.
- `ChatLauncher` — floating Ask Petra trigger anchored at the inline end of the content area.

## الشيفرة

Copy `templates/app-shell/` into your app. Import `app-shell.css` after the library styles in your global stylesheet following the [consumer stylesheet setup](https://github.com/moeghashim/tensquads-ui/blob/main/README.md#styles-locale-and-theme):

```css
@import "./app-shell.css";
```

- [عرض على GitHub](https://github.com/moeghashim/tensquads-ui/tree/main/templates/app-shell)

### AppShell.tsx

```tsx
import { Icon, type IconName } from "@tensquads/ui/icons";
import {
	Card,
	type CardProps,
	ChatLauncher,
	PageHeader,
	Sidebar,
	SidebarAgent,
	type SidebarAgentProps,
	SidebarBrand,
	SidebarItem,
	SidebarSection,
	SidebarUser,
	squadmateCharacterName,
} from "@tensquads/ui/react";
import type { Locale } from "@tensquads/ui/schemas";

const icons: Record<"overview" | "board" | "products" | "orders" | "accounts" | "rules" | "chat", IconName> = {
	overview: "mcp",
	board: "classify",
	products: "tokens",
	orders: "file",
	accounts: "schema",
	rules: "shield",
	chat: "send",
};

type Destination = keyof typeof icons;

const agents = ["pisa", "kyoto", "rio", "zurich", "giza"] as const;

export const appShellCopy = {
	en: {
		nav: "Workspace navigation",
		open: "Open workspace navigation",
		brand: "Northstar Goods",
		brandMark: "N",
		workspace: "Store workspace",
		owner: "Moe Ghashim",
		initials: "MG",
		ownerRole: "Store owner",
		squad: "Your squad",
		lead: "Squad lead",
		roles: ["Orders", "Support", "Marketing", "Finance", "Inventory"],
		links: {
			overview: "Overview",
			board: "Team board",
			products: "Products",
			orders: "Orders",
			accounts: "Accounts",
			rules: "Rules",
			chat: "Chat",
		},
		title: "Workspace overview",
		subtitle: "Manage your store and see what your squad is working on.",
		section: "Store operations",
		description: "Your squad handles orders, customer support and stock.",
	},
	ar: {
		nav: "تنقّل مساحة العمل",
		open: "فتح قائمة مساحة العمل",
		brand: "متجر النجم",
		brandMark: "ن",
		workspace: "مساحة عمل المتجر",
		owner: "مهند غشيم",
		initials: "مغ",
		ownerRole: "مالك المتجر",
		squad: "فريقك",
		lead: "قيادة الفريق",
		roles: ["الطلبات", "الدعم", "التسويق", "المالية", "المخزون"],
		links: {
			overview: "نظرة عامة",
			board: "لوحة الفريق",
			products: "المنتجات",
			orders: "الطلبات",
			accounts: "الحسابات",
			rules: "القواعد",
			chat: "المحادثة",
		},
		title: "نظرة عامة على مساحة العمل",
		subtitle: "أدر متجرك وتابع عمل فريقك.",
		section: "عمليات المتجر",
		description: "يتولى فريقك الطلبات ودعم العملاء ومتابعة المخزون.",
	},
};

export type AppShellProps = {
	locale?: Locale;
	copy?: Omit<typeof appShellCopy.en, "links"> & {
		links: Omit<typeof appShellCopy.en.links, "orders" | "board" | "products"> & {
			orders?: string;
			board?: string;
			products?: string;
		};
	};
	links?: Partial<Record<Destination, string>>;
	current?: Destination;
	squad?: readonly Omit<SidebarAgentProps, "locale">[];
	showLauncher?: boolean;
	children?: CardProps["children"];
};

export function AppShell({
	locale = "en",
	copy = appShellCopy[locale],
	links = {},
	current = "overview",
	squad,
	showLauncher = true,
	children,
}: AppShellProps) {
	return (
		<div className="template-shell">
			<aside className="template-shell__sidebar" aria-label={copy.workspace}>
				<Sidebar className="template-shell__navigation" label={copy.nav} mobileLabel={copy.open}>
					<SidebarBrand icon={copy.brandMark} title={copy.brand} subtitle={copy.workspace} />
					<SidebarSection label={copy.workspace}>
						{(Object.keys(icons) as Destination[])
							.filter(
								(id) => (id !== "orders" && id !== "board" && id !== "products") || current === id || links[id],
							)
							.map((id) => (
								<SidebarItem
									key={id}
									icon={<Icon name={icons[id]} size={16} />}
									active={id === current}
									disabled={!links[id]}
									render={<a href={links[id]} />}
								>
									{copy.links[id] ?? appShellCopy[locale].links[id]}
								</SidebarItem>
							))}
					</SidebarSection>
					<SidebarSection label={copy.squad}>
						{squad ? (
							squad.map((mate) => <SidebarAgent key={mate.agent} {...mate} locale={locale} />)
						) : (
							<>
								<SidebarAgent
									agent="petra"
									name={squadmateCharacterName("petra", locale)}
									roleLabel={copy.lead}
									meta={copy.lead}
									state="idle"
									status="online"
									locale={locale}
									featured
								/>
								{agents.map((agent, index) => (
									<SidebarAgent
										key={agent}
										agent={agent}
										name={squadmateCharacterName(agent, locale)}
										roleLabel={copy.roles[index] ?? ""}
										state="idle"
										status="online"
										locale={locale}
									/>
								))}
							</>
						)}
					</SidebarSection>
					<SidebarUser initials={copy.initials} name={copy.owner} userRole={copy.ownerRole} />
				</Sidebar>
			</aside>
			<main id="main" className="template-shell__panel">
				{children ?? (
					<>
						<PageHeader title={copy.title} subtitle={copy.subtitle} />
						<Card title={copy.section}>{copy.description}</Card>
					</>
				)}
				{showLauncher && current !== "chat" && links.chat && (
					<div className="template-shell__launcher">
						<ChatLauncher locale={locale} render={<a href={links.chat} />} />
					</div>
				)}
			</main>
		</div>
	);
}
```

### app-shell.css

```css
.template-shell,
.template-shell__navigation {
	font:
		var(--ts-text-sm-font-weight) var(--ts-text-sm-font-size) / var(--ts-text-sm-line-height)
		var(--ts-text-sm-font-family);
	letter-spacing: var(--ts-text-sm-letter-spacing);
	color: var(--ts-text);
	font-synthesis: none;
}

.template-shell {
	display: flex;
	align-items: stretch;
	min-block-size: 100dvb;
	padding: var(--ts-page-gutter);
	background: var(--ts-canvas);
}

.template-shell__sidebar {
	display: grid;
	border-inline-end: 1px solid var(--ts-border-subtle);
}

.template-shell__panel {
	position: relative;
	flex: 1;
	min-inline-size: 0;
	padding: var(--ts-space-8);
	background: var(--ts-canvas);
}

.template-shell__panel > .ts-page-header {
	margin-block-end: var(--ts-space-6);
}

.template-shell__panel:has(.template-shell__launcher) {
	padding-block-end: calc(var(--ts-control-md) + var(--ts-space-6));
}

.template-shell__launcher .ts-chat-launcher {
	position: static;
}

.template-shell__launcher {
	position: absolute;
	inset-block-end: var(--ts-space-4);
	inset-inline-end: var(--ts-space-4);
}

@media (max-width: 959px) {
	.template-shell {
		display: block;
		min-block-size: auto;
	}

	.template-shell__sidebar {
		border-inline-end: 0;
		border-block-end: 1px solid var(--ts-border-subtle);
	}
}

@media (max-width: 60rem) {
	.template-shell__panel {
		padding: var(--ts-space-4);
	}
}

@media (max-width: 47.5rem) {
	.template-shell {
		padding: 0;
	}
}
```

## التخطيط والاستجابة

- Desktop (`>= 960px`): a flex row in `templates/app-shell/app-shell.css` places the `Sidebar` beside the fluid `--ts-canvas` content area. `packages/ui/src/styles/sidebar.css` sets its width to `--ts-side-nav-width` (`248px` in `packages/ui/src/tokens/tokens.css`). The template adds a `1px` `--ts-border-subtle` inline-end divider and `--ts-space-8` content padding.
- At viewport widths `<= 60rem` (`960px` at a 16px root), `templates/app-shell/app-shell.css` tightens content padding to `--ts-space-4`.
- At viewport widths `<= 959px`, `packages/ui/src/styles/sidebar.css` hides the desktop sidebar and shows a top bar with `min-block-size: 56px` and a menu button that opens a sheet. `templates/app-shell/app-shell.css` switches the outer layout to block and moves the divider to the block end. At `<= 47.5rem` (`760px`), it removes the outer page gutter.

### بناء صفحة تفاصيل

استخدم هيكل التطبيق للتنقّل، ثم أضف عنوان الصفحة والملخّص والمؤشرات الرئيسية والسجل.

## الحركة

Navigation items and `ChatLauncher` use the press recipe (`--ts-duration-press`, 100 ms). The mobile navigation sheet enters with `--ts-duration-enter` (240 ms) from the inline-start edge. Under `prefers-reduced-motion: reduce`, press scaling stops and the mobile sheet fades in without sliding.

## What it shows

A two-column signed-in workspace frame with a persistent `Sidebar` (brand, workspace navigation, squad list and signed-in user footer), a main content region on `--ts-canvas` and a floating `ChatLauncher`. Follows [Main workspace screen](https://github.com/moeghashim/tensquads-ui/blob/main/design/screens/Main.dc.html) and the [app shell](https://github.com/moeghashim/tensquads-ui/blob/main/DESIGN.md#3-app-shell).

## Files

- `AppShell.tsx` — Renders the `AppShell` workspace layout, `appShellCopy` defaults and `AppShellProps` types; client file.
- `app-shell.css` — Layout grid, responsive sidebar breakpoints and floating launcher positioning; stylesheet, not a client file.

## Copy it

Copy `templates/app-shell/` into your app. Import `app-shell.css` after the library styles in your global stylesheet following the [consumer stylesheet setup](https://github.com/moeghashim/tensquads-ui/blob/main/README.md#styles-locale-and-theme):

```css
@import "./app-shell.css";
```

## Data

Sample copy and squad defaults live in `templates/app-shell/AppShell.tsx` (`appShellCopy` and the default squad list). Pass `AppShellProps` to replace them:

- `locale`: `"en" | "ar"` (defaults to `"en"`).
- `copy`: workspace labels, brand, owner and navigation labels (import `appShellCopy` from `AppShell.tsx` to extend defaults).
- `links`: `Partial<Record<Destination, string>>` mapping `overview`, `board`, `products`, `orders`, `accounts`, `rules` and `chat` to app routes. The `orders`, `board` and `products` destinations appear when their link is set or when they are `current`.
- `current`: active destination key.
- `squad`: `readonly Omit<SidebarAgentProps, "locale">[]` replacing the sample squad list.
- `showLauncher`: boolean (defaults to `true`; hides `ChatLauncher` when `false` or when `current === "chat"`).
- `children`: page content rendered inside `<main id="main">`.

For detail pages, follow the [detail layout](https://github.com/moeghashim/tensquads-ui/blob/main/DESIGN.md#43-detail): place a ghost back link and `PageHeader` at the top of `children`, then a summary `Card`, four `StatTile` cards, a 3:2 row of `Card` panels and a full-width history `Card`.

## Components used

- `Sidebar`, `SidebarBrand`, `SidebarSection`, `SidebarItem`, `SidebarAgent`, `SidebarUser` — workspace navigation, squad list and signed-in account footer.
- `Icon` (`@tensquads/ui/icons`) — 16 px navigation icons for each destination.
- `PageHeader` — default workspace heading and subtitle when `children` is omitted.
- `Card` — default raised content surface when `children` is omitted.
- `ChatLauncher` — floating Ask Petra trigger anchored at the inline end of the content area.

## Layout

- Desktop (`>= 960px`): a flex row in `templates/app-shell/app-shell.css` places the `Sidebar` beside the fluid `--ts-canvas` content area. `packages/ui/src/styles/sidebar.css` sets its width to `--ts-side-nav-width` (`248px` in `packages/ui/src/tokens/tokens.css`). The template adds a `1px` `--ts-border-subtle` inline-end divider and `--ts-space-8` content padding.
- At viewport widths `<= 60rem` (`960px` at a 16px root), `templates/app-shell/app-shell.css` tightens content padding to `--ts-space-4`.
- At viewport widths `<= 959px`, `packages/ui/src/styles/sidebar.css` hides the desktop sidebar and shows a top bar with `min-block-size: 56px` and a menu button that opens a sheet. `templates/app-shell/app-shell.css` switches the outer layout to block and moves the divider to the block end. At `<= 47.5rem` (`760px`), it removes the outer page gutter.

## Motion and reduced motion

Navigation items and `ChatLauncher` use the press recipe (`--ts-duration-press`, 100 ms). The mobile navigation sheet enters with `--ts-duration-enter` (240 ms) from the inline-start edge. Under `prefers-reduced-motion: reduce`, press scaling stops and the mobile sheet fades in without sliding.

## Right to left

Set `lang="ar" dir="rtl"` on `<html>` and pass `locale="ar"`. The `Sidebar`, divider edge, padding and `ChatLauncher` placement mirror automatically through logical CSS properties.

## Accessibility

- `<aside>` is labelled by `copy.workspace`; `<Sidebar>` uses `copy.nav` for the navigation landmark and `copy.open` for the mobile drawer trigger.
- `<main id="main">` provides the skip-link target.
- The active `SidebarItem` sets `aria-current="page"`; destinations without a link are `disabled`.
- Navigation icons are decorative (`aria-hidden="true"`).
- Keyboard users navigate sidebar links with Tab and close the mobile sheet with Escape, returning focus to the menu button.
