"use client";

// Adapted from Signalt's record table (github.com/Codehagen/Table, MIT).

import { createVirtualizer, type VirtualItem, type Virtualizer } from "@ui-sdk/core";
import { Fragment, type ReactNode, useEffect, useMemo, useState, useSyncExternalStore } from "react";

const FIRST_ROWS = 40;
export const ROW_HEIGHT_COMFORTABLE = 56;
export const ROW_HEIGHT_COMPACT = 36;
export const ROW_HEIGHT = ROW_HEIGHT_COMFORTABLE;

function firstRows(count: number, rowHeight: number): VirtualItem[] {
	return Array.from({ length: Math.min(count, FIRST_ROWS) }, (_, index) => ({
		index,
		key: String(index),
		start: index * rowHeight,
		size: rowHeight,
	}));
}

export function useRowVirtualizer({
	count,
	keepIndex,
	rowHeight = ROW_HEIGHT_COMFORTABLE,
}: {
	count: number;
	keepIndex: number | null;
	rowHeight?: number;
}) {
	const [inst] = useState(() => {
		let latest = { count, keep: keepIndex, rowHeight };
		const virtual = createVirtualizer({
			count: () => latest.count,
			estimate: () => latest.rowHeight,
			overscan: 6,
			scrollMargin: latest.rowHeight,
			keep: () => (latest.keep === null ? [] : [latest.keep]),
		});
		return {
			virtual,
			update: (next: { count: number; keep: number | null; rowHeight: number }) => {
				const changed =
					next.count !== latest.count || next.keep !== latest.keep || next.rowHeight !== latest.rowHeight;
				latest = next;
				if (changed) virtual.refresh();
			},
		};
	});

	useEffect(() => {
		inst.update({ count, keep: keepIndex, rowHeight });
	}, [inst, count, keepIndex, rowHeight]);

	return {
		virtual: inst.virtual,
		connect: (el: HTMLElement | null) => (el ? inst.virtual.connect(el) : undefined),
	};
}

export function VirtualRows({
	virtual,
	count,
	span,
	rowHeight = ROW_HEIGHT_COMFORTABLE,
	getRowKey,
	renderRow,
}: {
	virtual: Virtualizer;
	count: number;
	span: number;
	rowHeight?: number;
	getRowKey: (index: number) => string;
	renderRow: (index: number) => ReactNode;
}) {
	const measured = useSyncExternalStore(virtual.subscribe, virtual.items, () => null);
	const fallback = useMemo(() => firstRows(count, rowHeight), [count, rowHeight]);
	const unmeasured = !measured || (measured.length === 0 && count > 0);
	const items = unmeasured ? fallback : measured;
	const last = items.at(-1);
	const bottom = unmeasured ? 0 : last ? Math.max(0, virtual.size() - (last.start + last.size)) : 0;

	return (
		<>
			{items.map((item, index) => {
				const previous = items[index - 1];
				const gap = item.start - (previous ? previous.start + previous.size : 0);
				return (
					<Fragment key={getRowKey(item.index)}>
						{gap > 0 && (
							// biome-ignore lint/a11y/noAriaHiddenOnFocusable: Non-focusable virtualization spacer row.
							<tr key="__spacer" aria-hidden="true" className="ts-rt-spacer">
								<td colSpan={span} style={{ blockSize: gap }} aria-hidden="true" />
							</tr>
						)}
						{renderRow(item.index)}
					</Fragment>
				);
			})}
			{bottom > 0 && (
				// biome-ignore lint/a11y/noAriaHiddenOnFocusable: Non-focusable virtualization spacer row.
				<tr aria-hidden="true" className="ts-rt-spacer">
					<td colSpan={span} style={{ blockSize: bottom }} aria-hidden="true" />
				</tr>
			)}
		</>
	);
}
