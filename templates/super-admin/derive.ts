import type { Locale } from "@tensquads/ui/schemas";
import { text } from "./format";
import { type CostCategory, costCategories, type ErrorGroup, type ServerKind, type StoreRecord, serverKinds } from "./types";

const round = (value: number) => Math.round(value * 100) / 100;
const total = <T>(list: readonly T[], of: (item: T) => number) => list.reduce((sum, item) => sum + of(item), 0);

export const costOf = (store: StoreRecord) => round(total(costCategories, (category) => store.cost[category]));
export const planPays = (store: StoreRecord) => (store.state === "active" ? store.plan.price : 0);
export const keepOf = (store: StoreRecord) => round(planPays(store) - costOf(store));
export const hasDailySales = (store: StoreRecord) => store.sales.daily.some((value) => value > 0);
export const salesInChart = (store: StoreRecord) => total(store.sales.daily, (value) => value);
export const errorCount = (store: StoreRecord) => total(store.errors, (group) => group.count);
export const averageOrder = (store: StoreRecord) => (store.sales.orders ? store.sales.month / store.sales.orders : 0);

/** The servers that count. Servers of a paused store are off and do not count. */
export const countedServers = (store: StoreRecord): ServerKind[] => (store.state === "paused" ? [] : [...serverKinds]);
export const runningServers = (store: StoreRecord) =>
	countedServers(store).filter((kind) => store.servers[kind].state === "running").length;

export function averageUptime(store: StoreRecord) {
	const values = countedServers(store).flatMap((kind) => store.servers[kind].uptime ?? []);
	return values.length ? total(values, (value) => value) / values.length : null;
}

export const problemServer = (store: StoreRecord) => {
	const kinds = countedServers(store);
	return kinds.find((kind) => store.servers[kind].state === "stopped") ??
		kinds.find((kind) => store.servers[kind].state !== "running");
};

export type HealthKey = "restarting" | "stopped" | "over" | "ends" | "healthy" | "trial" | "paused";
export type Health = { key: HealthKey; rank: number; tone: "danger" | "warning" | "caution" | "success" | "default" };

/** A trial that ends this many days from now or sooner needs the admin. */
export const TRIAL_WARNING_DAYS = 3;

/** One word for each store. The worst comes first. */
export function healthOf(store: StoreRecord): Health {
	const down = problemServer(store);
	if (down) {
		if (store.servers[down].state === "restarting") return { key: "restarting", rank: 0, tone: "danger" };
		return { key: "stopped", rank: 0, tone: "danger" };
	}
	if (store.state === "active" && costOf(store) > planPays(store)) return { key: "over", rank: 1, tone: "warning" };
	if (store.state === "trial") {
		return store.trialEndsInDays !== undefined && store.trialEndsInDays <= TRIAL_WARNING_DAYS
			? { key: "ends", rank: 2, tone: "caution" }
			: { key: "trial", rank: 4, tone: "default" };
	}
	if (store.state === "paused") return { key: "paused", rank: 5, tone: "default" };
	return { key: "healthy", rank: 3, tone: "success" };
}

/** The stores that need the admin now, worst first. */
export const needingStores = (stores: readonly StoreRecord[]) =>
	stores.filter((store) => healthOf(store).rank < 3).sort((a, b) => healthOf(a).rank - healthOf(b).rank);

export function totalsOf(stores: readonly StoreRecord[]) {
	const serversTotal = total(stores, (store) => countedServers(store).length);
	return {
		salesTotal: total(stores, (store) => store.sales.total),
		planRevenue: total(stores, planPays),
		payingStores: stores.filter((store) => planPays(store) > 0).length,
		cost: round(total(stores, costOf)),
		costByCategory: Object.fromEntries(
			costCategories.map((category) => [category, round(total(stores, (store) => store.cost[category]))]),
		) as Record<CostCategory, number>,
		serversTotal,
		serversRestarting: total(stores, (store) => countedServers(store).filter((kind) => store.servers[kind].state === "restarting").length),
		serversRunning: total(stores, runningServers),
		errors: total(stores, errorCount),
		storesWithErrors: stores.filter((store) => errorCount(store) > 0).length,
	};
}

export const tableViews = ["overview", "sales", "cost", "servers", "errors"] as const;
export type TableView = (typeof tableViews)[number];

