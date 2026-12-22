"use client";

import {
	AlertBanner,
	ApprovalCard,
	BarChart,
	Button,
	Card,
	EmptyState,
	PageHeader,
	StatTile,
	squadmateCharacterName,
} from "@tensquads/ui/react";
import type { Locale } from "@tensquads/ui/schemas";
import { useState } from "react";
import { AppShell, appShellCopy } from "../app-shell/AppShell";
import type { DashboardPoint } from "../dashboard/Dashboard";
import { superAdminCopy } from "./copy";
import { sampleApprovals } from "./data";
import { averageOrder, hasDailySales, runningServers, salesInChart } from "./derive";
import { fill, formats, initials, text } from "./format";
import type { StoreRecord } from "./types";

const agents = ["pisa", "kyoto", "rio", "zurich", "giza"] as const;
const DAY = 86_400_000;

export type OwnerWorkspaceProps = {
	store: StoreRecord;
	/** In view mode nothing can be approved. The server of the host must refuse writes too. */
	mode: "view" | "edit";
	locale: Locale;
	now: string;
	headingLevel?: 1 | 2;
	embedded?: boolean;
	onLocaleChange?: () => void;
};

/** A sample of what the owner of a store sees. No plan or cost of the platform shows here. */
export function OwnerWorkspace({
	store,
	mode,
	locale,
	now,
	headingLevel = 1,
	embedded,
	onLocaleChange,
}: OwnerWorkspaceProps) {
	const all = superAdminCopy[locale];
	const copy = all.owner;
	const f = formats(locale);
	const [decisions, setDecisions] = useState<Record<string, "approve" | "reject">>({});
	const items = sampleApprovals(store);
	const paused = store.state === "paused";
	const offline = !paused && store.servers.squad.state !== "running";
	const presence = paused ? copy.paused : offline ? copy.offline : copy.online;
	const up = !paused && !offline && runningServers(store) > 0;
	const owner = text(store.owner.name, locale);
	const name = text(store.name, locale);
	const money = (value: number, digits = 0) => f.money(value, store.currency, digits);
	const end = Date.parse(now);
	const day = (time: number) => f.date(time, { day: "numeric", month: "short" });
	const points: DashboardPoint[] = store.sales.daily.map((value, index) => ({
		date: day(end - (store.sales.daily.length - 1 - index) * DAY),
		value,
	}));
	const hasSales = hasDailySales(store);
	const monthStart = Date.parse(`${now.slice(0, 7)}-01T00:00:00Z`);

	return (
		<div className="super-admin-workspace" data-offline={up ? undefined : ""}>
			<AppShell
				locale={locale}
				current="overview"
				showLauncher={false}
				embedded={embedded}
				copy={{
					...appShellCopy[locale],
					nav: name,
					brand: name,
					brandMark: initials(name, locale),
					workspace: text(store.city, locale),
					owner,
					initials: initials(owner, locale),
					ownerRole: copy.role,
					squad: copy.squad,
					links: { ...appShellCopy[locale].links, overview: copy.overview },
				}}
				squad={(["petra", ...agents] as const).map((agent, index) => ({
					agent,
					state: "idle",
					status: up ? "online" : "idle",
					name: squadmateCharacterName(agent, locale),
					roleLabel: up ? (copy.roles[index - 1] ?? copy.lead) : presence,
					meta: up ? copy.lead : presence,
					featured: index === 0,
				}))}
			>
				<section className="template-dashboard">
					<PageHeader
						headingLevel={headingLevel}
						title={fill(copy.greeting, { name: text(store.owner.firstName ?? store.owner.name, locale) })}
						subtitle={fill(copy.date, {
							store: name,
							date: f.date(end, { weekday: "long", day: "numeric", month: "long" }),
						})}
						actions={
							onLocaleChange && (
								<Button
									variant="ghost"
									size="sm"
									pill
									lang={locale === "en" ? "ar" : "en"}
									onClick={onLocaleChange}
								>
									{all.language}
								</Button>
							)
						}
					/>
					{offline && (
						<AlertBanner
							tone="danger"
							locale={locale}
							title={store.waitingOrders ? `${copy.squadOffline} ${copy.ordersWaiting}` : copy.squadOffline}
						/>
					)}
					{paused && <AlertBanner tone="info" locale={locale} title={copy.storePaused} />}
					<div className="ts-stat-grid super-admin-workspace__stats">
						<StatTile
							label={all.tiles.salesMonth}
							value={money(store.sales.month)}
							foot={fill(copy.range, {
								from: f.date(monthStart, { day: "numeric" }),
								to: f.date(end, { day: "numeric", month: "long" }),
							})}
						/>
						<StatTile label={all.tiles.orders} value={f.number(store.sales.orders)} foot={copy.thisMonth} />
						<StatTile label={all.tiles.average} value={money(averageOrder(store), 2)} foot={copy.thisMonth} />
						<StatTile label={all.tiles.tasks} value={f.number(store.tasks)} foot={copy.bySquad} />
					</div>
					<div className="template-dashboard__grid super-admin-workspace__grid">
						<Card
							title={all.chart.title}
							subtitle={hasSales ? fill(all.chart.total, { amount: money(salesInChart(store)) }) : undefined}
						>
							{hasSales ? (
								<>
									<BarChart
										label={all.chart.title}
										locale={locale}
										formatValue={(value) => money(value)}
										highlight={[points.length - 1, points.length - 1]}
										points={points.map((point) => ({ label: point.date, value: point.value }))}
									/>
									<p className="super-admin__chart-note">
										{fill(all.chart.note, { month: f.date(end, { month: "long" }) })}
									</p>
								</>
							) : (
								<EmptyState
									title={paused ? all.chart.emptyTitle : all.chart.noSalesTitle}
									description={paused ? all.chart.emptyText : all.chart.noSalesText}
								/>
							)}
						</Card>
						<Card title={copy.approvals} count={f.number(items.filter((item) => !decisions[item.id]).length)}>
							{items.length ? (
								<div className="super-admin-workspace__approvals">
									{mode === "view" && <p className="super-admin__quiet">{copy.viewing}</p>}
									{items.map((item) => (
										<ApprovalCard
											key={item.id}
											locale={locale}
											disabled={mode === "view"}
											decision={decisions[item.id]}
											squadmates={{ [item.agent]: item.agent }}
											actionLabels={{ [item.id]: text(item.title, locale) }}
											request={{
												approvalId: `${store.id}-${item.id}`,
												action: item.id,
												content: text(item.content, locale),
												contentHash: "sample",
												rule: null,
												limit: null,
												amount: Math.round(item.amount * 1_000_000),
												bot: item.agent,
												taskId: "",
											}}
											onDecision={(command) =>
												setDecisions((current) => ({ ...current, [item.id]: command.decision }))
											}
										/>
									))}
								</div>
							) : (
								<EmptyState title={copy.noneTitle} description={paused ? copy.storePaused : copy.noneText} />
							)}
						</Card>
					</div>
				</section>
			</AppShell>
		</div>
	);
}
