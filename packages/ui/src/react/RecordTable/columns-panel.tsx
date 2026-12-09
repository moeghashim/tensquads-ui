"use client";

// Adapted from Signalt's record table (github.com/Codehagen/Table, MIT).

import { type ReactElement, useCallback, useLayoutEffect, useMemo, useRef, useState } from "react";
import { ICON_PATHS, type IconName } from "../../icons/icons.js";
import { Button } from "../Button/Button.js";
import { animateReorderedItems, measureOffsets } from "../internal/motion/layout.js";
import { Kbd } from "../Kbd/Kbd.js";
import { Popover, PopoverContent, PopoverDescription, PopoverTitle, PopoverTrigger } from "../Popover/Popover.js";
import {
	SegmentedControl,
	SegmentedControlIndicator,
	SegmentedControlItem,
} from "../SegmentedControl/SegmentedControl.js";
import { Switch, SwitchThumb } from "../Switch/Switch.js";
import { useRecordTableContext } from "./context.js";
import { useControllableState } from "./hooks.js";
import { resolveMovableOrder } from "./logic.js";
import { useColumnReorder } from "./reorder.js";
import type { RecordColumn, RecordTableColumnsButtonProps, RecordTableDensity } from "./types.js";

function ColumnsIcon({ name, size = 14 }: { name: IconName; size?: number }) {
	return (
		<svg
			className="ts-rt-icon"
			width={size}
			height={size}
			viewBox="0 0 16 16"
			fill="none"
			stroke="currentColor"
			strokeWidth="1.5"
			strokeLinecap="round"
			strokeLinejoin="round"
			aria-hidden="true"
		>
			<path d={ICON_PATHS[name]} />
		</svg>
	);
}

