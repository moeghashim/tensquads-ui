import { builderCopy } from "../../../../templates/workflow-builder/copy";
import { siteCopy } from "../copy";
import { creditsTitles } from "../credits";
import type { Locale } from "../state";
import { templateCopy } from "../template-catalog";
import { llmsUrl } from "./design-reference";

export const SITE_THEME_STORAGE_KEY = "tensquads.theme";

export type SiteNavLinkItem = {
	to: "/foundations" | "/components" | "/templates" | "/nodes" | "/chat" | "/get-started";
	label: string;
	builderCurrent?: boolean;
};

export function getSiteNavLinks(locale: Locale): readonly SiteNavLinkItem[] {
	const copy = siteCopy[locale];
	return [
		{ to: "/foundations", label: copy.designSystem.foundations },
		{ to: "/components", label: copy.nav.components },
		{ to: "/templates", label: templateCopy[locale].title },
		{ to: "/nodes", label: copy.nav.nodes, builderCurrent: true },
		{ to: "/chat", label: copy.nav.chatNav },
		{ to: "/get-started", label: copy.nav.getStarted },
	];
}

export type SiteSearchPageItem = {
	id: string;
	label: string;
	path: string;
};

export function getSiteSearchPages(locale: Locale): readonly SiteSearchPageItem[] {
	const copy = siteCopy[locale];
	return [
		{ id: "home", label: locale === "ar" ? "الرئيسية" : "Home", path: "/" },
		{ id: "get-started", label: locale === "ar" ? "البدء" : "Get started", path: "/get-started" },
		{ id: "foundations", label: copy.designSystem.foundations, path: "/foundations" },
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
	];
}

export function getSiteSearchGroupLabels(locale: Locale) {
	const copy = siteCopy[locale];
	return {
		pages: locale === "ar" ? "الصفحات" : "Pages",
		foundations: copy.designSystem.foundations,
		reference: copy.designSystem.reference,
		components: locale === "ar" ? "المكوّنات" : "Components",
		settings: locale === "ar" ? "الإعدادات" : "Settings",
	};
}

export function getSiteSearchLabels(locale: Locale) {
	return locale === "ar"
		? {
				title: "البحث",
				placeholder: "ابحث في الصفحات والمكوّنات…",
				empty: "لا توجد نتائج",
				navigate: "تنقّل",
				select: "اختيار",
				close: "إغلاق",
			}
		: {
				title: "Search",
				placeholder: "Search pages and components…",
				empty: "No matches",
				navigate: "navigate",
				select: "select",
				close: "close",
			};
}

export function getSiteFooterCopy(locale: Locale) {
	const copy = siteCopy[locale];
	return {
		brandText: copy.designSystem.brand,
		navLabel: copy.designSystem.resources,
		links: [
			{ kind: "external" as const, href: "https://github.com/moeghashim/tensquads-ui", label: copy.footerGithub },
			{ kind: "route" as const, to: "/get-started" as const, label: copy.nav.getStarted },
			{ kind: "external" as const, href: llmsUrl, label: "llms.txt" },
			{ kind: "hash" as const, to: "/" as const, hash: "credits" as const, label: creditsTitles[locale] },
			{
				kind: "markdown" as const,
				label: locale === "ar" ? "عرض بصيغة Markdown" : "View as Markdown",
			},
		],
	};
}

export type SiblingAreaLinkItem = {
	id: string;
	label: string;
	to: string;
	activeId?: "get-started" | "workflows";
};

export function getSiblingAreaLinks(locale: Locale): readonly SiblingAreaLinkItem[] {
	const copy = siteCopy[locale];
	return [
		{ id: "get-started", label: copy.nav.getStarted, to: "/get-started", activeId: "get-started" },
		{ id: "foundations", label: copy.designSystem.foundations, to: "/foundations" },
		{ id: "components", label: copy.nav.components, to: "/components" },
		{ id: "templates", label: templateCopy[locale].title, to: "/templates" },
		{ id: "workflows", label: builderCopy[locale].workflows, to: "/workflows", activeId: "workflows" },
		{ id: "reference", label: copy.designSystem.reference, to: "/reference/screens" },
	];
}
