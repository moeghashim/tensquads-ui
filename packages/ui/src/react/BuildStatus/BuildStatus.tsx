"use client";

import { definePrimitive } from "@ui-sdk/core";
import { createParts } from "@ui-sdk/react/primitive";
import { Component, type ComponentProps, type CSSProperties, type ReactNode, useId, useRef } from "react";
import type { AgentSlug, AgentState, Locale } from "../../schemas/index.js";
import { animateLayoutChanges, measureLayout, stopLayoutMotion } from "../internal/motion/layout.js";
import { prefersReducedMotion } from "../internal/motion/spring.js";
import { Progress } from "../Progress/Progress.js";
import { Squadmate } from "../Squadmate/Squadmate.js";
import { type NowSnapshot, playPictures, snapshotNow } from "./handoff-picture.js";

export type BuildStatusStageState = "queued" | "running" | "done";

export type BuildStatusStage = {
	id: string;
	label: string;
	state: BuildStatusStageState;
	agent?: AgentSlug;
	detail?: string;
};

export type BuildStatusLabels = {
	/** Step text. `{n}` is the place of the running stage and `{m}` the number of stages. */
	step: string;
	now: string;
	done: string;
	next: string;
	/** Live announcement for a stage that is done. `{label}` is the stage label. */
	stageDone: string;
	/** Live announcement for the new running stage. `{label}` is the stage label. */
	stageRunning: string;
};

export type BuildStatusProps = Omit<ComponentProps<"section">, "title" | "children"> & {
	heading: string;
	stages: readonly BuildStatusStage[];
	title: string;
	status?: string;
	progress?: number;
	children?: ReactNode;
	footer?: ReactNode;
	locale?: Locale;
	labels?: Partial<BuildStatusLabels>;
};

const DEFAULT_LABELS: Record<Locale, BuildStatusLabels> = {
	en: {
		step: "Step {n} of {m}",
		now: "Now",
		done: "Done",
		next: "Next",
		stageDone: "{label} is done",
		stageRunning: "Now: {label}",
	},
	ar: {
		step: "الخطوة {n} من {m}",
		now: "الآن",
		done: "تم",
		next: "التالي",
		stageDone: "{label}: تم",
		stageRunning: "الآن: {label}",
	},
};

type PanelState = "idle" | "running" | "done";

function formatNumber(value: number, locale: Locale): string {
	return new Intl.NumberFormat(locale === "ar" ? "ar-EG-u-nu-arab" : "en-US").format(value);
}

function fill(template: string, values: Record<string, string>): string {
	return template.replace(/\{(\w+)\}/g, (match, key: string) => values[key] ?? match);
}

function resolvePanelState(stages: readonly BuildStatusStage[]): PanelState {
	if (stages.some((stage) => stage.state === "running")) return "running";
	if (stages.length > 0 && stages.every((stage) => stage.state === "done")) return "done";
	return "idle";
}

/** The stage the "Now" card is about: the running stage, else the first queued stage, else the last stage. */
function currentIndex(stages: readonly BuildStatusStage[]): number {
	const running = stages.findIndex((stage) => stage.state === "running");
	if (running !== -1) return running;
	const queued = stages.findIndex((stage) => stage.state === "queued");
	if (queued !== -1) return queued;
	return stages.length - 1;
}

export function buildStatusStepText(
	stages: readonly BuildStatusStage[],
	locale: Locale = "en",
	template: string = DEFAULT_LABELS[locale].step,
): string {
	const index = currentIndex(stages);
	return fill(template, {
		n: formatNumber(index + 1, locale),
		m: formatNumber(stages.length, locale),
	});
}

function clampProgress(progress: number | undefined): number | undefined {
	if (typeof progress !== "number" || !Number.isFinite(progress)) return undefined;
	return Math.min(1, Math.max(0, progress));
}

/** A running stage with `progress` of 1 has finished its work but is still the current stage. */
function isComplete(stages: readonly BuildStatusStage[], progress: number | undefined): boolean {
	return clampProgress(progress) === 1 && stages.some((stage) => stage.state === "running");
}

/** Stages whose work is finished: done stages, and the running stage when it is complete. */
function finishedIds(stages: readonly BuildStatusStage[], progress: number | undefined): Set<string> {
	const complete = isComplete(stages, progress);
	return new Set(
		stages
			.filter((stage) => stage.state === "done" || (complete && stage.state === "running"))
			.map((stage) => stage.id),
	);
}

