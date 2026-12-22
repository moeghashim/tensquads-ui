"use client";

import { Badge, Card, DataTable, EmptyState, PageHeader } from "@tensquads/ui/react";
import { text } from "./format";
import { CardState, type Ui } from "./parts";
import { visitLength } from "./StorePage";
import type { LoadStatus, StoreRecord, Visit } from "./types";

export type AccessLogProps = {
	ui: Ui;
	stores: readonly StoreRecord[];
	visits: readonly Visit[];
	sample: boolean;
	status?: LoadStatus;
};

export function AccessLog({ ui, stores, visits, sample, status }: AccessLogProps) {
	const { copy, f, locale } = ui;
	return (
		<div className="super-admin__page">
			<PageHeader
				headingLevel={ui.headingLevel}
				title={copy.log.title}
				subtitle={copy.log.subtitle}
				meta={sample ? <Badge>{copy.sample}</Badge> : undefined}
			/>
			<Card flush={!status && visits.length > 0}>
				<CardState ui={ui} status={status}>
					{visits.length ? (
						<div className="super-admin__log">
							<DataTable
								caption={copy.log.title}
								columns={[
									{ key: "admin", label: copy.log.admin },
									{ key: "store", label: copy.log.store },
									{ key: "when", label: copy.log.when },
									{ key: "mode", label: copy.log.mode },
									{ key: "reason", label: copy.log.reason },
									{ key: "length", label: copy.log.length, align: "end" },
								]}
								rows={visits.map((visit) => {
									const store = stores.find((item) => item.id === visit.storeId);
									return {
										id: visit.id,
										cells: {
											admin: text(visit.admin, locale),
											store: store ? text(store.name, locale) : visit.storeId,
											when: f.when(visit.at),
											mode: copy.modes[visit.mode],
											reason: (
												<span className="super-admin__reason">
													{visit.reason ? text(visit.reason, locale) : copy.noReason}
												</span>
											),
											length: visitLength(ui, visit.seconds),
										},
									};
								})}
							/>
						</div>
					) : (
						<EmptyState title={copy.log.noneTitle} description={copy.log.noneText} />
					)}
				</CardState>
			</Card>
		</div>
	);
}
