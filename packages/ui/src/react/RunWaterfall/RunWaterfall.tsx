"use client";

import {
	type ChangeDetails,
	createChange,
	createFocusRecovery,
	createRovingFocus,
	definePrimitive,
	isRTL,
	selects,
} from "@ui-sdk/core";
import { createParts, type PartProps } from "@ui-sdk/react/primitive";
import type { CSSProperties, ReactNode } from "react";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { Icon } from "../../icons/Icon.js";
import type { AgentSlug, AgentState, Locale } from "../../schemas/index.js";
import { Badge, type BadgeTone } from "../Badge/Badge.js";
import { Button } from "../Button/Button.js";
import { Dialog, DialogBackdrop, DialogClose, DialogContent, DialogTitle } from "../Dialog/Dialog.js";
import { isolateCurrency } from "../internal/currency.js";
import { useAutoHeight } from "../internal/motion/useAutoHeight.js";
import { Squadmate, squadmateCharacterName } from "../Squadmate/Squadmate.js";

export type RunWaterfallState = "working" | "paused" | "done" | "failed";
export type RunWaterfallStepStatus = "running" | "paused" | "done" | "failed";
export type RunWaterfallTimeUnit = "minutes" | "hours";
export type RunWaterfallOutputKind = "source" | "draft" | "link" | "file";
export type RunWaterfallAction = "pause" | "resume" | "retry" | "retry-step";

export type RunWaterfallStat = {
	label: string;
	value: string;
};

export type RunWaterfallOutput = {
	kind: RunWaterfallOutputKind;
	label: string;
	url?: string;
	meta?: string;
};

export type RunWaterfallStepDetail = {
	input?: string;
	error?: string;
	outputs?: readonly RunWaterfallOutput[];
	retryable?: boolean;
};

export type RunWaterfallStep = {
	id: string;
	agent: AgentSlug;
	title: string;
	kind?: string;
	start: number;
	duration: number;
	durationLabel?: string;
	status: RunWaterfallStepStatus;
	defaultFolded?: boolean;
	detail?: RunWaterfallStepDetail;
	children?: readonly RunWaterfallStep[];
};

export type RunWaterfallProps = Omit<PartProps<"section">, "title" | "children"> & {
	title: string;
	subtitle?: string;
	state: RunWaterfallState;
	stats?: readonly RunWaterfallStat[];
	steps: readonly RunWaterfallStep[];
	scale: number;
	unit?: RunWaterfallTimeUnit;
	ticks?: readonly number[];
	now?: number;
	pauseNote?: string;
	locale?: Locale;
	selectedStepId?: string | null;
	defaultSelectedStepId?: string | null;
	onSelectedStepIdChange?: (stepId: string | null, details: ChangeDetails) => void;
	expandedStepIds?: readonly string[];
	defaultExpandedStepIds?: readonly string[];
	onExpandedStepIdsChange?: (stepIds: string[], details: ChangeDetails) => void;
	onAction?: (action: RunWaterfallAction, payload?: { stepId?: string }) => void;
	disabled?: boolean;
};

type WaterfallState = {
	selectedStepId: string | null;
	expandedStepIds: string[];
	focused: string | null;
};

type WaterfallOptions = {
	selectedStepId?: string | null;
	defaultSelectedStepId?: string | null;
	onSelectedStepIdChange?: RunWaterfallProps["onSelectedStepIdChange"];
	expandedStepIds?: readonly string[];
	defaultExpandedStepIds?: readonly string[];
	onExpandedStepIdsChange?: RunWaterfallProps["onExpandedStepIdsChange"];
	parentByStepId?: Record<string, string | undefined>;
	childrenByStepId?: Record<string, readonly string[] | undefined>;
	titlesByStepId?: Record<string, string | undefined>;
	stepIds?: readonly string[];
	onSelectedChange?: (stepId: string | null) => void;
	onExpandedChange?: (stepIds: string[]) => void;
};

const STATE_TONE: Record<RunWaterfallState, BadgeTone> = {
	working: "info",
	paused: "warning",
	done: "success",
	failed: "danger",
};

const STEP_TONE: Record<RunWaterfallStepStatus, BadgeTone> = {
	running: "info",
	paused: "warning",
	done: "success",
	failed: "danger",
};

const COPY = {
	en: {
		steps: "Steps",
		now: "Now",
		working: "Working",
		running: "Running",
		paused: "Paused",
		done: "Done",
		failed: "Failed",
		elapsed: "Elapsed",
		outputs: "Outputs",
		squadmates: "Squadmates",
		tookIn: "Took in",
		produced: "Produced",
		stepDetails: "Step details",
		closeDetail: "Close step details",
		pause: "Pause",
		resume: "Resume",
		retry: "Retry",
		retryStep: "Retry step",
		openLink: "Open link",
		unfold: "Unfold",
		fold: "Fold",
		nestedCount: (n: number, formatted: string) => `${formatted} ${n === 1 ? "step" : "steps"}`,
		startAt: (t: string) => `Start ${t}`,
		duration: (d: string) => `Duration ${d}`,
	},
	ar: {
		steps: "الخطوات",
		now: "الآن",
		working: "قيد العمل",
		running: "قيد العمل",
		paused: "متوقف مؤقتًا",
		done: "تم",
		failed: "فشل",
		elapsed: "الوقت المنقضي",
		outputs: "المخرجات",
		squadmates: "الفريق",
		tookIn: "المدخلات",
		produced: "المخرجات",
		stepDetails: "تفاصيل الخطوة",
		closeDetail: "إغلاق تفاصيل الخطوة",
		pause: "إيقاف مؤقت",
		resume: "متابعة",
		retry: "إعادة المحاولة",
		retryStep: "إعادة الخطوة",
		openLink: "فتح الرابط",
		unfold: "فتح",
		fold: "طي",
		nestedCount: (_n: number, formatted: string) => `${formatted} خطوات`,
		startAt: (t: string) => `البداية ${t}`,
		duration: (d: string) => `المدة ${d}`,
	},
} as const;

