import { createFileRoute, Link, notFound, useRouter } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import {
	Button,
	CopyButton,
	Dialog,
	DialogBackdrop,
	DialogClose,
	DialogContent,
	DialogTitle,
	DialogTrigger,
	SegmentedControl,
	SegmentedControlIndicator,
	SegmentedControlItem,
} from "@tensquads/ui/react";
import { useEffect, useState } from "react";
import { AppShell } from "../../../../templates/app-shell/AppShell";
import { ChatPage } from "../../../../templates/chat/ChatPage";
import { Dashboard } from "../../../../templates/dashboard/Dashboard";
import { List, type ListProps } from "../../../../templates/list/List";
import { ListDetail, type ListDetailProps, type Order } from "../../../../templates/list-detail/ListDetail";
import { Settings, type SettingsProps, settingsCopy } from "../../../../templates/settings/Settings";
import { TeamBoard } from "../../../../templates/team-board/TeamBoard";
import { siteCopy } from "../copy";
import { markdownPath } from "../markdown-path";
import { getPreviewState, type Locale } from "../state";
import {
	formatComponentCount,
	formatTemplateNumber,
	isTemplate,
	type TemplateGroupId,
	type TemplateName,
	templateCopy,
	templateGroupCopy,
	templateGroupOrder,
	templateNames,
	templatePath,
	templates,
	templatesByGroup,
} from "../template-catalog";
import "../../../../templates/app-shell/app-shell.css";
import "../../../../templates/chat/chat.css";
import "../../../../templates/dashboard/dashboard.css";
import "../../../../templates/list/list.css";
import "../../../../templates/list-detail/list-detail.css";
import "../../../../templates/settings/settings.css";
import "../../../../templates/team-board/team-board.css";
import "../styles/components-index.css";
import "../styles/templates.css";

const sources = import.meta.glob<string>("../../../../templates/*/*.{tsx,css}", {
	query: "?raw",
	import: "default",
	eager: true,
});

const getTemplateMarkdown = createServerFn({ method: "GET" })
	.validator((input: { name: TemplateName; locale: Locale }) => input)
	.handler(async ({ data }) => {
		const { default: files } = await import("virtual:agent-docs");
		const markdown = files[markdownPath(`/templates/${data.name}`, data.locale)];
		if (markdown === undefined) throw notFound();
		return markdown;
	});

export const Route = createFileRoute("/templates/$name")({
	loaderDeps: ({ search }) => ({ locale: getPreviewState(search).locale }),
	loader: async ({ params: { name }, deps }) => {
		if (!isTemplate(name)) throw notFound();
		return { name, markdown: await getTemplateMarkdown({ data: { name, locale: deps.locale } }) };
	},
	component: TemplatePage,
});

function ListPreview({ locale }: { locale: Locale }) {
	const [filters, setFilters] = useState<NonNullable<ListProps["filters"]>>({ query: "", activeOnly: false });
	return <List locale={locale} filters={filters} onFiltersChange={setFilters} />;
}

function exportOrders(orders: readonly Order[], locale: Locale) {
	const rows = orders.map((order) => [order.id, order.customer[locale], order.date, order.status]);
	const csv = [["Order", "Customer", "Date", "Status"], ...rows]
		.map((row) => row.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(","))
		.join("\r\n");
	const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
	const link = document.createElement("a");
	link.href = url;
	link.download = "orders.csv";
	link.click();
	URL.revokeObjectURL(url);
}

function ListDetailPreview({ locale, links }: { locale: Locale; links: ListDetailProps["links"] }) {
	return (
		<ListDetail
			locale={locale}
			links={links}
			onExport={(orders) => exportOrders(orders, locale)}
			onRefundRequest={() => window.alert(locale === "ar" ? "هذا الطلب للعرض فقط." : "This is a sample order.")}
			onContact={() => window.alert(locale === "ar" ? "هذا العميل للعرض فقط." : "This is a sample customer.")}
		/>
	);
}

