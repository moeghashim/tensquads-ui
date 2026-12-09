"use client";

import {
	Badge,
	Button,
	Card,
	CompetitorMap,
	type CompetitorMapPlace,
	DataTable,
	type DataTableColumn,
	type DataTableRow,
	EmptyState,
	HoursGrid,
	type HoursGridRow,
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
import { useEffect, useId, useMemo, useState } from "react";
import type { MenuKind } from "./data/menus.js";
import {
	AGENT_ROLES,
	COMMON_COPY,
	type CompetitorRecord,
	getPathDataset,
	type PathDataset,
	type PriceFilter,
} from "./data/onboarding-data.js";
import { OnboardingIcon } from "./onboarding-icons.js";
import {
	filterCompetitors,
	formatOnboardingDecimal,
	formatOnboardingNumber,
	formatOnboardingSar,
	prefersReducedMotion,
	resolveSelectedCompetitorId,
} from "./onboarding-logic.js";

export type ResearchPhase = "live" | "result";

export interface ResearchStageProps {
	readonly path: MenuKind;
	readonly locale: Locale;
	readonly phase: ResearchPhase;
	readonly onPhaseChange: (phase: ResearchPhase) => void;
	readonly appliedGapIds: readonly string[];
	readonly onToggleGap: (gapId: string) => void;
	readonly onContinueToWebsite: () => void;
	readonly initialSelectedCompetitorId?: string | null;
}

const LIVE_TICK_TOTAL = 10;

function PriceRatingScatter({
	dataset,
	competitors,
	selectedId,
	onSelect,
	locale,
}: {
	readonly dataset: PathDataset;
	readonly competitors: readonly CompetitorRecord[];
	readonly selectedId: string | null;
	readonly onSelect: (id: string) => void;
	readonly locale: Locale;
}) {
	const copy = dataset.copy[locale];
	const planDescriptionId = useId();
	const planPrice = formatOnboardingSar(dataset.yourTargetPrice, locale);
	const planRating = formatOnboardingDecimal(dataset.yourTargetRating, locale, 2);
	const planDescription =
		locale === "ar" ? `خطتك: ${planPrice} بتقييم ${planRating}` : `Your plan: ${planPrice} at a ${planRating} rating`;
	const [minPrice, maxPrice] = dataset.priceDomain;
	const xPos = (price: number) => 46 + ((price - minPrice) / (maxPrice - minPrice)) * 368;
	const yPos = (rating: number) => 186 - ((rating - 3.6) / (5.0 - 3.6)) * 162;

	const youX = xPos(dataset.yourTargetPrice);
	const youY = yPos(dataset.yourTargetRating);

	return (
		<section
			className="ob-scatter-wrap"
			dir="ltr"
			aria-label={copy.scatterTitle}
			aria-describedby={planDescriptionId}
		>
			<p id={planDescriptionId} className="ob-sr-only">
				{planDescription}
			</p>
			<svg className="ob-scatter-svg" viewBox="0 0 440 226" aria-hidden="true">
				{[3.8, 4.2, 4.6, 5.0].map((rating) => {
					const y = yPos(rating);
					return (
						<g key={rating}>
							<line x1="46" y1={y} x2="414" y2={y} className="ob-scatter-grid" />
							<text x="38" y={y + 4} textAnchor="end" className="ob-scatter-axis">
								{formatOnboardingDecimal(rating, locale, 1)}
							</text>
						</g>
					);
				})}
				{dataset.priceTicks.map((price) => {
					const x = xPos(price);
					return (
						<g key={price}>
							<line x1={x} y1="24" x2={x} y2="186" className="ob-scatter-grid" />
							<text x={x} y="206" textAnchor="middle" className="ob-scatter-axis">
								{formatOnboardingNumber(price, locale)}
							</text>
						</g>
					);
				})}

				<circle cx={youX} cy={youY} r="11" className="ob-scatter-you" />
				<circle cx={youX} cy={youY} r="16" className="ob-scatter-you-ring" />
				<text x={youX} y={youY - 21} textAnchor="middle" className="ob-scatter-label">
					{copy.yourSpot}
				</text>
			</svg>

			{competitors.map((comp) => {
				const cxPct = (xPos(comp.price) / 440) * 100;
				const cyPct = (yPos(comp.rating) / 226) * 100;
				const selected = comp.id === selectedId;
				const price = formatOnboardingSar(comp.price, locale);
				const rating = formatOnboardingDecimal(comp.rating, locale, 1);
				const label =
					locale === "ar"
						? `${formatOnboardingNumber(comp.pin, locale)}، ${comp[locale].name}، ${price}، التقييم ${rating}`
						: `${formatOnboardingNumber(comp.pin, locale)}, ${comp[locale].name}, ${price}, rating ${rating}`;
				return (
					<button
						key={comp.id}
						type="button"
						className="ob-scatter-pin"
						data-selected={selected ? "true" : "false"}
						aria-pressed={selected}
						aria-label={label}
						style={{
							insetInlineStart: `${cxPct.toFixed(2)}%`,
							insetBlockStart: `${cyPct.toFixed(2)}%`,
						}}
						onClick={() => onSelect(comp.id)}
					>
						{formatOnboardingNumber(comp.pin, locale)}
					</button>
				);
			})}
		</section>
	);
}

export function ResearchStage({
	path,
	locale,
	phase,
	onPhaseChange,
	appliedGapIds,
	onToggleGap,
	onContinueToWebsite,
	initialSelectedCompetitorId,
}: ResearchStageProps) {
	const dataset = getPathDataset(path);
	const copy = dataset.copy[locale];
	const common = COMMON_COPY[locale];
	const openNowId = useId();

	const [tickStep, setTickStep] = useState<number>(() => (prefersReducedMotion() ? LIVE_TICK_TOTAL : 1));
	const [priceFilter, setPriceFilter] = useState<PriceFilter>("all");
	const [openNowOnly, setOpenNowOnly] = useState(false);
	const [selectedId, setSelectedId] = useState<string | null>(
		() => initialSelectedCompetitorId ?? dataset.competitors[0]?.id ?? null,
	);

	// Deterministic ticking counts for the live research feed; reduced motion resolves immediately.
	useEffect(() => {
		if (phase !== "live") return;
		if (prefersReducedMotion()) {
			setTickStep(LIVE_TICK_TOTAL);
			onPhaseChange("result");
			return;
		}
		setTickStep(1);
		let current = 1;
		const timer = window.setInterval(() => {
			current += 1;
			setTickStep(Math.min(LIVE_TICK_TOTAL, current));
			if (current >= LIVE_TICK_TOTAL + 2) {
				window.clearInterval(timer);
				onPhaseChange("result");
			}
		}, 180);
		return () => window.clearInterval(timer);
	}, [phase, onPhaseChange]);

	const filteredCompetitors = useMemo(
		() => filterCompetitors(dataset.competitors, { priceLevel: priceFilter, openNow: openNowOnly }),
		[dataset.competitors, priceFilter, openNowOnly],
	);

	const resolvedSelectedId = useMemo(
		() => resolveSelectedCompetitorId(filteredCompetitors, selectedId),
		[filteredCompetitors, selectedId],
	);

	if (phase === "live") {
		const ratio = 0.55 + (tickStep / LIVE_TICK_TOTAL) * 0.45;
		const machuLabel = `${squadmateCharacterName("machu", locale)} · ${AGENT_ROLES.machu?.[locale] ?? ""}`;

		return (
			<div className="ob-research" data-research-phase="live">
				<div className="ob-page-head">
					<div>
						<h1 className="ob-page-title">
							{copy.liveTitle} · {common.researchPriceLevel}
						</h1>
						<p className="ob-page-sub">{copy.liveSubtitle}</p>
					</div>
					<div className="ob-page-actions">
						<Button type="button" variant="solid" size="md" onClick={() => onPhaseChange("result")}>
							{common.viewCompletedResearch}
						</Button>
					</div>
				</div>

				<div className="ts-stat-grid ob-research-stats">
					{copy.liveStats.map((stat) => {
						const liveVal = Math.max(1, Math.round(stat.target * ratio));
						return (
							<StatTile
								key={stat.label}
								label={stat.label}
								value={formatOnboardingNumber(liveVal, locale)}
								delta={stat.tone === "success" ? { text: stat.delta, tone: "positive" } : null}
								foot={stat.tone === "neutral" ? stat.delta : undefined}
							/>
						);
					})}
				</div>

				<div className="ob-grid-2">
					<Card
						title={copy.liveFeedTitle}
						subtitle={machuLabel}
						actions={<Badge tone="info">{common.statusRunning}</Badge>}
					>
						<div className="ob-feed-list">
							{dataset.liveSteps.map((step, index) => {
								const status =
									index === 0 || tickStep >= LIVE_TICK_TOTAL
										? "done"
										: index <= Math.ceil((tickStep / LIVE_TICK_TOTAL) * 3)
											? "running"
											: "queued";
								const stepCount =
									status === "done"
										? step.count
										: status === "running"
											? Math.max(1, Math.round(step.count * ratio))
											: Math.max(1, Math.round(step.count * 0.35));
								const iconName = status === "done" ? "check" : status === "running" ? "clock" : "more";
								const localized = step[locale];
								return (
									<div key={step.id} className="ob-feed-row" data-step-status={status}>
										<span className={`ob-feed-status ob-feed-status--${status}`}>
											<OnboardingIcon name={iconName} size={12} />
										</span>
										<div className="ob-feed-body">
											<div className="ob-feed-text">{localized.text}</div>
											<div className="ob-feed-meta">{localized.source}</div>
										</div>
										<div className="ob-feed-count">
											{formatOnboardingNumber(stepCount, locale)} {localized.unit}
										</div>
									</div>
								);
							})}
						</div>
					</Card>

					<Card
						title={common.mapResolving}
						subtitle={`${dataset.districtLabel[locale]} · ${dataset.radiusLabel[locale]}`}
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

				<div className="ob-grid-3">
					{[0, 1, 2].map((slot) => (
						<Card key={slot} title={copy.gapsTitle}>
							<div className="ob-live-skels">
								<Skeleton variant="text" width="45%" />
								<Skeleton variant="text" width="85%" />
								<Skeleton variant="rect" height="3.25rem" />
							</div>
						</Card>
					))}
				</div>
			</div>
		);
	}

	const mapPlaces: CompetitorMapPlace[] = filteredCompetitors.map((comp) => ({
		id: comp.id,
		number: comp.pin,
		name: comp[locale].name,
		position: { x: comp.x, y: comp.y },
		details: {
			badge: comp[locale].priceLabel,
			facts: [
				{
					label: copy.detailSignature,
					value: `${comp[locale].signature} · ${formatOnboardingSar(comp.price, locale)}`,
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

	const priceRows = [
		{ id: "your-spot", name: copy.yourSpot, price: dataset.yourTargetPrice, isYou: true },
		...filteredCompetitors.map((comp) => ({
			id: comp.id,
			name: comp[locale].name,
			price: comp.price,
			isYou: false,
		})),
	];

	const maxPrice = Math.max(dataset.yourTargetPrice, ...dataset.competitors.map((comp) => comp.price), 1);
	const targetPct = (dataset.yourTargetPrice / maxPrice) * 100;
	const yourPlanLegend =
		locale === "ar"
			? `خطتك (${formatOnboardingSar(dataset.yourTargetPrice, locale)})`
			: `Your plan (${formatOnboardingSar(dataset.yourTargetPrice, locale)})`;
	const competitorsLegend = locale === "ar" ? "المنافسون" : "Competitors";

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

	const maxThemeCount = Math.max(
		...dataset.praiseThemes.map((t) => t.count),
		...dataset.complaintThemes.map((t) => t.count),
		1,
	);

	const clearFilters = () => {
		setPriceFilter("all");
		setOpenNowOnly(false);
	};

	return (
		<div className="ob-research" data-research-phase="result">
			<div className="ob-page-head">
				<div>
					<h1 className="ob-page-title">
						{copy.pageTitle} · {common.researchPriceLevel}
					</h1>
					<p className="ob-page-sub">{copy.pageSubtitle}</p>
				</div>
				<div className="ob-page-actions">
					<Button type="button" variant="solid" size="md" onClick={onContinueToWebsite}>
						{common.buildWebsite}
					</Button>
				</div>
			</div>

			<div className="ts-stat-grid ob-research-stats">
				{copy.stats.map((stat) => (
					<StatTile
						key={stat.label}
						label={stat.label}
						value={stat.value}
						delta={stat.tone === "success" ? { text: stat.delta, tone: "positive" } : null}
						foot={stat.tone === "neutral" ? stat.delta : undefined}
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
					title={copy.mapTitle}
					subtitle={copy.mapSubtitle}
					count={formatOnboardingNumber(filteredCompetitors.length, locale)}
				>
					<CompetitorMap
						areaLabel={dataset.districtLabel[locale]}
						radius={dataset.radiusLabel[locale]}
						spot={{ position: { x: 50, y: 50 }, label: copy.yourSpot }}
						places={mapPlaces}
						selectedId={resolvedSelectedId}
						onSelectedChange={(id) => {
							if (id) setSelectedId(id);
						}}
						locale={locale}
					/>
				</Card>

				<Card title={copy.tableTitle} subtitle={copy.mapSubtitle} flush>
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

			<div className="ob-grid-2">
				<Card title={copy.priceChartTitle} subtitle={copy.priceChartSubtitle}>
					<ul className="ob-price-list" aria-label={copy.priceChartTitle}>
						{priceRows.map((row) => {
							const widthPct = (row.price / maxPrice) * 100;
							const priceText = formatOnboardingSar(row.price, locale);
							const itemLabel = locale === "ar" ? `${row.name}، ${priceText}` : `${row.name}, ${priceText}`;
							return (
								<li key={row.id} className="ob-price-row" aria-label={itemLabel}>
									<span className="ob-price-row__label">{row.name}</span>
									<div className="ob-price-row__track" aria-hidden="true">
										<div
											className={
												row.isYou ? "ob-price-row__fill ob-price-row__fill--you" : "ob-price-row__fill"
											}
											style={{ inlineSize: `${widthPct.toFixed(1)}%` }}
										/>
										<span
											className="ob-price-row__target"
											style={{ insetInlineStart: `${targetPct.toFixed(1)}%` }}
										/>
									</div>
									<span className="ob-price-row__val">{priceText}</span>
								</li>
							);
						})}
					</ul>
					<div className="ob-price-legend">
						<span className="ob-price-legend__item">
							<span className="ob-price-legend__swatch ob-price-legend__swatch--you" aria-hidden="true" />
							{yourPlanLegend}
						</span>
						<span className="ob-price-legend__item">
							<span className="ob-price-legend__swatch" aria-hidden="true" />
							{competitorsLegend}
						</span>
						<span className="ob-price-legend__item">
							<span className="ob-price-legend__swatch ob-price-legend__swatch--target" aria-hidden="true" />
							{copy.yourSpot}
						</span>
					</div>
				</Card>

				<Card title={copy.scatterTitle} subtitle={copy.scatterSubtitle}>
					<PriceRatingScatter
						dataset={dataset}
						competitors={filteredCompetitors}
						selectedId={resolvedSelectedId}
						onSelect={(id) => setSelectedId(id)}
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
						<div className="ob-theme-list">
							{dataset.praiseThemes.map((theme) => (
								<div key={theme.id} className="ob-theme-row">
									<div className="ob-theme-row__top">
										<span className="ob-theme-quote">{theme[locale]}</span>
										<span className="ob-theme-count">{formatOnboardingNumber(theme.count, locale)}</span>
									</div>
									<div className="ob-theme-bar" aria-hidden="true">
										<div
											className="ob-theme-bar__fill"
											style={{ inlineSize: `${Math.round((theme.count / maxThemeCount) * 100)}%` }}
										/>
									</div>
								</div>
							))}
						</div>
					</div>
					<div>
						<h3 className="ob-theme-group-title">{copy.complaintHeading}</h3>
						<div className="ob-theme-list">
							{dataset.complaintThemes.map((theme) => (
								<div key={theme.id} className="ob-theme-row">
									<div className="ob-theme-row__top">
										<span className="ob-theme-quote">{theme[locale]}</span>
										<span className="ob-theme-count">{formatOnboardingNumber(theme.count, locale)}</span>
									</div>
									<div className="ob-theme-bar" aria-hidden="true">
										<div
											className="ob-theme-bar__fill ob-theme-bar__fill--complaint"
											style={{ inlineSize: `${Math.round((theme.count / maxThemeCount) * 100)}%` }}
										/>
									</div>
								</div>
							))}
						</div>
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
						<article
							key={gap.id}
							className="ob-gap-card"
							data-gap-id={gap.id}
							data-applied={applied ? "true" : "false"}
						>
							<div className="ob-gap-card__badges">
								<Badge tone="info">{localized.badge}</Badge>
								{applied ? (
									<Badge tone="success">
										<OnboardingIcon name="check" size={12} />
										{copy.usedLabel}
									</Badge>
								) : null}
							</div>
							<h3 className="ob-gap-card__title">{localized.title}</h3>
							<p className="ob-gap-card__body">{localized.body}</p>
							<div className="ob-gap-card__foot">
								<Button
									type="button"
									size="sm"
									variant={applied ? "soft" : "solid"}
									aria-pressed={applied}
									onClick={() => onToggleGap(gap.id)}
								>
									{applied ? <OnboardingIcon name="check" size={13} /> : null}
									{applied ? copy.usedLabel : copy.useThis}
								</Button>
							</div>
						</article>
					);
				})}
			</div>
		</div>
	);
}