const MOBILE_MAX_PX = 400;
const COMPACT_MAX_PX = 704;

function numberFormat(locale: Locale) {
	return new Intl.NumberFormat(locale === "ar" ? "ar-EG-u-nu-arab" : "en-US", { maximumFractionDigits: 1 });
}

function formatAxisValue(value: number, unit: RunWaterfallTimeUnit, locale: Locale): string {
	const nf = numberFormat(locale);
	if (unit === "hours") {
		return locale === "ar" ? `${nf.format(value)} س` : `${nf.format(value)}h`;
	}
	return locale === "ar" ? `${nf.format(value)} د` : `${nf.format(value)}m`;
}

function formatDuration(value: number, unit: RunWaterfallTimeUnit, locale: Locale, running = false): string {
	const nf = new Intl.NumberFormat(locale === "ar" ? "ar-EG-u-nu-arab" : "en-US", { maximumFractionDigits: 0 });
	const suffix = running ? "…" : "";
	if (unit === "hours") {
		const totalMinutes = Math.round(value * 60);
		const wholeHours = Math.floor(totalMinutes / 60);
		const remMinutes = totalMinutes % 60;
		if (locale === "ar") {
			if (wholeHours && remMinutes) return `${nf.format(wholeHours)} س ${nf.format(remMinutes)} د${suffix}`;
			if (wholeHours) return `${nf.format(wholeHours)} س${suffix}`;
			return `${nf.format(remMinutes)} د${suffix}`;
		}
		if (wholeHours && remMinutes) return `${nf.format(wholeHours)}h ${nf.format(remMinutes)}m${suffix}`;
		if (wholeHours) return `${nf.format(wholeHours)}h${suffix}`;
		return `${nf.format(remMinutes)}m${suffix}`;
	}
	const totalSeconds = Math.round(value * 60);
	const wholeMinutes = Math.floor(totalSeconds / 60);
	const remSeconds = totalSeconds % 60;
	if (locale === "ar") {
		if (wholeMinutes && remSeconds) return `${nf.format(wholeMinutes)} د ${nf.format(remSeconds)} ث${suffix}`;
		if (wholeMinutes) return `${nf.format(wholeMinutes)} د${suffix}`;
		return `${nf.format(remSeconds)} ث${suffix}`;
	}
	if (wholeMinutes && remSeconds) return `${nf.format(wholeMinutes)}m ${nf.format(remSeconds)}s${suffix}`;
	if (wholeMinutes) return `${nf.format(wholeMinutes)}m${suffix}`;
	return `${nf.format(remSeconds)}s${suffix}`;
}

function defaultTicks(scale: number): number[] {
	if (scale <= 0) return [0];
	const count = 5;
	const step = scale / count;
	return Array.from({ length: count + 1 }, (_, i) => Number((i * step).toFixed(2)));
}

function agentStateForStep(status: RunWaterfallStepStatus): AgentState {
	if (status === "running") return "running";
	if (status === "failed") return "escalated";
	if (status === "paused") return "blocked";
	return "done";
}

function stepDuration(step: RunWaterfallStep, now: number | undefined): number {
	return step.status === "running" && now !== undefined ? Math.max(step.duration, now - step.start) : step.duration;
}

function defaultExpandedFromSteps(steps: readonly RunWaterfallStep[]): string[] {
	const ids: string[] = [];
	const visit = (items: readonly RunWaterfallStep[]) => {
		for (const step of items) {
			if (step.children?.length) {
				if (!step.defaultFolded) {
					ids.push(step.id);
				}
				visit(step.children);
			}
		}
	};
	visit(steps);
	return ids;
}

function countDescendants(step: RunWaterfallStep): number {
	if (!step.children?.length) return 0;
	let count = 0;
	for (const child of step.children) {
		count += 1 + countDescendants(child);
	}
	return count;
}

type RowSlotProps = {
	value: string;
	level: number;
	hasChildren: boolean;
	expanded: boolean;
	selected: boolean;
	failed: boolean;
};

function makeDetails(reason: string, source: ChangeDetails["source"]): ChangeDetails {
	let canceled = false;
	return {
		reason,
		source,
		cancel() {
			canceled = true;
		},
		get canceled() {
			return canceled;
		},
	};
}

