import { Progress, ProgressIndicator, ProgressTrack, ProgressValue } from "@ui-sdk/react/progress";
import { type ComponentProps, type KeyboardEvent, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { AgentSlug, Locale } from "../../schemas/index.js";
import { Badge } from "../Badge/Badge.js";
import { Button } from "../Button/Button.js";
import { animateReorderedItems, measureOffsets, stopLayoutMotion } from "../internal/motion/layout.js";
import { Squadmate } from "../Squadmate/Squadmate.js";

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
	onTasksChange?: (tasks: TaskQueueItem[], action: TaskQueueAction, id: string) => void;
	concurrency?: number;
	finishedLimit?: number;
	title?: string;
	locale?: Locale;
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

function promoteQueued(list: TaskQueueItem[], concurrency: number): TaskQueueItem[] {
	const limit = Math.max(1, Math.floor(concurrency));
	let active = list.filter((item) => isRunningGroup(item.state)).length;
	if (active >= limit) return list;
	return list.map((item) => {
		if (item.state === "queued" && active < limit) {
			active += 1;
			return { ...item, state: "running" as const, progress: item.progress ?? 0 };
		}
		return item;
	});
}

function reorderQueuedTasks(list: readonly TaskQueueItem[], fromIndex: number, toIndex: number): TaskQueueItem[] {
	const queuedIndices: number[] = [];
	for (let i = 0; i < list.length; i += 1) {
		if (list[i]?.state === "queued") queuedIndices.push(i);
	}
	if (
		fromIndex < 0 ||
		toIndex < 0 ||
		fromIndex >= queuedIndices.length ||
		toIndex >= queuedIndices.length ||
		fromIndex === toIndex
	) {
		return [...list];
	}
	const queuedItems = queuedIndices.map((idx) => list[idx]!);
	const [moved] = queuedItems.splice(fromIndex, 1);
	queuedItems.splice(toIndex, 0, moved!);
	const next = [...list];
	for (let i = 0; i < queuedIndices.length; i += 1) {
		next[queuedIndices[i]!] = queuedItems[i]!;
	}
	return next;
}

export function TaskQueue({
	tasks,
	defaultTasks = [],
	onTasksChange,
	concurrency = 2,
	finishedLimit = 3,
	title,
	locale = "en",
	emptyTitle,
	emptyDescription,
	className,
	...props
}: TaskQueueProps) {
	const ar = locale === "ar";
	const controlled = tasks !== undefined;
	const [localTasks, setLocalTasks] = useState<TaskQueueItem[]>(() => [...defaultTasks]);
	const currentTasks = controlled ? tasks : localTasks;

	const [showAllFinished, setShowAllFinished] = useState(false);
	const [draggedId, setDraggedId] = useState<string | null>(null);
	const [dropTargetId, setDropTargetId] = useState<string | null>(null);
	const [announcement, setAnnouncement] = useState("");

	const queueListRef = useRef<HTMLOListElement | null>(null);
	const gripRefs = useRef(new Map<string, HTMLButtonElement | null>());
	const pendingFocusIdRef = useRef<string | null>(null);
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
				movedAnnouncement: (taskTitle: string, pos: number, total: number) =>
					`تم نقل ${taskTitle} إلى الموقع ${formatNumber(pos, "ar")} من ${formatNumber(total, "ar")}`,
				pausedAnnouncement: (taskTitle: string) => `تم إيقاف ${taskTitle} مؤقتًا`,
				resumedAnnouncement: (taskTitle: string) => `تم استئناف ${taskTitle}`,
				canceledAnnouncement: (taskTitle: string) => `تم إلغاء ${taskTitle}`,
				retriedAnnouncement: (taskTitle: string) => `تمت إعادة ${taskTitle} إلى القائمة`,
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
				movedAnnouncement: (taskTitle: string, pos: number, total: number) =>
					`Moved ${taskTitle} to position ${formatNumber(pos, "en")} of ${formatNumber(total, "en")}`,
				pausedAnnouncement: (taskTitle: string) => `Paused ${taskTitle}`,
				resumedAnnouncement: (taskTitle: string) => `Resumed ${taskTitle}`,
				canceledAnnouncement: (taskTitle: string) => `Canceled ${taskTitle}`,
				retriedAnnouncement: (taskTitle: string) => `Retried ${taskTitle}`,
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

		if (pendingFocusIdRef.current) {
			const grip = gripRefs.current.get(pendingFocusIdRef.current);
			pendingFocusIdRef.current = null;
			grip?.focus();
		}
	}, [queueOrderKey]);

	useEffect(() => {
		const list = queueListRef.current;
		return () => {
			if (list) stopLayoutMotion(list);
		};
	}, []);

	const commit = (next: TaskQueueItem[], action: TaskQueueAction, id: string, message: string) => {
		if (!controlled) setLocalTasks(next);
		setAnnouncement(message);
		onTasksChange?.(next, action, id);
	};

	const handleTogglePause = (item: TaskQueueItem) => {
		const nextState: TaskQueueState = item.state === "paused" ? "running" : "paused";
		const action: TaskQueueAction = item.state === "paused" ? "resume" : "pause";
		const next = currentTasks.map((entry) => (entry.id === item.id ? { ...entry, state: nextState } : entry));
		commit(
			next,
			action,
			item.id,
			action === "pause" ? copy.pausedAnnouncement(item.title) : copy.resumedAnnouncement(item.title),
		);
	};

	const handleCancel = (item: TaskQueueItem) => {
		const updated = currentTasks.map((entry) =>
			entry.id === item.id ? { ...entry, state: "canceled" as const } : entry,
		);
		const next = promoteQueued(updated, concurrency);
		commit(next, "cancel", item.id, copy.canceledAnnouncement(item.title));
	};

	const handleRetry = (item: TaskQueueItem) => {
		const withoutItem = currentTasks.filter((entry) => entry.id !== item.id);
		const retried: TaskQueueItem = { ...item, state: "queued", progress: 0 };
		const next = promoteQueued([...withoutItem, retried], concurrency);
		commit(next, "retry", item.id, copy.retriedAnnouncement(item.title));
	};

	const handleMoveQueued = (fromIndex: number, toIndex: number, keepFocus = false) => {
		if (fromIndex === toIndex || toIndex < 0 || toIndex >= queuedItems.length) return;
		const moved = queuedItems[fromIndex];
		if (!moved) return;
		if (keepFocus) pendingFocusIdRef.current = moved.id;
		const next = reorderQueuedTasks(currentTasks, fromIndex, toIndex);
		commit(next, "reorder", moved.id, copy.movedAnnouncement(moved.title, toIndex + 1, queuedItems.length));
	};

	const handleGripKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
		if (event.key === "ArrowUp") {
			event.preventDefault();
			handleMoveQueued(index, index - 1, true);
		} else if (event.key === "ArrowDown") {
			event.preventDefault();
			handleMoveQueued(index, index + 1, true);
		} else if (event.key === "Home") {
			event.preventDefault();
			handleMoveQueued(index, 0, true);
		} else if (event.key === "End") {
			event.preventDefault();
			handleMoveQueued(index, queuedItems.length - 1, true);
		}
	};

	const progressLocale = locale === "ar" ? "ar-EG-u-nu-arab" : "en-US";

	return (
		<section
			{...props}
			data-slot="task-queue"
			aria-label={props["aria-label"] ?? copy.title}
			className={["ts-task-queue", className].filter(Boolean).join(" ")}
		>
			<div className="ts-task-queue__head" data-slot="task-queue-header">
				<h3 className="ts-task-queue__heading">{copy.title}</h3>
				<span className="ts-task-queue__summary">
					{copy.summary(runningItems.length, queuedItems.length, finishedItems.length)}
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
									const toggleLabel = paused
										? `${copy.resume}: ${item.title}`
										: `${copy.pause}: ${item.title}`;
									return (
										<li
											key={item.id}
											className="ts-task-queue__running"
											data-slot="task-queue-running-item"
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
														variant="ghost"
														size="sm"
														iconOnly
														aria-label={toggleLabel}
														onClick={() => handleTogglePause(item)}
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
														variant="ghost"
														size="sm"
														iconOnly
														aria-label={`${copy.cancel}: ${item.title}`}
														onClick={() => handleCancel(item)}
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
												locale={progressLocale}
											>
												<ProgressTrack className="ts-task-queue__track">
													<ProgressIndicator className="ts-task-queue__indicator" />
												</ProgressTrack>
												<ProgressValue className="ts-task-queue__pct" />
											</Progress>
										</li>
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
									<li
										key={item.id}
										className="ts-task-queue__qrow"
										data-slot="task-queue-queued-item"
										data-ts-layout-key={item.id}
										data-dragging={draggedId === item.id ? "" : undefined}
										data-drop-target={dropTargetId === item.id && draggedId !== item.id ? "" : undefined}
										draggable
										onDragStart={(event) => {
											setDraggedId(item.id);
											event.dataTransfer.effectAllowed = "move";
											event.dataTransfer.setData("text/plain", item.id);
										}}
										onDragOver={(event) => {
											event.preventDefault();
											event.dataTransfer.dropEffect = "move";
											if (dropTargetId !== item.id) setDropTargetId(item.id);
										}}
										onDragLeave={() => {
											if (dropTargetId === item.id) setDropTargetId(null);
										}}
										onDrop={(event) => {
											event.preventDefault();
											const sourceId = draggedId ?? event.dataTransfer.getData("text/plain");
											const fromIndex = queuedItems.findIndex((entry) => entry.id === sourceId);
											setDraggedId(null);
											setDropTargetId(null);
											if (fromIndex >= 0 && fromIndex !== index) {
												handleMoveQueued(fromIndex, index, false);
											}
										}}
										onDragEnd={() => {
											setDraggedId(null);
											setDropTargetId(null);
										}}
									>
										<button
											type="button"
											className="ts-task-queue__grip"
											data-slot="task-queue-grip"
											ref={(node) => {
												if (node) gripRefs.current.set(item.id, node);
												else gripRefs.current.delete(item.id);
											}}
											aria-label={copy.reorderLabel(item.title, index + 1, queuedItems.length)}
											onKeyDown={(event) => handleGripKeyDown(event, index)}
										>
											<svg viewBox="0 0 16 16" width="14" height="14" fill="currentColor" aria-hidden="true">
												<circle cx="5.5" cy="4" r="1.2" />
												<circle cx="10.5" cy="4" r="1.2" />
												<circle cx="5.5" cy="8" r="1.2" />
												<circle cx="10.5" cy="8" r="1.2" />
												<circle cx="5.5" cy="12" r="1.2" />
												<circle cx="10.5" cy="12" r="1.2" />
											</svg>
										</button>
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
									</li>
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
									<li
										key={item.id}
										className="ts-task-queue__done"
										data-slot="task-queue-finished-item"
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
													variant="soft"
													size="sm"
													aria-label={`${copy.retry}: ${item.title}`}
													onClick={() => handleRetry(item)}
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
									</li>
								))}
							</ul>
							{hiddenFinishedCount > 0 && (
								<div className="ts-task-queue__more">
									<Button variant="ghost" size="sm" onClick={() => setShowAllFinished(true)}>
										{copy.showMore(hiddenFinishedCount)}
									</Button>
								</div>
							)}
						</div>
					)}
				</>
			)}

			<div className="ts-motion-sr-text" role="status" aria-live="polite" aria-atomic="true">
				{announcement}
			</div>
		</section>
	);
}
