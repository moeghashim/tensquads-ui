import { Link, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import {
	Button,
	Drawer,
	DrawerBackdrop,
	DrawerClose,
	DrawerContent,
	DrawerTitle,
	DrawerTrigger,
	SegmentedControl,
	SegmentedControlIndicator,
	SegmentedControlItem,
} from "@tensquads/ui/react";
import { useCallback, useMemo, useState } from "react";
import { siteCopy } from "../copy";
import { wordmark } from "../design-assets";
import { designGuidePath, pageDesigns, productScreens, productScreenTitle, referenceSections } from "../reference";
import { getPreviewState, readerSearch } from "../state";
import { commandId, type GalleryTask, pagePhrases, taskIndex, taskParams } from "../task-index";
import { taskLabel } from "../task-search";
import { templateCopy } from "../template-catalog";
import { CatalogFilterProvider } from "./catalog-filters";
import { foundationNames } from "./design-reference";
import { DocsDrawerContext } from "./docs-drawer-context";
import { type SiteCommandGroup, SiteCommandPalette } from "./site-command-palette";
import { SiteCommandGroups, siteSearchEvent } from "./site-page-commands";
import { getSiteFooterCopy, getSiteNavLinks, getSiteSearchGroupLabels, getSiteSearchPages } from "./site-shell-data";
import { BuilderTheme, SiteControlsContext, useSiteTheme } from "./site-theme";
import { useMarkdownHref } from "./use-markdown-href";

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
	const [drawerOpen, setDrawerOpen] = useState<boolean | "filter">(false);
	const [drawerPortalNode, setDrawerPortalNode] = useState<HTMLElement | null>(null);
	const registerDrawer = useCallback((title: string | null) => {
		setDrawerTitle(title);
		if (title === null) setDrawerOpen(false);
	}, []);
	const closeDrawer = useCallback(() => setDrawerOpen(false), []);
	const focusFilter = useCallback(() => {
		const input = drawerOpen
			? drawerPortalNode?.querySelector<HTMLInputElement>(".sl-sidebar-search input")
			: document.querySelector<HTMLInputElement>(".sl-sidebar .sl-sidebar-search input");
		if (input?.getClientRects().length) input.focus();
		else setDrawerOpen("filter");
	}, [drawerOpen, drawerPortalNode]);
	const drawerContextValue = useMemo(
		() => ({ registerDrawer, portalNode: drawerPortalNode, closeDrawer, focusFilter }),
		[registerDrawer, drawerPortalNode, closeDrawer, focusFilter],
	);
	const change = (key: "locale" | "theme", value: string) => {
		const nextSearch = { ...search, [key]: value };
		if (key === "locale") nextSearch.dir = value === "ar" ? "rtl" : "ltr";
		void navigate({ to: ".", search: nextSearch as never });
	};
	const destinationSearch = readerSearch(search);
	const searchFor = (to: string) => (to === path ? search : destinationSearch);
	const followDestination: typeof navigate = (options) => {
		closeDrawer();
		return navigate(options);
	};
	const taskCommand = (task: GalleryTask, label = taskLabel(task, locale)) => ({
		id: commandId(task),
		label,
		task,
		onSelect: () =>
			followDestination({
				to: task.route as never,
				search: { ...searchFor(task.route), ...(task.kind === "stage" ? taskParams(task) : {}) } as never,
			}),
	});
	const taskCommands = taskIndex.map((task) => taskCommand(task));
	const navLinks = getSiteNavLinks(locale);
	const searchGroupLabels = getSiteSearchGroupLabels(locale);
	const footerCopy = getSiteFooterCopy(locale);
	const groups: SiteCommandGroup[] = [
		{
			id: "pages",
			label: searchGroupLabels.pages,
			items: getSiteSearchPages(locale).map(({ id, label, path }) =>
				taskCommand({ kind: "page", name: id, route: path, phrases: pagePhrases[id] }, label),
			),
		},
		{
			id: "foundations",
			label: searchGroupLabels.foundations,
			items: [
				{
					id: "foundation-guide",
					label: design.foundationsIndex.guide.title,
					keywords: ["DESIGN.md"],
					onSelect: () => followDestination({ to: designGuidePath, search: destinationSearch }),
				},
				...foundationNames.map((name) => ({
					id: `foundation-${name}`,
					label: design.foundationsIndex[name].title,
					keywords: [name],
					onSelect: () =>
						followDestination({ to: "/foundations/$name", params: { name }, search: destinationSearch }),
				})),
			],
		},
		{
			id: "reference",
			label: searchGroupLabels.reference,
			items: [
				...referenceSections.map(({ id, path }) => ({
					id: `reference-${id}`,
					label: design[id],
					onSelect: () => followDestination({ to: path, search: destinationSearch }),
				})),
				...productScreens.map((screen) => ({
					id: `screen-${screen.id}`,
					label: productScreenTitle(screen, locale),
					onSelect: () =>
						followDestination({
							to: "/reference/screens/$id",
							params: { id: screen.id },
							search: destinationSearch,
						}),
				})),
				...pageDesigns.map(({ id }) => ({
					id: `page-design-${id}`,
					label: copy.reference.pageTitles[id],
					onSelect: () =>
						followDestination({ to: "/reference/pages/$id", params: { id }, search: destinationSearch }),
				})),
			],
		},
		{
			id: "components",
			label: searchGroupLabels.components,
			items: taskCommands.filter((item) => item.id.startsWith("component-")),
		},
		{
			id: "templates",
			label: templateCopy[locale].title,
			items: taskCommands.filter((item) => !item.id.startsWith("component-")),
		},
		{
			id: "settings",
			label: searchGroupLabels.settings,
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

	const builderSiteGroups = groups.filter(({ id }) => id === "pages" || id === "components" || id === "templates");

	return (
		<div className={builder ? "site-shell site-shell--builder" : "site-shell"}>
			<a className="site-skip" href="#main">
				{design.skip}
			</a>
			{/* For agents that read the body. It comes after the skip link, so that stays the first page link. */}
			<nav aria-label={locale === "ar" ? "لوكلاء البرمجة" : "For coding agents"} className="ts-visually-hidden">
				<a href="/start.md" tabIndex={-1}>
					{locale === "ar" ? "ابدأ من هنا: start.md" : "Start here: start.md"}
				</a>
			</nav>
			<header className="site-header">
				<div className="site-header__inner">
					<div className="sl-header__start">
						<Drawer side="start" open={Boolean(drawerOpen)} onOpenChange={setDrawerOpen}>
							<DrawerTrigger
								render={<Button variant="ghost" size="sm" className="sl-menu-btn" aria-label={design.menu} />}
							>
								<svg aria-hidden="true" viewBox="0 0 24 24">
									<path d="M4 7h16M4 12h16M4 17h16" />
								</svg>
							</DrawerTrigger>
							<DrawerBackdrop />
							<DrawerContent
								className="sl-drawer-content"
								initialFocus={drawerOpen === "filter" ? ".sl-sidebar-search input" : undefined}
							>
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
										{navLinks.map((item) => (
											<Link
												key={item.to}
												to={item.to}
												search={searchFor(item.to)}
												aria-current={item.builderCurrent && builder ? "page" : undefined}
												onClick={closeDrawer}
											>
												{item.label}
											</Link>
										))}
									</nav>
									<div className="sl-drawer-portal" ref={setDrawerPortalNode} />
								</div>
							</DrawerContent>
						</Drawer>
						<Link className="site-brand" to="/" search={searchFor("/")} aria-label={design.brand}>
							<bdi className="site-brand__mark" dir="ltr">
								<img src={wordmark.light} width={492} height={112} alt="" />
								<img className="theme-mark-dark" src={wordmark.dark} width={492} height={112} alt="" />
							</bdi>
						</Link>
					</div>
					<nav className="site-nav sl-header__nav" aria-label={design.primaryNav}>
						{navLinks.map((item) => (
							<Link
								key={item.to}
								to={item.to}
								search={searchFor(item.to)}
								aria-current={item.builderCurrent && builder ? "page" : undefined}
							>
								{item.label}
							</Link>
						))}
					</nav>
					<div className="site-controls sl-header__end">
						<Button
							className="site-search-button"
							variant="ghost"
							onClick={(event) => {
								event.currentTarget.focus();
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
			<CatalogFilterProvider
				paletteOpen={paletteOpen}
				key={path === "/components" || path === "/components/" ? "catalog" : "site"}
			>
				<DocsDrawerContext.Provider value={drawerContextValue}>
					{!builder && (
						<SiteCommandPalette
							open={paletteOpen}
							onOpenChange={setPaletteOpen}
							groups={groups}
							locale={locale}
							search={destinationSearch}
						/>
					)}
					<SiteCommandGroups.Provider value={builderSiteGroups}>
						<SiteControlsContext.Provider value={{ theme, change }}>
							<BuilderTheme.Provider value={resolvedTheme}>
								<Outlet />
							</BuilderTheme.Provider>
						</SiteControlsContext.Provider>
					</SiteCommandGroups.Provider>
				</DocsDrawerContext.Provider>
			</CatalogFilterProvider>
			{!builder && (
				<footer className="site-footer">
					<div className="site-footer__inner">
						<span>
							<bdi>tensquads</bdi> · {footerCopy.brandText}
						</span>
						<nav aria-label={footerCopy.navLabel}>
							{footerCopy.links.map((item) => {
								if (item.kind === "external") {
									return (
										<a key={item.href} href={item.href}>
											{item.label}
										</a>
									);
								}
								if (item.kind === "route") {
									return (
										<Link key={item.to} to={item.to} search={searchFor(item.to)}>
											{item.label}
										</Link>
									);
								}
								if (item.kind === "hash") {
									return (
										<Link
											key={`${item.to}#${item.hash}`}
											to={item.to}
											search={searchFor(item.to)}
											hash={item.hash}
										>
											{item.label}
										</Link>
									);
								}
								return markdownHref ? (
									<a key="markdown" href={markdownHref}>
										{item.label}
									</a>
								) : null;
							})}
						</nav>
					</div>
				</footer>
			)}
		</div>
	);
}