function buildAnnouncement(
	previous: ReadonlyMap<string, BuildStatusStageState>,
	announced: Set<string>,
	stages: readonly BuildStatusStage[],
	progress: number | undefined,
	labels: BuildStatusLabels,
	locale: Locale,
): string | undefined {
	const parts: string[] = [];
	const finished = finishedIds(stages, progress);
	let reset = false;
	for (const id of announced) {
		if (finished.has(id)) continue;
		announced.delete(id);
		reset = true;
	}
	for (const stage of stages) {
		if (!finished.has(stage.id) || announced.has(stage.id)) continue;
		announced.add(stage.id);
		if (!previous.has(stage.id)) continue;
		parts.push(fill(labels.stageDone, { label: stage.label }));
	}
	const running = stages.find((stage) => stage.state === "running");
	for (const [id, state] of previous) {
		if (state === "running" && id !== running?.id) reset = true;
		if (running && id === running.id && state !== "running") {
			parts.push(fill(labels.stageRunning, { label: running.label }));
		}
	}
	if (!reset && parts.length === 0) return undefined;
	return parts.join(locale === "ar" ? "، " : ". ");
}

type BuildStatusPrimitiveOptions = {
	stages: readonly BuildStatusStage[];
	progress: number | undefined;
	locale: Locale;
	labels: BuildStatusLabels;
};

const buildStatusPrimitive = definePrimitive({
	name: "build-status",
	options: {
		stages: "value",
		progress: "value",
		locale: "string",
		labels: "value",
	},
	state: (options: BuildStatusPrimitiveOptions) => ({
		panelState: resolvePanelState(options.stages),
		complete: isComplete(options.stages, options.progress),
		announcement: "",
	}),
	sync: (options) => ({
		panelState: resolvePanelState(options.stages),
		complete: isComplete(options.stages, options.progress),
	}),
	api: (context) => {
		const initial = context.options();
		let previous = new Map(initial.stages.map((stage) => [stage.id, stage.state]));
		const announced = finishedIds(initial.stages, initial.progress);

		context.onOptions((options) => {
			const announcement = buildAnnouncement(
				previous,
				announced,
				options.stages,
				options.progress,
				options.labels,
				options.locale,
			);
			previous = new Map(options.stages.map((stage) => [stage.id, stage.state]));
			if (announcement !== undefined) context.store.set({ announcement });
		});

		return {};
	},
	slots: (slot) => ({
		root: slot<{ label: string }>({
			props: { label: "string" },
			attrs: (state, { props }) => ({
				"aria-label": props.label,
				"data-state": state.panelState,
				"data-complete": state.complete ? "" : undefined,
			}),
		}),
		live: slot<object, { announcement: string }>({
			role: "status",
			attrs: () => ({
				"aria-live": "polite",
				"aria-atomic": "true",
			}),
			state: (state) => ({ announcement: state.announcement }),
		}),
	}),
});

const { Root: BuildStatusRoot, Live: BuildStatusLive } = createParts(buildStatusPrimitive, {
	root: "section",
	live: "div",
});

/** Text that rises in when it changes after the first render. */
function RiseText({ text, className, slot }: { text: string; className: string; slot: string }) {
	const initial = useRef(text);
	const changed = useRef(false);
	if (text !== initial.current) changed.current = true;
	return (
		<span key={text} className={className} data-slot={slot} data-rise={changed.current ? "" : undefined}>
			{text}
		</span>
	);
}

type LayoutBoxes = ReturnType<typeof measureLayout>;

type StageHandoffProps = {
	running: string | undefined;
	scope: () => HTMLElement | null;
};

const HANDOFF = "data-handoff";
const ENTER = "data-handoff-enter";
const HANDOFF_TARGETS = [
	"[data-ts-layout-key]",
	`[${ENTER}]`,
	`[${ENTER}] .ts-build-status__row-text`,
	".ts-build-status__title",
	".ts-build-status__status",
	".ts-build-status__bar",
	".ts-build-status__scene",
	".ts-build-status__footer",
	".ts-build-status__ghost",
	".ts-build-status__shell",
	".ts-build-status__cap",
].join(", ");

type Snapshot = { boxes: LayoutBoxes; now: NowSnapshot | undefined };

/**
 * Plays the stage handoff with the internal layout helper (D36, D73). The stages come from the host as
 * props, so the boxes are read before React changes the DOM (`getSnapshotBeforeUpdate`), from where the
 * elements are at that moment, and the FLIP plays after the commit. Renders nothing.
 */
class StageHandoff extends Component<StageHandoffProps, object, Snapshot | null> {
	private settled: (() => void) | undefined;

