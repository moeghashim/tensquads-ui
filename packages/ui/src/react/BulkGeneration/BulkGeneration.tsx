"use client";

import { Checkbox, CheckboxGroup, CheckboxIndicator } from "@ui-sdk/react/checkbox";
import { Progress, ProgressIndicator, ProgressLabel, ProgressTrack, ProgressValue } from "@ui-sdk/react/progress";
import { type ComponentProps, useEffect, useRef, useState } from "react";
import type { AgentSlug, AgentState, Locale } from "../../schemas/index.js";
import { Badge, type BadgeTone } from "../Badge/Badge.js";
import { Button } from "../Button/Button.js";
import { RollingDigits } from "../internal/motion/RollingDigits.js";
import { Squadmate } from "../Squadmate/Squadmate.js";

export type BulkGenerationRowStatus = "queued" | "running" | "done" | "failed";

export type BulkGenerationStatus = "running" | "paused" | "review" | "applying" | "applied";

export type BulkGenerationRow = {
	id: string;
	name: string;
	meta?: string;
	before?: string;
	output?: string;
	status: BulkGenerationRowStatus;
	error?: string;
};

export type BulkGenerationLabels = {
	statusRunning: string;
	statusPaused: string;
	statusReview: string;
	statusApplying: string;
	statusApplied: string;
	rowQueued: string;
	rowRunning: string;
	rowDone: string;
	rowFailed: string;
	cost: string;
	pause: string;
	resume: string;
	cancel: string;
	retry: string;
	undo: string;
	applyingNote: string;
	reviewRows: string;
	ofTotal: (total: string) => string;
	failedCount: (count: string) => string;
	queuedCount: (count: string) => string;
	retryFailed: (count: string) => string;
	apply: (count: string, rawCount: number) => string;
	appliedSummary: (count: string, rawCount: number) => string;
	confirmApply: (count: string, rawCount: number, title: string) => string;
	includeRow: (name: string) => string;
	retryRow: (name: string) => string;
	progressAnnouncement: (params: {
		statusLabel: string;
		done: string;
		total: string;
		failed: string;
		failedRaw: number;
	}) => string;
};

// biome-ignore lint/suspicious/noConfusingVoidType: Support async handlers that return void or a boolean veto.
type ActionResult = void | boolean | Promise<void | boolean>;

export type BulkGenerationProps = Omit<ComponentProps<"article">, "title"> & {
	title: string;
	instruction: string;
	rows: readonly BulkGenerationRow[];
	status?: BulkGenerationStatus;
	defaultStatus?: BulkGenerationStatus;
	onStatusChange?: (status: BulkGenerationStatus) => void;
	costPerRow?: number;
	agent?: AgentSlug;
	locale?: Locale;
	headingLevel?: 2 | 3 | 4;
	excludedIds?: readonly string[];
	defaultExcludedIds?: readonly string[];
	onExcludedIdsChange?: (excludedIds: string[]) => void;
	applyProgress?: number;
	appliedSummary?: string;
	confirmApplyText?: string;
	disabled?: boolean;
	labels?: Partial<BulkGenerationLabels>;
	onPause?: () => ActionResult;
	onResume?: () => ActionResult;
	onCancel?: () => ActionResult;
	onRetryRow?: (rowId: string) => ActionResult;
	onRetryFailed?: (rowIds: string[]) => ActionResult;
	onApply?: (includedRowIds: string[]) => ActionResult;
	onUndo?: () => ActionResult;
};

const numberFormatters = new Map<Locale, Intl.NumberFormat>();
const sarFormatters = new Map<Locale, Intl.NumberFormat>();

function formatNumber(value: number, locale: Locale): string {
	let formatter = numberFormatters.get(locale);
	if (!formatter) {
		formatter = new Intl.NumberFormat(locale === "ar" ? "ar-EG-u-nu-arab" : "en-US");
		numberFormatters.set(locale, formatter);
	}
	return formatter.format(value);
}

