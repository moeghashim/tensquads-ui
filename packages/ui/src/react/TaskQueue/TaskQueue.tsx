"use client";

import type { StateOf } from "@ui-sdk/core";
import { createParts } from "@ui-sdk/react/primitive";
import { type ComponentProps, useEffect, useLayoutEffect, useRef } from "react";
import type { ActionHandler } from "../../openui/action-handler.js";
import type { AgentSlug, Locale } from "../../schemas/index.js";
import { Badge } from "../Badge/Badge.js";
import { Button } from "../Button/Button.js";
import { animateReorderedItems, measureOffsets, stopLayoutMotion } from "../internal/motion/layout.js";
import { Progress, ProgressIndicator, ProgressTrack, ProgressValue } from "../Progress/Progress.js";
import { Squadmate } from "../Squadmate/Squadmate.js";
import { taskQueue } from "./task-queue.js";

export type TaskQueueState = "running" | "paused" | "queued" | "done" | "failed" | "canceled";
export type TaskQueueAction = "pause" | "resume" | "cancel" | "retry" | "reorder";

export type TaskQueueItem = {
	id: string;
	agent: AgentSlug;
	title: string;
	step?: string;
	meta?: string;
	state: TaskQueueState;
	progress?: number | null;
};

export type TaskQueueProps = Omit<ComponentProps<"section">, "title"> & {
	tasks?: readonly TaskQueueItem[];
	defaultTasks?: readonly TaskQueueItem[];
	onTasksChange?: (tasks: TaskQueueItem[], action: TaskQueueAction, id: string) => ReturnType<ActionHandler>;
	concurrency?: number;
	finishedLimit?: number;
	title?: string;
	locale?: Locale;
	disabled?: boolean;
	emptyTitle?: string;
	emptyDescription?: string;
};

function formatNumber(n: number, locale: Locale): string {
	return new Intl.NumberFormat(locale === "ar" ? "ar-EG-u-nu-arab" : "en-US").format(n);
}

function isRunningGroup(state: TaskQueueState): boolean {
	return state === "running" || state === "paused";
}

function isFinishedGroup(state: TaskQueueState): boolean {
	return state === "done" || state === "failed" || state === "canceled";
}

const {
	Root,
	QueuedItem: Row,
	Grip,
	RunningItem,
	FinishedItem,
	Expansion,
} = createParts(taskQueue, {
	root: "section",
	"queued-item": "li",
	grip: "button",
	"running-item": "li",
	"finished-item": "li",
	expansion: "div",
});

export function TaskQueue({
	tasks,
	defaultTasks,
	onTasksChange,
	concurrency = 2,
	locale = "en",
	disabled = false,
	finishedLimit,
	title,
	emptyTitle,
	emptyDescription,
	...props
}: TaskQueueProps) {
	return (
		<Root
			{...props}
			tasks={tasks}
			defaultTasks={defaultTasks}
			onTasksChange={onTasksChange}
			concurrency={concurrency}
			locale={locale}
			disabled={disabled}
			aria-label={props["aria-label"] ?? title ?? (locale === "ar" ? "مهام الفريق" : "Agent tasks")}
			className={["ts-task-queue", props.className].filter(Boolean).join(" ")}
		>
			{(state) => (
				<TaskQueueContent
					finishedLimit={finishedLimit}
					title={title}
					emptyTitle={emptyTitle}
					emptyDescription={emptyDescription}
					locale={locale}
					state={state}
				/>
			)}
		</Root>
	);
}

