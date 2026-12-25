"use client";

import {
	ActivityFeed,
	AreaMap,
	type AreaMapPlace,
	Badge,
	Bars,
	Button,
	Card,
	DataTable,
	type DataTableColumn,
	type DataTableRow,
	EmptyState,
	HoursGrid,
	type HoursGridRow,
	InsightCard,
	ScatterPlot,
	type ScatterPlotPoint,
	SegmentedControl,
	SegmentedControlIndicator,
	SegmentedControlItem,
	Skeleton,
	StatTile,
	Switch,
	SwitchThumb,
	squadmateCharacterName,
} from "@tensquads/ui/react";
import type { Locale } from "@tensquads/ui/schemas";
import { useDeferredValue, useId, useMemo, useState } from "react";
import type { ResearchSnapshot } from "./build-progress";
import type { MenuKind } from "./data/menus";
import { AGENT_ROLES, COMMON_COPY, getPathDataset, type PriceFilter } from "./data/onboarding-data";
import type { FindingTravel } from "./finding-travel";
import {
	filterCompetitors,
	formatOnboardingDecimal,
	formatOnboardingNumber,
	formatOnboardingSar,
	resolveSelectedCompetitorId,
} from "./onboarding-logic";
import { StageStatus } from "./StageStatus";

export type ResearchPhase = "live" | "result";

export interface ResearchStageProps {
	readonly path: MenuKind;
	readonly locale: Locale;
	readonly phase: ResearchPhase;
	/** The shared research progress. The rail's `SearchActivity` reads the same snapshot. */
	readonly research: ResearchSnapshot;
	/** The travelling finding (D73): tiles that wait for their travel, and tiles that it just filled. */
	readonly travel?: FindingTravel;
	readonly onViewCompleted: () => void;
	readonly appliedGapIds: readonly string[];
	readonly onToggleGap: (gapId: string) => void;
	readonly onContinueToWebsite: () => void;
	readonly initialSelectedCompetitorId?: string | null;
}