function formatSar(value: number, locale: Locale): string {
	let formatter = sarFormatters.get(locale);
	if (!formatter) {
		formatter = new Intl.NumberFormat(locale === "ar" ? "ar-EG-u-nu-arab" : "en-US", {
			style: "currency",
			currency: "SAR",
		});
		sarFormatters.set(locale, formatter);
	}
	return formatter.format(value);
}

function defaultLabels(locale: Locale): BulkGenerationLabels {
	if (locale === "ar") {
		return {
			statusRunning: "قيد التشغيل",
			statusPaused: "متوقف مؤقتًا",
			statusReview: "مراجعة",
			statusApplying: "جارٍ التطبيق",
			statusApplied: "تم التطبيق",
			rowQueued: "في الانتظار",
			rowRunning: "يكتب الآن",
			rowDone: "تم",
			rowFailed: "فشل",
			cost: "التكلفة",
			pause: "إيقاف مؤقت",
			resume: "استئناف",
			cancel: "إلغاء",
			retry: "إعادة",
			undo: "تراجع",
			applyingNote: "جارٍ تطبيق التعديلات المعتمدة…",
			reviewRows: "الصفوف للمراجعة",
			ofTotal: (total) => `من ${total} مكتمل`,
			failedCount: (count) => `${count} فشل`,
			queuedCount: (count) => `${count} في الانتظار`,
			retryFailed: (count) => `إعادة ${count} فاشلة`,
			apply: (count) => `تطبيق ${count}`,
			appliedSummary: (count) => `تم تطبيق ${count} تعديلًا`,
			confirmApply: (count, _raw, title) => `تطبيق ${count} تعديلًا على "${title}"`,
			includeRow: (name) => `تضمين ${name}`,
			retryRow: (name) => `إعادة محاولة ${name}`,
			progressAnnouncement: ({ statusLabel, done, total, failed, failedRaw }) =>
				failedRaw > 0
					? `${statusLabel}: ${done} من ${total} مكتمل، ${failed} فشل`
					: `${statusLabel}: ${done} من ${total} مكتمل`,
		};
	}
	return {
		statusRunning: "Running",
		statusPaused: "Paused",
		statusReview: "Review",
		statusApplying: "Applying",
		statusApplied: "Applied",
		rowQueued: "Queued",
		rowRunning: "Writing",
		rowDone: "Done",
		rowFailed: "Failed",
		cost: "Cost",
		pause: "Pause",
		resume: "Resume",
		cancel: "Cancel",
		retry: "Retry",
		undo: "Undo",
		applyingNote: "Applying approved changes…",
		reviewRows: "Rows to review",
		ofTotal: (total) => `of ${total} done`,
		failedCount: (count) => `${count} failed`,
		queuedCount: (count) => `${count} queued`,
		retryFailed: (count) => `Retry ${count} failed`,
		apply: (count) => `Apply ${count}`,
		appliedSummary: (count, raw) => (raw === 1 ? `${count} change applied` : `${count} changes applied`),
		confirmApply: (count, raw, title) =>
			raw === 1 ? `Apply ${count} change for "${title}"` : `Apply ${count} changes for "${title}"`,
		includeRow: (name) => `Include ${name}`,
		retryRow: (name) => `Retry ${name}`,
		progressAnnouncement: ({ statusLabel, done, total, failed, failedRaw }) =>
			failedRaw > 0
				? `${statusLabel}: ${done} of ${total} done, ${failed} failed`
				: `${statusLabel}: ${done} of ${total} done`,
	};
}

const statusToneMap: Record<BulkGenerationStatus, BadgeTone> = {
	running: "info",
	paused: "default",
	review: "warning",
	applying: "info",
	applied: "success",
};

const statusAgentMap: Record<BulkGenerationStatus, AgentState> = {
	running: "running",
	paused: "waiting",
	review: "checking",
	applying: "running",
	applied: "done",
};