function SettingsPreview({ locale }: { locale: Locale }) {
	const [rules, setRules] = useState<NonNullable<SettingsProps["rules"]>>(settingsCopy[locale].rules);
	const [saved, setSaved] = useState(false);
	return (
		<Settings
			locale={locale}
			rules={rules}
			saved={saved}
			onToggleRule={(id, enabled) =>
				setRules((rules) => rules.map((rule) => (rule.id === id ? { ...rule, enabled } : rule)))
			}
			onSave={({ name, approval, enabled }) => {
				const copy = settingsCopy[locale];
				setRules((rules) => [
					...rules,
					{ id: `local-${rules.length}`, name, enabled, detail: approval === "ask" ? copy.ask : copy.under },
				]);
				setSaved(true);
			}}
		/>
	);
}

function ChatPreview({ locale }: { locale: Locale }) {
	const [session, setSession] = useState(0);
	return <ChatPage key={session} locale={locale} onReplay={() => setSession((value) => value + 1)} />;
}

const pages = { dashboard: Dashboard, list: ListPreview, settings: SettingsPreview, chat: ChatPreview };
const destinations = {
	"app-shell": "overview",
	dashboard: "overview",
	list: "accounts",
	settings: "rules",
	chat: "chat",
} as const;

function ChevronEndIcon() {
	return (
		<span className="tpl-icon tpl-flip-rtl" aria-hidden="true">
			<svg aria-hidden="true" viewBox="0 0 24 24">
				<path d="m9 6 6 6-6 6" />
			</svg>
		</span>
	);
}

function ChevronDownIcon() {
	return (
		<span className="tpl-icon" aria-hidden="true">
			<svg aria-hidden="true" viewBox="0 0 24 24">
				<path d="m6 9 6 6 6-6" />
			</svg>
		</span>
	);
}

function MenuIcon() {
	return (
		<span className="tpl-icon" aria-hidden="true">
			<svg aria-hidden="true" viewBox="0 0 24 24">
				<path d="M4 7h16M4 12h16M4 17h16" />
			</svg>
		</span>
	);
}

function ListIcon() {
	return (
		<span className="tpl-icon tpl-flip-rtl" aria-hidden="true">
			<svg aria-hidden="true" viewBox="0 0 24 24">
				<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01" />
			</svg>
		</span>
	);
}

function CheckIcon() {
	return (
		<span className="tpl-icon when-ok" aria-hidden="true">
			<svg aria-hidden="true" viewBox="0 0 24 24">
				<path d="m5 12 5 5L20 7" />
			</svg>
		</span>
	);
}

function CrossIcon() {
	return (
		<span className="tpl-icon when-no" aria-hidden="true">
			<svg aria-hidden="true" viewBox="0 0 24 24">
				<path d="m6 6 12 12M18 6 6 18" />
			</svg>
		</span>
	);
}

function SunIcon() {
	return (
		<svg aria-hidden="true" viewBox="0 0 24 24">
			<circle cx="12" cy="12" r="4" />
			<path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
		</svg>
	);
}

function MoonIcon() {
	return (
		<svg aria-hidden="true" viewBox="0 0 24 24">
			<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4 7 7 0 0 0 20 14.5z" />
		</svg>
	);
}

function DesktopIcon() {
	return (
		<svg aria-hidden="true" viewBox="0 0 24 24">
			<rect x="3" y="4" width="18" height="12" rx="2" />
			<path d="M8 20h8M12 16v4" />
		</svg>
	);
}

function PhoneIcon() {
	return (
		<svg aria-hidden="true" viewBox="0 0 24 24">
			<rect x="7" y="2.5" width="10" height="19" rx="2" />
			<path d="M11 18h2" />
		</svg>
	);
}

