"use client";

import { Icon } from "@tensquads/ui/icons";
import { AlertBanner, BarChart, Bars, Button, Card, DataTable, EmptyState, PageHeader } from "@tensquads/ui/react";
import { useEffect, useRef } from "react";
import { costOf, errorCount, hasDailySales, healthOf, keepOf, planPays, problemServer, salesInChart } from "./derive";
import { fill, text } from "./format";
import { CardState, HealthBadge, Tiles, type Ui } from "./parts";
import { ServerDot } from "./StoresScreen";
import {
	type CardId,
	costCategories,
	type LoadStatus,
	type ServerKind,
	type StoreRecord,
	serverKinds,
	type Visit,
} from "./types";

/** A restart that a person started on this screen. */
export type Restart = { status: "restarting" | "restarted" | "failed"; at?: string; orders?: number };
export type Restarts = Partial<Record<ServerKind, Restart>>;

export type StorePageProps = {
	ui: Ui;
	store: StoreRecord;
	now: string;
	visits: readonly Visit[];
	restarts: Restarts;
	cards: Partial<Record<CardId, LoadStatus>>;
	/** Messages about the owner view, such as why it did not open. */
	notice?: { tone: "info" | "danger"; text: string };
	opening: boolean;
	onBack: () => void;
	onViewAsOwner: () => void;
	onRestart: (server: ServerKind) => void;
};

const DAY = 86_400_000;

/** One line that says how long a visit was. */
export function visitLength(ui: Ui, seconds: number) {
	return seconds < 60
		? ui.f.plural(ui.copy.seconds, Math.max(1, seconds))
		: ui.f.plural(ui.copy.minutes, Math.round(seconds / 60));
}