function SparkIcon() {
	return (
		<svg
			aria-hidden="true"
			viewBox="0 0 24 24"
			width="16"
			height="16"
			fill="none"
			stroke="currentColor"
			strokeWidth="1.8"
			strokeLinecap="round"
			strokeLinejoin="round"
		>
			<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6.3 6.3l2.8 2.8M14.9 14.9l2.8 2.8M17.7 6.3l-2.8 2.8M9.1 14.9l-2.8 2.8" />
		</svg>
	);
}

function PauseIcon() {
	return (
		<svg
			aria-hidden="true"
			viewBox="0 0 24 24"
			width="14"
			height="14"
			fill="none"
			stroke="currentColor"
			strokeWidth="1.9"
			strokeLinecap="round"
		>
			<path d="M9 6v12M15 6v12" />
		</svg>
	);
}

function PlayIcon() {
	return (
		<svg
			aria-hidden="true"
			viewBox="0 0 24 24"
			width="14"
			height="14"
			fill="none"
			stroke="currentColor"
			strokeWidth="1.9"
			strokeLinecap="round"
			strokeLinejoin="round"
		>
			<path d="M8 6.5v11l9-5.5-9-5.5Z" />
		</svg>
	);
}

function RetryIcon() {
	return (
		<svg
			aria-hidden="true"
			viewBox="0 0 24 24"
			width="14"
			height="14"
			fill="none"
			stroke="currentColor"
			strokeWidth="1.8"
			strokeLinecap="round"
			strokeLinejoin="round"
		>
			<path d="M4 12a8 8 0 1 1 2.3 5.6" />
			<path d="M4 7v5h5" />
		</svg>
	);
}

function UndoIcon() {
	return (
		<svg
			aria-hidden="true"
			viewBox="0 0 24 24"
			width="14"
			height="14"
			fill="none"
			stroke="currentColor"
			strokeWidth="1.8"
			strokeLinecap="round"
			strokeLinejoin="round"
		>
			<path d="M8 7 4 11l4 4" />
			<path d="M4 11h11a5 5 0 1 1 0 10h-3" />
		</svg>
	);
}

function CheckIcon({ drawn = false }: { drawn?: boolean }) {
	return (
		<svg
			aria-hidden="true"
			viewBox="0 0 16 16"
			width="14"
			height="14"
			fill="none"
			stroke="currentColor"
			strokeWidth="2"
			strokeLinecap="round"
			strokeLinejoin="round"
		>
			<path data-ts-stroke={drawn ? "" : undefined} pathLength={drawn ? 1 : undefined} d="m3 8.5 3.2 3.2L13 4.8" />
		</svg>
	);
}

