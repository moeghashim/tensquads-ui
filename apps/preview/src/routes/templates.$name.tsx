import { createFileRoute, Link, notFound, useRouter } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { Icon } from "@tensquads/ui/icons";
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
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { AppShell } from "../../../../templates/app-shell/AppShell";
import { ChatPage } from "../../../../templates/chat/ChatPage";
import { CompetitorReportPage } from "../../../../templates/competitor-report/CompetitorReportPage";
import { Dashboard } from "../../../../templates/dashboard/Dashboard";
import { List, type ListProps } from "../../../../templates/list/List";
import { ListDetail, type ListDetailProps, type Order } from "../../../../templates/list-detail/ListDetail";
import { LiveChat } from "../../../../templates/live-chat/LiveChat";
import { OnboardingDemo } from "../../../../templates/onboarding/OnboardingDemo";
import { OwnerHome } from "../../../../templates/owner-home/OwnerHome";
import { Products } from "../../../../templates/products/Products";
import { Settings, type SettingsProps, settingsCopy } from "../../../../templates/settings/Settings";
import { SuperAdmin } from "../../../../templates/super-admin/SuperAdmin";
import { TeamBoard } from "../../../../templates/team-board/TeamBoard";
import { agentPrompt } from "../agent-prompt";
import { TemplateAddCommand } from "../components/agent-handoff";
import { MarkdownProse } from "../components/docs/markdown-document";
import { DocsLayout } from "../components/docs-layout";
import { DocsAskAgentCard, DocsOnThisPage, DocsTocDisclosure } from "../components/docs-rail";
import { DocsSidebar, type DocsSidebarGroup } from "../components/docs-sidebar";
import { computeStageScale } from "../components/stage-scale";
import { StageHeading, TemplateStages, TemplateTools, templateStages } from "../components/template-stages";
import { useReaderSearch } from "../components/use-reader-search";
import { siteCopy } from "../copy";
import { formatSiteHref, rewriteRepoLink } from "../markdown-links";
import { markdownPath, slugifyHeading } from "../markdown-path";
import { keepQuestion, takeQuestion } from "../question";
import { type Direction, getPreviewState, type Locale } from "../state";
import {
	formatComponentCount,
	formatTemplateNumber,
	isTemplate,
	type TemplateName,
	templateCopy,
	templateGroupCopy,
	templateGroupOrder,
	templateNames,
	templatePath,
	templates,
	templatesByGroup,
} from "../template-catalog";
import {
	extractReadmeH2Headings,
	extractReadmeSection,
	isTemplateSourceFile,
	parseTemplateReadmeFiles,
	readStageGuide,
} from "../template-readme";
import "../../../../templates/app-shell/app-shell.css";
import "../../../../templates/chat/chat.css";
import "../../../../templates/competitor-report/competitor-report.css";
import "../../../../templates/dashboard/dashboard.css";
import "../../../../templates/list/list.css";
import "../../../../templates/list-detail/list-detail.css";
import "../../../../templates/live-chat/live-chat.css";
import "../../../../templates/onboarding/menu/menu-kiosk.css";
import "../../../../templates/onboarding/onboarding.css";
import "../../../../templates/owner-home/owner-home.css";
import "../../../../templates/super-admin/super-admin.css";
import "../../../../templates/products/products.css";
import "../../../../templates/settings/settings.css";
import "../../../../templates/team-board/team-board.css";
import "../styles/components-index.css";
import "../styles/templates.css";

const sources = import.meta.glob<string>(
	["../../../../templates/**/*.{ts,tsx,js,css}", "!../../../../templates/**/*.test.{ts,tsx,js}"],
	{
		query: "?raw",
		import: "default",
		eager: true,
	},
);

