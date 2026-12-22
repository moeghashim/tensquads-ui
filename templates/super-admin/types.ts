import type { AgentSlug, Locale } from "@tensquads/ui/schemas";

/** Plain text, or one text for each language. */
export type Localized = string | Readonly<Record<Locale, string>>;

export const serverKinds = ["web", "squad", "db"] as const;
export type ServerKind = (typeof serverKinds)[number];

export const costCategories = ["models", "servers", "messages", "search"] as const;
export type CostCategory = (typeof costCategories)[number];

export type ServerState = "running" | "stopped" | "restarting" | "off";

export type StoreServer = {
	state: ServerState;
	/** Share of the last 30 days, from 0 to 100. `null` when the server is off. */
	uptime: number | null;
	/** ISO time when the server stopped. */
	stoppedAt?: string;
};

export type ErrorGroup = {
	id: string;
	what: Localized;
	where: Localized;
	count: number;
	/** ISO time. */
	lastSeen: string;
	/** The server whose restart ends these errors. */
	server?: ServerKind;
};

export type StoreRecord = {
	id: string;
	name: Localized;
	kind: "restaurant" | "bakery" | "cafe" | "shop";
	city: Localized;
	owner: { name: Localized; firstName?: Localized };
	plan: { name: Localized; price: number };
	state: "active" | "trial" | "paused";
	/** Days until a trial ends. */
	trialEndsInDays?: number;
	/** A short note on what a trial store still misses. */
	trialNote?: Localized;
	/** Use the same ISO 4217 currency for every amount across all stores. Totals use the amounts as given. */
	currency: string;
	sales: {
		/** Money that the store earned since launch. */
		total: number;
		month: number;
		orders: number;
		/** The last 14 days. The last value is today. */
		daily: readonly number[];
	};
	/** What the store costs the platform this month. */
	cost: Record<CostCategory, number>;
	servers: Record<ServerKind, StoreServer>;
	errors: readonly ErrorGroup[];
	/** Tasks that the squad finished. */
	tasks: number;
	/** Orders that wait while a server is down. */
	waitingOrders?: number;
};

export type VisitMode = "view" | "changes";

export type Visit = {
	id: string;
	admin: Localized;
	storeId: string;
	/** ISO time. */
	at: string;
	mode: VisitMode;
	reason?: Localized;
	seconds: number;
};

export type AdminUser = { name: Localized; role: Localized };

export type Approval = {
	id: string;
	title: Localized;
	agent: AgentSlug;
	content: Localized;
	/** In the currency of the store. */
	amount: number;
};

export type CardId = "totals" | "needs" | "cost" | "stores" | "sales" | "storeCost" | "servers" | "errors" | "visits" | "log";
export type LoadStatus = "loading" | "failed";