export function BulkGeneration({
	title,
	instruction,
	rows,
	status: controlledStatus,
	defaultStatus = "running",
	onStatusChange,
	costPerRow,
	agent,
	locale = "en",
	headingLevel = 3,
	excludedIds: controlledExcludedIds,
	defaultExcludedIds = [],
	onExcludedIdsChange,
	applyProgress,
	appliedSummary,
	confirmApplyText,
	disabled = false,
	labels: labelOverrides,
	onPause,
	onResume,
	onCancel,
	onRetryRow,
	onRetryFailed,
	onApply,
	onUndo,
	className,
	...props
}: BulkGenerationProps) {
	const [uncontrolledStatus, setUncontrolledStatus] = useState<BulkGenerationStatus>(defaultStatus);
	const [uncontrolledExcluded, setUncontrolledExcluded] = useState<string[]>(() => [...defaultExcludedIds]);
	const [pending, setPending] = useState(false);

	const status = controlledStatus ?? uncontrolledStatus;
	const lifecycle = useRef({ status, version: 0 });
	if (lifecycle.current.status !== status) {
		lifecycle.current = { status, version: lifecycle.current.version + 1 };
	}
	const excludedList = controlledExcludedIds ?? uncontrolledExcluded;
	const excludedSet = new Set(excludedList);

	// Track which rows transitioned into "done" so D36 content resolve plays once on arrival.
	const prevRowStatusesRef = useRef<Map<string, BulkGenerationRowStatus>>(new Map(rows.map((r) => [r.id, r.status])));
	const [resolvedRowIds, setResolvedRowIds] = useState<ReadonlySet<string>>(() => new Set());
	const initialStatusRef = useRef<BulkGenerationStatus>(status);
	const [animateApplied, setAnimateApplied] = useState(false);

	useEffect(() => {
		const prev = prevRowStatusesRef.current;
		const newlyDone: string[] = [];
		for (const row of rows) {
			const before = prev.get(row.id);
			if (before !== undefined && before !== "done" && row.status === "done") {
				newlyDone.push(row.id);
			}
		}
		prevRowStatusesRef.current = new Map(rows.map((r) => [r.id, r.status]));
		if (newlyDone.length > 0) {
			setResolvedRowIds((current) => {
				const next = new Set(current);
				for (const id of newlyDone) next.add(id);
				return next;
			});
		}
	}, [rows]);

	useEffect(() => {
		if (status === "applied" && initialStatusRef.current !== "applied") {
			setAnimateApplied(true);
		}
	}, [status]);

	const labels: BulkGenerationLabels = { ...defaultLabels(locale), ...labelOverrides };

	const statusLabelMap: Record<BulkGenerationStatus, string> = {
		running: labels.statusRunning,
		paused: labels.statusPaused,
		review: labels.statusReview,
		applying: labels.statusApplying,
		applied: labels.statusApplied,
	};

	const doneRows = rows.filter((row) => row.status === "done");
	const failedRows = rows.filter((row) => row.status === "failed");
	const queuedRows = rows.filter((row) => row.status === "queued");
	const includedDoneIds = doneRows.filter((row) => !excludedSet.has(row.id)).map((row) => row.id);
	const doneCount = doneRows.length;
	const failedCount = failedRows.length;
	const queuedCount = queuedRows.length;
	const totalCount = rows.length;
	const includedCount = includedDoneIds.length;

	const formattedDone = formatNumber(doneCount, locale);
	const formattedTotal = formatNumber(totalCount, locale);
	const formattedFailed = formatNumber(failedCount, locale);
	const formattedQueued = formatNumber(queuedCount, locale);
	const formattedIncluded = formatNumber(includedCount, locale);
	const costDisplay = costPerRow !== undefined ? formatSar(costPerRow * doneCount, locale) : undefined;

	const Heading = `h${headingLevel}` as const;

	const applyNextStatus = (nextStatus?: BulkGenerationStatus) => {
		if (nextStatus === undefined) return;
		if (controlledStatus === undefined) setUncontrolledStatus(nextStatus);
		onStatusChange?.(nextStatus);
	};

	const runAction = (handler: (() => ActionResult) | undefined, nextStatus?: BulkGenerationStatus) => {
		if (disabled || pending) return;
		const started = lifecycle.current;
		const complete = () => {
			const current = lifecycle.current;
			const applying =
				started.status === "review" &&
				nextStatus === "applied" &&
				current.status === "applying" &&
				current.version === started.version + 1;
			if (current.version === started.version || applying) applyNextStatus(nextStatus);
		};
		let result: ActionResult;
		try {
			result = handler?.();
		} catch {
			return;
		}
		if (result && typeof (result as Promise<unknown>).then === "function") {
			setPending(true);
			void Promise.resolve(result)
				.then((resolved) => {
					if (resolved !== false) complete();
				})
				.catch(() => undefined)
				.finally(() => setPending(false));
			return;
		}
		if (result === false) return;
		complete();
	};

	const handleIncludedChange = (nextIncluded: string[]) => {
		if (disabled) return;
		const nextSet = new Set(nextIncluded);
		const nextExcluded = doneRows.filter((row) => !nextSet.has(row.id)).map((row) => row.id);
		if (controlledExcludedIds === undefined) setUncontrolledExcluded(nextExcluded);
		onExcludedIdsChange?.(nextExcluded);
	};

	const cellState = (row: BulkGenerationRow): BulkGenerationRowStatus | "excluded" => {
		if (row.status === "done" && (status === "review" || status === "applying" || status === "applied")) {
			if (excludedSet.has(row.id)) return "excluded";
		}
		if (row.status === "failed" && (status === "applying" || status === "applied")) {
			return "excluded";
		}
		return row.status;
	};

	const visibleActiveRows = rows.filter((row) => row.status !== "queued");
	const progressSummary = labels.progressAnnouncement({
		statusLabel: statusLabelMap[status],
		done: formattedDone,
		total: formattedTotal,
		failed: formattedFailed,
		failedRaw: failedCount,
	});

	const confirmSentence = confirmApplyText ?? labels.confirmApply(formattedIncluded, includedCount, title);
	const progressLocale = locale === "ar" ? "ar-EG-u-nu-arab" : "en-US";

	return (
		<article
			{...props}
			data-slot="bulk-generation"
			data-status={status}
			className={["ts-bulk-generation", className].filter(Boolean).join(" ")}
		>
			<div className="ts-bulk-generation__head">
				<div className="ts-bulk-generation__head-start">
					<span className="ts-bulk-generation__icon" aria-hidden="true">
						<SparkIcon />
					</span>
					<div className="ts-bulk-generation__copy">
						<Heading className="ts-bulk-generation__title">{title}</Heading>
						<p className="ts-bulk-generation__instruction">{instruction}</p>
					</div>
				</div>
				<Badge tone={statusToneMap[status]}>{statusLabelMap[status]}</Badge>
			</div>

			<div className="ts-bulk-generation__stats">
				<div className="ts-bulk-generation__count">
					<strong className="ts-bulk-generation__count-num">
						<RollingDigits value={formattedDone} live="off" />
					</strong>
					<span className="ts-bulk-generation__count-total">{labels.ofTotal(formattedTotal)}</span>
				</div>
				<div className="ts-bulk-generation__meta">
					{failedCount > 0 && (
						<span className="ts-bulk-generation__failed-count">{labels.failedCount(formattedFailed)}</span>
					)}
					{costDisplay !== undefined && (
						<span className="ts-bulk-generation__cost">
							{labels.cost}:{" "}
							<b className="ts-bulk-generation__cost-value">
								<RollingDigits value={costDisplay} live="off" />
							</b>
						</span>
					)}
					{agent && (
						<span className="ts-bulk-generation__agent">
							<Squadmate agent={agent} state={statusAgentMap[status]} size={22} locale={locale} />
						</span>
					)}
				</div>
			</div>

			<div className="ts-bulk-generation__map" data-slot="bulk-generation-map" aria-hidden="true">
				{rows.map((row) => (
					<span
						key={row.id}
						className="ts-bulk-generation__cell"
						data-slot="bulk-generation-cell"
						data-state={cellState(row)}
					/>
				))}
			</div>

			{(status === "running" || status === "paused") && visibleActiveRows.length > 0 && (
				<div className="ts-bulk-generation__rows" data-slot="bulk-generation-rows">
					{visibleActiveRows.map((row) => {
						const isResolved = row.status === "done" && resolvedRowIds.has(row.id);
						const rowTone: BadgeTone =
							row.status === "running" ? "info" : row.status === "done" ? "success" : "danger";
						const rowBadgeLabel =
							row.status === "running"
								? labels.rowRunning
								: row.status === "done"
									? labels.rowDone
									: labels.rowFailed;
						return (
							<div
								key={row.id}
								className="ts-bulk-generation__row"
								data-slot="bulk-generation-row"
								data-row-status={row.status}
							>
								<div className="ts-bulk-generation__row-top">
									<span className="ts-bulk-generation__row-id">
										{row.meta && (
											<bdi dir="ltr" className="ts-bulk-generation__mono">
												{row.meta}
											</bdi>
										)}
										<span className="ts-bulk-generation__row-name">{row.name}</span>
									</span>
									<Badge tone={rowTone}>{rowBadgeLabel}</Badge>
								</div>
								{row.status === "failed" && row.error && (
									<div className="ts-bulk-generation__error">{row.error}</div>
								)}
								{row.status === "running" && row.output && (
									<div className="ts-bulk-generation__stream">{row.output}</div>
								)}
								{row.status === "done" && row.output && (
									<div
										className={
											isResolved
												? "ts-bulk-generation__output ts-motion-resolve"
												: "ts-bulk-generation__output"
										}
										data-ts-resolved={isResolved ? "" : undefined}
									>
										<span data-ts-content={isResolved ? "" : undefined}>{row.output}</span>
									</div>
								)}
							</div>
						);
					})}
				</div>
			)}

			{status === "review" && rows.length > 0 && (
				<CheckboxGroup
					className="ts-bulk-generation__rows"
					aria-label={labels.reviewRows}
					value={includedDoneIds}
					onValueChange={handleIncludedChange}
					disabled={disabled || pending}
				>
					{rows.map((row) => {
						const isFailed = row.status === "failed";
						const isDone = row.status === "done";
						const isExcluded = isDone && excludedSet.has(row.id);
						const isResolved = isDone && resolvedRowIds.has(row.id);
						return (
							<div
								key={row.id}
								className="ts-bulk-generation__row"
								data-slot="bulk-generation-row"
								data-row-status={row.status}
								data-excluded={isExcluded ? "true" : undefined}
							>
								<div className="ts-bulk-generation__row-top">
									<div className="ts-bulk-generation__row-id">
										{isDone && (
											<Checkbox
												className="ts-bulk-generation__checkbox"
												value={row.id}
												aria-label={labels.includeRow(row.name)}
												disabled={disabled || pending}
											>
												<CheckboxIndicator keepMounted className="ts-bulk-generation__checkbox-indicator">
													<CheckIcon />
												</CheckboxIndicator>
											</Checkbox>
										)}
										{row.meta && (
											<bdi dir="ltr" className="ts-bulk-generation__mono">
												{row.meta}
											</bdi>
										)}
										<span className="ts-bulk-generation__row-name">{row.name}</span>
									</div>
									<div className="ts-bulk-generation__row-actions">
										{isFailed && (
											<>
												<Badge tone="danger">{labels.rowFailed}</Badge>
												<Button
													variant="outline"
													size="sm"
													disabled={disabled || pending}
													aria-label={labels.retryRow(row.name)}
													onClick={() => runAction(() => onRetryRow?.(row.id))}
												>
													<RetryIcon />
													<span>{labels.retry}</span>
												</Button>
											</>
										)}
										{row.status === "queued" && <Badge tone="default">{labels.rowQueued}</Badge>}
										{row.status === "running" && <Badge tone="info">{labels.rowRunning}</Badge>}
									</div>
								</div>
								{isFailed && row.error && <div className="ts-bulk-generation__error">{row.error}</div>}
								{!isFailed && (row.before || row.output) && (
									<div className="ts-bulk-generation__diff">
										{row.before && <span className="ts-bulk-generation__before">{row.before}</span>}
										{row.output && (
											<span
												className={
													isResolved
														? "ts-bulk-generation__output ts-motion-resolve"
														: "ts-bulk-generation__output"
												}
												data-ts-resolved={isResolved ? "" : undefined}
											>
												<span data-ts-content={isResolved ? "" : undefined}>{row.output}</span>
											</span>
										)}
									</div>
								)}
							</div>
						);
					})}
				</CheckboxGroup>
			)}

			{status === "applying" && (
				<Progress
					className="ts-bulk-generation__progress"
					value={applyProgress ?? null}
					locale={progressLocale}
					aria-label={labels.applyingNote}
				>
					<div className="ts-bulk-generation__progress-head">
						<ProgressLabel className="ts-bulk-generation__progress-label">{labels.applyingNote}</ProgressLabel>
						{applyProgress !== undefined && <ProgressValue className="ts-bulk-generation__progress-value" />}
					</div>
					<ProgressTrack className="ts-bulk-generation__progress-track">
						<ProgressIndicator className="ts-bulk-generation__progress-indicator" />
					</ProgressTrack>
				</Progress>
			)}

			{status === "applied" && (
				<div className="ts-bulk-generation__applied-banner" data-slot="bulk-generation-applied">
					<span
						className="ts-bulk-generation__applied-copy ts-motion-mark"
						data-ts-play={animateApplied ? "" : undefined}
					>
						<CheckIcon drawn />
						<span>{appliedSummary ?? labels.appliedSummary(formattedIncluded, includedCount)}</span>
					</span>
					<Button
						variant="outline"
						size="sm"
						disabled={disabled || pending}
						onClick={() => runAction(onUndo, "review")}
					>
						<UndoIcon />
						<span>{labels.undo}</span>
					</Button>
				</div>
			)}

			{status === "running" && (
				<div className="ts-bulk-generation__foot">
					<div className="ts-bulk-generation__legend" aria-hidden="true">
						<span>
							<i data-state="done" />
							{labels.rowDone}
						</span>
						<span>
							<i data-state="running" />
							{labels.rowRunning}
						</span>
						<span>
							<i data-state="failed" />
							{labels.rowFailed}
						</span>
						<span>
							<i data-state="queued" />
							{labels.rowQueued}
						</span>
					</div>
					<div className="ts-bulk-generation__actions">
						<Button
							variant="soft"
							size="sm"
							disabled={disabled || pending}
							onClick={() => runAction(onPause, "paused")}
						>
							<PauseIcon />
							<span>{labels.pause}</span>
						</Button>
						<Button
							variant="ghost"
							size="sm"
							disabled={disabled || pending}
							onClick={() => runAction(onCancel, "paused")}
						>
							{labels.cancel}
						</Button>
					</div>
				</div>
			)}

			{status === "paused" && (
				<div className="ts-bulk-generation__foot">
					<span className="ts-bulk-generation__queued-note">{labels.queuedCount(formattedQueued)}</span>
					<div className="ts-bulk-generation__actions">
						<Button
							variant="solid"
							size="sm"
							disabled={disabled || pending}
							onClick={() => runAction(onResume, "running")}
						>
							<PlayIcon />
							<span>{labels.resume}</span>
						</Button>
						<Button variant="ghost" size="sm" disabled={disabled || pending} onClick={() => runAction(onCancel)}>
							{labels.cancel}
						</Button>
					</div>
				</div>
			)}

			{status === "review" && (
				<div className="ts-bulk-generation__foot">
					<div>
						{failedCount > 0 && (
							<Button
								variant="outline"
								size="sm"
								disabled={disabled || pending}
								onClick={() => runAction(() => onRetryFailed?.(failedRows.map((row) => row.id)))}
							>
								<RetryIcon />
								<span>{labels.retryFailed(formattedFailed)}</span>
							</Button>
						)}
					</div>
					<div className="ts-bulk-generation__actions">
						<Button
							variant="solid"
							size="sm"
							disabled={disabled || pending || includedCount === 0}
							data-agent-confirm={confirmSentence}
							onClick={() => runAction(() => onApply?.(includedDoneIds), "applied")}
						>
							{labels.apply(formattedIncluded, includedCount)}
						</Button>
					</div>
				</div>
			)}

			<span className="ts-motion-sr-text" role="status" aria-live="polite" aria-atomic="true">
				{progressSummary}
			</span>
		</article>
	);
}