const runWaterfallPrimitive = definePrimitive({
	name: "run-waterfall",
	options: {
		selectedStepId: "value",
		defaultSelectedStepId: "value",
		onSelectedStepIdChange: "callback",
		expandedStepIds: "list",
		defaultExpandedStepIds: "list",
		onExpandedStepIdsChange: "callback",
		parentByStepId: "value",
		childrenByStepId: "value",
		titlesByStepId: "value",
		stepIds: "list",
		onSelectedChange: "callback",
		onExpandedChange: "callback",
	},
	controlled: ["selectedStepId", "expandedStepIds"],
	state: (options: WaterfallOptions): WaterfallState => ({
		selectedStepId: options.selectedStepId ?? options.defaultSelectedStepId ?? null,
		expandedStepIds: [...(options.expandedStepIds ?? options.defaultExpandedStepIds ?? [])],
		focused: null,
	}),
	sync: (options) => ({
		...(options.selectedStepId !== undefined ? { selectedStepId: options.selectedStepId } : {}),
		...(options.expandedStepIds !== undefined ? { expandedStepIds: [...options.expandedStepIds] } : {}),
	}),
	api: (context) => {
		const change = createChange(context);
		const roving = createRovingFocus<WaterfallState, RowSlotProps>(context, {
			slot: "row",
			key: "focused",
			orientation: () => "vertical",
			loop: () => false,
			preferred: (item) => item.key === context.store.get().selectedStepId,
			claims: (state, item) => state.selectedStepId === null || item.key === state.selectedStepId,
		});
		const recovery = createFocusRecovery<RowSlotProps>({
			fallback: (lost) => {
				for (
					let candidate = context.options().parentByStepId?.[lost.key];
					candidate;
					candidate = context.options().parentByStepId?.[candidate]
				) {
					const el = context.element("row", candidate);
					if (el) return el;
				}
				return roving.items()[0]?.el ?? null;
			},
		});

		const selectStep = (id: string | null, details?: Partial<ChangeDetails>) => {
			if (id !== null && context.options().stepIds && !context.options().stepIds?.includes(id)) return false;
			const ok = change("selectedStepId", id, { reason: "imperative", ...details });
			if (ok) context.options().onSelectedChange?.(id);
			return ok;
		};

		const closeDetail = (details?: Partial<ChangeDetails>) => {
			const previous = context.store.get().selectedStepId;
			if (previous === null) return false;
			return selectStep(null, { reason: "escape-key", ...details });
		};

		const setExpanded = (next: string[], details?: Partial<ChangeDetails>) => {
			const ok = change("expandedStepIds", next, { reason: "imperative", ...details });
			if (ok) context.options().onExpandedChange?.(next);
			return ok;
		};

		const expandStep = (id: string, details?: Partial<ChangeDetails>) => {
			const current = context.store.get().expandedStepIds;
			if (!context.options().childrenByStepId?.[id]?.length || current.includes(id)) return false;
			return setExpanded([...current, id], details);
		};

		const collapseStep = (id: string, details?: Partial<ChangeDetails>) => {
			const current = context.store.get().expandedStepIds;
			if (!current.includes(id)) return false;
			return setExpanded(
				current.filter((item) => item !== id),
				details,
			);
		};

		const toggleFold = (id: string, details?: Partial<ChangeDetails>) => {
			const current = context.store.get().expandedStepIds;
			return current.includes(id) ? collapseStep(id, details) : expandStep(id, details);
		};

		const closeOnEscape = (event: KeyboardEvent) => {
			if (event.key !== "Escape") return;
			event.stopPropagation();
			if (closeDetail({ reason: "escape-key", event })) event.preventDefault();
		};

		const stepItems = () =>
			(context.options().stepIds ?? []).map((id) => ({
				value: id,
				label: context.options().titlesByStepId?.[id] ?? id,
			}));

		const firstChildOf = (id: string) => context.options().childrenByStepId?.[id]?.[0];
		const parentOf = (id: string) => context.options().parentByStepId?.[id];

		return {
			roving,
			recovery,
			selectStep,
			closeDetail,
			closeOnEscape,
			expandStep,
			collapseStep,
			toggleFold,
			stepItems,
			firstChildOf,
			parentOf,
		};
	},
	slots: (slot) => ({
		root: slot<{ label: string }>({
			props: { label: "string" },
			role: "region",
			attrs: (_state, { props }) => ({
				"aria-label": props.label,
			}),
			on: {
				keydown: (event, { api }) => api.closeOnEscape(event),
			},
		}),
		label: slot({
			attrs: () => ({}),
		}),
		grid: slot({
			role: "treegrid",
			keys: ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Home", "End", "Enter", "Space", "Escape"],
			attrs: () => ({}),
			on: {
				keydown: (event, { api }) => api.closeOnEscape(event),
			},
		}),
		axis: slot({
			role: "row",
			attrs: () => ({}),
		}),
		axisCell: slot({
			role: "columnheader",
			attrs: () => ({}),
		}),
		group: slot({
			role: "rowgroup",
			attrs: () => ({}),
		}),
		cell: slot({
			role: "gridcell",
			focus: { none: "Row focus mode: the parent row holds roving focus." },
			attrs: () => ({}),
		}),
		row: slot<RowSlotProps>({
			role: "row",
			props: {
				value: "string",
				level: "number",
				hasChildren: "boolean",
				expanded: "boolean",
				selected: "boolean",
				failed: "boolean",
			},
			selects: selects({ focused: ({ key }) => [key, null] }),
			attrs: (state, part) => ({
				tabindex: part.api.roving.tabIndex(state, part),
				"aria-level": String(part.props.level),
				"aria-expanded": part.props.hasChildren ? String(part.props.expanded) : undefined,
				"aria-selected": String(part.props.selected),
				"data-selected": part.props.selected ? "" : undefined,
				"data-failed": part.props.failed ? "" : undefined,
				"data-level": String(part.props.level),
			}),
			on: {
				click: (event, { props, api }) => {
					if (event.target instanceof Element && event.target.closest("[data-wf-fold]")) return;
					api.selectStep(props.value, { reason: "item-press", event });
				},
				keydown: (event, { el, props, api }) => {
					if (event.target !== el) return;
					if (event.key === "Enter" || event.key === " ") {
						event.preventDefault();
						api.selectStep(props.value, { reason: "item-press", event });
						return;
					}
					if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
						const rtl = el ? isRTL(el) : false;
						const forward = rtl ? event.key === "ArrowLeft" : event.key === "ArrowRight";
						if (forward) {
							if (props.hasChildren && !props.expanded) {
								event.preventDefault();
								api.expandStep(props.value, { reason: "arrow-key", event });
							} else if (props.hasChildren && props.expanded) {
								const firstChild = api.firstChildOf(props.value);
								if (firstChild) {
									event.preventDefault();
									api.roving.focus(firstChild);
								}
							}
						} else if (props.hasChildren && props.expanded) {
							event.preventDefault();
							api.collapseStep(props.value, { reason: "arrow-key", event });
						} else {
							const parentId = api.parentOf(props.value);
							if (parentId) {
								event.preventDefault();
								api.roving.focus(parentId);
							}
						}
						return;
					}
					if (el) api.roving.keydown(event, el);
				},
			},
			bind: (el, part) => {
				const offRoving = part.api.roving.bind(el, part);
				const offRecovery = part.api.recovery.bind(el, part);
				return () => {
					offRecovery();
					offRoving();
				};
			},
		}),
	}),
	agent: {
		actions: ["selectStep", "toggleFold", "closeDetail"],
		items: (api) => api.stepItems(),
	},
});