	getSnapshotBeforeUpdate(previous: StageHandoffProps): Snapshot | null {
		if (previous.running === undefined || this.props.running === undefined) return null;
		if (previous.running === this.props.running) return null;
		const scope = this.props.scope();
		if (!scope) return null;
		const card = scope.querySelector<HTMLElement>('[data-slot="build-status-now"]');
		const snapshot: Snapshot = { boxes: measureLayout(scope), now: card ? snapshotNow(card) : undefined };
		const first = snapshot.boxes;
		if (!this.settled || typeof DOMMatrixReadOnly !== "function") return snapshot;
		// A portrait on its curve is beside the path that the layout helper reads.
		for (const mate of scope.querySelectorAll<HTMLElement>("[data-ts-layout-key]")) {
			const [x, y] = (getComputedStyle(mate).translate || "").split(" ").map(Number.parseFloat);
			const box = first.get(mate.dataset.tsLayoutKey);
			if (!box) continue;
			box.x += x || 0;
			box.y += y || 0;
		}
		for (const row of scope.querySelectorAll<HTMLElement>('[data-slot="build-status-row"]')) {
			const transform = getComputedStyle(row).transform;
			if (!transform || transform === "none") continue;
			const box = first.get(row.dataset.tsLayoutKey);
			const mate = first.get(row.querySelector<HTMLElement>("[data-ts-layout-key]")?.dataset.tsLayoutKey);
			if (!box || !mate) continue;
			const { a, d, e, f } = new DOMMatrixReadOnly(transform);
			mate.x = box.x + (mate.x - box.x + e) * a;
			mate.y = box.y + (mate.y - box.y + f) * d;
			mate.width *= a;
			mate.height *= d;
		}
		return snapshot;
	}

	componentDidUpdate(previous: StageHandoffProps, _state: object, snapshot: Snapshot | null) {
		const scope = this.props.scope();
		if (!scope || previous.running === this.props.running) return;
		const pending = new Set(
			Array.from(scope.querySelectorAll<HTMLElement>(`[${ENTER}]`)).filter((element) => {
				const text = element.querySelector(".ts-build-status__row-text") ?? element;
				return getComputedStyle(text).opacity === "0";
			}),
		);
		this.settled?.();

		// Read the boxes at rest: an earlier travel stops here, and its elements start from where they were.
		stopLayoutMotion(scope);
		if (!snapshot || previous.running === undefined || this.props.running === undefined) return;
		const reduced = prefersReducedMotion(scope);
		const fresh = reduced
			? []
			: scope.querySelectorAll(
					'.ts-build-status__meter > [data-state="running"], .ts-build-status__now > .ts-build-status__bar',
				);
		for (const element of fresh) element.setAttribute("data-fresh", "");
		const first = snapshot.boxes;
		const now = measureLayout(scope);
		const entering: HTMLElement[] = [];
		for (const element of scope.querySelectorAll<HTMLElement>("[data-ts-layout-key]")) {
			const key = element.dataset.tsLayoutKey ?? "";
			if (first.has(key) && !pending.has(element)) continue;
			// A row, list label or portrait with no old place comes in with its own entry.
			if (element.dataset.slot === "build-status-row" || /^(mate|label):/.test(key)) entering.push(element);
		}

		// A portrait inside a row that stays moves with its row. Take the row's travel out of the portrait's own.
		for (const row of scope.querySelectorAll<HTMLElement>('[data-slot="build-status-row"][data-ts-layout-key]')) {
			const rowFrom = first.get(row.dataset.tsLayoutKey ?? "");
			const rowTo = now.get(row.dataset.tsLayoutKey ?? "");
			const mateKey = row.querySelector<HTMLElement>("[data-ts-layout-key]")?.dataset.tsLayoutKey;
			const mateFrom = mateKey ? first.get(mateKey) : undefined;
			const mateTo = mateKey ? now.get(mateKey) : undefined;
			if (!rowFrom || !rowTo || !mateKey || !mateFrom || !mateTo) continue;
			const scaleX = rowFrom.width / rowTo.width;
			const scaleY = rowFrom.height / rowTo.height;
			if (!scaleX || !scaleY || !rowTo.width || !rowTo.height) continue;
			const from = {
				x: rowTo.x + (mateFrom.x - rowFrom.x) / scaleX,
				y: rowTo.y + (mateFrom.y - rowFrom.y) / scaleY,
				width: mateFrom.width / scaleX,
				height: mateFrom.height / scaleY,
			};
			const still =
				Math.abs(from.x - mateTo.x) < 0.5 &&
				Math.abs(from.y - mateTo.y) < 0.5 &&
				Math.abs(from.width - mateTo.width) < 0.5 &&
				Math.abs(from.height - mateTo.height) < 0.5;
			if (still) first.delete(mateKey);
			else first.set(mateKey, from);
		}

		scope.setAttribute(HANDOFF, "");
		for (const element of entering) element.setAttribute(ENTER, "");
		animateLayoutChanges(scope, first);
		const removePictures = playPictures(
			scope,
			snapshot.now,
			{ leaving: `mate:${previous.running}`, arriving: `mate:${this.props.running}`, first, now },
			reduced,
		);

		// Wait for the handoff's own animations only. A scene may start animations of its own.
		const own = (animation: Animation) => {
			const target = animation.effect instanceof KeyframeEffect ? animation.effect.target : null;
			// The frozen animations inside the copy of the old card never finish.
			if (!(target instanceof Element) || target.matches(".ts-build-status__ghost *")) return false;
			return target.matches(HANDOFF_TARGETS) && scope.contains(target);
		};
		const finite =
			typeof scope.getAnimations === "function" ? scope.getAnimations({ subtree: true }).filter(own) : [];
		const preference = scope.ownerDocument.defaultView?.matchMedia?.("(prefers-reduced-motion: reduce)");
		const stopIfReduced = () => {
			if (!prefersReducedMotion(scope)) return;
			stopLayoutMotion(scope);
			this.settled?.();
		};
		const observer = new MutationObserver(stopIfReduced);
		if (!reduced) {
			preference?.addEventListener("change", stopIfReduced);
			for (let node: HTMLElement | null = scope; node; node = node.parentElement) {
				observer.observe(node, { attributeFilter: ["data-ts-motion-reduced"] });
			}
		}
		const settle = () => {
			if (this.settled !== settle) return;
			observer.disconnect();
			preference?.removeEventListener("change", stopIfReduced);
			removePictures();
			for (const element of fresh) element.removeAttribute("data-fresh");
			for (const element of entering) element.removeAttribute(ENTER);
			for (const text of scope.querySelectorAll(".ts-build-status__now > .ts-build-status__now-head [data-rise]")) {
				text.removeAttribute("data-rise");
			}
			scope.removeAttribute(HANDOFF);
			this.settled = undefined;
		};
		this.settled = settle;
		void Promise.allSettled(finite.map((animation) => animation.finished)).then(settle);
	}

