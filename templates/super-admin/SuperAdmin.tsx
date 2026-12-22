"use client";

import { Icon } from "@tensquads/ui/icons";
import { Button, Sidebar, SidebarBrand, SidebarItem, SidebarUser } from "@tensquads/ui/react";
import type { Locale } from "@tensquads/ui/schemas";
import { type ReactNode, useEffect, useState } from "react";
import { sampleAdmin, sampleNow, sampleStores } from "./data";
import { needingStores } from "./derive";
import { initials, text } from "./format";
import { makeUi, type Ui } from "./parts";
import { firstChoice, type ListChoice, StoresScreen } from "./StoresScreen";
import type { AdminUser, CardId, LoadStatus, StoreRecord } from "./types";

export type SuperAdminProps = {
	stores?: readonly StoreRecord[];
	admin?: AdminUser;
	/** ISO time that the screens read as now. */
	now?: string;
	/** The currency of totals over all stores. */
	currency?: string;
	locale?: Locale;
	onLocaleChange?: (locale: Locale) => void;
	/** Use 2 when the page around the template has the first heading. */
	headingLevel?: 1 | 2;
	/** The mark beside the product name. */
	brandMark?: ReactNode;
	/** Why the data of one card is not there. The other cards work. */
	cards?: Partial<Record<CardId, LoadStatus>>;
	/** Why the whole page has no data. */
	status?: LoadStatus;
	onRetry?: () => void;
};

/** The admin of a platform: every store, what it costs, what is broken and what its owner sees. */
export function SuperAdmin({ locale = "en", onLocaleChange, ...props }: SuperAdminProps) {
	const [choice, setChoice] = useState({ from: locale, shown: locale });
	if (choice.from !== locale) setChoice({ from: locale, shown: locale });
	const { shown } = choice;
	useEffect(() => {
		const root = document.documentElement;
		root.lang = shown;
		root.dir = shown === "ar" ? "rtl" : "ltr";
	}, [shown]);
	const changeLocale = () => {
		const next = shown === "en" ? "ar" : "en";
		setChoice({ from: locale, shown: next });
		onLocaleChange?.(next);
	};
	return <Admin {...props} locale={shown} changeLocale={changeLocale} />;
}

type AdminProps = Omit<SuperAdminProps, "locale" | "onLocaleChange"> & { locale: Locale; changeLocale: () => void };

function Admin({
	stores = sampleStores,
	admin = sampleAdmin,
	now = sampleNow,
	currency = "USD",
	locale,
	changeLocale,
	headingLevel = 1,
	brandMark,
	cards: ownCards = {},
	status,
	onRetry,
}: AdminProps) {
	const ui = makeUi(locale, { currency, headingLevel, onRetry });
	const [list, setList] = useState<ListChoice>(firstChoice);
	const [message, setMessage] = useState("");
	const cards: Partial<Record<CardId, LoadStatus>> = status
		? { totals: status, needs: status, cost: status, stores: status }
		: ownCards;

	return (
		<div className="super-admin">
			<aside className="super-admin__sidebar" aria-label={ui.copy.adminNav}>
				<AdminSidebar
					ui={ui}
					admin={admin}
					brandMark={brandMark}
					needCount={needingStores(stores).length}
					changeLocale={changeLocale}
				/>
			</aside>
			<main id="main" className="super-admin__main">
				<StoresScreen
					ui={ui}
					stores={stores}
					now={now}
					sample={stores === sampleStores}
					cards={cards}
					choice={list}
					onChoiceChange={setList}
					onOpenStore={() => {}}
					onViewAsOwner={() => {}}
					announce={setMessage}
				/>
			</main>
			<p className="ts-visually-hidden" role="status">
				{message}
			</p>
		</div>
	);
}

// The phone bar shows the label of the navigation when the brand is not a direct child of the Sidebar.
function Brand({ ui, mark }: { ui: Ui; mark: ReactNode }) {
	return <SidebarBrand icon={mark ?? ui.copy.brand.charAt(0)} title={ui.copy.brand} subtitle={ui.copy.platform} />;
}

function AdminSidebar({
	ui,
	admin,
	brandMark,
	needCount,
	changeLocale,
}: {
	ui: Ui;
	admin: AdminUser;
	brandMark: ReactNode;
	needCount: number;
	changeLocale: () => void;
}) {
	const { copy, f, locale } = ui;
	const name = text(admin.name, locale);
	return (
		<Sidebar label={copy.adminNav} mobileLabel={copy.openNav}>
			<Brand ui={ui} mark={brandMark} />
			<div className="super-admin__nav">
				<SidebarItem
					icon={<Icon name="layout" size={16} />}
					active
					count={needCount ? f.number(needCount) : undefined}
					aria-label={needCount ? `${copy.nav.stores}, ${f.number(needCount)} ${copy.needYou}` : undefined}
				>
					{copy.nav.stores}
				</SidebarItem>
				<SidebarItem icon={<Icon name="clock" size={16} />}>{copy.nav.log}</SidebarItem>
			</div>
			<div className="super-admin__language">
				<Button variant="ghost" size="sm" pill lang={locale === "en" ? "ar" : "en"} onClick={changeLocale}>
					{copy.language}
				</Button>
			</div>
			<SidebarUser initials={initials(name, locale)} name={name} userRole={text(admin.role, locale)} />
		</Sidebar>
	);
}