export function ResearchStage({
	path,
	locale,
	phase,
	research,
	travel,
	onViewCompleted,
	appliedGapIds,
	onToggleGap,
	onContinueToWebsite,
	initialSelectedCompetitorId,
}: ResearchStageProps) {
	const dataset = getPathDataset(path);
	const copy = dataset.copy[locale];
	const common = COMMON_COPY[locale];
	const openNowId = useId();

	const [priceFilter, setPriceFilter] = useState<PriceFilter>("all");
	const [openNowOnly, setOpenNowOnly] = useState(false);
	const [selectedId, setSelectedId] = useState<string | null>(
		() => initialSelectedCompetitorId ?? dataset.competitors[0]?.id ?? null,
	);

	const filteredCompetitors = useMemo(
		() => filterCompetitors(dataset.competitors, { priceLevel: priceFilter, openNow: openNowOnly }),
		[dataset.competitors, priceFilter, openNowOnly],
	);

	// One render behind `phase` only when the live view becomes the report.
	const shownPhase = useDeferredValue(phase);

	const resolvedSelectedId = useMemo(
		() => resolveSelectedCompetitorId(filteredCompetitors, selectedId),
		[filteredCompetitors, selectedId],
	);

	if (phase === "live") {
		const machuLabel = `${squadmateCharacterName("machu", locale)} · ${AGENT_ROLES.machu?.[locale] ?? ""}`;

		return (
			<div
				className="ob-research"
				data-research-phase="live"
				data-research-state={research.done ? "done" : "searching"}
			>
				<div className="ob-page-head" data-ob-morph="head">
					<div>
						<StageStatus
							done={research.done}
							runningLabel={common.researchRunning}
							doneLabel={common.researchDone}
						/>
						<h1 className="ob-page-title">
							{copy.liveTitle} · {common.researchPriceLevel}
						</h1>
						<p className="ob-page-sub">{copy.liveSubtitle}</p>
					</div>
					<div className="ob-page-actions">
						<Button type="button" variant="outline" size="md" onClick={onViewCompleted}>
							{common.viewCompletedResearch}
						</Button>
					</div>
				</div>

				<div className="ts-stat-grid ob-research-stats">
					{copy.liveStats.map((stat, index) => {
						const landed = (research.statsLanded[index] ?? false) && !travel?.held.has(index);
						return (
							<StatTile
								key={stat.label}
								aria-live="off"
								data-ob-morph={`stat-${index}`}
								data-landed={landed}
								data-arrived={landed && travel?.arrived.has(index) ? "" : undefined}
								label={stat.label}
								value={landed ? formatOnboardingNumber(stat.target, locale) : "—"}
								delta={null}
								foot={stat.foot}
							/>
						);
					})}
				</div>

				{/* The place of the filter bar of the report, so the rows below do not move when it opens. */}
				<div className="ob-filter-bar" aria-hidden="true">
					<Skeleton variant="rect" width="min(100%, 20rem)" height="2.25rem" />
				</div>

				{/* The keys keep React from moving a live row into a row of the report. */}
				<div key="live-row" className="ob-grid-2">
					<ActivityFeed
						data-ob-morph="feed"
						heading={copy.liveFeedTitle}
						subtitle={machuLabel}
						squadmate="machu"
						animated={false}
						steps={research.feedSteps}
						locale={locale}
					/>

					<Card
						data-ob-morph="map"
						title={common.mapResolving}
						subtitle={`${dataset.districtLabel[locale]}${locale === "ar" ? "، " : " · "}${dataset.radiusLabel[locale]}`}
						actions={<Badge>{common.statusLoading}</Badge>}
					>
						<div className="ob-live-skels">
							<Skeleton variant="rect" height="10rem" />
							<Skeleton variant="text" width="65%" />
							<Skeleton variant="text" width="90%" />
							<Skeleton variant="text" width="76%" />
						</div>
					</Card>
				</div>

				{/* The next rows of the report, in their shape. */}
				<div key="live-charts" className="ob-grid-2">
					<Card title={copy.priceChartTitle} subtitle={copy.priceChartSubtitle}>
						<div className="ob-live-skels">
							{["88%", "72%", "94%", "64%", "80%"].map((width) => (
								<Skeleton key={width} variant="rect" width={width} height="1.5rem" />
							))}
						</div>
					</Card>
					<Card title={copy.scatterTitle} subtitle={copy.scatterSubtitle}>
						<div className="ob-live-skels">
							<Skeleton variant="rect" height="11.5rem" />
						</div>
					</Card>
				</div>

				<Card key="live-hours" title={copy.hoursTitle} subtitle={copy.hoursSubtitle} className="ob-section-card">
					<div className="ob-live-skels">
						{["92%", "70%", "84%", "60%"].map((width) => (
							<div key={width} className="ob-live-hours">
								<Skeleton variant="text" width="6rem" />
								<Skeleton variant="rect" width={width} height="1rem" />
							</div>
						))}
					</div>
				</Card>
			</div>
		);
	}

	const formattedTargetPrice = formatOnboardingSar(dataset.yourTargetPrice, locale);
	const resultStats = [
		{
			label: copy.statLabels.competitors,
			value: formatOnboardingNumber(dataset.competitors.length, locale),
			foot: copy.statLabels.competitorsFoot,
		},
		{
			label: copy.statLabels.reviews,
			value: formatOnboardingNumber(dataset.reviewCount, locale),
			foot: copy.statLabels.reviewsFoot,
		},
		{
			label: copy.statLabels.avgPrice,
			value: formatOnboardingSar(dataset.areaAvgPrice, locale),
			foot: locale === "ar" ? `سعرك المقترح ${formattedTargetPrice}` : `Your target ${formattedTargetPrice}`,
		},
		{
			label: copy.statLabels.gap,
			value: copy.statLabels.gapValue,
			foot:
				locale === "ar"
					? `${formatOnboardingNumber(0, locale)} من ${formatOnboardingNumber(dataset.competitors.length, locale)} مفتوح`
					: `${formatOnboardingNumber(0, locale)} of ${formatOnboardingNumber(dataset.competitors.length, locale)} open`,
		},
	];

	const mapPlaces: AreaMapPlace[] = filteredCompetitors.map((comp) => ({
		id: comp.id,
		number: comp.pin,
		name: comp[locale].name,
		lat: comp.lat,
		lng: comp.lng,
		details: {
			badge: comp[locale].priceLabel,
			facts: [
				{
					label: copy.detailSignature,
					value: `${comp[locale].signature}${locale === "ar" ? "، " : " · "}${formatOnboardingSar(comp.price, locale)}`,
				},
				{
					label: copy.detailReviews,
					value: `${formatOnboardingDecimal(comp.rating, locale, 1)} (${formatOnboardingNumber(comp.reviews, locale)})`,
				},
				{ label: copy.detailHours, value: comp[locale].hours },
			],
			notes: [
				{ label: copy.detailPraise, value: comp[locale].praise, tone: "success" },
				{ label: copy.detailComplaint, value: comp[locale].complaint, tone: "danger" },
			],
		},
	}));

	const tableColumns: DataTableColumn[] = [
		{ key: "name", label: copy.tableCols.name },
		{ key: "distance", label: copy.tableCols.distance },
		{ key: "rating", label: copy.tableCols.rating },
		{ key: "price", label: copy.tableCols.price, align: "end" },
		{ key: "hours", label: copy.tableCols.hours },
	];

	const tableRows: DataTableRow[] = filteredCompetitors.map((comp) => ({
		id: comp.id,
		cells: {
			name: (
				<div className="ob-table-name">
					<span className="ob-pin-num">{formatOnboardingNumber(comp.pin, locale)}</span>
					<div>
						<div>{comp[locale].name}</div>
						<div className="ob-table-sub">{comp[locale].signature}</div>
					</div>
				</div>
			),
			distance: `${formatOnboardingDecimal(comp.distanceKm, locale, 1)} ${locale === "ar" ? "كم" : "km"}`,
			rating: `${formatOnboardingDecimal(comp.rating, locale, 1)} (${formatOnboardingNumber(comp.reviews, locale)})`,
			price: formatOnboardingSar(comp.price, locale),
			hours: comp[locale].hours,
		},
	}));

	const priceBarsRows = [
		{
			label: copy.yourSpot,
			value: dataset.yourTargetPrice,
			display: formattedTargetPrice,
			highlight: true,
		},
		...filteredCompetitors.map((comp) => ({
			label: comp[locale].name,
			value: comp.price,
			display: formatOnboardingSar(comp.price, locale),
		})),
	];

	const targetPriceLegend =
		locale === "ar" ? `السعر المستهدف (${formattedTargetPrice})` : `Target price (${formattedTargetPrice})`;

	const scatterPoints: ScatterPlotPoint[] = filteredCompetitors.map((comp) => ({
		id: comp.id,
		label: comp[locale].name,
		x: comp.price,
		y: comp.rating,
		detail: `${comp[locale].signature}${locale === "ar" ? "، " : " · "}${comp[locale].hours}`,
	}));

	const hoursRows: readonly HoursGridRow[] = [
		...filteredCompetitors.map((comp) => ({
			id: comp.id,
			label: comp[locale].name,
			spans: [{ start: comp.openHour, end: comp.closeHour }],
		})),
		{
			id: "your-spot",
			label: copy.yourSpot,
			spans: [dataset.yourOpenSpan],
		},
	];

	const praiseRows = dataset.praiseThemes.map((theme) => ({
		label: theme[locale],
		value: theme.count,
		display: formatOnboardingNumber(theme.count, locale),
	}));

	const complaintRows = dataset.complaintThemes.map((theme) => ({
		label: theme[locale],
		value: theme.count,
		display: formatOnboardingNumber(theme.count, locale),
	}));

	const clearFilters = () => {
		setPriceFilter("all");
		setOpenNowOnly(false);
	};

	return (
		<div className="ob-research" data-research-phase="result">
			<div className="ob-page-head" data-ob-morph="head">
				<div>
					<StageStatus done runningLabel={common.researchRunning} doneLabel={common.researchDone} />
					<h1 className="ob-page-title">
						{copy.pageTitle} · {common.researchPriceLevel}
					</h1>
					<p className="ob-page-sub">{copy.pageSubtitle}</p>
				</div>
				<div className="ob-page-actions">
					<Button type="button" variant="outline" size="md" onClick={onContinueToWebsite}>
						{common.buildWebsite}
					</Button>
				</div>
			</div>

			<div className="ts-stat-grid ob-research-stats">
				{resultStats.map((stat, index) => (
					<StatTile
						key={stat.label}
						aria-live="off"
						data-ob-morph={`stat-${index}`}
						label={stat.label}
						value={stat.value}
						delta={null}
						foot={stat.foot}
					/>
				))}
			</div>

			<div className="ob-filter-bar">
				<SegmentedControl
					aria-label={common.filterPriceLabel}
					value={priceFilter}
					onValueChange={(value) => {
						if (value === "all" || value === "budget" || value === "mid" || value === "premium") {
							setPriceFilter(value);
						}
					}}
				>
					<SegmentedControlIndicator />
					<SegmentedControlItem value="all">{copy.filterAll}</SegmentedControlItem>
					<SegmentedControlItem value="budget">{copy.filterBudget}</SegmentedControlItem>
					<SegmentedControlItem value="mid">{copy.filterMid}</SegmentedControlItem>
					<SegmentedControlItem value="premium">{copy.filterPremium}</SegmentedControlItem>
				</SegmentedControl>

				<div className="ob-toggle-pill">
					<label htmlFor={openNowId}>{copy.filterOpenNow}</label>
					<Switch
						id={openNowId}
						aria-label={copy.filterOpenNow}
						checked={openNowOnly}
						onCheckedChange={setOpenNowOnly}
					>
						<SwitchThumb />
					</Switch>
				</div>
			</div>

			<div className="ob-grid-2">
				<Card
					data-ob-morph="map"
					title={copy.mapTitle}
					subtitle={copy.mapSubtitle}
					count={formatOnboardingNumber(filteredCompetitors.length, locale)}
				>
					<AreaMap
						label={`${copy.mapLabel}${locale === "ar" ? " في " : " in "}${dataset.districtLabel[locale]}`}
						status={`${dataset.districtLabel[locale]}${locale === "ar" ? "، " : ", "}${dataset.radiusLabel[locale]}`}
						spot={{ ...dataset.spot, label: copy.yourSpot }}
						radiusKm={dataset.radiusKm}
						places={mapPlaces}
						selectedId={resolvedSelectedId}
						onSelectedChange={(id) => {
							if (id) setSelectedId(id);
						}}
						locale={locale}
					/>
				</Card>

				<Card data-ob-morph="feed" title={copy.tableTitle} subtitle={copy.mapSubtitle} flush>
					{filteredCompetitors.length === 0 ? (
						<EmptyState
							title={common.noMatchingCompetitors}
							description={copy.mapSubtitle}
							action={
								<Button type="button" variant="soft" size="sm" onClick={clearFilters}>
									{common.clearFilters}
								</Button>
							}
						/>
					) : (
						<div className="ob-table-scroll">
							<DataTable
								caption={copy.tableCaption}
								columns={tableColumns}
								rows={tableRows}
								selectedId={resolvedSelectedId ?? undefined}
								onRowSelect={(id) => setSelectedId(id)}
							/>
						</div>
					)}
				</Card>
			</div>

			{/* The cards below the fold render right after the change, so it stays a short task. */}
			{shownPhase === phase ? (
				<>
					<div className="ob-grid-2">
						<Card title={copy.priceChartTitle} subtitle={copy.priceChartSubtitle}>
							<Bars
								rows={priceBarsRows}
								target={{ value: dataset.yourTargetPrice, label: targetPriceLegend }}
								locale={locale}
							/>
						</Card>

						<Card title={copy.scatterTitle} subtitle={copy.scatterSubtitle}>
							<ScatterPlot
								points={scatterPoints}
								xLabel={copy.scatterXLabel}
								yLabel={copy.scatterYLabel}
								xDomain={dataset.priceDomain}
								yDomain={[3.6, 5.0]}
								formatX={(value) => formatOnboardingSar(value, locale)}
								formatY={(value) => formatOnboardingDecimal(value, locale, 1)}
								highlight={{
									x: dataset.yourTargetPrice,
									y: dataset.yourTargetRating,
									label: copy.yourSpot,
								}}
								selectedId={resolvedSelectedId}
								onSelectedChange={(id) => {
									if (id) setSelectedId(id);
								}}
								label={copy.scatterTitle}
								locale={locale}
							/>
						</Card>
					</div>

					<Card title={copy.hoursTitle} subtitle={copy.hoursSubtitle} className="ob-section-card">
						<HoursGrid
							caption={copy.hoursCaption}
							startHour={dataset.hoursStart}
							endHour={dataset.hoursEnd}
							rows={hoursRows}
							highlightedRowId="your-spot"
							gap={{
								start: dataset.hoursGap.start,
								end: dataset.hoursGap.end,
								label: dataset.hoursGap.label[locale],
							}}
							locale={locale}
						/>
					</Card>

					<Card title={copy.themesTitle} subtitle={copy.themesSubtitle} className="ob-section-card">
						<div className="ob-themes-cols">
							<div>
								<h3 className="ob-theme-group-title">{copy.praiseHeading}</h3>
								<Bars rows={praiseRows} locale={locale} />
							</div>
							<div>
								<h3 className="ob-theme-group-title">{copy.complaintHeading}</h3>
								<Bars rows={complaintRows} locale={locale} />
							</div>
						</div>
					</Card>

					<div className="ob-gaps-head">
						<h2 className="ob-gaps-title">{copy.gapsTitle}</h2>
						<p className="ob-gaps-sub">{copy.gapsSubtitle}</p>
					</div>

					<div className="ob-grid-3">
						{dataset.gaps.map((gap) => {
							const applied = appliedGapIds.includes(gap.id);
							const localized = gap[locale];
							return (
								<InsightCard
									key={gap.id}
									title={localized.title}
									finding={localized.body}
									squadmate="machu"
									actionLabel={copy.useThis}
									appliedLabel={copy.usedLabel}
									applied={applied}
									onAppliedChange={() => onToggleGap(gap.id)}
									locale={locale}
								/>
							);
						})}
					</div>
				</>
			) : null}
		</div>
	);
}
