import {
	createFileRoute,
	Link,
	notFound,
	redirect,
	useNavigate,
	useRouter,
	useRouterState,
} from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { getRegisteredComponents, TensquadsRenderer } from "@tensquads/ui/openui";
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from "@tensquads/ui/react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ApprovalCard } from "../../../../packages/ui/src/react/ApprovalCard/ApprovalCard";
import { Badge, type BadgeTone } from "../../../../packages/ui/src/react/Badge/Badge";
import { Button } from "../../../../packages/ui/src/react/Button/Button";
import { Canvas, type CanvasHandle } from "../../../../packages/ui/src/react/Canvas/Canvas";
import { Card } from "../../../../packages/ui/src/react/Card/Card";
import {
	Chat,
	ChatComposer,
	ChatHeader,
	ChatLog,
	ChatStep,
	ChatUserMessage,
} from "../../../../packages/ui/src/react/Chat/Chat";
import { useChat } from "../../../../packages/ui/src/react/Chat/useChat";
import { ChatReply } from "../../../../packages/ui/src/react/ChatReply/ChatReply";
import { Chip } from "../../../../packages/ui/src/react/Chip/Chip";
import { CommandPalette } from "../../../../packages/ui/src/react/CommandPalette/CommandPalette";
import { CopyButton } from "../../../../packages/ui/src/react/CopyButton/CopyButton";
import {
	DataTable,
	EntityCell,
	PersonCell,
	StackCell,
	StatusCell,
} from "../../../../packages/ui/src/react/DataTable/DataTable";
import {
	Dialog,
	DialogBackdrop,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogTitle,
	DialogTrigger,
} from "../../../../packages/ui/src/react/Dialog/Dialog";
import { EmptyState } from "../../../../packages/ui/src/react/EmptyState/EmptyState";
import { Field, FieldDescription, FieldError, FieldLabel } from "../../../../packages/ui/src/react/Field/Field";
import { Input } from "../../../../packages/ui/src/react/Input/Input";
import { Inspector } from "../../../../packages/ui/src/react/Inspector/Inspector";
import {
	Menu,
	MenuCheckboxItem,
	MenuContent,
	MenuItem,
	MenuItemIcon,
	MenuItemIndicator,
	MenuRadioGroup,
	MenuRadioItem,
	MenuSeparator,
	MenuTrigger,
} from "../../../../packages/ui/src/react/Menu/Menu";
import { Node } from "../../../../packages/ui/src/react/Node/Node";
import { OwnerMessageView } from "../../../../packages/ui/src/react/OwnerMessage/OwnerMessage";
import { PageHeader } from "../../../../packages/ui/src/react/PageHeader/PageHeader";
import { DEFAULT_PALETTE_SECTIONS, Palette } from "../../../../packages/ui/src/react/Palette/Palette";
import {
	SegmentedControl,
	SegmentedControlIndicator,
	SegmentedControlItem,
} from "../../../../packages/ui/src/react/SegmentedControl/SegmentedControl";
import {
	Sidebar,
	SidebarAgent,
	SidebarBrand,
	SidebarItem,
	SidebarSection,
	SidebarUser,
} from "../../../../packages/ui/src/react/Sidebar/Sidebar";
import {
	Squadmate,
	squadmateCharacterName,
	squadmateStateLabel,
} from "../../../../packages/ui/src/react/Squadmate/Squadmate";
import { StatTile } from "../../../../packages/ui/src/react/StatTile/StatTile";
import { Switch, SwitchThumb } from "../../../../packages/ui/src/react/Switch/Switch";
import { ThemeToggle } from "../../../../packages/ui/src/react/ThemeToggle/ThemeToggle";
import { Toolbar, type ToolbarItem } from "../../../../packages/ui/src/react/Toolbar/Toolbar";
import {
	Tooltip,
	TooltipArrow,
	TooltipContent,
	TooltipShortcut,
	TooltipTrigger,
} from "../../../../packages/ui/src/react/Tooltip/Tooltip";
import { AGENT_ROLE_TO_SLUG, type AgentState } from "../../../../packages/ui/src/schemas";
import type { WorkflowGraph } from "../../../../packages/ui/src/schemas/workflow";
import { AGENT_LOOP_STATES, SQUADMATES } from "../../../../packages/ui/src/squadmates";
import { galleryOrigin } from "../../../../scripts/gallery-origin";
import { agentPrompt } from "../agent-prompt";
import { type ComponentName, catalogGroups, openUIComponents } from "../catalog";
import { componentDocumentName } from "../catalog-groups";
import { AccessBarPreview } from "../components/access-bar-preview";
import { ActivityFeedPreview } from "../components/activity-feed-preview";
import { LiveRunsPreview, TaskQueuePreview } from "../components/agent-ops-preview";
import { AgentRunPreview } from "../components/agent-run-preview";
import { AreaMapPreview } from "../components/area-map-preview";
import { AskBarPreview } from "../components/ask-bar-preview";
import { BarsPreview } from "../components/bars-preview";
import { BuildStatusPreview } from "../components/build-status-preview";
import { BulkGenerationPreview } from "../components/bulk-generation-preview";
import {
	BranchSwitcherPreview,
	CitationPreview,
	FeedbackPreview,
	StarterCardsPreview,
	SuggestionsPreview,
} from "../components/chat-set-preview";
import {
	AutocompletePreview,
	CheckboxPreview,
	ComboboxPreview,
	RadioPreview,
	RatingPreview,
	SelectPreview,
	SliderPreview,
} from "../components/choice-previews";
import {
	CodeBlockPreview,
	CopyButtonPreview,
	CopyFieldPreview,
	InlineEditPreview,
	SplitButtonPreview,
} from "../components/code-and-copy-preview";
import { CompetitorMapPreview } from "../components/competitor-map-preview";
import { CompetitorReportPreview } from "../components/competitor-report-preview";
import { CopyCodeButton } from "../components/copy-code-button";
import { DateRangePreview } from "../components/date-range-preview";
import { extractMarkdownCode, MarkdownDocument } from "../components/docs/markdown-document";
import { useClearDocsFilter } from "../components/docs-drawer-context";
import { DocsLayout } from "../components/docs-layout";
import { DocsAskAgentCard, DocsOnThisPage, type DocsTocItem } from "../components/docs-rail";
import { DocsSidebar, type DocsSidebarGroup } from "../components/docs-sidebar";
import { GalleryLink } from "../components/gallery-link";
import { GenerationQueuePreview } from "../components/generation-queue-preview";
import { GoalCardExample } from "../components/goal-card-example";
import { HoursGridPreview } from "../components/hours-grid-preview";
import { InsightCardPreview } from "../components/insight-card-preview";
import { LineChartPreview } from "../components/line-chart-preview";
import {
	AccordionPreview,
	BreadcrumbsPreview,
	PaginationPreview,
	TabsPreview,
	TreePreview,
} from "../components/navigation-previews";
import {
	CurrencyInputPreview,
	PhoneInputPreview,
	RollingNumberPreview,
	StatusIconPreview,
} from "../components/numbers-and-inputs-preview";
import { AlertDialogPreview, DrawerPreview, HoverCardPreview, PopoverPreview } from "../components/overlay-previews";
import { RecordTablePreview } from "../components/record-table-preview";
import { ReportCardPreview } from "../components/report-card-preview";
import { RunWaterfallPreview } from "../components/run-waterfall-preview";
import { ScatterPlotPreview } from "../components/scatter-plot-preview";
import { SearchActivityPreview } from "../components/search-activity-preview";
import { SearchRecovery } from "../components/search-recovery";
import { SiteBuildMapPreview } from "../components/site-build-map-preview";
import { tryExampleEvent } from "../components/site-page-commands";
import { SortableTablePreview } from "../components/sortable-table-preview";
import { StageTrackPreview } from "../components/stage-track-preview";
import { AlertBannerPreview, KbdPreview, MeterPreview, SkeletonPreview } from "../components/status-feedback-previews";
import {
	AvatarPreview,
	AvatarStackPreview,
	ProgressPreview,
	TimelinePreview,
	ToastPreview,
} from "../components/status-previews";
import {
	FileInputPreview,
	NumberInputPreview,
	OtpInputPreview,
	PasswordInputPreview,
	TextareaPreview,
	TimeInputPreview,
	TokenInputPreview,
} from "../components/text-entry-previews";
import { VideoPlayerPreview } from "../components/video-player-preview";
import { WebsiteBuildFrameExample } from "../components/website-build-frame-example";
import { MiniMapExample, WorkflowCardExample } from "../components/workflow-examples";
import { siteCopy } from "../copy";
import { GuidedExample, selectedExample } from "../examples/guided-example";
import { formatSiteHref, rewriteRepoLink } from "../markdown-links";
import { markdownPath } from "../markdown-path";
import { getPreviewState, type Locale, readerSearch } from "../state";
import { taskPhrase } from "../task-index";
import { rankedComponents } from "../task-search";
import "../styles/components-index.css";
import "../styles/templates.css";
import "../styles/component-page.css";

const fixtures = import.meta.glob<string>("../../../../packages/ui/src/react/*/*.fixture.*.txt", {
	eager: true,
	query: "?raw",
	import: "default",
});
const documents = import.meta.glob<string>("../../../../packages/ui/src/react/*/*.md", {
	eager: true,
	query: "?raw",
	import: "default",
});
const componentOrder = [
	...getRegisteredComponents().map(({ name }) => name),
	"AccessBar",
	"AskBar",
	"CompetitorReport",
	"OtpInput",
	"PasswordInput",
	"OwnerMessageView",
	"Chat",
	"ChatReply",
	"Feedback",
	"BranchSwitcher",
	"InlineEdit",
	"Sidebar",
	"ThemeToggle",
	"Toolbar",
	"CommandPalette",
	"Node",
	"Canvas",
	"Palette",
	"Inspector",
	"MiniMap",
	"Toast",
];

type Category = keyof typeof catalogGroups;
const categories = Object.keys(catalogGroups) as Category[];
const componentGroupMap = new Map<string, Category>();
for (const id of categories) {
	for (const item of catalogGroups[id]) {
		componentGroupMap.set(item, id);
	}
}

const getComponentMarkdown = createServerFn({ method: "GET" })
	.validator((input: { name: string; locale: Locale }) => input)
	.handler(async ({ data }) => {
		const { default: files } = await import("virtual:agent-docs");
		return files[markdownPath(`/components/${data.name}`, data.locale)] ?? null;
	});

export const Route = createFileRoute("/components/$name")({
	loaderDeps: ({ search }) => ({ locale: getPreviewState(search).locale }),
	loader: async ({ params, location, deps }) => {
		if (params.name === "OwnerMessage") {
			throw redirect({
				to: "/components/$name",
				params: { name: "OwnerMessageView" },
				search: readerSearch(location.search),
			});
		}
		const sourceName = componentDocumentName(params.name);
		const markdown = documents[`../../../../packages/ui/src/react/${sourceName}/${sourceName}.md`];
		if (!markdown) throw notFound();
		const pageMarkdown = await getComponentMarkdown({ data: { name: params.name, locale: deps.locale } });
		return { pageMarkdown };
	},
	component: ComponentRoute,
});

