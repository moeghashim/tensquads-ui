"use client";

import { type ComponentProps, type ReactNode, useEffect, useId, useRef, useState } from "react";
import { Icon } from "../../icons/Icon.js";
import type { Locale } from "../../schemas/index.js";
import type { CompetitorReportData } from "../../schemas/report.js";
import { AreaMap } from "../AreaMap/AreaMap.js";
import { findAreaGap } from "../AreaMap/gap.js";
import { distanceKm, isPoint } from "../AreaMap/geo.js";
import type { AreaMapPlace } from "../AreaMap/types.js";
import { AskBar } from "../AskBar/AskBar.js";
import { Bars } from "../Bars/Bars.js";
import { Button } from "../Button/Button.js";
import { Card } from "../Card/Card.js";
import { Citation } from "../Citation/Citation.js";
import { DataTable, type DataTableColumn } from "../DataTable/DataTable.js";
import { HoursGrid, type HoursSpan } from "../HoursGrid/HoursGrid.js";
import { InsightCard } from "../InsightCard/InsightCard.js";
import { PageHeader } from "../PageHeader/PageHeader.js";
import { ScatterPlot } from "../ScatterPlot/ScatterPlot.js";
import { Squadmate } from "../Squadmate/Squadmate.js";
import { closedTimes, gridGap, gridHours, isAllDay } from "./facts.js";
import { checkedOn, closedSentence, gapSentence, priceAxis, range, reviewsRead, subtitle, TEXT } from "./text.js";

export type CompetitorReportProps = Omit<ComponentProps<"div">, "children"> & {
	report: CompetitorReportData;
	locale?: Locale;
	onBack?: () => void;
	onAsk?: (question: string) => void;
	// biome-ignore lint/suspicious/noConfusingVoidType: The same handler shape as InsightCard.
	onAction?: (actionId: string) => void | boolean | Promise<void | boolean>;
	appliedActionIds?: readonly string[];
	onCheckAgain?: () => void;
	onPrint?: () => void;
	actions?: ReactNode;
};

type Place = CompetitorReportData["places"][number];