export function RecordTableColumnsButton<T = unknown>({
	columns: columnsProp,
	columnOrder: orderProp,
	defaultColumnOrder,
	onColumnOrderChange,
	hiddenColumns: hiddenProp,
	defaultHiddenColumns = [],
	onHiddenColumnsChange,
	density: densityProp,
	defaultDensity = "comfortable",
	onDensityChange,
	locale: localeProp,
	className,
}: RecordTableColumnsButtonProps<T>): ReactElement | null {
	const ctx = useRecordTableContext<T>();
	const columns = columnsProp ?? ctx?.columns ?? [];
	const locale = localeProp ?? ctx?.locale ?? "en";
	const ar = locale === "ar";

	const [localOrder, setLocalOrder] = useControllableState<string[]>({
		value: orderProp,
		defaultValue: defaultColumnOrder ?? columns.map((c) => c.id),
		onChange: onColumnOrderChange,
	});
	const [localHidden, setLocalHidden] = useControllableState<string[]>({
		value: hiddenProp,
		defaultValue: defaultHiddenColumns,
		onChange: onHiddenColumnsChange,
	});
	const [localDensity, setLocalDensity] = useControllableState<RecordTableDensity>({
		value: densityProp,
		defaultValue: defaultDensity,
		onChange: onDensityChange,
	});

	const order = orderProp !== undefined || !ctx ? localOrder : ctx.columnOrder;
	const setOrder = orderProp !== undefined || !ctx ? setLocalOrder : ctx.setColumnOrder;
	const hidden = hiddenProp !== undefined || !ctx ? localHidden : ctx.hiddenColumns;
	const setHidden = hiddenProp !== undefined || !ctx ? setLocalHidden : ctx.setHiddenColumns;
	const density = densityProp !== undefined || !ctx ? localDensity : ctx.density;
	const setDensity = densityProp !== undefined || !ctx ? setLocalDensity : ctx.setDensity;

	const pinned = columns[0];
	const movableIds = useMemo(() => resolveMovableOrder(columns, order), [columns, order]);
	const hiddenSet = useMemo(() => new Set(hidden), [hidden]);
	const labels = useMemo(() => Object.fromEntries(columns.map((c) => [c.id, c.header])), [columns]);

	const listRef = useRef<HTMLDivElement | null>(null);
	const pendingOffsetsRef = useRef<ReadonlyMap<string, number> | null>(null);
	const handleRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
	const rowCleanupsRef = useRef<Map<string, () => void>>(new Map());
	const [keyboardMovingKey, setKeyboardMovingKey] = useState<string | null>(null);

	const captureOffsets = useCallback(() => {
		if (listRef.current) {
			pendingOffsetsRef.current = measureOffsets(listRef.current);
		}
	}, []);

	const commitOrder = useCallback(
		(nextMovable: string[]) => {
			captureOffsets();
			setOrder(pinned ? [pinned.id, ...nextMovable] : nextMovable);
		},
		[captureOffsets, pinned, setOrder],
	);

	const {
		state: reorderState,
		order: draftOrder,
		reorder,
	} = useColumnReorder({
		value: movableIds,
		labels,
		offset: pinned ? 1 : 0,
		locale,
		orientation: "vertical",
		preview: false,
		onCommit: commitOrder,
	});

	const orderSignature = draftOrder.join(",");
	useLayoutEffect(() => {
		void orderSignature;
		const offsets = pendingOffsetsRef.current;
		pendingOffsetsRef.current = null;
		if (offsets && listRef.current) {
			animateReorderedItems(listRef.current, offsets);
		}
	}, [orderSignature]);

	if (columns.length === 0 || !pinned) return null;

	const colMap = new Map<string, RecordColumn<T>>(columns.map((c) => [c.id, c]));

	const toggleColumn = (id: string, visible: boolean) => {
		if (id === pinned.id) return;
		setHidden((prev) => {
			const next = new Set(prev);
			if (visible) next.delete(id);
			else next.add(id);
			return [...next];
		});
	};

	const moveByKeyboard = (colId: string, delta: -1 | 1) => {
		const idx = draftOrder.indexOf(colId);
		if (idx < 0) return;
		const nextIdx = Math.max(0, Math.min(draftOrder.length - 1, idx + delta));
		if (nextIdx === idx) return;
		captureOffsets();
		setKeyboardMovingKey(colId);
		reorder.move(colId, nextIdx);
		requestAnimationFrame(() => {
			handleRefs.current.get(colId)?.focus();
		});
	};

	return (
		<Popover
			onOpenChange={(open) => {
				if (!open) setKeyboardMovingKey(null);
			}}
		>
			<PopoverTrigger
				render={(triggerProps) => (
					<Button
						{...triggerProps}
						variant="ghost"
						size="sm"
						aria-label={ar ? "الأعمدة" : "Columns"}
						title={ar ? "الأعمدة" : "Columns"}
						className={["ts-rt-toolbar__btn ts-rt-toolbar__btn--icon", className].filter(Boolean).join(" ")}
						data-slot="record-table-columns-button"
					>
						<ColumnsIcon name="layout" size={15} />
					</Button>
				)}
			/>
			<PopoverContent align="end" sideOffset={6} className="ts-rt-cols-pop" data-slot="record-table-columns-panel">
				<div className="ts-rt-cols-section" data-slot="record-table-density-group">
					<span className="ts-rt-cols-section__label">{ar ? "كثافة الصفوف" : "Row density"}</span>
					<SegmentedControl
						className="ts-rt-density-seg"
						aria-label={ar ? "كثافة الصفوف" : "Row density"}
						value={density}
						onValueChange={(next) => {
							if (next === "comfortable" || next === "compact") {
								setDensity(next);
							}
						}}
					>
						<SegmentedControlIndicator />
						<SegmentedControlItem value="comfortable">{ar ? "مريح" : "Comfortable"}</SegmentedControlItem>
						<SegmentedControlItem value="compact">{ar ? "مضغوط" : "Compact"}</SegmentedControlItem>
					</SegmentedControl>
				</div>
				<div className="ts-rt-cols-divider" aria-hidden="true" />
				<div>
					<PopoverTitle>{ar ? "الأعمدة" : "Columns"}</PopoverTitle>
					<PopoverDescription>
						{ar
							? `أظهر الأعمدة أو أخفها أو أعد ترتيبها. يبقى عمود ${pinned.header} مثبّتًا.`
							: `Show, hide or reorder columns. ${pinned.header} stays pinned.`}
					</PopoverDescription>
				</div>
				<div ref={listRef} className="ts-rt-cols-list" data-slot="record-table-columns-list">
					<div className="ts-rt-cols-row" data-pinned="">
						<span className="ts-rt-cols-row__grip" aria-hidden="true" />
						<span className="ts-rt-cols-row__label">{pinned.header}</span>
						<span className="ts-rt-cols-row__pin">{ar ? "مثبّت" : "Pinned"}</span>
						<Switch checked disabled aria-label={pinned.header}>
							<SwitchThumb />
						</Switch>
					</div>
					{draftOrder.map((colId) => {
						const col = colMap.get(colId);
						if (!col) return null;
						const visible = !hiddenSet.has(col.id);
						const isDragging = reorder.dragging(reorderState, col.id);
						const isMoving = reorder.moving(reorderState, col.id) || keyboardMovingKey === col.id;
						return (
							<div
								key={col.id}
								ref={(el) => {
									rowCleanupsRef.current.get(col.id)?.();
									rowCleanupsRef.current.delete(col.id);
									if (el) {
										const cleanup = reorder.bind(el, { key: col.id, props: { id: col.id } });
										rowCleanupsRef.current.set(col.id, cleanup);
									}
								}}
								className="ts-rt-cols-row"
								data-ts-layout-key={col.id}
								data-column-row={col.id}
								data-moving={isMoving ? "" : undefined}
								data-dragging={isDragging ? "" : undefined}
							>
								<button
									ref={(el) => {
										if (el) handleRefs.current.set(col.id, el);
										else handleRefs.current.delete(col.id);
									}}
									type="button"
									className="ts-rt-cols-row__grip-btn"
									aria-label={ar ? `إعادة ترتيب عمود ${col.header}` : `Reorder column ${col.header}`}
									aria-roledescription={ar ? "عمود قابل لإعادة الترتيب" : "reorderable column"}
									onPointerDown={(e) => {
										setKeyboardMovingKey(null);
										reorder.pointerdown(e.nativeEvent, col.id);
									}}
									onKeyDown={(e) => {
										if (e.altKey && e.key === "ArrowUp") {
											e.preventDefault();
											moveByKeyboard(col.id, -1);
											return;
										}
										if (e.altKey && e.key === "ArrowDown") {
											e.preventDefault();
											moveByKeyboard(col.id, 1);
											return;
										}
										if (e.key === "Escape" && keyboardMovingKey === col.id) {
											e.preventDefault();
											e.stopPropagation();
											setKeyboardMovingKey(null);
											return;
										}
										if (reorder.keydown(e.nativeEvent, col.id)) {
											e.stopPropagation();
										}
									}}
									onBlur={() => {
										if (keyboardMovingKey === col.id) setKeyboardMovingKey(null);
									}}
								>
									<ColumnsIcon name="updown" size={13} />
								</button>
								<span className="ts-rt-cols-row__label">{col.header}</span>
								{isMoving && <Kbd className="ts-rt-cols-kbd">Alt+↑↓</Kbd>}
								<Switch
									checked={visible}
									aria-label={col.header}
									onCheckedChange={(checked) => toggleColumn(col.id, checked === true)}
								>
									<SwitchThumb />
								</Switch>
							</div>
						);
					})}
				</div>
			</PopoverContent>
		</Popover>
	);
}
