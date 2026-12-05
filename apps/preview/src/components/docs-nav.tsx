import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { siteCopy } from "../copy";
import { mascotMotionCopy, mascotMotionPath } from "../mascot-motion-copy";
import {
	designGuidePath,
	type FoundationName,
	foundationNames,
	pageDesigns,
	productScreens,
	productScreenTitle,
} from "../reference";
import type { Locale, PreviewSearch } from "../state";
import { templateCopy } from "../template-catalog";
import { DocsAskAgentCard, DocsOnThisPage, DocsTocDisclosure, type DocsTocItem } from "./docs-rail";
import { DocsSidebar, type DocsSidebarGroup, type DocsSidebarItem } from "./docs-sidebar";
import { builderCopy } from "./nodes/copy";
import "../styles/docs-pages.css";

export type FoundationActiveId = "index" | "guide" | "principles" | FoundationName | "mascot-motion";

export type ReferenceActive =
	| { kind: "screens" }
	| { kind: "screen"; id: string }
	| { kind: "pages" }
	| { kind: "page"; id: string }
	| { kind: "mascot-states" };

export type SiblingAreaId = "get-started" | "workflows";

export type BreadcrumbItem = {
	label: string;
	to?: string;
	search?: PreviewSearch;
};

function formatCount(count: number, locale: Locale): string {
	return new Intl.NumberFormat(locale === "ar" ? "ar-EG-u-nu-arab" : "en-US").format(count);
}

export function foundationsSidebarLabel(locale: Locale): string {
	return locale === "ar" ? "تنقل الأسس" : "Foundations navigation";
}

export function referenceSidebarLabel(locale: Locale): string {
	return locale === "ar" ? "تنقل المرجع" : "Reference navigation";
}

export function siblingAreasSidebarLabel(locale: Locale): string {
	return locale === "ar" ? "أقسام التوثيق" : "Documentation areas";
}

export function docsRailLabel(locale: Locale): string {
	return locale === "ar" ? "في هذه الصفحة" : "On this page";
}

export function FoundationsSidebar({
	locale,
	search,
	active,
}: {
	locale: Locale;
	search: PreviewSearch;
	active: FoundationActiveId;
}) {
	const design = siteCopy[locale].designSystem;
	const items: DocsSidebarItem[] = [
		{
			id: "guide",
			label: design.foundationsIndex.guide.title,
			to: designGuidePath,
			search,
			active: active === "guide",
		},
		{
			id: "principles",
			label: design.principles,
			to: "/foundations/principles",
			search,
			active: active === "principles",
		},
		...foundationNames.map((name) => ({
			id: name,
			label: design.foundationsIndex[name].title,
			to: "/foundations/$name",
			params: { name },
			search,
			active: active === name,
		})),
		{
			id: "mascot-motion",
			label: mascotMotionCopy[locale].title,
			to: mascotMotionPath,
			search,
			active: active === "mascot-motion",
		},
	];

	return (
		<DocsSidebar
			allLink={{
				label: design.foundations,
				count: formatCount(items.length, locale),
				to: "/foundations",
				search,
				active: active === "index",
			}}
			flatItems={items}
			navLabel={locale === "ar" ? "صفحات الأسس" : "Foundation pages"}
		/>
	);
}

export function ReferenceSidebar({
	locale,
	search,
	active,
}: {
	locale: Locale;
	search: PreviewSearch;
	active: ReferenceActive;
}) {
	const copy = siteCopy[locale];
	const groups: DocsSidebarGroup[] = [
		{
			id: "screens",
			label: copy.designSystem.screens,
			count: formatCount(productScreens.length, locale),
			to: "/reference/screens",
			search,
			active: active.kind === "screens",
			defaultOpen: active.kind === "screens" || active.kind === "screen",
			items: productScreens.map((screen) => ({
				id: screen.id,
				label: productScreenTitle(screen, locale),
				to: "/reference/screens/$id",
				params: { id: screen.id },
				search,
				active: active.kind === "screen" && active.id === screen.id,
			})),
		},
		{
			id: "pages",
			label: copy.designSystem.pages,
			count: formatCount(pageDesigns.length, locale),
			to: "/reference/pages",
			search,
			active: active.kind === "pages",
			defaultOpen: active.kind === "pages" || active.kind === "page",
			items: pageDesigns.map(({ id }) => ({
				id,
				label: copy.reference.pageTitles[id],
				to: "/reference/pages/$id",
				params: { id },
				search,
				active: active.kind === "page" && active.id === id,
			})),
		},
	];

	const flatItems: DocsSidebarItem[] = [
		{
			id: "mascot-states",
			label: copy.designSystem.states,
			to: "/reference/mascot-states",
			search,
			active: active.kind === "mascot-states",
		},
	];

	return <DocsSidebar groups={groups} flatItems={flatItems} navLabel={copy.designSystem.reference} />;
}