export function StorePage({
	ui,
	store,
	now,
	visits,
	restarts,
	cards,
	notice,
	opening,
	onBack,
	onViewAsOwner,
	onRestart,
}: StorePageProps) {
	const { copy, f, locale } = ui;
	const name = text(store.name, locale);
	const plan = text(store.plan.name, locale);
	const money = (value: number, digits = 0) => f.money(value, store.currency, digits);
	const health = healthOf(store);
	const down = problemServer(store);
	const restarted =
		serverKinds.find((kind) => restarts[kind]?.orders) ??
		serverKinds.find((kind) => restarts[kind]?.status === "restarted");
	const failed = serverKinds.some((kind) => restarts[kind]?.status === "failed");

	// A restart takes its button away, at the start in the list and at the end in the banner.
	// Do not let focus fall to the page.
	const problem = useRef<HTMLDivElement>(null);
	const wasRestarting = useRef(false);
	const busy = (kind: ServerKind) => store.servers[kind].state === "restarting";
	const restarting = serverKinds.some(busy);
	useEffect(() => {
		if (restarting === wasRestarting.current) return;
		wasRestarting.current = restarting;
		if (document.activeElement === document.body) problem.current?.focus();
	}, [restarting]);

	const banner = () => {
		let tone: "danger" | "success" | "warning";
		let title: string;
		let description: string;
		let action: ServerKind | undefined;
		if (down) {
			const since = store.servers[down].stoppedAt;
			tone = "danger";
			title = busy(down)
				? fill(copy.needs.restarting, { server: copy.serverNames[down] })
				: fill(copy.banner.downTitle, {
						server: copy.serverNames[down],
						time: since ? f.clock(since) : f.clock(now),
					});
			description = [
				store.waitingOrders ? f.plural(copy.waiting, store.waitingOrders) : "",
				down !== "web" && store.servers.web.state === "running" ? copy.banner.websiteUp : "",
			]
				.join(" ")
				.trim();
			if (busy(down) || store.servers[down].state === "stopped") action = down;
		} else if (restarted) {
			const run = restarts[restarted];
			tone = "success";
			title = [
				fill(copy.banner.upTitle, { server: copy.serverNames[restarted] }),
				run?.orders ? f.plural(copy.pickedUp, run.orders) : "",
			]
				.join(" ")
				.trim();
			description = fill(copy.banner.upText, { time: f.clock(run?.at ?? now) });
		} else if (health.key === "over") {
			tone = "warning";
			title = copy.banner.overTitle;
			description = fill(copy.banner.overText, {
				cost: money(costOf(store), 2),
				plan,
				pays: money(planPays(store)),
			});
		} else if (health.key === "ends") {
			tone = "warning";
			title = fill(copy.banner.trialTitle, { when: f.plural(copy.inDays, store.trialEndsInDays ?? 0) });
			description = store.trialNote ? text(store.trialNote, locale) : "";
		} else return null;
		return (
			// biome-ignore lint/a11y/useSemanticElements: a group that can take focus, not a form fieldset.
			<div ref={problem} role="group" aria-label={title} tabIndex={-1} data-focus-target="problem">
				<AlertBanner
					tone={tone}
					locale={locale}
					role="presentation"
					title={title}
					description={description || undefined}
					action={
						action && (
							<Button
								variant="soft"
								size="sm"
								pill
								aria-busy={busy(action) || undefined}
								aria-disabled={busy(action) || undefined}
								data-agent-confirm={fill(copy.serverCard.restartLabel, { server: copy.serverNames[action] })}
								onClick={() => action && !busy(action) && onRestart(action)}
							>
								{busy(action)
									? copy.banner.restarting
									: fill(copy.banner.restart, { server: copy.serverNames[action] })}
							</Button>
						)
					}
				/>
			</div>
		);
	};

	const end = Date.parse(now);
	const days = store.sales.daily;
	const hasSales = hasDailySales(store);
	const tile = copy.tiles;
	const planFoot =
		store.state === "active"
			? fill(copy.foots.planName, { plan })
			: store.state === "trial"
				? copy.foots.freeTrial
				: copy.foots.paused;

	return (
		<div className="super-admin__page">
			<div>
				<Button variant="ghost" size="sm" pill onClick={onBack}>
					<span className="super-admin__back">
						<Icon name="back" size={16} />
					</span>
					{copy.back}
				</Button>
			</div>
			<PageHeader
				headingLevel={ui.headingLevel}
				title={
					<>
						{name} <HealthBadge ui={ui} store={store} />
					</>
				}
				subtitle={fill(copy.storeSubtitle[store.state], {
					kind: copy.kinds[store.kind],
					city: text(store.city, locale),
					owner: text(store.owner.name, locale),
					plan,
					price: money(store.plan.price),
				})}
				actions={
					<Button pill size="md" aria-busy={opening || undefined} disabled={opening} onClick={onViewAsOwner}>
						{opening ? copy.opening : copy.viewAs}
					</Button>
				}
			/>
			{notice && <AlertBanner tone={notice.tone} locale={locale} title={notice.text} />}
			{banner()}
			{failed && <AlertBanner tone="danger" locale={locale} title={copy.restartFailed} />}
			<Tiles
				ui={ui}
				status={cards.totals}
				tiles={[
					{ label: tile.salesTotal, value: money(store.sales.total), foot: copy.foots.since },
					{
						label: tile.salesMonth,
						value: money(store.sales.month),
						foot: f.plural(copy.orders, store.sales.orders),
					},
					{ label: tile.planPays, value: money(planPays(store)), unit: copy.perMonth, foot: planFoot },
					{ label: tile.wePay, value: money(costOf(store), 2), foot: copy.foots.thisMonth },
					{
						label: tile.weKeep,
						value: money(keepOf(store), 2),
						foot: keepOf(store) < 0 ? copy.foots.loss : copy.foots.margin,
					},
				]}
			/>
			<div className="super-admin__row super-admin__row--wide-first">
				<Card
					title={copy.chart.title}
					subtitle={
						cards.sales || !hasSales ? undefined : fill(copy.chart.total, { amount: money(salesInChart(store)) })
					}
				>
					<CardState ui={ui} status={cards.sales}>
						{hasSales ? (
							<>
								<BarChart
									label={copy.chart.title}
									locale={locale}
									formatValue={(value) => money(value)}
									highlight={[days.length - 1, days.length - 1]}
									points={days.map((value, index) => ({
										label: f.date(end - (days.length - 1 - index) * DAY, { day: "numeric", month: "short" }),
										value,
									}))}
								/>
								<p className="super-admin__chart-note">
									{fill(copy.chart.note, { month: f.date(end, { month: "long" }) })}
								</p>
							</>
						) : (
							<EmptyState
								title={store.state === "paused" ? copy.chart.emptyTitle : copy.chart.noSalesTitle}
								description={store.state === "paused" ? copy.chart.emptyText : copy.chart.noSalesText}
							/>
						)}
					</CardState>
				</Card>
				<Card
					title={copy.costStore.title}
					subtitle={copy.costStore.subtitle}
					tabIndex={-1}
					data-focus-target="cost"
				>
					<CardState ui={ui} status={cards.storeCost}>
						<Bars
							locale={locale}
							rows={costCategories.map((category) => ({
								label: copy.categories[category],
								value: store.cost[category],
								display: money(store.cost[category], 2),
							}))}
						/>
						<p className="super-admin__foot">
							{fill(copy.costStore[store.state], {
								cost: money(costOf(store), 2),
								pays: money(planPays(store)),
							})}
						</p>
					</CardState>
				</Card>
			</div>
			<div className="super-admin__row super-admin__row--wide-last">
				<Card title={copy.serverCard.title}>
					<CardState ui={ui} status={cards.servers}>
						<ul className="super-admin__list">
							{serverKinds.map((kind) => {
								const server = store.servers[kind];
								const label = fill(down === kind ? copy.banner.restartFromList : copy.serverCard.restartLabel, {
									server: copy.serverNames[kind],
								});
								return (
									<li key={kind}>
										<span className="super-admin__item">
											<strong>{copy.servers[kind]}</strong>
											<span>
												{server.uptime === null || server.state === "off"
													? copy.serverCard.off
													: fill(copy.serverCard.uptime, { p: f.percent(server.uptime / 100, 2) })}
											</span>
										</span>
										<span className="super-admin__item-end">
											<ServerDot ui={ui} state={server.state} />
											{server.state === "stopped" && (
												<Button
													variant="soft"
													size="sm"
													pill
													aria-label={label}
													data-agent-confirm={label}
													onClick={() => onRestart(kind)}
												>
													{copy.serverCard.restart}
												</Button>
											)}
										</span>
										{restarts[kind]?.status === "failed" && (
											<p className="super-admin__problem">{copy.restartFailed}</p>
										)}
									</li>
								);
							})}
						</ul>
					</CardState>
				</Card>
				<Card title={copy.errorCard.title} count={cards.errors ? undefined : f.number(errorCount(store))}>
					<CardState ui={ui} status={cards.errors}>
						{store.errors.length ? (
							<ul className="super-admin__list">
								{store.errors.map((group) => {
									let note = "";
									if (group.server) {
										if (restarts[group.server]?.status === "restarted") note = copy.errorCard.ended;
										else if (store.servers[group.server].state !== "running") note = copy.errorCard.stillOn;
									}
									return (
										<li key={group.id}>
											<span className="super-admin__item">
												<strong>{text(group.what, locale)}</strong>
												<span>
													{fill(copy.errorCard.line, {
														where: text(group.where, locale),
														time: f.clock(group.lastSeen),
													})}
													{note}
												</span>
											</span>
											<span className="super-admin__count">{f.plural(copy.times, group.count)}</span>
										</li>
									);
								})}
							</ul>
						) : (
							<EmptyState title={copy.errorCard.noneTitle} description={copy.errorCard.noneText} />
						)}
					</CardState>
				</Card>
			</div>
			<Card title={copy.visits.title} flush={!cards.visits && visits.length > 0}>
				<CardState ui={ui} status={cards.visits}>
					{visits.length ? (
						<DataTable
							caption={fill(copy.visits.caption, { store: name })}
							columns={[
								{ key: "who", label: copy.log.who },
								{ key: "when", label: copy.log.when },
								{ key: "mode", label: copy.log.mode },
								{ key: "length", label: copy.log.length, align: "end" },
							]}
							rows={visits.map((visit) => ({
								id: visit.id,
								cells: {
									who: text(visit.admin, locale),
									when: f.when(visit.at),
									mode: copy.modes[visit.mode],
									length: visitLength(ui, visit.seconds),
								},
							}))}
						/>
					) : (
						<EmptyState title={copy.visits.noneTitle} description={copy.visits.noneText} />
					)}
				</CardState>
			</Card>
		</div>
	);
}