	componentWillUnmount() {
		const scope = this.props.scope();
		if (scope) stopLayoutMotion(scope);
		this.settled?.();
	}

	render() {
		return null;
	}
}

function StageRow({ stage, state, locale }: { stage: BuildStatusStage; state: "done" | "queued"; locale: Locale }) {
	return (
		<li
			className="ts-build-status__row"
			data-slot="build-status-row"
			data-state={state}
			data-ts-layout-key={`row:${state}:${stage.id}`}
		>
			{stage.agent ? (
				<span
					className="ts-build-status__row-mate"
					data-slot="build-status-row-squadmate"
					data-ts-layout-key={`mate:${stage.id}`}
				>
					<Squadmate agent={stage.agent} state={state === "done" ? "done" : "idle"} size={30} locale={locale} />
				</span>
			) : null}
			<span className="ts-build-status__row-text">
				<span className="ts-build-status__row-label" data-slot="build-status-row-label">
					{stage.label}
				</span>
				{stage.detail ? (
					<span className="ts-build-status__row-detail" data-slot="build-status-row-detail">
						{stage.detail}
					</span>
				) : null}
			</span>
		</li>
	);
}

export function BuildStatus({
	heading,
	stages,
	title,
	status,
	progress,
	children,
	footer,
	locale = "en",
	labels: labelOverrides,
	className,
	"aria-label": ariaLabel,
	...props
}: BuildStatusProps) {
	const labels: BuildStatusLabels = { ...DEFAULT_LABELS[locale], ...labelOverrides };
	const id = useId();
	const doneListId = `${id}-done`;
	const nextListId = `${id}-next`;
	const nowId = `${id}-now`;
	const headRef = useRef<HTMLDivElement>(null);

	const panelState = resolvePanelState(stages);
	const index = currentIndex(stages);
	const current = index >= 0 ? stages[index] : undefined;
	const running = current?.state === "running" ? current.id : undefined;
	const stepText = stages.length > 0 ? buildStatusStepText(stages, locale, labels.step) : "";
	const separator = locale === "ar" ? "، " : ", ";
	const meterLabel = current ? `${stepText}${separator}${current.label}` : stepText;

	const value = clampProgress(progress);
	const complete = isComplete(stages, progress);
	let barValue: number | null;
	if (panelState === "done") barValue = 100;
	else if (value !== undefined) barValue = value * 100;
	else barValue = panelState === "running" ? null : 0;

	const doneStages = stages.filter((stage) => stage.state === "done");
	const nextStages = stages.filter((stage) => stage.state === "queued");

	let mateState: AgentState = "idle";
	if (current?.state === "running") mateState = complete ? "done" : "running";
	else if (current?.state === "done") mateState = "done";

	return (
		<BuildStatusRoot
			{...props}
			stages={stages}
			progress={progress}
			locale={locale}
			labels={labels}
			label={ariaLabel ?? heading}
			className={["ts-build-status", className].filter(Boolean).join(" ")}
		>
			<div ref={headRef} className="ts-build-status__head" data-slot="build-status-head">
				<h2 className="ts-build-status__heading" data-slot="build-status-heading">
					{heading}
				</h2>
				{stepText ? (
					<span className="ts-build-status__step" data-slot="build-status-step">
						{stepText}
					</span>
				) : null}
			</div>

			{stages.length > 0 ? (
				<div className="ts-build-status__meter" data-slot="build-status-meter" role="img" aria-label={meterLabel}>
					{stages.map((stage) => (
						<span
							key={stage.id}
							className="ts-build-status__segment"
							data-slot="build-status-segment"
							data-state={stage.state}
							data-indeterminate={stage.state === "running" && value === undefined ? "" : undefined}
							aria-hidden="true"
							style={
								stage.state === "running" && value !== undefined
									? ({ "--ts-build-status-fill": `${value * 100}%` } as CSSProperties)
									: undefined
							}
						/>
					))}
				</div>
			) : null}

			<div className="ts-build-status__group" data-slot="build-status-now-group">
				<span className="ts-build-status__label" id={nowId}>
					{labels.now}
				</span>
				{/* biome-ignore lint/a11y/useSemanticElements: Read-only status card, not a form; a fieldset would be wrong. */}
				<div
					className="ts-build-status__now"
					data-slot="build-status-now"
					data-state={panelState}
					role="group"
					aria-labelledby={nowId}
				>
					<div className="ts-build-status__now-head">
						{current?.agent ? (
							<span
								className="ts-build-status__now-mate"
								data-slot="build-status-squadmate"
								data-ts-layout-key={running === undefined ? undefined : `mate:${running}`}
							>
								<Squadmate
									key={current.id}
									agent={current.agent}
									state={mateState}
									size={44}
									locale={locale}
									animated={mateState === "running"}
								/>
							</span>
						) : null}
						<div className="ts-build-status__now-text">
							<RiseText text={title} className="ts-build-status__title" slot="build-status-title" />
							{status ? (
								<RiseText text={status} className="ts-build-status__status" slot="build-status-status" />
							) : null}
						</div>
					</div>
					<Progress
						key={current?.id}
						className="ts-build-status__bar"
						value={barValue}
						locale={locale}
						aria-label={title}
						style={{ "--ts-build-status-bar": `${barValue ?? 0}%` } as CSSProperties}
					/>
					{children !== undefined && children !== null ? (
						<div className="ts-build-status__scene" data-slot="build-status-scene">
							{children}
						</div>
					) : null}
					{footer !== undefined && footer !== null ? (
						<div className="ts-build-status__footer" data-slot="build-status-footer">
							{footer}
						</div>
					) : null}
				</div>
			</div>

			{doneStages.length > 0 ? (
				<div className="ts-build-status__group" data-slot="build-status-done-group">
					<span className="ts-build-status__label" id={doneListId} data-ts-layout-key="label:done">
						{labels.done}
					</span>
					<ol className="ts-build-status__list" data-slot="build-status-done" aria-labelledby={doneListId}>
						{doneStages.map((stage) => (
							<StageRow key={stage.id} stage={stage} state="done" locale={locale} />
						))}
					</ol>
				</div>
			) : null}

			{nextStages.length > 0 ? (
				<div className="ts-build-status__group" data-slot="build-status-next-group">
					<span className="ts-build-status__label" id={nextListId} data-ts-layout-key="label:next">
						{labels.next}
					</span>
					<ol className="ts-build-status__list" data-slot="build-status-next" aria-labelledby={nextListId}>
						{nextStages.map((stage) => (
							<StageRow key={stage.id} stage={stage} state="queued" locale={locale} />
						))}
					</ol>
				</div>
			) : null}

			<StageHandoff running={running} scope={() => headRef.current?.parentElement ?? null} />
			<BuildStatusLive className="ts-build-status__live">{({ announcement }) => announcement}</BuildStatusLive>
		</BuildStatusRoot>
	);
}
