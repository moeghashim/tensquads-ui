"use client";

import { Badge, Button, Card, EmptyState, Skeleton, StatTile, type StatTileProps } from "@tensquads/ui/react";
import type { Locale } from "@tensquads/ui/schemas";
import type { CSSProperties, ReactNode } from "react";
import { type SuperAdminCopy, superAdminCopy } from "./copy";
import { healthOf } from "./derive";
import { fill, formats } from "./format";
import type { LoadStatus, ServerKind, StoreRecord } from "./types";

export type Ui = {
	locale: Locale;
	copy: SuperAdminCopy;
	f: ReturnType<typeof formats>;
	/** The currency of totals over all stores. */
	currency: string;
	headingLevel: 1 | 2;
	onRetry?: () => void;
};

export function makeUi(locale: Locale, rest: Pick<Ui, "currency" | "headingLevel" | "onRetry">): Ui {
	return { locale, copy: superAdminCopy[locale], f: formats(locale), ...rest };
}

export function serverProblem(ui: Ui, store: StoreRecord, kind: ServerKind, now?: string) {
	const { copy, f } = ui;
	const server = copy.serverNames[kind];
	const { state, stoppedAt } = store.servers[kind];
	if (state === "restarting") return fill(copy.needs.restarting, { server });
	if (!stoppedAt) return fill(copy.needs.stoppedWithoutTime, { server });
	if (!now) return fill(copy.banner.downTitle, { server, time: f.clock(stoppedAt) });
	const minutes = Math.max(0, Math.round((Date.parse(now) - Date.parse(stoppedAt)) / 60_000));
	return fill(copy.needs.stopped, { server, ago: f.plural(copy.minutesAgo, minutes) });
}

export function healthLabel(ui: Ui, store: StoreRecord) {
	const { key } = healthOf(store);
	return fill(ui.copy.health[key], { when: ui.f.plural(ui.copy.inDays, store.trialEndsInDays ?? 0) });
}

export function HealthBadge({ ui, store }: { ui: Ui; store: StoreRecord }) {
	return <Badge tone={healthOf(store).tone}>{healthLabel(ui, store)}</Badge>;
}

/** The content of a card, or why it is not there. One card can fail while the others work. */
export function CardState({ ui, status, children }: { ui: Ui; status?: LoadStatus; children: ReactNode }) {
	const { state } = ui.copy;
	if (status === "loading") return <Skeleton className="super-admin__loading" lines={4} label={state.loading} />;
	if (status === "failed") {
		return (
			<EmptyState
				title={state.failedTitle}
				description={state.failedText}
				action={
					ui.onRetry && (
						<Button pill variant="soft" onClick={ui.onRetry}>
							{state.retry}
						</Button>
					)
				}
			/>
		);
	}
	return children;
}

/** Equal tiles. Every value has the size that the longest one needs. */
export function Tiles({ ui, status, tiles }: { ui: Ui; status?: LoadStatus; tiles: StatTileProps[] }) {
	if (status) {
		return (
			<Card>
				<CardState ui={ui} status={status}>
					{null}
				</CardState>
			</Card>
		);
	}
	const chars = Math.max(...tiles.map((tile) => Array.from(tile.value.replace(/\p{Cf}/gu, "")).length));
	return (
		<div className="super-admin__stats">
			{tiles.map((tile) => (
				<StatTile key={tile.label} {...tile} style={{ "--ts-stat-tile-chars": chars } as CSSProperties} />
			))}
		</div>
	);
}