const { Root, Label, Grid, Axis, AxisCell, Group, Cell, Row } = createParts(runWaterfallPrimitive, {
	root: "section",
	label: "h3",
	grid: "div",
	axis: "div",
	axisCell: "div",
	group: "div",
	cell: "div",
	row: "div",
});

function outputIconName(kind: RunWaterfallOutputKind): "external" | "note" | "file" | "attach" {
	if (kind === "source") return "external";
	if (kind === "draft") return "note";
	if (kind === "link") return "attach";
	return "file";
}

function WaterfallGlyph() {
	return (
		<svg
			aria-hidden="true"
			viewBox="0 0 18 18"
			width={18}
			height={18}
			fill="none"
			stroke="currentColor"
			strokeWidth="1.6"
			strokeLinecap="round"
		>
			<path d="M3 4.5h5M6 9h6.5M9.5 13.5h5.5" />
		</svg>
	);
}

function PauseGlyph() {
	return (
		<svg
			aria-hidden="true"
			viewBox="0 0 16 16"
			width={14}
			height={14}
			fill="none"
			stroke="currentColor"
			strokeWidth="1.7"
			strokeLinecap="round"
		>
			<path d="M5.5 3.5v9M10.5 3.5v9" />
		</svg>
	);
}

function AlertGlyph() {
	return (
		<svg
			aria-hidden="true"
			viewBox="0 0 16 16"
			width={14}
			height={14}
			fill="none"
			stroke="currentColor"
			strokeWidth="1.7"
			strokeLinecap="round"
			strokeLinejoin="round"
		>
			<circle cx="8" cy="8" r="6" />
			<path d="M8 5v3.5M8 11h.01" />
		</svg>
	);
}

type DetailContentProps = {
	step: RunWaterfallStep;
	unit: RunWaterfallTimeUnit;
	locale: Locale;
	now?: number;
	inSheet: boolean;
	disabled?: boolean;
	onClose: () => void;
	onAction?: RunWaterfallProps["onAction"];
};

function DetailBody({ step, unit, locale, now, inSheet, disabled, onClose, onAction }: DetailContentProps) {
	const copy = COPY[locale];
	const effectiveDuration = stepDuration(step, now);
	const durationText =
		step.durationLabel ?? formatDuration(effectiveDuration, unit, locale, step.status === "running");
	const startText = formatAxisValue(step.start, unit, locale);
	const statusLabel = copy[step.status];
	const mateName = squadmateCharacterName(step.agent, locale);
	const detail = step.detail;
	const canRetryStep = Boolean(onAction && (detail?.retryable || step.status === "failed"));

	return (
		<div className={inSheet ? "ts-wf-detail ts-wf-detail--sheet" : "ts-wf-detail"} data-slot="run-waterfall-detail">
			<header className="ts-wf-detail__head">
				<div className="ts-wf-detail__who">
					<span className="ts-wf-detail__mate">
						<Squadmate agent={step.agent} state={agentStateForStep(step.status)} size={24} locale={locale} />
					</span>
					<div className="ts-wf-detail__titles">
						<strong className="ts-wf-detail__title">{step.title}</strong>
						<span className="ts-wf-detail__meta">
							{[mateName, copy.startAt(startText), copy.duration(durationText)].join(
								locale === "ar" ? "، " : " · ",
							)}
						</span>
					</div>
				</div>
				<div className="ts-wf-detail__right">
					<Badge tone={STEP_TONE[step.status]}>{statusLabel}</Badge>
					{inSheet ? null : (
						<Button
							variant="ghost"
							size="sm"
							className="ts-wf-detail__close"
							aria-label={copy.closeDetail}
							onClick={onClose}
						>
							<Icon name="close" size={14} />
						</Button>
					)}
				</div>
			</header>

			{detail?.error ? (
				<div className="ts-wf-detail__error" role="alert">
					<span className="ts-wf-ico" aria-hidden="true">
						<AlertGlyph />
					</span>
					<span>{detail.error}</span>
				</div>
			) : null}

			{detail && (detail.input || (detail.outputs && detail.outputs.length > 0)) ? (
				<div className="ts-wf-detail__cols">
					{detail.input ? (
						<div className="ts-wf-detail__block">
							<div className="ts-wf-detail__label">{copy.tookIn}</div>
							<p>{detail.input}</p>
						</div>
					) : null}
					{detail.outputs && detail.outputs.length > 0 ? (
						<div className="ts-wf-detail__block">
							<div className="ts-wf-detail__label">{copy.produced}</div>
							<ul className="ts-wf-out">
								{detail.outputs.map((output, index) => (
									<li key={`${output.kind}-${output.label}-${index}`} className="ts-wf-out__item">
										<span className="ts-wf-out__ico" aria-hidden="true">
											<Icon name={outputIconName(output.kind)} size={14} />
										</span>
										<div className="ts-wf-out__copy">
											<div className="ts-wf-out__head">
												{output.url ? (
													<a
														className="ts-wf-out__link"
														href={output.url}
														target="_blank"
														rel="noopener noreferrer"
													>
														{output.label}
													</a>
												) : (
													<strong className="ts-wf-out__label">{output.label}</strong>
												)}
												{output.kind === "link" && output.url ? (
													<span className="ts-wf-out__action" aria-hidden="true">
														{copy.openLink}
													</span>
												) : null}
											</div>
											{output.url ? (
												<span className="ts-wf-out__url">
													<bdi dir="ltr">{output.url}</bdi>
												</span>
											) : null}
											{output.meta ? <span className="ts-wf-out__meta">{output.meta}</span> : null}
										</div>
									</li>
								))}
							</ul>
						</div>
					) : null}
				</div>
			) : null}

			{canRetryStep ? (
				<div className="ts-wf-detail__actions">
					<Button
						variant="solid"
						size="sm"
						disabled={disabled}
						onClick={() => onAction?.("retry-step", { stepId: step.id })}
					>
						<Icon name="redo" size={14} />
						{copy.retryStep}
					</Button>
				</div>
			) : null}
		</div>
	);
}