const stageCopyByLocale = {
	en: {
		breadcrumbLabel: "Page breadcrumb",
		overview: "Overview",
		copyPrompt: "Copy prompt",
		copyCode: "Copy code",
		copyPage: "Copy page",
		askTitle: "Ask your agent",
		askLead: (name: string) =>
			`Paste the prompt into your coding agent to add ${name} with --ts-* tokens and RTL support.`,
		tabsLabel: "Stage views",
		tabPreview: "Preview",
		tabCode: "Code",
		tabOpenUI: "OpenUI",
		previewLanguage: "Preview language",
		previewTheme: "Preview theme",
		light: "Light",
		dark: "Dark",
		previewWidth: "Preview width",
		widthFit: "Fit",
		widthPhone: "390px",
		expand: "Expand",
		close: "Close",
		actionTurn: "Action turn example",
	},
	ar: {
		breadcrumbLabel: "مسار الصفحة",
		overview: "نظرة عامة",
		copyPrompt: "نسخ التوجيه",
		copyCode: "نسخ الشيفرة",
		copyPage: "نسخ الصفحة",
		askTitle: "اطلب من وكيلك",
		askLead: (name: string) => `الصق التوجيه في وكيل البرمجة لإضافة ${name} مع رموز --ts-* ودعم RTL.`,
		tabsLabel: "عروض المعاينة",
		tabPreview: "معاينة",
		tabCode: "الشيفرة",
		tabOpenUI: "OpenUI",
		previewLanguage: "لغة المعاينة",
		previewTheme: "مظهر المعاينة",
		light: "فاتح",
		dark: "داكن",
		previewWidth: "عرض المعاينة",
		widthFit: "ملاءمة",
		widthPhone: "٣٩٠ بكسل",
		expand: "توسيع",
		close: "إغلاق",
		actionTurn: "مثال الإجراء",
	},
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

function ExpandIcon() {
	return (
		<svg aria-hidden="true" viewBox="0 0 24 24">
			<path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
		</svg>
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

function ComponentRoute() {
	const frame = useRouterState({
		select: (state) => (state.location.search as Record<string, unknown>).frame === true,
	});
	return frame ? <ComponentFrame /> : <ComponentPage />;
}

function ComponentFrame() {
	const search = useRouterState({ select: (state) => state.location.search as Record<string, unknown> });
	const { locale, direction, theme } = getPreviewState(search);
	const navigate = useNavigate();
	useEffect(() => {
		const relayEscape = (event: KeyboardEvent) => {
			if (event.key !== "Escape") return;
			queueMicrotask(() => {
				if (!event.defaultPrevented) {
					window.parent.postMessage({ type: "component-preview-escape" }, window.location.origin);
				}
			});
		};
		window.addEventListener("keydown", relayEscape);
		return () => window.removeEventListener("keydown", relayEscape);
	}, []);
	return (
		<div className="comp-doc-page comp-stage-frame-body">
			<ComponentExample
				locale={locale}
				direction={direction}
				theme={theme === "dark" ? "dark" : "light"}
				onThemeChange={(next) => {
					void navigate({ to: ".", search: { ...search, theme: next } as never });
					window.parent.postMessage({ type: "component-preview-theme", theme: next }, window.location.origin);
				}}
			/>
		</div>
	);
}

function subscribeToFragment(update: () => void) {
	window.addEventListener("hashchange", update);
	return () => window.removeEventListener("hashchange", update);
}

function ComponentPage() {
	const { name } = Route.useParams();
	const { pageMarkdown } = Route.useLoaderData();
	const navigate = useNavigate();
	const search = useRouterState({ select: (state) => state.location.search as Record<string, unknown> });
	const { locale, direction, theme } = getPreviewState(search);
	const copy = siteCopy[locale].componentPage;
	const dsCopy = siteCopy[locale].designSystem;
	const stageCopy = stageCopyByLocale[locale];
	const sourceName = componentDocumentName(name);
	const markdown = documents[`../../../../packages/ui/src/react/${sourceName}/${sourceName}.md`]!;
	const stream = fixtures[`../../../../packages/ui/src/react/${sourceName}/${sourceName}.fixture.${locale}.txt`];
	const index = componentOrder.indexOf(name);
	const previous = index > 0 ? componentOrder[index - 1] : undefined;
	const next = index >= 0 ? componentOrder[index + 1] : undefined;
	const noFixtureReason = markdown?.match(/(?:OpenUI[^.]*does not[^.]*\.|without an OpenUI definition[^.]*\.)/i)?.[0];

	const [sidebarQuery, setSidebarQuery] = useState("");
	const clearFilter = useClearDocsFilter(setSidebarQuery);
	const [stageTab, setStageTab] = useState<"preview" | "code" | "openui">("preview");
	const [stageLocale, setStageLocale] = useState<Locale | null>(null);
	const [stageTheme, setStageTheme] = useState<"light" | "dark" | null>(null);
	const [stageWidth, setStageWidth] = useState<"fit" | "phone">("fit");
	const [viewOpen, setViewOpen] = useState(false);
	const viewButton = useRef<HTMLButtonElement>(null);
	const [expanded, setExpanded] = useState(false);
	const prevNameRef = useRef(name);

	useEffect(() => {
		if (prevNameRef.current === name) return;
		prevNameRef.current = name;
		setStageTab("preview");
		setStageLocale(null);
		setStageTheme(null);
		setStageWidth("fit");
		setViewOpen(false);
		setExpanded(false);
	}, [name]);

	useEffect(() => {
		const showExample = (event: Event) => {
			if ((event as CustomEvent<string>).detail === name) setStageTab("preview");
		};
		window.addEventListener(tryExampleEvent, showExample);
		return () => window.removeEventListener(tryExampleEvent, showExample);
	}, [name]);

	const [systemTheme, setSystemTheme] = useState<"light" | "dark">("light");
	useEffect(() => {
		const media = window.matchMedia("(prefers-color-scheme: dark)");
		const update = () => setSystemTheme(media.matches ? "dark" : "light");
		update();
		media.addEventListener("change", update);
		return () => media.removeEventListener("change", update);
	}, []);

	const previewLocale = stageLocale ?? locale;
	const previewDirection: "ltr" | "rtl" = stageLocale !== null ? (stageLocale === "ar" ? "rtl" : "ltr") : direction;
	const previewThemeValue = stageTheme ?? (theme === "system" ? systemTheme : theme);
	const stageDataTheme = stageTheme ?? (theme === "system" ? undefined : theme);
	const handlePreviewThemeChange = (next: "light" | "dark") => {
		setStageTheme(null);
		void navigate({ to: ".", search: { ...search, theme: next } as never });
	};
	const guide = useSelectedExample();
	const previewStream =
		guide?.stream(previewLocale === "ar") ??
		fixtures[`../../../../packages/ui/src/react/${sourceName}/${sourceName}.fixture.${previewLocale}.txt`];

	const example = (
		<ComponentExample
			locale={previewLocale}
			direction={previewDirection}
			theme={previewThemeValue}
			onThemeChange={handlePreviewThemeChange}
		/>
	);
	const stagePreview =
		stageWidth === "phone" ? (
			<PhonePreview
				title={name}
				siteSearch={guide ? readerSearch(search) : undefined}
				locale={previewLocale}
				direction={previewDirection}
				theme={previewThemeValue}
				onThemeChange={handlePreviewThemeChange}
			/>
		) : (
			<div className="comp-stage-fit">{example}</div>
		);

	const groupId = componentGroupMap.get(name) ?? "actions";
	const isOpenUI = openUIComponents.has(name as ComponentName);
	const lead = dsCopy.componentLeads[name as ComponentName] ?? "";
	const { hasUsage, firstCode } = extractMarkdownCode(markdown);
	const copyCodeValue = guide?.code ?? firstCode ?? `import { ${name} } from "@tensquads/ui/react";`;
	const copyPageValue = pageMarkdown ?? markdown;
	const basePrompt = agentPrompt({ kind: "component", name, page: sourceName }, locale);
	const promptText = guide
		? [
				basePrompt,
				taskPhrase(guide.task, locale),
				guide.instruction[locale],
				`${galleryOrigin}${markdownPath(guide.task.route, locale)}#${guide.task.example}`,
			].join("\n\n")
		: basePrompt;
	const [moreOpen, setMoreOpen] = useState(false);
	const pageSearch = readerSearch(search);

	const formatCount = new Intl.NumberFormat(siteCopy[locale].numberLocale);

	const componentTotal = categories.reduce((sum, id) => sum + catalogGroups[id].length, 0);
	const sidebarItem = (item: ComponentName) => ({
		id: item,
		label: item,
		to: "/components/$name",
		params: { name: item },
		search: item === name ? search : pageSearch,
		active: item === name,
		dir: "ltr" as const,
	});
	const searching = Boolean(sidebarQuery.trim());
	const sidebarMatches = searching ? rankedComponents(sidebarQuery).map(({ name }) => sidebarItem(name)) : [];
	const sidebarGroups: DocsSidebarGroup[] = categories.map((id) => ({
		id,
		label: dsCopy.groups[id],
		count: formatCount.format(catalogGroups[id].length),
		defaultOpen: id === groupId,
		items: catalogGroups[id].map(sidebarItem),
	}));

	const fragment = useSyncExternalStore(
		subscribeToFragment,
		() => window.location.hash.slice(1),
		() => "",
	);
	const sections: DocsTocItem[] = [
		{ id: "overview", label: stageCopy.overview },
		{ id: "description", label: copy.description },
		{ id: "props", label: copy.props },
		...(hasUsage ? [{ id: "usage", label: copy.usage }] : []),
		...(name === "Chat" || name === "ChatReply" ? [{ id: "action-turn", label: stageCopy.actionTurn }] : []),
		...(name !== "Sidebar" ? [{ id: "openui", label: copy.fixture }] : []),
	];

	const activeSection = sections.some(({ id }) => id === fragment) ? fragment : "overview";
	const tocItems = sections.map((item) => ({ ...item, active: item.id === activeSection }));
	return (
		<DocsLayout
			className="comp-doc-page"
			sidebarLabel={siteCopy[locale].nav.components}
			railLabel={dsCopy.onPage}
			mainLabel={name}
			sidebar={
				<>
					<DocsSidebar
						filter={{
							locale,
							value: sidebarQuery,
							onChange: setSidebarQuery,
							placeholder: dsCopy.filter,
							ariaLabel: dsCopy.filter,
							shortcut: "/",
						}}
						allLink={{
							label: copy.backToComponents,
							count: formatCount.format(componentTotal),
							to: "/components",
							search: pageSearch,
						}}
						groups={searching ? undefined : sidebarGroups}
						flatItems={sidebarMatches}
						navLabel={dsCopy.categories}
					/>
					{searching && !sidebarMatches.length && (
						<SearchRecovery
							query={sidebarQuery}
							search={pageSearch}
							locale={locale}
							onClear={clearFilter}
							onFollow={() => setSidebarQuery("")}
						/>
					)}
				</>
			}
			rail={
				<>
					<DocsOnThisPage title={dsCopy.onPage} items={tocItems} />
					<DocsAskAgentCard
						title={stageCopy.askTitle}
						lead={guide?.task.phrases[locale][1] ?? stageCopy.askLead(name)}
						prompt={promptText}
						labels={{ copy: stageCopy.copyPrompt, copied: copy.copied, failed: copy.copyFailed }}
					/>
				</>
			}
		>
			<div className="sl-doc-top sl-prose">
				<nav className="doc-crumb" id="overview" aria-label={stageCopy.breadcrumbLabel}>
					<Link to="/components" search={pageSearch as never} activeOptions={{ exact: true }}>
						{siteCopy[locale].nav.components}
					</Link>
					<ChevronEndIcon />
					<Link
						to="/components"
						search={{ ...pageSearch, group: groupId } as never}
						activeOptions={{ exact: true }}
					>
						{dsCopy.groups[groupId]}
					</Link>
					<ChevronEndIcon />
					<span aria-current="page" lang="en" dir="ltr">
						{name}
					</span>
				</nav>

				<header className="doc-head">
					<div className="doc-head__title-row">
						<h1 lang="en" dir="ltr">
							{name}
						</h1>
						{isOpenUI && (
							<span className="idx-card__pill" lang="en" dir="ltr">
								OpenUI
							</span>
						)}
					</div>
					{lead && <p className="doc-head__lead">{lead}</p>}
					<div className="doc-actions">
						<CopyButton
							value={copyCodeValue}
							variant="solid"
							size="sm"
							pill
							labels={{ copy: stageCopy.copyCode, copied: copy.copied, failed: copy.copyFailed }}
						/>
						<CopyButton
							value={copyPageValue}
							variant="outline"
							size="sm"
							pill
							labels={{ copy: stageCopy.copyPage, copied: copy.copied, failed: copy.copyFailed }}
						/>
						<Popover open={moreOpen} onOpenChange={setMoreOpen}>
							<PopoverTrigger render={<Button className="comp-more" size="sm" variant="ghost" pill />}>
								{locale === "ar" ? "المزيد" : "More"}
							</PopoverTrigger>
							<PopoverContent className="comp-more-panel" align="end">
								<CopyButton
									value={promptText}
									variant="soft"
									size="sm"
									labels={{ copy: stageCopy.copyPrompt, copied: copy.copied, failed: copy.copyFailed }}
								/>
								<PopoverTitle>{dsCopy.onPage}</PopoverTitle>
								<nav aria-label={dsCopy.onPage}>
									{tocItems.map((item) => (
										<a
											key={item.id}
											href={`#${item.id}`}
											aria-current={item.active ? "location" : undefined}
											onClick={() => setMoreOpen(false)}
										>
											{item.label}
										</a>
									))}
								</nav>
							</PopoverContent>
						</Popover>
					</div>
				</header>
			</div>

			<section className="stage-box" aria-labelledby="component-preview-heading">
				<h2 id="component-preview-heading" className="comp-stage-heading">
					{copy.preview}
				</h2>
				<div className="stage-bar">
					<SegmentedControl
						className="stage-tabs"
						aria-label={stageCopy.tabsLabel}
						value={stageTab}
						onValueChange={(value) => {
							if (value === "preview" || value === "code" || value === "openui") setStageTab(value);
						}}
					>
						<SegmentedControlIndicator />
						<SegmentedControlItem value="preview">{stageCopy.tabPreview}</SegmentedControlItem>
						<SegmentedControlItem value="code">{stageCopy.tabCode}</SegmentedControlItem>
						<SegmentedControlItem value="openui" dir="ltr">
							{stageCopy.tabOpenUI}
						</SegmentedControlItem>
					</SegmentedControl>

					{stageTab === "preview" && (
						<>
							<Button
								ref={viewButton}
								className="comp-view"
								variant="soft"
								size="sm"
								aria-expanded={viewOpen}
								aria-controls="comp-view-controls"
								onClick={() => setViewOpen((open) => !open)}
								onKeyDown={(event) => {
									if (event.key === "Escape") setViewOpen(false);
								}}
							>
								{locale === "ar" ? "العرض" : "View"}
							</Button>
							<fieldset
								className="stage-controls"
								id="comp-view-controls"
								aria-label={locale === "ar" ? "العرض" : "View"}
								data-open={viewOpen}
								onKeyDown={(event) => {
									if (event.key === "Escape" && viewOpen && !expanded && !event.defaultPrevented) {
										setViewOpen(false);
										viewButton.current?.focus();
									}
								}}
							>
								<SegmentedControl
									className="stage-seg"
									aria-label={stageCopy.previewLanguage}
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
									aria-label={stageCopy.previewTheme}
									value={previewThemeValue}
									onValueChange={(value) => {
										if (value === "light" || value === "dark") setStageTheme(value);
									}}
								>
									<SegmentedControlIndicator />
									<SegmentedControlItem value="light" aria-label={stageCopy.light}>
										<SunIcon />
									</SegmentedControlItem>
									<SegmentedControlItem value="dark" aria-label={stageCopy.dark}>
										<MoonIcon />
									</SegmentedControlItem>
								</SegmentedControl>
								<SegmentedControl
									className="stage-seg"
									aria-label={stageCopy.previewWidth}
									value={stageWidth}
									onValueChange={(value) => {
										if (value === "fit" || value === "phone") setStageWidth(value);
									}}
								>
									<SegmentedControlIndicator />
									<SegmentedControlItem value="fit">
										<DesktopIcon />
										<span>{stageCopy.widthFit}</span>
									</SegmentedControlItem>
									<SegmentedControlItem value="phone">
										<PhoneIcon />
										<span>{stageCopy.widthPhone}</span>
									</SegmentedControlItem>
								</SegmentedControl>
								<Dialog open={expanded} onOpenChange={setExpanded}>
									<DialogTrigger
										render={
											<Button
												variant="outline"
												size="sm"
												className="sl-expand-btn"
												aria-label={stageCopy.expand}
											/>
										}
									>
										<ExpandIcon />
										<span className="sl-expand-btn__label">{stageCopy.expand}</span>
									</DialogTrigger>
									<DialogBackdrop />
									<DialogContent className="sl-expand-dialog">
										<div className="sl-expand-dialog__head">
											<DialogTitle dir="ltr">{name}</DialogTitle>
											<DialogClose render={<Button variant="soft" size="sm" />}>
												{stageCopy.close}
											</DialogClose>
										</div>
										{expanded && (
											<div
												className="sl-expand-dialog__canvas"
												lang={previewLocale}
												dir={previewDirection}
												data-theme={stageDataTheme}
											>
												{stagePreview}
											</div>
										)}
									</DialogContent>
								</Dialog>
							</fieldset>
						</>
					)}
				</div>

				{stageTab === "preview" && !expanded && (
					<div
						className="stage-canvas--component"
						lang={previewLocale}
						dir={previewDirection}
						data-theme={stageDataTheme}
						data-stage-width={stageWidth}
					>
						{stagePreview}
					</div>
				)}

				{stageTab === "code" && (
					<div className="stage-panel--inset">
						<div className="code-card">
							<div className="code-card__bar">
								<span className="code-file is-active" dir="ltr">
									{guide?.task.example ?? name}.tsx
								</span>
								<CopyButton
									value={copyCodeValue}
									variant="ghost"
									size="sm"
									labels={{ copy: copy.copy, copied: copy.copied, failed: copy.copyFailed }}
								/>
							</div>
							{/* biome-ignore lint/a11y/noNoninteractiveTabindex: scrollable code regions must be keyboard focusable */}
							<div className="code-card__body" dir="ltr" tabIndex={0}>
								<pre>
									<code>{copyCodeValue}</code>
								</pre>
							</div>
						</div>
					</div>
				)}

				{stageTab === "openui" && (
					<div className="stage-panel--inset">
						{guide && (
							<p className="doc-sec__lead">
								{locale === "ar"
									? "تعرض العينة الحالة الأولية فقط. منطق التفاعل في شيفرة React."
									: "This sample shows the initial state. See React code for the interaction."}
							</p>
						)}
						{previewStream ? (
							<div className="code-card">
								<div className="code-card__bar">
									<span className="code-file is-active" dir="ltr">
										{guide?.task.example ?? sourceName}.fixture.{previewLocale}.txt
									</span>
									<CopyButton
										value={previewStream.trim()}
										variant="ghost"
										size="sm"
										labels={{ copy: copy.copy, copied: copy.copied, failed: copy.copyFailed }}
									/>
								</div>
								{/* biome-ignore lint/a11y/noNoninteractiveTabindex: scrollable code regions must be keyboard focusable */}
								<div className="code-card__body" dir="ltr" tabIndex={0}>
									<pre>
										<code>{previewStream.trim()}</code>
									</pre>
								</div>
							</div>
						) : (
							<p className="doc-sec__lead">{noFixtureReason ?? copy.noFixture}</p>
						)}
					</div>
				)}
			</section>

			<section className="doc-sec" aria-label={copy.apiReference}>
				<MarkdownDocument
					markdown={markdown}
					resolveHref={(href) =>
						rewriteRepoLink(href, `packages/ui/src/react/${componentDocumentName(name)}`, {
							mode: "html",
							siteHref: (sitePath, hash) => formatSiteHref(sitePath, hash, pageSearch),
						})
					}
					labels={{
						copy: copy.copy,
						copied: copy.copied,
						copyFailed: copy.copyFailed,
						codeLabel: copy.code,
						description: copy.description,
						props: copy.props,
						usage: copy.usage,
					}}
				/>
			</section>

			{(name === "Chat" || name === "ChatReply") && (
				<section className="doc-sec" id="action-turn" aria-labelledby="chat-action-example-heading">
					<h2 id="chat-action-example-heading">{stageCopy.actionTurn}</h2>
					<ChatActionExample locale={locale} />
				</section>
			)}

			{name !== "Sidebar" && (
				<div className="doc-sec" id="openui">
					<h2 id="component-fixture-heading">{copy.fixture}</h2>
					{!stream && <p className="sl-prose">{noFixtureReason ?? copy.noFixture}</p>}
					{stream && (
						<details className="fixture-source">
							<summary>{copy.fixtureSource}</summary>
							<ExampleCodeBlock code={stream.trim()} />
						</details>
					)}
				</div>
			)}

			<nav className="component-doc-nav" aria-label={copy.pageNavigation}>
				{previous ? (
					<Link to="/components/$name" params={{ name: previous }} search={pageSearch as never} rel="prev">
						<span aria-hidden="true">{direction === "rtl" ? "→" : "←"}</span> {copy.previous}: {previous}
					</Link>
				) : (
					<span />
				)}
				{next ? (
					<Link to="/components/$name" params={{ name: next }} search={pageSearch as never} rel="next">
						{copy.next}: {next} <span aria-hidden="true">{direction === "rtl" ? "←" : "→"}</span>
					</Link>
				) : (
					<span />
				)}
			</nav>
		</DocsLayout>
	);
}

function ChatActionExample({ locale }: { locale: "en" | "ar" }) {
	const ar = locale === "ar";
	const chat = useChat({
		endpoint: "mock://chat",
		locale,
		transport: async function* () {
			yield ar ? "تم تسجيل موافقتك. سأبدأ بالخطوة التالية." : "Approval recorded. I will start the next step.";
		},
	});
	return (
		<div className="component-list" data-testid="chat-action-example">
			<p>{ar ? "معاينة محلية؛ لا يتم إرسال أي طلب شبكة." : "Local mock; no network request is sent."}</p>
			{chat.turns.length === 0 && (
				<ChatReply locale={locale} reply={ar ? "الخطة جاهزة للمراجعة." : "The plan is ready for review."} />
			)}
			{chat.turns.map((turn, turnIndex) => {
				if (turn.role === "action") {
					return (
						<div className="ts-chat__user-message" key={`action:${turn.action.name}:${turn.action.summary}`}>
							{turn.action.summary}
						</div>
					);
				}
				if (turn.role === "assistant") {
					return (
						<ChatReply
							key={`assistant:${turn.content}`}
							locale={locale}
							reply={turn.content}
							locked={(blockId) => chat.locked.has(`${turnIndex}/${blockId}`)}
							onAction={(event, blockId) => chat.act(event, `${turnIndex}/${blockId}`)}
						/>
					);
				}
				return (
					<div className="ts-chat__user-message" key={`user:${turn.content}`}>
						{turn.content}
					</div>
				);
			})}
			{chat.error && <p role="status">{ar ? "تعذر إكمال الخطوة." : "The step is blocked."}</p>}
			<div className="component-example">
				<Button
					disabled={chat.busy || chat.locked.has("plan")}
					onClick={() => {
						void chat.act(
							{
								type: "Approve",
								params: {},
								humanFriendlyMessage: ar ? "الموافقة على الخطة" : "Approve plan",
								formName: "PlanCard",
							},
							"plan",
						);
					}}
				>
					{chat.locked.has("plan")
						? ar
							? "تمت الموافقة"
							: "Approved"
						: ar
							? "الموافقة على الخطة"
							: "Approve plan"}
				</Button>
				{chat.error && (
					<Button variant="ghost" onClick={() => void chat.retry()}>
						{ar ? "إعادة المحاولة" : "Retry"}
					</Button>
				)}
			</div>
		</div>
	);
}

function FormExample({ locale, stream }: { locale: "en" | "ar"; stream: string }) {
	const ar = locale === "ar";
	const chat = useChat({
		endpoint: "mock://form",
		locale,
		transport: async function* () {
			yield ar ? "تم حفظ المشروع." : "Project saved.";
		},
	});
	return (
		<div className="component-list" data-testid="form-example">
			<ChatReply
				reply={`\`\`\`openui\n${stream}\n\`\`\``}
				locale={locale}
				isStreaming={chat.busy}
				locked={(id) => chat.locked.has(id)}
				onAction={(event, id) => chat.act(event, id)}
			/>
			{chat.turns.map((turn) =>
				turn.role === "action" ? (
					<ChatUserMessage key="action" data-values={JSON.stringify(turn.action.values)}>
						{turn.action.summary}
					</ChatUserMessage>
				) : turn.role === "assistant" ? (
					<p key="reply">{turn.content}</p>
				) : null,
			)}
		</div>
	);
}

function SelectedStatusPreview({ locale }: { locale: "en" | "ar" }) {
	const [selectedId, setSelectedId] = useState("default");
	const ar = locale === "ar";
	const statuses: { tone: BadgeTone; label: string }[] = [
		{ tone: "default", label: ar ? "جديد" : "New" },
		{ tone: "success", label: ar ? "مكتمل" : "Complete" },
		{ tone: "warning", label: ar ? "بانتظار المراجعة" : "Awaiting review" },
		{ tone: "danger", label: ar ? "فشل" : "Failed" },
		{ tone: "info", label: ar ? "قيد المعالجة" : "Processing" },
		{ tone: "caution", label: ar ? "للمراجعة" : "Check" },
	];
	const title = ar ? "حالات الطلبات" : "Order statuses";
	return (
		<Card title={title} flush>
			<DataTable
				caption={title}
				columns={[{ key: "status", label: ar ? "الحالة" : "Status" }]}
				rows={statuses.map(({ tone, label }) => ({
					id: tone,
					cells: { status: <StatusCell tone={tone} label={label} /> },
				}))}
				selectedId={selectedId}
				onRowSelect={setSelectedId}
			/>
		</Card>
	);
}

function CompaniesPreview({ locale, stream, empty }: { locale: "en" | "ar"; stream: string | null; empty: boolean }) {
	const [selectedId, setSelectedId] = useState("acme");
	const [query, setQuery] = useState(empty ? (locale === "ar" ? "شركة غير موجودة" : "Unmatched company") : "");
	const [filter, setFilter] = useState<string | null>("all");
	const ar = locale === "ar";
	const companies = [
		{
			id: "acme",
			name: "Acme Studio",
			status: "active",
			cells: {
				company: (
					<EntityCell
						initials="AC"
						name="Acme Studio"
						detail={
							ar
								? "متجر تجريبي / الوصول إلى مليون دولار من المبيعات السنوية"
								: "DS / Demo store / Reach $1M in annual sales"
						}
						tint="primary"
					/>
				),
				owner: <PersonCell name="Maya Chen" email="maya@example.com" />,
				plan: (
					<StackCell
						primary={ar ? "١٤٩ دولاراً / شهرياً" : "$149 / mo"}
						secondary={ar ? "الفوترة شهرياً" : "Billed monthly"}
					/>
				),
				status: <StatusCell label={ar ? "نشطة" : "Active"} />,
			},
		},
		{
			id: "northstar",
			name: "Northstar",
			status: "trial",
			cells: {
				company: (
					<EntityCell
						initials="NS"
						name="Northstar"
						detail={ar ? "متجر إلكتروني / ٣ أعضاء في الفريق" : "Online store / 3 team members"}
						tint="success"
					/>
				),
				owner: <PersonCell name="Omar Saleh" email="omar@example.com" />,
				plan: (
					<StackCell
						primary={ar ? "٧٩ دولاراً / شهرياً" : "$79 / mo"}
						secondary={ar ? "الفوترة شهرياً" : "Billed monthly"}
					/>
				),
				status: <StatusCell label={ar ? "تجربة" : "Trial"} />,
			},
		},
	];
	const visibleCompanies = companies.filter(
		(company) =>
			(filter === "all" || company.status === filter) &&
			company.name.toLowerCase().includes(query.trim().toLowerCase()),
	);
	const number = new Intl.NumberFormat(locale);
	return (
		<div className="gallery dashboard-component-preview component-list">
			<Card
				flush
				title={
					ar
						? `كل الشركات (${number.format(visibleCompanies.length)} من ${number.format(companies.length)})`
						: `All companies (${visibleCompanies.length} of ${companies.length})`
				}
				actions={
					<div className="ts-data-table__toolbar">
						<Input
							value={query}
							onValueChange={setQuery}
							aria-label={ar ? "البحث عن الشركات" : "Search companies"}
							placeholder={ar ? "البحث عن الشركات" : "Search companies"}
						/>
						<SegmentedControl
							aria-label={ar ? "حالة الشركة" : "Company status"}
							value={filter}
							onValueChange={setFilter}
						>
							<SegmentedControlIndicator />
							{["all", "active", "trial", "paused"].map((value, index) => (
								<SegmentedControlItem key={value} value={value}>
									{(ar ? ["الكل", "نشطة", "تجربة", "متوقفة"] : ["All", "Active", "Trial", "Paused"])[index]}
								</SegmentedControlItem>
							))}
						</SegmentedControl>
					</div>
				}
			>
				{visibleCompanies.length === 0 ? (
					<EmptyState
						title={ar ? "لا تطابق أي شركة البحث" : "No companies match"}
						description={ar ? "امسح البحث لعرض جميع الشركات." : "Clear the search to see all companies."}
						action={
							<Button
								pill
								onClick={() => {
									setQuery("");
									setFilter("all");
								}}
							>
								{ar ? "مسح البحث" : "Clear search"}
							</Button>
						}
					/>
				) : (
					<DataTable
						caption={ar ? "الشركات" : "Companies"}
						columns={[
							{ key: "company", label: ar ? "الشركة" : "Company" },
							{ key: "owner", label: ar ? "المالك" : "Owner" },
							{ key: "plan", label: ar ? "الخطة" : "Plan", align: "end" },
							{ key: "status", label: ar ? "الحالة" : "Status" },
						]}
						rows={visibleCompanies}
						selectedId={selectedId}
						onRowSelect={setSelectedId}
					/>
				)}
			</Card>
			<section className="component-list" aria-label={ar ? "عينة OpenUI" : "OpenUI fixture"}>
				<TensquadsRenderer stream={stream} locale={locale} />
			</section>
			{!empty && (
				<div>
					<SelectedStatusPreview locale={locale} />
				</div>
			)}
		</div>
	);
}

function PhonePreview({
	title,
	siteSearch,
	locale,
	direction,
	theme,
	onThemeChange,
}: ComponentExampleProps & { title: string; siteSearch?: ReturnType<typeof readerSearch> }) {
	const router = useRouter();
	const frameRef = useRef<HTMLIFrameElement>(null);
	const search = useRouterState({ select: (state) => state.location.search as Record<string, unknown> });
	const src = router.buildLocation({
		to: "/components/$name",
		params: { name: title },
		search: { example: search.example, siteSearch, frame: true, locale, dir: direction, theme },
	}).href;
	useEffect(() => {
		const receiveMessage = (event: MessageEvent) => {
			if (event.source !== frameRef.current?.contentWindow || event.origin !== window.location.origin) return;
			if (
				event.data?.type === "component-preview-theme" &&
				(event.data.theme === "light" || event.data.theme === "dark")
			) {
				onThemeChange(event.data.theme);
			} else if (event.data?.type === "component-preview-escape") {
				frameRef.current?.dispatchEvent(
					new KeyboardEvent("keydown", { key: "Escape", code: "Escape", bubbles: true, cancelable: true }),
				);
			}
		};
		window.addEventListener("message", receiveMessage);
		return () => window.removeEventListener("message", receiveMessage);
	}, [onThemeChange]);
	return <iframe ref={frameRef} className="comp-stage-phone" title={title} src={src} />;
}

type ComponentExampleProps = {
	locale: Locale;
	direction: "ltr" | "rtl";
	theme: "light" | "dark";
	onThemeChange: (theme: "light" | "dark") => void;
};

function useSelectedExample() {
	const { name } = Route.useParams();
	const id = useRouterState({ select: (state) => (state.location.search as Record<string, unknown>).example });
	return selectedExample(name, id);
}

function PreviewGuide({ locale, direction }: Pick<ComponentExampleProps, "locale" | "direction">) {
	const guide = useSelectedExample();
	const search = useRouterState({
		select: (state) => state.location.search as Record<string, unknown> & { siteSearch?: Record<string, unknown> },
	});
	const frame = search.frame === true;
	return guide ? (
		<GuidedExample
			key={guide.task.example + locale}
			guide={guide}
			locale={locale}
			direction={direction}
			frame={frame}
			siteSearch={readerSearch(frame ? (search.siteSearch ?? {}) : search)}
		/>
	) : null;
}

function ComponentExample({ locale, direction, theme, onThemeChange }: ComponentExampleProps) {
	const { name } = Route.useParams();
	const stream = fixtures[`../../../../packages/ui/src/react/${name}/${name}.fixture.${locale}.txt`];
	if (name === "Node") return <NodePreview locale={locale} />;
	if (name === "AgentRun")
		return (
			<>
				<PreviewGuide locale={locale} direction={direction} />
				<AgentRunPreview locale={locale} stream={stream ?? null} />
			</>
		);
	if (name === "Avatar") return <AvatarPreview locale={locale} stream={stream ?? null} />;
	if (name === "AvatarStack") return <AvatarStackPreview locale={locale} stream={stream ?? null} />;
	if (name === "Progress") return <ProgressPreview locale={locale} stream={stream ?? null} />;
	if (name === "Meter") return <MeterPreview locale={locale} stream={stream ?? null} />;
	if (name === "Skeleton") return <SkeletonPreview locale={locale} stream={stream ?? null} />;
	if (name === "Kbd") return <KbdPreview locale={locale} stream={stream ?? null} />;
	if (name === "AlertBanner") return <AlertBannerPreview locale={locale} stream={stream ?? null} />;
	if (name === "RunWaterfall") return <RunWaterfallPreview locale={locale} stream={stream ?? null} />;
	if (name === "Timeline") return <TimelinePreview locale={locale} stream={stream ?? null} />;
	if (name === "Toast") return <ToastPreview locale={locale} />;
	if (name === "Checkbox") return <CheckboxPreview locale={locale} stream={stream ?? null} />;
	if (name === "Radio") return <RadioPreview locale={locale} stream={stream ?? null} />;
	if (name === "Select") return <SelectPreview locale={locale} stream={stream ?? null} />;
	if (name === "Combobox") return <ComboboxPreview locale={locale} stream={stream ?? null} />;
	if (name === "Autocomplete") return <AutocompletePreview locale={locale} stream={stream ?? null} />;
	if (name === "Slider") return <SliderPreview locale={locale} stream={stream ?? null} />;
	if (name === "Rating") return <RatingPreview locale={locale} stream={stream ?? null} />;
	if (name === "Textarea") return <TextareaPreview locale={locale} stream={stream ?? null} />;
	if (name === "NumberInput") return <NumberInputPreview locale={locale} stream={stream ?? null} />;
	if (name === "PasswordInput") return <PasswordInputPreview locale={locale} stream={stream ?? null} />;
	if (name === "OtpInput") return <OtpInputPreview locale={locale} stream={stream ?? null} />;
	if (name === "TimeInput") return <TimeInputPreview locale={locale} stream={stream ?? null} />;
	if (name === "TokenInput") return <TokenInputPreview locale={locale} stream={stream ?? null} />;
	if (name === "FileInput") return <FileInputPreview locale={locale} stream={stream ?? null} />;
	if (name === "DateRangePicker") return <DateRangePreview locale={locale} stream={stream ?? null} />;
	if (name === "Citation") return <CitationPreview locale={locale} stream={stream ?? null} />;
	if (name === "Feedback") return <FeedbackPreview locale={locale} />;
	if (name === "Suggestions") return <SuggestionsPreview locale={locale} stream={stream ?? null} />;
	if (name === "StarterCards") return <StarterCardsPreview locale={locale} stream={stream ?? null} />;
	if (name === "BranchSwitcher") return <BranchSwitcherPreview locale={locale} />;
	if (name === "CodeBlock") return <CodeBlockPreview locale={locale} stream={stream ?? null} />;
	if (name === "CopyButton") return <CopyButtonPreview locale={locale} stream={stream ?? null} />;
	if (name === "CopyField") return <CopyFieldPreview locale={locale} stream={stream ?? null} />;
	if (name === "SplitButton") return <SplitButtonPreview locale={locale} stream={stream ?? null} />;
	if (name === "InlineEdit") return <InlineEditPreview locale={locale} />;
	if (name === "LiveRuns") return <LiveRunsPreview key={locale} locale={locale} stream={stream ?? null} />;
	if (name === "TaskQueue") return <TaskQueuePreview key={locale} locale={locale} stream={stream ?? null} />;
	if (name === "VideoPlayer") return <VideoPlayerPreview key={locale} locale={locale} stream={stream ?? null} />;
	if (name === "GenerationQueue")
		return <GenerationQueuePreview key={locale} locale={locale} stream={stream ?? null} />;
	if (name === "RollingNumber") return <RollingNumberPreview locale={locale} stream={stream ?? null} />;
	if (name === "CurrencyInput") return <CurrencyInputPreview locale={locale} stream={stream ?? null} />;
	if (name === "PhoneInput") return <PhoneInputPreview locale={locale} stream={stream ?? null} />;
	if (name === "StatusIcon") return <StatusIconPreview locale={locale} stream={stream ?? null} />;
	if (name === "Canvas") return <CanvasPreview locale={locale} direction={direction} />;
	if (name === "Palette") return <PalettePreview locale={locale} direction={direction} />;
	if (name === "MiniMap") return <MiniMapExample locale={locale} direction={direction} />;
	if (name === "WorkflowCard") return <WorkflowCardExample locale={locale} stream={stream ?? null} />;
	if (name === "GoalCard") return <GoalCardExample key={locale} locale={locale} stream={stream ?? null} />;
	if (name === "WebsiteBuildFrame")
		return <WebsiteBuildFrameExample key={locale} locale={locale} stream={stream ?? null} />;
	if (name === "ActivityFeed") return <ActivityFeedPreview key={locale} locale={locale} stream={stream ?? null} />;
	if (name === "BuildStatus") return <BuildStatusPreview key={locale} locale={locale} stream={stream ?? null} />;
	if (name === "SiteBuildMap") return <SiteBuildMapPreview key={locale} locale={locale} stream={stream ?? null} />;
	if (name === "StageTrack") return <StageTrackPreview key={locale} locale={locale} stream={stream ?? null} />;
	if (name === "SearchActivity") return <SearchActivityPreview key={locale} locale={locale} stream={stream ?? null} />;
	if (name === "Inspector") return <InspectorPreview locale={locale} direction={direction} />;
	if (name === "AccessBar") return <AccessBarPreview key={locale} locale={locale} />;
	if (name === "AskBar") return <AskBarPreview key={locale} locale={locale} />;
	if (name === "CompetitorReport") return <CompetitorReportPreview key={locale} locale={locale} />;
	if (name === "Sidebar") return <SidebarPreview locale={locale} />;
	if (name === "ThemeToggle")
		return <ThemeTogglePreview locale={locale} theme={theme} onThemeChange={onThemeChange} />;
	if (name === "Toolbar") return <ToolbarPreview locale={locale} />;
	if (name === "CommandPalette") return <CommandPalettePreview locale={locale} />;
	if (name === "DataTable") {
		return (
			<>
				<CompaniesPreview key={name} locale={locale} stream={stream ?? null} empty={false} />
				<SortableTablePreview locale={locale} />
			</>
		);
	}
	if (name === "EmptyState") {
		return <CompaniesPreview key={name} locale={locale} stream={stream ?? null} empty />;
	}
	if (name === "ReportCard") {
		return <ReportCardPreview key={locale} locale={locale} stream={stream ?? null} />;
	}
	if (name === "AreaMap") {
		return <AreaMapPreview locale={locale} stream={stream ?? null} />;
	}
	if (name === "CompetitorMap") {
		return <CompetitorMapPreview key={locale} locale={locale} stream={stream ?? null} />;
	}
	if (name === "RecordTable") {
		return (
			<>
				<PreviewGuide locale={locale} direction={direction} />
				<RecordTablePreview key={locale} locale={locale} stream={stream ?? null} />
			</>
		);
	}
	if (name === "Bars") {
		return <BarsPreview key={locale} locale={locale} stream={stream ?? null} />;
	}
	if (name === "HoursGrid") {
		return <HoursGridPreview key={locale} locale={locale} stream={stream ?? null} />;
	}
	if (name === "ScatterPlot") {
		return <ScatterPlotPreview key={locale} locale={locale} stream={stream ?? null} />;
	}
	if (name === "LineChart") {
		return <LineChartPreview key={locale} locale={locale} stream={stream ?? null} />;
	}
	if (name === "InsightCard") {
		return <InsightCardPreview key={locale} locale={locale} stream={stream ?? null} />;
	}
	if (name === "ApprovalCard") return <ApprovalCardPreview locale={locale} stream={stream ?? null} />;
	if (name === "BulkGeneration") return <BulkGenerationPreview locale={locale} stream={stream ?? null} />;
	if (name === "OwnerMessageView") return <OwnerMessagePreview locale={locale} />;
	if (["Card", "PageHeader", "StatTile"].includes(name)) {
		const ar = locale === "ar";
		const tileLabels = ar
			? ["الإيرادات", "الطلبات", "التحويل", "متوسط الطلب", "الزيارات", "العملاء"]
			: ["Revenue", "Orders", "Conversion", "Avg. order", "Visits", "Customers"];
		return (
			<div className="gallery dashboard-component-preview">
				{name === "PageHeader" ? (
					<PageHeader
						headingLevel={2}
						title={ar ? "نظرة عامة" : "Overview"}
						subtitle={ar ? "ملخص نشاط المتجر خلال هذا الأسبوع" : "A summary of store activity this week"}
						actions={<Button pill>{ar ? "تصدير التقرير" : "Export report"}</Button>}
						meta={
							<>
								<Badge tone="info">{ar ? "بيانات تجريبية" : "Demo data"}</Badge>
								<span>{ar ? "٥٣ متجراً متصلاً الآن" : "53 stores online now"}</span>
							</>
						}
					/>
				) : name === "Card" ? (
					<div className="dashboard-component-preview__cards">
						<Card
							title={ar ? "الطلبات المفتوحة" : "Open orders"}
							subtitle={ar ? "خلال آخر ٧ أيام" : "Over the last 7 days"}
							count="3"
							legend={[{ label: ar ? "مكتمل" : "Complete" }, { label: ar ? "قيد الانتظار" : "Pending" }]}
							footer={ar ? "عرض كل الطلبات" : "View all orders"}
						>
							<div className="dashboard-component-preview__body">{ar ? "محتوى البطاقة" : "Card body"}</div>
						</Card>
						<Card flush title={ar ? "تفاصيل الطلبات" : "Order details"}>
							<div className="dashboard-component-preview__body">
								{ar ? "محتوى بعرض البطاقة" : "Edge-to-edge content"}
							</div>
						</Card>
						<Card variant="inset" title={ar ? "عنصر موافقة" : "Approval item"}>
							<p>{ar ? "تم تحديث تفاصيل الطلب" : "Order details were updated"}</p>
						</Card>
					</div>
				) : (
					<div className="ts-stat-grid">
						{tileLabels.map((label, index) => (
							<StatTile
								key={label}
								label={label}
								value={["$14,568", "1,284", "3.8%", "$68.40", "14,568", "936"][index] ?? "0"}
								delta={
									index % 3 === 1
										? { text: ar ? "−٢٫١٪ مقارنة بالأسبوع الماضي" : "−2.1% vs last week", tone: "negative" }
										: { text: ar ? "+١٢٪ مقارنة بالأسبوع الماضي" : "+12% vs last week", tone: "positive" }
								}
								series={index === 5 ? null : [3, 5, 4, 8, 6, 9, 7]}
							/>
						))}
					</div>
				)}
				<section className="component-list" aria-label={ar ? "عينة OpenUI" : "OpenUI fixture"}>
					<TensquadsRenderer stream={stream ?? null} locale={locale} />
				</section>
			</div>
		);
	}
	if (name === "Form" && stream) return <FormExample locale={locale} stream={stream} />;
	if (name === "Chat") {
		const ar = locale === "ar";
		return (
			<div className="gallery chat-preview">
				<Chat className="chat-preview__surface">
					<ChatHeader locale={locale}>{ar ? "محادثة الوكيل" : "Agent chat"}</ChatHeader>
					<ChatLog>
						<ChatUserMessage>{ar ? "ساعدني في تخطيط المشروع" : "Help me plan the project"}</ChatUserMessage>
						<ChatStep
							name={ar ? "المخطط" : "Planner"}
							glyph={<span aria-hidden="true">◇</span>}
							status={ar ? "تم التوجيه" : "Routed"}
							responseId="resp_8f31"
							reply={
								<>
									<p>{ar ? "سأقسّم العمل إلى خطوات واضحة." : "I will break the work into clear steps."}</p>
									<ul>
										<li>{ar ? "تحديد الهدف" : "Define the goal"}</li>
										<li>{ar ? "ترتيب الخطوات" : "Order the steps"}</li>
									</ul>
								</>
							}
						/>
						<ChatStep name={ar ? "البحث" : "Research"} glyph={<span aria-hidden="true">⌕</span>} running />
					</ChatLog>
					<ChatComposer
						placeholder={ar ? "اكتب رسالة" : "Write a message"}
						locale={locale}
						sendLabel={ar ? "إرسال" : "Send"}
						stopLabel={ar ? "إيقاف" : "Stop"}
						onSend={() => undefined}
						attach={
							<Button variant="ghost" iconOnly aria-label={ar ? "إرفاق ملف" : "Attach file"}>
								<svg
									aria-hidden="true"
									viewBox="0 0 24 24"
									fill="none"
									stroke="currentColor"
									strokeWidth="1.7"
									strokeLinecap="round"
									strokeLinejoin="round"
								>
									<path d="m12 5-6.5 6.5a4 4 0 0 0 5.7 5.7l7.2-7.2a2.5 2.5 0 0 0-3.5-3.5l-7.1 7.1a1 1 0 0 0 1.4 1.4l6.4-6.4" />
								</svg>
							</Button>
						}
					/>
				</Chat>
			</div>
		);
	}
	if (name === "ChatReply") {
		return (
			<div className="gallery">
				<p className="eyebrow">{locale === "ar" ? "معاينة المكوّن" : "Component preview"}</p>
				<section className="component-list" aria-label={locale === "ar" ? "معاينة الرد" : "Chat reply preview"}>
					{stream && <ChatReply reply={stream} locale={locale} />}
				</section>
				{stream && <ExampleCodeBlock code={stream.trim()} />}
			</div>
		);
	}
	if (name === "Accordion") return <AccordionPreview locale={locale} stream={stream} />;
	if (name === "AlertDialog") return <AlertDialogPreview locale={locale} stream={stream} />;
	if (name === "Breadcrumbs") return <BreadcrumbsPreview locale={locale} stream={stream} />;
	if (name === "Drawer") return <DrawerPreview locale={locale} stream={stream} />;
	if (name === "HoverCard") return <HoverCardPreview locale={locale} stream={stream} />;
	if (name === "Pagination") return <PaginationPreview locale={locale} stream={stream} />;
	if (name === "Popover") return <PopoverPreview locale={locale} stream={stream} />;
	if (name === "Tabs") return <TabsPreview locale={locale} stream={stream} />;
	if (name === "Tree") return <TreePreview locale={locale} stream={stream} />;
	if (name === "Dialog") {
		const ar = locale === "ar";
		const copy = ar
			? {
					back: "العودة إلى المعرض",
					eyebrow: "معاينة المكوّن",
					simple: "حوار بسيط",
					open: "فتح الحوار",
					close: "إغلاق",
					simpleTitle: "مراجعة الطلب",
					simpleDescription: "طلب عضو جديد الانضمام إلى نورث ستار.",
					body: "راجع ملفه الشخصي قبل إضافته إلى الفريق.",
					form: "حوار مع نموذج",
					formOpen: "تعديل المشروع",
					formTitle: "تعديل المشروع",
					formDescription: "حدّث اسم المشروع ووصفه.",
					name: "اسم المشروع",
					nameValue: "نورث ستار",
					save: "حفظ التغييرات",
					cancel: "إلغاء",
					destructive: "إجراء تدميري",
					deleteOpen: "حذف المشروع",
					deleteTitle: "حذف المشروع؟",
					deleteDescription: "سيؤدي هذا إلى إزالة المشروع نهائياً.",
					deleteBody: "لا يمكن التراجع عن هذا الإجراء.",
					delete: "حذف المشروع",
				}
			: {
					back: "Back to gallery",
					eyebrow: "Component preview",
					simple: "Simple dialog",
					open: "Open dialog",
					close: "Close",
					simpleTitle: "Review request",
					simpleDescription: "A new member asked to join Northstar.",
					body: "Review their profile before adding them to the squad.",
					form: "Dialog with form",
					formOpen: "Edit project",
					formTitle: "Edit project",
					formDescription: "Update the project name and description.",
					name: "Project name",
					nameValue: "Northstar",
					save: "Save changes",
					cancel: "Cancel",
					destructive: "Destructive action",
					deleteOpen: "Delete project",
					deleteTitle: "Delete project?",
					deleteDescription: "This will permanently remove the project.",
					deleteBody: "This action cannot be undone.",
					delete: "Delete project",
				};
		return (
			<div className="gallery dialog-preview">
				<GalleryLink className="route-example">{copy.back}</GalleryLink>
				<p className="eyebrow">{copy.eyebrow}</p>
				<section className="dialog-preview__grid" aria-label={ar ? "أمثلة الحوار" : "Dialog examples"}>
					<div className="dialog-preview__item">
						<h2>{copy.simple}</h2>
						<Dialog>
							<DialogTrigger render={<Button variant="outline" />}>{copy.open}</DialogTrigger>
							<DialogBackdrop />
							<DialogContent>
								<DialogTitle>{copy.simpleTitle}</DialogTitle>
								<DialogDescription>{copy.simpleDescription}</DialogDescription>
								<p data-slot="dialog-body">{copy.body}</p>
								<div data-slot="dialog-actions">
									<DialogClose render={<Button variant="solid" />}>{copy.close}</DialogClose>
								</div>
							</DialogContent>
						</Dialog>
						<ExampleCodeBlock
							code={`<Dialog>
  <DialogTrigger render={<Button variant="outline" />}>${copy.open}</DialogTrigger>
  <DialogBackdrop />
  <DialogContent>
    <DialogTitle>${copy.simpleTitle}</DialogTitle>
    <DialogDescription>${copy.simpleDescription}</DialogDescription>
    <p data-slot="dialog-body">${copy.body}</p>
    <div data-slot="dialog-actions">
      <DialogClose render={<Button variant="solid" />}>${copy.close}</DialogClose>
    </div>
  </DialogContent>
</Dialog>`}
						/>
					</div>
					<div className="dialog-preview__item">
						<h2>{copy.form}</h2>
						<Dialog>
							<DialogTrigger render={<Button variant="outline" />}>{copy.formOpen}</DialogTrigger>
							<DialogBackdrop />
							<DialogContent>
								<DialogTitle>{copy.formTitle}</DialogTitle>
								<DialogDescription>{copy.formDescription}</DialogDescription>
								<form data-slot="dialog-form" onSubmit={(event) => event.preventDefault()}>
									<Field name="project-name">
										<FieldLabel>{copy.name}</FieldLabel>
										<Input defaultValue={copy.nameValue} />
									</Field>
									<div data-slot="dialog-actions">
										<DialogClose value="cancel" render={<Button variant="outline" />}>
											{copy.cancel}
										</DialogClose>
										<DialogClose value="save" render={<Button variant="solid" />}>
											{copy.save}
										</DialogClose>
									</div>
								</form>
							</DialogContent>
						</Dialog>
						<ExampleCodeBlock
							code={`<Dialog>
  <DialogTrigger render={<Button variant="outline" />}>${copy.formOpen}</DialogTrigger>
  <DialogBackdrop />
  <DialogContent>
    <DialogTitle>${copy.formTitle}</DialogTitle>
    <DialogDescription>${copy.formDescription}</DialogDescription>
    <form data-slot="dialog-form" onSubmit={(event) => event.preventDefault()}>
      <Field name="project-name">
        <FieldLabel>${copy.name}</FieldLabel>
        <Input defaultValue="${copy.nameValue}" />
      </Field>
      <div data-slot="dialog-actions">
        <DialogClose value="cancel" render={<Button variant="outline" />}>
          ${copy.cancel}
        </DialogClose>
        <DialogClose value="save" render={<Button variant="solid" />}>
          ${copy.save}
        </DialogClose>
      </div>
    </form>
  </DialogContent>
</Dialog>`}
						/>
					</div>
					<div className="dialog-preview__item">
						<h2>{copy.destructive}</h2>
						<Dialog>
							<DialogTrigger render={<Button variant="danger" />}>{copy.deleteOpen}</DialogTrigger>
							<DialogBackdrop />
							<DialogContent>
								<DialogTitle>{copy.deleteTitle}</DialogTitle>
								<DialogDescription>{copy.deleteDescription}</DialogDescription>
								<p data-slot="dialog-body">{copy.deleteBody}</p>
								<div data-slot="dialog-actions">
									<DialogClose value="cancel" render={<Button variant="outline" />}>
										{copy.cancel}
									</DialogClose>
									<DialogClose value="delete" render={<Button variant="danger" />}>
										{copy.delete}
									</DialogClose>
								</div>
							</DialogContent>
						</Dialog>
						<ExampleCodeBlock
							code={`<Dialog>
  <DialogTrigger render={<Button variant="danger" />}>${copy.deleteOpen}</DialogTrigger>
  <DialogBackdrop />
  <DialogContent>
    <DialogTitle>${copy.deleteTitle}</DialogTitle>
    <DialogDescription>${copy.deleteDescription}</DialogDescription>
    <p data-slot="dialog-body">${copy.deleteBody}</p>
    <div data-slot="dialog-actions">
      <DialogClose value="cancel" render={<Button variant="outline" />}>
        ${copy.cancel}
      </DialogClose>
      <DialogClose value="delete" render={<Button variant="danger" />}>
        ${copy.delete}
      </DialogClose>
    </div>
  </DialogContent>
</Dialog>`}
						/>
					</div>
				</section>
				<section className="component-list" aria-label={ar ? "عينة OpenUI" : "OpenUI fixture"}>
					<TensquadsRenderer stream={stream ?? null} locale={locale} />
				</section>
			</div>
		);
	}
	if (name === "Squadmate") {
		const states: AgentState[] = ["idle", ...AGENT_LOOP_STATES.map(({ id }) => id)];
		return (
			<div className="gallery">
				<GalleryLink className="route-example">
					{locale === "ar" ? "العودة إلى المعرض" : "Back to gallery"}
				</GalleryLink>
				<p className="eyebrow">{locale === "ar" ? "معاينة المكوّن" : "Component preview"}</p>
				<section
					className="squadmate-gallery"
					aria-label={locale === "ar" ? "الزملاء وحالاتهم" : "Squadmates and states"}
				>
					{SQUADMATES.map((mate) => (
						<div className="squadmate-gallery__agent" key={mate.id}>
							<h2>{squadmateCharacterName(AGENT_ROLE_TO_SLUG[mate.id], locale)}</h2>
							<div className="squadmate-gallery__states">
								{states.map((state) => (
									<figure key={state}>
										<Squadmate agent={AGENT_ROLE_TO_SLUG[mate.id]} state={state} size={48} locale={locale} />
										<figcaption>{squadmateStateLabel(state, locale)}</figcaption>
									</figure>
								))}
							</div>
							<ExampleCodeBlock
								code={states
									.map(
										(state) =>
											`<Squadmate agent="${AGENT_ROLE_TO_SLUG[mate.id]}" state="${state}" size={48} locale="${locale}" />`,
									)
									.join("\n")}
							/>
						</div>
					))}
				</section>
				<section className="component-list" aria-label={locale === "ar" ? "عينة OpenUI" : "OpenUI fixture"}>
					<TensquadsRenderer stream={stream ?? null} locale={locale} />
				</section>
			</div>
		);
	}
	if (name === "Input" || name === "Field") {
		const ar = locale === "ar";
		const labels = ar
			? {
					title: "حالات الإدخال",
					empty: "فارغ",
					placeholder: "عنصر نائب",
					filled: "معبأ",
					description: "وصف",
					error: "خطأ",
					disabled: "معطّل",
					readOnly: "للقراءة فقط",
					label: "اسم المشروع",
					helper: "استخدم اسماً يعرفه فريقك.",
					invalid: "هذا الحقل مطلوب.",
				}
			: {
					title: "Input states",
					empty: "Empty",
					placeholder: "Placeholder",
					filled: "Filled",
					description: "Description",
					error: "Error",
					disabled: "Disabled",
					readOnly: "Read only",
					label: "Project name",
					helper: "Use a name your team recognizes.",
					invalid: "This field is required.",
				};
		const examples = [
			{ label: labels.empty, props: {} },
			{ label: labels.placeholder, props: { placeholder: ar ? "أدخل اسماً" : "Enter a name" } },
			{ label: labels.filled, props: { defaultValue: ar ? "بنّاء" : "Northstar" } },
			{ label: labels.disabled, props: { disabled: true, defaultValue: ar ? "غير متاح" : "Unavailable" } },
			{ label: labels.readOnly, props: { readOnly: true, defaultValue: ar ? "للقراءة" : "Read only" } },
		];
		return (
			<div className="gallery input-preview">
				<GalleryLink className="route-example">{ar ? "العودة إلى المعرض" : "Back to gallery"}</GalleryLink>
				<p className="eyebrow">{ar ? "معاينة المكوّن" : "Component preview"}</p>
				<section className="input-preview__grid" aria-label={labels.title}>
					{examples.map(({ label, props }) => (
						<div className="input-preview__item" key={label}>
							{name === "Input" && <h2>{label}</h2>}
							{name === "Input" ? (
								<Input aria-label={label} {...props} />
							) : (
								<Field name={label}>
									<FieldLabel>{label}</FieldLabel>
									<Input {...props} />
								</Field>
							)}
							<ExampleCodeBlock
								code={
									name === "Input"
										? `<Input aria-label="${label}"${props.placeholder ? ` placeholder="${props.placeholder}"` : ""}${props.defaultValue ? ` defaultValue="${props.defaultValue}"` : ""}${props.disabled ? " disabled" : ""}${props.readOnly ? " readOnly" : ""} />`
										: `<Field name="${label}">\n  <FieldLabel>${label}</FieldLabel>\n  <Input${props.placeholder ? ` placeholder="${props.placeholder}"` : ""}${props.defaultValue ? ` defaultValue="${props.defaultValue}"` : ""}${props.disabled ? " disabled" : ""}${props.readOnly ? " readOnly" : ""} />\n</Field>`
								}
							/>
						</div>
					))}
					{name === "Field" && (
						<>
							<div className="input-preview__item">
								<h2>{labels.description}</h2>
								<Field name="description">
									<FieldLabel>{labels.label}</FieldLabel>
									<Input defaultValue={ar ? "بنّاء" : "Northstar"} />
									<FieldDescription>{labels.helper}</FieldDescription>
								</Field>
								<ExampleCodeBlock
									code={`<Field name="description">
  <FieldLabel>${labels.label}</FieldLabel>
  <Input defaultValue="${ar ? "بنّاء" : "Northstar"}" />
  <FieldDescription>${labels.helper}</FieldDescription>
</Field>`}
								/>
							</div>
							<div className="input-preview__item">
								<h2>{labels.error}</h2>
								<Field name="error" invalid>
									<FieldLabel>{labels.label}</FieldLabel>
									<Input aria-invalid="true" />
									<FieldError match>{labels.invalid}</FieldError>
								</Field>
								<ExampleCodeBlock
									code={`<Field name="error" invalid>
  <FieldLabel>${labels.label}</FieldLabel>
  <Input aria-invalid="true" />
  <FieldError match>${labels.invalid}</FieldError>
</Field>`}
								/>
							</div>
						</>
					)}
				</section>
				<section className="component-list" aria-label={ar ? "عينة OpenUI" : "OpenUI fixture"}>
					<TensquadsRenderer stream={stream ?? null} locale={locale} />
				</section>
			</div>
		);
	}
	if (name === "Switch") {
		const label = locale === "ar" ? "تحديثات المنتج" : "Product updates";
		return (
			<div className="gallery component-preview">
				<GalleryLink className="route-example">
					{locale === "ar" ? "العودة إلى المعرض" : "Back to gallery"}
				</GalleryLink>
				<p className="eyebrow">{locale === "ar" ? "معاينة المكوّن" : "Component preview"}</p>
				<section
					className="component-list switch-preview"
					aria-label={locale === "ar" ? "حالات المفتاح" : "Switch states"}
				>
					<div className="switch-preview__example">
						<div className="ts-switch-field">
							<span>{label}</span>
							<Switch aria-label={label} defaultChecked>
								<SwitchThumb />
							</Switch>
						</div>
						<ExampleCodeBlock
							code={`<div className="ts-switch-field">
  <span>${label}</span>
  <Switch aria-label="${label}" defaultChecked>
    <SwitchThumb />
  </Switch>
</div>`}
						/>
					</div>
					<div className="switch-preview__example">
						<div className="ts-switch-field">
							<span>{locale === "ar" ? "الإشعارات" : "Notifications off"}</span>
							<Switch aria-label={locale === "ar" ? "الإشعارات" : "Notifications off"}>
								<SwitchThumb />
							</Switch>
						</div>
						<ExampleCodeBlock
							code={`<div className="ts-switch-field">
  <span>${locale === "ar" ? "الإشعارات" : "Notifications off"}</span>
  <Switch aria-label="${locale === "ar" ? "الإشعارات" : "Notifications off"}">
    <SwitchThumb />
  </Switch>
</div>`}
						/>
					</div>
					<div className="switch-preview__example">
						<div className="ts-switch-field">
							<span>{locale === "ar" ? "مُعطّل" : "Disabled"}</span>
							<Switch aria-label={locale === "ar" ? "مُعطّل" : "Disabled"} disabled defaultChecked>
								<SwitchThumb />
							</Switch>
						</div>
						<ExampleCodeBlock
							code={`<div className="ts-switch-field">
  <span>${locale === "ar" ? "مُعطّل" : "Disabled"}</span>
  <Switch aria-label="${locale === "ar" ? "مُعطّل" : "Disabled"}" disabled defaultChecked>
    <SwitchThumb />
  </Switch>
</div>`}
						/>
					</div>
				</section>
				<section className="component-list" aria-label={locale === "ar" ? "عينة OpenUI" : "OpenUI fixture"}>
					<TensquadsRenderer stream={stream ?? null} locale={locale} />
				</section>
			</div>
		);
	}
	if (name === "SegmentedControl") {
		const options = locale === "ar" ? ["قائمة", "شبكة", "لوحة"] : ["List", "Grid", "Board"];
		const iconOptions = locale === "ar" ? ["تحرير", "معاينة"] : ["Edit", "Preview"];
		return (
			<div className="gallery component-preview">
				<GalleryLink className="route-example">
					{locale === "ar" ? "العودة إلى المعرض" : "Back to gallery"}
				</GalleryLink>
				<p className="eyebrow">{locale === "ar" ? "معاينة المكوّن" : "Component preview"}</p>
				<section
					className="component-list segmented-preview"
					aria-label={locale === "ar" ? "أوضاع العرض" : "View modes"}
				>
					<SegmentedControl aria-label={locale === "ar" ? "طريقة العرض" : "View"} defaultValue={options[1]}>
						<SegmentedControlIndicator />
						{options.map((option) => (
							<SegmentedControlItem value={option} key={option}>
								{option}
							</SegmentedControlItem>
						))}
					</SegmentedControl>
					<ExampleCodeBlock
						code={`<SegmentedControl aria-label="${locale === "ar" ? "طريقة العرض" : "View"}" defaultValue="${options[1]}">
  <SegmentedControlIndicator />
${options.map((option) => `  <SegmentedControlItem value="${option}">${option}</SegmentedControlItem>`).join("\n")}
</SegmentedControl>`}
					/>
					<SegmentedControl aria-label={locale === "ar" ? "تخطيط" : "Layout"} defaultValue="preview">
						<SegmentedControlIndicator />
						<SegmentedControlItem value="edit" aria-label={iconOptions[0]}>
							<span aria-hidden="true">✎</span>
						</SegmentedControlItem>
						<SegmentedControlItem value="preview" aria-label={iconOptions[1]}>
							<span aria-hidden="true">◉</span>
						</SegmentedControlItem>
					</SegmentedControl>
					<ExampleCodeBlock
						code={`<SegmentedControl aria-label="${locale === "ar" ? "تخطيط" : "Layout"}" defaultValue="preview">
  <SegmentedControlIndicator />
  <SegmentedControlItem value="edit" aria-label="${iconOptions[0]}">
    <span aria-hidden="true">✎</span>
  </SegmentedControlItem>
  <SegmentedControlItem value="preview" aria-label="${iconOptions[1]}">
    <span aria-hidden="true">◉</span>
  </SegmentedControlItem>
</SegmentedControl>`}
					/>
				</section>
				<section className="component-list" aria-label={locale === "ar" ? "عينة OpenUI" : "OpenUI fixture"}>
					<TensquadsRenderer stream={stream ?? null} locale={locale} />
				</section>
			</div>
		);
	}
	if (name === "Button") {
		const variants = ["solid", "soft", "outline", "ghost", "danger"] as const;
		const sizes = ["sm", "md", "lg"] as const;
		return (
			<>
				<PreviewGuide locale={locale} direction={direction} />
				<div className="gallery button-preview">
					<GalleryLink className="route-example">
						{locale === "ar" ? "العودة إلى المعرض" : "Back to gallery"}
					</GalleryLink>
					<p className="eyebrow">{locale === "ar" ? "معاينة المكوّن" : "Component preview"}</p>
					<section
						className="button-preview__grid"
						aria-label={locale === "ar" ? "أنواع الأزرار" : "Button variants and sizes"}
					>
						{variants.map((variant) => (
							<div className="button-preview__row" key={variant}>
								<h2>{variant}</h2>
								{sizes.map((size) => (
									<Button key={size} variant={variant} size={size}>
										{locale === "ar" ? "متابعة" : "Continue"}
									</Button>
								))}
								<Button variant={variant} pill>
									{locale === "ar" ? "دائري" : "Pill"}
								</Button>
								<Button variant={variant} iconOnly aria-label={locale === "ar" ? "إضافة" : "Add"}>
									<span aria-hidden="true">+</span>
								</Button>
								<Button variant={variant} disabled>
									{locale === "ar" ? "معطّل" : "Disabled"}
								</Button>
								<ExampleCodeBlock
									code={[
										...sizes.map(
											(size) =>
												`<Button variant="${variant}" size="${size}">${locale === "ar" ? "متابعة" : "Continue"}</Button>`,
										),
										`<Button variant="${variant}" pill>${locale === "ar" ? "دائري" : "Pill"}</Button>`,
										`<Button variant="${variant}" iconOnly aria-label="${locale === "ar" ? "إضافة" : "Add"}"><span aria-hidden="true">+</span></Button>`,
										`<Button variant="${variant}" disabled>${locale === "ar" ? "معطّل" : "Disabled"}</Button>`,
									].join("\n")}
								/>
							</div>
						))}
					</section>
					<section className="component-list" aria-label={locale === "ar" ? "عينة OpenUI" : "OpenUI fixture"}>
						<TensquadsRenderer stream={stream ?? null} locale={locale} />
					</section>
				</div>
			</>
		);
	}
	if (name === "Badge") {
		const tones = ["default", "success", "warning", "danger", "info", "caution"] as const;
		const labels =
			locale === "ar"
				? {
						default: "مسودة",
						success: "مكتمل",
						warning: "قيد الانتظار",
						danger: "فشل",
						info: "معلومات",
						caution: "للمراجعة",
					}
				: {
						default: "Draft",
						success: "Complete",
						warning: "Pending",
						danger: "Failed",
						info: "Information",
						caution: "Check",
					};
		return (
			<div className="gallery badge-preview">
				<GalleryLink className="route-example">
					{locale === "ar" ? "العودة إلى المعرض" : "Back to gallery"}
				</GalleryLink>
				<p className="eyebrow">{locale === "ar" ? "معاينة المكوّن" : "Component preview"}</p>
				<section className="badge-preview__grid" aria-label={locale === "ar" ? "نغمات الشارة" : "Badge tones"}>
					{tones.map((tone) => (
						<div className="component-example" key={tone}>
							<Badge tone={tone}>{labels[tone]}</Badge>
							<ExampleCodeBlock code={`<Badge tone="${tone}">${labels[tone]}</Badge>`} />
						</div>
					))}
				</section>
				<section className="component-list" aria-label={locale === "ar" ? "عينة OpenUI" : "OpenUI fixture"}>
					<TensquadsRenderer stream={stream ?? null} locale={locale} />
				</section>
			</div>
		);
	}
	if (name === "Chip") {
		return (
			<div className="gallery chip-preview">
				<GalleryLink className="route-example">
					{locale === "ar" ? "العودة إلى المعرض" : "Back to gallery"}
				</GalleryLink>
				<p className="eyebrow">{locale === "ar" ? "معاينة المكوّن" : "Component preview"}</p>
				<section className="chip-preview__grid" aria-label={locale === "ar" ? "حالات الرقاقة" : "Chip states"}>
					<h2>{locale === "ar" ? "مع أيقونة" : "With icon"}</h2>
					<Chip name="response_schema" icon={<span aria-hidden="true">◇</span>} onClick={() => undefined} />
					<Chip name="tool_search" icon={<span aria-hidden="true">⌕</span>} onClick={() => undefined} />
					<ExampleCodeBlock
						code={
							'<Chip name="response_schema" icon={<span aria-hidden="true">◇</span>} onClick={() => undefined} />\n<Chip name="tool_search" icon={<span aria-hidden="true">⌕</span>} onClick={() => undefined} />'
						}
					/>
					<h2>{locale === "ar" ? "من دون أيقونة" : "Without icon"}</h2>
					<Chip name="output_format" icon={null} onClick={() => undefined} />
					<ExampleCodeBlock code={'<Chip name="output_format" icon={null} onClick={() => undefined} />'} />
					<h2>{locale === "ar" ? "معطّل" : "Disabled"}</h2>
					<Chip name="disabled_object" icon={<span aria-hidden="true">◇</span>} disabled />
					<ExampleCodeBlock
						code={'<Chip name="disabled_object" icon={<span aria-hidden="true">◇</span>} disabled />'}
					/>
					<h2>{locale === "ar" ? "معرّف طويل" : "Long identifier"}</h2>
					<Chip
						name="this_is_a_long_object_identifier_that_stays_visible"
						icon={<span aria-hidden="true">◇</span>}
					/>
					<ExampleCodeBlock
						code={
							'<Chip name="this_is_a_long_object_identifier_that_stays_visible" icon={<span aria-hidden="true">◇</span>} />'
						}
					/>
				</section>
				<section className="component-list" aria-label={locale === "ar" ? "عينة OpenUI" : "OpenUI fixture"}>
					<TensquadsRenderer stream={stream ?? null} locale={locale} />
				</section>
			</div>
		);
	}
	if (name === "Tooltip") {
		const ar = locale === "ar";
		const sides = [
			{ label: "top", side: "top" },
			{ label: "right", side: "end" },
			{ label: "bottom", side: "bottom" },
			{ label: "left", side: "start" },
		] as const;
		const labels = ar
			? { title: "مواضع التلميح", action: "إضافة عنصر", hint: "أنشئ عنصراً جديداً" }
			: { title: "Tooltip placements", action: "Add item", hint: "Create a new item" };
		return (
			<div className="gallery tooltip-preview">
				<GalleryLink className="route-example">{ar ? "العودة إلى المعرض" : "Back to gallery"}</GalleryLink>
				<p className="eyebrow">{ar ? "معاينة المكوّن" : "Component preview"}</p>
				<section className="tooltip-preview__grid" aria-label={labels.title}>
					{sides.map(({ label, side }) => (
						<div className="tooltip-preview__item" key={side}>
							<h2>{label}</h2>
							<Tooltip shortcut="k">
								<TooltipTrigger render={<Button iconOnly aria-label={labels.action} />}>
									<span aria-hidden="true">+</span>
								</TooltipTrigger>
								<TooltipContent side={side}>
									{labels.hint}
									<TooltipShortcut />
									<TooltipArrow />
								</TooltipContent>
							</Tooltip>
							<ExampleCodeBlock
								code={`<Tooltip shortcut="k">
  <TooltipTrigger render={<Button iconOnly aria-label="${labels.action}" />}>
    <span aria-hidden="true">+</span>
  </TooltipTrigger>
  <TooltipContent side="${side}">
    ${labels.hint}
    <TooltipShortcut />
    <TooltipArrow />
  </TooltipContent>
</Tooltip>`}
							/>
						</div>
					))}
				</section>
				<section className="component-list" aria-label={ar ? "عينة OpenUI" : "OpenUI fixture"}>
					<TensquadsRenderer stream={stream ?? null} locale={locale} />
				</section>
			</div>
		);
	}
	if (name === "Menu") {
		const labels =
			locale === "ar"
				? {
						trigger: "إجراءات المشروع",
						open: "فتح المشروع",
						duplicate: "نسخ المشروع",
						disabled: "مشاركة",
						danger: "حذف المشروع",
					}
				: {
						trigger: "Project actions",
						open: "Open project",
						duplicate: "Duplicate",
						disabled: "Share",
						danger: "Delete project",
					};
		const icon = (kind: "open" | "duplicate" | "share" | "delete") => {
			const paths = {
				open: <path d="M3 5.5h7l2 2h9v11H3z" />,
				duplicate: (
					<>
						<rect x="7" y="7" width="13" height="13" rx="2" />
						<path d="M5 17H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v1" />
					</>
				),
				share: (
					<>
						<circle cx="18" cy="5" r="2" />
						<circle cx="6" cy="12" r="2" />
						<circle cx="18" cy="19" r="2" />
						<path d="m8 11 8-5M8 13l8 5" />
					</>
				),
				delete: <path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6m4 4v6m6-6v6" />,
			};
			return (
				<svg
					aria-hidden="true"
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					strokeWidth="1.7"
					strokeLinecap="round"
					strokeLinejoin="round"
				>
					{paths[kind]}
				</svg>
			);
		};
		const menuContentsCode = `<MenuItem value="open">
  <MenuItemIcon><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M3 5.5h7l2 2h9v11H3z" /></svg></MenuItemIcon>
  ${labels.open}
</MenuItem>
<MenuItem value="duplicate">
  <MenuItemIcon><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><rect x="7" y="7" width="13" height="13" rx="2" /><path d="M5 17H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v1" /></svg></MenuItemIcon>
  ${labels.duplicate}
</MenuItem>
<MenuItem value="share" disabled>
  <MenuItemIcon mirror><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><circle cx="18" cy="5" r="2" /><circle cx="6" cy="12" r="2" /><circle cx="18" cy="19" r="2" /><path d="m8 11 8-5M8 13l8 5" /></svg></MenuItemIcon>
  ${labels.disabled}
</MenuItem>
<MenuSeparator />
<MenuItem value="delete" destructive>
  <MenuItemIcon><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6m4 4v6m6-6v6" /></svg></MenuItemIcon>
  ${labels.danger}
</MenuItem>`;
		const menuContents = (
			<>
				<MenuItem value="open">
					<MenuItemIcon>{icon("open")}</MenuItemIcon>
					{labels.open}
				</MenuItem>
				<MenuItem value="duplicate">
					<MenuItemIcon>{icon("duplicate")}</MenuItemIcon>
					{labels.duplicate}
				</MenuItem>
				<MenuItem value="share" disabled>
					<MenuItemIcon mirror>{icon("share")}</MenuItemIcon>
					{labels.disabled}
				</MenuItem>
				<MenuSeparator />
				<MenuItem value="delete" destructive>
					<MenuItemIcon>{icon("delete")}</MenuItemIcon>
					{labels.danger}
				</MenuItem>
			</>
		);
		return (
			<div className="gallery menu-preview">
				<GalleryLink className="route-example">
					{locale === "ar" ? "العودة إلى المعرض" : "Back to gallery"}
				</GalleryLink>
				<p className="eyebrow">{locale === "ar" ? "معاينة المكوّن" : "Component preview"}</p>
				<section className="menu-preview__examples" aria-label={locale === "ar" ? "حالات القائمة" : "Menu states"}>
					<div>
						<h2>{locale === "ar" ? "مغلق" : "Closed"}</h2>
						<Menu onAction={() => undefined}>
							<MenuTrigger>{labels.trigger}</MenuTrigger>
							<MenuContent side="bottom" align="start">
								{menuContents}
							</MenuContent>
						</Menu>
						<ExampleCodeBlock
							code={`<Menu onAction={() => undefined}>
  <MenuTrigger>${labels.trigger}</MenuTrigger>
  <MenuContent side="bottom" align="start">
${menuContentsCode}
  </MenuContent>
</Menu>`}
						/>
					</div>
					<div>
						<h2>{locale === "ar" ? "مفتوح" : "Open"}</h2>
						<Menu defaultOpen onAction={() => undefined}>
							<MenuTrigger variant="soft">{labels.trigger}</MenuTrigger>
							<MenuContent side="bottom" align="start">
								{menuContents}
							</MenuContent>
						</Menu>
						<ExampleCodeBlock
							code={`<Menu defaultOpen onAction={() => undefined}>
  <MenuTrigger variant="soft">${labels.trigger}</MenuTrigger>
  <MenuContent side="bottom" align="start">
${menuContentsCode}
  </MenuContent>
</Menu>`}
						/>
					</div>
					<div>
						<h2>{locale === "ar" ? "تفضيلات العرض" : "View preferences"}</h2>
						<Menu>
							<MenuTrigger variant="ghost">{locale === "ar" ? "خيارات العرض" : "View options"}</MenuTrigger>
							<MenuContent side="bottom" align="start">
								<MenuCheckboxItem value="guides" defaultChecked>
									<MenuItemIndicator keepMounted />
									{locale === "ar" ? "إظهار الأدلة" : "Show guides"}
								</MenuCheckboxItem>
								<MenuCheckboxItem value="grid" disabled>
									<MenuItemIndicator keepMounted />
									{locale === "ar" ? "إظهار الشبكة" : "Show grid"}
								</MenuCheckboxItem>
								<MenuSeparator />
								<MenuRadioGroup defaultValue="compact" aria-label={locale === "ar" ? "كثافة العرض" : "Density"}>
									<MenuRadioItem value="compact">
										<MenuItemIndicator keepMounted />
										{locale === "ar" ? "مضغوط" : "Compact"}
									</MenuRadioItem>
									<MenuRadioItem value="comfortable">
										<MenuItemIndicator keepMounted />
										{locale === "ar" ? "مريح" : "Comfortable"}
									</MenuRadioItem>
								</MenuRadioGroup>
							</MenuContent>
						</Menu>
					</div>
				</section>
				<section className="component-list" aria-label={locale === "ar" ? "عينة OpenUI" : "OpenUI fixture"}>
					<TensquadsRenderer stream={stream ?? null} locale={locale} />
				</section>
			</div>
		);
	}
	return (
		<div className="gallery">
			{!(["BarChart", "Bars", "Distribution", "LineChart"] as string[]).includes(name) && (
				<GalleryLink>Back to gallery</GalleryLink>
			)}
			<p className="eyebrow">Component preview</p>
			<section className="component-list" aria-label={locale === "ar" ? "عينة OpenUI" : "OpenUI fixture"}>
				{stream ? (
					<TensquadsRenderer stream={stream} locale={locale} />
				) : (
					<p className="empty-state">No {locale} OpenUI fixture is registered for this component.</p>
				)}
			</section>
		</div>
	);
}

function NodePreview({ locale }: { locale: "en" | "ar" }) {
	const labels =
		locale === "ar"
			? [
					"وكيل",
					"تصنيف",
					"إذا / وإلا",
					"أثناء",
					"موافقة المستخدم",
					"البداية",
					"النهاية",
					"ملاحظة",
					"البحث عن الملفات",
					"ضوابط الحماية",
					"MCP",
					"تحويل",
					"تعيين الحالة",
				]
			: [
					"Agent",
					"Classify",
					"If/else",
					"While",
					"User approval",
					"Start",
					"End",
					"Note",
					"File search",
					"Guardrails",
					"MCP",
					"Transform",
					"Set state",
				];
	const kinds = [
		"agent",
		"classify",
		"if-else",
		"while",
		"user-approval",
		"start",
		"end",
		"note",
		"file-search",
		"guardrails",
		"mcp",
		"transform",
		"set-state",
	] as const;
	return (
		<div className="node-preview">
			<div className="node-preview__grid">
				{kinds.map((kind, index) => (
					<Node
						key={kind}
						kind={kind}
						title={labels[index]!}
						meta={locale === "ar" ? "خطوة سير العمل" : "Workflow step"}
					/>
				))}
			</div>
			<div className="node-preview__branches">
				<Node
					kind="if-else"
					title={locale === "ar" ? "هل الطلب متاح؟" : "Is the order available?"}
					meta={locale === "ar" ? "شرطان" : "Two conditions"}
					branches={locale === "ar" ? ["متاح", "طلب مسبق", "وإلا"] : ["In stock", "Preorder", "Else"]}
					selected
				/>
				<Node
					kind="guardrails"
					title={locale === "ar" ? "فحص السياسات" : "Check policies"}
					meta={locale === "ar" ? "فحصان" : "Two checks"}
					branches={locale === "ar" ? ["اجتياز", "إخفاق"] : ["Pass", "Fail"]}
				/>
			</div>
		</div>
	);
}

function PalettePreview({ locale, direction }: { locale: "en" | "ar"; direction: "ltr" | "rtl" }) {
	const ar = locale === "ar";
	const [lastInserted, setLastInserted] = useState<WorkflowGraph["nodes"][number]["kind"] | null>(null);
	const [lastSource, setLastSource] = useState<string | null>(null);
	const [nodes, setNodes] = useState<Omit<WorkflowGraph["nodes"][number], "title">[]>([
		{ id: "palette-0", kind: "agent", position: { x: 270, y: 80 } },
	]);
	const titleOf = (kind: WorkflowGraph["nodes"][number]["kind"]) =>
		DEFAULT_PALETTE_SECTIONS[locale].flatMap((section) => section.items).find((item) => item.kind === kind)?.label ??
		kind;
	const canvas = useRef<CanvasHandle | null>(null);
	const graph: WorkflowGraph = { nodes: nodes.map((node) => ({ ...node, title: titleOf(node.kind) })), edges: [] };
	return (
		<div className="component-list palette-preview" data-last-source={lastSource ?? undefined} dir={direction}>
			<div className="canvas-preview__surface">
				<Canvas
					ref={canvas}
					dir={direction}
					locale={locale}
					label={ar ? "منشئ سير العمل" : "Workflow builder"}
					graph={graph}
				>
					<div className="palette-preview__overlay">
						<Palette
							canvas={canvas}
							label={ar ? "عُقد سير العمل" : "Workflow nodes"}
							sections={DEFAULT_PALETTE_SECTIONS[locale]}
							onInsert={(kind, details) => {
								setLastInserted(kind);
								setLastSource(details.source);
								setNodes((current) => [
									...current,
									{
										id: `palette-${current.length}`,
										kind,
										position: details.position ?? {
											x: 280 + current.length * 20,
											y: 250 + current.length * 20,
										},
									},
								]);
							}}
						/>
					</div>
				</Canvas>
			</div>
			<p role="status">
				{lastInserted ? (ar ? `تمت إضافة: ${titleOf(lastInserted)}` : `Added: ${titleOf(lastInserted)}`) : ""}
			</p>
		</div>
	);
}

type InspectorValues = {
	name: string;
	instructions: string;
	reasoning: boolean;
	model: string;
	schemas: string[];
	targets: string[];
};

function InspectorPreview({ locale, direction }: { locale: "en" | "ar"; direction: "ltr" | "rtl" }) {
	const [values, setValues] = useState<Record<"en" | "ar", InspectorValues>>({
		en: {
			name: "Petra",
			instructions: "Help customers with their orders.",
			reasoning: true,
			model: "balanced",
			schemas: ["response_schema"],
			targets: ["draft"],
		},
		ar: {
			name: "بترا",
			instructions: "ساعد العملاء في طلباتهم.",
			reasoning: true,
			model: "balanced",
			schemas: ["response_schema"],
			targets: ["draft"],
		},
	});
	const [status, setStatus] = useState("");
	const ar = locale === "ar";
	const current = values[locale];
	const update = (change: Partial<InspectorValues>) =>
		setValues((previous) => ({
			...previous,
			[locale]: { ...previous[locale], ...change },
		}));
	return (
		<div className="component-list inspector-preview" dir={direction}>
			<Inspector
				title={ar ? "وكيل" : "Agent"}
				description={ar ? "استدعاء النموذج وفق التعليمات" : "Call the model with your instructions"}
				locale={locale}
				fields={[
					{
						type: "text",
						id: "name",
						label: ar ? "الاسم" : "Name",
						value: current.name,
						onValueChange: (name) => update({ name }),
					},
					{
						type: "select",
						id: "model",
						label: ar ? "النموذج" : "Model",
						value: current.model,
						options: [
							{ value: "fast", label: ar ? "سريع" : "Fast" },
							{ value: "balanced", label: ar ? "متوازن" : "Balanced" },
							{ value: "thorough", label: ar ? "دقيق" : "Thorough" },
						],
						onValueChange: (model) => update({ model }),
					},
					{
						type: "longtext",
						id: "instructions",
						label: ar ? "التعليمات" : "Instructions",
						value: current.instructions,
						onValueChange: (instructions) => update({ instructions }),
						actions: [
							{
								id: "improve",
								label: ar ? "إضافة اقتراح" : "Add a suggestion",
								icon: "wand",
								onPress: () => {
									update({
										instructions: `${current.instructions} ${ar ? "قدّم خطوات واضحة." : "Give clear next steps."}`,
									});
									setStatus(ar ? "تمت إضافة اقتراح" : "Suggestion added");
								},
							},
						],
					},
					{
						type: "switch",
						id: "reasoning",
						label: ar ? "الاستدلال" : "Reasoning",
						checked: current.reasoning,
						onCheckedChange: (reasoning) => update({ reasoning }),
					},
					{
						type: "chips",
						id: "schema",
						label: ar ? "مخطط الإخراج" : "Output schema",
						items: current.schemas.map((id) => ({ id, label: id, icon: "schema" as const })),
						onAdd: () => {
							let number = current.schemas.length + 1;
							while (current.schemas.includes(`schema_${number}`)) number += 1;
							update({ schemas: [...current.schemas, `schema_${number}`] });
						},
						onRemove: (id) => update({ schemas: current.schemas.filter((item) => item !== id) }),
					},
					{
						type: "connections",
						id: "connections",
						label: ar ? "يتصل بـ" : "Connects to",
						targets: [
							{ id: "draft", title: ar ? "صياغة الرد" : "Draft reply" },
							{ id: "review", title: ar ? "مراجعة" : "Review" },
							{ id: "send", title: ar ? "إرسال الرد" : "Send reply" },
							{ id: "archive", title: ar ? "أرشفة" : "Archive" },
						],
						value: current.targets,
						onValueChange: (targets) => update({ targets }),
					},
				]}
				onDuplicate={() => setStatus(ar ? "تم تكرار الوكيل" : "Agent duplicated")}
				onDelete={() => setStatus(ar ? "تم حذف الوكيل" : "Agent deleted")}
				onMore={() => setStatus(ar ? "تم فتح المزيد" : "More options opened")}
				onEvaluate={() => setStatus(ar ? "بدأ التقييم" : "Evaluation started")}
			/>
			<p role="status">{status}</p>
		</div>
	);
}

function CanvasPreview({ locale, direction }: { locale: "en" | "ar"; direction: "ltr" | "rtl" }) {
	const ar = locale === "ar";
	const [mode, setMode] = useState<"select" | "pan">("select");
	const nodeCopy: Record<string, Pick<WorkflowGraph["nodes"][number], "title" | "meta" | "branches">> = {
		start: { title: ar ? "البداية" : "Start" },
		classify: {
			title: ar ? "تصنيف الطلب" : "Classify request",
			meta: ar ? "ثلاثة مسارات" : "Three paths",
			branches: ar ? ["استرداد", "استفسار", "أخرى"] : ["Refund", "Question", "Other"],
		},
		refund: { title: ar ? "وكيل الاسترداد" : "Refund agent", meta: ar ? "وكيل" : "Agent" },
		question: { title: ar ? "وكيل الدعم" : "Support agent", meta: ar ? "وكيل" : "Agent" },
		other: { title: ar ? "وكيل الطلبات" : "Orders agent", meta: ar ? "وكيل" : "Agent" },
		approval: {
			title: ar ? "موافقة المستخدم" : "User approval",
			meta: ar ? "قبل الاسترداد" : "Before refund",
		},
		end: { title: ar ? "النهاية" : "End" },
		note: { title: ar ? "ملاحظة" : "Note" },
	};
	const [graph, setGraph] = useState<{
		nodes: Omit<WorkflowGraph["nodes"][number], "title" | "meta" | "branches">[];
		edges: WorkflowGraph["edges"];
	}>(() => ({
		nodes: [
			{ id: "start", kind: "start", position: { x: 40, y: 110 } },
			{
				id: "classify",
				kind: "classify",
				position: { x: 260, y: 80 },
			},
			{
				id: "refund",
				kind: "agent",
				position: { x: 520, y: 20 },
			},
			{
				id: "question",
				kind: "agent",
				position: { x: 520, y: 160 },
			},
			{
				id: "other",
				kind: "agent",
				position: { x: 520, y: 300 },
			},
			{
				id: "approval",
				kind: "user-approval",
				position: { x: 780, y: 100 },
			},
			{ id: "end", kind: "end", position: { x: 1020, y: 160 } },
			{ id: "note", kind: "note", position: { x: 760, y: 330 } },
		],
		edges: [
			{ id: "start-classify", from: "start", to: "classify" },
			{ id: "classify-refund", from: "classify", fromPort: 0, to: "refund" },
			{ id: "classify-question", from: "classify", fromPort: 1, to: "question" },
			{ id: "classify-other", from: "classify", fromPort: 2, to: "other" },
			{ id: "refund-approval", from: "refund", to: "approval" },
			{ id: "question-end", from: "question", to: "end" },
			{ id: "other-end", from: "other", to: "end" },
			{ id: "approval-end", from: "approval", to: "end" },
		],
	}));
	return (
		<section className="canvas-preview" aria-label={ar ? "مثال سير العمل" : "Workflow example"}>
			<div className="canvas-preview__surface">
				<Canvas
					dir={direction}
					graph={{ ...graph, nodes: graph.nodes.map((node) => ({ ...node, ...nodeCopy[node.id]! })) }}
					locale={locale}
					label={ar ? "منشئ سير العمل" : "Workflow builder"}
					onConnect={(connection) =>
						setGraph((current) => ({
							...current,
							edges: [
								...current.edges,
								{
									id: `connection-${current.edges.length}-${connection.from}-${connection.to}-${connection.fromPort ?? 0}`,
									...connection,
								},
							],
						}))
					}
					mode={mode}
					onDelete={({ nodes, edges }) =>
						setGraph((current) => {
							const removedNodes = new Set(nodes);
							const removedEdges = new Set(edges);
							return {
								nodes: current.nodes.filter((node) => !removedNodes.has(node.id)),
								edges: current.edges.filter(
									(edge) =>
										!removedEdges.has(edge.id) && !removedNodes.has(edge.from) && !removedNodes.has(edge.to),
								),
							};
						})
					}
					onNodeMove={(id, position) =>
						setGraph((current) => ({
							...current,
							nodes: current.nodes.map((node) => (node.id === id ? { ...node, position } : node)),
						}))
					}
					defaultViewport={{ x: 0, y: 0, zoom: 0.65 }}
				>
					<div className="canvas-preview__toolbar">
						<SegmentedControl
							aria-label={ar ? "وضع اللوحة" : "Canvas mode"}
							value={mode}
							onValueChange={(value) => value && setMode(value as "select" | "pan")}
						>
							<SegmentedControlIndicator />
							<SegmentedControlItem value="select">{ar ? "تحديد" : "Select"}</SegmentedControlItem>
							<SegmentedControlItem value="pan">{ar ? "تحريك" : "Pan"}</SegmentedControlItem>
						</SegmentedControl>
					</div>
				</Canvas>
			</div>
		</section>
	);
}

function SidebarPreview({ locale }: { locale: "en" | "ar" }) {
	const ar = locale === "ar";
	const icon = (path: string) => (
		<svg
			aria-hidden="true"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth="1.7"
			strokeLinecap="round"
			strokeLinejoin="round"
		>
			<path d={path} />
		</svg>
	);
	return (
		<div className="sidebar-preview">
			<Sidebar label={ar ? "التنقل الجانبي" : "Main navigation"} mobileLabel={ar ? "فتح التنقل" : "Open navigation"}>
				<SidebarBrand
					icon={icon("M4 5h16v14H4z M8 9h8 M8 13h5")}
					title={ar ? "منصة الإدارة" : "Platform admin"}
					subtitle={ar ? "حساب شركتك" : "Your company account"}
				/>
				<SidebarSection label={ar ? "المساحة" : "Workspace"}>
					<SidebarItem icon={icon("M3 10.5 12 3l9 7.5v9H3z M9 19v-6h6v6")} active>
						{ar ? "نظرة عامة" : "Overview"}
					</SidebarItem>
					<SidebarItem icon={icon("M4 5h16v14H4z M8 9h8 M8 13h5")} count={8}>
						{ar ? "الشركات" : "Companies"}
					</SidebarItem>
					<SidebarItem icon={icon("M5 19V9l7-5 7 5v10 M9 19v-5h6v5")} render={<a href="#squads" />}>
						{ar ? "الفرق" : "Squads"}
					</SidebarItem>
				</SidebarSection>
				<SidebarSection label={ar ? "قريباً" : "Coming next"}>
					<SidebarItem icon={icon("M4 5h16v14H4z")} disabled>
						{ar ? "الفوترة" : "Billing"}
					</SidebarItem>
				</SidebarSection>
				<SidebarUser initials="MG" name="Moe Ghashim" userRole={ar ? "مدير المنصة" : "Platform admin"} />
			</Sidebar>
			<div className="sidebar-preview__content">
				<div className="sidebar-preview__squad">
					<SidebarAgent
						agent="petra"
						state="planning"
						name={ar ? "بترا" : "Petra"}
						roleLabel=""
						status="online"
						featured
						meta={ar ? "تدير ٥ فرق · متجر تجريبي" : "Runs 5 squads · Demo store"}
						locale={locale}
					/>
					<SidebarAgent
						agent="pisa"
						state="running"
						name={ar ? "بيزا" : "Pisa"}
						roleLabel={ar ? "الطلبات" : "Orders"}
						status="online"
						locale={locale}
					/>
					<SidebarAgent
						agent="kyoto"
						state="idle"
						name={ar ? "كيوتو" : "Kyoto"}
						roleLabel={ar ? "المخزون" : "Inventory"}
						status="idle"
						locale={locale}
					/>
				</div>
				<div className="sidebar-preview__placeholder">
					<h2>{ar ? "نظرة عامة" : "Overview"}</h2>
					<p>{ar ? "محتوى لوحة التحكم" : "Dashboard content"}</p>
				</div>
			</div>
		</div>
	);
}

function ApprovalCardPreview({ locale, stream }: { locale: "en" | "ar"; stream: string | null }) {
	const ar = locale === "ar";
	const [commands, setCommands] = useState<unknown[]>([]);
	const now = "2026-12-01T12:00:00.000Z";
	return (
		<div className="owner-message-preview">
			<ApprovalCard
				locale={locale}
				actionLabels={{ refund: ar ? "استرداد" : "Refund" }}
				squadmates={{ "support-bot": "petra" }}
				request={{
					approvalId: "approval_42",
					action: "refund",
					content: ar ? "استرداد قيمة الطلب ١٠٤٢" : "Refund order 1042",
					contentHash: "sha256:42",
					rule: "refund_limit",
					limit: 20_000_000,
					amount: 42_000_000,
					bot: "support-bot",
					taskId: "task_42",
				}}
				onDecision={(command, details) =>
					setCommands((sent) => [...sent, details ? { ...command, details } : command])
				}
			/>
			<ApprovalCard
				locale={locale}
				risk="medium"
				allowAlways
				alwaysAllowHint={
					ar
						? "السماح دائمًا ينشئ قاعدة دائمة للاستردادات الأقل من ٢٥٠ ر.س."
						: "Always allow creates a standing rule for refunds under $250.00."
				}
				expiresAt="2026-12-01T12:14:32.000Z"
				now={now}
				actionLabels={{ refund: ar ? "إصدار استرداد للعميل" : "Issue customer refund" }}
				ruleLabels={{ refund_limit: ar ? "حد الاسترداد" : "Refund limit" }}
				squadmates={{ "orders-bot": "pisa" }}
				request={{
					approvalId: "approval_44",
					action: "refund",
					content: ar ? "استرداد قيمة الطلب #١٠٤٤ للعميل يوسف ناصر." : "Refund order #1044 for Yousef Nasser.",
					contentHash: "sha256:44",
					rule: "refund_limit",
					limit: 250_000_000,
					amount: 240_000_000,
					bot: "orders-bot",
					taskId: "task-1044",
				}}
				onDecision={(command, details) =>
					setCommands((sent) => [...sent, details ? { ...command, details } : command])
				}
			/>
			<ApprovalCard
				locale={locale}
				risk="high"
				allowAlways
				expiresAt="2026-12-01T12:01:45.000Z"
				now={now}
				actionLabels={{ payout: ar ? "تحويل دفعة المورّد" : "Release supplier payout" }}
				ruleLabels={{ payout_limit: ar ? "حد التحويل" : "Payout limit" }}
				squadmates={{ "finance-bot": "zurich" }}
				request={{
					approvalId: "approval_48",
					action: "payout",
					content: ar
						? "تحويل فاتورة نوفمبر إلى شركة الرياض للتغليف."
						: "Transfer November invoice payout to Riyadh Packaging Co.",
					contentHash: "sha256:48",
					rule: "payout_limit",
					limit: 10_000_000_000,
					amount: 18_500_000_000,
					bot: "finance-bot",
					taskId: "task-1048",
				}}
				onDecision={(command, details) =>
					setCommands((sent) => [...sent, details ? { ...command, details } : command])
				}
			/>
			<ApprovalCard
				locale={locale}
				risk="low"
				allowAlways
				decision="approve"
				decisionScope="always"
				actionLabels={{ price_update: ar ? "نشر تحديث أسعار المتجر" : "Publish catalog price update" }}
				squadmates={{ "marketing-bot": "rio" }}
				request={{
					approvalId: "approval_51",
					action: "price_update",
					content: ar
						? "تحديث ٦ منتجات منزلية بخصم نهاية الأسبوع بنسبة ١٠٪."
						: "Update 6 seasonal homeware listings with the 10% weekend discount.",
					contentHash: "sha256:51",
					rule: null,
					limit: null,
					amount: null,
					bot: "marketing-bot",
					taskId: "task-1051",
				}}
			/>
			<ApprovalCard
				locale={locale}
				risk="medium"
				allowAlways
				expiresAt={now}
				now={now}
				actionLabels={{ refund: ar ? "إصدار استرداد للعميل" : "Issue customer refund" }}
				squadmates={{ "orders-bot": "pisa" }}
				request={{
					approvalId: "approval_52",
					action: "refund",
					content: ar ? "انتهت مهلة طلب الاسترداد للطلب #١٠٥٢." : "Refund request for order #1052 timed out.",
					contentHash: "sha256:52",
					rule: null,
					limit: null,
					amount: 42_000_000,
					bot: "orders-bot",
					taskId: "task-1052",
				}}
			/>
			<SentCommands commands={commands} locale={locale} />
			<section className="component-list" aria-label={ar ? "عينة OpenUI" : "OpenUI fixture"}>
				<TensquadsRenderer
					stream={stream}
					locale={locale}
					onAction={(event) => setCommands((sent) => [...sent, event])}
				/>
			</section>
		</div>
	);
}

function OwnerMessagePreview({ locale }: { locale: "en" | "ar" }) {
	const ar = locale === "ar";
	const [commands, setCommands] = useState<unknown[]>([]);
	const at = "2026-11-19T12:00:00.000Z";
	const messages = [
		{
			seq: 1,
			at,
			type: "reply",
			text: ar
				? "تم استلام طلبك. https://example.com/order/42"
				: "I received your request. https://example.com/order/42",
		},
		{
			seq: 2,
			at,
			type: "question",
			questionId: "question_42",
			text: ar ? "ما أولوية معالجة الطلب؟" : "Which priority should I use?",
			options: ar ? ["عادي", "عاجل"] : ["Standard", "Urgent"],
		},
		{
			seq: 3,
			at,
			type: "approval_request",
			approvalId: "approval_42",
			action: "refund",
			content: ar ? "استرداد قيمة الطلب ١٠٤٢" : "Refund order 1042",
			contentHash: "sha256:42",
			rule: "refund_limit",
			limit: 20_000_000,
			amount: 42_000_000,
			bot: "support-bot",
			taskId: "task_42",
		},
		{
			seq: 4,
			at,
			type: "result",
			taskId: "task_42",
			summary: ar ? "تم تحديث الطلب." : "The order was updated.",
			evidence: [ar ? "https://example.com/order/42" : "https://example.com/order/42"],
		},
		{
			seq: 5,
			at,
			type: "status",
			taskId: "task_42",
			bot: "inventory-bot",
			attempt: 2,
			step: ar ? "التحقق من الطلب" : "Checking the order",
			since: at,
		},
		{
			seq: 6,
			at,
			type: "action_not_confirmed",
			taskId: "task_42",
			actionId: "action_42",
			what: ar ? "لم يصل تأكيد من خدمة الطلبات." : "The order service did not confirm the action.",
		},
		{ seq: 7, at, type: "approval_decided", approvalId: "approval_42", decision: "approve" },
		{ seq: 8, at, type: "question_answered", questionId: "question_42" },
	] as const;
	return (
		<div className="owner-message-preview">
			<OwnerMessageView
				messages={messages}
				locale={locale}
				squadmates={{ "support-bot": "petra" }}
				actionLabels={{ refund: ar ? "استرداد" : "Refund" }}
				onCommand={(command) => setCommands((sent) => [...sent, command])}
			/>
			<SentCommands commands={commands} locale={locale} />
		</div>
	);
}

function SentCommands({ commands, locale }: { commands: unknown[]; locale: "en" | "ar" }) {
	return (
		<section className="sent-commands" aria-label={locale === "ar" ? "الأوامر المرسلة" : "Sent commands"}>
			<h2>{locale === "ar" ? "الأوامر المرسلة" : "Sent commands"}</h2>
			<pre>{JSON.stringify(commands, null, 2)}</pre>
		</section>
	);
}

function ExampleCodeBlock({ code }: { code: string }) {
	const search = useRouterState({ select: (state) => state.location.search as Record<string, unknown> });
	const { locale } = getPreviewState(search);
	const copy = siteCopy[locale].componentPage;
	return (
		<div className="copyable-code component-example-code" dir="ltr">
			<div className="copyable-code__header">
				<span>{copy.code}</span>
				<CopyCodeButton code={code} copyLabel={copy.copy} copiedLabel={copy.copied} failedLabel={copy.copyFailed} />
			</div>
			<pre>
				<code>{code}</code>
			</pre>
		</div>
	);
}

function ThemeTogglePreview({ locale, theme, onThemeChange }: Omit<ComponentExampleProps, "direction">) {
	return (
		<div className="component-list">
			<ThemeToggle locale={locale} value={theme} onValueChange={onThemeChange} />
		</div>
	);
}

function ToolbarPreview({ locale }: { locale: "en" | "ar" }) {
	const [mode, setMode] = useState<"pan" | "select">("pan");
	const [changed, setChanged] = useState(false);
	const copy =
		locale === "ar"
			? { label: "أدوات اللوحة", pan: "تحريك اللوحة", select: "تحديد", undo: "تراجع", redo: "إعادة" }
			: { label: "Canvas tools", pan: "Pan", select: "Select", undo: "Undo", redo: "Redo" };
	const glyph = (kind: "pan" | "select" | "undo" | "redo") => {
		if (kind === "pan")
			return (
				<svg aria-hidden="true" viewBox="0 0 24 24">
					<path d="M8 11V5a1.5 1.5 0 0 1 3 0v5-7a1.5 1.5 0 0 1 3 0v7-6a1.5 1.5 0 0 1 3 0v7-4a1.5 1.5 0 0 1 3 0v8c0 4-2 7-6 7h-2c-2 0-3-1-4-3l-3-5a1.5 1.5 0 0 1 2-2l2 2" />
				</svg>
			);
		if (kind === "select")
			return (
				<svg aria-hidden="true" viewBox="0 0 24 24">
					<path d="M5 3v17l5-5 4 6 3-2-4-6h7L5 3Z" />
				</svg>
			);
		return kind === "undo" ? (
			<svg aria-hidden="true" viewBox="0 0 24 24" data-mirror="true">
				<path d="M9 14 4 9l5-5" />
				<path d="M4 9h9a6 6 0 0 1 0 12h-2" />
			</svg>
		) : (
			<svg aria-hidden="true" viewBox="0 0 24 24" data-mirror="true">
				<path d="m15 14 5-5-5-5" />
				<path d="M20 9h-9a6 6 0 0 0 0 12h2" />
			</svg>
		);
	};
	const items: ToolbarItem[] = [
		{
			type: "toggle",
			id: "pan",
			label: copy.pan,
			icon: glyph("pan"),
			pressed: mode === "pan",
			onPressedChange: (pressed) => {
				if (pressed) {
					setMode("pan");
					setChanged(true);
				}
			},
		},
		{
			type: "toggle",
			id: "select",
			label: copy.select,
			icon: glyph("select"),
			pressed: mode === "select",
			onPressedChange: (pressed) => {
				if (pressed) {
					setMode("select");
					setChanged(true);
				}
			},
		},
		{ type: "separator", id: "history" },
		{
			type: "button",
			id: "undo",
			label: copy.undo,
			icon: glyph("undo"),
			disabled: !changed,
			onClick: () => setMode("pan"),
		},
		{ type: "button", id: "redo", label: copy.redo, icon: glyph("redo"), disabled: true, onClick: () => undefined },
	];
	return (
		<div className="toolbar-preview">
			<div className="toolbar-preview__canvas" />
			<Toolbar label={copy.label} items={items} />
		</div>
	);
}

function CommandPalettePreview({ locale }: { locale: "en" | "ar" }) {
	const [open, setOpen] = useState(false);
	const ar = locale === "ar";
	const labels = ar
		? {
				placeholder: "ابحث في الأوامر…",
				empty: "لا توجد نتائج",
				navigate: "تنقّل",
				select: "اختيار",
				close: "إغلاق",
				title: "لوحة الأوامر",
			}
		: {
				placeholder: "Search commands…",
				empty: "No matches",
				navigate: "navigate",
				select: "select",
				close: "close",
				title: "Command palette",
			};
	return (
		<div className="component-list">
			<Button onClick={() => setOpen(true)}>{ar ? "افتح البحث" : "Open search"}</Button>
			<CommandPalette
				open={open}
				onOpenChange={setOpen}
				locale={locale}
				labels={labels}
				groups={[
					{
						id: "pages",
						label: ar ? "الصفحات" : "Pages",
						items: [
							{ id: "home", label: ar ? "الرئيسية" : "Home", onSelect: () => setOpen(false) },
							{ id: "components", label: ar ? "المكوّنات" : "Components", onSelect: () => setOpen(false) },
						],
					},
					{
						id: "actions",
						label: ar ? "الإجراءات" : "Actions",
						items: [
							{
								id: "theme",
								label: ar ? "تغيير السمة" : "Change theme",
								keywords: ["dark", "light"],
								hint: ["⌘", "D"],
								onSelect: () => setOpen(false),
							},
						],
					},
					{
						id: "help",
						label: ar ? "المساعدة" : "Help",
						items: [{ id: "docs", label: ar ? "التوثيق" : "Documentation", onSelect: () => setOpen(false) }],
					},
				]}
			/>
		</div>
	);
}