function TemplateCatalogNav({
	activeName,
	locale,
	search,
	openGroups,
	onToggleGroup,
	onSelect,
}: {
	activeName: TemplateName;
	locale: Locale;
	search: Record<string, unknown>;
	openGroups: ReadonlySet<TemplateGroupId>;
	onToggleGroup: (group: TemplateGroupId) => void;
	onSelect?: () => void;
}) {
	const copy = templateCopy[locale];
	const groupLabels = templateGroupCopy[locale];

	return (
		<>
			<Link className="doc-left__all" to="/templates" search={search} onClick={onSelect}>
				<span>{copy.allTemplates}</span>
				<span className="doc-count">{formatTemplateNumber(templateNames.length, locale)}</span>
			</Link>
			<nav className="doc-groups" aria-label={copy.groupsLabel}>
				{templateGroupOrder.map((groupId) => {
					const items = templatesByGroup(groupId);
					const expanded = openGroups.has(groupId);
					return (
						<div className={expanded ? "doc-group is-open" : "doc-group"} key={groupId}>
							<button
								type="button"
								className="doc-group__head"
								aria-expanded={expanded}
								onClick={() => onToggleGroup(groupId)}
							>
								<span className="doc-group__name">{groupLabels[groupId]}</span>
								<span className="doc-count">{formatTemplateNumber(items.length, locale)}</span>
								<span className="doc-group__chev">{expanded ? <ChevronDownIcon /> : <ChevronEndIcon />}</span>
							</button>
							{expanded && (
								<ul className="doc-group__list">
									{items.map((item) => (
										<li key={item}>
											<Link
												to="/templates/$name"
												params={{ name: item }}
												search={search}
												aria-current={item === activeName ? "page" : undefined}
												onClick={onSelect}
											>
												{templates[item][locale].title}
											</Link>
										</li>
									))}
								</ul>
							)}
						</div>
					);
				})}
			</nav>
		</>
	);
}

function TemplateCodeCard({
	tsxFile,
	cssFile,
	source,
	styles,
	activeFile,
	onFileChange,
	copyLabel,
	copiedLabel,
	failedLabel,
}: {
	tsxFile: string;
	cssFile: string;
	source: string;
	styles: string;
	activeFile: "tsx" | "css";
	onFileChange: (file: "tsx" | "css") => void;
	copyLabel: string;
	copiedLabel: string;
	failedLabel: string;
}) {
	const activeCode = activeFile === "tsx" ? source : styles;
	return (
		<div className="code-card">
			<div className="code-card__bar">
				<div className="code-card__files" dir="ltr">
					<button
						type="button"
						className={activeFile === "tsx" ? "code-file is-active" : "code-file"}
						aria-pressed={activeFile === "tsx"}
						onClick={() => onFileChange("tsx")}
					>
						{tsxFile}
					</button>
					<button
						type="button"
						className={activeFile === "css" ? "code-file is-active" : "code-file"}
						aria-pressed={activeFile === "css"}
						onClick={() => onFileChange("css")}
					>
						{cssFile}
					</button>
				</div>
				<CopyButton
					value={activeCode}
					variant="ghost"
					size="sm"
					labels={{ copy: copyLabel, copied: copiedLabel, failed: failedLabel }}
				/>
			</div>
			{/* biome-ignore lint/a11y/noNoninteractiveTabindex: scrollable code regions must be keyboard focusable */}
			<div className="code-card__body" dir="ltr" tabIndex={0}>
				<pre>
					<code>{activeCode}</code>
				</pre>
			</div>
		</div>
	);
}

