"use client";

import {
	AlertBanner,
	Badge,
	Bars,
	Button,
	Card,
	DataTable,
	type DataTableColumn,
	EmptyState,
	Input,
	PageHeader,
	SegmentedControl,
	SegmentedControlIndicator,
	SegmentedControlItem,
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from "@tensquads/ui/react";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { superAdminCopy } from "./copy";
import {
	averageOrder,
	averageUptime,
	costOf,
	countedServers,
	errorCount,
	hasDailySales,
	healthOf,
	keepOf,
	lastSeen,
	matchesStore,
	mostCommon,
	needingStores,
	nextSort,
	planPays,
	problemServer,
	runningServers,
	type Sort,
	type SortKey,
	salesInChart,
	sortStores,
	type TableView,
	tableViews,
	totalsOf,
	viewColumns,
	viewSort,
} from "./derive";
import { fill, text } from "./format";
import { CardState, HealthBadge, Tiles, type Ui } from "./parts";
import { type CardId, costCategories, type LoadStatus, type ServerKind, type StoreRecord } from "./types";

/** What a person chose on the list. It stays while a store is open. */
export type ListChoice = { view: TableView; query: string; sorts: Partial<Record<TableView, Sort>> };
export const firstChoice: ListChoice = { view: "overview", query: "", sorts: {} };

export type StoresScreenProps = {
	ui: Ui;
	stores: readonly StoreRecord[];
	now: string;
	sample: boolean;
	cards: Partial<Record<CardId, LoadStatus>>;
	choice: ListChoice;
	onChoiceChange: (choice: ListChoice) => void;
	onOpenStore: (id: string, focus?: "problem" | "cost") => void;
	onViewAsOwner: (id: string) => void;
	opening?: string;
	/** Why the owner view did not open. */
	notice?: { text: string; tone: "info" | "danger" };
	announce: (message: string) => void;
};

const endColumns: readonly SortKey[] = [
	"total",
	"cost",
	"servers",
	"errors",
	"month",
	"orders",
	"avg",
	"pays",
	"keep",
	"models",
	"rest",
	"uptime",
	"last",
];

function Spark({ values, label }: { values: readonly number[]; label: string }) {
	const max = Math.max(...values);
	const min = Math.min(...values);
	const span = max - min || 1;
	const points = values
		.map(
			(value, i) =>
				`${((i / (values.length - 1)) * 112).toFixed(2)},${(22 - ((value - min) / span) * 20).toFixed(2)}`,
		)
		.join(" ");
	return (
		<svg className="super-admin__spark" viewBox="0 0 112 24" preserveAspectRatio="none" role="img" aria-label={label}>
			<polyline points={points} />
		</svg>
	);
}

export function ServerDot({ ui, state }: { ui: Ui; state: StoreRecord["servers"][ServerKind]["state"] }) {
	return (
		<span className="super-admin__state">
			<span className={`super-admin__dot super-admin__dot--${state}`} aria-hidden="true" />
			{ui.copy.serverState[state]}
		</span>
	);
}

function cell(ui: Ui, store: StoreRecord, key: SortKey): ReactNode {
	const { copy, f, locale } = ui;
	const quiet = (value: string) => <span className="super-admin__quiet">{value}</span>;
	const money = (value: number, digits = 0) => f.money(value, store.currency, digits);
	switch (key) {
		case "name":
			return (
				<span className="ts-data-table__entity">
					<span className="ts-data-table__entity-copy">
						<strong>{text(store.name, locale)}</strong>
						<span>
							{copy.kinds[store.kind]}
							{locale === "ar" ? "،" : ","} {text(store.city, locale)}
						</span>
					</span>
				</span>
			);
		case "health":
			return <HealthBadge ui={ui} store={store} />;
		case "total":
			return money(store.sales.total);
		case "month":
			return money(store.sales.month);
		case "orders":
			return f.number(store.sales.orders);
		case "avg":
			return store.sales.orders ? money(averageOrder(store), 2) : quiet(copy.table.noOrders);
		case "days": {
			if (!hasDailySales(store)) return quiet(copy.table.noSales);
			return (
				<Spark values={store.sales.daily} label={fill(copy.table.spark, { amount: money(salesInChart(store)) })} />
			);
		}
		case "cost":
			return money(costOf(store), 2);
		case "pays":
			return money(planPays(store));
		case "keep":
			return (
				<span className={keepOf(store) < 0 ? "super-admin__negative" : undefined}>{money(keepOf(store), 2)}</span>
			);
		case "models":
			return money(store.cost.models, 2);
		case "rest":
			return money(costOf(store) - store.cost.models, 2);
		case "servers": {
			const all = countedServers(store).length;
			return all
				? fill(copy.ofTotal, { a: f.number(runningServers(store)), b: f.number(all) })
				: quiet(copy.table.off);
		}
		case "errors":
			return errorCount(store) ? f.number(errorCount(store)) : quiet(f.number(0));
		case "uptime": {
			const uptime = averageUptime(store);
			return uptime === null ? quiet(copy.table.off) : f.percent(uptime / 100, 2);
		}
		case "common": {
			const top = mostCommon(store);
			return top ? text(top.what, locale) : quiet(copy.table.none);
		}
		case "last": {
			const time = lastSeen(store);
			return time !== null ? f.clock(time) : quiet(copy.table.none);
		}
		default:
			return <ServerDot ui={ui} state={store.servers[key].state} />;
	}
}

const kindsOf = (store: StoreRecord) => ({
	en: superAdminCopy.en.kinds[store.kind],
	ar: superAdminCopy.ar.kinds[store.kind],
});

/** True when the table card is too narrow for every column. */
function useNarrow() {
	const ref = useRef<HTMLDivElement>(null);
	const [narrow, setNarrow] = useState(false);
	useEffect(() => {
		const element = ref.current;
		if (!element || typeof ResizeObserver === "undefined") return;
		const observer = new ResizeObserver(([entry]) => {
			if (entry) setNarrow(entry.contentRect.width < 1000);
		});
		observer.observe(element);
		return () => observer.disconnect();
	}, []);
	return { ref, narrow };
}

function ViewButton({ ui, store, narrow, busy, onPress }: ViewButtonProps) {
	const name = text(store.name, ui.locale);
	const label = fill(ui.copy.viewAsStore, { store: name });
	const button = (
		<Button
			className="super-admin__view"
			variant="ghost"
			size="sm"
			pill
			aria-label={label}
			aria-busy={busy || undefined}
			disabled={busy}
			onClick={onPress}
		>
			<span className="super-admin__view-long">{busy ? ui.copy.opening : ui.copy.viewAs}</span>
			<svg className="super-admin__view-short" aria-hidden="true" viewBox="0 0 16 16">
				<path d="M8 1.8 13.5 4v4c0 3.200-2.300 5.200-5.500 6.200C4.800 13.200 2.500 11.200 2.500 8V4zM5.700 7.900l1.700 1.700 3-3.200" />
			</svg>
		</Button>
	);
	if (!narrow) return button;
	return (
		<Tooltip>
			<TooltipTrigger render={button} />
			<TooltipContent>{label}</TooltipContent>
		</Tooltip>
	);
}
type ViewButtonProps = { ui: Ui; store: StoreRecord; narrow: boolean; busy: boolean; onPress: () => void };

export function StoresScreen({
	ui,
	stores,
	now,
	sample,
	cards,
	choice,
	onChoiceChange,
	onOpenStore,
	onViewAsOwner,
	opening,
	notice,
	announce,
}: StoresScreenProps) {
	const { copy, f, locale, currency } = ui;
	const { ref, narrow } = useNarrow();
	const totals = totalsOf(stores);
	const need = needingStores(stores);
	const view = choice.view;
	const sort = choice.sorts[view] ?? viewSort[view];
	const found = stores.filter((store) => matchesStore(store, choice.query, kindsOf(store)));
	const rows = sortStores(found, view, sort, locale);
	const columns: DataTableColumn[] = [
		...viewColumns[view].map((key) => ({
			key,
			label: copy.columns[key === "cost" && view === "cost" ? "wepay" : key],
			align: endColumns.includes(key) ? ("end" as const) : undefined,
			sortable: true,
		})),
		{ key: "action", label: copy.table.actions, align: "end" as const, pinned: "end" as const },
	];
	const money = (value: number, digits = 0) => f.money(value, currency, digits);
	const stopped = totals.serversTotal - totals.serversRunning - totals.serversRestarting;
	const needsStore = (store: StoreRecord) => {
		const name = text(store.name, locale);
		const health = healthOf(store);
		const down = problemServer(store);
		let message: string;
		let label: string;
		let focus: "problem" | "cost" = "problem";
		if (down) {
			const state = store.servers[down].state;
			const since = store.servers[down].stoppedAt;
			const minutes = since ? Math.max(0, Math.round((Date.parse(now) - Date.parse(since)) / 60_000)) : 0;
			message = [
				state === "restarting"
					? fill(copy.needs.restarting, { server: copy.serverNames[down] })
					: fill(copy.needs.stopped, { server: copy.serverNames[down], ago: f.plural(copy.minutesAgo, minutes) }),
				store.waitingOrders ? f.plural(copy.waiting, store.waitingOrders) : "",
			].join(" ");
			label = state === "stopped" ? copy.needs.fix : copy.needs.open;
		} else if (health.key === "over") {
			message = fill(copy.needs.over, {
				amount: f.money(-keepOf(store), store.currency, 2),
				p: f.percent(store.cost.models / costOf(store)),
			});
			label = copy.needs.seeCost;
			focus = "cost";
		} else {
			message = [
				fill(copy.needs.trial, { when: f.plural(copy.inDays, store.trialEndsInDays ?? 0) }),
				store.trialNote ? text(store.trialNote, locale) : "",
			].join(" ");
			label = copy.needs.open;
		}
		return (
			<li key={store.id}>
				<div className="super-admin__need">
					<div className="super-admin__need-head">
						<HealthBadge ui={ui} store={store} />
						<strong>{name}</strong>
					</div>
					<p>{message.trim()}</p>
				</div>
				<Button
					variant="soft"
					size="sm"
					pill
					aria-label={fill(copy.needs.button, { action: label, store: name })}
					onClick={() => onOpenStore(store.id, focus)}
				>
					{label}
				</Button>
			</li>
		);
	};

	return (
		<div className="super-admin__page">
			<PageHeader
				headingLevel={ui.headingLevel}
				title={copy.nav.stores}
				subtitle={
					cards.stores
						? undefined
						: fill(copy.subtitle, {
								stores: f.plural(copy.storesCount, stores.length),
								needs: need.length ? f.plural(copy.needNow, need.length) : copy.allWell,
							})
				}
				meta={sample ? <Badge>{copy.sample}</Badge> : undefined}
			/>
			{notice && <AlertBanner tone={notice.tone} locale={locale} title={notice.text} />}
			<Tiles
				ui={ui}
				status={cards.totals}
				tiles={[
					{ label: copy.tiles.salesTotal, value: money(totals.salesTotal), foot: copy.foots.allSince },
					{
						label: copy.tiles.planRevenue,
						value: money(totals.planRevenue),
						unit: copy.perMonth,
						foot: f.plural(copy.payingStores, totals.payingStores),
					},
					{
						label: copy.tiles.costMonth,
						value: money(totals.cost, 2),
						foot: fill(copy.ofPlan, { p: f.percent(totals.planRevenue ? totals.cost / totals.planRevenue : 0) }),
					},
					{
						label: copy.tiles.serversRunning,
						value: fill(copy.ofTotal, { a: f.number(totals.serversRunning), b: f.number(totals.serversTotal) }),
						foot:
							[
								stopped ? f.plural(copy.stoppedServers, stopped) : "",
								totals.serversRestarting
									? fill(copy.restartingServers, { n: f.number(totals.serversRestarting) })
									: "",
							]
								.filter(Boolean)
								.join(" · ") || copy.allRunning,
					},
					{
						label: copy.tiles.errors,
						value: f.number(totals.errors),
						foot: f.plural(copy.inStores, totals.storesWithErrors),
					},
				]}
			/>
			<div className="super-admin__row super-admin__row--wide-first">
				<Card title={copy.needs.title} count={cards.needs ? undefined : f.number(need.length)}>
					<CardState ui={ui} status={cards.needs}>
						{need.length ? (
							<ul className="super-admin__needs">{need.map(needsStore)}</ul>
						) : (
							<EmptyState title={copy.needs.noneTitle} description={copy.needs.noneText} />
						)}
					</CardState>
				</Card>
				<Card title={copy.costCard.title} subtitle={copy.costCard.subtitle}>
					<CardState ui={ui} status={cards.cost}>
						<Bars
							locale={locale}
							rows={costCategories.map((category) => ({
								label: copy.categories[category],
								value: totals.costByCategory[category],
								display: money(totals.costByCategory[category], 2),
							}))}
						/>
						<p className="super-admin__foot">
							{fill(copy.costCard.line, { cost: money(totals.cost, 2), plans: money(totals.planRevenue) })}
						</p>
					</CardState>
				</Card>
			</div>
			<Card
				className="super-admin__stores"
				title={copy.table.title}
				flush
				actions={
					<div className="ts-data-table__toolbar super-admin__tools">
						<SegmentedControl
							aria-label={copy.table.view}
							value={view}
							onValueChange={(value) => onChoiceChange({ ...choice, view: value as TableView })}
						>
							<SegmentedControlIndicator />
							{tableViews.map((id) => (
								<SegmentedControlItem key={id} value={id}>
									{copy.views[id]}
								</SegmentedControlItem>
							))}
						</SegmentedControl>
						<Input
							type="search"
							variant="soft"
							aria-label={copy.table.search}
							placeholder={copy.table.search}
							value={choice.query}
							onChange={(event) => {
								const query = event.target.value;
								onChoiceChange({ ...choice, query });
								const count = stores.filter((store) => matchesStore(store, query, kindsOf(store))).length;
								announce(count ? f.plural(copy.storesShown, count) : copy.announce.noMatch);
							}}
						/>
					</div>
				}
			>
				<div ref={ref} className="super-admin__table">
					<CardState ui={ui} status={cards.stores}>
						{!stores.length ? (
							<EmptyState title={copy.table.emptyTitle} description={copy.table.emptyText} />
						) : !rows.length ? (
							<EmptyState
								title={copy.table.noneTitle}
								description={fill(copy.table.noneText, { q: choice.query })}
								action={
									<Button variant="soft" pill onClick={() => onChoiceChange({ ...choice, query: "" })}>
										{copy.table.clear}
									</Button>
								}
							/>
						) : (
							<DataTable
								caption={fill(copy.table.name, { view: copy.views[view] })}
								columns={columns}
								sort={sort}
								onSortChange={(next) => {
									if (!next) return;
									const applied = nextSort(sort, next.key as SortKey);
									onChoiceChange({ ...choice, sorts: { ...choice.sorts, [view]: applied } });
									const column = columns.find((item) => item.key === applied.key);
									announce(fill(copy.sorted[applied.direction], { column: column?.label ?? "" }));
								}}
								onRowSelect={(id) => onOpenStore(id)}
								rows={rows.map((store) => ({
									id: store.id,
									cells: {
										...Object.fromEntries(viewColumns[view].map((key) => [key, cell(ui, store, key)])),
										action: (
											<ViewButton
												ui={ui}
												store={store}
												narrow={narrow}
												busy={opening === store.id}
												onPress={() => onViewAsOwner(store.id)}
											/>
										),
									},
								}))}
							/>
						)}
					</CardState>
				</div>
			</Card>
		</div>
	);
}
