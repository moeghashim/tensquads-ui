"use client";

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
		brandMark: undefined as string | undefined,
		workspace: "Store workspace",
		owner: "Sam",
		initials: "S",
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
		brandMark: undefined as string | undefined,
		workspace: "مساحة عمل المتجر",
		owner: "سام",
		initials: "س",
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

// The Arabic sample uses the letter of "النجم", not the first letter of the full name.
function defaultBrandMark(brand: string): string {
	if (brand === appShellCopy.ar.brand) return "ن";
	return Array.from(brand.trim())[0] ?? "";
}

export type AppShellProps = {
	locale?: Locale;
	copy?: Omit<typeof appShellCopy.en, "links" | "brandMark"> & {
		brandMark?: string;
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
					<SidebarBrand
						icon={copy.brandMark ?? defaultBrandMark(copy.brand)}
						title={copy.brand}
						subtitle={copy.workspace}
					/>
					<SidebarSection label={copy.workspace}>
						{(Object.keys(icons) as Destination[])
							.filter((id) => current === id || links[id])
							.map((id) => (
								<SidebarItem
									key={id}
									icon={<Icon name={icons[id]} size={16} />}
									active={id === current}
									render={<a href={links[id] ?? "#main"} />}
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