function TaskQueueContent({
	state,
	finishedLimit = 3,
	title,
	locale = "en",
	emptyTitle,
	emptyDescription,
}: Omit<TaskQueueProps, "tasks" | "defaultTasks" | "onTasksChange" | "concurrency"> & {
	state: StateOf<typeof taskQueue, "root">;
}) {
	const ar = locale === "ar";
	const { tasks: currentTasks, showAllFinished, announcement } = state;
	const actionsDisabled = state.pending || state.disabled;
	const queueListRef = useRef<HTMLOListElement | null>(null);
	const previousOffsetsRef = useRef<ReadonlyMap<string, number>>(new Map());
	const previousQueueOrderRef = useRef("");

	const copy = ar
		? {
				title: title ?? "مهام الفريق",
				summary: (r: number, q: number, d: number) =>
					`${formatNumber(r, "ar")} قيد العمل · ${formatNumber(q, "ar")} في الانتظار · ${formatNumber(d, "ar")} مكتملة`,
				running: "قيد التنفيذ",
				queued: "في الانتظار",
				finished: "المنتهية",
				pause: "إيقاف مؤقت",
				resume: "استئناف",
				cancel: "إلغاء",
				retry: "إعادة المحاولة",
				pausedTag: "متوقف مؤقتًا",
				failedTag: "فشل",
				canceledTag: "أُلغي",
				showMore: (n: number) => `عرض ${formatNumber(n, "ar")} إضافية`,
				kbdHint: "اسحب المقبض أو استخدم سهمي الأعلى والأسفل أو Home و End على زر المقبض لإعادة الترتيب.",
				emptyTitle: emptyTitle ?? "القائمة فارغة",
				emptyDescription: emptyDescription ?? "أرسل مهمة إلى بترا أو أي عضو في الفريق لبدء القائمة التالية.",
				reorderLabel: (taskTitle: string, pos: number, total: number) =>
					`إعادة ترتيب ${taskTitle}، الموقع ${formatNumber(pos, "ar")} من ${formatNumber(total, "ar")}`,
			}
		: {
				title: title ?? "Agent tasks",
				summary: (r: number, q: number, d: number) =>
					`${formatNumber(r, "en")} running · ${formatNumber(q, "en")} queued · ${formatNumber(d, "en")} done`,
				running: "Running",
				queued: "Queued",
				finished: "Finished",
				pause: "Pause",
				resume: "Resume",
				cancel: "Cancel",
				retry: "Retry",
				pausedTag: "Paused",
				failedTag: "Failed",
				canceledTag: "Canceled",
				showMore: (n: number) => `Show ${formatNumber(n, "en")} more`,
				kbdHint: "Drag the grip or use Arrow Up / Down, Home, End on the grip button to reorder.",
				emptyTitle: emptyTitle ?? "Queue is clear",
				emptyDescription: emptyDescription ?? "Assign a job to Petra or any squadmate to start the next queue.",
				reorderLabel: (taskTitle: string, pos: number, total: number) =>
					`Reorder ${taskTitle}, position ${formatNumber(pos, "en")} of ${formatNumber(total, "en")}`,
			};

	const runningItems = currentTasks.filter((item) => isRunningGroup(item.state));
	const queuedItems = currentTasks.filter((item) => item.state === "queued");
	const finishedItems = currentTasks.filter((item) => isFinishedGroup(item.state));
	const visibleFinished = showAllFinished ? finishedItems : finishedItems.slice(0, Math.max(1, finishedLimit));
	const hiddenFinishedCount = Math.max(0, finishedItems.length - visibleFinished.length);
	const isEmpty = runningItems.length === 0 && queuedItems.length === 0 && finishedItems.length === 0;

	const queueOrderKey = queuedItems.map((item) => item.id).join("|");

	useLayoutEffect(() => {
		const list = queueListRef.current;
		if (!list) {
			previousOffsetsRef.current = new Map();
			previousQueueOrderRef.current = queueOrderKey;
			return;
		}
		if (previousQueueOrderRef.current && previousQueueOrderRef.current !== queueOrderKey) {
			animateReorderedItems(list, previousOffsetsRef.current);
		}
		previousOffsetsRef.current = measureOffsets(list);
		previousQueueOrderRef.current = queueOrderKey;
	}, [queueOrderKey]);

	useEffect(() => {
		const list = queueListRef.current;
		return () => {
			if (list) stopLayoutMotion(list);
		};
	}, []);

	return (
		<>
			<div className="ts-task-queue__head" data-slot="task-queue-header">
				<h3 className="ts-task-queue__heading">{copy.title}</h3>
				<span className="ts-task-queue__summary">
					{copy.summary(
						currentTasks.filter((item) => item.state === "running").length,
						queuedItems.length,
						currentTasks.filter((item) => item.state === "done").length,
					)}
				</span>
			</div>

			{isEmpty ? (
				<div className="ts-task-queue__empty" data-slot="task-queue-empty">
					<strong>{copy.emptyTitle}</strong>
					<span>{copy.emptyDescription}</span>
				</div>
			) : (
				<>
					{runningItems.length > 0 && (
						<div className="ts-task-queue__group" data-slot="task-queue-running-group">
							<div className="ts-task-queue__group-head">
								<span>{copy.running}</span>
								<span className="ts-task-queue__count">{formatNumber(runningItems.length, locale)}</span>
							</div>
							<ul className="ts-task-queue__items">
								{runningItems.map((item) => {
									const paused = item.state === "paused";
									const hasProgress = item.progress !== null && item.progress !== undefined;
									const toggleLabel = paused
										? `${copy.resume}: ${item.title}`
										: `${copy.pause}: ${item.title}`;
									return (
										<RunningItem
											key={item.id}
											className="ts-task-queue__running"
											id={item.id}
											data-state={item.state}
										>
											<div className="ts-task-queue__running-top">
												<span className="ts-task-queue__avatar">
													<Squadmate
														agent={item.agent}
														state={paused ? "waiting" : "running"}
														size={30}
														locale={locale}
													/>
												</span>
												<div className="ts-task-queue__running-copy">
													<p className="ts-task-queue__running-title">{item.title}</p>
													{item.step && <p className="ts-task-queue__running-step">{item.step}</p>}
												</div>
												<div className="ts-task-queue__running-acts">
													{paused && <Badge tone="default">{copy.pausedTag}</Badge>}
													<Button
														disabled={actionsDisabled}
														focusableWhenDisabled
														variant="ghost"
														size="sm"
														iconOnly
														data-task-id={item.id}
														aria-label={toggleLabel}
														onClick={() => state.act(paused ? "resume" : "pause", item.id)}
													>
														<span className="ts-motion-swap ts-motion-swap--icon" aria-hidden="true">
															<span data-ts-off={paused ? "" : undefined}>
																<svg
																	viewBox="0 0 24 24"
																	width="15"
																	height="15"
																	fill="none"
																	stroke="currentColor"
																	strokeWidth="1.9"
																	strokeLinecap="round"
																	aria-hidden="true"
																>
																	<path d="M9 6v12M15 6v12" />
																</svg>
															</span>
															<span data-ts-off={paused ? undefined : ""}>
																<svg
																	viewBox="0 0 24 24"
																	width="15"
																	height="15"
																	fill="none"
																	stroke="currentColor"
																	strokeWidth="1.9"
																	strokeLinecap="round"
																	strokeLinejoin="round"
																	aria-hidden="true"
																>
																	<path d="M8 6.5v11l9-5.5-9-5.5Z" />
																</svg>
															</span>
														</span>
													</Button>
													<Button
														disabled={actionsDisabled}
														focusableWhenDisabled
														variant="ghost"
														size="sm"
														iconOnly
														data-task-id={item.id}
														aria-label={`${copy.cancel}: ${item.title}`}
														onClick={() => state.act("cancel", item.id)}
													>
														<svg
															viewBox="0 0 24 24"
															width="15"
															height="15"
															fill="none"
															stroke="currentColor"
															strokeWidth="1.9"
															strokeLinecap="round"
															aria-hidden="true"
														>
															<path d="M7 7l10 10M17 7 7 17" />
														</svg>
													</Button>
												</div>
											</div>
											<Progress
												className="ts-task-queue__progress"
												aria-label={item.title}
												value={item.progress ?? null}
												locale={locale}
											>
												<ProgressTrack className="ts-task-queue__track">
													<ProgressIndicator className="ts-task-queue__indicator" />
												</ProgressTrack>
												{hasProgress && <ProgressValue className="ts-task-queue__pct" />}
											</Progress>
										</RunningItem>
									);
								})}
							</ul>
						</div>
					)}

					{queuedItems.length > 0 && (
						<div className="ts-task-queue__group" data-slot="task-queue-queued-group">
							<div className="ts-task-queue__group-head">
								<span>{copy.queued}</span>
								<span className="ts-task-queue__count">{formatNumber(queuedItems.length, locale)}</span>
							</div>
							<ol className="ts-task-queue__items" data-slot="task-queue-queued-list" ref={queueListRef}>
								{queuedItems.map((item, index) => (
									<Row key={item.id} id={item.id} className="ts-task-queue__qrow" data-ts-layout-key={item.id}>
										<Grip
											taskId={item.id}
											className="ts-task-queue__grip"
											aria-label={copy.reorderLabel(item.title, index + 1, queuedItems.length)}
										>
											<svg viewBox="0 0 16 16" width="14" height="14" fill="currentColor" aria-hidden="true">
												<circle cx="5.5" cy="4" r="1.2" />
												<circle cx="10.5" cy="4" r="1.2" />
												<circle cx="5.5" cy="8" r="1.2" />
												<circle cx="10.5" cy="8" r="1.2" />
												<circle cx="5.5" cy="12" r="1.2" />
												<circle cx="10.5" cy="12" r="1.2" />
											</svg>
										</Grip>
										<span className="ts-task-queue__avatar">
											<Squadmate agent={item.agent} state="waiting" size={26} locale={locale} />
										</span>
										<div className="ts-task-queue__qrow-copy">
											<p className="ts-task-queue__qrow-title">{item.title}</p>
											{item.meta && <span className="ts-task-queue__qrow-meta">{item.meta}</span>}
										</div>
										<span className="ts-task-queue__pos">
											<bdi dir="ltr">#{formatNumber(index + 1, locale)}</bdi>
										</span>
									</Row>
								))}
							</ol>
							<p className="ts-task-queue__hint">{copy.kbdHint}</p>
						</div>
					)}

					{finishedItems.length > 0 && (
						<div className="ts-task-queue__group" data-slot="task-queue-finished-group">
							<div className="ts-task-queue__group-head">
								<span>{copy.finished}</span>
								<span className="ts-task-queue__count">{formatNumber(finishedItems.length, locale)}</span>
							</div>
							<ul className="ts-task-queue__finished-list">
								{visibleFinished.map((item) => (
									<FinishedItem
										key={item.id}
										className="ts-task-queue__done"
										id={item.id}
										data-state={item.state}
									>
										{item.state === "done" ? (
											<span className="ts-task-queue__check ts-motion-mark" aria-hidden="true">
												<svg
													viewBox="0 0 24 24"
													fill="none"
													stroke="currentColor"
													strokeWidth="2.1"
													strokeLinecap="round"
													strokeLinejoin="round"
													aria-hidden="true"
												>
													<path data-ts-stroke="" pathLength={1} d="M5 12.5 9.5 17 19 7.5" />
												</svg>
											</span>
										) : (
											<span className="ts-task-queue__fail-mark" aria-hidden="true">
												<svg
													viewBox="0 0 24 24"
													fill="none"
													stroke="currentColor"
													strokeWidth="1.9"
													strokeLinecap="round"
													aria-hidden="true"
												>
													<path d="M7 7l10 10M17 7 7 17" />
												</svg>
											</span>
										)}
										<div className="ts-task-queue__done-copy">
											<p className="ts-task-queue__done-title">{item.title}</p>
											{item.meta && <span className="ts-task-queue__done-meta">{item.meta}</span>}
										</div>
										{item.state !== "done" && (
											<div className="ts-task-queue__done-end">
												<Badge tone={item.state === "failed" ? "danger" : "default"}>
													{item.state === "failed" ? copy.failedTag : copy.canceledTag}
												</Badge>
												<Button
													disabled={actionsDisabled}
													focusableWhenDisabled
													variant="soft"
													size="sm"
													data-task-id={item.id}
													aria-label={`${copy.retry}: ${item.title}`}
													onClick={() => state.act("retry", item.id)}
												>
													<svg
														viewBox="0 0 24 24"
														width="15"
														height="15"
														fill="none"
														stroke="currentColor"
														strokeWidth="1.8"
														strokeLinecap="round"
														strokeLinejoin="round"
														aria-hidden="true"
													>
														<path d="M4 12a8 8 0 1 1 2.3 5.6" />
														<path d="M4 7v5h5" />
													</svg>
													<span>{copy.retry}</span>
												</Button>
											</div>
										)}
									</FinishedItem>
								))}
							</ul>
							{hiddenFinishedCount > 0 && (
								<div className="ts-task-queue__more">
									<Expansion id="finished-expansion">
										<Button
											disabled={state.pending}
											focusableWhenDisabled
											variant="ghost"
											size="sm"
											onClick={() => state.showFinished()}
										>
											{copy.showMore(hiddenFinishedCount)}
										</Button>
									</Expansion>
								</div>
							)}
						</div>
					)}
				</>
			)}

			<div className="ts-motion-sr-text" role="status" aria-live="polite" aria-atomic="true">
				{announcement}
			</div>
		</>
	);
}