export type SortKey =
	| "name"
	| "health"
	| "total"
	| "cost"
	| "servers"
	| "errors"
	| "month"
	| "orders"
	| "avg"
	| "days"
	| "pays"
	| "keep"
	| "models"
	| "rest"
	| ServerKind
	| "uptime"
	| "common"
	| "last";
export type Sort = { key: SortKey; direction: "asc" | "desc" };

export const viewColumns: Record<TableView, readonly SortKey[]> = {
	overview: ["name", "health", "total", "cost", "servers", "errors"],
	sales: ["name", "total", "month", "orders", "avg", "days"],
	cost: ["name", "pays", "cost", "keep", "models", "rest"],
	servers: ["name", "web", "squad", "db", "uptime"],
	errors: ["name", "errors", "common", "last"],
};

export const viewSort: Record<TableView, Sort> = {
	overview: { key: "health", direction: "asc" },
	sales: { key: "total", direction: "desc" },
	cost: { key: "keep", direction: "asc" },
	servers: { key: "squad", direction: "asc" },
	errors: { key: "errors", direction: "desc" },
};

const ascendingFirst: readonly SortKey[] = ["name", "health", "keep", "web", "squad", "db", "uptime", "common"];

/** The sort after a press on a column: the same column turns around, a new column takes its own first direction. */
export function nextSort(current: Sort, key: SortKey): Sort {
	if (current.key === key) return { key, direction: current.direction === "asc" ? "desc" : "asc" };
	return { key, direction: ascendingFirst.includes(key) ? "asc" : "desc" };
}

const serverOrder = { stopped: 0, restarting: 1, running: 2, off: null } as const;

export const mostCommon = (store: StoreRecord) =>
	store.errors.reduce<ErrorGroup | null>((top, group) => !top || group.count > top.count ? group : top, null);

export const lastSeen = (store: StoreRecord) =>
	store.errors.length ? Math.max(...store.errors.map((group) => Date.parse(group.lastSeen))) : null;

function sortValue(store: StoreRecord, key: SortKey, locale: Locale): number | string | null {
	switch (key) {
		case "name":
			return text(store.name, locale);
		case "health":
			return healthOf(store).rank;
		case "total":
			return store.sales.total;
		case "cost":
			return costOf(store);
		case "servers":
			return countedServers(store).length ? runningServers(store) : null;
		case "errors":
			return errorCount(store);
		case "month":
			return store.sales.month;
		case "orders":
			return store.sales.orders;
		case "avg":
			return store.sales.orders ? averageOrder(store) : null;
		case "days":
			return store.sales.daily.length ? salesInChart(store) : null;
		case "pays":
			return planPays(store);
		case "keep":
			return keepOf(store);
		case "models":
			return store.cost.models;
		case "rest":
			return costOf(store) - store.cost.models;
		case "uptime":
			return averageUptime(store);
		case "common": {
			const top = mostCommon(store);
			return top ? text(top.what, locale) : null;
		}
		case "last":
			return lastSeen(store);
		default:
			return serverOrder[store.servers[key].state];
	}
}

function compare(
	a: number | string | null,
	b: number | string | null,
	locale: Locale,
	direction: Sort["direction"] = "asc",
) {
	if (a === null || b === null) return Number(a === null) - Number(b === null);
	const order = typeof a === "string" ? a.localeCompare(String(b), locale) : a - Number(b);
	return direction === "asc" ? order : -order;
}

export function sortStores(
	stores: readonly StoreRecord[],
	view: TableView,
	sort: Sort,
	locale: Locale,
): StoreRecord[] {
	const tie = (a: StoreRecord, b: StoreRecord) => {
		if (view === "overview") return b.sales.total - a.sales.total;
		if (view === "servers") return compare(averageUptime(a), averageUptime(b), locale);
		return compare(text(a.name, locale), text(b.name, locale), locale);
	};
	return [...stores].sort(
		(a, b) =>
			compare(sortValue(a, sort.key, locale), sortValue(b, sort.key, locale), locale, sort.direction) || tie(a, b),
	);
}

const plain = (value: string) => value.toLowerCase().replace(/[أإآ]/g, "ا");

/** Search reads both languages, so a query still matches after the language changes. */
export function matchesStore(store: StoreRecord, query: string, kinds: Record<Locale, string>) {
	const haystack = (["en", "ar"] as const)
		.map((locale) =>
			[text(store.name, locale), kinds[locale], text(store.city, locale), text(store.owner.name, locale)].join(" "),
		)
		.join(" ");
	return plain(haystack).includes(plain(query.trim()));
}