const webLink = (url: string | undefined) => (url && /^https?:\/\//i.test(url) ? url : undefined);

/** While the browser prints, the page is light and has the title of the report, which names the PDF file. */
function usePrintView(title: string, root: { current: HTMLDivElement | null }) {
	useEffect(() => {
		let restore: (() => void) | undefined;
		const before = () => {
			restore?.();
			const previous = document.title;
			document.title = title;
			const themed = [document.documentElement, root.current].filter((node) => node !== null);
			const themes = themed.map((node) => node.getAttribute("data-theme"));
			for (const node of themed) node.setAttribute("data-theme", "light");
			restore = () => {
				document.title = previous;
				for (const [index, node] of themed.entries()) {
					const theme = themes[index];
					if (theme === null || theme === undefined) node.removeAttribute("data-theme");
					else node.setAttribute("data-theme", theme);
				}
				restore = undefined;
			};
		};
		const after = () => restore?.();
		// Before the parts of the page, so that the map reads the light colors when it draws for print.
		const first = { capture: true };
		window.addEventListener("beforeprint", before, first);
		window.addEventListener("afterprint", after, first);
		return () => {
			window.removeEventListener("beforeprint", before, first);
			window.removeEventListener("afterprint", after, first);
			restore?.();
		};
	}, [title, root]);
}

export function CompetitorReport(props: CompetitorReportProps) {
	return <ReportView key={props.report.id} {...props} />;
}

function ReportView({
	report,
	locale = "en",
	onBack,
	onAsk,
	onAction,
	appliedActionIds,
	onCheckAgain,
	onPrint,
	actions,
	className,
	...rest
}: CompetitorReportProps) {
	const text = TEXT[locale];
	const id = useId();
	const root = useRef<HTMLDivElement>(null);
	usePrintView(report.title, root);
	const [chosen, setChosen] = useState<string | null>(null);

	const { places, owner, currency } = report;
	const selectedId = places.some((item) => item.id === chosen) ? chosen : (places[0]?.id ?? null);

	const tag = locale === "ar" ? "ar-EG-u-nu-arab" : "en-US";
	const number = (value: number, digits: Intl.NumberFormatOptions = { maximumFractionDigits: 2 }) =>
		new Intl.NumberFormat(tag, digits).format(value);
	const stars = (value: number) => number(value, { minimumFractionDigits: 1, maximumFractionDigits: 2 });
	const distanceLabel = (value: number) => {
		const amount =
			value > 0 && value < 0.01 ? `<${number(0.01)}` : number(value, { maximumFractionDigits: value < 1 ? 2 : 1 });
		return `${amount} ${text.km}`;
	};
	const two = (value: number) => number(value, { minimumIntegerDigits: 2, useGrouping: false });
	const time = (minute: number) => `${two(Math.floor(minute / 60) % 24)}:${two(minute % 60)}`;
	// Whole amounts show no cents.
	const money = (value: number) =>
		number(value, {
			style: "currency",
			currency,
			minimumFractionDigits: Number.isInteger(value) ? 0 : undefined,
			maximumFractionDigits: 20,
		});
	const symbol = currency
		? (new Intl.NumberFormat(tag, { style: "currency", currency })
				.formatToParts(0)
				.find((part) => part.type === "currency")
				?.value.replace(/[\u061c\u200e\u200f]/g, "") ?? currency)
		: "";
	const date = new Intl.DateTimeFormat(locale === "ar" ? tag : "en-GB", {
		day: "numeric",
		month: "long",
		year: "numeric",
		timeZone: "UTC",
	}).format(new Date(`${report.checkedAt}T00:00:00Z`));

	const point = (item: { lat?: number; lng?: number } | undefined) => {
		const at = { lat: item?.lat ?? Number.NaN, lng: item?.lng ?? Number.NaN };
		return isPoint(at) ? at : null;
	};
	const spot = point(owner);
	const distance = (item: Place) => {
		const at = point(item);
		return spot && at ? distanceKm(spot, at) : undefined;
	};
	const { radiusKm } = report;
	const radius =
		radiusKm !== undefined && places.some((item) => (distance(item) ?? 0) > radiusKm) ? undefined : radiusKm;

	const radiusLabel = radius === undefined ? undefined : radius < 0.005 ? `<${number(0.01)}` : number(radius);
	const onMap: AreaMapPlace[] = places.flatMap((item, index) => {
		const at = point(item);
		return at ? [{ id: item.id, number: index + 1, name: item.name, ...at }] : [];
	});
	const mapShows = spot !== null && onMap.length > 0;
	// A place without coordinates could be in the gap, so then the page does not claim one.
	const gap =
		spot && onMap.length === places.length && onMap.length >= 2
			? findAreaGap({ spot, places: onMap, radiusKm: radius })
			: null;

	const priced = places.flatMap((item) =>
		item.price !== undefined && item.rating !== undefined
			? [{ ...item, price: item.price, rating: item.rating }]
			: [],
	);
	const chartShows = priced.length >= 3 && currency !== undefined;
	const you =
		owner?.price !== undefined && owner.rating !== undefined
			? { x: owner.price, y: owner.rating, label: text.you }
			: null;
	const lowest = Math.min(...priced.map((item) => item.rating), you?.y ?? 5);

	const tallies = (
		[
			[text.complaints, report.complaints],
			[text.praise, report.praise],
		] as const
	).flatMap(([title, rows]) => (rows && rows.length >= 2 ? [{ title, rows }] : []));

	const timed = places.flatMap((item) => (item.hours ? [{ ...item, hours: item.hours }] : []));
	const hoursShow = timed.length >= 2;
	const ownerRow = places.some((item) => item.id === "ts-owner") ? "ts-report-owner" : "ts-owner";
	const gridRows = [
		...timed.map((item) => ({ id: item.id, label: item.name, spans: item.hours })),
		...(owner?.hours ? [{ id: ownerRow, label: text.yourShop, spans: owner.hours }] : []),
	];
	const closed = hoursShow ? closedTimes(timed.map((item) => item.hours)) : [];
	const hoursSubtitle =
		closed.length > 0
			? closedSentence(locale, {
					times:
						closed[0]!.length === 24 * 60
							? "day"
							: closed.map((item) =>
									range(locale, time(item.start), time((item.start + item.length) % (24 * 60))),
								),
					known: timed.length,
					total: places.length,
					count: number(timed.length),
					day: report.hoursDay,
				})
			: report.hoursDay;
	const marked = gridGap(closed);

	const missing = <span className="ts-competitor-report__missing">{text.notFound}</span>;
	const spans = (hours: readonly HoursSpan[]) =>
		hours.length === 0
			? text.closed
			: hours.some(isAllDay)
				? text.allDay
				: hours.map((span, index) => (
						<span key={`${span.start}-${span.end}`}>
							{index > 0 ? text.list : null}
							<bdi dir="ltr" className="ts-competitor-report__range">
								{time(Math.round(span.start * 60))} – {time(Math.round(span.end * 60) % (24 * 60))}
							</bdi>
						</span>
					));

	type Column = DataTableColumn & { has: (item: Place) => boolean; cell: (item: Place, index: number) => ReactNode };
	const columns: Column[] = [
		{
			key: "number",
			label: text.number,
			align: "end",
			has: () => true,
			cell: (_, index) => number(index + 1),
		},
		{ key: "name", label: text.place, has: () => true, cell: (item) => <bdi>{item.name}</bdi> },
		{
			key: "distance",
			label: text.distance,
			align: "end",
			has: (item) => distance(item) !== undefined,
			cell: (item) => distanceLabel(distance(item)!),
		},
		{
			key: "rating",
			label: text.rating,
			align: "end",
			has: (item) => item.rating !== undefined,
			cell: (item) => stars(item.rating!),
		},
		{
			key: "reviews",
			label: text.reviews,
			align: "end",
			has: (item) => item.reviewCount !== undefined,
			cell: (item) => number(item.reviewCount!),
		},
		{
			key: "price",
			label: report.priceItem ?? text.price,
			align: "end",
			has: (item) => item.price !== undefined && currency !== undefined,
			cell: (item) => <bdi>{money(item.price!)}</bdi>,
		},
		{
			key: "level",
			label: text.priceLevel,
			align: "end",
			has: (item) => item.priceLevel !== undefined,
			cell: (item) => <bdi dir="ltr">{"$".repeat(item.priceLevel!)}</bdi>,
		},
		{
			key: "hours",
			label: report.hoursDay ? [text.hoursColumn, report.hoursDay].join(text.list) : text.hoursColumn,
			has: (item) => item.hours !== undefined,
			cell: (item) => spans(item.hours!),
		},
		{ key: "note", label: text.note, has: (item) => item.note !== undefined, cell: (item) => <bdi>{item.note}</bdi> },
	];
	const shown = columns.filter((column) => places.some(column.has));

	const sourceNumber = new Map(report.sources.map((source, index) => [source.id, index + 1]));
	const cited = (ids: readonly string[] | undefined) =>
		(ids ?? []).flatMap((sourceId) => {
			const index = sourceNumber.get(sourceId);
			return index === undefined ? [] : [{ index, source: report.sources[index - 1]! }];
		});

	const details = (selected: AreaMapPlace) => {
		const item = places.find((candidate) => candidate.id === selected.id);
		if (!item) return null;
		const away = distance(item);
		const facts = [
			away === undefined ? null : distanceLabel(away),
			item.rating === undefined ? null : `${text.rating} ${stars(item.rating)}`,
			item.price === undefined || currency === undefined ? null : money(item.price),
		].filter((fact) => fact !== null);
		return (
			<div className="ts-competitor-report__detail">
				<strong>
					<bdi>{item.name}</bdi>
				</strong>
				{facts.length > 0 && <span>{facts.join(text.dot)}</span>}
			</div>
		);
	};

	return (
		<div
			{...rest}
			ref={root}
			data-slot="competitor-report"
			lang={locale}
			dir={locale === "ar" ? "rtl" : "ltr"}
			className={["ts-competitor-report", className].filter(Boolean).join(" ")}
		>
			{/* The page box of the PDF. It applies only while a report is on the screen. */}
			<style>{"@page { size: A4; margin: 14mm; }"}</style>

			{onBack && (
				<div className="ts-competitor-report__bar">
					<Button variant="ghost" size="sm" onClick={onBack}>
						<span className="ts-competitor-report__back" aria-hidden="true">
							<Icon name="back" size={16} />
						</span>
						{text.back}
					</Button>
				</div>
			)}

			<section aria-label={text.header} className="ts-competitor-report__head">
				<span className="ts-competitor-report__face">
					<Squadmate agent="machu" state="idle" size={56} locale={locale} />
				</span>
				<PageHeader
					title={<bdi>{report.title}</bdi>}
					subtitle={
						places.length > 0
							? subtitle(locale, {
									places: places.length,
									count: number(places.length),
									radius: radiusLabel,
									owner: owner !== undefined,
									area: report.area,
								})
							: report.area && <bdi>{report.area}</bdi>
					}
					meta={
						<>
							<span>{date}</span>
							{report.reviewsRead !== undefined && (
								<span>{reviewsRead(locale, report.reviewsRead, number(report.reviewsRead))}</span>
							)}
						</>
					}
					actions={
						<>
							<Button variant="soft" onClick={onPrint ?? (() => window.print())}>
								{text.pdf}
							</Button>
							{actions}
						</>
					}
				/>
			</section>

			<section aria-label={text.summary}>
				<p className="ts-competitor-report__summary">{report.summary}</p>
			</section>

			{report.actions.length > 0 && (
				<section aria-labelledby={`${id}-todo`} className="ts-competitor-report__todo">
					<h2 id={`${id}-todo`}>{text.todo}</h2>
					<div className="ts-competitor-report__actions" data-count={report.actions.length}>
						{report.actions.map((action) => (
							<InsightCard
								key={action.id}
								locale={locale}
								title={action.title}
								finding={action.finding}
								metric={action.metric}
								actionLabel={onAction ? action.actionLabel : undefined}
								applied={appliedActionIds ? appliedActionIds.includes(action.id) : undefined}
								onAppliedChange={onAction ? (next) => (next ? onAction(action.id) : false) : undefined}
							/>
						))}
					</div>
				</section>
			)}

			{report.findings.length > 0 && (
				<Card title={text.also} aria-label={text.also}>
					<ul className="ts-competitor-report__list">
						{report.findings.map((finding, position) => {
							const sources = cited(finding.sourceIds);
							return (
								<li key={position}>
									{finding.text}
									{sources.map(({ index, source }) => (
										<span key={source.id} className="ts-competitor-report__cite">
											<Citation
												index={index}
												locale={locale}
												title={source.title}
												excerpt={source.quote}
												href={webLink(source.url)}
											/>
											<span className="ts-competitor-report__cite-print">[{number(index)}]</span>
										</span>
									))}
								</li>
							);
						})}
					</ul>
				</Card>
			)}

			{mapShows && (
				<Card
					flush
					className="ts-competitor-report__map"
					title={text.where}
					aria-label={text.where}
					subtitle={gap ? gapSentence(locale, gap.direction, radiusLabel) : undefined}
				>
					<AreaMap
						locale={locale}
						label={text.mapLabel}
						spot={{ ...spot, label: text.yourShop }}
						places={onMap}
						radiusKm={radius}
						gap={gap}
						selectedId={onMap.some((item) => item.id === selectedId) ? selectedId : null}
						onSelectedChange={(next) => next && setChosen(next)}
						renderDetails={details}
					/>
				</Card>
			)}

			{(chartShows || tallies.length > 0) && (
				<div className="ts-competitor-report__pair" data-columns={chartShows && tallies.length > 0 ? 2 : 1}>
					{chartShows && (
						<Card title={text.value} aria-label={text.value}>
							<ScatterPlot
								locale={locale}
								xLabel={priceAxis(locale, report.priceItem, symbol)}
								formatX={(value) => number(value, { maximumSignificantDigits: 12 })}
								yLabel={text.ratingAxis}
								yDomain={[Math.max(0, Math.floor((lowest - 0.2) * 2) / 2), 5]}
								highlight={you}
								points={priced.map((item) => ({
									id: item.id,
									label: item.name,
									x: item.price,
									y: item.rating,
								}))}
								selectedId={priced.some((item) => item.id === selectedId) ? selectedId : null}
								onSelectedChange={(next) => next && setChosen(next)}
							/>
						</Card>
					)}
					{tallies.length > 0 && (
						<div
							className="ts-competitor-report__tallies"
							data-columns={!chartShows && tallies.length === 2 ? 2 : 1}
						>
							{tallies.map((tally) => (
								<Card key={tally.title} title={tally.title} aria-label={tally.title} subtitle={text.mentions}>
									<Bars
										locale={locale}
										rows={tally.rows.map((row) => ({
											label: row.label,
											value: row.count,
											display: number(row.count),
										}))}
									/>
								</Card>
							))}
						</div>
					)}
				</div>
			)}

			{hoursShow && (
				<Card title={text.hours} aria-label={text.hours} subtitle={hoursSubtitle}>
					<HoursGrid
						locale={locale}
						caption={text.hours}
						{...gridHours(gridRows.map((row) => row.spans))}
						rows={gridRows}
						// On a phone the names stay in view. The card says the closed hours in words.
						scrollToGap={false}
						highlightedRowId={ownerRow}
						gap={marked ? { ...marked, label: "" } : undefined}
					/>
				</Card>
			)}

			{places.length > 0 && (
				<Card
					flush
					className="ts-competitor-report__table"
					title={text.all}
					aria-label={text.all}
					count={number(places.length)}
				>
					<DataTable
						caption={text.all}
						selectedId={selectedId ?? undefined}
						onRowSelect={setChosen}
						columns={shown.map(({ key, label, align }) => ({ key, label, align }))}
						rows={places.map((item, index) => ({
							id: item.id,
							cells: Object.fromEntries(
								shown.map((column) => [column.key, column.has(item) ? column.cell(item, index) : missing]),
							),
						}))}
					/>
				</Card>
			)}

			{report.gaps.length > 0 && (
				<Card title={text.gaps} aria-label={text.gaps} subtitle={text.gapsSub}>
					<ul className="ts-competitor-report__list">
						{report.gaps.map((item, position) => (
							<li key={position}>{item}</li>
						))}
					</ul>
				</Card>
			)}

			<Card variant="inset" className="ts-competitor-report__how" title={text.how} aria-label={text.how}>
				<div className="ts-competitor-report__how-row">
					<p>
						{checkedOn(locale, date)}{" "}
						{report.reviewsRead !== undefined &&
							`${reviewsRead(locale, report.reviewsRead, number(report.reviewsRead))}. `}
						{text.change}
					</p>
					{onCheckAgain && (
						<Button variant="soft" size="sm" onClick={onCheckAgain}>
							{text.again}
						</Button>
					)}
				</div>
				{report.sources.length > 0 && (
					<ol className="ts-competitor-report__sources" data-digits={locale === "ar" ? "arabic-indic" : undefined}>
						{report.sources.map((source) => {
							const url = webLink(source.url);
							return (
								<li key={source.id}>
									{url ? (
										<a href={url} target="_blank" rel="noreferrer noopener">
											<bdi>{source.title}</bdi>
										</a>
									) : (
										<bdi>{source.title}</bdi>
									)}
									{source.quote && (
										<q>
											<bdi>{source.quote}</bdi>
										</q>
									)}
									{url && (
										<span className="ts-competitor-report__url">
											<bdi dir="ltr">{url}</bdi>
										</span>
									)}
								</li>
							);
						})}
					</ol>
				)}
			</Card>

			{onAsk && <AskBar locale={locale} onSend={onAsk} placeholder={text.ask} label={text.ask} />}
		</div>
	);
}