const readmes = import.meta.glob<string>("../../../../templates/*/README.md", {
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

// The preview keeps the theme on the page only, so it does not write the site's stored theme.
function OwnerHomePreview({
	locale,
	theme,
	dir,
}: {
	locale: Locale;
	theme: "light" | "dark";
	dir: Direction | undefined;
}) {
	const [language, setLanguage] = useState(locale);
	useEffect(() => {
		if (dir) document.documentElement.dir = dir;
	});
	const [chosen, setChosen] = useState<"light" | "dark">();
	return (
		<OwnerHome
			locale={language}
			onLocaleChange={setLanguage}
			theme={chosen ?? theme}
			onThemeChange={(next) => {
				document.documentElement.dataset.theme = next;
				setChosen(next);
			}}
		/>
	);
}

// The preview keeps the theme on the page only. Its server answers /api/chat with the sample replies.
function LiveChatPreview({ locale, theme }: { locale: Locale; theme: "light" | "dark" }) {
	const [chosen, setChosen] = useState<"light" | "dark">();
	return (
		<LiveChat
			locale={locale}
			theme={chosen ?? theme}
			onThemeChange={(next) => {
				document.documentElement.dataset.theme = next;
				setChosen(next);
			}}
		/>
	);
}

function ChatPreview({ locale }: { locale: Locale }) {
	const [session, setSession] = useState(0);
	const [question, setQuestion] = useState<string>();
	useEffect(() => {
		const frame = window.frameElement;
		const receive = () => {
			const kept = takeQuestion();
			if (kept) setQuestion(kept);
		};
		if (!frame || frame.hasAttribute("data-settled")) return receive();

		const observer = new MutationObserver(() => {
			if (!frame.hasAttribute("data-settled")) return;
			observer.disconnect();
			receive();
		});
		observer.observe(frame, { attributeFilter: ["data-settled"] });
		return () => observer.disconnect();
	}, []);
	return (
		<ChatPage
			key={session}
			locale={locale}
			question={question}
			onReplay={() => {
				setQuestion(undefined);
				setSession((value) => value + 1);
			}}
		/>
	);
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

function ExpandIcon() {
	return (
		<svg aria-hidden="true" viewBox="0 0 24 24">
			<path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
		</svg>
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

const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

function TemplateFrame({
	initialUrl,
	title,
	mode,
	settled,
	observe,
}: {
	initialUrl: string;
	title: string;
	mode: "native" | "fit" | "phone" | "expanded";
	settled: boolean;
	observe?: (frame: HTMLIFrameElement | null) => (() => void) | undefined;
}) {
	const [src] = useState(initialUrl);
	if (mode === "expanded") {
		return (
			<iframe
				ref={observe}
				title={title}
				src={src}
				data-width={mode}
				data-settled={settled || undefined}
				className="sl-expand-dialog__frame"
			/>
		);
	}
	return <ScaledStageFrame src={src} title={title} mode={mode} settled={settled} observe={observe} />;
}

function ScaledStageFrame({
	src,
	title,
	mode,
	settled,
	observe,
}: {
	src: string;
	title: string;
	mode: "native" | "fit" | "phone";
	settled: boolean;
	observe?: (frame: HTMLIFrameElement | null) => (() => void) | undefined;
}) {
	const hostRef = useRef<HTMLDivElement | null>(null);
	const [hostWidth, setHostWidth] = useState(0);

	useIsomorphicLayoutEffect(() => {
		const host = hostRef.current;
		if (!host) return;
		const measure = () => setHostWidth(host.clientWidth);
		measure();
		if (typeof ResizeObserver === "undefined") return;
		const observer = new ResizeObserver((entries) => {
			const width = entries[0]?.contentRect.width ?? host.clientWidth;
			setHostWidth(width);
		});
		observer.observe(host);
		return () => observer.disconnect();
	}, []);

	const scaleInfo = computeStageScale(hostWidth);
	const fit = mode === "fit";

	return (
		<div
			ref={hostRef}
			className={!fit ? "sl-scale-outer sl-scale-outer--unscaled" : "sl-scale-outer"}
			data-natural-width={!fit ? undefined : String(scaleInfo.frameWidth)}
			data-stage-scaled={fit && scaleInfo.scaled ? "true" : "false"}
			data-stage-scale={!fit ? "1.0000" : scaleInfo.scale.toFixed(4)}
			data-stage-ready={!fit || hostWidth > 0 ? "true" : "false"}
			style={!fit ? undefined : { blockSize: `${scaleInfo.scaledHeight}px` }}
		>
			<div
				className={!fit ? "sl-scale-inner sl-scale-inner--unscaled" : "sl-scale-inner"}
				style={
					!fit
						? undefined
						: {
								inlineSize: `${scaleInfo.frameWidth}px`,
								blockSize: `${scaleInfo.frameHeight}px`,
								transform: scaleInfo.scaled ? `scale(${scaleInfo.scale})` : undefined,
							}
				}
			>
				<iframe
					title={title}
					ref={observe}
					data-width={mode}
					data-settled={settled || undefined}
					className={fit ? "stage-frame" : `stage-frame stage-frame--${mode}`}
					src={src}
					style={
						!fit
							? undefined
							: {
									inlineSize: `${scaleInfo.frameWidth}px`,
									blockSize: `${scaleInfo.frameHeight}px`,
								}
					}
				/>
			</div>
		</div>
	);
}

function TemplateCodeCard({
	files,
	activeFile,
	onFileChange,
	copyLabel,
	copiedLabel,
	failedLabel,
}: {
	files: readonly { path: string; code?: string; href: string }[];
	activeFile: string;
	onFileChange: (file: string) => void;
	copyLabel: string;
	copiedLabel: string;
	failedLabel: string;
}) {
	const current = files.find((item) => item.path === activeFile) ?? files[0];
	const activeCode = current?.code ?? "";
	const activePath = current?.path ?? "";
	return (
		<div className="code-card">
			<div className="code-card__bar">
				<div className="code-card__files" dir="ltr">
					{files.map((item) => (
						<button
							key={item.path}
							type="button"
							className={activePath === item.path ? "code-file is-active" : "code-file"}
							aria-pressed={activePath === item.path}
							onClick={() => onFileChange(item.path)}
						>
							{item.path}
						</button>
					))}
				</div>
				{current?.code !== undefined && (
					<CopyButton
						value={activeCode}
						variant="ghost"
						size="sm"
						labels={{ copy: copyLabel, copied: copiedLabel, failed: failedLabel }}
					/>
				)}
			</div>
			{/* biome-ignore lint/a11y/noNoninteractiveTabindex: scrollable code regions must be keyboard focusable */}
			<div className="code-card__body" dir="ltr" tabIndex={0}>
				{current?.code !== undefined ? (
					<pre>
						<code>{activeCode}</code>
					</pre>
				) : (
					<a href={current?.href}>Image: {activePath}</a>
				)}
			</div>
		</div>
	);
}

function TemplatePage() {
	const { name, markdown } = Route.useLoaderData();
	const currentSearch = Route.useSearch() as Record<string, unknown>;
	const search = useReaderSearch(currentSearch);
	const router = useRouter();
	const { locale, theme } = getPreviewState(currentSearch);
	const copy = templateCopy[locale];
	const stages = templateStages(name, locale);
	const linked = stages.find((stage) => stage.id === currentSearch.stage);
	const current = linked ?? stages[0];
	const ar = locale === "ar";
	const more = ar ? "المزيد" : "More";
	const view = ar ? "العرض" : "View";
	const native = ar ? "العرض الأصلي" : "Native width";
	const groupLabels = templateGroupCopy[locale];
	const entry = templates[name];
	const localized = entry[locale];
	const path = templatePath(name);
	const file = `${path}/${entry.file}`;
	const cssFilename = `${name}.css`;
	const styleFile = `${path}/${cssFilename}`;
	const source = sources[`../../../../${file}`];
	const styles = sources[`../../../../${styleFile}`];
	const readme = readmes[`../../../../${path}/README.md`];
	if (source === undefined || styles === undefined || readme === undefined) {
		throw new Error(`Missing source for template ${name}`);
	}
	const readmeSections = extractReadmeH2Headings(readme)
		.map((heading) => ({
			heading,
			id: slugifyHeading(heading) || "section",
			body: extractReadmeSection(readme, heading),
		}))
		.filter((section) => section.body.length > 0);
	const resolveReadmeHref = (target: string) =>
		rewriteRepoLink(target, path, {
			mode: "html",
			siteHref: (sitePath, hash) => formatSiteHref(sitePath, hash, search),
		});
	const codeFiles = parseTemplateReadmeFiles(readme).map((relPath) => {
		const code = sources[`../../../../${path}/${relPath}`];
		if (isTemplateSourceFile(relPath) && code === undefined) {
			throw new Error(`Missing source file ${path}/${relPath} listed in README.md`);
		}
		return { path: relPath, code, href: `https://github.com/moeghashim/tensquads-ui/blob/main/${path}/${relPath}` };
	});

	const [stageTab, setStageTab] = useState<"preview" | "code" | "components">("preview");
	const [stageLocale, setStageLocale] = useState<Locale | null>(null);
	const [stageTheme, setStageTheme] = useState<"light" | "dark" | null>(null);
	const [stageWidthChoice, setStageWidthChoice] = useState<"native" | "fit" | "phone" | null>(null);
	const [compactViewport, setCompactViewport] = useState(false);
	const [expandedFrom, setExpandedFrom] = useState<string | null>(null);
	const expanded = expandedFrom !== null;
	const expandedAdvanced = useRef(false);
	const firstFile = current ? readStageGuide(readme, current.id).file : (codeFiles[0]?.path ?? entry.file);
	const fileScope = `${name}/${current?.id ?? ""}`;
	const [selection, setSelection] = useState({ scope: fileScope, file: firstFile });
	if (selection.scope !== fileScope) setSelection({ scope: fileScope, file: firstFile });
	const setCodeFile = (file: string) => setSelection({ scope: fileScope, file });

	const stageId = linked?.id;
	const stageLocation = current ? `${name}/${stageId ?? ""}` : undefined;
	const progress = useRef<string | undefined | null>(stageLocation);
	const [frameRevision, setFrameRevision] = useState(0);

	useIsomorphicLayoutEffect(() => {
		const media = window.matchMedia("(max-width: 63.9375rem)");
		const update = () => setCompactViewport(media.matches);
		update();
		media.addEventListener("change", update);
		return () => media.removeEventListener("change", update);
	}, []);

	const previousTemplate = useRef(name);
	useIsomorphicLayoutEffect(() => {
		if (previousTemplate.current === name) return;
		previousTemplate.current = name;
		setStageTab("preview");
		setExpandedFrom(null);
	}, [name]);

	const stageWidth = stageWidthChoice ?? (linked ? "native" : compactViewport ? "phone" : "fit");
	useIsomorphicLayoutEffect(() => {
		if (progress.current !== stageLocation) {
			setFrameRevision((previous) => previous + 1);
			setStageWidthChoice(null);
			setStageTab("preview");
			setExpandedFrom(null);
		}
		progress.current = null;
	}, [stageLocation]);

	const previewLocale = stageLocale ?? locale;
	const explicitDir = currentSearch.dir === "rtl" || currentSearch.dir === "ltr" ? currentSearch.dir : undefined;
	const previewDir = stageLocale === null ? explicitDir : undefined;
	const [systemTheme, setSystemTheme] = useState<"light" | "dark">();
	useEffect(() => {
		const media = window.matchMedia("(prefers-color-scheme: dark)");
		const update = () => setSystemTheme(media.matches ? "dark" : "light");
		update();
		media.addEventListener("change", update);
		return () => media.removeEventListener("change", update);
	}, []);
	const previewThemeValue = stageTheme ?? (theme === "system" ? (systemTheme ?? "light") : theme);

	const href = (target: TemplateName) =>
		router.buildLocation({
			to: "/templates/$name",
			params: { name: target },
			search,
		}).href;
	const links = {
		overview: href(name === "app-shell" ? "app-shell" : "dashboard"),
		accounts: href("list"),
		rules: href("settings"),
		chat: href("chat"),
	};
	// The frame is a document of its own. The chat opens in the page around it.
	const ask = (question: string) => {
		keepQuestion(question);
		window.top?.location.assign(links.chat);
	};
	const Page =
		name === "app-shell" ||
		name === "competitor-report" ||
		name === "list-detail" ||
		name === "products" ||
		name === "team-board" ||
		name === "live-chat" ||
		name === "onboarding" ||
		name === "owner-home" ||
		name === "super-admin"
			? null
			: pages[name];
	const clipboard = siteCopy[locale].getStartedPage;

	const promptText = agentPrompt({ kind: "template", name, title: localized.title }, locale);

	const sidebarGroups: DocsSidebarGroup[] = templateGroupOrder.map((groupId) => {
		const items = templatesByGroup(groupId);
		return {
			id: groupId,
			label: groupLabels[groupId],
			count: formatTemplateNumber(items.length, locale),
			defaultOpen: groupId === entry.group,
			items: items.map((item) => ({
				id: item,
				label: templates[item][locale].title,
				to: "/templates/$name",
				params: { name: item },
				search: item === name ? currentSearch : search,
				active: item === name,
			})),
		};
	});

	const frameUrl = (stage: string | undefined, isolated = false) =>
		router.buildLocation({
			to: "/templates/$name",
			params: { name },
			search: {
				locale: previewLocale,
				theme: previewThemeValue,
				...(previewDir ? { dir: previewDir } : {}),
				stage,
				isolated: isolated || undefined,
				frame: true,
			},
		}).href;

	// Keep the running frame alive when a demo advances so its answers and cart survive.
	function observeStage(iframe: HTMLIFrameElement | null) {
		if (!iframe) return;
		function syncStage(element: HTMLElement) {
			const stage = element.dataset.onboardingStage ?? element.dataset.boardStage;
			if (!stage || stage === current?.id || !stages.some((item) => item.id === stage)) return;
			progress.current = `${name}/${stage}`;
			if (expanded) expandedAdvanced.current = true;
			setStageWidthChoice(stageWidth);
			void router.navigate({
				to: "/templates/$name",
				params: { name },
				search: { ...currentSearch, stage } as never,
				resetScroll: false,
			});
		}
		const observer = current
			? new MutationObserver(([change]) => {
					if (!change) return;
					const root = change.target as HTMLElement;
					iframe?.toggleAttribute("data-artifact-expanded", root.dataset.expanded === "true");
					syncStage(root);
				})
			: undefined;
		function closeOnEscape(event: KeyboardEvent) {
			if (expanded && event.key === "Escape" && !event.defaultPrevented) {
				event.preventDefault();
				changeExpanded(false);
			}
		}
		function observe(event?: Event) {
			iframe?.contentWindow?.addEventListener("keydown", closeOnEscape);
			if (!observer) return;
			iframe?.contentDocument?.documentElement?.toggleAttribute(
				"data-isolated-stage",
				!expanded && stageWidth === "native",
			);
			const root = iframe?.contentDocument?.querySelector<HTMLElement>(
				"[data-onboarding-stage], [data-board-stage]",
			);
			if (!root) return;
			observer.observe(root, { attributeFilter: ["data-onboarding-stage", "data-board-stage", "data-expanded"] });
			// A hydrated frame can accept input before its images finish loading.
			if (event) syncStage(root);
		}
		observe();
		iframe.addEventListener("template-ready", observe);
		iframe.addEventListener("load", observe);
		return () => {
			iframe.removeEventListener("template-ready", observe);
			iframe.removeEventListener("load", observe);
			iframe.contentWindow?.removeEventListener("keydown", closeOnEscape);
			observer?.disconnect();
		};
	}
	function changeExpanded(open: boolean) {
		if (open) {
			expandedAdvanced.current = false;
			setExpandedFrom(fileScope);
		} else {
			if (expanded && expandedFrom !== fileScope) setFrameRevision((previous) => previous + 1);
			setExpandedFrom(null);
		}
	}

	const tocItems = [
		{ id: "overview", label: copy.toc.overview, active: true },
		{ id: "when-to-use", label: copy.toc.whenToUse },
		{ id: "code", label: copy.toc.code },
		...readmeSections.map(({ id, heading }) => ({ id, label: heading })),
	];

	useIsomorphicLayoutEffect(() => {
		if (currentSearch.frame === true) window.frameElement?.dispatchEvent(new Event("template-ready"));
	}, [currentSearch.frame]);

	if (currentSearch.frame === true) {
		if (name === "list-detail") {
			return <ListDetailPreview locale={locale} links={{ ...links, orders: href(name) }} />;
		}
		if (name === "competitor-report") {
			return <CompetitorReportPage locale={locale} />;
		}
		if (name === "owner-home") {
			return <OwnerHomePreview key={locale} locale={locale} theme={previewThemeValue} dir={explicitDir} />;
		}
		if (name === "live-chat") {
			return <LiveChatPreview key={locale} locale={locale} theme={previewThemeValue} />;
		}
		if (name === "super-admin") {
			return <SuperAdmin key={locale} locale={locale} />;
		}
		if (name === "products") {
			return <Products locale={locale} links={{ ...links, products: href(name) }} onAsk={ask} />;
		}
		if (name === "team-board") {
			return (
				<TeamBoard
					locale={locale}
					links={{ ...links, board: href(name) }}
					initialMobileTab={linked?.id === "live-work" ? "work" : "thread"}
				/>
			);
		}
		if (name === "onboarding") {
			return (
				<OnboardingDemo
					locale={locale}
					initialStage={linked?.meta?.id}
					initialResearchPhase={linked?.id === "market" ? "result" : undefined}
				/>
			);
		}
		return (
			<AppShell current={destinations[name]} locale={locale} links={links} onAsk={ask}>
				{Page && <Page key={`${name}-${locale}`} locale={locale} />}
			</AppShell>
		);
	}

	const controls = (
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
					if (value === "fit" || value === "phone" || value === "native") setStageWidthChoice(value);
				}}
			>
				<SegmentedControlIndicator />
				{current && <SegmentedControlItem value="native">{native}</SegmentedControlItem>}
				<SegmentedControlItem value="fit">
					<DesktopIcon />
					<span>{copy.widthFit}</span>
				</SegmentedControlItem>
				<SegmentedControlItem value="phone">
					<PhoneIcon />
					<span>{copy.widthPhone}</span>
				</SegmentedControlItem>
			</SegmentedControl>
			<Dialog open={expanded} onOpenChange={changeExpanded}>
				<DialogTrigger
					render={<Button variant="outline" size="sm" className="sl-expand-btn" aria-label={copy.expand} />}
				>
					<ExpandIcon />
					<span className="sl-expand-btn__label">{copy.expand}</span>
				</DialogTrigger>
				<DialogBackdrop />
				<DialogContent
					className="sl-expand-dialog"
					data-template={name}
					finalFocus={
						expandedAdvanced.current ? () => document.querySelector<HTMLElement>(".tpl-stage-info h2") : undefined
					}
				>
					<div className="sl-expand-dialog__head">
						<DialogTitle>{localized.title}</DialogTitle>
						{current && expanded && (
							<StageHeading current={current} locale={locale} active focusOnMount={false} />
						)}
						<DialogClose render={<Button variant="soft" size="sm" />}>{copy.close}</DialogClose>
					</div>
					{expanded && (
						<TemplateFrame
							key={frameUrl(undefined)}
							settled={systemTheme !== undefined}
							initialUrl={frameUrl(stageId)}
							title={`${localized.title} — ${copy.expand}`}
							mode="expanded"
							observe={observeStage}
						/>
					)}
				</DialogContent>
			</Dialog>
		</div>
	);
	const actions = (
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
				render={<a href={`https://github.com/moeghashim/tensquads-ui/tree/main/${path}`} />}
			>
				{copy.github}
			</Button>
		</div>
	);
	return (
		<DocsLayout
			className="template-preview"
			sidebarLabel={copy.catalogLabel}
			railLabel={copy.onPage}
			mainLabel={localized.title}
			sidebar={
				<DocsSidebar
					allLink={{
						label: copy.allTemplates,
						count: formatTemplateNumber(templateNames.length, locale),
						to: "/templates",
						search,
					}}
					groups={sidebarGroups}
					navLabel={copy.groupsLabel}
				/>
			}
			rail={
				<>
					<DocsOnThisPage title={copy.onPage} items={tocItems} />
					<DocsAskAgentCard
						title={copy.askTitle}
						lead={copy.askLead(localized.title)}
						prompt={promptText}
						labels={{ copy: copy.copyPrompt, copied: clipboard.copied, failed: copy.copyFailed }}
					/>
				</>
			}
		>
			<div className="sl-doc-top sl-prose">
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
					{!current && actions}
					<div className="doc-actions rail-prompt">
						<CopyButton
							value={promptText}
							variant="soft"
							size="sm"
							pill
							labels={{ copy: copy.copyPrompt, copied: clipboard.copied, failed: copy.copyFailed }}
						/>
					</div>
				</section>

				<DocsTocDisclosure title={copy.onPage} items={tocItems} />
			</div>

			<div className="stage-box" data-staged={current ? "" : undefined}>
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
						<SegmentedControlItem value="components">
							{current ? (ar ? "الأجزاء" : "Parts") : copy.tabs.components}
						</SegmentedControlItem>
					</SegmentedControl>

					{stageTab === "preview" &&
						(current ? (
							<TemplateTools
								label={
									<>
										<Icon name="layout" size={16} />
										{view}
									</>
								}
								title={view}
							>
								{controls}
							</TemplateTools>
						) : (
							controls
						))}
					{current && (
						<TemplateTools title={more} label={<Icon name="more" size={16} />}>
							{actions}
						</TemplateTools>
					)}
				</section>

				{current && (
					<div hidden={stageTab !== "preview"}>
						<TemplateStages
							name={name}
							locale={locale}
							search={currentSearch}
							stages={stages}
							current={current}
							linked={!!linked}
							activeFile={selection.file}
							active={!expanded && stageTab === "preview"}
							readme={readme}
						/>
					</div>
				)}
				{stageTab === "preview" && (
					<div className="stage-canvas--template">
						<TemplateFrame
							key={`${frameUrl(undefined)}:${frameRevision}`}
							settled={systemTheme !== undefined}
							initialUrl={frameUrl(stageId, stageWidth === "native")}
							title={`${localized.title} — ${copy.tabs.preview}`}
							mode={stageWidth}
							observe={expanded ? undefined : observeStage}
						/>
					</div>
				)}

				{stageTab === "code" && (
					<div className="stage-panel--inset">
						<TemplateCodeCard
							files={codeFiles}
							activeFile={selection.file}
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
				<div className="sl-prose">
					<h2 id="when-to-use-heading">{copy.whenTitle}</h2>
					<p className="doc-sec__lead">{copy.whenLead(localized.title)}</p>
				</div>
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

			<section className="doc-sec" id="code" aria-labelledby="code-heading">
				<div className="sl-prose">
					<h2 id="code-heading">{copy.codeTitle}</h2>
				</div>
				<TemplateAddCommand name={name} locale={locale} />
				<TemplateCodeCard
					files={codeFiles}
					activeFile={selection.file}
					onFileChange={setCodeFile}
					copyLabel={copy.copyCode}
					copiedLabel={clipboard.copied}
					failedLabel={copy.copyFailed}
				/>
			</section>

			{copy.readmeLanguageNote && <p className="doc-sec__lead sl-prose">{copy.readmeLanguageNote}</p>}

			<div lang="en" dir="ltr" className="template-readme">
				{readmeSections.map((section) => (
					<section
						key={section.heading}
						className="doc-sec"
						id={section.id}
						aria-labelledby={`${section.id}-heading`}
					>
						<div className="sl-prose">
							<h2 id={`${section.id}-heading`}>{section.heading}</h2>
							<div className="doc-sec__lead">
								<MarkdownProse markdown={section.body} showCode headingIds resolveHref={resolveReadmeHref} />
							</div>
						</div>
						{name === "app-shell" && section.heading === "Layout" && (
							<div
								id="detail-pages"
								className="template-preview__detail"
								lang={locale}
								dir={locale === "ar" ? "rtl" : "ltr"}
							>
								<h3>{copy.detail}</h3>
								<p>{copy.detailBody}</p>
							</div>
						)}
					</section>
				))}
			</div>
		</DocsLayout>
	);
}