function TemplatePage() {
	const { name, markdown } = Route.useLoaderData();
	const search = Route.useSearch() as Record<string, unknown>;
	const router = useRouter();
	const { locale, theme } = getPreviewState(search);
	const copy = templateCopy[locale];
	const groupLabels = templateGroupCopy[locale];
	const entry = templates[name];
	const localized = entry[locale];
	const path = templatePath(name);
	const file = `${path}/${entry.file}`;
	const cssFilename = `${name}.css`;
	const styleFile = `${path}/${cssFilename}`;
	const source = sources[`../../../../${file}`];
	const styles = sources[`../../../../${styleFile}`];
	if (source === undefined || styles === undefined) throw new Error(`Missing source for template ${name}`);

	const [openGroups, setOpenGroups] = useState<Set<TemplateGroupId>>(() => new Set([entry.group]));
	const [mobileOpen, setMobileOpen] = useState(false);
	const [stageTab, setStageTab] = useState<"preview" | "code" | "components">("preview");
	const [stageLocale, setStageLocale] = useState<Locale | null>(null);
	const [stageTheme, setStageTheme] = useState<"light" | "dark" | null>(null);
	const [stageWidth, setStageWidth] = useState<"fit" | "phone">("fit");
	const [codeFile, setCodeFile] = useState<"tsx" | "css">("tsx");

	useEffect(() => {
		setOpenGroups((prev) => (prev.has(entry.group) ? prev : new Set([...prev, entry.group])));
		setStageTab("preview");
		setCodeFile("tsx");
	}, [entry.group]);

	const previewLocale = stageLocale ?? locale;
	const explicitDir = search.dir === "rtl" || search.dir === "ltr" ? search.dir : undefined;
	const previewDir = stageLocale === null ? explicitDir : undefined;
	const [systemTheme, setSystemTheme] = useState<"light" | "dark">("light");
	useEffect(() => {
		const media = window.matchMedia("(prefers-color-scheme: dark)");
		const update = () => setSystemTheme(media.matches ? "dark" : "light");
		update();
		media.addEventListener("change", update);
		return () => media.removeEventListener("change", update);
	}, []);
	const previewThemeValue = stageTheme ?? (theme === "system" ? systemTheme : theme);

	const href = (target: TemplateName) =>
		router.buildLocation({
			to: "/templates/$name",
			params: { name: target },
			search: { ...search, frame: undefined },
		}).href;
	const links = {
		overview: href(name === "app-shell" ? "app-shell" : "dashboard"),
		accounts: href("list"),
		rules: href("settings"),
		chat: href("chat"),
	};
	const Page = name === "app-shell" || name === "list-detail" || name === "team-board" ? null : pages[name];
	const clipboard = siteCopy[locale].getStartedPage;

	const agentPrompt =
		locale === "ar"
			? `انسخ قالب ${localized.title} من ${file} و${styleFile} في مستودع tensquads-ui، واستبدل البيانات التجريبية ببيانات تطبيقي مع الحفاظ على رموز --ts-* ودعم RTL.`
			: `Copy the ${localized.title} template from ${file} and ${styleFile} in tensquads-ui, replace the sample data with my app's live data, and keep all --ts-* tokens and RTL support.`;

	const toggleGroup = (groupId: TemplateGroupId) => {
		setOpenGroups((prev) => {
			const next = new Set(prev);
			if (next.has(groupId)) next.delete(groupId);
			else next.add(groupId);
			return next;
		});
	};

	const tocItems = [
		{ id: "overview", label: copy.toc.overview, active: true },
		{ id: "when-to-use", label: copy.toc.whenToUse },
		{ id: "components-used", label: copy.toc.componentsUsed },
		{ id: "code", label: copy.toc.code },
		{ id: "layout", label: copy.toc.layout },
		{ id: "motion", label: copy.toc.motion },
	];

	if (search.frame === true) {
		if (name === "list-detail") {
			return <ListDetailPreview locale={locale} links={{ ...links, orders: href(name) }} />;
		}
		if (name === "team-board") {
			return <TeamBoard locale={locale} links={{ ...links, board: href(name) }} />;
		}
		return (
			<AppShell current={destinations[name]} locale={locale} links={links}>
				{Page && <Page key={`${name}-${locale}`} locale={locale} />}
			</AppShell>
		);
	}

	return (
		<div className="design-wrap doc-shell template-preview">
			<aside className="doc-left" aria-label={copy.catalogLabel}>
				<TemplateCatalogNav
					activeName={name}
					locale={locale}
					search={search}
					openGroups={openGroups}
					onToggleGroup={toggleGroup}
				/>
			</aside>

			<main id="main" className="doc-main" tabIndex={-1} aria-label={localized.title}>
				<section className="doc-mobile-bar" aria-label={copy.templatesMenu}>
					<Dialog open={mobileOpen} onOpenChange={setMobileOpen}>
						<DialogTrigger render={<Button variant="soft" size="sm" />}>
							<MenuIcon />
							<span>{copy.templatesMenu}</span>
						</DialogTrigger>
						<DialogBackdrop />
						<DialogContent>
							<DialogTitle>{copy.catalogLabel}</DialogTitle>
							<TemplateCatalogNav
								activeName={name}
								locale={locale}
								search={search}
								openGroups={openGroups}
								onToggleGroup={toggleGroup}
								onSelect={() => setMobileOpen(false)}
							/>
							<DialogClose render={<Button variant="soft" size="sm" />}>
								{locale === "ar" ? "إغلاق" : "Close"}
							</DialogClose>
						</DialogContent>
					</Dialog>
					<span className="doc-mobile-bar__group">{groupLabels[entry.group]}</span>
				</section>

				<nav className="doc-crumb" id="overview" aria-label={copy.breadcrumbLabel}>
					<Link to="/templates" search={search}>
						{copy.title}
					</Link>
					<ChevronEndIcon />
					<Link to="/templates" search={{ ...search, group: entry.group }}>
						{groupLabels[entry.group]}
					</Link>
					<ChevronEndIcon />
					<span aria-current="page">{localized.title}</span>
				</nav>

				<section className="doc-head" aria-label={copy.toc.overview}>
					<div className="doc-head__title-row">
						<h1>{localized.title}</h1>
						<span className="idx-card__pill">{formatComponentCount(entry.components.length, locale)}</span>
					</div>
					<p className="doc-head__lead">{localized.description}</p>
					<div className="doc-actions">
						<CopyButton
							value={source}
							variant="solid"
							size="sm"
							pill
							labels={{ copy: copy.source, copied: clipboard.copied, failed: copy.copyFailed }}
						/>
						<CopyButton
							value={styles}
							variant="soft"
							size="sm"
							pill
							labels={{ copy: copy.styles, copied: clipboard.copied, failed: copy.copyFailed }}
						/>
						<CopyButton
							value={markdown}
							variant="outline"
							size="sm"
							pill
							labels={{ copy: copy.copyPage, copied: clipboard.copied, failed: copy.copyFailed }}
						/>
						<Button
							variant="ghost"
							size="sm"
							pill
							render={<a href={`https://github.com/moeghashim/tensquads-ui/blob/main/${file}`} />}
						>
							{copy.github}
						</Button>
					</div>
				</section>

				<div className="stage-box">
					<section className="stage-bar" aria-label={copy.tabs.preview}>
						<SegmentedControl
							className="stage-tabs"
							aria-label={copy.tabs.preview}
							value={stageTab}
							onValueChange={(value) => {
								if (value === "preview" || value === "code" || value === "components") setStageTab(value);
							}}
						>
							<SegmentedControlIndicator />
							<SegmentedControlItem value="preview">{copy.tabs.preview}</SegmentedControlItem>
							<SegmentedControlItem value="code">{copy.tabs.code}</SegmentedControlItem>
							<SegmentedControlItem value="components">{copy.tabs.components}</SegmentedControlItem>
						</SegmentedControl>

						{stageTab === "preview" && (
							<div className="stage-controls">
								<SegmentedControl
									className="stage-seg"
									aria-label={copy.previewLanguage}
									value={previewLocale}
									onValueChange={(value) => {
										if (value === "en" || value === "ar") setStageLocale(value);
									}}
								>
									<SegmentedControlIndicator />
									<SegmentedControlItem value="en" lang="en">
										English
									</SegmentedControlItem>
									<SegmentedControlItem value="ar" lang="ar">
										العربية
									</SegmentedControlItem>
								</SegmentedControl>
								<SegmentedControl
									className="stage-seg"
									aria-label={copy.previewTheme}
									value={previewThemeValue}
									onValueChange={(value) => {
										if (value === "light" || value === "dark") setStageTheme(value);
									}}
								>
									<SegmentedControlIndicator />
									<SegmentedControlItem value="light" aria-label={copy.light}>
										<SunIcon />
									</SegmentedControlItem>
									<SegmentedControlItem value="dark" aria-label={copy.dark}>
										<MoonIcon />
									</SegmentedControlItem>
								</SegmentedControl>
								<SegmentedControl
									className="stage-seg"
									aria-label={copy.previewWidth}
									value={stageWidth}
									onValueChange={(value) => {
										if (value === "fit" || value === "phone") setStageWidth(value);
									}}
								>
									<SegmentedControlIndicator />
									<SegmentedControlItem value="fit">
										<DesktopIcon />
										<span>{copy.widthFit}</span>
									</SegmentedControlItem>
									<SegmentedControlItem value="phone">
										<PhoneIcon />
										<span>{copy.widthPhone}</span>
									</SegmentedControlItem>
								</SegmentedControl>
							</div>
						)}
					</section>

					{stageTab === "preview" && (
						<div className="stage-canvas--template">
							<iframe
								title={`${localized.title} — ${copy.tabs.preview}`}
								className={stageWidth === "phone" ? "stage-frame stage-frame--phone" : "stage-frame"}
								src={
									router.buildLocation({
										to: "/templates/$name",
										params: { name },
										search: {
											locale: previewLocale,
											theme: previewThemeValue,
											...(previewDir ? { dir: previewDir } : {}),
											frame: true,
										},
									}).href
								}
							/>
						</div>
					)}

					{stageTab === "code" && (
						<div className="stage-panel--inset">
							<TemplateCodeCard
								tsxFile={entry.file}
								cssFile={cssFilename}
								source={source}
								styles={styles}
								activeFile={codeFile}
								onFileChange={setCodeFile}
								copyLabel={copy.copyCode}
								copiedLabel={clipboard.copied}
								failedLabel={copy.copyFailed}
							/>
						</div>
					)}

					{stageTab === "components" && (
						<div className="stage-panel--inset">
							<div className="doc-table-wrap">
								<table className="doc-table">
									<thead>
										<tr>
											<th scope="col">{copy.compCols[0]}</th>
											<th scope="col">{copy.compCols[1]}</th>
										</tr>
									</thead>
									<tbody>
										{entry.components.map((component) => (
											<tr key={component.name}>
												<td>
													<Link
														className="doc-comp-link"
														to="/components/$name"
														params={{ name: component.name }}
														search={search as never}
														dir="ltr"
													>
														{component.name}
													</Link>
												</td>
												<td>{component.role[locale]}</td>
											</tr>
										))}
									</tbody>
								</table>
							</div>
						</div>
					)}
				</div>

				<section className="doc-sec" id="when-to-use" aria-labelledby="when-to-use-heading">
					<h2 id="when-to-use-heading">{copy.whenTitle}</h2>
					<p className="doc-sec__lead">{copy.whenLead(localized.title)}</p>
					<div className="when-grid">
						<article className="when-card">
							<h3>{copy.useTitle}</h3>
							<ul>
								{localized.docs.whenToUse.map((item) => (
									<li key={item}>
										<CheckIcon />
										<span>{item}</span>
									</li>
								))}
							</ul>
						</article>
						<article className="when-card">
							<h3>{copy.notTitle}</h3>
							<ul>
								{localized.docs.whenNotToUse.map((item) => (
									<li key={item.text}>
										<CrossIcon />
										<span>{item.text}</span>
									</li>
								))}
							</ul>
						</article>
					</div>
				</section>

				<section className="doc-sec" id="components-used" aria-labelledby="components-used-heading">
					<h2 id="components-used-heading">{copy.compTitle}</h2>
					<p className="doc-sec__lead">{copy.compLead(entry.file)}</p>
					<div className="doc-table-wrap">
						<table className="doc-table">
							<thead>
								<tr>
									<th scope="col">{copy.compCols[0]}</th>
									<th scope="col">{copy.compCols[1]}</th>
								</tr>
							</thead>
							<tbody>
								{entry.components.map((component) => (
									<tr key={component.name}>
										<td>
											<Link
												className="doc-comp-link"
												to="/components/$name"
												params={{ name: component.name }}
												search={search as never}
												dir="ltr"
											>
												{component.name}
											</Link>
										</td>
										<td>{component.role[locale]}</td>
									</tr>
								))}
							</tbody>
						</table>
					</div>
				</section>

				<section className="doc-sec" id="code" aria-labelledby="code-heading">
					<h2 id="code-heading">{copy.codeTitle}</h2>
					<p className="doc-sec__lead">{copy.codeLead(entry.file, cssFilename)}</p>
					<TemplateCodeCard
						tsxFile={entry.file}
						cssFile={cssFilename}
						source={source}
						styles={styles}
						activeFile={codeFile}
						onFileChange={setCodeFile}
						copyLabel={copy.copyCode}
						copiedLabel={clipboard.copied}
						failedLabel={copy.copyFailed}
					/>
				</section>

				<section className="doc-sec" id="layout" aria-labelledby="layout-heading">
					<h2 id="layout-heading">{copy.layoutTitle}</h2>
					<p className="doc-sec__lead">{copy.layoutLead}</p>
					<div className="doc-table-wrap">
						<table className="doc-table">
							<thead>
								<tr>
									<th scope="col">{copy.layoutCols[0]}</th>
									<th scope="col">{copy.layoutCols[1]}</th>
								</tr>
							</thead>
							<tbody>
								{localized.docs.layoutRows.map(([breakpoint, behavior]) => (
									<tr key={breakpoint}>
										<td>
											<strong>{breakpoint}</strong>
										</td>
										<td>{behavior}</td>
									</tr>
								))}
							</tbody>
						</table>
					</div>
					{name === "app-shell" && (
						<div id="detail-pages" className="template-preview__detail">
							<h3>{copy.detail}</h3>
							<p>{copy.detailBody}</p>
						</div>
					)}
				</section>

				<section className="doc-sec" id="motion" aria-labelledby="motion-heading">
					<h2 id="motion-heading">{copy.motionTitle}</h2>
					<p className="doc-sec__lead">{copy.motionLead}</p>
					<div className="doc-table-wrap">
						<table className="doc-table">
							<thead>
								<tr>
									<th scope="col">{copy.motionCols[0]}</th>
									<th scope="col">{copy.motionCols[1]}</th>
									<th scope="col">{copy.motionCols[2]}</th>
								</tr>
							</thead>
							<tbody>
								{localized.docs.motionRows.map(([recipe, token, behavior]) => (
									<tr key={recipe}>
										<td>
											<strong>{recipe}</strong>
										</td>
										<td>
											<code className="doc-type" dir="ltr">
												{token}
											</code>
										</td>
										<td>{behavior}</td>
									</tr>
								))}
							</tbody>
						</table>
					</div>
					<p className="doc-motion-note">{localized.docs.motionNote}</p>
				</section>
			</main>

			<aside className="doc-right" aria-label={copy.onPage}>
				<div className="doc-toc">
					<div className="doc-toc__head">
						<ListIcon />
						<span>{copy.onPage}</span>
					</div>
					<nav aria-label={copy.onPage}>
						{tocItems.map((item) => (
							<a key={item.id} href={`#${item.id}`} aria-current={item.active ? "location" : undefined}>
								{item.label}
							</a>
						))}
					</nav>
				</div>
				<section className="doc-agent-card">
					<h2>{copy.askTitle}</h2>
					<p>{copy.askLead(entry.file)}</p>
					<CopyButton
						value={agentPrompt}
						variant="solid"
						size="sm"
						pill
						labels={{ copy: copy.copyPrompt, copied: clipboard.copied, failed: copy.copyFailed }}
					/>
				</section>
			</aside>
		</div>
	);
}
