import { Link, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import {
	Button,
	CommandPalette,
	type CommandPaletteGroup,
	Drawer,
	DrawerBackdrop,
	DrawerClose,
	DrawerContent,
	DrawerTitle,
	DrawerTrigger,
	SegmentedControl,
	SegmentedControlIndicator,
	SegmentedControlItem,
	useCommandPaletteShortcut,
} from "@tensquads/ui/react";
import { useCallback, useMemo, useState } from "react";
import { openUIComponents, reactOnlyComponents } from "../catalog";
import { siteCopy } from "../copy";
import { creditsTitles } from "../credits";
import { wordmark } from "../design-assets";
import { designGuidePath, pageDesigns, productScreens, productScreenTitle, referenceSections } from "../reference";
import { getPreviewState } from "../state";
import { templateCopy } from "../template-catalog";
import { foundationNames, llmsUrl } from "./design-reference";
import { DocsDrawerContext } from "./docs-drawer-context";
import { SitePageCommands, siteSearchEvent } from "./site-page-commands";
import { BuilderTheme, SiteControlsContext, useSiteTheme } from "./site-theme";
import { useMarkdownHref } from "./use-markdown-href";

function SiteCommandPalette(props: React.ComponentProps<typeof CommandPalette>) {
	useCommandPaletteShortcut(() => props.onOpenChange(true));
	return <CommandPalette {...props} />;
}

export function SiteShell() {
	const search = useRouterState({ select: (state) => state.location.search as Record<string, unknown> });
	const path = useRouterState({ select: (state) => state.location.pathname });
	const builder = path === "/nodes" || path.startsWith("/nodes/");
	const navigate = useNavigate();
	const { locale } = getPreviewState(search);
	const { theme, resolvedTheme } = useSiteTheme(search, builder);
	const copy = siteCopy[locale];
	const markdownHref = useMarkdownHref(locale);
	const design = copy.designSystem;
	const nextLocale = locale === "en" ? "ar" : "en";
	const [paletteOpen, setPaletteOpen] = useState(false);
	const [drawerTitle, setDrawerTitle] = useState<string | null>(null);
	const [drawerOpen, setDrawerOpen] = useState(false);
	const [drawerPortalNode, setDrawerPortalNode] = useState<HTMLElement | null>(null);
	const registerDrawer = useCallback((title: string | null) => {
		setDrawerTitle(title);
		if (title === null) setDrawerOpen(false);
	}, []);
	const closeDrawer = useCallback(() => setDrawerOpen(false), []);
	const drawerContextValue = useMemo(
		() => ({ registerDrawer, portalNode: drawerPortalNode, closeDrawer }),
		[registerDrawer, drawerPortalNode, closeDrawer],
	);
	const change = (key: "locale" | "theme", value: string) => {
		const nextSearch = { ...search, [key]: value };
		if (key === "locale") nextSearch.dir = value === "ar" ? "rtl" : "ltr";
		void navigate({ to: ".", search: nextSearch as never });
	};
	const paletteLabels =
		locale === "ar"
			? {
					placeholder: "ابحث في الصفحات والمكوّنات…",
					empty: "لا توجد نتائج",
					navigate: "تنقّل",
					select: "اختيار",
					close: "إغلاق",
					title: "البحث",
				}
			: {
					placeholder: "Search pages and components…",
					empty: "No matches",
					navigate: "navigate",
					select: "select",
					close: "close",
					title: "Search",
				};
	const groups: CommandPaletteGroup[] = [
		{
			id: "pages",
			label: locale === "ar" ? "الصفحات" : "Pages",
			items: [
				{ id: "home", label: locale === "ar" ? "الرئيسية" : "Home", path: "/" },
				{ id: "get-started", label: locale === "ar" ? "البدء" : "Get started", path: "/get-started" },
				{ id: "foundations", label: design.foundations, path: "/foundations" },
				{ id: "components", label: copy.nav.components, path: "/components" },
				{ id: "templates", label: templateCopy[locale].title, path: "/templates" },
				{ id: "nodes", label: copy.nav.nodes, path: "/nodes" },
				{ id: "chat", label: copy.nav.chat, path: "/chat" },
				{ id: "admin", label: locale === "ar" ? "لوحة الإدارة" : "Admin dashboard", path: "/dashboards/admin" },
				{
					id: "store",
					label: locale === "ar" ? "لوحة صاحب المتجر" : "Store owner dashboard",
					path: "/dashboards/home",
				},
			].map(({ id, label, path }) => ({
				id,
				label,
				onSelect: () => void navigate({ to: path as never, search: search as never }),
			})),
		},
		{
			id: "foundations",
			label: design.foundations,
			items: [
				{
					id: "foundation-guide",
					label: design.foundationsIndex.guide.title,
					keywords: ["DESIGN.md"],
					onSelect: () => void navigate({ to: designGuidePath, search }),
				},
				...foundationNames.map((name) => ({
					id: `foundation-${name}`,
					label: design.foundationsIndex[name].title,
					keywords: [name],
					onSelect: () => void navigate({ to: "/foundations/$name", params: { name }, search }),
				})),
			],
		},
		{
			id: "reference",
			label: design.reference,
			items: [
				...referenceSections.map(({ id, path }) => ({
					id: `reference-${id}`,
					label: design[id],
					onSelect: () => void navigate({ to: path, search }),
				})),
				...productScreens.map((screen) => ({
					id: `screen-${screen.id}`,
					label: productScreenTitle(screen, locale),
					onSelect: () => void navigate({ to: "/reference/screens/$id", params: { id: screen.id }, search }),
				})),
				...pageDesigns.map(({ id }) => ({
					id: `page-design-${id}`,
					label: copy.reference.pageTitles[id],
					onSelect: () => void navigate({ to: "/reference/pages/$id", params: { id }, search }),
				})),
			],
		},
		{
			id: "components",
			label: locale === "ar" ? "المكوّنات" : "Components",
			items: [...openUIComponents.keys(), ...reactOnlyComponents].map((name) => ({
				id: `component-${name}`,
				label: name,
				keywords: [openUIComponents.get(name) ?? name],
				onSelect: () => void navigate({ to: "/components/$name", params: { name }, search }),
			})),
		},
		{
			id: "settings",
			label: locale === "ar" ? "الإعدادات" : "Settings",
			items: [
				{
					id: "locale-ar",
					label: locale === "ar" ? "التبديل إلى العربية" : "Switch to Arabic",
					keywords: ["language"],
					onSelect: () => change("locale", "ar"),
				},
				{
					id: "locale-en",
					label: locale === "ar" ? "التبديل إلى الإنجليزية" : "Switch to English",
					keywords: ["language"],
					onSelect: () => change("locale", "en"),
				},
				...(["light", "dark", "system"] as const).map((theme) => ({
					id: `theme-${theme}`,
					label: `${locale === "ar" ? "السمة" : "Theme"}: ${copy.theme[theme]}`,
					keywords: [theme],
					onSelect: () => change("theme", theme),
				})),
			],
		},
	];

	return (
		<div className={builder ? "site-shell site-shell--builder" : "site-shell"}>
			<a className="site-skip" href="#main">
				{design.skip}
			</a>
			<header className="site-header">
				<div className="site-header__inner">
					<div className="sl-header__start">
						<Drawer side="start" open={drawerOpen} onOpenChange={setDrawerOpen}>
							<DrawerTrigger
								render={<Button variant="ghost" size="sm" className="sl-menu-btn" aria-label={design.menu} />}
							>
								<svg aria-hidden="true" viewBox="0 0 24 24">
									<path d="M4 7h16M4 12h16M4 17h16" />
								</svg>
							</DrawerTrigger>
							<DrawerBackdrop />
							<DrawerContent className="sl-drawer-content">
								<div className="sl-drawer-head">
									<DrawerTitle>{drawerTitle ?? design.primaryNav}</DrawerTitle>
									<DrawerClose render={<Button variant="soft" size="sm" />}>{design.close}</DrawerClose>
								</div>
								<div data-slot="drawer-body">
									<nav
										className={
											drawerTitle !== null
												? "sl-drawer-site-nav sl-drawer-site-nav--divided"
												: "sl-drawer-site-nav"
										}
										aria-label={design.primaryNav}
									>
										<Link to="/foundations" search={search} onClick={closeDrawer}>
											{design.foundations}
										</Link>
										<Link to="/components" search={search} onClick={closeDrawer}>
											{copy.nav.components}
										</Link>
										<Link to="/templates" search={search} onClick={closeDrawer}>
											{templateCopy[locale].title}
										</Link>
										<Link
											to="/nodes"
											search={search}
											aria-current={builder ? "page" : undefined}
											onClick={closeDrawer}
										>
											{copy.nav.nodes}
										</Link>
										<Link to="/chat" search={search} onClick={closeDrawer}>
											{copy.nav.chatNav}
										</Link>
										<Link to="/get-started" search={search} onClick={closeDrawer}>
											{copy.nav.getStarted}
										</Link>
									</nav>
									<div className="sl-drawer-portal" ref={setDrawerPortalNode} />
								</div>
							</DrawerContent>
						</Drawer>
						<Link className="site-brand" to="/" search={search} aria-label={design.brand}>
							<bdi className="site-brand__mark" dir="ltr">
								<img src={wordmark.light} alt="" />
								<img className="theme-mark-dark" src={wordmark.dark} alt="" />
							</bdi>
						</Link>
					</div>
					<nav className="site-nav sl-header__nav" aria-label={design.primaryNav}>
						<Link to="/foundations" search={search}>
							{design.foundations}
						</Link>
						<Link to="/components" search={search}>
							{copy.nav.components}
						</Link>
						<Link to="/templates" search={search}>
							{templateCopy[locale].title}
						</Link>
						<Link to="/nodes" search={search} aria-current={builder ? "page" : undefined}>
							{copy.nav.nodes}
						</Link>
						<Link to="/chat" search={search}>
							{copy.nav.chatNav}
						</Link>
						<Link to="/get-started" search={search}>
							{copy.nav.getStarted}
						</Link>
					</nav>
					<div className="site-controls sl-header__end">
						<Button
							className="site-search-button"
							variant="ghost"
							onClick={() => {
								if (builder) {
									window.dispatchEvent(new CustomEvent(siteSearchEvent));
								} else {
									setPaletteOpen(true);
								}
							}}
						>
							<svg aria-hidden="true" viewBox="0 0 24 24">
								<circle cx="10.8" cy="10.8" r="6.8" />
								<path d="m16 16 5 5" />
							</svg>
							<span className="site-search-button__label">{copy.designSystem.search}</span>
							<kbd>⌘K</kbd>
						</Button>
						<Button variant="ghost" size="sm" onClick={() => change("locale", nextLocale)} lang={nextLocale}>
							{copy.locale[nextLocale]}
						</Button>
						<SegmentedControl
							className="site-theme"
							aria-label={copy.themeLabel}
							value={theme}
							onValueChange={(value) => value && change("theme", value)}
						>
							<SegmentedControlIndicator />
							{(["light", "dark", "system"] as const).map((mode) => (
								<SegmentedControlItem
									key={mode}
									value={mode}
									aria-label={copy.theme[mode]}
									title={copy.theme[mode]}
								>
									<svg aria-hidden="true" viewBox="0 0 24 24">
										{mode === "light" && (
											<path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19m0-14-1.5 1.5m-11 11L5 19m11-7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z" />
										)}
										{mode === "dark" && <path d="M21 13a9 9 0 1 1-10-10 7.5 7.5 0 0 0 10 10Z" />}
										{mode === "system" && <path d="M3 4h18v13H3zM8 21h8m-4-4v4" />}
									</svg>
								</SegmentedControlItem>
							))}
						</SegmentedControl>
					</div>
				</div>
			</header>
			{!builder && (
				<SiteCommandPalette
					open={paletteOpen}
					onOpenChange={setPaletteOpen}
					groups={groups}
					locale={locale}
					labels={paletteLabels}
				/>
			)}
			<DocsDrawerContext.Provider value={drawerContextValue}>
				<SitePageCommands.Provider value={groups[0]}>
					<SiteControlsContext.Provider value={{ theme, change }}>
						<BuilderTheme.Provider value={resolvedTheme}>
							<Outlet />
						</BuilderTheme.Provider>
					</SiteControlsContext.Provider>
				</SitePageCommands.Provider>
			</DocsDrawerContext.Provider>
			{!builder && (
				<footer className="site-footer">
					<div className="site-footer__inner">
						<span>
							<bdi>tensquads</bdi> · {design.brand}
						</span>
						<nav aria-label={design.resources}>
							<a href="https://github.com/moeghashim/tensquads-ui">{copy.footerGithub}</a>
							<Link to="/get-started" search={search}>
								{copy.nav.getStarted}
							</Link>
							<a href={llmsUrl}>llms.txt</a>
							<Link to="/" search={search} hash="credits">
								{creditsTitles[locale]}
							</Link>
							{markdownHref && (
								<a href={markdownHref}>{locale === "ar" ? "عرض بصيغة Markdown" : "View as Markdown"}</a>
							)}
						</nav>
					</div>
				</footer>
			)}
		</div>
	);
}