export function RunWaterfall({
	title,
	subtitle,
	state,
	stats,
	steps,
	scale,
	unit = "minutes",
	ticks,
	now,
	pauseNote,
	locale = "en",
	selectedStepId,
	defaultSelectedStepId = null,
	onSelectedStepIdChange,
	expandedStepIds,
	defaultExpandedStepIds,
	onExpandedStepIdsChange,
	onAction,
	disabled,
	className,
	...props
}: RunWaterfallProps) {
	const copy = COPY[locale];
	const headingId = useId();
	const detail = useAutoHeight("smooth");
	const rows = useAutoHeight("smooth");
	const hostRef = useRef<HTMLDivElement | null>(null);
	const rowRefs = useRef(new Map<string, HTMLDivElement>());
	const [containerWidth, setContainerWidth] = useState<number>(0);

	const initialExpanded = useMemo(
		() => defaultExpandedStepIds ?? defaultExpandedFromSteps(steps),
		[defaultExpandedStepIds, steps],
	);
	const [uncontrolledSelected, setUncontrolledSelected] = useState<string | null>(defaultSelectedStepId);
	const [uncontrolledExpanded, setUncontrolledExpanded] = useState<string[]>(() => [...initialExpanded]);

	const activeSelectedId = selectedStepId !== undefined ? selectedStepId : uncontrolledSelected;
	const activeExpandedIds = expandedStepIds !== undefined ? expandedStepIds : uncontrolledExpanded;

	useEffect(() => {
		const el = hostRef.current;
		if (!el || typeof ResizeObserver === "undefined") return;
		const update = () => {
			const width = el.getBoundingClientRect().width;
			if (width > 0) setContainerWidth(width);
		};
		update();
		const observer = new ResizeObserver(update);
		observer.observe(el);
		return () => observer.disconnect();
	}, []);

	const resolvedDetailMode: "inline" | "side-sheet" | "bottom-sheet" = useMemo(() => {
		if (containerWidth === 0) return "inline";
		if (containerWidth < MOBILE_MAX_PX) return "bottom-sheet";
		if (containerWidth < COMPACT_MAX_PX) return "side-sheet";
		return "inline";
	}, [containerWidth]);

	const { allStepsById, parentByStepId, childrenByStepId, titlesByStepId, stepIds, firstRunningId } = useMemo(() => {
		const byId = new Map<string, RunWaterfallStep>();
		const parentMap: Record<string, string | undefined> = {};
		const childMap: Record<string, readonly string[] | undefined> = {};
		const titleMap: Record<string, string | undefined> = {};
		const ids: string[] = [];
		let runningId: string | null = null;

		const visit = (items: readonly RunWaterfallStep[], parentId?: string) => {
			for (const step of items) {
				byId.set(step.id, step);
				if (parentId !== undefined) {
					parentMap[step.id] = parentId;
				}
				titleMap[step.id] = step.title;
				ids.push(step.id);
				if (!runningId && step.status === "running") runningId = step.id;
				if (step.children?.length) {
					childMap[step.id] = step.children.map((ch) => ch.id);
					visit(step.children, step.id);
				}
			}
		};
		visit(steps);

		return {
			allStepsById: byId,
			parentByStepId: parentMap,
			childrenByStepId: childMap,
			titlesByStepId: titleMap,
			stepIds: ids,
			firstRunningId: runningId,
		};
	}, [steps]);

	const resolvedTicks = useMemo(() => (ticks && ticks.length > 0 ? ticks : defaultTicks(scale)), [scale, ticks]);
	const safeScale = scale > 0 ? scale : 1;
	const hasNow = state === "working" && typeof now === "number";
	const nowPct = hasNow ? Math.max(0, Math.min(100, (now / safeScale) * 100)) : null;

	const derivedStats: readonly RunWaterfallStat[] = useMemo(() => {
		if (stats && stats.length > 0) return stats;
		const nf = new Intl.NumberFormat(locale === "ar" ? "ar-EG-u-nu-arab" : "en-US");
		let totalSteps = 0;
		let doneSteps = 0;
		let outputsCount = 0;
		let maxEnd = 0;
		const agents = new Set<AgentSlug>();
		const visit = (items: readonly RunWaterfallStep[]) => {
			for (const step of items) {
				agents.add(step.agent);
				totalSteps += 1;
				if (step.status === "done") doneSteps += 1;
				outputsCount += step.detail?.outputs?.length ?? 0;
				const end = step.start + step.duration;
				if (end > maxEnd) maxEnd = end;
				if (step.children?.length) {
					visit(step.children);
				}
			}
		};
		visit(steps);
		const elapsedVal = now ?? maxEnd;
		return [
			{ label: copy.elapsed, value: formatDuration(elapsedVal, unit, locale) },
			{ label: copy.steps, value: `${nf.format(doneSteps)} / ${nf.format(totalSteps)}` },
			{ label: copy.outputs, value: nf.format(outputsCount) },
			{ label: copy.squadmates, value: nf.format(agents.size) },
		];
	}, [copy, locale, now, stats, steps, unit]);

	const selectedStep = activeSelectedId ? (allStepsById.get(activeSelectedId) ?? null) : null;

	const detailFocusTarget = (id: string): HTMLDivElement | null => {
		for (let candidate: string | undefined = id; candidate; candidate = parentByStepId[candidate]) {
			const row = rowRefs.current.get(candidate);
			if (row) return row;
		}
		return rowRefs.current.values().next().value ?? null;
	};

	const handleSelectChange = (next: string | null, details: ChangeDetails) => {
		onSelectedStepIdChange?.(next, details);
		if (details.canceled) return;
		if (selectedStepId === undefined) setUncontrolledSelected(next);
		if (next === null && activeSelectedId !== null) detailFocusTarget(activeSelectedId)?.focus();
	};

	const handleExpandedChange = (next: string[], details: ChangeDetails) => {
		onExpandedStepIdsChange?.(next, details);
		if (details.canceled) return;
		if (expandedStepIds === undefined) setUncontrolledExpanded(next);
	};

	const closeSelection = () => {
		handleSelectChange(null, makeDetails("close-button", "programmatic"));
	};

	const toggleParentFold = (id: string) => {
		const isExpanded = activeExpandedIds.includes(id);
		const next = isExpanded ? activeExpandedIds.filter((item) => item !== id) : [...activeExpandedIds, id];
		handleExpandedChange(next, makeDetails("item-press", "mouse"));
	};

	const nf = new Intl.NumberFormat(locale === "ar" ? "ar-EG-u-nu-arab" : "en-US");

	const renderStepRow = (step: RunWaterfallStep, level: number): ReactNode => {
		const isChild = level > 1;
		const depth = level - 1;
		const hasChildren = Boolean(step.children?.length);
		const isExpanded = hasChildren && activeExpandedIds.includes(step.id);
		const isSelected = activeSelectedId === step.id;
		const effectiveDuration = stepDuration(step, now);
		const startPct = Math.max(0, Math.min(100, (step.start / safeScale) * 100));
		const widthPct = Math.min(100 - startPct, Math.max(3.5, (effectiveDuration / safeScale) * 100));
		const endPct = startPct + widthPct;
		const durationText =
			step.durationLabel ?? formatDuration(effectiveDuration, unit, locale, step.status === "running");
		const startText = formatAxisValue(step.start, unit, locale);
		const mateName = squadmateCharacterName(step.agent, locale);
		const statusLabel = copy[step.status];
		const rowAriaLabel = `${step.title}, ${mateName}, ${statusLabel}, ${copy.startAt(startText)}, ${copy.duration(durationText)}`;

		const durBefore = endPct > 84 || (nowPct !== null && endPct <= nowPct + 0.5 && nowPct - endPct < 14);
		const descendantCount = hasChildren && !isExpanded ? countDescendants(step) : 0;

		const barClass = [
			"ts-wf-bar",
			isChild ? "ts-wf-bar--child" : "ts-wf-bar--parent",
			step.status === "running" && "ts-wf-bar--running",
			step.status === "paused" && "ts-wf-bar--paused",
			step.status === "failed" && "ts-wf-bar--failed",
		]
			.filter(Boolean)
			.join(" ");

		const foldButton = hasChildren ? (
			<button
				type="button"
				tabIndex={-1}
				className="ts-wf-fold"
				data-wf-fold=""
				data-expanded={isExpanded ? "true" : "false"}
				aria-label={`${isExpanded ? copy.fold : copy.unfold} ${step.title}`}
				onClick={(event) => {
					event.stopPropagation();
					toggleParentFold(step.id);
				}}
			>
				<span className="ts-wf-fold__ico" aria-hidden="true">
					<Icon name="chevron" size={14} />
				</span>
			</button>
		) : null;

		return (
			<Row
				key={step.id}
				ref={(el) => {
					if (el) rowRefs.current.set(step.id, el);
					else rowRefs.current.delete(step.id);
				}}
				value={step.id}
				level={level}
				hasChildren={hasChildren}
				expanded={isExpanded}
				selected={isSelected}
				failed={step.status === "failed"}
				aria-label={rowAriaLabel}
				style={depth > 0 ? ({ "--ts-wf-depth": depth } as CSSProperties) : undefined}
				className={["ts-wf-row", isChild && "ts-wf-row--child"].filter(Boolean).join(" ")}
			>
				<Cell className="ts-wf-row__label">
					{isChild ? (
						<>
							<span className="ts-wf-row__tree" aria-hidden="true" />
							{foldButton}
						</>
					) : (
						(foldButton ?? <span className="ts-wf-fold-spacer" aria-hidden="true" />)
					)}

					{isChild ? (
						<span className="ts-wf-row__glyph" aria-hidden="true">
							<Icon name="file" size={14} />
						</span>
					) : (
						<span className="ts-wf-row__mate">
							<Squadmate
								agent={step.agent}
								state={agentStateForStep(step.status)}
								size={24}
								locale={locale}
								animated={step.id === firstRunningId}
							/>
						</span>
					)}

					<div className="ts-wf-row__copy">
						<span className="ts-wf-row__title">{step.title}</span>
						<span className="ts-wf-row__sub">
							{isChild
								? (step.kind ?? mateName)
								: step.kind
									? `${mateName}${locale === "ar" ? "، " : " · "}${step.kind}`
									: mateName}
						</span>
					</div>

					{descendantCount > 0 ? (
						<span className="ts-wf-count-chip">
							{copy.nestedCount(descendantCount, nf.format(descendantCount))}
						</span>
					) : null}

					<span className="ts-wf-row__mob-dur" aria-hidden="true">
						{durationText}
					</span>
				</Cell>

				<Cell className="ts-wf-row__track">
					{nowPct !== null ? (
						<span
							className="ts-wf-row__mob-now"
							style={{ insetInlineStart: `${nowPct.toFixed(2)}%` }}
							aria-hidden="true"
						/>
					) : null}
					<div
						data-status={step.status}
						className={barClass}
						style={{
							insetInlineStart: `${startPct.toFixed(2)}%`,
							inlineSize: `${widthPct.toFixed(2)}%`,
						}}
						title={`${step.title} (${durationText})`}
					/>
					<span
						className={durBefore ? "ts-wf-dur ts-wf-dur--before" : "ts-wf-dur"}
						style={{
							insetInlineStart: durBefore
								? `calc(${startPct.toFixed(2)}% - var(--ts-space-1-5))`
								: `calc(${endPct.toFixed(2)}% + var(--ts-space-2))`,
						}}
						aria-hidden="true"
					>
						{durationText}
					</span>
				</Cell>
			</Row>
		);
	};

	const renderStepTree = (step: RunWaterfallStep, level: number): ReactNode[] => {
		const rows: ReactNode[] = [renderStepRow(step, level)];
		const isExpanded = Boolean(step.children?.length && activeExpandedIds.includes(step.id));
		if (isExpanded && step.children) {
			for (const child of step.children) {
				rows.push(...renderStepTree(child, level + 1));
			}
		}
		return rows;
	};

	let footerAction: ReactNode = null;
	if (onAction) {
		if (state === "working") {
			footerAction = (
				<Button variant="soft" size="sm" disabled={disabled} onClick={() => onAction("pause")}>
					<PauseGlyph />
					{copy.pause}
				</Button>
			);
		} else if (state === "paused") {
			footerAction = (
				<Button variant="solid" size="sm" disabled={disabled} onClick={() => onAction("resume")}>
					<Icon name="play" size={14} />
					{copy.resume}
				</Button>
			);
		} else if (state === "failed") {
			footerAction = (
				<Button variant="soft" size="sm" disabled={disabled} onClick={() => onAction("retry")}>
					<Icon name="redo" size={14} />
					{copy.retry}
				</Button>
			);
		}
	}

	const rootClassName =
		typeof className === "function"
			? (rootState: Parameters<typeof className>[0]) =>
					["ts-waterfall", `ts-waterfall--${state}`, className(rootState)].filter(Boolean).join(" ")
			: ["ts-waterfall", `ts-waterfall--${state}`, className].filter(Boolean).join(" ");

	return (
		<div ref={hostRef} className="ts-waterfall-host" data-detail-mode={resolvedDetailMode}>
			<Root
				{...props}
				selectedStepId={activeSelectedId}
				onSelectedStepIdChange={handleSelectChange}
				expandedStepIds={activeExpandedIds}
				onExpandedStepIdsChange={handleExpandedChange}
				parentByStepId={parentByStepId}
				childrenByStepId={childrenByStepId}
				titlesByStepId={titlesByStepId}
				stepIds={stepIds}
				label={props["aria-label"] ?? title}
				data-state={state}
				className={rootClassName}
			>
				<header className="ts-wf-head">
					<div className="ts-wf-head__top">
						<div className="ts-wf-head__id">
							<span className="ts-wf-head__icon" aria-hidden="true">
								<WaterfallGlyph />
							</span>
							<div className="ts-wf-head__copy">
								<Label id={headingId} className="ts-wf-head__title">
									{title}
								</Label>
								{subtitle ? <p className="ts-wf-head__sub">{subtitle}</p> : null}
							</div>
						</div>
						<Badge tone={STATE_TONE[state]} className="ts-wf-badge">
							{state === "working" ? <span className="ts-wf-live-dot" aria-hidden="true" /> : null}
							{copy[state]}
						</Badge>
					</div>

					<div className="ts-wf-stats">
						{derivedStats.map((stat) => (
							<div key={stat.label} className="ts-wf-stat" data-slot="run-waterfall-stat">
								<span className="ts-wf-stat__label">{stat.label}</span>
								<strong className="ts-wf-stat__value">{isolateCurrency(stat.value)}</strong>
							</div>
						))}
					</div>

					{pauseNote ? (
						<div className="ts-wf-banner ts-wf-banner--warning">
							<span className="ts-wf-ico" aria-hidden="true">
								<PauseGlyph />
							</span>
							<span>{pauseNote}</span>
						</div>
					) : null}
				</header>

				<Grid className="ts-wf-grid" aria-label={title}>
					<Axis className={hasNow ? "ts-wf-axis has-now" : "ts-wf-axis"}>
						<AxisCell className="ts-wf-axis__label">{copy.steps}</AxisCell>
						<AxisCell className="ts-wf-axis__ticks">
							{resolvedTicks.map((tick, index) => {
								const pct = Math.max(0, Math.min(100, (tick / safeScale) * 100));
								const align = index === 0 ? "is-first" : index === resolvedTicks.length - 1 ? "is-last" : "";
								return (
									<span
										key={tick}
										className={`ts-wf-tick ${align}`.trim()}
										style={{ insetInlineStart: `${pct.toFixed(2)}%` }}
									>
										{formatAxisValue(tick, unit, locale)}
									</span>
								);
							})}
							{nowPct !== null ? (
								<span className="ts-wf-now-tag" style={{ insetInlineStart: `${nowPct.toFixed(2)}%` }}>
									{copy.now}
								</span>
							) : null}
						</AxisCell>
					</Axis>

					<div className="ts-wf-body">
						<div className="ts-wf-backdrop" aria-hidden="true">
							<div className="ts-wf-backdrop__spacer" />
							<div className="ts-wf-backdrop__tracks">
								{resolvedTicks.map((tick) => {
									const pct = Math.max(0, Math.min(100, (tick / safeScale) * 100));
									return (
										<span
											key={tick}
											className="ts-wf-gridline"
											style={{ insetInlineStart: `${pct.toFixed(2)}%` }}
										/>
									);
								})}
								{nowPct !== null ? (
									<span className="ts-wf-playhead" style={{ insetInlineStart: `${nowPct.toFixed(2)}%` }}>
										<span className="ts-wf-playhead__dot" />
									</span>
								) : null}
							</div>
						</div>

						<div ref={rows.outerRef}>
							<div ref={rows.innerRef} className="ts-wf-rows">
								{steps.map((step) => (
									<Group key={step.id} className="ts-wf-group">
										{renderStepTree(step, 1)}
									</Group>
								))}
							</div>
						</div>
					</div>
				</Grid>

				<div ref={detail.outerRef}>
					<div ref={detail.innerRef}>
						{selectedStep && resolvedDetailMode === "inline" ? (
							<div
								className="ts-wf-detail-wrap"
								ref={(element) => {
									if (!element) return;
									return () => {
										if (!element.contains(document.activeElement)) return;
										queueMicrotask(() => {
											if (!element.isConnected && document.activeElement === document.body) {
												detailFocusTarget(selectedStep.id)?.focus();
											}
										});
									};
								}}
							>
								<DetailBody
									step={selectedStep}
									unit={unit}
									locale={locale}
									now={now}
									inSheet={false}
									disabled={disabled}
									onClose={closeSelection}
									onAction={onAction}
								/>
							</div>
						) : null}
					</div>
				</div>
				<footer className="ts-wf-foot">
					<div className="ts-wf-legend">
						<span className="ts-wf-legend__item">
							<span className="ts-wf-legend__swatch ts-wf-legend__swatch--done" aria-hidden="true" />
							{copy.done}
						</span>
						<span className="ts-wf-legend__item">
							<span className="ts-wf-legend__swatch ts-wf-legend__swatch--running" aria-hidden="true" />
							{copy.running}
						</span>
						<span className="ts-wf-legend__item">
							<span className="ts-wf-legend__swatch ts-wf-legend__swatch--paused" aria-hidden="true" />
							{copy.paused}
						</span>
						<span className="ts-wf-legend__item">
							<span className="ts-wf-legend__swatch ts-wf-legend__swatch--failed" aria-hidden="true" />
							{copy.failed}
						</span>
					</div>
					{footerAction ? <div className="ts-wf-foot__actions">{footerAction}</div> : null}
				</footer>
			</Root>

			{selectedStep && resolvedDetailMode !== "inline" ? (
				<Dialog
					open
					presentation="sheet"
					onOpenChange={(open, details) => {
						if (!open) {
							handleSelectChange(null, details);
						}
					}}
				>
					<DialogBackdrop />
					<DialogContent
						finalFocus={() => detailFocusTarget(selectedStep.id)}
						className={
							resolvedDetailMode === "side-sheet"
								? "ts-wf-sheet ts-wf-sheet--side"
								: "ts-wf-sheet ts-wf-sheet--bottom"
						}
						data-sheet-kind={resolvedDetailMode}
					>
						{resolvedDetailMode === "bottom-sheet" ? (
							<div className="ts-wf-sheet__handle" aria-hidden="true" />
						) : null}
						<div className="ts-wf-sheet__bar">
							<DialogTitle className="ts-wf-sheet__title">{copy.stepDetails}</DialogTitle>
							<DialogClose
								render={<Button variant="ghost" size="sm" className="ts-wf-detail__close" />}
								aria-label={copy.closeDetail}
							>
								<Icon name="close" size={14} />
							</DialogClose>
						</div>
						<div className="ts-wf-sheet__body">
							<DetailBody
								step={selectedStep}
								unit={unit}
								locale={locale}
								now={now}
								inSheet
								disabled={disabled}
								onClose={closeSelection}
								onAction={onAction}
							/>
						</div>
					</DialogContent>
				</Dialog>
			) : null}
		</div>
	);
}
