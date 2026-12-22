"use client";

import { Icon } from "@tensquads/ui/icons";
import { AlertBanner, Button, Sidebar, SidebarBrand, SidebarItem, SidebarUser } from "@tensquads/ui/react";
import type { Locale } from "@tensquads/ui/schemas";
import { type ReactNode, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { AccessLog } from "./AccessLog";
import { sampleAdmin, sampleNow, sampleStores, sampleVisits } from "./data";
import { countedServers, needingStores } from "./derive";
import { fill, initials, text } from "./format";
import { OwnerView } from "./OwnerView";
import { OwnerWorkspace } from "./OwnerWorkspace";
import { makeUi, type Ui } from "./parts";
import { type Restart, type Restarts, StorePage } from "./StorePage";
import { firstChoice, type ListChoice, StoresScreen } from "./StoresScreen";
import {
	type AdminUser,
	type CardId,
	type LoadStatus,
	type ServerKind,
	type StoreRecord,
	serverKinds,
	type Visit,
} from "./types";

export type SuperAdminProps = {
	/** Your stores. With them, also pass `now` and `currency`: the defaults are for the sample. */
	stores?: readonly StoreRecord[];
	/** The complete log, newest first. Add visits in onLeave. If omitted, the template keeps local visits and includes sample history only for sample stores. */
	visits?: readonly Visit[];
	/** Restarts one server of one store. Reject the promise to refuse. */
	onRestartServer?: (storeId: string, server: ServerKind) => unknown;
	/** Starts a visit of an admin to a store. Reject the promise to refuse. */
	onOpenAsOwner?: (storeId: string) => unknown;
	/** Turns changes on for this visit. Reject the promise to refuse. */
	onAllowChanges?: (storeId: string, reason: string) => unknown;
	/** Ends the visit. Reject the promise to refuse. At the end of the hour the visit ends anyway. */
	onLeave?: (storeId: string) => unknown;
	/** What the owner sees. The default is a sample workspace. */
	renderWorkspace?: (store: StoreRecord, context: WorkspaceContext) => ReactNode;
	admin?: AdminUser;
	/** ISO time that the screens read as now. */
	now?: string;
	/** Supply all amounts in this currency. Totals and comparisons do not convert currencies. */
	currency?: string;
	locale?: Locale;
	onLocaleChange?: (locale: Locale) => void;
	/** Use 2 when the page around the template has the first heading. */
	headingLevel?: 1 | 2;
	/** Use when the page around the template has the main landmark. */
	embedded?: boolean;
	/** The mark beside the product name. */
	brandMark?: ReactNode;
	/** Why the data of one card is not there. The other cards work. */
	cards?: Partial<Record<CardId, LoadStatus>>;
	/** Why the whole page has no data. */
	status?: LoadStatus;
	onRetry?: () => void;
	/** Views of the host beside the stores and the access log. */
	views?: readonly AdminView[];
	/** The id of the open view of the host. */
	view?: string;
	/** A person opens a view of the host, or leaves it with `undefined`. */
	onViewChange?: (view: string | undefined) => void;
};

export type AdminView = { id: string; label: string; icon?: ReactNode; count?: string; content: ReactNode };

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

type Screen = { name: "stores" } | { name: "log" } | { name: "store"; id: string };
type Target = "title" | "problem" | "cost" | "bar";
type Session = {
	store: StoreRecord;
	mode: "view" | "edit";
	reason?: string;
	openedAt: string;
	startedAt: number;
	endsAt: number;
};
type Notice = { kind: "openFailed" | "expired" | "left"; store: StoreRecord["name"] };
const VISIT_LENGTH = 60 * 60 * 1000;

/** Moves focus to the title or to one section after a screen opens. */
function useFocusAfterNavigation() {
	const main = useRef<HTMLDivElement>(null);
	const [target, setTarget] = useState<{ focus: Target }>();
	useEffect(() => {
		if (!target) return;
		// A new screen starts at its top. A section of a screen scrolls into view with its focus.
		const top = main.current;
		if (top && (target.focus === "bar" || target.focus === "title")) {
			// The margin is the room that a sticky header of the host covers.
			const margin = Number.parseFloat(getComputedStyle(top).scrollMarginBlockStart) || 0;
			if (top.getBoundingClientRect().top < margin) top.scrollIntoView?.({ block: "start" });
		}
		if (target.focus === "bar") {
			main.current?.querySelector<HTMLElement>(".ts-access-bar__who")?.focus();
			return;
		}
		const title = main.current?.querySelector<HTMLElement>(".ts-page-header__title");
		const section = main.current?.querySelector<HTMLElement>(`[data-focus-target="${target.focus}"]`);
		const element = section ?? title;
		if (!element) return;
		if (element === title) title.tabIndex = -1;
		element.focus({ preventScroll: element === title });
	}, [target]);
	return { main, focusOn: (focus: Target) => setTarget({ focus }) };
}

/** A host refresh replaces successful restarts. Keep all pending requests. Keep failures only while the server is stopped. */
function useRestarts(
	given: readonly StoreRecord[],
	now: string,
	onRestartServer: SuperAdminProps["onRestartServer"],
	announce: (server: ServerKind, done: boolean) => void,
) {
	const [work, setWork] = useState({ from: given, runs: {} as Record<string, Restarts> });
	if (work.from !== given) {
		const runs: Record<string, Restarts> = {};
		for (const [id, restarts] of Object.entries(work.runs)) {
			const store = given.find((item) => item.id === id);
			for (const kind of serverKinds) {
				const run = restarts[kind];
				if (
					run?.status === "restarting" ||
					(run?.status === "failed" && store?.servers[kind].state === "stopped")
				) {
					runs[id] = { ...runs[id], [kind]: run };
				}
			}
		}
		setWork({ from: given, runs });
	}
	const set = (id: string, server: ServerKind, run: Restart) =>
		setWork((current) => {
			const store = current.from.find((item) => item.id === id);
			const { [server]: _previous, ...others } = current.runs[id] ?? {};
			const runs: Restarts =
				run.status === "failed" && store?.servers[server].state !== "stopped"
					? others
					: { ...others, [server]: run };
			if (
				run.status === "restarted" &&
				store?.waitingOrders &&
				countedServers(store).every(
					(kind) =>
						runs[kind]?.status === "restarted" ||
						(runs[kind]?.status !== "restarting" && store.servers[kind].state === "running"),
				)
			) {
				runs[server] = { ...run, orders: store.waitingOrders };
			}
			return { ...current, runs: { ...current.runs, [id]: runs } };
		});
	const stores = useMemo(
		() =>
			given.map((store) => {
				const restarts = Object.entries(work.runs[store.id] ?? {}) as [ServerKind, Restart][];
				const updated = restarts.reduce<StoreRecord>((result, [kind, run]) => {
					if (run.status === "failed") return result;
					const { stoppedAt, ...server } = result.servers[kind];
					const state = run.status === "restarted" ? ("running" as const) : ("restarting" as const);
					return {
						...result,
						servers: {
							...result.servers,
							[kind]: { ...server, state, stoppedAt: run.status === "restarted" ? undefined : stoppedAt },
						},
					};
				}, store);
				return restarts.some(([, run]) => run.orders) ? { ...updated, waitingOrders: undefined } : updated;
			}),
		[given, work.runs],
	);
	const restart = async (id: string, server: ServerKind) => {
		const store = stores.find((item) => item.id === id);
		if (!store || store.servers[server].state !== "stopped") return;
		set(id, server, { status: "restarting" });
		announce(server, false);
		try {
			await onRestartServer?.(id, server);
			set(id, server, { status: "restarted", at: now });
			announce(server, true);
		} catch {
			set(id, server, { status: "failed" });
		}
	};
	return { stores, restart, restartsOf: (id: string) => work.runs[id] ?? {} };
}

export type WorkspaceContext = {
	mode: "view" | "edit";
	locale: Locale;
	headingLevel: 1 | 2;
	/** The workspace is inside the main landmark of the host. */
	embedded: boolean;
	onLocaleChange: () => void;
};

type AdminProps = Omit<SuperAdminProps, "locale" | "onLocaleChange"> & { locale: Locale; changeLocale: () => void };

function Admin({
	stores: hostStores,
	visits: hostVisits,
	onRestartServer,
	onOpenAsOwner,
	onAllowChanges,
	onLeave,
	renderWorkspace,
	admin = sampleAdmin,
	now = sampleNow,
	currency = "USD",
	locale,
	changeLocale,
	headingLevel = 1,
	embedded = false,
	brandMark,
	cards: ownCards = {},
	status,
	onRetry,
	views = [],
	view,
	onViewChange,
}: AdminProps) {
	const given = hostStores ?? sampleStores;
	const [localVisits, setLocalVisits] = useState<Visit[]>([]);
	const visits = hostVisits ?? (hostStores ? localVisits : [...localVisits, ...sampleVisits]);
	const ui = makeUi(locale, { currency, headingLevel, onRetry });
	const [list, setList] = useState<ListChoice>(firstChoice);
	const [message, setMessage] = useState<string | Notice>("");
	const [screen, setScreen] = useState<Screen>({ name: "stores" });
	const { stores, restartsOf, restart } = useRestarts(given, now, onRestartServer, (kind, done) =>
		setMessage(
			fill(done ? ui.copy.announce.restarted : ui.copy.announce.restarting, { server: ui.copy.serverNames[kind] }),
		),
	);
	const { main, focusOn } = useFocusAfterNavigation();
	const [session, setSession] = useState<Session>();
	const [opening, setOpening] = useState<string>();
	const [leaving, setLeaving] = useState(false);
	const [leaveFailed, setLeaveFailed] = useState(false);
	const [notice, setNotice] = useState<Notice>();
	const noticeText = ({ kind, store }: Notice) =>
		fill(kind === "left" ? ui.copy.announce.left : ui.copy[kind], { store: text(store, locale) });
	const announcement = typeof message === "string" ? message : noticeText(message);
	const openingRef = useRef(false);
	const displayedNow = useRef(now);
	const pendingLeave = useRef<number | undefined>(undefined);
	const store = "id" in screen ? stores.find((item) => item.id === screen.id) : undefined;
	const hostView = views.find((item) => item.id === view);
	const open = (next: Screen, focus: Target = "title") => {
		onViewChange?.(undefined);
		setNotice(undefined);
		setScreen(next);
		focusOn(focus);
	};
	const viewAsOwner = async (id: string) => {
		const target = stores.find((item) => item.id === id);
		if (!target || openingRef.current) return;
		openingRef.current = true;
		setOpening(id);
		setNotice(undefined);
		try {
			await onOpenAsOwner?.(id);
			const startedAt = Date.now();
			setSession({
				store: target,
				mode: "view",
				openedAt: displayedNow.current,
				startedAt,
				endsAt: startedAt + VISIT_LENGTH,
			});
			setLeaveFailed(false);
			open({ name: "store", id }, "bar");
			setMessage(fill(ui.copy.announce.viewing, { store: text(target.name, locale) }));
		} catch {
			setNotice({ kind: "openFailed", store: target.name });
		} finally {
			openingRef.current = false;
			setOpening(undefined);
		}
	};
	const finish = (expired: boolean) => {
		const visit = session;
		if (!visit) return;
		pendingLeave.current = undefined;
		setLeaving(false);
		const storeId = visit.store.id;
		if (!hostVisits) {
			const entry: Visit = {
				id: `visit-${visit.startedAt}`,
				admin: admin.name,
				storeId,
				at: visit.openedAt,
				mode: visit.mode === "edit" ? "changes" : "view",
				reason: visit.reason,
				seconds: Math.floor((Math.min(Date.now(), visit.endsAt) - visit.startedAt) / 1000),
			};
			setLocalVisits((current) => [entry, ...current]);
		}
		setSession(undefined);
		open(store ? { name: "store", id: storeId } : { name: "stores" });
		const departure: Notice = { kind: expired ? "expired" : "left", store: visit.store.name };
		if (expired || !store) setNotice(departure);
		setMessage(departure);
	};
	const finishCurrent = useRef(finish);
	useLayoutEffect(() => {
		displayedNow.current = now;
		finishCurrent.current = finish;
	});
	const leave = async (visit: Session, expired: boolean) => {
		const pending = pendingLeave.current !== undefined;
		if (expired || Date.now() >= visit.endsAt) {
			finish(true);
		} else if (!pending) {
			pendingLeave.current = visit.startedAt;
			setLeaving(true);
			setLeaveFailed(false);
		}
		if (pending) return;
		try {
			await onLeave?.(visit.store.id);
		} catch {
			if (pendingLeave.current !== visit.startedAt) return;
			if (Date.now() < visit.endsAt) {
				pendingLeave.current = undefined;
				setLeaving(false);
				setLeaveFailed(true);
				return;
			}
		}
		if (pendingLeave.current === visit.startedAt) finishCurrent.current(Date.now() >= visit.endsAt);
	};
	const cards: Partial<Record<CardId, LoadStatus>> = status
		? {
				totals: status,
				needs: status,
				cost: status,
				stores: status,
				sales: status,
				storeCost: status,
				servers: status,
				errors: status,
				visits: status,
				log: status,
			}
		: ownCards;

	if (session) {
		if (store && store !== session.store) setSession({ ...session, store });
		const ownerStore = session.store;
		const context = {
			mode: session.mode,
			locale,
			headingLevel,
			embedded,
			onLocaleChange: changeLocale,
		} satisfies WorkspaceContext;
		return (
			<div ref={main} className="super-admin super-admin--owner">
				<OwnerView
					ui={ui}
					store={ownerStore}
					mode={session.mode}
					endsAt={session.endsAt}
					leaving={leaving}
					leaveFailed={leaveFailed}
					onAllowChanges={async (reason) => {
						if (pendingLeave.current !== undefined) return;
						await onAllowChanges?.(ownerStore.id, reason);
						if (pendingLeave.current !== undefined) return;
						// This answer can come after the visit ended and another one started.
						setSession((current) =>
							current?.startedAt === session.startedAt ? { ...current, mode: "edit", reason } : current,
						);
					}}
					onLeave={() => leave(session, false)}
					onExpire={() => leave(session, true)}
				>
					{renderWorkspace ? (
						renderWorkspace(ownerStore, context)
					) : (
						<OwnerWorkspace key={ownerStore.id} store={ownerStore} now={now} {...context} />
					)}
				</OwnerView>
				<p className="ts-visually-hidden" role="status">
					{announcement}
				</p>
			</div>
		);
	}

	const banner = notice && {
		tone: notice.kind === "openFailed" ? ("danger" as const) : ("info" as const),
		text: noticeText(notice),
	};
	const Rail = embedded ? "div" : "aside";
	const Main = embedded ? "div" : "main";
	return (
		<div ref={main} className="super-admin">
			<Rail className="super-admin__sidebar" aria-label={embedded ? undefined : ui.copy.adminNav}>
				<AdminSidebar
					ui={ui}
					admin={admin}
					brandMark={brandMark}
					needCount={needingStores(stores).length}
					current={hostView?.id ?? (screen.name === "log" ? "log" : "stores")}
					views={views}
					onView={(id) => {
						setNotice(undefined);
						onViewChange?.(id);
					}}
					onStores={() => open({ name: "stores" })}
					onLog={() => open({ name: "log" })}
					changeLocale={changeLocale}
				/>
			</Rail>
			<Main id={embedded ? undefined : "main"} className="super-admin__main">
				{(hostView || screen.name === "log") && banner && (
					<AlertBanner tone={banner.tone} locale={locale} title={banner.text} />
				)}
				{hostView ? (
					hostView.content
				) : screen.name === "log" ? (
					<AccessLog ui={ui} stores={stores} visits={visits} sample={given === sampleStores} status={cards.log} />
				) : store ? (
					<StorePage
						key={store.id}
						ui={ui}
						store={store}
						now={now}
						visits={visits.filter((visit) => visit.storeId === store.id)}
						restarts={restartsOf(store.id)}
						cards={cards}
						notice={banner}
						opening={opening === store.id}
						onBack={() => open({ name: "stores" })}
						onViewAsOwner={() => viewAsOwner(store.id)}
						onRestart={(server) => restart(store.id, server)}
					/>
				) : (
					<StoresScreen
						ui={ui}
						stores={stores}
						now={now}
						sample={given === sampleStores}
						cards={cards}
						choice={list}
						onChoiceChange={setList}
						onOpenStore={(id, focus) => open({ name: "store", id }, focus)}
						onViewAsOwner={viewAsOwner}
						opening={opening}
						notice={banner}
						announce={setMessage}
					/>
				)}
			</Main>
			<p className="ts-visually-hidden" role="status">
				{announcement}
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
	current,
	onStores,
	onLog,
	changeLocale,
	views,
	onView,
}: {
	views: readonly AdminView[];
	onView: (id: string) => void;
	ui: Ui;
	admin: AdminUser;
	brandMark: ReactNode;
	needCount: number;
	current: string;
	onStores: () => void;
	onLog: () => void;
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
					active={current === "stores"}
					onClick={onStores}
					count={needCount ? f.number(needCount) : undefined}
					aria-description={needCount ? `${f.number(needCount)} ${copy.needYou}` : undefined}
				>
					{copy.nav.stores}
				</SidebarItem>
				<SidebarItem icon={<Icon name="clock" size={16} />} active={current === "log"} onClick={onLog}>
					{copy.nav.log}
				</SidebarItem>
				{views.map((item) => (
					<SidebarItem
						key={item.id}
						icon={item.icon}
						count={item.count}
						active={current === item.id}
						onClick={() => onView(item.id)}
					>
						{item.label}
					</SidebarItem>
				))}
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