export function SiblingAreasSidebar({
	locale,
	search,
	active,
}: {
	locale: Locale;
	search: PreviewSearch;
	active: SiblingAreaId;
}) {
	const copy = siteCopy[locale];
	const items: DocsSidebarItem[] = [
		{
			id: "get-started",
			label: copy.nav.getStarted,
			to: "/get-started",
			search,
			active: active === "get-started",
		},
		{
			id: "foundations",
			label: copy.designSystem.foundations,
			to: "/foundations",
			search,
		},
		{
			id: "components",
			label: copy.nav.components,
			to: "/components",
			search,
		},
		{
			id: "templates",
			label: templateCopy[locale].title,
			to: "/templates",
			search,
		},
		{
			id: "workflows",
			label: builderCopy[locale].workflows,
			to: "/workflows",
			search,
			active: active === "workflows",
		},
		{
			id: "reference",
			label: copy.designSystem.reference,
			to: "/reference/screens",
			search,
		},
	];

	return <DocsSidebar flatItems={items} navLabel={siblingAreasSidebarLabel(locale)} />;
}

export function DocsArticleRail({
	locale,
	toc,
	askLead,
	prompt,
}: {
	locale: Locale;
	toc: readonly DocsTocItem[];
	askLead: string;
	prompt: string;
}) {
	const title = docsRailLabel(locale);
	const askTitle = locale === "ar" ? "اطلب من وكيلك" : "Ask your agent";
	const labels =
		locale === "ar"
			? { copy: "نسخ الأمر", copied: "تم النسخ", failed: "تعذّر النسخ" }
			: { copy: "Copy prompt", copied: "Copied", failed: "Copy failed" };

	return (
		<>
			<DocsOnThisPage title={title} items={toc} />
			<DocsAskAgentCard title={askTitle} lead={askLead} prompt={prompt} labels={labels} />
		</>
	);
}

function ChevronEndIcon() {
	return (
		<span className="docs-crumb__sep sl-flip-rtl" aria-hidden="true">
			<svg aria-hidden="true" viewBox="0 0 24 24">
				<path d="m9 6 6 6-6 6" />
			</svg>
		</span>
	);
}

export function DocsPageHeader({
	locale,
	eyebrow,
	breadcrumb,
	title,
	lead,
	resourceHref,
	actions,
	toc,
}: {
	locale: Locale;
	eyebrow?: string;
	breadcrumb?: readonly BreadcrumbItem[];
	title: string;
	lead?: string;
	resourceHref?: string;
	actions?: ReactNode;
	toc?: readonly DocsTocItem[];
}) {
	return (
		<div className="sl-doc-top docs-page-head">
			{breadcrumb && breadcrumb.length > 0 && (
				<nav className="docs-crumb" aria-label={locale === "ar" ? "مسار التنقل" : "Breadcrumb"}>
					{breadcrumb.map((item, index) => {
						const isLast = index === breadcrumb.length - 1;
						return (
							<span className="docs-crumb__item" key={item.to ?? item.label}>
								{index > 0 && <ChevronEndIcon />}
								{item.to && !isLast ? (
									<Link to={item.to as never} search={item.search as never}>
										{item.label}
									</Link>
								) : (
									<span aria-current={isLast ? "page" : undefined}>{item.label}</span>
								)}
							</span>
						);
					})}
				</nav>
			)}
			<header className="docs-page-head__row">
				<div className="docs-page-head__copy sl-prose">
					{eyebrow && <p className="eyebrow">{eyebrow}</p>}
					<h1>{title}</h1>
					{lead && <p className="docs-page-head__lead">{lead}</p>}
				</div>
				{(resourceHref || actions) && (
					<div className="docs-page-head__actions">
						{actions}
						{resourceHref && (
							<a className="reference-resource" href={resourceHref}>
								llms.txt
							</a>
						)}
					</div>
				)}
			</header>
			{toc && toc.length > 0 && <DocsTocDisclosure title={docsRailLabel(locale)} items={toc} />}
		</div>
	);
}
